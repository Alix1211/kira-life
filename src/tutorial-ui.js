// R07 opening tutorial. Guidance only: no grants, quest completion or economy changes.
const tut07Start={
 1:['아스게르: 공방 문을 눌러 들어가 보게. 미니맵의 금색 느낌표가 길을 알려 줄 걸세.','아스게르: 어디로 갈지 잊으면 의뢰서를 펼쳐 봐. 지금 할 일이 적혀 있네.'],
 2:['시그네: 먼저 정제수를 만들어 보렴. 맑은 샘물 두 개를 챙겨 줄 테니 공방으로 돌아가.','시그네: 제작에서 정제수를 고르고 자동 방식, 수량 1회로 제작 시작을 누르면 돼.'],
 3:['라스무스: 도기 용기나 작은 유리병 중 하나를 만들어 봐. 숲의 마른 가지와 물가의 점토나 유리모래가 필요하지.','라스무스: 재료가 모자라면 의뢰서를 봐. 필요한 만큼 채집하고 공방에서 만든 뒤 내게 와.'],
 4:['이안테: 약초 추출액과 작은 유리병을 챙겨 드리죠. 공방에서 기초 회복약을 제작해 가져오세요.','이안테: 약은 다 써 버리거나 팔지 마세요. 이번에는 직접 만든 약을 확인해야 합니다.'],
 5:['아네모네: 가방의 Q는 품질이에요. 회복약은 Q40 이상이면 충분하니 제작 전에 예상 품질을 확인하세요.','키라: 이미 그 품질의 약이 있다면 다시 만들 필요는 없겠네요.'],
 6:['이안테: Q40 이상인 기초 회복약 한 병을 납품하면 됩니다. 부족하다면 공방에서 만들어 오세요.'],
 7:['토르킬: 기본 곡괭이를 챙겨 주겠네. 입구 쪽 광산에서 구리 광석을 눌러 채광해 보게.'],
 8:['티라: 미니맵을 보고 길드의 프레야에게 가 봐. 용병은 필요할 때만 고용하면 돼.']
};
const tut07End={
 1:['키라: 제작도 하고 쉬고 잠도 잘 수 있는 곳이네. 휴식은 피로를 줄이고, 취침은 다음 날로 넘어가.','키라: 가방의 물건은 창고에 넣어 두고, 내 초상화를 눌러 저장할 수도 있어. 이제 잡화점 시그네에게 가 보자.'],
 2:['키라: 가방을 열어 정제수의 수량과 Q를 확인할 수 있어. 다음은 목공방 라스무스에게 가자.'],
 3:['키라: 이제 진료소 이안테 씨를 만나러 가자.'],
 4:['키라: 약초 상인 아네모네 씨에게 재료를 고르는 법을 물어봐야겠다.'],
 5:['키라: 이 약을 이안테 씨에게 가져가자.'],
 6:['키라: 직접 만든 물건으로 돈을 벌었어. 잡화점에서 필요한 재료를 사거나 가방을 확장할 수 있겠다.','키라: 중요한 물건은 가방에서 길게 눌러 잠가 두자. 판매하거나 제작에 쓰지 않도록 보호할 수 있어.'],
 7:['키라: 피로를 확인하고 무리하지 말자. 이제 펍의 티라에게 던전 이야기를 들어 보자.'],
 8:['프레야: 장비와 회복약을 먼저 확인하세요. 처음에는 이끼 낀 회랑의 표본만 확인하고 돌아오시면 됩니다.']
};
const tut07Intro=['키라: 여기가 내가 살게 될 마을이구나. 먼저 아스게르 촌장님께 인사해야겠다.','키라: 왼쪽 아래 조이스틱을 밀면 걸을 수 있어. 가까운 길이나 건물 문을 직접 눌러도 돼.','키라: 오른쪽 위 미니맵의 금색 느낌표가 찾아갈 곳이야. 사람을 누르거나 가까이서 대화 버튼을 누르면 이야기할 수 있어.'];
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
 if(m<=6){const task=earlyTask();const miss=l.started&&earlyMissing();if(miss&&!core.inventory.some(x=>x.id===miss.id&&x.protected)){const place={A01:'숲',A02:'물가',A03:'숲',A05:'물가',A18:'물가'}[miss.id];return (place?place+' · ':'')+task;}return task;}
 if(m===7&&l.started)return '초급 광산 · '+ITEM_DATA.A16.name+' 채광';
 if(m===8&&l.started)return '길드 프레야 만나기';
 if(m===9)return l.quest.sample?'프레야에게 귀환 보고':'이끼 낀 회랑 · 표본 확인';
 return r07Task()||story()?.title||'';
}
function tut07IntroAt(key,lines){
 if(tut07Seen()[key]||!ready||coreModal||coreBusy||transitionTimer||lifeAnimation||coreCombat())return false;
 tut07Seen()[key]=true;lifeReadDialogue('키라',lines,()=>lifeClose());return true;
}
function tut07HudLines(goal){
 const l=life(),lines=[];if(goal)lines.push(goal);
 for(const o of l.orders??[]){const i=ITEM_DATA[o.item];if(!i)continue;const have=Math.min(o.n,r13Have(o));lines.push(o.npc+' · '+i.name+' '+have+'/'+o.n+' · Q'+o.q+' · '+o.due+'일');}
 const ids=Object.keys(l.flags.personal?.active??{}).filter(id=>PERSONAL_DATA[id]);
 for(const id of ids.slice(0,2))lines.push(personalReady(id)?npcName(+id.slice(1,3))+'에게 보고':PERSONAL_DATA[id].title);
 if(ids.length>2)lines.push('주민 부탁 '+(ids.length-2)+'건 더 있음');
 return lines;
}
function tut07PaintTasks(el,lines){const sig=JSON.stringify(lines);if(el.dataset.tasks!==sig||el.textContent!==lines.join('')){el.replaceChildren(...lines.map(line=>{const span=document.createElement('span');span.textContent=line;return span;}));el.dataset.tasks=sig;}el.hidden=!lines.length;}
const tut07TickBase=lifeTick;let tut07Clock=0;
lifeTick=function(dt){
 if(ready&&!vaultMode)lifeTask.dataset.hudManaged='yes';else delete lifeTask.dataset.hudManaged;
 tut07TickBase(dt);
 if(!ready||vaultMode)return;
 tut07Clock+=dt;if(tut07Clock<.18)return;tut07Clock=0;
 const l=life(),m=l.main,goal=tut07Objective();
 if(!coreModal&&!coreBusy&&!transitionTimer){const lines=tut07HudLines(goal);tut07PaintTasks(lifeTask,lines);tut07PaintTasks(tut07RoomGoal,lines);}
 if(m===1&&!l.started&&areaID()==='village')tut07IntroAt('intro',tut07Intro);
 if(m===7&&l.started&&areaID()==='g01')tut07IntroAt('mine',tut07Mine);
 if(m===9&&l.started&&areaID()==='dungeon'&&!l.quest.sample)tut07IntroAt('dungeon',tut07Dungeon);
};
function tut07Hint(text){
 if(!text||vaultMode||lifeWindow.hidden)return;
 let el=lifeContent.querySelector(':scope>.tut07-inline');if(!el){el=document.createElement('div');el.className='tut07-inline';lifeContent.prepend(el);}el.textContent=text;
}
const tut07HTMLBase=lifeHTML;lifeHTML=function(s){tut07HTMLBase(s);if(lifeView==='craft'&&life().main<=6&&life().started&&String(s).includes('data-act="wsMake"')){
 const id=lifeTarget,i=ITEM_DATA[id];if(i){const mats=Object.entries(i.inp||{}).map(([k,n])=>ITEM_DATA[k].name+' '+n*wsBatch+'개').join(' · ');tut07Hint(i.name+' · '+mats+' → '+i.out*wsBatch+'개. 예상 Q를 확인하고 제작 시작.');}
 }else if(lifeView==='cauldron'&&life().main>=7&&!tut07Seen().cauldron){tut07Hint('제조법 선택 → 자동 채움 또는 재료 직접 선택 → 제작.');}
};
const tut07BagBase=renderBag;renderBag=function(mode='bag'){tut07BagBase(mode);if(lifeView!==mode||lifeWindow.hidden)return;if(mode==='bag'&&life().main<=6)tut07Hint('아이템을 누르면 상세 정보 · Q 품질 / T 등급 · 길게 누르면 잠금 또는 해제.');else if(mode==='equipment'&&life().main<=9)tut07Hint('가방의 장비를 알맞은 슬롯에 끌어 놓거나 장착을 누르세요.');};
const tut07JournalBase=renderJournal;renderJournal=function(){tut07JournalBase();if(lifeView!=='journal'||lifeWindow.hidden||vaultMode)return;
 const l=life(),m=l.main,guide=document.createElement('section');guide.className='tut07-journal';
 const topics=[['이동과 의뢰','왼쪽 조이스틱 또는 바닥을 눌러 이동. 금색 !는 다음 목표, ?는 보고 대상입니다. 문을 누르면 입장합니다.'],['가방과 잠금','아이템 선택으로 상세 확인. Q는 품질, T는 등급. 길게 눌러 잠금/해제. 숫자 탭으로 가방 페이지를 바꿉니다.']];
 if(m>=2)topics.push(['제작과 채집','공방의 제작에서 제조법을 고르고 재료, 예상 Q, 수량과 피로를 확인한 뒤 제작 시작. 재료는 필요한 장소에서 직접 채집합니다.']);
 if(m>=1)topics.push(['휴식과 저장','공방에서 휴식 또는 취침. 키라 초상화 → 저장에서 수동 저장 또는 기존 저장을 불러옵니다.']);
 if(m>=2)topics.push(['구입과 판매','상품을 가방으로 드래그하거나 두 번 탭하면 1개 구입. 가방에서 상점으로 드래그하거나 두 번 탭하면 판매 가능한 묶음을 판매합니다. 잠긴 물품은 일괄 판매에서 제외. 잡화점에서 가방을 24칸씩 확장할 수 있습니다.']);
 if(m>=5)topics.push(['품질과 납품','예상 Q와 주문 요구 품질을 비교하세요. 이미 조건에 맞는 물품이 있으면 다시 제작할 필요가 없습니다.']);
 if(m>=7)topics.push(['채광과 전투 준비','채광에는 곡괭이가 필요합니다. 장비·스킬창에서 준비하고 체력과 피로를 확인하세요.']);
 for(const [label,body] of topics){const d=document.createElement('details'),s=document.createElement('summary'),p=document.createElement('p');s.textContent=label;p.textContent=body;d.append(s,p);guide.append(d);}
 const root=lifeContent.querySelector('.k-root');if(root)root.append(guide);else lifeContent.append(guide);
};
