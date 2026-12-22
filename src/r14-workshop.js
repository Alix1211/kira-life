// R14: village commerce and real-time workshop production.
// Core items and existing quest IDs are retained. The legacy recipes remain
// available until their dependent personal quests have been migrated.
const r14Wood=['A58','A25','A34','A43'];
const r14Metal=['A16','A24','A32','A41','A49'];
const r14Plank=['P137','P32','P65','P83'];
const r14Ingot=['P21','P31','P64','P82','P100'];
const r14Stone=['A57'];
const r14Block=['P138'];
const r14Machines={wood:{name:'목재 가공기',raw:r14Wood,out:r14Plank,min:[2,3,4,6]},stone:{name:'석재 가공기',raw:r14Stone,out:r14Block,min:[2]},metal:{name:'광물 제련기',raw:r14Metal,out:r14Ingot,min:[3,4,6,9,12]}};
const r14Factor=[1,1.7,2.6,4,6],r14Cap=[60,100,160],r14Speed=[1,.8,.65];
function r14Make(id,name,t,cat,inp,v,gate=2,effect='제작 및 납품'){
 ITEM_DATA[id]={id,name,t,cat,el:'토',inp,out:1,v,gate,teacher:'키라',effect};
}
r14Make('P137','일반 목재 판재',1,'중간재',{A58:2},18);
r14Make('P138','일반 석재 블록',1,'중간재',{A57:2},14);
r14Make('P139','목재 의자',1,'생활품',{P137:3},55);
r14Make('P140','목재 탁자',1,'생활품',{P137:3,P138:1},75);
r14Make('P141','목재 선반',1,'생활품',{P137:4},75);
r14Make('P142','석재 절구',1,'생활품',{P138:3},45);
// Reuse existing storage item IDs and effects.
ITEM_DATA.P131.inp={P137:4};ITEM_DATA.P131.v=75;
ITEM_DATA.P132.inp={P138:3};ITEM_DATA.P132.v=45;
const r14MachineRecipe={};
for(const [key,d] of Object.entries(r14Machines))d.out.forEach((id,i)=>{
 const item=ITEM_DATA[id];item.inp={[d.raw[i]]:2};item.out=1;
 r14MachineRecipe[id]={key,i,raw:d.raw[i],min:d.min[i]};
});
const r14Sword=['P23','P47','P71','P90','P108'],r14Pick=['P24','P48','P72','P91','P109'],r14Axe=['P25','P49','P73','P92','P110'],r14Hoe=['P26','P50','P74','P129','P111'];
const r14Body=['P28','P52','P76','P94','P113'],r14Head=['P29','P53','P77','P95','P114'],r14Feet=['P30','P54','P78','P96','P115'];
const r14Prices={P139:45,P140:60,P141:65,P142:45,P131:65,P132:45,P137:8,P138:8};
const r14Core=new Set(['P139','P140','P141','P142','P131','P132',...Object.keys(r14MachineRecipe)]);
for(let k=0;k<5;k++){
 const wood=r14Plank[Math.min(k,r14Plank.length-1)],metal=r14Ingot[k];
 for(const [ids,w,m,price] of [[r14Sword,2,4,120],[r14Pick,2,3,98],[r14Axe,2,3,98],[r14Hoe,2,2,74],[r14Body,1,5,128],[r14Head,0,3,75],[r14Feet,1,2,65]]){
  const id=ids[k],i=ITEM_DATA[id];i.inp={...(w?{[wood]:w}:{}),[metal]:m};i.out=1;r14Core.add(id);r14Prices[id]=Math.round(price*r14Factor[k]);
 }
 r14Prices[metal]=Math.round(14*r14Factor[k]);
 if(r14Plank[k])r14Prices[r14Plank[k]]=Math.round(8*r14Factor[k]);
}
for(const [arr,p] of [[r14Wood,3],[r14Stone,3],[r14Metal,5]])arr.forEach((id,i)=>r14Prices[id]=Math.round(p*r14Factor[i]));
function r14State(s=core){const l=life(s);return l.flags.r14Workshop??(l.flags.r14Workshop={version:1,machines:{wood:{level:1,jobs:[]},stone:{level:1,jobs:[]},metal:{level:1,jobs:[]}},serial:0});}
function r14Tier(s=core){
 const ids=[s.equipment?.weapon?.id,s.equipment?.pickaxe?.id,s.equipment?.axe?.id,s.equipment?.body?.id];
 return Math.max(1,...ids.map(id=>ITEM_DATA[id]?.t??1));
}
function r14Progress(s=core){const t=r14Tier(s),l=life(s),paid=l.orderHistory.filter(o=>o.paid>0&&o.t===t).length;
 const made=[r14Sword[t-1],r14Pick[t-1],r14Axe[t-1],r14Body[t-1]].filter(id=>l.crafted[id]||Object.values(s.equipment??{}).some(x=>x.id===id)).length;
 return {t,paid,made,late:paid>=3&&made>=2,mid:paid>=1||made>=2};
}
const r14RecipeBase=recipeAllowed;
recipeAllowed=function(i,s=core){
 if(!i?.inp||!r14Core.has(i.id))return r14RecipeBase(i,s);
 const l=life(s),p=r14Progress(s);
 if(l.learned[i.id])return true;
 if(i.t===1)return l.main>=2;
 return i.t<=p.t||(i.t===p.t+1&&p.late)||r14RecipeBase(i,s);
};
const r14PriceBase=lifePrice;
lifePrice=function(i,q=45,buy=true){
 const v=r14Prices[i?.id];if(v===undefined)return r14PriceBase(i,q,buy);
 if(!buy)return v;
 // Market purchase cost exceeds raw material resale and prevents simple buy-craft-sell arbitrage.
 if(i.id.startsWith('A'))return Math.ceil(v*2.8);
 if(r14MachineRecipe[i.id])return Math.ceil(v*2.5);
 return Math.ceil(v*1.4);
};
const r14BuyBase=wsBuyPrice;
wsBuyPrice=function(name,i){return r14Prices[i?.id]!==undefined?lifePrice(i,45,true):r14BuyBase(name,i);};
const r14StockBase=stockFor;
stockFor=function(name){const rows=r14StockBase(name).slice(),append=(id,n)=>{if(!rows.some(r=>r.id===id))rows.push({id,n});};
 if(name==='라스무스')append('A58',30);if(name==='시그네')append('A57',20);
 return rows;
};
function r14Completed(job,now=Date.now()){return Math.max(0,Math.min(job.n,Math.floor((now-job.start)/job.unit)));}
function r14Pending(machine){return machine.jobs.reduce((n,j)=>n+2*(j.n-j.taken),0);}
function r14Queue(key,raw,n,now=Date.now()){
 const d=r14Machines[key],m=r14State().machines[key],i=d?.raw.indexOf(raw)??-1;
 if(!d||!m||i<0||!Number.isInteger(n)||n<2||n%2||n+r14Pending(m)>r14Cap[m.level-1])return false;
 const b=cloneBag(core.inventory),s=cloneBag(core.storage),useChest=life().workshop>=2;
 const eligible=x=>x.id===raw&&!x.protected&&!x.charge;
 const count=x=>x.filter(eligible).reduce((v,y)=>v+y.n,0);
 if(count(b)+(useChest?count(s):0)-workshopReservation(core,raw)<n)return false;
 const fromBag=Math.min(n,count(b)),used=[...(fromBag?takeStack(b,raw,fromBag)??[]:[]),...(n>fromBag?takeStack(s,raw,n-fromBag)??[]:[])];
 if(used.reduce((v,x)=>v+x.n,0)!==n)return false;
 const q=Math.round(used.reduce((v,x)=>v+x.n*x.q,0)/n);
 const unit=Math.round(d.min[i]*60000*r14Speed[m.level-1]),start=Math.max(now,...m.jobs.map(j=>j.start+j.n*j.unit));
 m.jobs.push({id:++r14State().serial,raw,out:d.out[i],n:n/2,taken:0,q,start,unit});
 core.inventory=b;core.storage=s;return true;
}
function r14Claim(key,now=Date.now()){
 const m=r14State().machines[key];if(!m)return 0;
 const bag=cloneBag(core.inventory);let total=0;
 const claims=[];
 for(const j of m.jobs){const n=r14Completed(j,now)-j.taken;if(n<=0)continue;
  if(!addStack(bag,j.out,n,j.q,bagCap(core),{strength:1,traits:[]}))continue;
  claims.push([j,n]);total+=n;
 }
 if(!total)return 0;
 core.inventory=bag;
 for(const [j,n] of claims){j.taken+=n;const l=life();l.crafted[j.out]=(l.crafted[j.out]??0)+n;l.learned[j.out]=true;r07Record('craft',{id:j.out,q:j.q,cat:'중간재',t:ITEM_DATA[j.out].t});}
 m.jobs=m.jobs.filter(j=>j.taken<j.n);return total;
}
function r14Upgrade(key){const m=r14State().machines[key],price=[450,1600][m?.level-1];if(!price||core.gold<price)return false;core.gold-=price;m.level++;return true;}
function r14Time(ms){const m=Math.max(0,Math.ceil(ms/60000));return (m>=60?Math.floor(m/60)+'시간 ':'')+(m%60)+'분';}
function r14MachinePanel(){
 if(!wsAtBench()||!lifeOpen('craft','공방 · 가공 시설'))return;
 const now=Date.now(),s=r14State();
 lifeHTML(r10Tabs('facility')+Object.entries(r14Machines).map(([key,d])=>{
  const m=s.machines[key],left=r14Cap[m.level-1]-r14Pending(m),price=[450,1600][m.level-1];
  const finished=m.jobs.reduce((v,j)=>v+r14Completed(j,now)-j.taken,0);
  return '<section class="ws-facility"><div class="life-row"><strong>'+d.name+' Lv.'+m.level+'</strong><span>예약 '+r14Pending(m)+' / '+r14Cap[m.level-1]+'</span>'+(price?lifeBtn('개선 '+price+' G','r14Improve:'+key,core.gold<price):'')+'</div>'+
  '<div class="life-row"><select id="r14raw-'+key+'">'+d.raw.map((raw,i)=>'<option value="'+raw+'">'+htmlSafe(ITEM_DATA[raw].name)+' · '+d.min[i]*r14Speed[m.level-1]+'분/개</option>').join('')+'</select><input id="r14qty-'+key+'" type="number" min="2" max="'+Math.max(2,left)+'" step="2" value="'+Math.max(2,Math.min(20,left-left%2))+'" style="width:70px">'+lifeBtn('가공 예약','r14Queue:'+key,left<2)+'</div>'+
  m.jobs.map(j=>'<div class="life-row"><span>'+htmlSafe(ITEM_DATA[j.out].name)+' '+(r14Completed(j,now)-j.taken)+'/'+(j.n-j.taken)+'</span><b data-r14-time="'+(j.start+j.n*j.unit)+'">'+r14Time(j.start+j.n*j.unit-now)+'</b></div>').join('')+
  '<div class="life-row"><span data-r14-finished="'+key+'">완성 '+finished+'개</span>'+lifeBtn('수령','r14Claim:'+key,finished===0)+'</div></section>';
 }).join('')+'<p>게임을 종료해도 예약된 가공은 계속 진행됩니다.</p>'+wsProductionPanel());
}
// Refresh countdowns and enable claim while the existing panel is open.
setInterval(()=>{if(lifeView!=='craft'||lifeWindow.hidden||!lifeContent.querySelector('[data-r14-finished]'))return;
 const now=Date.now();
 for(const b of lifeContent.querySelectorAll('[data-r14-time]'))b.textContent=r14Time(Number(b.dataset.r14Time)-now);
 for(const b of lifeContent.querySelectorAll('[data-r14-finished]')){const key=b.dataset.r14Finished,m=r14State().machines[key];const n=m.jobs.reduce((a,j)=>a+r14Completed(j,now)-j.taken,0);b.textContent='완성 '+n+'개';const btn=lifeContent.querySelector('[data-act="r14Claim:'+key+'"]');if(btn)btn.disabled=n===0;}
},1000);
const r14PlanBase=workshopPlan;
workshopPlan=function(id,batch,s,opts){
 const p=r14PlanBase(id,batch,s,opts);
 if(p.steps.some(x=>r14MachineRecipe[x.id]))throw Error('가공 시설에서 먼저 소재를 가공하세요.');
 return p;
};
const r14FacilityBase=wsFacility;
wsFacility=r14MachinePanel;
// Existing recipes can be sold through the original shop. Customers place
// specific orders in their own workplace and return the next day.
const r14Customer={
 '시그네':{start:4,rows:[['P141',1],['P140',1],['P131',1]],need:'가게 선반과 물건을 담을 상자가 필요해.'},
 '라스무스':{start:3,rows:[['P139',2],['P140',1],['P136',2]],need:'작업장에 놓을 가구가 모자라네.'},
 '이안테':{start:4,rows:[['P131',1],['P141',1],['P142',1]],need:'진료소의 붕대와 약병을 정리할 물건이 필요합니다.'},
 '아스게르':{start:6,rows:[['P139',2],['P140',1]],need:'장터에서 주민들이 사용할 물건을 마련해야겠네.'},
 '티라':{start:6,rows:[['P139',2],['P140',1]],need:'손님들이 늘어서 의자와 탁자가 모자라.'},
 '빌마':{start:6,rows:r14Hoe.map(id=>[id,1]),need:'밭에 쓸 도구가 낡았어.'},
 '크누드':{start:7,rows:r14Pick.map(id=>[id,1]),need:'곡괭이 날이 닳아서 채광이 영 힘들어.'},
 '토르킬':{start:7,rows:r14Pick.map(id=>[id,2]),need:'새로 들어온 광부들에게 작업 도구가 필요하네.'},
 '스벤':{start:7,rows:r14Axe.map(id=>[id,1]),need:'수리할 도구가 쌓였네. 새 공구를 좀 마련해 주겠나.'},
 '비야르케':{start:8,rows:r14Axe.map(id=>[id,1]),need:'숲에서 쓸 튼튼한 도구가 필요해.'},
 '비고':{start:8,rows:r14Sword.map(id=>[id,1]),need:'던전에 다녀왔더니 검날이 엉망이야.'},
 '프레야':{start:8,rows:r14Body.map(id=>[id,1]),need:'길드 탐사자들에게 지급할 장비가 필요해.'},
 '칼리스타':{start:8,rows:r14Head.map(id=>[id,1]),need:'다음 탐사에 쓸 방어구를 마련하고 싶어.'},
 '아킬레아스':{start:8,rows:r14Feet.map(id=>[id,1]),need:'바위가 많은 곳을 다녀서 장화가 많이 닳았어.'},
 '아네모네':{start:6,rows:[['P141',1],['P142',1]],need:'약초를 정리할 선반과 절구가 필요해요.'},
 '네펠리':{start:6,rows:[['P141',1],['P140',1]],need:'책을 정리할 선반이 필요해요.'},
 '스텔리오스':{start:6,rows:[['P140',1],['P142',1]],need:'주방에 둘 작업대와 절구가 모자라.'},
 '다프니':{start:6,rows:[['P131',2],['P141',1]],need:'상품을 정리할 상자와 선반을 구하고 있어.'}
};
for(const [name,c] of Object.entries(r14Customer))c.rows.forEach(([item,n],i)=>{
 const x=ITEM_DATA[item];if(!x)return;
 ORDER_DATA.push({id:'R14-'+Object.keys(r14Customer).indexOf(name)+'-'+i,npc:name,item,n,gate:c.start,q:0,price:Math.round((r14Prices[item]??lifePrice(x,45,false))*n*1.2),r14:true});
});
function r14LegacyOrders(name){const l=life();return ORDER_DATA.filter(o=>!o.r14&&o.npc===name&&recipeAllowed(ITEM_DATA[o.item])&&!l.orders.some(a=>a.id===o.id)&&!l.orderHistory.some(a=>a.id===o.id&&a.day===core.day)).sort((a,b)=>lifeHash(core.day+a.id)-lifeHash(core.day+b.id)).slice(0,Math.min(3,l.workshop+1)).map(r13Cond);}
openOrders=function(name){
 const l=life(),c=r14Customer[name],p=r14Progress();
 if(!c||l.main<c.start)return r14LegacyOrders(name);
 const all=ORDER_DATA.filter(o=>o.r14&&o.npc===name&&!l.orders.some(a=>a.id===o.id)&&!l.orderHistory.some(a=>a.id===o.id&&a.day===core.day)&&recipeAllowed(ITEM_DATA[o.item]));
 const same=all.filter(o=>ITEM_DATA[o.item].t===p.t),lower=all.filter(o=>ITEM_DATA[o.item].t<p.t),upper=all.filter(o=>ITEM_DATA[o.item].t===p.t+1);
 const sort=a=>a.sort((x,y)=>lifeHash(core.day+':'+x.id)-lifeHash(core.day+':'+y.id));
 const chosen=[...sort(same).slice(0,p.late?1:2),...(p.late?sort(upper).slice(0,1):[]),...sort(lower).slice(0,1)];
 // Keep existing magic and other non-core commissions; preserve prior accepted orders.
 const extra=r14LegacyOrders(name).filter(o=>ITEM_DATA[o.item].cat==='마도구'||!r14Core.has(o.item)&&!chosen.length);
 return [...chosen,...extra].slice(0,3);
};
const r14RewardBase=orderReward;
orderReward=function(o,used){if(o.r14||String(o.id??'').startsWith('R14-'))return Math.round(lifePrice(ITEM_DATA[o.item],45,false)*o.n*1.2);return r14RewardBase(o,used);};
// Enrich the normal daily conversation only. Main and personal scenes retain priority.
const r14DialogBase=lifeReadDialogue;
lifeReadDialogue=function(title,lines,after){
 const n=lifeNPC,name=npcName(n),c=r14Customer[name],l=life();
 const daily=(DAILY_DATA[n]?.[0]??(name+': 좋은 하루 보내세요.')).split(' / ');
 if(c&&l.main>=c.start&&title===name&&Array.isArray(lines)&&lines.length===daily.length&&lines.every((x,i)=>x===daily[i])){
  const o=openOrders(name).find(x=>x.r14);
  if(o)return r14DialogBase(title,[...lines,name+': '+c.need,'키라: '+ITEM_DATA[o.item].name+' '+o.n+'개 준비할 수 있는지 주문서를 볼게요.'],after);
 }
 return r14DialogBase(title,lines,after);
};
const r14ActionBase=lifeAction;
lifeAction=function(a,k){
 if(a==='wsFacility')return r14MachinePanel();
 if(['r14Queue','r14Claim','r14Improve'].includes(a)){
  if(!wsAtBench()||!r14Machines[k])return;
  let ok;if(a==='r14Queue')ok=r14Queue(k,document.getElementById('r14raw-'+k)?.value,Number(document.getElementById('r14qty-'+k)?.value));
  else if(a==='r14Claim')ok=r14Claim(k);
  else ok=r14Upgrade(k);
  if(!ok)coreToast(a==='r14Claim'?'완성품 또는 가방 공간을 확인하세요.':'재료, 예약 용량 또는 골드를 확인하세요.');
  else {coreToast(a==='r14Claim'?'완성품 '+ok+'개 수령':a==='r14Queue'?'가공 예약 완료':'가공기 개선 완료');wsCheckpoint();}
  if(a==='r14Claim'&&life().main===2&&life().started&&mainCheck(2)){lifeClose();mainFinish();wsCheckpoint();return;}
  return r14MachinePanel();
 }
 if(a==='accept'){
  const name=npcName(lifeNPC),before=life().orders.length,o=openOrders(name).find(x=>x.id===k);
  const ret=r14ActionBase(a,k);
  if(o?.r14&&life().orders.length>before){
   const n=lifeNPC;
   lifeReadDialogue(name,[name+': '+ITEM_DATA[o.item].name+' '+o.n+'개 부탁해.','키라: 완성하면 직접 가져올게요.'],()=>renderOrders(n));
  }
  return ret;
 }
 if(a==='deliver'){
  const o=life().orders.find(x=>x.id===k&&x.npc===npcName(lifeNPC)),name=o?.npc,n=lifeNPC,old=core.gold;
  const ret=r14ActionBase(a,k);
  if(o?.r14&&!life().orders.some(x=>x.id===k)&&core.gold>old){
   lifeReadDialogue(name,[name+': 잘 받았어. 덕분에 일이 한결 수월해지겠네.','키라: 고맙습니다. 필요한 물건이 생기면 또 말씀해 주세요.'],()=>renderOrders(n));
  }
  return ret;
 }
 return r14ActionBase(a,k);
};
// The first customer commission is a real handover, not a potion-production task.
const r14MainBegin=mainBegin;
mainBegin=function(n){const ok=r14MainBegin(n);if(ok&&life().main===4)life().learned.P131=true;return ok;};
const r14MainCheck=mainCheck;
mainCheck=function(m){
 const l=life();
 if(m===2)return !!l.crafted.P137;
 if(m===3)return !!l.crafted.P139;
 if(m===4)return l.started&&!!l.learned.P131;
 if(m===5||m===6)return core.inventory.some(x=>x.id==='P131'&&!x.protected&&!x.charge);
 if(m===11)return l.orderHistory.slice(l.quest.baselineOrders??0).some(o=>o.paid>0);
 return r14MainCheck(m);
};
const r14MainFinish=mainFinish;
mainFinish=function(){
 const l=life(),m=l.main;if(m!==6)return r14MainFinish();
 if(!l.started||!mainCheck(m))return false;
 const used=takeStack(core.inventory,'P131',1);if(!used)return false;
 const pay=orderReward({id:'R14-first',r14:true,item:'P131',n:1},used);
 core.gold+=pay;l.rep+=12;coreGain(225);l.orderHistory.push({id:'R14-first',day:core.day,accept:core.day,paid:pay,t:1});
 const d=story();l.main++;l.started=false;l.quest={};coreRender(true);wsCheckpoint();
 if(d.end.length)lifeReadDialogue(d.title,d.end,()=>lifeClose());else lifeClose();return true;
};
const r14EarlyRecipe=earlyRecipe;
earlyRecipe=function(){return ({2:'P137',3:'P139',4:'P131',5:'P131',6:'P131'})[life().main]??r14EarlyRecipe();};
const r14NeedBase=tut12NeedLines;
tut12NeedLines=function(){
 const l=life(),m=l.main;if(![2,3,4,5,6].includes(m))return r14NeedBase();if(!l.started||mainCheck(m))return [];
 const id=earlyRecipe(),i=ITEM_DATA[id];if(!i)return [];
 const out=[i.name+' '+countItem(core.inventory,id)+'/1'];
 for(const [mat,n] of Object.entries(i.inp??{}))out.push(ITEM_DATA[mat].name+' '+countItem(core.inventory,mat)+'/'+n+(r14MachineRecipe[mat]?' · '+r14Machines[r14MachineRecipe[mat].key].name:mat==='A58'?' · 바람숲 나무':''));
 return out;
};
