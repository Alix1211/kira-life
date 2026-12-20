// R10 cauldron stage: actual original inventory art, non-consuming material staging, separate scene layers.
const r11ArtData={background:/*DATA:cauldronArt-background*/null,cauldron:/*DATA:cauldronArt-cauldron*/null,mix:/*DATA:cauldronArt-mix*/null,success:/*DATA:cauldronArt-success*/null,failure:/*DATA:cauldronArt-failure*/null};
const r11Art=Object.fromEntries(Object.entries(r11ArtData).map(([k,v])=>{const bytes=Uint8Array.from(atob(v.split(',')[1]),c=>c.charCodeAt(0));return [k,URL.createObjectURL(new Blob([bytes],{type:'image/webp'}))]}));
let r11Pane=false,r11BagMode='cauBag',r11LastTap=null,r11ReturnTap=null,r11SlotSelected=-1,r11ReturnDrag=null,r11ClickUntil=0;
const r11Idle=()=>lifeView==='cauldron'&&!lifeWindow.hidden&&!cauBusy&&cauPhase==='idle';
const r11Filled=()=>cauSlots.filter(Boolean).length;
const r11Src=m=>m==='cauChest'?'s':'i';
const r11Hints=()=>cauRecipe?Object.entries(ITEM_DATA[cauRecipe].inp).flatMap(([id,n])=>Array(n).fill(id)):[];
function r11Staged(id){return cauSlots.reduce((n,s)=>n+(s?.id===id?1:0),0)}
function r11Remaining(src,k){const x=cauStore(src)[k];if(!x||!cauUsable(x))return 0;const own=x.n-cauUsedCount(src,k);const total=cauPool().filter(a=>a.x.id===x.id&&cauUsable(a.x)).reduce((n,a)=>n+a.x.n,0)-workshopReservation(core,x.id)-r11Staged(x.id);return Math.max(0,Math.min(own,total));}
function r11ResetTap(){r11LastTap=null;r11ReturnTap=null;r11SlotSelected=-1;}
const r11OriginalFit=cauFit;
cauFit=function(){cauSlots=cauSlots.map(s=>{if(!s)return null;const x=cauStore(s.src)[s.k];return !x||s.item&&s.item!==x?null:s});r11OriginalFit();for(const s of cauSlots)if(s&&!s.item)s.item=cauStore(s.src)[s.k];};
function r11CauPut(mode,index,dest){
 if(!r11Idle()||!r11Pane||!['cauBag','cauChest'].includes(mode)||mode==='cauChest'&&life().workshop<2)return false;
 cauFit();const src=r11Src(mode),x=cauStore(src)[index];if(!x||!r11Remaining(src,index)){coreToast('잠금·예약분 또는 사용 가능한 재료 수량을 확인하세요.');return false;}
 const hints=r11Hints();let at=dest===undefined||dest===''?-1:Number(dest);
 if(at>=0&&(!Number.isInteger(at)||at>=cauSlots.length||cauSlots[at]))at=-1;
 if(at>=0&&hints.length&&hints[at]!==x.id)at=-1;
 if(at<0)at=cauSlots.findIndex((s,k)=>!s&&(!hints.length||hints[k]===x.id));
 if(at<0){coreToast(cauRecipe?'이 제조법의 빈 재료 칸이 없습니다.':'가마솥이 가득 찼습니다.');return false;}
 cauSlots[at]={src,k:index,id:x.id,item:x};r11ResetTap();cauRender();return true;
}
function r11CauBagTap(mode,index){
 if(!r11Idle()||!r11Pane)return;const x=r03Data(mode)[index],now=performance.now();
 if(x&&r11LastTap?.mode===mode&&r11LastTap.index===index&&r11LastTap.item===x&&now-r11LastTap.at<=500){r11LastTap=null;return r11CauPut(mode,index);}
 r11LastTap=x?{mode,index,item:x,at:now}:null;
 for(const b of lifeContent.querySelectorAll('[data-r11-bag] .r03-slot'))b.classList.toggle('r03-selected',!!x&&+b.dataset.index===index);
 const detail=lifeContent.querySelector('.r11-bag-detail');if(detail)detail.textContent=x?ITEM_DATA[x.id].name+' · '+ITEM_DATA[x.id].el+' 속성 · Q'+x.q+' · 투입 가능 '+r11Remaining(r11Src(mode),index)+'개'+(ITEM_DATA[x.id].effect?' · '+ITEM_DATA[x.id].effect:''):'';
}
function r11CauLock(mode,index){
 if(!r11Idle()||!r11Pane)return;const x=r03Data(mode)[index];if(!x)return;
 if(cauSlots.some(s=>s?.item===x)){coreToast('투입한 재료는 먼저 반환하세요.');return;}
 x.protected=!x.protected;r11ResetTap();wsCheckpoint();cauRender();
}
function r11CauReturn(index){
 if(!r11Idle()||!r11Pane||!cauSlots[index])return false;
 cauSlots[index]=null;r11ResetTap();cauRender();return true;
}
function r11CauSlotTap(index){
 if(!r11Idle()||!r11Pane||performance.now()<r11ClickUntil)return;
 const s=cauSlots[index],now=performance.now();if(!s)return;
 if(r11ReturnTap?.index===index&&r11ReturnTap.item===s.item&&now-r11ReturnTap.at<=500)return r11CauReturn(index);
 r11ReturnTap={index,item:s.item,at:now};r11SlotSelected=index;
 for(const b of lifeContent.querySelectorAll('[data-r11-slot]'))b.classList.toggle('selected',+b.dataset.r11Slot===index);
 const ret=lifeContent.querySelector('[data-act="r11Return"]');if(ret)ret.disabled=false;
}
function r11CancelReturn(){if(!r11ReturnDrag)return;r11ReturnDrag.ghost?.remove();r11ReturnDrag=null;}
window.addEventListener('pointermove',e=>{const d=r11ReturnDrag;if(!d||e.pointerId!==d.pid)return;if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>=8){d.moved=true;const im=d.node.querySelector('img');if(im){d.ghost=im.cloneNode();d.ghost.className='r03-ghost';document.body.append(d.ghost);}}if(d.moved){if(e.cancelable)e.preventDefault();if(d.ghost){d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px';}}},{passive:false});
window.addEventListener('pointerup',e=>{const d=r11ReturnDrag;if(!d||e.pointerId!==d.pid)return;const moved=d.moved||Math.hypot(e.clientX-d.x,e.clientY-d.y)>=8;r11CancelReturn();if(moved){r11ClickUntil=performance.now()+350;const hit=document.elementFromPoint(e.clientX,e.clientY);if(hit?.closest('.r11-bag-panel'))r11CauReturn(d.index);}});
window.addEventListener('pointercancel',e=>{if(r11ReturnDrag?.pid===e.pointerId)r11CancelReturn()});window.addEventListener('blur',r11CancelReturn);
function r11BindReturnSlots(){for(const b of lifeContent.querySelectorAll('[data-r11-slot]')){const index=+b.dataset.r11Slot;if(!cauSlots[index])continue;b.addEventListener('pointerdown',e=>{if(e.button!==0||!e.isPrimary||!r11Idle())return;r11CancelReturn();r11ReturnDrag={node:b,index,pid:e.pointerId,x:e.clientX,y:e.clientY,moved:false};try{b.setPointerCapture(e.pointerId)}catch(_){}});b.addEventListener('lostpointercapture',e=>{if(r11ReturnDrag?.pid===e.pointerId)r11CancelReturn()});b.addEventListener('contextmenu',e=>e.preventDefault());}}
function r11Scene(){
 const result=cauPhase==='result'&&cauResult,brew=cauPhase==='brew',pose=result?(result.kind==='fail'?'failure':'success'):'mix',filled=r11Filled(),cls=result?(result.kind==='fail'?' fail':' success'):brew?' brew':' idle';
 const res=result?'<div class="r11-result"><div class="r11-result-art">'+kit(result.id)+'</div><b>'+htmlSafe(ITEM_DATA[result.id].name)+' ×'+result.n+'</b><span>Q'+result.q+(result.kind==='surprise'?' · 뜻밖의 결과':result.fresh?' · 새 제조법 발견':result.kind==='fail'?' · 실험 실패':' · 제작 성공')+'</span>'+(result.traits?.length?'<small>'+htmlSafe(wsNames(result.traits))+'</small>':'')+lifeBtn('확인','cauDone')+'</div>':'';
 return '<div class="r11-scene'+cls+'" style="background-image:url('+r11Art.background+')"><img class="r11-kira" src="'+r11Art[pose]+'" alt="키라" draggable="false"><button class="r11-pot" data-act="r11OpenPanel" aria-label="가마솥 재료 투입" '+(brew||result?'disabled':'')+'><img src="'+r11Art.cauldron+'" alt="" draggable="false"></button><div class="r11-glow"></div>'+(result?res:brew?'<div class="r11-brewing">합성 중</div>':'<div class="r11-scene-action">'+lifeBtn(filled?'가마솥 · '+filled+'개 투입 중':'가마솥','r11OpenPanel')+'</div>')+'</div>';
}
function r11RenderPanel(){
 const hints=r11Hints(),filled=r11Filled(),ready=cauRecipe?filled===cauNeed():filled>0,preview=ready?r10CauPreview():null,cost=preview?.cost??cauCost(),blocked=!ready||preview?.blocked||cauOver(cost),exact=ready?r10CauExact():null,known=exact&&recipeAllowed(exact),r=cauRecipe?ITEM_DATA[cauRecipe]:null;
 const recipes=Object.values(ITEM_DATA).filter(i=>cauIsAlc(i)&&recipeAllowed(i));
 const opt='<option value="">자유 합성</option>'+recipes.map(i=>'<option value="'+i.id+'" '+(i.id===cauRecipe?'selected':'')+'>'+htmlSafe(i.name)+' · T'+i.t+'</option>').join('');
 const slots=cauSlots.map((s,k)=>{const x=s&&cauStore(s.src)[s.k],hint=hints[k];return '<button class="k-slot r11-slot '+(x?'t'+ITEM_DATA[x.id].t:'empty')+'" data-r11-slot="'+k+'" data-act="r11Slot:'+k+'" aria-label="'+htmlSafe(x?itemLabel(x):hint?ITEM_DATA[hint].name:'빈 재료 칸')+'">'+(x?kit(x.id)+'<small>Q'+x.q+'</small>':hint?'<div class="r11-hint">'+kit(hint)+'</div><small>'+htmlSafe(ITEM_DATA[hint].name)+'</small>':'<b>+</b>')+'</button>'}).join('');
 const outcome=preview?'<div class="r11-preview-icon">'+(known?kit(exact.id):'<b>?</b>')+'</div><div><strong>'+htmlSafe(known?exact.name:'미확인 결과')+'</strong><small>'+htmlSafe(preview.blocked?preview.msg:known?preview.msg:'새로운 제조법 또는 뜻밖의 결과')+'</small><small>'+cost.m+'분 · 피로 +'+cost.f+'</small></div>':'<div class="r11-preview-icon"><b>?</b></div><div><strong>예상 결과</strong><small>재료를 투입하세요.</small></div>';
 k14Wrap(r10Tabs('experiment')+'<div class="r11-layout"><section class="r11-bag-panel"><div class="r11-bag-tabs">'+lifeBtn('가방','r11Bag:cauBag',false,r11BagMode==='cauBag'?'class="selected"':'')+(life().workshop>=2?lifeBtn('창고','r11Bag:cauChest',false,r11BagMode==='cauChest'?'class="selected"':''):'')+'</div><div class="r11-board-host"></div><div class="r11-bag-detail">재료를 두 번 누르거나 가마솥으로 끌어 놓으세요.</div></section><section class="r11-input-panel"><div class="r11-head"><h2>가마솥</h2><span>'+filled+' / '+cauNeed()+'</span></div><select data-r11-recipe aria-label="합성 제조법">'+opt+'</select><div class="r11-slots">'+slots+'</div><div class="r11-preview '+(preview?.blocked?'blocked':'')+'">'+outcome+'</div><div class="r11-small-actions">'+lifeBtn('자동 투입','cauAuto',!r)+lifeBtn('반환','r11Return',r11SlotSelected<0)+lifeBtn('비우기','cauClearAll',!filled)+'</div><div class="r11-actions">'+lifeBtn('공방으로','r11ClosePanel')+lifeBtn('합성 시작','cauBrew',blocked,'class="primary"')+'</div></section></div>');
 const host=lifeContent.querySelector('.r11-board-host');if(life().workshop<2)r11BagMode='cauBag';host.append(r03Board(r11BagMode));const src=r11Src(r11BagMode);
 for(const b of host.querySelectorAll('.r03-slot')){const idx=+b.dataset.index,x=cauStore(src)[idx];if(!x)continue;const left=r11Remaining(src,idx);const e=b.querySelector('em')??document.createElement('em');e.textContent=left;if(!e.parentNode)b.append(e);b.classList.toggle('r11-unusable',!left);b.title=itemLabel(x)+' · 투입 가능 '+left;}
 r11BindReturnSlots();
}
cauRender=function(open){
 if(open){if(cauBusy)return;if(!wsAtBench()||!lifeOpen('cauldron','연금술 · 가마솥'))return;clearTimeout(cauTimer);cauRecipe=null;cauSlots=[];cauPhase='idle';cauResult=null;cauPicker=null;cauBusy=false;r11Pane=false;r11BagMode='cauBag';r11ResetTap();}
 else if(lifeView!=='cauldron')return;
 cauFit();if(cauPhase!=='idle')r11Pane=false;
 if(r11Pane&&r11Idle())r11RenderPanel();else k14Wrap(r10Tabs('experiment')+r11Scene());
 const root=lifeContent.querySelector('.k-root');if(root)root.classList.add('r11-root');
};
const r11ActionBase=lifeAction;
lifeAction=function(a,k){
 if(lifeView==='cauldron'){
  if(a==='r11OpenPanel'){if(r11Idle()){r11Pane=true;r11ResetTap();cauRender();}return;}
  if(a==='r11ClosePanel'){if(r11Idle()){r11Pane=false;r11ResetTap();cauRender();}return;}
  if(a==='r11Bag'){if(r11Idle()&&(k==='cauBag'||k==='cauChest'&&life().workshop>=2)){r11BagMode=k;r11ResetTap();cauRender();}return;}
  if(a==='r11Slot')return r11CauSlotTap(+k);
  if(a==='r11Return')return r11CauReturn(r11SlotSelected);
  if(a==='cauAuto'){if(r11Idle()){cauAutoFill();cauFit();r11ResetTap();cauRender();}return;}
  if(a==='cauClearAll'){if(r11Idle()){cauSlots=[];r11ResetTap();cauRender();}return;}
  if(a==='cauDone'){if(cauPhase==='result'){r11Pane=false;r11ResetTap();}return r11ActionBase(a,k);}
  if(cauBusy&&a!=='cauBrew')return;
 }
 return r11ActionBase(a,k);
};
lifeContent.addEventListener('change',e=>{if(!e.target.hasAttribute('data-r11-recipe')||!r11Idle())return;const id=e.target.value;if(id&&(!ITEM_DATA[id]||!cauIsAlc(ITEM_DATA[id])||!recipeAllowed(ITEM_DATA[id])))return;cauRecipe=id||null;cauSlots=[];r11ResetTap();cauRender();});
const r11CSS=document.createElement('style');r11CSS.textContent=`
#life-window:has(.r11-root) .life-shell{width:min(1500px,98vw)!important;height:96dvh!important;max-height:96dvh!important;padding:clamp(30px,6vh,46px) clamp(34px,4.6vw,64px) clamp(21px,3.8vh,32px)!important}
#life-content:has(.r11-root){display:flex!important;flex-direction:column!important;overflow:hidden!important;min-height:0!important}
#life-content>.r11-root{flex:1;min-height:0;height:auto!important;gap:5px!important;display:flex;flex-direction:column}
.r11-root .r10-tabs{flex:none}
.r11-scene{position:relative;flex:1;min-height:0;overflow:hidden;background-size:cover;background-position:center 53%;border:1px solid #b99a65;border-radius:5px;isolation:isolate}
.r11-kira{position:absolute;left:50%;bottom:19%;height:79%;width:48%;object-fit:contain;object-position:center bottom;transform:translateX(-50%);transform-origin:center bottom;filter:drop-shadow(0 5px 8px #2b132944);animation:r11-breathe 3.7s ease-in-out infinite;pointer-events:none}
.r11-root .r11-pot{position:absolute;bottom:1%;left:50%;width:42%;height:67%;min-height:0!important;transform:translateX(-50%);background:none!important;border:none!important;box-shadow:none!important;padding:0!important;z-index:2;touch-action:manipulation}
.r11-pot img{width:100%;height:100%;object-fit:contain;object-position:center bottom;filter:drop-shadow(0 6px 6px #190c2266)}
.r11-root .r11-pot:disabled{opacity:1!important;filter:none!important}
.r11-result{box-sizing:border-box;max-height:92%;overflow:auto;overscroll-behavior:contain;overflow-wrap:anywhere}
.r11-result b,.r11-result span,.r11-result small{max-width:100%;overflow-wrap:anywhere}
.r11-bag-detail{overflow-wrap:anywhere;line-height:1.3;max-height:3.9em;overflow:auto}
.r11-input-panel select{min-width:0;max-width:100%;text-overflow:ellipsis}
.r11-preview>div:not(.r11-preview-icon){min-width:0;flex:1;overflow-wrap:anywhere}
.r11-preview .r12-repeat{min-width:0;overflow-wrap:anywhere}
.r11-root .r11-slot small{max-width:100%;white-space:normal}
@media(max-height:520px){.r11-result{top:4%;padding:8px 6px;gap:4px}.r11-result-art .ki{width:56px;height:56px}.r11-result button{min-height:30px!important}.r11-bag-detail{max-height:2.6em}}
.r11-glow{position:absolute;z-index:3;pointer-events:none;left:36%;top:48%;width:28%;height:24%;background:radial-gradient(ellipse,#f0baff50,transparent 72%);mix-blend-mode:screen;animation:r11-glimmer 3s ease-in-out infinite}
.r11-scene.brew .r11-glow{animation:r11-glimmer .55s ease-in-out infinite;background:radial-gradient(ellipse,#f2c0ffb0,transparent 70%)}
.r11-scene.brew .r11-kira{animation:r11-mix .85s ease-in-out infinite}
.r11-scene.success .r11-kira{animation:r11-cheer .5s ease-out 2}
.r11-scene-action,.r11-brewing{position:absolute;left:50%;bottom:3%;transform:translateX(-50%);z-index:5}
.r11-scene-action button,.r11-brewing{min-height:36px!important;padding:5px 26px!important;background:var(--r05-tab) center/100% 100% no-repeat,#60452f!important;color:#ffebc4!important;font-weight:700}
.r11-result{position:absolute;right:3%;top:14%;width:27%;z-index:6;display:flex;flex-direction:column;align-items:center;gap:7px;padding:18px 10px;border:1px solid #d4b479;background:#24192bea;color:#ffedc9;border-radius:8px;text-align:center;box-shadow:0 5px 18px #0006;animation:r11-pop .4s ease-out}
.r11-result-art .ki{width:clamp(65px,10vw,135px);height:clamp(65px,10vw,135px);object-fit:contain}
.r11-result b{font-size:clamp(14px,1.7vw,21px)}
.r11-result span{font-size:clamp(12px,1.3vw,17px)}
.r11-result button{width:85%;min-height:38px!important}
.r11-layout{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;color:#f3e2c2}
.r11-bag-panel,.r11-input-panel{display:flex;flex-direction:column;min-width:0;min-height:0;gap:5px}
.r11-board-host{flex:1;min-height:0;display:flex;flex-direction:column}
.r11-board-host>.r03-board-wrap{flex:1;min-height:0;width:100%}
.r11-bag-tabs{display:flex;gap:5px;justify-content:center;flex:none}
.r11-bag-tabs button{min-height:30px!important;padding:4px 18px!important}
.r11-bag-detail{font-size:12px;text-align:center;min-height:16px;color:#d7c29b}
.r11-board-host .r03-slot.r11-unusable .ki{opacity:.35}
.r11-input-panel{padding:10px 13px;background:#241c2bbd;border:1px solid #a98b5b90;border-radius:6px}
.r11-head{display:flex;justify-content:space-between;align-items:center;flex:none;border-bottom:1px solid #b79a6555;padding-bottom:5px}
.r11-head h2{margin:0!important;font-size:clamp(16px,2vw,24px)!important}
.r11-head span{color:#e1c58c}
.r11-input-panel select{min-height:34px;flex:none;background:#261d2b!important;color:#f4ddbc!important;padding:3px 8px;border:1px solid #9e805b!important;font:600 14px system-ui,sans-serif}
.r11-slots{flex:1;min-height:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:minmax(52px,1fr);gap:7px;align-content:start;overflow:auto;padding:4px;touch-action:pan-y}
.r11-root button.r11-slot{position:relative;display:flex;flex-direction:column;justify-content:center;align-items:center;min-height:0!important;width:100%;padding:3px!important;aspect-ratio:auto!important;touch-action:none;overflow:hidden}
.r11-slot .ki{width:min(100%,70px);height:min(75%,70px);object-fit:contain;flex:none}
.r11-slot .r11-hint{width:100%;height:65%;display:grid;place-items:center;opacity:.28;pointer-events:none}
.r11-hint .ki{height:100%;width:100%}
.r11-slot small{font:600 clamp(9px,1vw,13px)/1.1 system-ui,sans-serif;color:#f1d4a2;max-width:100%;overflow-wrap:anywhere}
.r11-slot b{font-size:24px;color:#a58c85}
.r11-preview{display:flex;gap:10px;align-items:center;min-height:65px;padding:6px 8px;border:1px solid #ad8c5c66;background:#302435;flex:none}
.r11-preview-icon{width:52px;height:52px;display:grid;place-items:center;flex:none;color:#e5c58c;font-size:28px}
.r11-preview-icon .ki{width:100%;height:100%;object-fit:contain}
.r11-preview>div:last-child{display:flex;flex-direction:column;gap:2px;min-width:0}
.r11-preview strong{font-size:15px;color:#f1d6a0}
.r11-preview small{font-size:11px;line-height:1.2;color:#d5c4ae}
.r11-preview.blocked small{color:#f0a38c}
.r11-small-actions,.r11-actions{display:flex;gap:5px;flex:none}
.r11-small-actions button,.r11-actions button{flex:1;min-width:0;padding:4px!important;min-height:33px!important}
.r11-actions button.primary{flex:1.6;background:var(--r05-tab) center/100% 100% no-repeat,#87643e!important;color:#ffedc4!important;font-size:16px!important;min-height:40px!important}
@keyframes r11-breathe{0%,100%{transform:translateX(-50%) scale(1)}50%{transform:translateX(-50%) scale(1.008,1.015)}}
@keyframes r11-mix{0%,100%{transform:translateX(-50%) rotate(-.4deg)}50%{transform:translateX(-50%) rotate(.4deg) translateY(-2px)}}
@keyframes r11-cheer{0%,100%{transform:translateX(-50%)}50%{transform:translateX(-50%) translateY(-9px)}}
@keyframes r11-glimmer{0%,100%{opacity:.36;transform:scale(.9)}50%{opacity:.95;transform:scale(1.12)}}
@keyframes r11-pop{from{opacity:0;transform:translateY(8px) scale(.96)}to{opacity:1;transform:none}}
@media(max-height:620px){.r11-layout{gap:6px}.r11-input-panel{padding:6px 8px;gap:4px}.r11-preview{min-height:49px;padding:3px 5px}.r11-preview-icon{width:40px;height:40px}.r11-preview small{font-size:10px}.r11-slots{gap:4px;grid-auto-rows:minmax(43px,1fr)}.r11-small-actions button{min-height:27px!important}.r11-actions button.primary{min-height:34px!important}.r11-bag-detail{font-size:10px}.r11-bag-tabs button{min-height:26px!important}}
@media(prefers-reduced-motion:reduce){.r11-kira,.r11-glow,.r11-result{animation:none!important}}
`;document.head.append(r11CSS);
