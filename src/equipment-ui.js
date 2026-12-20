// Illustrated equipment panel; existing lifeAction retains all game/quest checks.
const r04EquipmentArt=/*DATA:uiR04Equipment*/null;
const r04Style=document.createElement('style');
r04Style.textContent=
'.r03-layout:has(.r04-equip-wrap) .r03-left{padding:0!important;overflow:hidden!important;background:none!important;border:0!important;box-shadow:none!important}'+
'.r04-equip-wrap{container-type:size;display:flex;align-items:center;justify-content:center;flex:1;min-height:0;min-width:0}'+
'.r04-equip-board{position:relative;width:min(100cqw,91.34cqh);aspect-ratio:950/1040;flex:none;background:url("'+r04EquipmentArt.equipment+'") center/100% 100% no-repeat;filter:drop-shadow(0 5px 8px #0007)}'+
'.r04-equip-title{position:absolute;left:27%;top:11%;width:46%;height:5%;display:grid;place-items:center;font-weight:800;color:#fff1d8;font-size:clamp(14px,1.7vw,22px);text-shadow:0 2px 3px #301b27}'+
'.r04-character{position:absolute;left:31%;top:22%;width:38%;height:49%;object-fit:contain;object-position:center bottom;pointer-events:none;filter:drop-shadow(0 3px 5px #6c463c44)}'+
'.r04-equip-board button.r04-gear{position:absolute!important;display:grid;place-items:center;padding:2px!important;box-sizing:border-box;min-width:0!important;min-height:0!important;background:none!important;border:0!important;border-radius:6%!important;box-shadow:none!important;touch-action:none;overflow:hidden}'+
'.r04-gear .ki{width:78%;height:78%;object-fit:contain;pointer-events:none;filter:drop-shadow(0 2px 2px #4b3020aa)}'+
'.r04-gear.r04-empty .ki{opacity:.3;filter:sepia(.5)}.r04-gear small{position:absolute;left:0;right:0;bottom:3%;font-size:clamp(8px,.85vw,12px);font-weight:800;color:#4b291b;text-shadow:0 0 3px #f8e1c0;pointer-events:none;white-space:nowrap}.r04-gear.r04-occupied small{color:#fff0d0;text-shadow:0 1px 2px #352119,0 0 3px #352119}'+
'.r04-gear.r04-active{outline:2px solid #ffdf81;outline-offset:-3px;background:#ebc36433!important}.r04-gear.r04-drop-ok{box-shadow:inset 0 0 0 2px #e2b64a!important}.r04-gear:disabled{opacity:.48!important}.r04-gear.r04-moving{opacity:.35}'+
'.r04-equip-footer{position:absolute;left:26%;top:88.4%;width:48%;height:5.1%;display:flex;align-items:center;justify-content:center;gap:4px;color:#fff1d8;font-size:clamp(9px,1vw,14px);font-weight:800}'+
'.r04-equip-footer button{min-height:0!important;height:94%!important;padding:0 8px!important;font-size:clamp(9px,1.1vw,15px)!important;border:0!important;background:#684251!important;box-shadow:none!important;white-space:nowrap}'+
'.r04-inspect{position:absolute;left:30%;top:47%;width:40%;max-height:24%;overflow:auto;box-sizing:border-box;background:#34212de8;border:1px solid #d2ad77;color:#fff0d1;border-radius:6px;padding:6px;font-size:clamp(10px,.95vw,14px);text-align:center;line-height:1.4;box-shadow:0 2px 6px #0005}.r04-inspect b{color:#f6d49a;display:block}.r04-inspect .r04-up{color:#b6e8a2}.r04-inspect .r04-down{color:#ffa99b}';
document.head.append(r04Style);
const r04Slots={
 head:[13.5,23.3,13.6,11.9],weapon:[13.5,36.3,13.6,11.9],body:[13.5,49.3,13.6,11.9],feet:[13.5,62.3,13.6,11.9],
 accessory1:[73.2,26.2,13.6,12.7],accessory2:[73.2,40.4,13.6,12.7],device:[73.2,55.1,13.6,12.7],
 pickaxe:[26,74.9,11.6,10.6],axe:[38.3,74.9,11.6,10.6],hoe:[50.6,74.9,11.6,10.6],rod:[62.9,74.9,11.6,10.6]
};
let r04SelectedGear='',r04GearDrag=null;
function r04Target(item){if(!item)return null;const s=slotOf(ITEM_DATA[item.id]);return s==='accessory'?(!core.equipment.accessory1?'accessory1':!core.equipment.accessory2?'accessory2':'accessory1'):s;}
function r04EquipFromBag(index,target){
 const x=core.inventory[index],slot=r04Target(x);
 if(!x||x.protected||!slot||slot!==target){coreToast(x?.protected?'잠긴 물품입니다.':'장착할 수 있는 슬롯을 선택하세요.');return;}
 if(slot==='device'&&!r13Gate(21,35)&&![20,21,22,23,26].includes(life().main)){coreToast('마도구는 아직 장착할 수 없습니다.');return;}
 lifeSelected=index;r04SelectedGear='';lifeAction('equip');
}
function r04Unequip(key){if(!core.equipment[key])return;r04SelectedGear='';lifeSelected=-1;lifeAction('unequip',key);}
function r04CancelGearDrag(){if(!r04GearDrag)return;r04GearDrag.ghost?.remove();r04GearDrag.node.classList.remove('r04-moving');r04GearDrag=null}
window.addEventListener('pointermove',e=>{const d=r04GearDrag;if(!d||e.pointerId!==d.pid)return;if(!d.moved&&Math.hypot(e.clientX-d.x,e.clientY-d.y)>=8){d.moved=true;d.node.classList.add('r04-moving');const i=d.node.querySelector('img');if(i){d.ghost=i.cloneNode();d.ghost.className='r03-ghost';document.body.append(d.ghost)}}if(d.moved){e.preventDefault();if(d.ghost){d.ghost.style.left=e.clientX+'px';d.ghost.style.top=e.clientY+'px'}}},{passive:false});
window.addEventListener('pointerup',e=>{const d=r04GearDrag;if(!d||e.pointerId!==d.pid)return;const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('.r03-board .r03-slot');const moved=d.moved;r04CancelGearDrag();if(!moved)return;r03ClickUntil=performance.now()+350;if(hit&&!hit.disabled)r04Unequip(d.key)});
window.addEventListener('pointercancel',r04CancelGearDrag);window.addEventListener('blur',r04CancelGearDrag);
function r04Board(){
 const wrap=document.createElement('div');wrap.className='r04-equip-wrap';const board=document.createElement('div');board.className='r04-equip-board';wrap.append(board);
 const title=document.createElement('div');title.className='r04-equip-title';title.textContent='착용 장비';board.append(title);
 const portrait=document.createElement('img');portrait.className='r04-character';portrait.alt='키라';portrait.src=vnArtPortraits['cg-Kira-normal']||'';board.append(portrait);
 const selected=core.inventory[lifeSelected],target=r04Target(selected),chosen=core.equipment[r04SelectedGear];
 for(const [key,[x,y,w,h]] of Object.entries(r04Slots)){
  const item=core.equipment[key],b=document.createElement('button'),locked=key==='device'&&!item&&!r13Gate(21,35)&&![20,21,22,23,26].includes(life().main);
  b.type='button';b.dataset.r04Gear=key;b.className='r04-gear '+(item?'r04-occupied':'r04-empty')+(r04SelectedGear===key?' r04-active':'')+(target===key&&!selected?.protected?' r04-drop-ok':'');b.style.cssText='left:'+x+'%;top:'+y+'%;width:'+w+'%;height:'+h+'%';b.disabled=locked;
  b.innerHTML=(item?kit(item.id):kimg(K_SLOT_ICON[key]))+'<small>'+htmlSafe(slotLabels[key])+'</small>';
  b.setAttribute('aria-label',slotLabels[key]+(item?' · '+itemLabel(item):locked?' · 미해금':life().tools[key]?' · 기본 도구':' · 빈 슬롯'));
  b.onclick=()=>{if(performance.now()<r03ClickUntil)return;if(selected&&target===key&&!selected.protected){r04EquipFromBag(lifeSelected,key);return;}lifeSelected=-1;r04SelectedGear=r04SelectedGear===key?'':key;renderBag('equipment')};
  if(item)b.addEventListener('pointerdown',e=>{if(e.button!==0)return;r04CancelGearDrag();r04GearDrag={node:b,key,pid:e.pointerId,x:e.clientX,y:e.clientY,moved:false};try{b.setPointerCapture(e.pointerId)}catch(_){}});
  board.append(b);
 }
 if(selected||chosen){const item=selected||chosen,i=ITEM_DATA[item.id];const card=document.createElement('div');card.className='r04-inspect';card.innerHTML='<b>'+htmlSafe(itemLabel(item))+'</b>T'+i.t+' · Q'+item.q+'<br>'+htmlSafe(i.effect??i.src??'');
  if(selected&&target){const before=gearStats(core),after=gearStats({...core,equipment:{...core.equipment,[target]:{...selected,n:1}}});const delta=[['공격',after.a-before.a],['방어',after.d-before.d],['HP',after.hp-before.hp],['MP',after.mp-before.mp]].filter(x=>x[1]);if(delta.length){const line=document.createElement('div');for(const [label,n] of delta){const span=document.createElement('span');span.className=n>0?'r04-up':'r04-down';span.textContent=label+' '+(n>0?'+':'')+n+' ';line.append(span)}card.append(line)}}
  board.append(card);
 }
 const foot=document.createElement('div');foot.className='r04-equip-footer';const button=(t,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.onclick=fn;foot.append(b)};
 if(selected){if(target&&!selected.protected)button('장착',()=>r04EquipFromBag(lifeSelected,target));button('상세',()=>{r03Page.bag=Math.floor(lifeSelected/24);renderBag('bag')});button('취소',()=>{lifeSelected=-1;renderBag('equipment')})}
 else if(chosen){button('해제',()=>r04Unequip(r04SelectedGear));button('취소',()=>{r04SelectedGear='';renderBag('equipment')})}
 else{foot.textContent='키라 · Lv. '+core.level}
 board.append(foot);return wrap;
}
const r04OldBag=renderBag;
renderBag=function(mode='bag'){
 if(mode!=='equipment')r04SelectedGear='';
 r04OldBag(mode);if(mode!=='equipment'||lifeView!=='equipment')return;
 const left=lifeContent.querySelector('.r03-left');if(!left)return;left.replaceChildren(r04Board());
};
