// R06 trade: two-pane merchant and inventory, ARPG-style gestures; all transactions use existing economy.
const r07TradeCSS=document.createElement('style');
r07TradeCSS.textContent=String.raw`
.r03-board-wrap{display:grid!important;grid-template-rows:minmax(0,1fr) 34px!important;gap:4px!important;align-items:stretch!important;justify-content:stretch!important}
.r07-board-stage{display:flex;align-items:center;justify-content:center;min-width:0;min-height:0;container-type:size}
.r07-pages{display:flex;justify-content:center;align-items:center;gap:4px;flex-wrap:nowrap;min-width:0}
.r07-pages button{flex:0 1 40px;min-width:23px!important;min-height:28px!important;height:28px!important;padding:0 4px!important;border:0!important;background:var(--r05-tab) center/100% 100% no-repeat!important;color:#fff0d0!important;box-shadow:none!important;font:700 13px/1 system-ui,sans-serif!important}
.r07-pages button[aria-selected=true]{filter:brightness(1.38) saturate(1.15);color:white!important}
.r03-slot .r07-lock{position:absolute!important;left:7%!important;top:7%!important;width:19%!important;height:22%!important;border-radius:3px!important;background:#b78b49!important;box-shadow:0 0 0 1px #40251c!important;pointer-events:none}
.r03-slot .r07-lock:before{content:'';position:absolute;left:20%;right:20%;top:-42%;height:65%;border:2px solid #d9b36f;border-bottom:0;border-radius:5px 5px 0 0;box-sizing:border-box}
.r03-slot .r07-lock:after{content:'';position:absolute;left:42%;top:35%;width:17%;height:40%;background:#4a2b20;border-radius:2px}
#life-window:has(.r07-trade-root) .life-shell{width:min(1500px,97vw)!important;height:96dvh!important;max-height:96dvh!important;padding:8px 12px 12px!important;background:none!important;border:0!important;box-shadow:none!important;overflow:hidden!important}
#life-window:has(.r07-trade-root) .life-shell>header{background:none!important;border:0!important;padding:0 8px 4px!important;margin:0!important;min-height:36px!important;flex:0 0 36px!important}
#life-window:has(.r07-trade-root) #life-content{display:flex!important;flex-direction:column!important;overflow:hidden!important;padding:0!important;min-height:0!important;flex:1!important}
.r07-trade-root{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;min-height:0;flex:1;height:100%}
.r07-merchant{min-width:0;min-height:0;display:flex;flex-direction:column;gap:7px;box-sizing:border-box;padding:clamp(35px,6vh,52px) clamp(25px,3vw,42px) clamp(26px,4.7vh,40px);background:#332431 var(--atelier-panel) center/100% 100% no-repeat;color:#f9ead0;overflow:hidden;filter:drop-shadow(0 4px 8px #0005)}
.r07-merchant h2{font-size:clamp(15px,1.8vw,24px);line-height:1.2;color:#f5d9a0;margin:0;flex:none}
.r07-merchant-top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:2px 0 6px;border-bottom:1px solid #c29b7055}
.r07-merchant-top h2{min-width:0;overflow-wrap:anywhere;font-size:clamp(14px,1.6vw,21px)!important;margin:0!important;line-height:1.2}
.r07-merchant-top b{flex:none;font-size:clamp(12px,1.3vw,18px);white-space:nowrap;color:#ffdfa5}
.r07-merchant-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,155px),1fr));align-content:start;gap:6px;flex:1;min-height:0;overflow:auto;padding:3px;overscroll-behavior:contain}
.r07-good{position:relative;min-width:0;min-height:55px!important;display:grid;grid-template-columns:40px minmax(0,1fr);gap:6px;text-align:left;align-items:center;padding:6px!important;border:1px solid #b78d6577!important;border-radius:5px!important;background:linear-gradient(135deg,#553b46,#2e202e)!important;color:#fce8c7!important;touch-action:pan-y;user-select:none}
.r07-good>.ki{width:37px;height:37px;object-fit:contain;pointer-events:none}
.r07-good span{display:flex;flex-direction:column;gap:3px;min-width:0;pointer-events:none}
.r07-good b{font-size:clamp(11px,1.12vw,15px);line-height:1.15;overflow-wrap:anywhere}
.r07-good small{font-size:clamp(9px,.9vw,12px);color:#e0c5a7;line-height:1.15}
.r07-good em{font-size:clamp(10px,1vw,14px);color:#ffdda0;font-style:normal;font-weight:700;line-height:1.15}
.r07-good[aria-selected=true]{outline:2px solid #edc37f;outline-offset:-2px;background:#785344!important}
.r07-good[data-unavailable=true]{opacity:.52}
.r07-good.r07-moving{opacity:.35}
.r07-trade-info{min-height:100px;flex:none;border-top:1px solid #d1a87866;padding:7px 0 0;display:grid;gap:5px}
.r07-trade-info h3{font-size:clamp(13px,1.3vw,18px);margin:0;color:#f8d8a3;line-height:1.2}
#life-content .r07-trade-info p,#life-content .r07-trade-hint{font-size:clamp(10px,1vw,13px);line-height:1.4;margin:0;color:#e9d4bd}
#life-content .r07-trade-info h3{margin:0!important;font-size:clamp(12px,1.25vw,16px)!important;line-height:1.2}
.r07-trade-actions{display:flex;align-items:center;gap:5px;flex-wrap:wrap}
.r07-trade-actions button,.r07-bulk{background:var(--r05-tab) center/100% 100% no-repeat!important;color:#fff0d2!important;min-height:33px!important;padding:4px 10px!important;border:0!important;box-shadow:none!important;font:700 clamp(10px,1.05vw,14px)/1.1 system-ui,sans-serif!important}
.r07-trade-actions button:disabled,.r07-bulk:disabled{opacity:.4!important}
.r07-bulk[data-confirm=true]{filter:brightness(1.4);color:#fff5d5!important}
.r07-trade-message{min-height:1.4em;line-height:1.3;font-size:clamp(10px,1vw,13px);color:#ffdda0;overflow-wrap:anywhere}
.r07-upgrade{grid-column:1/-1;border-color:#dfb97a!important;background:linear-gradient(120deg,#654343,#382637)!important}
@media(max-height:600px){.r03-board-wrap{grid-template-rows:minmax(0,1fr) 27px!important;gap:2px!important}.r07-pages button{min-height:25px!important;height:25px!important}.r07-merchant{padding:clamp(27px,6vh,36px) clamp(24px,3vw,33px) clamp(24px,4.7vh,30px);gap:4px}.r07-good{min-height:45px!important;grid-template-columns:30px minmax(0,1fr);padding:4px!important}.r07-good>.ki{width:29px;height:29px}.r07-trade-actions button,.r07-bulk{min-height:29px!important;padding:3px 8px!important}.r07-trade-info{min-height:90px;gap:3px;padding-top:4px}}
`;
document.head.append(r07TradeCSS);
let r07TradeSelection=null,r07TradeLastTap=null,r07TradeConfirm=null,r07TradeMessage='',r07TradeMerchant=null,r07TradeDrag=null,r07TradeClickUntil=0;
function r07TradeActive(){return lifeView==='shop'&&!lifeWindow.hidden&&lifeNPC===r07TradeMerchant&&!coreBusy&&!transitionTimer}
function r07TradeSave(){coreRender(true);wsCheckpoint()}
function r07TradeSay(message){r07TradeMessage=message;if(r07TradeActive())renderShop(lifeNPC);else coreToast(message)}
function r07ToggleLock(mode,index){
 if(lifeWindow.hidden||lifeView!==mode)return;
 const a=r03Data(mode),x=a[index];if(!x)return;x.protected=!x.protected;
 r07TradeConfirm=null;r07TradeLastTap=null;r07TradeSave();
 if(mode==='shop'){r07TradeSelection={kind:'bag',index};lifeSelected=index;r07TradeSay(x.protected?'물품을 잠갔습니다.':'물품 잠금을 해제했습니다.')}
 else{lifeSelected=index;renderBag(mode)}
}
function r07TradeSellable(index){
 const x=core.inventory[index];if(!x||x.protected||x.charge||wsSellPrice(x)<1)return 0;
 return Math.max(0,Math.min(x.n,countItem(core.inventory,x.id)-workshopReservation(core,x.id)));
}
function r07Sell(index,all=false){
 if(!r07TradeActive())return false;const x=core.inventory[index],n=Math.min(all?Infinity:1,r07TradeSellable(index));
 r07TradeConfirm=null;r07TradeLastTap=null;
 if(!x||!n){r07TradeSay('잠금·충전·주문 예약 또는 판매 불가 물품입니다.');return false}
 const price=wsSellPrice(x,n),name=ITEM_DATA[x.id].name;
 if(!lifeSell(index,n)){r07TradeSay('판매 조건을 확인하세요.');return false}
 lifeSelected=-1;r07TradeSelection=null;r07TradeSave();r07TradeSay(name+' '+n+'개 · '+price.toLocaleString()+' G 판매');return true
}
function r07TradeBuy(index,n=1){
 if(!r07TradeActive())return false;const name=npcName(lifeNPC),r=stockFor(name)[index];r07TradeConfirm=null;r07TradeLastTap=null;
 if(!r||!lifeBuy(name,r,n)){r07TradeSay('소지금, 재고 또는 가방 공간이 부족합니다.');return false}
 r07TradeSave();r07TradeSay(ITEM_DATA[r.id].name+' '+n+'개 구입');return true
}
function r07TradeUpgradePrice(){return bagUpgradePrices[bagUpgrades(core)]||0}
function r07ExpandBag(){
 if(!r07TradeActive()||lifeNPC!==4)return false;const price=r07TradeUpgradePrice();
 if(!price||core.gold<price){r07TradeSay(price?'소지금이 부족합니다.':'가방을 최대로 확장했습니다.');return false}
 const before=bagCap(core);core.gold-=price;life().bagUpgrades=bagUpgrades(core)+1;
 lifeSelected=-1;r03Page.shop=Math.ceil(bagCap(core)/24)-1;r03Page.bag=r03Page.shop;r07TradeSelection=null;r07TradeConfirm=null;r07TradeSave();
 r07TradeSay('가방 '+before+' → '+bagCap(core)+'칸 확장');return true
}
function r07BulkPlan(){
 const rows=[],counts={},sold={...life().sold},week=Math.floor((core.day-1)/7);let total=0,units=0;
 for(const x of core.inventory)counts[x.id]=(counts[x.id]||0)+x.n;
 // Descending indices match the eventual transaction order and prevent array reindex errors.
 for(let i=core.inventory.length-1;i>=0;i--){
  const x=core.inventory[i],base=lifePrice(ITEM_DATA[x.id],x.q,false);
  if(x.protected||x.charge||base<=0)continue;
  const n=Math.max(0,Math.min(x.n,counts[x.id]-workshopReservation(core,x.id)));if(!n)continue;
  const key=week+':'+x.id,already=sold[key]||0;let p=0;
  for(let k=0;k<n;k++)p+=Math.floor(base*(already+k>=10?.8:1));
  if(p<=0)continue;
  rows.push({i,id:x.id,n,p});counts[x.id]-=n;sold[key]=already+n;total+=p;units+=n;
 }
 return {rows,total,units,key:JSON.stringify([core.day,core.gold,core.inventory,life().sold,life().orders])}
}
function r07BulkSell(){
 if(!r07TradeActive())return;const plan=r07BulkPlan();
 if(!plan.rows.length){r07TradeConfirm=null;r07TradeSay('판매 가능한 잠금 해제 물품이 없습니다.');return}
 if(r07TradeConfirm!==plan.key){r07TradeConfirm=plan.key;r07TradeSay(plan.rows.length+'종류 묶음 · '+plan.units+'개 · '+plan.total.toLocaleString()+' G. 필요한 물품을 확인하고 다시 누르세요.');return}
 const bag=structuredClone(core.inventory),gold=core.gold,sold=structuredClone(life().sold);
 try{for(const row of plan.rows){if(core.inventory[row.i]?.id!==row.id||!lifeSell(row.i,row.n))throw Error('판매 조건 변경')}if(core.gold-gold!==plan.total)throw Error('판매 금액 변경')}
 catch(e){core.inventory=bag;core.gold=gold;life().sold=sold;r07TradeConfirm=null;r07TradeSay('판매 조건이 달라졌습니다. 다시 확인하세요.');return}
 lifeSelected=-1;r07TradeSelection=null;r07TradeConfirm=null;r07TradeLastTap=null;r07TradeSave();r07TradeSay(plan.units+'개 일괄 판매 · '+plan.total.toLocaleString()+' G');
}
function r08TradeDetail(info,msg,n,name,rows){
 info.replaceChildren();const selection=r07TradeSelection;
 const title=document.createElement('h3'),desc=document.createElement('p'),acts=document.createElement('div');acts.className='r07-trade-actions';info.append(title,desc,acts);
 if(selection?.kind==='merchant'&&rows[selection.index]){
  const r=rows[selection.index],p=wsBuyPrice(name,ITEM_DATA[r.id]),count=shopRemaining(name,r);title.textContent=itemLabel({...r,q:50});desc.textContent='개당 '+p+' G · '+count+'개 남음';acts.append(r07TradeBtn('1개 구입',()=>r07TradeBuy(selection.index),count<1||core.gold<p),r07TradeBtn('5개 구입',()=>r07TradeBuy(selection.index,5),count<5||core.gold<p*5))
 }else if(selection?.kind==='bag'&&core.inventory[selection.index]){
  const x=core.inventory[selection.index],n=r07TradeSellable(selection.index);title.textContent=itemLabel(x)+' ×'+x.n;desc.textContent='Q'+x.q+' · '+(x.protected?'잠금 상태':n?'판매 가능 '+n+'개 / '+wsSellPrice(x,n)+' G':'판매 제한');
  acts.append(r07TradeBtn('1개 판매',()=>r07Sell(selection.index),!n),r07TradeBtn('묶음 판매',()=>r07Sell(selection.index,true),!n),r07TradeBtn(x.protected?'잠금 해제':'잠금',()=>r07ToggleLock('shop',selection.index)))
 }else if(selection?.kind==='upgrade'&&n===4){const p=r07TradeUpgradePrice();title.textContent='가방 확장';desc.textContent=bagCap(core)+' → '+(bagCap(core)+(p?24:0))+'칸';acts.append(r07TradeBtn(p?'확장 · '+p.toLocaleString()+' G':'최대 확장',r07ExpandBag,!p||core.gold<p))}
 else{title.textContent='상품과 소지품';desc.textContent='상품을 가방으로, 물품을 상점으로 드래그하세요. 두 번 탭해 거래할 수도 있습니다.'}
 const plan=r07BulkPlan(),bulk=r07TradeBtn(r07TradeConfirm===plan.key?'다시 눌러 판매 확정':'잠금 제외 일괄 판매',r07BulkSell,!plan.rows.length);bulk.className='r07-bulk';bulk.dataset.confirm=String(r07TradeConfirm===plan.key);acts.append(bulk);
 msg.textContent=r07TradeMessage||'길게 누르기: 잠금 · 잠긴 물품 및 판매 제한 물품은 일괄 판매 제외';
}
function r08TradeSelectInPlace(){const root=lifeContent.querySelector('.r07-trade-root');if(!root)return;const s=r07TradeSelection;for(const b of root.querySelectorAll('.r07-good'))b.setAttribute('aria-selected',String(s?.kind==='upgrade'&&b.dataset.upgrade==='yes'||s?.kind==='merchant'&&b.dataset.merchantIndex===String(s.index)));for(const b of root.querySelectorAll('.r03-slot'))b.classList.toggle('r03-selected',s?.kind==='bag'&&b.dataset.index===String(s.index));r08TradeDetail(root.querySelector('.r07-trade-info'),root.querySelector('.r07-trade-message'),lifeNPC,npcName(lifeNPC),stockFor(npcName(lifeNPC)));}
function r07TradeTap(kind,index){
 const now=performance.now(),last=r07TradeLastTap,key=kind+':'+index;
 if(last?.key===key&&now-last.time<=500){r07TradeLastTap=null;if(kind==='bag')return r07Sell(index,true);if(kind==='merchant')return r07TradeBuy(index,1);if(kind==='upgrade')return r07ExpandBag()}
 r07TradeLastTap={key,time:now};r07TradeConfirm=null;r07TradeSelection={kind,index};lifeSelected=kind==='bag'?index:-1;r07TradeMessage='';r08TradeSelectInPlace()
}
function r07BagTap(index){if(!core.inventory[index]){lifeSelected=-1;r07TradeSelection=null;r07TradeLastTap=null;r07TradeConfirm=null;r08TradeSelectInPlace();return;}r07TradeTap('bag',index)}
function r07TradeCancelDrag(){if(!r07TradeDrag)return;r07TradeDrag.ghost?.remove();r07TradeDrag.node.classList.remove('r07-moving');r07TradeDrag=null}
window.addEventListener('pointermove',e=>{const d=r07TradeDrag;if(!d||e.pointerId!==d.pid)return;if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>9){d.moved=true;d.node.classList.add('r07-moving');const img=d.node.querySelector('img');if(img){d.ghost=img.cloneNode();d.ghost.className='r03-ghost';document.body.append(d.ghost)}}if(d.moved){if(e.cancelable)e.preventDefault();if(d.ghost){d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px'}}},{passive:false});
window.addEventListener('pointerup',e=>{const d=r07TradeDrag;if(!d||e.pointerId!==d.pid)return;const moved=d.moved,hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('.r03-board');r07TradeCancelDrag();if(moved){r07TradeClickUntil=performance.now()+450;if(hit&&r07TradeActive())r07TradeBuy(d.index,1)}});
window.addEventListener('pointercancel',r07TradeCancelDrag);window.addEventListener('blur',r07TradeCancelDrag);
function r07TradeBtn(text,fn,disabled=false){const b=document.createElement('button');b.type='button';b.textContent=text;b.disabled=disabled;b.onclick=fn;return b}
renderShop=function(n){
 const same=lifeView==='shop'&&r07TradeMerchant===n&&!lifeWindow.hidden;
 if(!lifeOpen('shop',npcName(n)+' · 거래'))return;
 if(!same){r07TradeSelection=null;r07TradeLastTap=null;r07TradeConfirm=null;r07TradeMessage='';lifeSelected=-1;r03Page.shop=r03Page.bag||0}
 lifeNPC=n;r07TradeMerchant=n;
 const name=npcName(n),rows=stockFor(name),root=document.createElement('div'),left=document.createElement('section'),top=document.createElement('div'),list=document.createElement('div'),info=document.createElement('div'),msg=document.createElement('div');
 root.className='r07-trade-root';left.className='r07-merchant';top.className='r07-merchant-top';list.className='r07-merchant-list';info.className='r07-trade-info';msg.className='r07-trade-message';
 top.innerHTML='<h2>'+htmlSafe(name)+' · 상점</h2><b>'+core.gold.toLocaleString()+' G</b>';left.append(top,list,info,msg);
 const selection=r07TradeSelection;
 rows.forEach((r,index)=>{
  const p=wsBuyPrice(name,ITEM_DATA[r.id]),count=shopRemaining(name,r),b=document.createElement('button');b.type='button';b.className='r07-good';b.dataset.merchantIndex=index;b.dataset.unavailable=String(count<1||core.gold<p);b.setAttribute('aria-selected',String(selection?.kind==='merchant'&&selection.index===index));
  b.innerHTML=kit(r.id)+'<span><b>'+htmlSafe(itemLabel({...r,q:50}))+'</b><small>Q50 · 재고 '+count+'</small><em>'+p.toLocaleString()+' G</em></span>';
  b.onclick=()=>{if(performance.now()>=r07TradeClickUntil)r07TradeTap('merchant',index)};
  b.addEventListener('pointerdown',e=>{if(e.button!==0)return;r07TradeCancelDrag();r07TradeDrag={pid:e.pointerId,node:b,index,x:e.clientX,y:e.clientY,moved:false};try{b.setPointerCapture(e.pointerId)}catch(_){}});
  list.append(b);
 });
 if(n===4){const price=r07TradeUpgradePrice(),b=document.createElement('button');b.type='button';b.className='r07-good r07-upgrade';b.dataset.upgrade='yes';b.dataset.unavailable=String(!price||core.gold<price);b.setAttribute('aria-selected',String(selection?.kind==='upgrade'));b.innerHTML=kimg('bag')+'<span><b>가방 확장 · +24칸</b><small>'+bagUpgrades(core)+' / '+bagUpgradePrices.length+'회 확장</small><em>'+(price?price.toLocaleString()+' G':'최대 확장')+'</em></span>';b.onclick=()=>r07TradeTap('upgrade',0);list.prepend(b)}
 r08TradeDetail(info,msg,n,name,rows);
 const scroll=same?lifeContent.querySelector('.r07-merchant-list')?.scrollTop||0:0;
 root.append(left,r03Board('shop'));lifeContent.replaceChildren(root);list.scrollTop=scroll;
};
