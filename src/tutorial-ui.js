// R07 opening tutorial. Guidance only: no grants, quest completion or economy changes.
const tut07Start={};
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

};
function tut07Hint(text){
 if(!text||vaultMode||lifeWindow.hidden)return;
 let el=lifeContent.querySelector(':scope>.tut07-inline');if(!el){el=document.createElement('div');el.className='tut07-inline';lifeContent.prepend(el);}el.textContent=text;
}
// R11: use the existing recipe, inventory and equipment UI without extra instruction strips.
// R11: the journal remains an objective and order list, not a repeated tutorial.
