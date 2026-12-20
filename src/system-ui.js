// Shared two-pane storage, using the actual chest and bag data.
let r09StorageSelection=null,r09StorageLastTap=null;
function r09StorageAllowed(){return activeRoom?.id==='workshop'&&lifeView==='storage'&&!lifeWindow.hidden&&!coreBusy&&!transitionTimer}
function r09StorageMove(mode,index,all=false,item=null){
 if(!r09StorageAllowed()||!['storage','storageBag'].includes(mode))return false;
 const a=r03Data(mode),other=mode==='storage'?'storageBag':'storage',b=r03Data(other),x=a[index];
 if(!x||item&&x!==item)return false;
 if(!lifeTransfer(index,a,b,r03Cap(other),all?x.n:1)){coreToast('보관할 공간이 부족합니다.');return false;}
 r09StorageSelection=null;r09StorageLastTap=null;lifeSelected=-1;wsCheckpoint();coreRender(true);renderBag('storage');return true;
}
function r09StorageLock(mode,index){
 if(!r09StorageAllowed())return;const x=r03Data(mode)[index];if(!x)return;x.protected=!x.protected;r09StorageSelection={mode,index};r09StorageLastTap=null;wsCheckpoint();renderBag('storage');
}
function r09StorageDetail(){
 const panel=lifeContent.querySelector('.r09-store-detail');if(!panel)return;panel.replaceChildren();
 const s=r09StorageSelection,x=s&&r03Data(s.mode)[s.index];const label=document.createElement('span');label.className='r09-store-name';
 if(!x){label.textContent='물품을 다른 가방으로 끌어 놓거나 두 번 눌러 이동';panel.append(label);return;}
 label.textContent=itemLabel(x)+' · Q'+x.q+' · '+x.n+'개';panel.append(kitNode(x.id),label);
 const target=s.mode==='storage'?'가방':'창고';panel.append(r07TradeBtn(target+'로 1개',()=>r09StorageMove(s.mode,s.index)),r07TradeBtn('전부 이동',()=>r09StorageMove(s.mode,s.index,true)),r07TradeBtn(x.protected?'잠금 해제':'잠금',()=>r09StorageLock(s.mode,s.index)));
}
function kitNode(id){const w=document.createElement('span');w.className='r09-store-icon';w.innerHTML=kit(id);return w;}
function r09StorageTap(mode,index){
 if(!r09StorageAllowed())return;const x=r03Data(mode)[index],now=performance.now();
 if(x&&r09StorageLastTap?.mode===mode&&r09StorageLastTap.index===index&&now-r09StorageLastTap.time<=500){r09StorageLastTap=null;return r09StorageMove(mode,index,true,x);}
 r09StorageLastTap=x?{mode,index,time:now}:null;r09StorageSelection=x?{mode,index}:null;
 for(const board of lifeContent.querySelectorAll('[data-r09-store]'))for(const b of board.querySelectorAll('.r03-slot'))b.classList.toggle('r03-selected',!!x&&board.dataset.r09Store===mode&&Number(b.dataset.index)===index);
 r09StorageDetail();
}
const r09StorageCss=document.createElement('style');r09StorageCss.textContent=`
.r09-storage-root{height:100%;min-height:0;display:flex;flex-direction:column;gap:4px;flex:1}
.r09-storage-panes{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;flex:1;min-height:0}
.r09-store-detail{display:flex;gap:6px;align-items:center;justify-content:center;min-height:38px;color:#f4deb8;font-size:clamp(10px,1.1vw,14px);flex-wrap:wrap}
.r09-store-detail .r09-store-icon .ki{width:28px;height:28px;object-fit:contain}
.r09-store-detail button{background:var(--r05-tab) center/100% 100% no-repeat!important;color:#fff0d2!important;min-height:32px!important;padding:4px 10px!important;border:0!important;box-shadow:none!important;font:700 12px/1.1 system-ui,sans-serif!important}
#life-window.r06-character-panel #life-content:has(.r09-storage-root){padding:0!important;background:none!important;border:0!important;overflow:hidden!important;display:flex!important;flex-direction:column}
.r09-storage-root .r07-pages button{flex:0 1 32px;min-width:16px!important;padding:0 2px!important;font-size:11px!important}
`;document.head.append(r09StorageCss);
const r09BagBase=renderBag;renderBag=function(mode='bag'){
 if(mode!=='storage'){r09StorageSelection=null;r09StorageLastTap=null;return r09BagBase(mode);}
 if(activeRoom?.id!=='workshop'||!lifeOpen('storage','공방 창고'))return;
 const root=document.createElement('div'),panes=document.createElement('div'),detail=document.createElement('div');root.className='r09-storage-root';panes.className='r09-storage-panes';detail.className='r09-store-detail';
 panes.append(r03Board('storage'),r03Board('storageBag'));root.append(panes,detail);lifeContent.replaceChildren(root);r09StorageDetail();
};
// Only protect an active mandatory quality objective; ordinary free crafting is unchanged.
function r09QuestQuality(id){const l=life();if(!l.started||mainCheck(l.main))return 0;if(l.main===44&&id==='P116')return 55;if([5,6].includes(l.main)&&id==='P09')return 40;if(l.main===27&&id===r07Order.item)return r07Order.q;return 0;}
function r09QualityCheck(id,plan){const q=r09QuestQuality(id);if(q&&plan.rootOutputs.every(x=>x.q<q))throw Error('메인 의뢰 요구 Q'+q+' 미달 · 재료를 쓰기 전에 숙련도와 예상 품질을 확인하세요.');return plan;}
const r09PlanBase=wsCurrentPlan;wsCurrentPlan=function(i){return r09QualityCheck(i.id,r09PlanBase(i));};
const r09CommitBase=craftCommit;craftCommit=function(id,batch,opts=true){if(r09QuestQuality(id))r09QualityCheck(id,craftPlan(id,batch,core,opts));return r09CommitBase(id,batch,opts);};
