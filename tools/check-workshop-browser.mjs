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
  lifeClose();await corePlace({id:'workshop',x:0,z:2.32,heading:Math.PI});
  const candidates=[];for(let x=-4.6;x<=-2.15;x+=.12)for(let z=-2.5;z<=1.55;z+=.12)if(Math.hypot(x+4.22,z+.47)<=2.0&&!blocked(x,z,.26,activeRoom))candidates.push({x,z});
  candidates.sort((a,b)=>Math.hypot(a.x+4.22,a.z+.47)-Math.hypot(b.x+4.22,b.z+.47));if(!candidates.length)throw Error('No walkable bench approach');await corePlace({id:'workshop',...candidates[0],heading:Math.PI});
  if(!wsAtBench())throw Error('fixture cannot reach bench');
  life().main=12;life().started=false;life().quest={};life().workshop=2;life().orders=[];
  core.inventory=[];core.storage=[];core.fatigue=0;core.minute=360;core.skills.alchemy.level=80;core.skills.craft.level=80;
  for(const i of Object.values(ITEM_DATA))if(i.inp)life().learned[i.id]=true;
  gainItem('P04',2,20);gainItem('P04',2,80);gainItem('P05',2,20);gainItem('P05',2,80);
  lifeTarget='P09';wsBatch=1;wsMode='auto';wsFilter='전체';wsSearch='';r10Chain=true;r10ResetChoices();r10RecipeScreen();
 },
 state(){return {bag:structuredClone(core.inventory),target:lifeTarget,batch:wsBatch,mode:wsMode,picks:structuredClone(r10Picks),plan:wsCurrentPlan(ITEM_DATA[lifeTarget]).rootOutputs[0].q}},
 cauldron(){return {preview:r11Filled()?r10CauPreview():null,recipe:cauRecipe,result:cauResult,filled:r11Filled(),bag:structuredClone(core.inventory),chest:structuredClone(core.storage),phase:cauPhase}},
 researchSetup(){delete life().learned.P18;delete life().crafted.P18;life().orders=[];core.inventory=[];core.storage=[];core.fatigue=0;core.minute=360;for(const [id,n] of Object.entries(ITEM_DATA.P18.inp))gainItem(id,n,45);cauRecipe=null;cauSlots=[];r12BookOpen=false;r11Pane=false;cauRender();return core.inventory.map((x,k)=>({k,n:x.n}));},
 researchState(){return {known:recipeAllowed(ITEM_DATA.P18),book:structuredClone(r12ResearchState()),inventory:structuredClone(core.inventory),result:cauResult}},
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
 await page.locator('.r11-scene').waitFor({state:'visible'});
 check(await page.locator('.r11-kira').evaluate(i=>i.complete&&i.naturalWidth>0),'Kira art failed');
 await page.screenshot({path:'dist/cauldron-scene-r10.png'});
 await page.locator('.r11-pot').click();
 await page.locator('[data-r11-recipe]').selectOption('P09');
 const cauldron=()=>page.evaluate(()=>window.__workshopTest.cauldron());
 const before=await cauldron();const dbl=async loc=>{const p=await loc.boundingBox();await page.mouse.dblclick(p.x+p.width/2,p.y+p.height/2,{delay:40});};
 const drag=async (a,b,ms=0)=>{const p=await a.boundingBox(),q=await b.boundingBox();await page.mouse.move(p.x+p.width/2,p.y+p.height/2);await page.mouse.down();if(ms)await page.waitForTimeout(ms);await page.mouse.move(q.x+q.width/2,q.y+q.height/2,{steps:10});await page.mouse.up();await page.waitForTimeout(400)};
 check(await page.locator('[data-r11-bag] .r03-slot').count()===24,'illustrated bag missing');
 await dbl(page.locator('[data-r11-bag] [data-index="0"]'));await page.waitForTimeout(400);
 check((await cauldron()).filled===1,'double tap staging failed');
 await drag(page.locator('[data-r11-bag] [data-index="2"]'),page.locator('[data-r11-slot="1"]'),1200);
 check((await cauldron()).filled===2,'slow drag staging failed');
 check(JSON.stringify((await cauldron()).bag)===JSON.stringify(before.bag),'staging consumed material');
 await drag(page.locator('[data-r11-slot="1"]'),page.locator('.r11-board-host'));
 check((await cauldron()).filled===1,'return drag failed');
 await page.waitForTimeout(400);await dbl(page.locator('[data-r11-slot="0"]'));
 check((await cauldron()).filled===0,'return double tap failed');
 check(JSON.stringify((await cauldron()).bag)===JSON.stringify(before.bag),'return changed inventory');
 await page.locator('[data-act="cauAuto"]').click();
 const pre=await cauldron();
 check(!pre.preview.blocked&&pre.preview.msg.includes('Q22')&&pre.preview.cost.f===6&&pre.preview.cost.m===20,'cauldron preview differs from bench');
 await page.screenshot({path:'dist/cauldron-r10.png'});
 await page.locator('[data-act="cauBrew"]').click();
 await page.locator('[data-act="cauDone"]').waitFor({state:'visible',timeout:10000});
 check(await page.locator('.r11-scene.success').count()===1,'success pose missing');
 const post=await cauldron();
 check(post.result?.q===22&&post.bag.some(x=>x.id==='P09'&&x.q===22&&x.n===2),'cauldron actual production mismatch');
 await page.screenshot({path:'dist/cauldron-result-r10.png'});
 await page.locator('[data-act="cauDone"]').click();
 const ingredients=await page.evaluate(()=>window.__workshopTest.researchSetup());
 const research=()=>page.evaluate(()=>window.__workshopTest.researchState());
 check(!(await research()).known,'undiscovered recipe exposed');
 await page.locator('[data-act="r12Notebook"]').click();
 check(await page.locator('.r12-notebook').isVisible(),'research notebook missing');
 await page.locator('[data-act="r12NoteClose"]').click();
 await page.locator('.r11-pot').click();
 check(await page.locator('[data-r11-recipe] option[value="P18"]').count()===0,'unknown recipe available in select');
 for(const {k,n} of ingredients)for(let i=0;i<n;i++){await dbl(page.locator('[data-r11-bag] [data-index="'+k+'"]'));await page.waitForTimeout(400);}
 check(await page.locator('.r11-preview-icon').textContent()==='?','unknown result leaked');
 await page.locator('[data-act="cauBrew"]').click();
 await page.locator('[data-act="cauDone"]').waitFor({state:'visible',timeout:10000});
 const found=await research();check(found.known&&found.result?.fresh&&found.result.id==='P18'&&found.book.discoveries.P18,'discovery not registered');
 await page.screenshot({path:'dist/research-discovery-r10.png'});
 await page.locator('[data-act="cauDone"]').click();
 await page.locator('[data-act="r12Notebook"]').click();
 check(await page.locator('.r12-note-row').filter({hasText:'피라미 소금구이'}).isVisible(),'discovered recipe missing from notebook');
 await page.locator('[data-act="r12NoteTab:attempts"]').click();
 check(await page.locator('.r12-note-row').filter({hasText:'피라미 소금구이'}).isVisible(),'experiment history missing');
 await page.screenshot({path:'dist/research-notebook-r10.png'});
 await page.locator('[data-act="r12NoteClose"]').click();
 await page.locator('[data-act="wsFacility"]').click();
 check(await page.locator('.r10-tabs').isVisible()&&await page.locator('[data-act="r12recycle"]').isVisible(),'facility navigation missing');
 await page.locator('[data-act="wsRefinePanel"]').click();
 check(await page.locator('.r10-tabs').isVisible(),'refine navigation missing');
 check(errors.length===0,'browser errors '+errors.join(';'));
 console.log('R10 workshop: 136 visible recipes, icons, expandable tree, parent navigation, search, precise selection, compact layout, cauldron art, 24-slot bag, delayed drag, double tap, non-consuming staging, returns, commit, facility/refine PASS');
}finally{await browser.close();unlinkSync(testFile)}
