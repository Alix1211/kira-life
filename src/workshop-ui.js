// R10 · unified workshop interface. Existing recipes, quality and transaction costs remain authoritative.
let r10Chain=true,r10ShowLocked=false,r10Expanded=new Set(),r10History=[],r10Picks={},r10LastRecipe='',r10Section='recipe';
const r10Esc=v=>htmlSafe(String(v??''));
const r10RecipeList=()=>Object.values(ITEM_DATA).filter(i=>i.inp);
function r10ResetChoices(){r10Picks={};r10Expanded.clear();wsCatalysts=[];wsTraits=[];}
function r10Sources(id){
 const areas=[];const label=k=>typeof trailLabel!=='undefined'&&trailLabel[k]?trailLabel[k]:({outer:'마을 외곽',shadePath:'그늘 숲길',shadeDepth:'깊은 숲',river:'은물내',lake:'달그림자 호수',farm:'농장',g01:'초급 광산',g02:'중급 광산',g03:'마정석 광산'}[k]??k);
 for(const [k,rows] of Object.entries(nodeSpec))if(rows.some(r=>r[0]===id))areas.push(label(k)+' 채집');
 for(const [k,rows] of Object.entries(fishSites))if(rows.some(r=>r[2].some(x=>x[0]===id)))areas.push(label(k)+' 낚시');
 for(const name of ['시그네','스텔리오스','에스벤','스벤','빌마'])if(stockFor(name).some(x=>x.id===id))areas.push(name+' 상점');
 if(['A19','A20','A21'].includes(id))areas.push('수렵');
 if(['A57','A58','A59','A60','A61','A62','A63','A64'].includes(id))areas.push(({A57:'큰 바위 채석',A58:'나무 벌목·쓰러진 나무 해체',A59:'숲의 들꽃 채집',A60:'숲버섯 채집',A61:'목재 폐품 회수',A62:'금속 폐품 회수',A63:'천 폐품 회수',A64:'도기 파편 회수'})[id]);
 for(const m of Object.values(BATTLE_DATA))if(String(m.drops??'').match(new RegExp('\\b'+id+'\\b')))areas.push(m.name+' 전리품');
 if(!areas.length&&ITEM_DATA[id]?.cat==='식재')areas.push('농업·생활 재료');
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
 try{craftPlan(i.id,1,core,{auto:false});return {label:'제작 가능',cls:'ok'}}catch(_){}
 try{craftPlan(i.id,1,core,{auto:true,chain:true});return {label:'연쇄 제작 가능',cls:'chain'}}catch(e){return {label:/피로|시간|공간/.test(e.message)?'작업 제한':'재료 부족',cls:'no'}}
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
 if(!ITEM_DATA[lifeTarget]?.inp)lifeTarget=known[0]?.id??all[0]?.id;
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
function r10Choose(id,back=false){if(!ITEM_DATA[id]?.inp)return;if(back&&lifeTarget!==id)r10History.push({id:lifeTarget,batch:wsBatch});else if(!back)r10History=[];lifeTarget=id;wsBatch=1;wsMode='auto';wsHigh=false;wsMerge=false;wsOrder=null;r10ResetChoices();r10LastRecipe=id;r10RecipeScreen();}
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
const r10FacilityBase=wsFacility;wsFacility=function(){r10Section='facility';r10FacilityBase();r10OtherTabs('facility');};
const r10RefineBase=wsRefinePanel;wsRefinePanel=function(){r10Section='refine';r10RefineBase();r10OtherTabs('refine');};
