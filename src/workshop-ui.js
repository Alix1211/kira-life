// R10 · unified workshop interface. Existing recipes, quality and transaction costs remain authoritative.
let r10Chain=true,r10ShowLocked=false,r10Expanded=new Set(),r10History=[],r10Picks={},r10LastRecipe='',r10Section='recipe';
const r10Esc=v=>htmlSafe(String(v??''));
const r10RecipeList=()=>Object.values(ITEM_DATA).filter(i=>i.inp&&!r12ResearchHidden(i));
function r10ResetChoices(){r10Picks={};r10Expanded.clear();wsCatalysts=[];wsTraits=[];}
function r10Sources(id){
 const areas=ITEM_DATA[id]?.src?[ITEM_DATA[id].src]:[];const label=k=>typeof trailLabel!=='undefined'&&trailLabel[k]?trailLabel[k]:({outer:'마을 외곽',shadePath:'그늘 숲길',shadeDepth:'깊은 숲',river:'은물내',lake:'달그림자 호수',farm:'농장',g01:'초급 광산',g02:'중급 광산',g03:'마정석 광산'}[k]??k);
 for(const [k,rows] of Object.entries(nodeSpec))if(rows.some(r=>r[0]===id))areas.push(label(k)+' 채집');
 for(const [k,rows] of Object.entries(fishSites))if(rows.some(r=>r[2].some(x=>x[0]===id)))areas.push(label(k)+' 낚시');
 for(const name of ['시그네','스텔리오스','에스벤','스벤','빌마'])if(stockFor(name).some(x=>x.id===id))areas.push(name+' 상점');
 if(['A19','A20','A21'].includes(id))areas.push('수렵');
 if(['A57','A58','A59','A60','A61','A62','A63','A64'].includes(id))areas.push(({A57:'큰 바위 채석',A58:'나무 벌목·쓰러진 나무 해체',A59:'숲의 들꽃 채집',A60:'숲버섯 채집',A61:'목재 폐품 회수',A62:'금속 폐품 회수',A63:'천 폐품 회수',A64:'도기 파편 회수'})[id]);
 for(const m of Object.values(BATTLE_DATA))if(String(m.drops??'').match(new RegExp('\\b'+id+'\\b')))areas.push(m.name+' 전리품');
 if(['A10','A11','A39'].includes(id))areas.push('농업 수확');
 return [...new Set(areas)].slice(0,5).join(' · ')||'획득처 확인 필요';
}
function r10Eligible(id,root=ITEM_DATA[lifeTarget]){
 const charged=ITEM_DATA[id]?.cat==='코어'&&root?.cat==='마도구';
 const rows=[];
 for(const origin of ['inventory','storage']){if(origin==='storage'&&life().workshop<2)continue;core[origin].forEach((x,k)=>{if(x.id===id&&!x.protected&&(charged||!x.charge))rows.push({x,key:origin+':'+k,origin,k});});}
 return rows;
}
function r10Available(id,root){return Math.max(0,r10Eligible(id,root).reduce((n,r)=>n+r.x.n,0)-workshopReservation(core,id));}
const r10BaseOptions=wsOptions;
wsOptions=function(){
 const o=r10BaseOptions();o.auto=wsMode!=='direct'&&r10Chain;o.chain=o.auto;
 if(wsMode!=='precise'){o.high=false;o.merge=false;return o;}
 o.picks={};o.pickProof={};
 for(const [id,v] of Object.entries(r10Picks)){if(!v||!ITEM_DATA[lifeTarget]?.inp?.[id])continue;o.picks[id]=[v.key];o.pickProof[v.key]=v.proof;}
 return o;
};
wsCurrentPlan=function(i){
 let opts=wsOptions(),p=craftPlan(i.id,wsBatch,core,opts);
 const target=Math.max(wsOrder?.item===i.id?wsOrder.q:0,r09QuestQuality(i.id));
 if(wsMode!=='precise'&&target&&p.rootOutputs.some(x=>x.q<target)){try{const high={...opts,high:true},better=craftPlan(i.id,wsBatch,core,high);if(better.rootOutputs.every(x=>x.q>=target)){p=better;opts=high;}}catch(_){}}
 r09QualityCheck(i.id,p);p.r10Options=opts;return p;
};
function r10Status(i){
 if(!recipeAllowed(i))return {label:'미해금',cls:'locked'};
 try{r09QualityCheck(i.id,craftPlan(i.id,1,core,{auto:false}));return {label:'제작 가능',cls:'ok'}}catch(_){}
 try{r09QualityCheck(i.id,craftPlan(i.id,1,core,{auto:true,chain:true}));return {label:'연쇄 제작 가능',cls:'chain'}}catch(e){return {label:/품질|요구 Q/.test(e.message)?'품질 부족':/피로|시간|공간/.test(e.message)?'작업 제한':'재료 부족',cls:'no'}}
}
function r10Tabs(on){return '<nav class="k-tabs r10-tabs">'+k14Tab('r10Recipe','제조법',on==='recipe','craft')+k14Tab('r10Experiment','가마솥 실험',on==='experiment','craft')+k14Tab('wsFacility','시설',on==='facility','facility')+(r13Gate(12,15)?k14Tab('wsRefinePanel','장비 개량',on==='refine','craft'):'')+(r07ChargeAvailable()?k14Tab('charge','마나 충전',on==='charge','charge'):'')+'</nav>';}
function r10LockedReason(i){const need=R13.tierSkill[i.t-1],teacher=/^P\d+$/.test(i.teacher)?ITEM_DATA[i.teacher]?.name:'';return '연금술 숙련 '+need+(teacher?' · '+teacher+' 제작 필요':'')+' · 메인 의뢰로 해금될 수 있음';}
function r10TreeNode(id,need,path,root,depth=0){
 const i=ITEM_DATA[id],have=r10Available(id,root),open=r10Expanded.has(path),short=have<need;
 const available=i.inp&&recipeAllowed(i),sub=!!i.inp;
 const n=sub?Math.max(1,Math.ceil(Math.max(0,need-have)/i.out)):0;
 const sources=sub?(available?'제조법 · 1회 '+i.out+'개':r10LockedReason(i)):r10Sources(id);
 return '<div class="r10-branch" data-r10-depth="'+depth+'"><div class="r10-material '+(short?'no':'ok')+'"><button class="r10-mat-main" data-act="'+(sub?'r10Expand:'+path:'r10Source:'+id)+'" title="'+r10Esc(sources)+'">'+kit(id)+'<span><b>'+r10Esc(i.name)+'</b><small>'+r10Esc(sources)+'</small></span><strong>'+have+'/'+need+'</strong>'+(sub?'<em>'+(open?'−':'+')+'</em>':'')+'</button>'+(sub?'<button class="r10-go" data-act="r10Go:'+id+'" aria-label="'+r10Esc(i.name)+' 제조법">↗</button>':'')+'</div>'+(open&&sub?'<div class="r10-children"><div class="r10-branch-note">'+(short?'부족분 생산':'제조법 1회 기준')+' · '+n+'회</div>'+Object.entries(i.inp).map(([k,q])=>r10TreeNode(k,q*n,path+'.'+k,i,depth+1)).join('')+'</div>':'')+'</div>';
}
function r10SelectRows(i){
 const rows=Object.entries(i.inp).map(([id,n])=>{
 const options=r10Eligible(id,i),selected=r10Picks[id]?.key??'',required=n*wsBatch;
 return '<label class="r10-select-row"><span>'+kit(id)+r10Esc(ITEM_DATA[id].name)+'</span><select data-r10-pick="'+id+'"><option value="">자동 선택</option>'+options.map(({x,key,origin})=>'<option value="'+key+'" '+(selected===key?'selected':'')+(x.n<required?' disabled':'')+'>Q'+x.q+' · '+x.n+'개 · '+(origin==='storage'?'창고':'가방')+(x.traits?.length?' · '+r10Esc(wsNames(x.traits)):'')+(x.charge?' · 충전 '+x.charge:'')+'</option>').join('')+'</select></label>';
 }).join('');
 const l=life(),bag=[...core.inventory,...(l.workshop>=2?core.storage:[])],catSlots=Math.max(R13.slots(core.skills.alchemy.level),l.main>=12?2:l.main>=5?1:0),skill=R13.skillOf(i),traitSlots=Math.max(R13.slots(core.skills[skill].level),l.main>=12?2:l.main>=5?1:0);
 const cats=[...new Set(bag.filter(x=>/^A\d\d$/.test(x.id)&&!x.protected&&!x.charge&&ITEM_DATA[x.id].t<=i.t&&!['씨앗','마정석'].includes(ITEM_DATA[x.id].cat)).map(x=>x.id))];
 const select=(kind,idx,vals,selected,label)=>'<label class="r10-select-row"><span>'+label+' '+(idx+1)+'</span><select data-ws="'+kind+idx+'"><option value="">'+(kind==='catalyst'?'없음':'자동')+'</option>'+vals.map(([id,name])=>'<option value="'+r10Esc(id)+'" '+(selected===id?'selected':'')+'>'+r10Esc(name)+'</option>').join('')+'</select></label>';
 const traits=workshopTraits.filter(t=>workshopTraitAllowed(i,t)&&bag.some(x=>!x.protected&&workshopTrait(x,t))).map(t=>[t,t]);
 return '<section class="r10-precision"><h3>재료 선택</h3>'+rows+'<div class="r10-mode">'+lifeBtn(wsHigh?'고품질 우선':'일반 품질 우선','wsHigh')+lifeBtn(wsMerge?'특성 합성 ON':'특성 합성 OFF','wsMerge')+'</div>'+Array.from({length:catSlots},(_,idx)=>select('catalyst',idx,cats.map(id=>[id,ITEM_DATA[id].name]),wsCatalysts[idx],'촉매')).join('')+Array.from({length:traitSlots},(_,idx)=>select('trait',idx,traits,wsTraits[idx],'특성')).join('')+'</section>';
}
function r10RecipeScreen(){
 const opening=lifeView!=='craft'||r10Section!=='recipe';if(!wsAtBench()||!lifeOpen('craft','연금술 · 공방'))return;
 r10Section='recipe';const l=life();
 if(opening&&l.started&&[2,3,4,5,6].includes(l.main)&&!mainCheck(l.main)&&!r10History.length){lifeTarget=earlyRecipe();wsBatch=1;wsMode='auto';wsFilter='전체';wsSearch='';r10Chain=true;r10ResetChoices();}
 const all=r10RecipeList(),known=all.filter(i=>recipeAllowed(i));
 if(!ITEM_DATA[lifeTarget]?.inp||r12ResearchHidden(ITEM_DATA[lifeTarget]))lifeTarget=known[0]?.id??all[0]?.id;
 if(lifeTarget!==r10LastRecipe){r10LastRecipe=lifeTarget;r10ResetChoices();}
 if(wsOrder?.item!==lifeTarget||!l.orders.some(o=>o.id===wsOrder?.id))wsOrder=l.orders.find(o=>o.item===lifeTarget)??null;
 const i=ITEM_DATA[lifeTarget],allowed=recipeAllowed(i),precise=l.main>=5||core.skills.alchemy.level>=15;
 if(wsMode==='precise'&&!precise)wsMode='auto';
 const prevList=lifeContent.querySelector('.r10-list')?.scrollTop??0,prevTree=lifeContent.querySelector('.r10-tree')?.scrollTop??0,prevSettings=lifeContent.querySelector('.r10-settings-scroll')?.scrollTop??0;
 const categories=['전체',...new Set(all.map(x=>x.cat))];if(!categories.includes(wsFilter))wsFilter='전체';
 const list=all.filter(x=>(r10ShowLocked||recipeAllowed(x)||x.id===lifeTarget)&&(wsFilter==='전체'||wsFilter===x.cat));
 let p=null,err='';if(allowed)try{p=wsCurrentPlan(i);}catch(e){err=e.message;}else err=r10LockedReason(i);
 const rows=list.map(x=>{const status=r10Status(x),on=x.id===lifeTarget;return '<button class="r10-recipe '+(on?'selected':'')+'" data-act="r10Select:'+x.id+'" data-r10-name="'+r10Esc(x.name)+'" '+(wsSearch&&!x.name.includes(wsSearch)&&!on?'hidden':'')+'>'+kit(x.id)+'<span><b>'+r10Esc(x.name)+'</b><small class="'+status.cls+'">T'+x.t+' · '+status.label+'</small></span><em>'+countItem(core.inventory,x.id)+'</em></button>';}).join('');
 const mats=Object.entries(i.inp).map(([id,n])=>r10TreeNode(id,n*wsBatch,id,i)).join('');
 const uses=all.filter(x=>Object.hasOwn(x.inp,i.id));
 const q0=p?Math.min(...p.rootOutputs.map(x=>x.q)):0,q1=p?Math.max(...p.rootOutputs.map(x=>x.q)):0;
 const qReq=Math.max(wsOrder?.q??0,r09QuestQuality(i.id)),cap=R13.cap(core.skills[R13.skillOf(i)].level);
 const result=p?'<div class="r10-quality"><span>예상 품질</span><strong>Q'+q0+(q1!==q0?'~'+q1:'')+'</strong></div><div class="r10-quality-bar"><i style="width:'+q0+'%"></i></div><div class="r10-sub">품질 상한 Q'+cap+(qReq?' · 요구 Q'+qReq:'')+'</div><div class="r10-metrics"><span>생산량<b>'+i.out*wsBatch+'개</b></span><span>소요 시간<b>'+p.minutes+'분</b></span><span>피로<b>+'+p.fatigue+'</b></span></div>'+(p.rootOutputs[0].elementEffect?'<div class="r10-sub">'+r10Esc(i.el)+' 효과 '+['','I','II'][p.rootOutputs[0].elementEffect]+'</div>':'')+(p.rootOutputs[0].traits?.length?'<div class="r10-sub">'+r10Esc(wsNames(p.rootOutputs[0].traits))+'</div>':'')+(qReq&&q0<qReq?'<div class="r10-error">일부 결과가 요구 품질에 미달합니다.</div>':''):'<div class="r10-error">'+r10Esc(err)+'</div><div class="r10-sub">현재 품질 상한 Q'+cap+(qReq?' · 요구 Q'+qReq:'')+'</div>';
 const actual=p?'<details class="r10-details"><summary>실제 투입 · '+Object.keys(p.inputs).length+'종</summary>'+Object.entries(p.inputs).map(([id,n])=>'<div class="r10-mini-row">'+kit(id)+'<span>'+r10Esc(ITEM_DATA[id].name)+'</span><b>×'+n+'</b></div>').join('')+'</details>'+(p.steps.some(x=>!x.root)?'<details class="r10-details"><summary>연쇄 가공 · '+p.steps.filter(x=>!x.root).length+'회</summary>'+p.steps.filter(x=>!x.root).map(x=>'<div class="r10-mini-row">'+kit(x.id)+'<span>'+r10Esc(ITEM_DATA[x.id].name)+'</span><b>Q'+x.q+'</b></div>').join('')+'</details>':''):'';
 let queue=false;if(l.workshop>=2&&i.cat==='중간재'&&allowed&&wsState().queue.length<wsLimit(core)){try{workshopPlan(i.id,1,core,{auto:false,queue:true});queue=true;}catch(_){}}
 k14Wrap(r10Tabs('recipe')+'<div class="r10-workshop"><section class="r10-recipes"><div class="r10-heading">제조법 <small>'+known.length+'/'+all.length+'</small></div><div class="r10-filters"><input type="search" data-r10-search placeholder="이름 검색" value="'+r10Esc(wsSearch)+'"><select data-ws="filter">'+categories.map(x=>'<option '+(x===wsFilter?'selected':'')+'>'+r10Esc(x)+'</option>').join('')+'</select></div><button class="r10-locked-toggle" data-act="r10Locked">'+(r10ShowLocked?'미해금 숨기기':'미해금 보기')+'</button><div class="r10-list">'+rows+'</div></section><section class="r10-tree"><div class="r10-heading">제작 트리 '+(r10History.length?lifeBtn('이전 제조법','r10Back'):'')+'</div><div class="r10-product">'+kit(i.id)+'<div><h2>'+r10Esc(i.name)+'</h2><small>T'+i.t+' · '+r10Esc(i.cat)+' · 1회 '+i.out+'개</small><p>'+r10Esc(i.effect)+'</p></div></div>'+(qReq?'<div class="r10-order">현재 의뢰 · 요구 Q'+qReq+(wsOrder?' · '+wsOrder.n+'개':'')+'</div>':'')+'<div class="r10-tree-title">사용 가능 / 필요</div><div class="r10-roots">'+mats+'</div>'+(uses.length?'<details class="r10-details"><summary>이 재료의 사용처 · '+uses.length+'종</summary>'+uses.map(x=>'<button class="r10-use" data-act="r10Go:'+x.id+'">'+kit(x.id)+r10Esc(x.name)+'</button>').join('')+'</details>':'')+'</section><aside class="r10-settings"><div class="r10-heading">제작 설정</div><div class="r10-settings-scroll"><div class="r10-mode">'+lifeBtn('간편 제작','r10Mode:auto',false,wsMode!=='precise'?'class="selected"':'')+(precise?lifeBtn('정밀 제작','r10Mode:precise',false,wsMode==='precise'?'class="selected"':''):'')+'</div><div class="r10-qty"><span>제작 횟수</span>'+lifeBtn('−','wsBatch:-1',wsBatch<=1)+'<b>'+wsBatch+'</b>'+lifeBtn('+','wsBatch:1',wsBatch>=20)+'</div><button class="r10-chain" data-act="r10Chain" aria-pressed="'+r10Chain+'">'+(r10Chain?'✓ ':'')+'부족한 제조품 자동 가공</button>'+result+(wsMode==='precise'?r10SelectRows(i):'')+actual+'</div><div class="r10-actions">'+(l.workshop>=2&&i.cat==='중간재'?lifeBtn('가공 예약','wsQueue',!queue):'')+'<button class="primary" data-act="wsMake" '+(p?'':'disabled')+'>제작 시작</button></div></aside></div>');
 const root=lifeContent.querySelector('.k-root');if(root)root.classList.add('r10-root');
 const a=lifeContent.querySelector('.r10-list'),b=lifeContent.querySelector('.r10-tree'),c=lifeContent.querySelector('.r10-settings-scroll');if(a)a.scrollTop=prevList;if(b)b.scrollTop=prevTree;if(c)c.scrollTop=prevSettings;
}
function r10Choose(id,back=false){if(!ITEM_DATA[id]?.inp||r12ResearchHidden(ITEM_DATA[id]))return;if(back&&lifeTarget!==id)r10History.push({id:lifeTarget,batch:wsBatch});else if(!back)r10History=[];lifeTarget=id;wsBatch=1;wsMode='auto';wsHigh=false;wsMerge=false;wsOrder=null;r10ResetChoices();r10LastRecipe=id;r10RecipeScreen();}
wsRenderCraft=renderCraft=r10RecipeScreen;
const r10ActBase=lifeAction;
lifeAction=function(a,k){
 if(a==='r10Recipe'){r10History=[];return r10RecipeScreen();}
 if(a==='r10Experiment'){r10Section='experiment';if(lifeView!=='cauldron')cauRender(true);return;}
 if(a==='r10Select')return r10Choose(k);
 if(a==='r10Go')return r10Choose(k,true);
 if(a==='r10Back'){const h=r10History.pop();if(h){lifeTarget=h.id;wsBatch=h.batch;wsMode='auto';wsOrder=null;r10ResetChoices();r10LastRecipe=h.id;return r10RecipeScreen();}return;}
 if(a==='r10Expand'){if(r10Expanded.has(k))r10Expanded.delete(k);else r10Expanded.add(k);return r10RecipeScreen();}
 if(a==='r10Source'){coreToast(r10Sources(k));return;}
 if(a==='r10Locked'){r10ShowLocked=!r10ShowLocked;return r10RecipeScreen();}
 if(a==='r10Chain'){r10Chain=!r10Chain;return r10RecipeScreen();}
 if(a==='r10Mode'){wsMode=k==='precise'?'precise':'auto';wsHigh=wsMode==='precise';wsMerge=false;r10ResetChoices();return r10RecipeScreen();}
 if(a==='wsRecipe'||a==='recipe'){r10ResetChoices();r10History=[];}
 if(a==='wsCraftOrder'){r10ResetChoices();r10History=[];r10Chain=true;}
 if(a==='wsBatch')r10Picks={};
 return r10ActBase(a,k);
};
lifeContent.addEventListener('input',e=>{if(!e.target.hasAttribute('data-r10-search'))return;wsSearch=e.target.value;for(const b of lifeContent.querySelectorAll('[data-r10-name]'))b.hidden=!b.classList.contains('selected')&&!b.dataset.r10Name.includes(wsSearch);});
lifeContent.addEventListener('change',e=>{const id=e.target.dataset.r10Pick;if(!id)return;const v=r10Eligible(id).find(x=>x.key===e.target.value);if(v)r10Picks[id]={key:v.key,proof:JSON.stringify(v.x)};else delete r10Picks[id];r10RecipeScreen();});
function r10OtherTabs(on){if(lifeView!=='craft')return;const nav=lifeContent.querySelector('nav');if(nav){const t=document.createElement('template');t.innerHTML=r10Tabs(on);nav.replaceWith(t.content.firstElementChild);}lifeContent.classList.add('r10-secondary');}
const r10FacilityBase=wsFacility;wsFacility=function(){r10Section='facility';r10FacilityBase();r10OtherTabs('facility');if(lifeView==='craft'){const btn=document.createElement('button');btn.className='r10-facility-link';btn.dataset.act='r12recycle';btn.textContent='자원 회수';lifeContent.append(btn);}};
const r10RefineBase=wsRefinePanel;wsRefinePanel=function(){r10Section='refine';r10RefineBase();r10OtherTabs('refine');};

// Exact known cauldron recipes use the same transaction as the bench.
// Unknown discoveries and surprise/scrap results keep their established experiment rules.
function r10CauExact(){
 const counts={};for(const s of cauSlots.filter(Boolean))counts[s.id]=(counts[s.id]??0)+1;
 const selected=ITEM_DATA[cauRecipe];
 if(selected&&cauSameSet(counts,selected.inp))return selected;
 return Object.values(ITEM_DATA).find(i=>cauIsAlc(i)&&cauSameSet(counts,i.inp)&&core.skills.alchemy.level>=R13.tierSkill[i.t-1])??null;
}
function r10CauSelection(){
 const picks={},pickProof={},counts={};
 for(const s of cauSlots.filter(Boolean)){
  const x=cauStore(s.src)[s.k],origin=s.src==='s'?'storage':'inventory',key=origin+':'+s.k;
  if(!x||x.id!==s.id||!cauUsable(x)||origin==='storage'&&life().workshop<2)throw Error('재료가 바뀌었습니다.');
  (picks[x.id]??=[]).push(key);pickProof[key]=JSON.stringify(x);counts[x.id]=(counts[x.id]??0)+1;
 }
 for(const [id,n] of Object.entries(counts)){
  const usable=cauPool().filter(({x})=>x.id===id&&cauUsable(x)).reduce((v,{x})=>v+x.n,0);
  if(usable<n+workshopReservation(core,id))throw Error(ITEM_DATA[id].name+' · 의뢰 예약 재료 보호 중');
 }
 return {auto:false,picks,pickProof};
}
function r10CauKnownPlan(i){
 const opts=r10CauSelection(),p=craftPlan(i.id,1,core,opts);r09QualityCheck(i.id,p);return {opts,p};
}
function r10CauPreview(){
 try{
  r10CauSelection();
  const i=r10CauExact();
  if(i&&recipeAllowed(i)){const {p}=r10CauKnownPlan(i);return {cost:{f:p.fatigue,m:p.minutes},msg:i.name+' · 예상 Q'+p.rootOutputs[0].q+' · '+i.out+'개',blocked:false};}
  if(i){const q=Math.min(R13.cap(core.skills[R13.skillOf(i)].level),Math.round(cauSlots.filter(Boolean).reduce((n,s)=>n+cauStore(s.src)[s.k].q,0)/cauSlots.filter(Boolean).length)+[0,2,4,4][life().workshop-1]);const req=r09QuestQuality(i.id);if(req&&q<req)throw Error('메인 의뢰 요구 Q'+req+' 미달');return {cost:cauCost(),msg:'새 제조법 발견 가능 · 예상 Q'+q,blocked:false};}
  return {cost:cauCost(),msg:'실험 · 재료가 소모되며 다른 결과나 부산물이 나올 수 있습니다.',blocked:false};
 }catch(e){return {cost:cauCost(),msg:e.message,blocked:true};}
}
const r10CauCommitBase=cauCommit;
cauCommit=function(j,cost){
 r10CauSelection();
 if(j.kind==='exact'&&recipeAllowed(j.item)){
  const {opts}=r10CauKnownPlan(j.item),result=craftCommit(j.item.id,1,opts),o=result.rootOutputs[0];wsCheckpoint();
  return {kind:'exact',id:o.id,n:o.n,q:o.q,traits:o.traits,element:o.elementEffect,fresh:false};
 }
 if(j.item){const req=r09QuestQuality(j.item.id);if(req){const slots=cauSlots.filter(Boolean),q=Math.min(R13.cap(core.skills[R13.skillOf(j.item)].level),Math.round(slots.reduce((n,s)=>n+cauStore(s.src)[s.k].q,0)/slots.length)+(j.kind==='exact'?[0,2,4,4][life().workshop-1]:0));if(q<req)throw Error('메인 의뢰 요구 Q'+req+' 미달');}}
 return r10CauCommitBase(j,cost);
};
const r10WorkshopStyle=document.createElement('style');r10WorkshopStyle.textContent=`
#life-window:has(.r10-workshop) .life-shell{width:min(1500px,98vw)!important;height:96dvh!important;max-height:96dvh!important;padding:clamp(30px,6vh,46px) clamp(34px,4.6vw,64px) clamp(21px,3.8vh,32px)!important}
#life-content:has(.r10-workshop){overflow:hidden!important;display:flex!important;flex-direction:column!important;min-height:0!important}
#life-content:has(.r10-workshop)>.k-root{flex:1;min-height:0;height:auto!important;display:flex;flex-direction:column;gap:6px!important}
.r10-tabs{display:flex!important;flex-wrap:nowrap!important;gap:4px!important;padding:0 0 5px!important;flex:none;min-height:34px}
.r10-tabs button{min-width:0!important;min-height:34px!important;height:clamp(34px,6vh,44px)!important;padding:3px 12px!important;white-space:nowrap;font:700 clamp(12px,1.35vw,17px)/1.1 system-ui,sans-serif!important}
.r10-tabs button.sel{background:var(--r05-tab) center/100% 100% no-repeat,#82623d!important;color:#fff3cf!important}
.r10-tabs button .ki{width:22px;height:22px;flex:none}
.r10-tabs button{min-width:0!important;flex-shrink:1;box-sizing:border-box}
#life-window:has(.r10-workshop) #life-title,#life-window:has(.r11-root) #life-title{font-size:clamp(17px,2vw,25px)!important;line-height:1.15;min-width:0;overflow-wrap:anywhere}
#life-window:has(.r10-workshop) .life-shell>header,#life-window:has(.r11-root) .life-shell>header{padding-bottom:5px!important;margin-bottom:5px!important;min-height:32px!important}
.r10-heading{min-width:0;gap:4px;flex-wrap:wrap}
.r10-qty span,.r10-mini-row span,.r10-select-row span{min-width:0;overflow-wrap:anywhere}
.r10-tabs button:has(.ki){gap:3px!important}
@media(max-width:850px){.r10-tabs button .ki{width:16px;height:16px}.r10-tabs{gap:2px!important}}
.r10-workshop{display:grid;grid-template-columns:minmax(155px,29fr) minmax(0,40fr) minmax(175px,31fr);flex:1;min-height:0;gap:8px;color:#f0e3cc;font:500 clamp(12px,1.35vw,17px)/1.3 system-ui,sans-serif}
.r10-workshop *{box-sizing:border-box}
.r10-workshop button{touch-action:manipulation;font:600 clamp(12px,1.25vw,16px)/1.2 system-ui,sans-serif!important}
.r10-workshop .ki{width:40px;height:40px;object-fit:contain;flex:none;filter:drop-shadow(0 1px 2px #0007)}
.r10-recipes,.r10-tree,.r10-settings{min-width:0;min-height:0;display:flex;flex-direction:column;gap:6px;padding:8px 10px;background:#1d1622b8;border:1px solid #9a78554a;border-radius:5px}
.r10-heading{display:flex;align-items:center;justify-content:space-between;flex:none;color:#edd4a1;font-size:clamp(14px,1.5vw,19px);font-weight:700;border-bottom:1px solid #b99b6555;padding:2px 0 6px}
.r10-heading small{font-size:12px;color:#b8a486;font-weight:500}
.r10-heading button{min-height:28px!important;padding:3px 6px!important;font-size:11px!important}
.r10-filters{display:grid;grid-template-columns:1.1fr 1fr;gap:4px}
.r10-filters input,.r10-filters select,.r10-select-row select{width:100%;min-width:0;height:34px;font:500 13px system-ui,sans-serif;padding:3px 5px;color:#f4e0bd;background:#211923!important;border:1px solid #a1815555!important}
.r10-locked-toggle{min-height:29px!important;padding:3px!important;font-size:12px!important}
.r10-list,.r10-tree,.r10-settings-scroll{overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#a28255 #251b29;touch-action:pan-y}
.r10-list{min-height:0;flex:1;display:flex;flex-direction:column;gap:3px}
.r10-list button.r10-recipe{display:flex;align-items:center;text-align:left;gap:6px;flex:none;min-height:49px!important;padding:4px 6px!important;background:#3a2b37!important;border:1px solid #82674655!important;box-shadow:none!important}
.r10-list button.r10-recipe[hidden]{display:none!important}
.r10-list button.r10-recipe.selected{background:linear-gradient(90deg,#755839,#48343b)!important;border-color:#e6c07f!important}
.r10-recipe span,.r10-mat-main span{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.r10-recipe b,.r10-mat-main b{overflow-wrap:anywhere;line-height:1.15;color:#f5e5c9}
.r10-recipe small{font:500 11px/1.2 system-ui,sans-serif}
.r10-recipe em{font-size:12px;color:#d6bc91;font-style:normal}
.r10-recipe .ok,.r10-material.ok strong{color:#b4d5a0}
.r10-recipe .chain{color:#d9ba76}
.r10-recipe .no,.r10-material.no strong,.r10-error{color:#f0a38c}
.r10-recipe .locked{color:#a39ba6}
.r10-tree{gap:8px;overflow:auto}
.r10-product{display:flex;align-items:center;gap:10px;min-height:78px;flex:none}
.r10-product>.ki{width:clamp(58px,8vw,104px);height:clamp(58px,8vw,104px)}
.r10-product h2{font-size:clamp(17px,2.1vw,26px)!important;margin:0!important}
.r10-product small,.r10-product p{color:#ccbda9;font-size:clamp(11px,1.2vw,15px);margin:4px 0}
.r10-order{color:#f5d18c;border-bottom:1px solid #9f7f4c77;padding:5px 0;font-size:13px}
.r10-tree-title,.r10-branch-note,.r10-sub{color:#c8b391;font-size:clamp(11px,1.1vw,14px)}
.r10-roots{display:flex;flex-direction:column;gap:5px}
.r10-material{display:flex;align-items:stretch;gap:4px;min-width:0}
.r10-workshop .r10-mat-main{display:flex;align-items:center;flex:1;min-width:0;text-align:left;gap:6px;padding:4px 6px!important;min-height:49px!important;background:#352935!important;border:1px solid #a1815555!important;box-shadow:none!important}
.r10-mat-main small{font-size:10px;color:#bca993;line-height:1.2;overflow-wrap:anywhere}
.r10-mat-main strong{white-space:nowrap;font:700 14px system-ui,sans-serif}
.r10-mat-main em{font-style:normal;color:#e6c382;width:10px}
.r10-workshop .r10-go{width:28px;min-width:28px;padding:0!important;font-size:17px!important}
.r10-children{border-left:1px solid #c8a57580;margin:3px 0 5px 9px;padding:3px 0 0 8px;display:flex;flex-direction:column;gap:4px}
.r10-children .r10-mat-main .ki{width:32px;height:32px}
.r10-details{color:#d9c5a4;font-size:12px;border-top:1px solid #987b4e55;padding:5px 0}
.r10-details summary{cursor:pointer;color:#e6c98f;font-weight:600;padding:4px 0}
.r10-use,.r10-mini-row{display:flex;align-items:center;gap:6px;min-height:29px!important;width:100%;padding:3px!important;text-align:left}
.r10-mini-row span{flex:1}
.r10-mini-row .ki,.r10-use .ki{width:26px;height:26px}
.r10-settings-scroll{min-height:0;flex:1;display:flex;flex-direction:column;gap:8px}
.r10-mode,.r10-qty{display:flex;align-items:center;gap:4px;flex:none}
.r10-mode button{flex:1;min-width:0;padding:5px 4px!important;min-height:34px!important;white-space:normal}
.r10-qty span{flex:1}
.r10-qty button{min-width:32px;min-height:32px!important;padding:0!important}
.r10-qty b{width:25px;text-align:center;color:#f5d79e}
.r10-chain{min-height:34px!important;padding:4px!important;font-size:12px!important}
.r10-chain[aria-pressed=true]{color:#f6db9d!important;border-color:#bfa066!important}
.r10-quality{display:flex;justify-content:space-between;align-items:baseline;gap:4px}
.r10-quality strong{color:#f0ca87;font-size:clamp(21px,2.8vw,32px);font-weight:700}
.r10-quality-bar{height:7px;background:#150f19;border:1px solid #99754a77;border-radius:5px;overflow:hidden}
.r10-quality-bar i{height:100%;display:block;background:linear-gradient(90deg,#94734d,#e5c58d)}
.r10-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;padding:6px 0;border-block:1px solid #a1805555}
.r10-metrics span{display:flex;flex-direction:column;align-items:center;color:#bfaf9a;font-size:11px;gap:4px;text-align:center}
.r10-metrics b{color:#f3e3c2;font-size:clamp(13px,1.5vw,17px);white-space:nowrap}
.r10-error{font-weight:600;font-size:13px;line-height:1.4;padding:6px 0}
.r10-precision h3{margin:4px 0;color:#ebcd94;font-size:14px}
.r10-precision{display:flex;flex-direction:column;gap:6px}
.r10-select-row{display:flex;flex-direction:column;gap:3px;font-size:12px;color:#e9d5b3}
.r10-select-row span{display:flex;align-items:center;gap:5px}
.r10-select-row .ki{height:26px;width:26px}
.r10-actions{display:flex;gap:5px;margin-top:auto;flex:none}
.r10-actions button{flex:1;min-height:42px!important;padding:5px!important;white-space:normal}
.r10-actions button.primary{background:var(--r05-tab) center/100% 100% no-repeat,#86643e!important;color:#fff0ca!important;border-color:#d9b979!important}
.r10-cau-note{text-align:center;color:#eed3a6;font:600 clamp(12px,1.3vw,16px)/1.4 system-ui,sans-serif;margin:2px 0}
.r10-cau-note.no{color:#f0a38c}
#life-content:has(.r10-tabs):not(:has(.r10-workshop))>.life-row{padding:10px;border-bottom:1px solid #9c805455}
@media(max-height:620px){.r10-workshop{gap:5px}.r10-recipes,.r10-tree,.r10-settings{padding:5px 7px;gap:4px}.r10-list button.r10-recipe,.r10-workshop .r10-mat-main{min-height:40px!important}.r10-workshop .ki{width:32px;height:32px}.r10-product>.ki{width:64px;height:64px}.r10-product{min-height:64px}.r10-settings-scroll{gap:5px}.r10-metrics{padding:4px 0}.r10-actions button{min-height:36px!important}.r10-tabs button{padding:2px 8px!important}}
@media(max-width:850px){.r10-workshop{grid-template-columns:minmax(130px,29fr) minmax(0,40fr) minmax(150px,31fr)}.r10-workshop .r10-go{width:22px;min-width:22px}.r10-mat-main small{font-size:9px}.r10-heading{font-size:13px}.r10-tabs button{padding:2px 5px!important;font-size:11px!important}}
`;document.head.append(r10WorkshopStyle);
