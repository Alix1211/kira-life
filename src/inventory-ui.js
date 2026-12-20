// R03 step 1: actual illustrated inventory board. 24 slots per page; keep compact game inventory and all existing item rules.
const r03Art=/*DATA:uiR03Inventory*/null;
const r03Css=document.createElement('style');r03Css.textContent=
'#life-window:has(.r03-layout) .life-shell{width:min(1440px,97vw)!important;height:96dvh!important;max-height:96dvh!important;padding:8px 12px 10px!important;background:none!important;border:0!important;box-shadow:none!important}'+
'#life-window:has(.r03-layout) header{padding:0 8px!important;margin:0 0 4px!important;border:0!important;min-height:32px!important;font-size:20px!important;text-shadow:0 2px 4px #000}'+
'#life-window:has(.r03-layout) #life-content{padding:0!important;overflow:hidden!important}'+
'.r03-root{height:100%;min-height:0;display:flex;flex-direction:column;gap:6px!important}.r03-root>.k-tabs{border:0;padding:0!important;flex-wrap:wrap}.r03-root>.k-tabs button{height:36px!important;min-height:36px!important}'+
'.r03-layout{display:grid;grid-template-columns:minmax(0,.82fr) minmax(0,1.18fr);gap:12px;flex:1;min-height:0;align-items:stretch}.r03-left{min-height:0;min-width:0;overflow:auto;display:flex;flex-direction:column;padding:18px!important;color:#f4e6cd;background:#291e29e8;border:1px solid #c6a57399;border-radius:9px;box-shadow:0 8px 30px #0008}'+
'.r03-left .k-detail{background:none!important;border:0!important;padding:0!important;flex:1}.r03-left .r02-hero{min-height:150px}.r03-left .k-eqgrid{grid-template-columns:repeat(4,minmax(44px,1fr))!important;flex:1;overflow:auto}.r03-left .r02-equip{grid-template-columns:minmax(0,1fr) minmax(0,1.6fr)!important;flex:1}.r03-left .k-eq small{font-size:10px!important}'+
'.r03-board-wrap{display:flex;align-items:center;justify-content:center;min-width:0;min-height:0;container-type:size}.r03-board{position:relative;width:min(100cqw,120cqh);aspect-ratio:1374/1145;flex:none;background-image:url("'+r03Art.bag+'");background-size:100% 100%;background-repeat:no-repeat;color:#41291d;filter:drop-shadow(0 5px 8px #0006)}'+
'.r03-board .r03-slot{position:absolute!important;min-height:0!important;min-width:0!important;display:grid;place-items:center;aspect-ratio:auto!important;padding:3px!important;box-sizing:border-box!important;background:none!important;border:0!important;border-radius:7%!important;box-shadow:none!important;touch-action:none;overflow:hidden}'+
'.r03-board .r03-slot>.ki{width:88%;height:88%;max-width:none;max-height:none;object-fit:contain;pointer-events:none;filter:drop-shadow(0 2px 2px #402a285e)}'+
'.r03-board .r03-slot.r03-selected{outline:2px solid #ffe39f;outline-offset:-3px;background:#ffda7233!important;box-shadow:inset 0 0 0 2px #74562c!important}.r03-board .r03-slot.r03-unavailable{background:#39271a66!important;pointer-events:none}.r03-board .r03-slot.r03-dragging{opacity:.3}'+
'.r03-slot em{position:absolute;right:6%;bottom:3%;font-size:clamp(10px,1.4vw,18px);font-weight:900;font-style:normal;color:#fff5d9;text-shadow:0 1px 3px #351f0f,0 0 3px #351f0f}.r03-slot u{position:absolute;left:7%;top:7%;width:8px;height:8px;border-radius:50%;background:#b080d7;box-shadow:0 0 0 1px #4a2a5d}'+
'.r03-board-label,.r03-board-value{position:absolute;display:flex;justify-content:center;align-items:center;pointer-events:none;font-size:clamp(10px,1.55vw,20px);font-weight:800;color:#fff0d2;text-shadow:0 1px 3px #27151a;white-space:nowrap}.r03-board-label{left:32%;top:9.5%;width:36%;height:7%}.r03-board-value.gold{left:27%;top:19.9%;width:19%;height:3.3%}.r03-board-value.cap{left:59%;top:19.9%;width:20%;height:3.3%}'+
'.r03-footer{position:absolute;left:21%;top:89.7%;width:58%;height:5.8%;display:flex;align-items:center;justify-content:center;gap:4px}.r03-footer button{min-height:0!important;height:84%!important;min-width:0!important;padding:0 7px!important;font-size:clamp(9px,1.05vw,14px)!important;border:0!important;background:#583346!important;box-shadow:none!important;border-radius:4px!important;white-space:nowrap}.r03-footer span{font-size:clamp(9px,1.1vw,14px);color:#fff0d2;font-weight:700;white-space:nowrap}.r03-ghost{position:fixed;width:64px;height:64px;object-fit:contain;transform:translate(-50%,-50%);z-index:200;pointer-events:none;filter:drop-shadow(0 3px 5px #0009)}'+
'@media(max-height:550px){.r03-left{padding:8px!important}.r03-root>.k-tabs button{height:30px!important;min-height:30px!important}.r03-layout{gap:6px}.r03-left .r02-equip{grid-template-columns:1fr 1.5fr!important}}';
document.head.append(r03Css);
let r03Page={bag:0,equipment:0,storage:0},r03Drag=null,r03ClickUntil=0;
const r03OriginalBag=renderBag;
function r03Data(mode){return mode==='storage'?core.storage:core.inventory}
function r03Cap(mode){return mode==='storage'?chestCap(core):bagCap(core)}
function r03Change(mode){lifeSelected=-1;renderBag(mode)}
function r03Sort(mode,kind){const a=r03Data(mode);const tier=(x,y)=>(ITEM_DATA[y.id]?.t||0)-(ITEM_DATA[x.id]?.t||0)||y.q-x.q||x.id.localeCompare(y.id);const cmp=kind==='type'?(x,y)=>String(ITEM_DATA[x.id]?.cat||'').localeCompare(String(ITEM_DATA[y.id]?.cat||''),'ko')||tier(x,y):kind==='price'?(x,y)=>lifePrice(ITEM_DATA[y.id],y.q,false)-lifePrice(ITEM_DATA[x.id],x.q,false)||tier(x,y):tier;a.sort(cmp);r03Page[mode]=0;r03Change(mode)}
function r03Cancel(){if(!r03Drag)return;r03Drag.ghost?.remove();r03Drag.node.classList.remove('r03-dragging');r03Drag=null}
window.addEventListener('pointermove',e=>{const d=r03Drag;if(!d||e.pointerId!==d.pid)return;if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>=8){d.moved=true;d.node.classList.add('r03-dragging');const im=d.node.querySelector('img');if(im){d.ghost=im.cloneNode();d.ghost.className='r03-ghost';document.body.append(d.ghost)}}if(d.moved){e.preventDefault();if(d.ghost){d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px'}}},{passive:false});
window.addEventListener('pointerup',e=>{const d=r03Drag;if(!d||e.pointerId!==d.pid)return;const at=document.elementFromPoint(e.clientX,e.clientY)?.closest('.r03-slot');const moved=d.moved;r03Cancel();if(!moved)return;r03ClickUntil=performance.now()+350;if(d.mode==='equipment'){const gear=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-r04-gear]');if(gear){r04EquipFromBag(d.index,gear.dataset.r04Gear);return;}}const a=r03Data(d.mode),j=Number(at?.dataset.index);if(at&&Number.isInteger(j)&&j>=0&&j<r03Cap(d.mode)&&j!==d.index&&a[d.index]){if(j<a.length){[a[d.index],a[j]]=[a[j],a[d.index]];}else{const [it]=a.splice(d.index,1);a.push(it);}r03Change(d.mode)}});
window.addEventListener('pointercancel',r03Cancel);window.addEventListener('blur',r03Cancel);
function r03Board(mode){
 const a=r03Data(mode),cap=r03Cap(mode),pages=Math.max(1,Math.ceil(cap/24));
 if(lifeSelected>=0&&lifeSelected<a.length)r03Page[mode]=Math.floor(lifeSelected/24);
 const page=r03Page[mode]=Math.max(0,Math.min(pages-1,r03Page[mode]||0));
 const wrap=document.createElement('div');wrap.className='r03-board-wrap';const board=document.createElement('div');board.className='r03-board';wrap.append(board);
 const lab=(cls,t)=>{const n=document.createElement('span');n.className=cls;n.textContent=t;board.append(n)};
 lab('r03-board-label',mode==='storage'?'공방 창고':'소지품');lab('r03-board-value gold',core.gold.toLocaleString('ko-KR')+' G');lab('r03-board-value cap',a.length+' / '+cap);
 for(let k=0;k<24;k++){const idx=page*24+k,x=a[idx];const b=document.createElement('button');b.type='button';b.className='r03-slot'+(idx===lifeSelected?' r03-selected':'')+(idx>=cap?' r03-unavailable':'');b.dataset.index=idx;b.style.left=(12.75+(k%6)*12.62)+'%';b.style.top=(26.2+Math.floor(k/6)*14.98)+'%';b.style.width='11.55%';b.style.height='13.65%';b.style.padding='0';b.disabled=idx>=cap;b.setAttribute('aria-label',x?itemLabel(x):idx>=cap?'잠긴 칸':'빈 칸');
  if(x){b.innerHTML=kit(x.id)+(x.n>1?'<em>'+x.n+'</em>':'')+(x.protected?'<u></u>':'');b.title=itemLabel(x);b.addEventListener('pointerdown',e=>{if(e.button!==0)return;r03Cancel();r03Drag={node:b,index:idx,mode,pid:e.pointerId,x:e.clientX,y:e.clientY,moved:false};try{b.setPointerCapture(e.pointerId)}catch(_){}})}
  b.onclick=e=>{if(performance.now()<r03ClickUntil){e.preventDefault();return;}if(!x){lifeSelected=-1;renderBag(mode);return;}lifeSelected=idx;if(mode==='equipment'){r04SelectedGear='';renderBag('equipment')}else renderBag(mode)};board.append(b);
 }
 const foot=document.createElement('div');foot.className='r03-footer';const btn=(label,fn,disabled=false)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.disabled=disabled;b.onclick=fn;foot.append(b);return b};
 btn('‹',()=>{r03Page[mode]--;r03Change(mode)},page===0);const n=document.createElement('span');n.textContent=(page+1)+' / '+pages;foot.append(n);btn('›',()=>{r03Page[mode]++;r03Change(mode)},page===pages-1);btn('티어',()=>r03Sort(mode,'tier'));btn('가격',()=>r03Sort(mode,'price'));btn('종류',()=>r03Sort(mode,'type'));board.append(foot);
 return wrap;
}
renderBag=function(mode='bag'){
 r03OriginalBag(mode);if(lifeView!==mode)return;
 const root=lifeContent.querySelector('.k-root');if(!root)return;
 const nav=root.querySelector('.k-tabs');const detail=root.querySelector('.k-detail');const equipment=root.querySelector('.r02-equip');if(!nav||(!detail&&!equipment))return;
 root.classList.add('r03-root');root.classList.remove('r02-inventory');const left=document.createElement('div');left.className='r03-left';left.append(mode==='equipment'?equipment:detail);
 const skill=document.createElement('button');skill.type='button';skill.innerHTML=kimg('quest')+'<span>스킬</span>';skill.onclick=()=>battleSkillPanel();nav.append(skill);
 const layout=document.createElement('div');layout.className='r03-layout';layout.append(left,r03Board(mode));root.replaceChildren(nav,layout);
};
