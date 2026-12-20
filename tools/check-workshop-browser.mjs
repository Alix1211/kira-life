import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { readFileSync,writeFileSync,unlinkSync } from 'node:fs';
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const testFile=resolve('dist/Kira-Workshop-Test.html');
const source=readFileSync('dist/Kira-Play.html','utf8'),boot='main().catch(error=>';
check(source.includes(boot),'missing test boot anchor');
const bridge=String.raw`
window.__workshopTest={
 async setup(){
  lifeClose();await corePlace({id:'workshop',x:-4.22,z:-.47,heading:Math.PI});
  if(!wsAtBench())throw Error('fixture cannot reach bench');
  life().main=12;life().started=false;life().quest={};life().workshop=2;life().orders=[];
  core.inventory=[];core.storage=[];core.fatigue=0;core.minute=360;core.skills.alchemy.level=80;core.skills.craft.level=80;
  for(const i of Object.values(ITEM_DATA))if(i.inp)life().learned[i.id]=true;
  gainItem('P04',2,20);gainItem('P04',2,80);gainItem('P05',2,20);gainItem('P05',2,80);
  lifeTarget='P09';wsBatch=1;wsMode='auto';wsFilter='전체';wsSearch='';r10Chain=true;r10ResetChoices();r10RecipeScreen();
 },
 state(){return {bag:structuredClone(core.inventory),target:lifeTarget,batch:wsBatch,mode:wsMode,picks:structuredClone(r10Picks),plan:wsCurrentPlan(ITEM_DATA[lifeTarget]).rootOutputs[0].q}},
 cauldron(){return {preview:r10CauPreview(),recipe:cauRecipe,result:cauResult,bag:structuredClone(core.inventory)}},
 icons(){return Object.keys(ITEM_DATA).every(id=>!!KI[id])}
};
`;
writeFileSync(testFile,source.replace(boot,()=>bridge+'\n'+boot));
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
try{
 const page=await browser.newPage({viewport:{width:1280,height:768}});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error('PAGEERROR',e.stack)});
 await page.goto(pathToFileURL(testFile).href,{waitUntil:'load',timeout:120000});
 await page.locator('#vaultLaunch .town').click({timeout:30000});
 await page.waitForFunction(()=>document.body.dataset.ready==='yes',null,{timeout:120000});
 await page.waitForTimeout(3000);
 const intro=page.locator('.cg-speech').filter({hasText:'아스게르 촌장님'});
 if(await intro.isVisible())for(let n=0;n<3;n++)await page.locator('[data-act="dialogNext"]').click();
 await page.evaluate(()=>window.__workshopTest.setup());
 const root=page.locator('.r10-workshop');
 await root.waitFor({state:'visible'});
 const state=()=>page.evaluate(()=>window.__workshopTest.state());
 check(await page.locator('.r10-recipe').count()===136,'not all recipes visible in fully learned fixture');
 check(await page.evaluate(()=>window.__workshopTest.icons()),'item icon missing');
 check((await state()).plan===22,'initial low quality preview mismatch');
 await page.screenshot({path:'dist/workshop-r10.png'});
 await page.locator('[data-act="r10Expand:P04"]').click();
 check(await page.locator('[data-act="r10Source:A01"]').isVisible(),'nested ingredient not visible');
 await page.locator('[data-act="r10Go:P04"]').first().click();
 check(await page.locator('.r10-product h2').textContent()==='약초 추출액','child recipe navigation failed');
 await page.locator('[data-act="r10Back"]').click();
 check((await state()).target==='P09','parent navigation failed');
 await page.locator('[data-r10-search]').fill('회복약');
 check(await page.locator('.r10-recipe:visible').count()<136,'search failed');
 await page.locator('[data-r10-search]').fill('');
 await page.locator('[data-act="r10Mode:precise"]').click();
 await page.locator('[data-r10-pick="P04"]').selectOption('inventory:0');
 await page.locator('[data-r10-pick="P05"]').selectOption('inventory:2');
 check((await state()).plan===22,'explicit low quality selection failed');
 await page.locator('[data-r10-pick="P04"]').selectOption('inventory:1');
 await page.locator('[data-r10-pick="P05"]').selectOption('inventory:3');
 check((await state()).plan===82,'explicit high quality selection failed');
 await page.screenshot({path:'dist/workshop-precise-r10.png'});
 await page.setViewportSize({width:1000,height:600});
 const fit=await root.evaluate(el=>{const r=el.getBoundingClientRect(),panes=[...el.children],btn=el.querySelector('.r10-actions .primary').getBoundingClientRect();return panes.length===3&&panes.every(e=>{const b=e.getBoundingClientRect();return b.width>100&&b.height>140&&b.left>=r.left-1&&b.right<=r.right+1})&&btn.bottom<=window.innerHeight&&btn.top>=0&&btn.height>=32});
 check(fit,'compact workshop layout overflow');
 await page.screenshot({path:'dist/workshop-compact-r10.png'});
 await page.locator('[data-act="r10Mode:auto"]').click();
 await page.locator('[data-act="r10Experiment"]').click();
 await page.locator('[data-act="cauPickRecipe"]').click();
 await page.locator('[data-act="cauRecipe:P09"]').click();
 await page.locator('[data-act="cauAuto"]').click();
 const cauldron=()=>page.evaluate(()=>window.__workshopTest.cauldron());
 const pre=await cauldron();
 check(!pre.preview.blocked&&pre.preview.msg.includes('Q22')&&pre.preview.cost.f===6&&pre.preview.cost.m===20,'cauldron preview differs from bench');
 await page.screenshot({path:'dist/cauldron-r10.png'});
 await page.locator('[data-act="cauBrew"]').click();
 await page.locator('[data-act="cauDone"]').waitFor({state:'visible',timeout:10000});
 const post=await cauldron();
 check(post.result?.q===22&&post.bag.some(x=>x.id==='P09'&&x.q===22&&x.n===2),'cauldron actual production mismatch');
 await page.screenshot({path:'dist/cauldron-result-r10.png'});
 await page.locator('[data-act="cauDone"]').click();
 await page.locator('[data-act="wsFacility"]').click();
 check(await page.locator('.r10-tabs').isVisible()&&await page.locator('[data-act="r12recycle"]').isVisible(),'facility navigation missing');
 await page.locator('[data-act="wsRefinePanel"]').click();
 check(await page.locator('.r10-tabs').isVisible(),'refine navigation missing');
 check(errors.length===0,'browser errors '+errors.join(';'));
 console.log('R10 workshop: 136 visible recipes, icons, expandable tree, parent navigation, search, precise selection, compact layout, cauldron commit, facility/refine PASS');
}finally{await browser.close();unlinkSync(testFile)}
