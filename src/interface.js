/*KI*/

/*KS*/

// ==== R14 UI: 아이콘 기반 화면 (KI = 내장 아이콘 데이터) ====
const itemIconsR09=/*DATA:itemIconsR09*/null;
Object.assign(KI,itemIconsR09);
const KB={};
(()=>{for(const k in KI){const b=atob(KI[k].split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);KB[k]=URL.createObjectURL(new Blob([u],{type:'image/webp'}));document.documentElement.style.setProperty('--ki-'+k,'url('+KB[k]+')');}})();
const kimg=(k,c='')=>KB[k]?`<img class="ki ${c}" src="${KB[k]}" alt="" draggable="false">`:`<i class="ki ki-none ${c}"></i>`;
const kit=id=>kimg(id,'ki-item');
const K_SLOT_ICON={weapon:'s_weapon',head:'s_head',body:'s_body',feet:'s_feet',accessory1:'s_acc',accessory2:'s_acc',device:'s_device',pickaxe:'s_pickaxe',axe:'s_axe',hoe:'s_hoe',rod:'s_rod'};
const K_EL={'화':'e_fire','수':'e_water','풍':'e_wind','토':'e_earth','불':'e_fire','물':'e_water','바람':'e_wind','땅':'e_earth'};
const k14Tab=(act,label,on,icon)=>`<button data-act="${act}" class="${on?'sel':''}">${kimg(icon)}<span>${label}</span></button>`;
const k14Slot=(x,k,sel)=>{const i=ITEM_DATA[x.id];return `<button class="k-slot t${i.t} ${sel?'sel':''}" data-act="select:${k}" title="${htmlSafe(itemLabel(x))}">${kit(x.id)}${x.n>1?`<em>${x.n}</em>`:''}${x.protected?'<u></u>':''}</button>`;};
const k14Wrap=s=>lifeHTML(`<div class="k-root">${s}</div>`);

// --- 가방 · 장비 · 창고 ---
renderBag=function(mode='bag'){
 if(!lifeOpen(mode,mode==='storage'?'창고':mode==='equipment'?'장비':'소지품'))return;
 const chest=mode==='storage',eq=mode==='equipment',bag=chest?core.storage:core.inventory,cap=chest?chestCap(core):bagCap(core);
 const x=bag[lifeSelected],i=x?ITEM_DATA[x.id]:null;
 const tabs=`<nav class="k-tabs">${k14Tab('bag','가방',mode==='bag','bag')}${k14Tab('equipment','장비',eq,'s_weapon')}${activeRoom?.id==='workshop'?k14Tab('storage','창고',chest,'facility'):''}<b class="k-cap ${bag.length>=cap?'full':''}">${bag.length} / ${cap}</b></nav>`;
 let body;
 if(eq){
  const slots=Object.entries(slotLabels).filter(([k])=>k!=='device'||r13Gate(21,35)||core.equipment.device).map(([k,label])=>{const e=core.equipment[k],bg=`<span class="k-eqbg" style="background-image:var(--ki-${K_SLOT_ICON[k]})"></span>`;return e?`<button class="k-eq on t${ITEM_DATA[e.id].t}" data-act="unequip:${k}" title="${htmlSafe(itemLabel(e))}">${bg}${kit(e.id)}<small>${label}</small></button>`:`<div class="k-eq">${bg}<small>${label}${life().tools[k]?' · 기본':''}</small></div>`;}).join('');
  body=`<div class="k-eqgrid">${slots}</div>`;
 }else{
  const cells=bag.map((y,k)=>k14Slot(y,k,lifeSelected===k)).join('')+Array.from({length:Math.max(0,cap-bag.length)},()=>'<div class="k-slot empty"></div>').join('');
  const d=x?`<div class="k-dhead">${kit(x.id)}<div><h2>${htmlSafe(itemLabel(x))}</h2><div class="k-chips"><span>T${i.t}</span><span>${htmlSafe(i.cat)}</span>${i.el&&i.el!=='-'?`<span>${htmlSafe(i.el)}</span>`:''}<span>Q ${x.q}</span></div></div></div><p class="k-effect">${htmlSafe(i.effect??i.src??'')}</p>${x.capacity?`<div class="k-chips"><span>충전 ${x.charge??0} / ${x.capacity}</span></div>`:''}${x.traits?.length?`<div class="k-chips"><span>${htmlSafe(wsNames(x.traits))}</span></div>`:''}${x.elementEffect?`<div class="k-chips"><span>${htmlSafe(i.el)} 효과 ${['','I','II'][x.elementEffect]}</span></div>`:''}<div class="k-actions">${x.protected?'':(!chest&&slotOf(i)?lifeBtn('장착','equip'):(!chest&&/HP\s*\d+|MP\s*\d+|피로\s*\d+/.test(i.effect??'')?lifeBtn('사용','use'):''))}${activeRoom?.id==='workshop'?lifeBtn(chest?'가방으로':'창고로','transfer')+(x.n>1?lifeBtn('전부 이동','transferAll'):''):''}${lifeBtn(x.protected?'잠금 해제':'재료 잠금','protect')}</div>`:'';
  body=`<div class="k-split"><div class="k-grid">${cells}</div><aside class="k-detail">${d}</aside></div>`;
 }
 k14Wrap(tabs+body);
};

// --- 의뢰 ---
renderJournal=function(){
 if(!lifeOpen('journal','의뢰'))return;
 const d=story(),l=life(),goal=d?(earlyTask()||(l.started?d.goal:(mainNPC[l.main]?npcName(mainNPC[l.main])+' 만나기':'현장 탐사'))):'';
 const cur=`<section class="k-quest"><i>${kimg('quest')}</i><div><h2>${htmlSafe(d?d.title:'공방 생활')}</h2>${goal?`<p>${htmlSafe(goal)}</p>`:''}</div></section>`;
 const ord=l.orders.map(o=>`<div class="k-row">${kit(o.item)}<div><b>${htmlSafe(ITEM_DATA[o.item].name)} ×${o.n}</b><small>${htmlSafe(o.npc)} · Q${o.q}${htmlSafe(r13Txt(o))}</small></div><span class="k-due">${r13Have(o)}/${o.n}</span><span class="k-due">${o.due-core.day+1}일</span></div>`).join('');
 k14Wrap(cur+spellQuestRow()+(ord?`<div class="k-rows">${ord}</div>`:''));
};

// --- 거래 ---
renderShop=function(n){
 lifeNPC=n;if(!lifeOpen('shop',npcName(n)+' · 거래'))return;
 const name=npcName(n),rows=stockFor(name);
 const buy=rows.map((r,k)=>{const p=wsBuyPrice(name,ITEM_DATA[r.id]),left=shopRemaining(name,r);return `<div class="k-row">${kit(r.id)}<div><b>${htmlSafe(itemLabel({...r,q:50}))}</b><small>Q50 · 재고 ${left}</small></div><span class="k-price">${kimg('gold')}${p}</span>${lifeBtn('구입','buy:'+k,left<1||core.gold<p)}${lifeBtn('×5','buy5:'+k,left<5||core.gold<5*p)}</div>`;}).join('');
 const sell=core.inventory.map((x,k)=>`<div class="k-row">${kit(x.id)}<div><b>${htmlSafe(itemLabel(x))} ×${x.n}</b><small>Q${x.q}</small></div><span class="k-price">${kimg('gold')}${wsSellPrice(x)}</span>${lifeBtn('판매','sell:'+k,x.protected||x.charge||!wsSellPrice(x)||countItem(core.inventory,x.id)<=workshopReservation(core,x.id))}</div>`).join('');
 k14Wrap(`<div class="k-gold">${kimg('gold')}<b>${core.gold.toLocaleString()}</b></div><div class="k-two"><section><h3>${kimg('trade')}구입</h3><div class="k-rows">${buy}</div></section><section><h3>${kimg('bag')}판매</h3><div class="k-rows">${sell}</div></section></div>`);
};

// --- 제작 주문 ---
renderOrders=function(n){
 lifeNPC=n;if(!lifeOpen('orders',npcName(n)+' · 제작 주문'))return;
 const l=life(),name=npcName(n),active=l.orders.filter(o=>o.npc===name),lim=[1,2,2,3][l.workshop-1];
 const act=active.map(o=>{const num=r13Have(o);return `<div class="k-row">${kit(o.item)}<div><b>${htmlSafe(ITEM_DATA[o.item].name)} ×${o.n}</b><small>Q${o.q} 이상${htmlSafe(r13Txt(o))} · 남은 ${o.due-core.day+1}일</small></div><span class="k-price">${kimg('gold')}${orderReward(o,[{q:o.q,n:o.n}])}+</span><span class="k-due">${num}/${o.n}</span>${lifeBtn('납품','deliver:'+o.id,num<o.n)}</div>`;}).join('');
 const opn=openOrders(name).map(o=>`<div class="k-row">${kit(o.item)}<div><b>${htmlSafe(ITEM_DATA[o.item].name)} ×${o.n}</b><small>Q${o.q} 이상${htmlSafe(r13Txt(o))}</small></div><span class="k-price">${kimg('gold')}${orderReward(o,[{q:o.q,n:o.n}])}+</span>${lifeBtn('수락','accept:'+o.id,l.orders.length>=lim&&!(l.main===27&&l.started&&o.id===r07Order.id))}</div>`).join('');
 k14Wrap(`<div class="k-facility"><span>공방 ${l.workshop}단계</span><span>평판 ${l.rep}</span><span>수락 ${l.orders.length}/${lim}</span></div><div class="k-two"><section><h3>${kimg('quest')}진행 중</h3><div class="k-rows">${act}</div></section><section><h3>${kimg('trade')}새 주문</h3><div class="k-rows">${opn}</div></section></div>`);
};

// --- 제작 ---
wsRenderCraft=function(){
 const opening=lifeView!=='craft';if(activeRoom?.id!=='workshop'||!wsAtBench()||!lifeOpen('craft','연금술 · 공방'))return;
 // R11: no automatic quest recipe selection.
 const list=Object.values(ITEM_DATA).filter(i=>recipeAllowed(i)),cats=['전체',...new Set(list.map(i=>i.cat))];
 if(!list.some(i=>i.id===lifeTarget))lifeTarget=list[0]?.id;
 if(wsOrder?.item!==lifeTarget||!life().orders.some(o=>o.id===wsOrder?.id))wsOrder=life().orders.find(o=>o.item===lifeTarget)??null;
 const i=ITEM_DATA[lifeTarget],visible=list.filter(i=>(wsFilter==='전체'||wsFilter===i.cat)&&i.name.includes(wsSearch));
 let p=null,err='';if(i)try{p=wsCurrentPlan(i);}catch(e){err=e.message;}
 const l=life(),precise=l.main>=5,bag=[...core.inventory,...(l.workshop>=2?core.storage:[])];
 const ca=[...new Set(bag.filter(x=>x.id.startsWith('A')&&!x.protected&&ITEM_DATA[x.id].t<=(i?.t??0)&&!['씨앗','마정석'].includes(ITEM_DATA[x.id].cat)).map(x=>x.id))];
 const catalyst=idx=>`<select id="ws-cat${idx}" data-ws="catalyst${idx}"><option value="">촉매 없음</option>${ca.map(id=>`<option value="${id}" ${wsCatalysts[idx]===id?'selected':''}>${htmlSafe(ITEM_DATA[id].name)}</option>`).join('')}</select>`;
 const traits=idx=>`<select data-ws="trait${idx}"><option value="">자동 특성</option>${workshopTraits.filter(t=>i&&workshopTraitAllowed(i,t)&&bag.some(x=>workshopTrait(x,t))).map(t=>`<option ${wsTraits[idx]===t?'selected':''}>${t}</option>`).join('')}</select>`;
 const tabs=`<nav class="k-tabs">${k14Tab('wsCraft','제조법',true,'craft')}${k14Tab('cauOpen','가마솥',false,'craft')}${k14Tab('wsFacility','시설',false,'facility')}${r07ChargeAvailable()?k14Tab('charge','마나 충전',false,'charge'):''}</nav>`;
 const rlist=`<section class="k-rlist"><div class="k-find"><input id="ws-search" data-ws="search" type="search" value="${htmlSafe(wsSearch)}" placeholder="검색"><select data-ws="filter">${cats.map(c=>`<option ${wsFilter===c?'selected':''}>${htmlSafe(c)}</option>`).join('')}</select></div><div class="k-grid">${visible.map(x=>{const n=countItem(core.inventory,x.id);return `<button class="k-slot t${x.t} ${x.id===lifeTarget?'sel':''}" data-act="wsRecipe:${x.id}" title="${htmlSafe(x.name)}">${kit(x.id)}${n?`<em>${n}</em>`:''}</button>`;}).join('')}</div></section>`;
 let main='';
 if(i){
  const mats=Object.entries(i.inp).map(([id,n])=>{const have=countItem(bag,id),need=n*wsBatch;return `<div class="k-mat ${have>=need?'ok':'no'}" title="${htmlSafe(ITEM_DATA[id].name)}">${kit(id)}<b>${have}/${need}</b><small>${htmlSafe(ITEM_DATA[id].name)}</small></div>`;}).join('');
  const seg=`<div class="k-seg">${lifeBtn('자동','wsMode:auto',false,wsMode==='auto'?'class="selected"':'')}${lifeBtn('직접','wsMode:direct',false,wsMode==='direct'?'class="selected"':'')}${precise?lifeBtn('정밀','wsMode:precise',false,wsMode==='precise'?'class="selected"':''):''}</div>`;
  const prec=wsMode==='precise'?`<div class="k-seg">${lifeBtn(wsHigh?'높은 품질 우선':'낮은 품질 우선','wsHigh')}${lifeBtn(wsMerge?'특성 합성 ON':'특성 합성 OFF','wsMerge')}</div><div class="k-seg">${catalyst(0)}${l.main>=12?catalyst(1):''}${traits(0)}${l.main>=12?traits(1):''}</div>`:'';
  const qty=`<div class="k-qty">${lifeBtn('−','wsBatch:-1',wsBatch===1)}<b>${wsBatch}</b>${lifeBtn('+','wsBatch:1',wsBatch===20)}</div>`;
  const q0=p?Math.min(...p.rootOutputs.map(x=>x.q)):0,q1=p?Math.max(...p.rootOutputs.map(x=>x.q)):0;
  const res=p?`<div class="k-res"><span>Q${q0}${q1!==q0?'~'+q1:''}</span><span>×${i.out*wsBatch}</span><span>${p.minutes}분</span><span>${kimg('fatigue')}${p.fatigue}</span>${p.rootOutputs[0].elementEffect?`<span>${htmlSafe(i.el)} 효과 ${['','I','II'][p.rootOutputs[0].elementEffect]}</span>`:''}${p.rootOutputs[0].traits.length?`<span>${htmlSafe(wsNames(p.rootOutputs[0].traits))}</span>`:''}${wsOrder&&p.rootOutputs.some(x=>x.q<wsOrder.q)?'<span class="k-warn">주문 품질 미달</span>':''}</div>${Object.keys(p.inputs).length>Object.keys(i.inp).length?`<div class="k-mini">${Object.entries(p.inputs).map(([id,n])=>`<div class="k-slot t${ITEM_DATA[id].t}" title="${htmlSafe(ITEM_DATA[id].name)}">${kit(id)}<em>${n}</em></div>`).join('')}</div>`:''}`:`<p class="k-warn">${htmlSafe(err)}</p>`;
  main=`<section class="k-rmain"><div class="k-rbody"><div class="k-dhead">${kit(i.id)}<div><h2>${htmlSafe(i.name)}</h2><div class="k-chips"><span>T${i.t}</span><span>${htmlSafe(i.cat)}</span>${wsOrder?`<span>주문 Q${wsOrder.q} · ${wsOrder.n}개</span>`:''}</div></div></div><p class="k-effect">${htmlSafe(i.effect??'')}</p><div class="k-mats">${mats}</div>${seg}${prec}${qty}${res}</div><div class="k-ract">${l.workshop>=2&&i.cat==='중간재'?lifeBtn('가공 예약','wsQueue',wsState().queue.length>=wsLimit(core)):''}<button class="primary" data-act="wsMake" ${p?'':'disabled'}>제작 시작</button></div></section>`;
 }
 k14Wrap(tabs+`<div class="k-craft">${rlist}${main}</div>`);
};
renderCraft=wsRenderCraft;

// --- 상태창 (능력치 · 숙련) ---
coreRenderStats=function(){
 const m=coreStats();
 $('kira-stat-grid').innerHTML=[['xp','레벨',`${core.level}`],['atk','공격력',m.atk],['mag','마법력',m.magic],['def','방어력',m.def],['fatigue','피로',`${Math.floor(core.fatigue)}/${m.st}`]].map(([ic,k,v])=>`<div title="${k}">${kimg(ic)}<span>${k}</span><b>${v}</b></div>`).join('');
 $('kira-skill-grid').innerHTML=SKILLS.map((k,i)=>`<div title="${SKILL_LABELS[i]}">${kimg('k_'+k)}<span>${SKILL_LABELS[i]}</span><b>${core.skills[k].level}</b><progress max="${core.skills[k].level===100?1:18+2*core.skills[k].level}" value="${core.skills[k].level===100?1:core.skills[k].xp}"></progress></div>`).join('');
};

// --- 필드 글자 · 반짝임 제거 ---
r13GlintUpdate=function(){};
r12Flyup=function(){};

// --- 전투 버튼 · 상호작용 버튼 아이콘 연결 ---
potionKey.classList.add('k-potion');
battleSpellKeys.forEach((el,k)=>el.classList.add('k-sp'+k));
r13SwapKey.classList.add('k-swap');
const k14Bag=$('life-bag');
let k14T=0;
const k14TickBase=lifeTick;
lifeTick=function(dt){
 k14TickBase(dt);k14T+=dt;if(k14T<.15)return;k14T=0;
 try{
  const m=coreStats();$('kira-fatigue').style.setProperty('--p',Math.min(100,core.fatigue/Math.max(1,m.st)*100)+'%');
  const n=core.inventory.length,cap=bagCap(core);k14Bag.dataset.n=n+'/'+cap;k14Bag.classList.toggle('full',n>=cap);
  const o=lifeNearby();let ic='pickup';
  if(o){const t=o.type;if(t==='node')ic=({mine:'s_pickaxe',wood:'s_axe',fish:'s_rod',farm:'s_hoe'})[o.node?.skill]||'pickup';else if(t==='craft')ic='craft';else if(t==='fish')ic='s_rod';else if(t==='hunt')ic='attack';else if(t==='plot')ic='s_hoe';else ic='talk';}
  lifeButton.style.setProperty('--ic','var(--ki-'+ic+')');
  if(!actionBar.hidden){
   const b=battleState();
   for(const [k,el] of battleSpellKeys.entries()){const d=battleMagic.find(x=>x.id===b.spells[k]);if(d){const key=KB['m_'+d.id]?'m_'+d.id:(K_EL[d.el]||'m_MG01');el.dataset.element=d.el;el.style.setProperty('--ic','var(--ki-'+key+')');}}
   potionKey.dataset.n=countItem(core.inventory,b.potion);
   petKey.dataset.n=b.petBag.length+'/'+battlePetCap();
  }
 }catch(e){}
};

// ==== R15 연금술: 가마솥 화면 + 판정 (KS = 가마솥 그림 데이터) ====
const KSB={};
(()=>{for(const k in KS){const b=atob(KS[k].split(',')[1]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);KSB[k]=URL.createObjectURL(new Blob([u],{type:'image/webp'}));document.documentElement.style.setProperty('--cau-'+k,'url('+KSB[k]+')');}})();

let cauRecipe=null,cauSlots=[],cauPhase='idle',cauResult=null,cauPicker=null,cauPickIdx=0,cauBusy=false,cauField=false,cauTimer=0;
const CAU_SCRAP=['A61','A62','A63','A64'];
const CAU_FAT=[6,8,10,12,14],CAU_MIN=[20,30,45,60,75];
const cauIsAlc=i=>!!i.inp&&i.cat!=='코어'&&i.cat!=='마도구'&&(R13.skillOf(i)==='alchemy'||i.cat==='중간재');

// --- 재료 풀 ---
const cauStore=src=>src==='s'?core.storage:core.inventory;
const cauPool=()=>[...core.inventory.map((x,k)=>({x,k,src:'i'})),...(life().workshop>=2?core.storage.map((x,k)=>({x,k,src:'s'})):[])];
const cauUsable=x=>{const i=ITEM_DATA[x.id];return !!i&&!x.protected&&!(x.charge>0)&&!slotOf(i);};
const cauNeed=()=>cauRecipe?Object.values(ITEM_DATA[cauRecipe].inp).reduce((a,b)=>a+b,0):4;
const cauUsedCount=(src,k,skip=-1)=>cauSlots.reduce((v,s,i)=>v+(i!==skip&&s&&s.src===src&&s.k===k?1:0),0);
function cauFit(){
 const n=cauNeed();cauSlots=Array.from({length:n},(_,i)=>cauSlots[i]??null);
 const used={};
 cauSlots=cauSlots.map(s=>{if(!s)return null;const x=cauStore(s.src)[s.k];if(!x||x.id!==s.id||!cauUsable(x))return null;const key=s.src+s.k;used[key]=(used[key]??0)+1;return used[key]>x.n?null:s;});
}
function cauAutoFill(){
 if(!cauRecipe)return;
 const i=ITEM_DATA[cauRecipe],out=[],used={};
 for(const [id,n] of Object.entries(i.inp)){
  let need=n;
  const cand=cauPool().filter(({x})=>x.id===id&&cauUsable(x)).sort((a,b)=>a.x.q-b.x.q||a.k-b.k);
  for(const c of cand){const key=c.src+c.k;while(need>0&&(used[key]??0)<c.x.n){used[key]=(used[key]??0)+1;out.push({src:c.src,k:c.k,id});need--;}if(!need)break;}
  if(need>0){coreToast(ITEM_DATA[id].name+' 부족');return;}
 }
 cauSlots=out;
}

// --- 시도 등급 · 비용 ---
function cauTier(){
 if(cauRecipe)return ITEM_DATA[cauRecipe].t;
 const ts=cauSlots.filter(Boolean).map(s=>ITEM_DATA[s.id].t);
 return ts.length?Math.max(...ts):1;
}
const cauCost=()=>{const t=cauTier();return {f:CAU_FAT[t-1],m:CAU_MIN[t-1]};};
const cauOver=c=>core.fatigue+c.f>coreStats().st||core.minute+c.m>=1560;

// --- 판정 ---
function cauSameSet(a,b){const ka=Object.keys(a),kb=Object.keys(b);return ka.length===kb.length&&ka.every(k=>a[k]===b[k]);}
function cauPick(list,w){let t=list.reduce((v,x)=>v+w(x),0),r=Math.random()*t;for(const x of list){r-=w(x);if(r<=0)return x;}return list[list.length-1];}
function cauJudge(){
 const slots=cauSlots.filter(Boolean),ids={};
 for(const s of slots)ids[s.id]=(ids[s.id]??0)+1;
 const sel=cauRecipe?ITEM_DATA[cauRecipe]:null;
 if(sel&&cauSameSet(ids,sel.inp))return {kind:'exact',item:sel,fresh:false};
 const alv=core.skills.alchemy.level;
 const found=Object.values(ITEM_DATA).find(i=>cauIsAlc(i)&&cauSameSet(ids,i.inp)&&alv>=R13.tierSkill[i.t-1]);
 if(found)return {kind:'exact',item:found,fresh:!recipeAllowed(found)};
 const T=cauTier();
 if(T<=1)return {kind:'fail',T};
 const pool=Object.values(ITEM_DATA).filter(i=>cauIsAlc(i)&&i.t===T-1&&!slotOf(i));
 if(!pool.length)return {kind:'fail',T};
 const item=cauPick(pool,i=>(sel&&i.cat===sel.cat?3:i.cat==='중간재'?2:1));
 return {kind:'surprise',item,T};
}

// --- 확정 (재료 소비 · 결과물 · 경험치) ---
function cauCommit(j,cost){
 const l=life(),bi=cloneBag(core.inventory),bs=cloneBag(core.storage),slots=cauSlots.filter(Boolean),qs=[];
 for(const s of slots){const b=s.src==='s'?bs:bi,x=b[s.k];if(!x||x.id!==s.id||x.n<1)throw Error('재료가 바뀌었습니다.');qs.push(x.q);x.n-=1;}
 for(const b of [bi,bs])for(let k=b.length-1;k>=0;k--)if(!b[k].n)b.splice(k,1);
 const avg=Math.round(qs.reduce((a,b)=>a+b,0)/qs.length);
 let res,xp=null;
 if(j.kind==='fail'){
  const id=CAU_SCRAP[Math.floor(Math.random()*CAU_SCRAP.length)],n=1+(Math.random()<.35?1:0);
  res={kind:'fail',id,n,q:Math.max(0,Math.min(100,avg))};
  if(!addStack(bi,id,n,res.q,bagCap(core),{}))throw Error('가방이 가득 찼습니다.');
 }else{
  const i=j.item,skill=R13.skillOf(i),sk=core.skills[skill]??core.skills.alchemy;
  const bonus=j.kind==='exact'?[0,2,4,4][l.workshop-1]:0;
  const q=Math.max(0,Math.min(100,Math.min(R13.cap(sk.level),avg+bonus)));
  const meta={strength:1,elementEffect:0,traits:[]};
  if(i.cat==='코어'||i.cat==='마도구'){meta.capacity=20+Math.floor(q/5);meta.charge=0;}
  if(!addStack(bi,i.id,i.out,q,bagCap(core),meta))throw Error('가방이 가득 찼습니다.');
  res={kind:j.kind,id:i.id,n:i.out,q,fresh:!!j.fresh};
  xp={t:j.kind==='exact'?i.t:j.T-1,mid:j.kind!=='exact'||i.cat==='중간재',skill};
 }
 core.inventory=bi;core.storage=bs;core.fatigue+=cost.f;coreAdvance(cost.m,false);
 if(j.kind==='fail')coreGain(2,'alchemy',2);
 else{
  const i=ITEM_DATA[res.id];
  if(j.kind==='exact'){l.crafted[i.id]=(l.crafted[i.id]??0)+i.out;l.learned[i.id]=true;}
  workshopXP(xp);
  r07Record('craft',{id:i.id,q:res.q,cat:i.cat,traits:[],element:0,t:i.t,cauldron:true});
 }
 wsCheckpoint();
 return res;
}

function cauBrew(){
 if(cauBusy||cauPhase!=='idle'||lifeView!=='cauldron')return;
 cauFit();
 const filled=cauSlots.filter(Boolean).length;
 if(cauRecipe?filled!==cauNeed():filled<1)return;
 const preview=r10CauPreview(),cost=preview.cost;
 if(preview.blocked){coreToast(preview.msg);return;}
 if(cauOver(cost)){coreToast(core.fatigue+cost.f>coreStats().st?'오늘의 피로 한도':'오늘 작업 시간이 부족합니다.');return;}
 let res;
 try{res=cauCommit(cauJudge(),cost);}catch(e){coreToast(e.message);return;}
 cauResult=res;cauBusy=true;cauPhase='brew';cauPicker=null;cauRender();
 clearTimeout(cauTimer);
 cauTimer=setTimeout(()=>{
  cauBusy=false;cauPhase='result';
  const i=ITEM_DATA[res.id],msg=`${i.name} ×${res.n} · Q${res.q}`;
  if(lifeView==='cauldron')cauRender();else coreToast(msg);
 },1700);
}

// --- 화면 ---
function cauRender(open){
 if(open){
  if(activeRoom?.id!=='workshop'||!wsAtBench()||!lifeOpen('cauldron','연금술 · 가마솥'))return;
  clearTimeout(cauTimer);cauRecipe=null;cauSlots=[];cauPhase='idle';cauResult=null;cauPicker=null;cauBusy=false;
 }else if(lifeView!=='cauldron')return;
 cauFit();
 const l=life(),r=cauRecipe?ITEM_DATA[cauRecipe]:null,filled=cauSlots.filter(Boolean).length,need=cauNeed();
 const tabs=r10Tabs('experiment');
 const rec=`<button class="cau-rec" data-act="cauPickRecipe" ${cauPhase!=='idle'?'disabled':''}>${r?kit(r.id):kimg('craft')}<span><b>${r?htmlSafe(r.name):'제조법 없이'}</b><small>${r?`T${r.t} · ${filled}/${need}칸`:'빈 칸 허용 · 새 조합 탐색'}</small></span></button>`;
 let body='',cls='s-brew';
 if(cauPhase==='result'&&cauResult){
  const x=cauResult,i=ITEM_DATA[x.id],bad=x.kind==='fail';
  cls=bad?'s-fail':'s-ok';
  const tag=x.kind==='surprise'?'<span class="cau-tag">뜻밖의 결과</span>':x.fresh?'<span class="cau-tag">새 제조법 발견</span>':'';
  body=`<img class="cau-banner" src="${KSB[bad?'tfail':'tok']}" alt="" draggable="false"><div class="cau-res"><div class="cau-rframe">${kit(x.id)}</div><h2>${htmlSafe(i.name)} ×${x.n}</h2><div class="k-chips"><span>Q${x.q}</span><span>T${i.t}</span><span>${htmlSafe(i.cat)}</span></div>${x.traits?.length?`<div class="r10-cau-note">${htmlSafe(wsNames(x.traits))}</div>`:''}${tag}<img class="cau-line" src="${KSB.line}" alt="" draggable="false"><button data-act="cauDone">확인</button></div>`;
 }else{
  const hints=r?Object.entries(r.inp).flatMap(([id,n])=>Array(n).fill(id)):[];
  const slots=cauSlots.map((s,idx)=>{const x=s&&cauStore(s.src)[s.k];return `<button class="cau-slot" data-act="cauSlot:${idx}" ${cauPhase!=='idle'?'disabled':''}>${x?kit(x.id)+`<em>Q${x.q}</em>`:(hints[idx]&&KB[hints[idx]]?`<span class="cau-hint" style="background-image:var(--ki-${hints[idx]})"></span>`:'<b>+</b>')}</button>`;}).join('');
  const ready=r?filled===need:filled>=1,preview=ready?r10CauPreview():null,cost=preview?.cost??cauCost(),over=ready&&(cauOver(cost)||preview?.blocked),idle=cauPhase==='idle';
  body=`<div class="cau-slots">${slots}</div><div class="r10-cau-note ${preview?.blocked?'no':''}">${preview?htmlSafe(preview.msg):'재료를 골라 조합하세요. 배운 제조법은 일반 제작과 같은 기준으로 완성됩니다.'}</div><div class="cau-foot">${ready?`<span class="cau-cost ${over?'over':''}">${kimg('fatigue')}${cost.f} · ${cost.m}분</span>`:''}${lifeBtn('자동 채움','cauAuto',!r||!idle)}${lifeBtn('비우기','cauClearAll',!filled||!idle)}<button class="primary" data-act="cauBrew" ${ready&&!over&&idle?'':'disabled'}>제작</button></div>`;
 }
 let pick='';
 if(cauPicker==='slot'){
  const cur=cauSlots[cauPickIdx];
  const cells=cauPool().filter(({x})=>cauUsable(x)).map(({x,k,src})=>{const left=x.n-cauUsedCount(src,k,cauPickIdx);return `<button class="k-slot t${ITEM_DATA[x.id].t}" ${left<1?'disabled':''} data-act="cauPut:${src}${k}" title="${htmlSafe(itemLabel(x))}">${kit(x.id)}<em>${left}</em><small>Q${x.q}</small></button>`;}).join('');
  pick=`<div class="cau-pick"><header><h3>재료 선택 · ${cauPickIdx+1}번 칸</h3>${lifeBtn('비우기','cauClear',!cur)}${lifeBtn('닫기','cauPickClose')}</header><div class="k-grid">${cells}</div></div>`;
 }else if(cauPicker==='recipe'){
  const list=Object.values(ITEM_DATA).filter(i=>i.inp&&R13.skillOf(i)==='alchemy'&&recipeAllowed(i));
  const rows=list.map(i=>`<button class="cau-rr ${i.id===cauRecipe?'sel':''}" data-act="cauRecipe:${i.id}">${kit(i.id)}<span><b>${htmlSafe(i.name)}</b><small>T${i.t} · ${Object.values(i.inp).reduce((a,b)=>a+b,0)}칸</small></span></button>`).join('');
  pick=`<div class="cau-pick"><header><h3>제조법 선택</h3>${lifeBtn('닫기','cauPickClose')}</header><div class="cau-rl"><button class="cau-rr free ${cauRecipe?'':'sel'}" data-act="cauFree">${kimg('craft')}<span><b>제조법 없이</b><small>4칸 · 빈 칸 허용 · 조합이 맞으면 제조법을 얻습니다</small></span></button>${rows}</div></div>`;
 }
 lifeHTML(`<div class="k-root k-cau ${cls} ${cauPhase==='brew'?'brewing':''}"><div class="cau-top">${tabs}${cauPhase==='result'?'':rec}</div>${body}${pick}</div>`);
}

function cauAct(a,k){
 if(a==='cauOpen'){if(lifeView!=='cauldron')cauRender(true);return;}
 if(lifeView!=='cauldron')return;
 if(a==='cauDone'){
  if(cauPhase!=='result')return;
  cauPhase='idle';cauResult=null;cauSlots=[];
  if(earlyCraftFinish())return;
  cauRender();return;
 }
 if(cauBusy||cauPhase!=='idle')return;
 if(a==='cauBrew'){cauBrew();return;}
 if(a==='cauSlot'){cauPickIdx=+k;cauPicker='slot';}
 else if(a==='cauPickClose')cauPicker=null;
 else if(a==='cauPut'){const src=k[0],idx=+k.slice(1),x=cauStore(src)[idx];if(x&&cauUsable(x)&&x.n-cauUsedCount(src,idx,cauPickIdx)>0)cauSlots[cauPickIdx]={src,k:idx,id:x.id};cauPicker=null;}
 else if(a==='cauClear'){cauSlots[cauPickIdx]=null;cauPicker=null;}
 else if(a==='cauClearAll')cauSlots=[];
 else if(a==='cauPickRecipe')cauPicker='recipe';
 else if(a==='cauRecipe'){if(ITEM_DATA[k]&&recipeAllowed(ITEM_DATA[k])){cauRecipe=k;cauSlots=[];}cauPicker=null;}
 else if(a==='cauFree'){cauRecipe=null;cauSlots=[];cauPicker=null;}
 else if(a==='cauAuto')cauAutoFill();
 else return;
 cauRender();
}

// --- 진입 · 연결 ---
const cauListRender=wsRenderCraft;
function cauRoute(){
 const l=life(),tutorial=l.started&&[2,3,4,5,6].includes(l.main)&&!mainCheck(l.main);
 if(cauField&&!tutorial&&lifeView!=='cauldron')return cauRender(true);
 return cauListRender();
}
wsRenderCraft=cauRoute;renderCraft=cauRoute;
const cauInteractBase=lifeInteract;
lifeInteract=function(o){
 if(o?.type==='craft'&&wsAtBench()&&!lifeAnimation&&!coreBusy&&!coreModal&&!transitionTimer){
  const open=()=>{if(wsAtBench())lifeAction('r10Experiment')};
  return lifeStartMotion('Work_A',null,.52,{x:-4.1,z:-.47},open).then(ok=>{if(!ok&&!coreBusy&&!lifeAnimation&&!coreModal&&!transitionTimer)open()});
 }
 cauField=!!o&&o.type==='craft';
 try{cauInteractBase(o);}finally{cauField=false;}
};
const cauActBase=lifeAction;
lifeAction=function(a,k){
 if(typeof a==='string'&&a.startsWith('cau'))return cauAct(a,k);
 return cauActBase(a,k);
};

// ==== R16 수정: 입구 앞 사람 비켜 서기 · 대화 우선 ====
const npcSideCache={};
function npcSideSpot(p,id){
 const key=p.id+':'+id;
 if(key in npcSideCache)return npcSideCache[key];
 let res=null;
 try{
  const d=p.direction,lat={x:d.z,z:-d.x},first=id%2?1:-1;
  search:for(const r of [3.6,4.2,4.8,5.4])for(const s of [first,-first])for(const f of [.6,1.4,0]){
   const x=p.point.x+lat.x*s*r+d.x*f,z=p.point.z+lat.z*s*r+d.z*f;
   if(blocked(x,z))continue;
   if(!route({x:p.point.x,z:p.point.z},{x,z}).length)continue;
   res={x,z};break search;
  }
 }catch(e){res=null;}
 return npcSideCache[key]=res;
}
const npcGoalBase=npcOutdoorGoal;
npcOutdoorGoal=function(n){
 const id=npcRooms[n.id],p=portals.get(id),h=core.minute/60%24;
 if(p&&h>=5&&h<9){const s=npcSideSpot(p,n.id);if(s)return s;}
 return npcGoalBase(n);
};
const doorBtnBase=setDoorButton;
setDoorButton=function(){
 doorBtnBase();
 if(!ready||activeRoom||activeField||roomButton.hidden)return;
 try{const t=lifeNearby();if(t&&(t.type==='npc'||t.type==='story'))roomButton.hidden=true;}catch(e){}
};

/* ==== R18: 시작 시 가장 최근 저장을 자동으로 이어 받기 ==== */
let r18Loading=true;
const r18AutoBase=coreAutoSave;
coreAutoSave=function(){ if(r18Loading)return; r18AutoBase(); };
(function r18Boot(){
  try{ if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{}); }catch(e){}
  let tries=0;
  const wait=setInterval(async()=>{
    if(!ready){ if(!document.getElementById('vaultLaunch')&&++tries>1800){clearInterval(wait);r18Loading=false;} return; }
    clearInterval(wait);
    try{
      const all=await coreReadAll();
      let best=null;
      for(const id of ['m1','m2','m3','a1','a2','a3']){
        const p=all[id]; if(!p||!p.savedAt)continue;
        try{ coreValidate(p); }catch(e){ continue; }
        if(!best||String(p.savedAt)>String(best.savedAt))best=p;
      }
      if(best&&!vaultMode){ await coreRestore(best); coreToast('이어서 시작합니다.'); }
    }catch(e){ console.error('자동 이어하기 실패',e); }
    finally{ r18Loading=false; coreAuto=0; }
  },100);
})();

/* ==== R19: 버튼은 서 있는 자리에 맞는 것만 (침대=휴식·잠자기, 문=밖으로) ==== */
const r19DoorBase=setDoorButton;
setDoorButton=function(){
  r19DoorBase();
  if(!ready||!activeRoom||activeField||roomButton.hidden)return;
  try{
    if(Math.hypot(player.x,player.z-activeRoom.d/2)>2.0){roomButton.hidden=true;return;}
    if(lifeNearby())roomButton.hidden=true; // 대화·제작 등 할 일이 있으면 그 버튼이 우선 (같은 자리에 겹치지 않게)
  }catch(e){}
};
const r19RenderBase=coreRender;
coreRender=function(force){
  r19RenderBase(force);
  try{ $('kira-rest').hidden=!coreAtBed(); }catch(e){}
};

