// R10 research: optional discoveries using existing recipes; never replace quest recipes or their costs.
const r12ResearchDefs={
 P10:{npc:'이안테',hint:'회복약을 만들 줄 안다면 박하의 향을 살려 보세요. 정제된 물과 작은 병이 필요해요.'},
 P17:{npc:'스텔리오스',hint:'열매를 두 몫 넣고 곡물과 함께 졸여 보세요. 도기 용기에 담으면 오래 두고 먹을 수 있지.'},
 P18:{npc:'스텔리오스',hint:'작은 민물고기에 소금을 뿌리고 마른 가지로 불을 피워 보세요.'},
 P38:{npc:'이안테',hint:'중급 약초액에 벌꿀을 더하면 쓰지 않은 회복약을 만들 수 있어요. 작은 유리병도 준비하세요.'},
 P39:{npc:'이안테',hint:'박하 두 몫과 버섯 갓을 작은 병에 조합하면 독을 다스리는 약을 연구할 수 있어요.'},
 P45:{npc:'티라',hint:'밀 두 몫과 벌꿀, 도기 용기를 함께 쓰면 특별한 양조액을 만들 수 있을 거예요.'},
 P70:{npc:'테오프라스토스',hint:'불꽃 투척병을 만든 경험을 응용해 서리 비늘과 마나 전도제를 작은 유리병에 담아 보게.'},
 P99:{npc:'스텔리오스',hint:'향신 생선 정식의 응용이야. 깊은 곳에서 잡힌 수정어와 붉은 향신열매, 밀을 준비해.'},
 P121:{npc:'에스벤',hint:'향기 미끼 두 몫에 바람깃을 더해 봐. 희귀한 입질을 유도할 수 있을지도 몰라.'}
};
const r12ResearchBaseAllowed=recipeAllowed;
const r12ResearchKnown=(i,s=core)=>!!(life(s).learned[i.id]||life(s).crafted[i.id]||life(s).orders.some(o=>o.item===i.id));
function r12ResearchHidden(i,s=core){return !!r12ResearchDefs[i?.id]&&!r12ResearchKnown(i,s);}
recipeAllowed=function(i,s=core){if(r12ResearchHidden(i,s))return false;return r12ResearchBaseAllowed(i,s);};
function r12ResearchState(s=core){const l=life(s);return l.flags.researchR10??(l.flags.researchR10={version:1,serial:0,hints:{},discoveries:{},attempts:{}});}
function r12ResearchKey(counts){return Object.keys(counts).sort().map(id=>id+'x'+counts[id]).join('|');}
function r12ResearchCounts(){const c={};for(const s of cauSlots.filter(Boolean))c[s.id]=(c[s.id]??0)+1;return c;}
function r12ResearchMatch(counts){return Object.values(ITEM_DATA).filter(i=>cauIsAlc(i)&&cauSameSet(counts,i.inp));}
function r12ResearchExact(counts,s=core){
 const matches=r12ResearchMatch(counts),selected=ITEM_DATA[cauRecipe];
 if(selected&&matches.includes(selected)&&recipeAllowed(selected,s))return selected;
 return matches.find(i=>recipeAllowed(i,s))??matches.find(i=>r12ResearchHidden(i,s)&&r12ResearchBaseAllowed(i,s))??null;
}
r10CauExact=function(){return r12ResearchExact(r12ResearchCounts());};
const r12ResearchPreviewBase=r10CauPreview;
r10CauPreview=function(){
 const c=r12ResearchCounts(),exact=r12ResearchExact(c),matches=r12ResearchMatch(c);
 if(!exact&&matches.length){return {cost:cauCost(),msg:'아직 이 조합을 연구할 숙련이나 선행 제조법이 부족합니다.',blocked:true};}
 return r12ResearchPreviewBase();
};
cauJudge=function(){
 const counts=r12ResearchCounts(),i=r12ResearchExact(counts);
 if(i)return {kind:'exact',item:i,fresh:r12ResearchHidden(i)};
 if(r12ResearchMatch(counts).length)throw Error('연구 조건을 먼저 충족하세요.');
 const T=cauTier(),n=Object.values(counts).reduce((a,b)=>a+b,0);
 if(T<=1||n<2)return {kind:'fail',T};
 // Unexpected results cannot grant unknown recipes, bypass tier gates, or exceed the input base value.
 const value=Object.entries(counts).reduce((sum,[id,q])=>sum+ITEM_DATA[id].v*q,0);
 const pool=Object.values(ITEM_DATA).filter(i=>cauIsAlc(i)&&i.t===T-1&&!slotOf(i)&&recipeAllowed(i)&&i.v*i.out<=value);
 if(!pool.length)return {kind:'fail',T};
 return {kind:'surprise',item:cauPick(pool,i=>i.cat==='중간재'?2:1),T};
};
const r12ResearchCommitBase=cauCommit;
cauCommit=function(j,cost){
 const counts=r12ResearchCounts(),key=r12ResearchKey(counts),known=j.item&&recipeAllowed(j.item),fresh=j.kind==='exact'&&!known;
 if(fresh&&(!r12ResearchHidden(j.item)||!r12ResearchBaseAllowed(j.item)))throw Error('아직 연구 조건을 충족하지 못했습니다.');
 const result=r12ResearchCommitBase(j,cost),book=r12ResearchState();
 if(fresh){life().learned[j.item.id]=true;book.discoveries[j.item.id]={day:core.day,quality:result.q};result.fresh=true;}
 const old=book.attempts[key]??{counts,n:0,exact:0,surprise:0,fail:0};
 book.attempts[key]={...old,n:old.n+1,[result.kind]:(old[result.kind]??0)+1,day:core.day,serial:++book.serial,last:{id:result.id,n:result.n,q:result.q,kind:result.kind,fresh:!!result.fresh}};
 const keys=Object.keys(book.attempts);if(keys.length>160){keys.sort((a,b)=>book.attempts[a].serial-book.attempts[b].serial);for(const k of keys.slice(0,keys.length-160))delete book.attempts[k];}
 r07Record('experiment',{id:result.id,q:result.q,result:result.kind,fresh:!!result.fresh,materials:counts});
 wsCheckpoint();return result;
};
const r12ResearchNPCBase=npcAfter;
npcAfter=function(n){
 const name=npcName(n),book=r12ResearchState(),id=Object.keys(r12ResearchDefs).find(id=>{const i=ITEM_DATA[id];return r12ResearchDefs[id].npc===name&&r12ResearchHidden(i)&&r12ResearchBaseAllowed(i)&&!book.hints[id];});
 if(!id)return r12ResearchNPCBase(n);
 const d=r12ResearchDefs[id];
 lifeReadDialogue(name,[name+': '+d.hint,'키라: 실험 노트에 적어 둘게요.'],()=>{r12ResearchState().hints[id]={day:core.day,npc:name};wsCheckpoint();r12ResearchNPCBase(n);});
};
let r12BookOpen=false,r12BookTab='hints';
const r12ResearchTabsBase=r10Tabs;
r10Tabs=function(on){const s=r12ResearchTabsBase(on==='research'?'experiment':on);return ['experiment','research'].includes(on)?s.replace('</nav>',k14Tab('r12Notebook','실험 노트',on==='research','craft')+'</nav>'):s;};
function spellBookRows(){
 return [...spellBooks].reverse().map(book=>{
  if(!spellFound(book))return '<div class="r12-note-row"><div><b>봉인된 마법서</b><small>'+BATTLE_DATA[book.boss].name+'</small></div></div>';
  return book.ids.map((id,page)=>{
  const d=battleMagic.find(x=>x.id===id),plan=spellStudyPlan(book,page);
  const title=book.title+' '+(page+1)+'장 · '+d.name;
  return '<div class="r12-note-row">'+kit(book.items[0])+'<div><b>'+title+'</b><small>연구 후 '+r05UiElName[d.el]+' '+(d.lv-1)+'단계 · 마법 '+(page?35:15)+'</small><small>'+plan.status+'</small></div>'+(plan.bag?lifeBtn('연구','spellStudy:'+id):'')+'</div>';
 }).join('')}).join('');
}
function r12BookRender(){
 const book=r12ResearchState(),defs=Object.entries(r12ResearchDefs),discovered=defs.filter(([id])=>r12ResearchKnown(ITEM_DATA[id])).length;
 const hints=defs.map(([id,d])=>{const i=ITEM_DATA[id],known=r12ResearchKnown(i),hint=book.hints[id],ready=r12ResearchBaseAllowed(i),seen=book.discoveries[id];return '<div class="r12-note-row">'+(known?kit(id):'<span class="r12-unknown">?</span>')+'<div><b>'+htmlSafe(known?i.name:'미발견 제조법')+' · T'+i.t+'</b><small>'+htmlSafe(known?(seen?seen.day+'일 · 최초 발견 Q'+seen.quality:'제조법 등록됨'):hint?d.npc+' · '+d.hint:ready?d.npc+'에게 이야기를 들어 보세요.':'연금술 숙련 '+R13.tierSkill[i.t-1]+(/^P\d+$/.test(i.teacher)?' · 선행 제조법 경험 필요':''))+'</small></div>'+(known?lifeBtn('제작','r12NoteRecipe:'+id):'')+'</div>';}).join('');
 const rows=Object.values(book.attempts).sort((a,b)=>b.serial-a.serial).map(a=>'<div class="r12-note-row"><div class="r12-note-materials">'+Object.entries(a.counts).map(([id,n])=>'<span>'+kit(id)+'<em>'+n+'</em></span>').join('')+'</div><div><b>'+htmlSafe(ITEM_DATA[a.last.id].name)+' ×'+a.last.n+' · Q'+a.last.q+'</b><small>'+a.day+'일 · '+a.n+'회 실험 · 성공 '+a.exact+' / 뜻밖의 결과 '+a.surprise+' / 실패 '+a.fail+'</small></div></div>').join('');
 k14Wrap(r10Tabs('research')+'<section class="r12-notebook"><header><div><h2>키라의 실험 노트</h2><small>발견 제조법 '+discovered+' / '+defs.length+'</small></div>'+lifeBtn('가마솥으로','r12NoteClose')+'</header><div class="r12-note-tabs">'+lifeBtn('제조법·힌트','r12NoteTab:hints',false,r12BookTab==='hints'?'class="selected"':'')+lifeBtn('실험 기록','r12NoteTab:attempts',false,r12BookTab==='attempts'?'class="selected"':'')+lifeBtn('마법서','r12NoteTab:spells',false,r12BookTab==='spells'?'class="selected"':'')+'</div><div class="r12-note-list">'+(r12BookTab==='spells'?spellBookRows():r12BookTab==='hints'?hints:rows||'<p>아직 기록된 실험이 없습니다.</p>')+'</div></section>');
 lifeContent.querySelector('.k-root')?.classList.add('r11-root');
}
const r12ResearchRenderBase=cauRender;
cauRender=function(open){
 if(open)r12BookOpen=false;
 if(!open&&r12BookOpen&&lifeView==='cauldron'&&cauPhase==='idle')return r12BookRender();
 r12ResearchRenderBase(open);
 if(lifeView!=='cauldron'||cauPhase!=='idle'||!r11Pane)return;
 const counts=r12ResearchCounts();if(!Object.keys(counts).length)return;
 const prev=life().flags.researchR10?.attempts?.[r12ResearchKey(counts)];
 const panel=lifeContent.querySelector('.r11-preview');if(!panel)return;
 if(!cauRecipe&&!r12ResearchExact(counts)&&Object.values(counts).reduce((n,v)=>n+v,0)>=2){const near=Object.keys(r12ResearchDefs).map(id=>ITEM_DATA[id]).some(i=>r12ResearchHidden(i)&&r12ResearchBaseAllowed(i)&&Object.entries(counts).every(([id,n])=>(i.inp[id]??0)>=n));if(near){const n=document.createElement('small');n.className='r12-repeat';n.textContent='재료가 서로 반응합니다.';panel.append(n);}}
 if(prev){const n=document.createElement('small');n.className='r12-repeat';n.textContent='이전 실험 '+prev.n+'회 · 마지막 '+(prev.last.kind==='fail'?'실패':prev.last.kind==='surprise'?'뜻밖의 결과':'성공');panel.append(n);}
};
const r12ResearchActBase=lifeAction;
lifeAction=function(a,k){
 if(lifeView==='cauldron'&&cauPhase==='idle'){
  if(a==='spellStudy'){
   if(!wsAtBench()||!r12BookOpen||r12BookTab!=='spells'||cauSlots.some(Boolean))return coreToast('가마솥 재료를 먼저 꺼내 주세요');
   const book=spellBooks.find(b=>b.ids.includes(k));if(!book)return;
   const plan=spellStudyPlan(book,book.ids.indexOf(k));if(!plan.bag)return;
   core.inventory=plan.bag;
   (life().flags.spellStudies??={})[k]=true;
   r13SyncSpells();r12BookRender();coreRender(true);coreAutoSave();
   coreToast(battleMagic.find(d=>d.id===k).name+' 연구 완료');return;
  }
  if(a==='r12Notebook'){r12BookOpen=true;r12BookRender();return;}
  if(a==='r12NoteClose'){r12BookOpen=false;cauRender();return;}
  if(a==='r12NoteTab'){r12BookTab=['attempts','spells'].includes(k)?k:'hints';r12BookRender();return;}
  if(a==='r12NoteRecipe'&&ITEM_DATA[k]&&recipeAllowed(ITEM_DATA[k])){r12BookOpen=false;r10Choose(k);return;}
 }
 if(!['spellStudy','r12Notebook','r12NoteClose','r12NoteTab','r12NoteRecipe'].includes(a)){if(a==='r10Recipe'||a==='r10Experiment'||a==='wsFacility'||a==='wsRefinePanel')r12BookOpen=false;return r12ResearchActBase(a,k);}
};
const r12NoteCSS=document.createElement('style');r12NoteCSS.textContent=`
.r12-notebook{flex:1;min-height:0;display:flex;flex-direction:column;gap:8px;padding:12px 18px;border:1px solid #b698665e;background:#261c2be8;color:#f2dfbe;border-radius:6px}
.r12-notebook header{display:flex;justify-content:space-between;align-items:center;gap:12px;border-bottom:1px solid #b6986666;padding-bottom:8px}
.r12-notebook h2{margin:0!important;font-size:clamp(18px,2vw,26px)!important;color:#f1d59d}
.r12-notebook header small{color:#cbb391;font-size:13px}
.r12-note-tabs{display:flex;gap:6px;flex:none}
.r12-note-tabs button{flex:1;min-height:34px!important}
.r12-note-list{min-height:0;flex:1;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;display:flex;flex-direction:column;gap:5px}
.r12-note-row{display:flex;align-items:center;gap:10px;padding:7px 9px;border-bottom:1px solid #ac895947;min-height:54px;flex:none}
.r12-note-row>.ki,.r12-unknown{width:45px;height:45px;object-fit:contain;flex:none}
.r12-unknown{display:grid;place-items:center;font-size:25px;color:#d7b77b;border:1px solid #9e80586e;border-radius:5px;background:#1a1420}
.r12-note-row>div:not(.r12-note-materials){flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.r12-note-row b{font-size:clamp(13px,1.4vw,17px);color:#efcf98}
.r12-note-row small{font-size:clamp(11px,1.1vw,14px);line-height:1.45;color:#d9c9b4}
.r12-note-materials{width:35%;display:flex;gap:4px;flex-wrap:wrap}
.r12-note-materials span{position:relative;display:inline-flex;align-items:center}
.r12-note-materials .ki{width:33px;height:33px}
.r12-note-materials em{font:600 10px system-ui,sans-serif;color:#f8e7ca}
.r12-repeat{color:#d7b67b!important;font-size:11px;max-width:110px;flex:none}
`;document.head.append(r12NoteCSS);
