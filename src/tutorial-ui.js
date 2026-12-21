// R07 opening tutorial. Guidance only: no grants, quest completion or economy changes.
const tut07Start={2:['시그네: 맑은 샘물은 은물내에서 길어 올리거나 내 가게에서 살 수 있어. 세계지도에서 은물내를 찾으면 돼.'],3:['라스무스: 도기용기는 점토와 마른 가지, 작은유리병은 유리모래와 마른 가지로 만들 수 있어. 점토와 모래는 은물내, 가지는 바람숲 외곽에 있지.'],5:['아네모네: 푸른 약초는 바람숲 외곽에서 자라요. 물가의 샘물로 추출액을 만들고 작은유리병에 담으면 되죠. 재료는 상점에서도 살 수 있어요.']};
const tut07End={};
const tut07Intro=['키라: 여기가 내가 살게 될 마을이구나. 아스게르 촌장님부터 만나자.','키라: 조이스틱으로 걷고, 가까운 사람이나 문을 눌러 보자.','키라: 이제 내 공방을 어떻게 꾸밀지 생각해 봐야겠어.'];
const tut07Mine=['키라: 반짝이는 광맥을 눌러 다가가자. 채광 버튼을 누르면 광석을 얻을 수 있어.','키라: 가방 공간과 피로를 확인하면서 채광해야겠다.'];
const tut07Dungeon=['키라: 가까이 있는 적은 오른쪽 공격 버튼으로 상대할 수 있어. 스킬창에서 사용할 검술을 하나 고를 수 있지.','키라: 적의 공격 표시가 나타나면 범위 밖으로 움직이자. 체력이 부족하면 회복약을 쓰거나 돌아가야겠어.','키라: 지금은 지정된 표본을 확인하고 프레야에게 돌아가는 게 목표야.'];
function tut07Seen(){const flags=life().flags;const v=flags.tutorialR01;if(!v||typeof v!=='object'||Array.isArray(v))flags.tutorialR01={};return flags.tutorialR01;}
const tut07ReadBase=lifeReadDialogue;
lifeReadDialogue=function(title,lines,after){
 if(vaultMode)return tut07ReadBase(title,lines,after);
 const m=life().main;
 let key='',extra=[];
 if(!life().started&&lines===MAIN_DATA[mid(m)]?.lines&&tut07Start[m]){key='start'+m;extra=tut07Start[m];}
 else if(lines===MAIN_DATA[mid(m-1)]?.end&&tut07End[m-1]){key='end'+(m-1);extra=tut07End[m-1];}
 if(key&&!tut07Seen()[key]){
  const ret=tut07ReadBase(title,[...lines,...extra],()=>{tut07Seen()[key]=true;after();});
  return ret;
 }
 return tut07ReadBase(title,lines,after);
};
const tut07Css=document.createElement('style');tut07Css.textContent=String.raw`
#kira-hud .r06-field-meta #life-task{position:static!important;transform:none!important;inset:auto!important;background:none!important;box-shadow:none!important;border:0!important;border-radius:0!important;padding:0!important;margin:2px 0 0!important;max-width:min(40vw,420px)!important;width:max-content!important;min-width:0!important;color:#fff0c4!important;text-align:left!important;font:650 clamp(11px,1.05vw,14px)/1.45 system-ui,sans-serif!important;text-shadow:0 1px 3px #151017,0 0 5px #151017!important;white-space:normal;overflow-wrap:anywhere;display:flex!important;flex-direction:column;gap:2px}
#kira-hud .r06-field-meta #life-task[hidden],.tut07-room-goal[hidden]{display:none!important}
#kira-hud .r06-field-meta #life-task>span,.tut07-room-goal>span{display:block;max-width:100%;white-space:normal;overflow-wrap:anywhere}
#kira-hud .r06-field-meta #life-task>span::before,.tut07-room-goal>span::before{content:'◆ ';color:#e8c482}
#kira-hud .r06-field-meta #life-task>span:not(:first-child),.tut07-room-goal>span:not(:first-child){font-weight:550;color:#fff0d0}
 .tut07-room-goal{display:block;max-width:min(46vw,480px);overflow-wrap:anywhere;font:600 13px/1.4 system-ui,sans-serif;color:#ffe2a4;margin-top:6px;text-shadow:0 1px 4px #111}
.tut07-inline{font:600 clamp(11px,1.15vw,15px)/1.45 system-ui,sans-serif!important;color:#f4d4a0!important;padding:4px 7px!important;flex:none;white-space:normal;margin:0!important;border:0!important;background:none!important}
.tut07-journal{display:flex;flex-direction:column;gap:7px;padding:8px 0;min-height:0;overflow:auto;color:#f0dfc5}
.tut07-journal summary{font-weight:700;color:#f2d49c;cursor:pointer;padding:7px 0;font-size:14px}
#life-content .tut07-journal p{font-size:clamp(12px,1.2vw,16px);line-height:1.5;margin:3px 0 8px;white-space:normal}
#life-window.r06-character-panel #life-content:has(.tut07-journal){overflow:auto!important}
#life-content:has(.tut07-inline)>.k-root{height:auto;min-height:0;flex:1}
#life-content:has(.tut07-inline){display:flex!important;flex-direction:column!important}
@media(max-height:600px){.tut07-inline{font-size:11px!important;padding:2px 4px!important}.tut07-room-goal{font-size:11px}}
`;document.head.append(tut07Css);
const tut07Meta=document.querySelector('.r06-field-meta');if(tut07Meta)tut07Meta.append(lifeTask);
const tut07RoomGoal=document.createElement('span');tut07RoomGoal.className='tut07-room-goal';tut07RoomGoal.hidden=true;vnRoom.querySelector('.vn-top>div').append(tut07RoomGoal);
function tut07Objective(){
 const l=life(),m=l.main;if(m>45)return '';
 if(m<=6)return earlyTask();
 if(m===7&&l.started)return story()?.goal??'';
 if(m===8&&l.started)return '길드 프레야 만나기';
 if(m===9)return l.quest.sample?'프레야에게 귀환 보고':story()?.goal??'';
 return r07Task()||story()?.title||'';
}
function tut07IntroAt(key,lines){
 if(tut07Seen()[key]||!ready||coreModal||coreBusy||transitionTimer||lifeAnimation||coreCombat())return false;
 tut07Seen()[key]=true;lifeReadDialogue('키라',lines,()=>lifeClose());return true;
}

// R12 guidance: facts, not mandatory routes. Current production needs use the same
// inventory/storage, reservation and charged-core rules as workshopPlan.
const tut12Looks={A01:'푸른 약초 포기',A02:'물가의 물 채취 지점',A03:'바닥의 마른 가지',A04:'섬유풀',A05:'물가의 점토 더미',A06:'바닥 잔돌 또는 작은 암석',A07:'박하 풀',A08:'수액 채취 나무',A18:'모래 더미'};
function tut12AreaName(id){return trailLabel[id]??portals.get(id)?.label??id;}
function tut12Source(id){
 const regions=Object.entries(nodeSpec).filter(([k,rows])=>rows.some(r=>r[0]===id)&&lifeFieldAllowed(k)).map(([k])=>tut12AreaName(k));
 const names=['시그네','아네모네','라스무스','비야르케','스텔리오스','에스벤','스벤','빌마','이안테','테오프라스토스','다프니'];
 const shops=names.filter(n=>stockFor(n).some(r=>r.id===id)).map(n=>n+' 상점');
 const hunt=['A19','A20','A21'].includes(id)?['바람숲 사냥터']:id==='A30'?['그늘숲 수렵지']:[];
 const fish=Object.entries(fishSites).filter(([k,rows])=>lifeFieldAllowed(k)&&rows.some(r=>r[2].some(x=>x[0]===id))).map(([k])=>tut12AreaName(k)+' 낚시');
 const farm=['A10','A11','A39'].includes(id)?['햇살 농지 재배']:[];
 const places=[...new Set([...regions,...hunt,...fish,...farm,...shops])];
 return (places.length?places.slice(0,3).join(' / '):ITEM_DATA[id]?.src??'')+(tut12Looks[id]?' · '+tut12Looks[id]:'');
}
function tut12NeedLines(){
 const l=life(),m=l.main;if(!l.started||mainCheck(m))return [];
 const ids=m===3?['P03','P05']:(m===2?['P01']:[5,6].includes(m)?['P09']:r07CraftGoals[m]??[]);
 if(!ids.length){if(m===7)return ['구리 광석 · '+tut12Source('A16')];return [];}
 const bag=[...core.inventory,...(l.workshop>=2?core.storage:[])].map(x=>({...x}));
 const needs=new Map();
 function req(id,n,parent,path=[]){
  const i=ITEM_DATA[id];if(!i||path.includes(id))return;
  const charged=i.cat==='코어'&&parent?.cat==='마도구';
  const rows=bag.filter(x=>x.id===id&&!x.protected&&(charged||!x.charge));
  const have=Math.min(n,Math.max(0,rows.reduce((s,x)=>s+x.n,0)-workshopReservation(core,id)));
  let left=have;for(const x of rows){const k=Math.min(left,x.n);x.n-=k;left-=k;}
  const missing=n-have;if(!missing)return;
  if(i.inp&&recipeAllowed(i)){for(const [mat,k] of Object.entries(i.inp))req(mat,k*Math.ceil(missing/i.out),i,[...path,id]);return;}
  const v=needs.get(id)??{have:0,n:0};v.have+=have;v.n+=n;needs.set(id,v);
 }
 const targets=m===3?[earlyRecipe()]:ids;
 for(const id of targets){if(m===17&&l.crafted[id])continue;if([20,22,26].includes(m)&&r07Own(id))continue;const i=ITEM_DATA[id];if(!i?.inp)continue;for(const [mat,n] of Object.entries(i.inp))req(mat,n,i);}
 const lines=[];
 if([5,6,44].includes(m)){const id=targets[0],q=m===44?55:40;const have=core.inventory.filter(x=>x.id===id&&x.q>=q&&!x.protected&&!x.charge).reduce((n,x)=>n+x.n,0);lines.push(ITEM_DATA[id].name+' '+Math.min(1,have)+'/1 · Q'+q);}
 if(m===3)lines.push('도기용기 또는 작은유리병 중 선택');
 for(const [id,v] of needs)lines.push(ITEM_DATA[id].name+' '+v.have+'/'+v.n+' · '+(ITEM_DATA[id].inp?'공방 제조법':tut12Source(id)));
 if(!needs.size)lines.push(targets.every(id=>r07Own(id))?'보유한 제작품 확인 · 장착 또는 납품':'필요 재료 준비 완료 · 공방에서 제작');
 return lines;
}
function tut12Location(goal){const l=life(),m=l.main;if(!goal)return '';if(!l.started&&mainNPC[m]){const room=npcScheduleRoom(mainNPC[m]);return room?tut12AreaName(room):'마을';}if(l.started&&mainCheck(m)&&mainNPC[m]){const room=npcScheduleRoom(mainNPC[m]);return room?tut12AreaName(room):'마을';}const target=m===8?(npcScheduleRoom(15)??'village'):m===7?'g01':r07MapGoals[m];return target?tut12AreaName(target):'';}

function tut07HudLines(goal){
 const l=life(),lines=[];if(goal){const loc=tut12Location(goal);lines.push(goal+(loc?' · '+loc:''));lines.push(...tut12NeedLines().slice(0,3));}
 for(const o of l.orders??[]){const i=ITEM_DATA[o.item];if(!i)continue;const have=Math.min(o.n,r13Have(o));lines.push(o.npc+' · '+i.name+' '+have+'/'+o.n+' · Q'+o.q+' · '+o.due+'일');}
 const ids=Object.keys(l.flags.personal?.active??{}).filter(id=>PERSONAL_DATA[id]);
 for(const id of ids.slice(0,2))lines.push(personalReady(id)?npcName(+id.slice(1,3))+'에게 보고':PERSONAL_DATA[id].title);
 if(ids.length>2)lines.push('주민 부탁 '+(ids.length-2)+'건 더 있음');
 return lines;
}
function tut07PaintTasks(el,lines){const sig=JSON.stringify(lines);if(el.dataset.tasks!==sig||el.textContent!==lines.join('')){el.replaceChildren(...lines.map(line=>{const span=document.createElement('span');span.textContent=line;return span;}));el.dataset.tasks=sig;}el.hidden=!lines.length;}
const tut12Nearby=document.createElement('div');tut12Nearby.style.cssText='position:fixed;z-index:80;pointer-events:none;transform:translate(-50%,-100%);font:650 12px system-ui;color:#fff7db;text-shadow:0 1px 3px #111,0 0 4px #111;white-space:nowrap';tut12Nearby.hidden=true;document.body.append(tut12Nearby);
function tut12NearbyName(){tut12Nearby.hidden=true;if(!activeField||activeRoom||coreModal||coreBusy||transitionTimer||coreCombat())return;const a=(activeField.lifeNodes??[]).filter(n=>n.mesh?.visible&&nodeAccess(n)&&(life().nodes[n.key]??0)<=core.day).map(n=>({n,d:Math.hypot(n.x-player.x,n.z-player.z)})).filter(x=>x.d<=5).sort((a,b)=>a.d-b.d)[0];if(!a)return;const n=a.n,p=new T.Vector3(n.x,areaHeight(n.x,n.z)+.9,n.z).project(camera);if(p.z<-1||p.z>1||Math.abs(p.x)>.94||Math.abs(p.y)>.94)return;tut12Nearby.textContent=ITEM_DATA[n.id]?.name??'';tut12Nearby.style.left=(p.x*.5+.5)*innerWidth+'px';tut12Nearby.style.top=(-p.y*.5+.5)*innerHeight+'px';tut12Nearby.hidden=false;}
const tut07TickBase=lifeTick;let tut07Clock=0;
lifeTick=function(dt){
 if(ready&&!vaultMode)lifeTask.dataset.hudManaged='yes';else delete lifeTask.dataset.hudManaged;
 tut07TickBase(dt);
 if(!ready||vaultMode)return;
 tut07Clock+=dt;if(tut07Clock<.18)return;tut07Clock=0;
 const l=life(),m=l.main,goal=tut07Objective();tut12NearbyName();
 if(!coreModal&&!coreBusy&&!transitionTimer){const lines=tut07HudLines(goal);tut07PaintTasks(lifeTask,lines);tut07PaintTasks(tut07RoomGoal,lines);}
 if(m===1&&!l.started&&areaID()==='village')tut07IntroAt('intro',tut07Intro);
 else if(/^g0/.test(areaID()))tut07IntroAt('mine',tut07Mine);
 else if(areaID()==='dungeon')tut07IntroAt('dungeon',tut07Dungeon);

};
function tut07Hint(text){
 if(!text||vaultMode||lifeWindow.hidden)return;
 let el=lifeContent.querySelector(':scope>.tut07-inline');if(!el){el=document.createElement('div');el.className='tut07-inline';lifeContent.prepend(el);}el.textContent=text;
}
// R12: existing journal shows full material needs; HUD remains compact.
const tut12Journal=renderJournal;renderJournal=function(){tut12Journal();if(lifeView!=='journal')return;const rows=tut12NeedLines();if(rows.length)lifeContent.insertAdjacentHTML('afterbegin','<div class="tut07-inline">'+rows.map(x=>'<p>'+htmlSafe(x)+'</p>').join('')+'</div>');};
// R11: the journal remains an objective and order list, not a repeated tutorial.
