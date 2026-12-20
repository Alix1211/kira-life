// UI R01: illustrated room presentation, existing NPC/quest logic.
const vnRoomFiles=/*DATA:interiors*/null;
const vnPackNames=["vn-portraits-1","vn-portraits-2","vn-portraits-3","vn-rooms-1","vn-rooms-2","vn-rooms-3"];
const vnArtPortraits=Object.create(null),vnArtRooms=Object.create(null);
// Kira's home/workshop is the main playable 3D interior, not an illustrated room.
const vnIllustratedRooms=new Set(['shop','forge','pub','wood','clinic','study','library','restaurant','guild']);
async function vnLoadArt(){
 const results=await Promise.allSettled(vnPackNames.map(async name=>{
  const embedded=document.getElementById(name);
  const obj=embedded?JSON.parse(embedded.textContent):await fetch('data/'+name+'.json').then(r=>{if(!r.ok)throw Error(name);return r.json();});
  Object.assign(name.startsWith('vn-portraits-')?vnArtPortraits:vnArtRooms,obj);
 }));
 if(results.some(r=>r.status==='rejected'))console.warn('UI art: some files unavailable',results.filter(r=>r.status==='rejected'));
}
const vnOldFace=cgFace;
cgFace=function(name,speaker,text){
 const row=cgPortraits[String(name).trim()],src=row&&vnArtPortraits[row.normal];
 if(!src)return vnOldFace(name,speaker,text);
 return '<figure class="cg-face'+(name===speaker?'':' cg-listening')+'"><img src="'+src+'" alt="'+htmlSafe(name)+'" decoding="async"></figure>';
};
const vnStyle=document.createElement('style');
vnStyle.textContent=`
#vn-room{position:fixed;inset:0;z-index:8;isolation:isolate;overflow:hidden;background:#221c22;color:#fff2d8}
#vn-room[hidden]{display:none!important}
#vn-room-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}
#vn-room:before{content:'';position:absolute;inset:0;background:linear-gradient(180deg,#160f1b80,transparent 26%,transparent 68%,#160f1bb5);z-index:-1}
.vn-top{position:absolute;inset:14px 18px auto;display:flex;justify-content:space-between;align-items:center;gap:10px}
.vn-title{font:600 clamp(17px,2.3vw,28px) system-ui;color:#fff0d0;text-shadow:0 2px 6px #000}
.vn-meta{display:block;font:500 12px system-ui;color:#fff2d8;text-shadow:0 2px 4px #000;margin-top:3px}.vn-top nav,.vn-actions{display:flex;gap:8px;flex-wrap:wrap}
.vn-actions{position:absolute;bottom:16px;left:18px;right:18px;justify-content:center;max-height:40vh;overflow:auto}
#vn-room button,#life-window:has(.cg-with-face) button{background:linear-gradient(#4b3b38,#251e29)!important;border:1px solid #d6b279!important;border-radius:6px!important;color:#fff2d5!important;font:600 clamp(13px,1.6vw,18px) system-ui!important;min-height:42px!important;padding:9px 18px!important;box-shadow:0 2px 6px #0005!important}
#vn-room button:disabled{opacity:.5}
body[data-vn-room] #world{visibility:hidden}
body[data-vn-room] :is(#stick,#fieldKey,#fieldHint,#nav-marker,#mapZoomKey,#nav-box,#district,#kira-actions,#room-action,#life-action,#combat-ui,#life-task,#r13-cam,#r13-sprint){display:none!important}
body:has(#life-window:not([hidden]) .cg-with-face) #vn-room :is(.vn-top,.vn-actions){visibility:hidden}
#life-window:has(.cg-with-face):not([hidden]){background:transparent!important;backdrop-filter:none!important;padding:0!important}
#life-window:has(.cg-with-face) .life-shell{position:relative;width:100vw!important;height:100dvh!important;max-width:none!important;max-height:none!important;background:none!important;border:0!important;box-shadow:none!important;border-radius:0!important;padding:0!important;overflow:hidden!important}
#life-window:has(.cg-with-face) header{position:absolute!important;top:10px;right:14px;width:auto;min-height:0!important;padding:0!important;border:0!important;background:none!important;z-index:4}
#life-window:has(.cg-with-face) #life-title{display:none!important}
#life-window:has(.cg-with-face) #life-content{position:relative;display:flex!important;flex-direction:column!important;height:100%!important;min-height:0!important;overflow:hidden!important;padding:0!important;background:none!important}
#life-window .cg-with-face{position:relative;flex:1;min-height:0;margin:0!important}
#life-window .cg-stage{position:absolute;inset:4px 2% clamp(58px,14vh,100px);height:auto!important;min-height:0;display:flex;align-items:flex-end;justify-content:space-between;gap:12%;padding:0 2%!important;overflow:visible!important}
#life-window .cg-face{width:44%;max-width:44%;height:100%;margin:0!important;background:none!important;border:0!important;border-radius:0!important;overflow:visible!important;filter:drop-shadow(0 5px 12px #0005)}
#life-window .cg-face img{display:block;height:100%;width:100%;max-width:100%;object-fit:contain;object-position:center bottom;background:none!important}
#life-window .cg-listening{filter:brightness(.75) drop-shadow(0 5px 12px #0005)}
#life-window .cg-speech{position:absolute;bottom:7px;left:3%;right:3%;min-height:clamp(90px,17vh,132px)!important;max-height:46dvh;box-sizing:border-box;display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto minmax(0,1fr);column-gap:clamp(10px,1.8vw,24px);row-gap:3px;align-items:start;z-index:2;padding:clamp(10px,2vw,20px) clamp(16px,3vw,36px)!important;background:linear-gradient(105deg,#2d222bf0,#1c1b28f2)!important;border:1px solid #d6b279!important;border-radius:8px!important;color:#fff2d9!important;box-shadow:0 6px 24px #0007!important}
#life-window .cg-speech strong{display:block;color:#f1cc8b!important;font:700 clamp(15px,1.8vw,23px) system-ui!important;margin-bottom:0;grid-column:1;grid-row:1}
#life-window .cg-speech p{margin:0!important;color:#fff5e2!important;font-size:clamp(15px,1.8vw,22px)!important;line-height:1.5!important;grid-column:1;grid-row:2;min-width:0;min-height:0;overflow:auto;overflow-wrap:anywhere;overscroll-behavior:contain}
#life-window .cg-next{grid-column:2;grid-row:1/span 2;align-self:end;justify-self:end;display:flex;justify-content:flex-end}
#life-window .cg-speech:has(.cg-next) .cg-next button{box-sizing:border-box;min-width:78px;min-height:36px!important;padding:6px 14px!important;font:600 clamp(12px,1.25vw,16px)/1.2 system-ui,sans-serif!important;white-space:nowrap;margin:0!important}
#life-window:has(.cg-with-face) #life-close{box-sizing:border-box;width:48px!important;height:34px!important;min-height:34px!important;max-width:48px!important;padding:0!important;font:600 12px/1 system-ui,sans-serif!important;display:grid!important;place-items:center;white-space:nowrap}
#life-window:has(.cg-with-face) .life-dialog-footer{position:relative;flex:none;display:flex;justify-content:flex-end;gap:8px;margin:0!important;padding:0 3% 8px!important;background:none!important}
#kira-hud{background:#211d29d9!important;border:1px solid #c7a66f99!important;box-shadow:0 3px 12px #0003!important;border-radius:8px!important}
#kira-hud .kira-name b,#kira-fatigue{color:#f3d9a5!important}
#kira-hud progress::-webkit-progress-bar{background:#1b1620!important}
#kira-hp::-webkit-progress-value{background:linear-gradient(90deg,#9e424f,#e17d78)!important}
#kira-mp::-webkit-progress-value{background:linear-gradient(90deg,#5774ae,#8eacf0)!important}
#kira-st::-webkit-progress-value{background:linear-gradient(90deg,#a9843d,#e6c77c)!important}
#nav-box{border-color:#d6b279!important;background:#211d29!important}
#life-window:not(:has(.cg-with-face)) .life-shell,#kira-panel .kira-window{background:#251f29f5!important;border-color:#d6b27988!important;color:#fff3d9!important}
@media(max-height:500px){.vn-top{inset:6px 10px auto}.vn-actions{bottom:8px;left:8px;right:8px;gap:5px}#vn-room button,#life-window:has(.cg-with-face) button{min-height:38px!important;padding:6px 12px!important}#life-window .cg-stage{inset:4px 1% 52px}#life-window .cg-speech{min-height:80px!important;padding:8px 15px!important}#life-window .cg-speech:has(.cg-next) .cg-next button{min-width:64px;min-height:32px!important;padding:5px 10px!important;font-size:12px!important}}
`;
document.head.append(vnStyle);
const vnRoom=document.createElement('section');vnRoom.id='vn-room';vnRoom.hidden=true;
vnRoom.innerHTML='<img id="vn-room-bg" alt="" draggable="false"><div class="vn-top"><div><span class="vn-title"></span><small class="vn-meta"></small></div><nav><button data-vn="bag">가방</button><button data-vn="journal">의뢰</button><button data-vn="exit">나가기</button></nav></div><div class="vn-actions"></div>';
document.body.append(vnRoom);
const vnBg=vnRoom.querySelector('img'),vnTitle=vnRoom.querySelector('.vn-title'),vnActions=vnRoom.querySelector('.vn-actions');
let vnId='',vnSig='',vnFailed=new Set();
function vnSrc(id){if(vnArtRooms[id])return vnArtRooms[id];const e=document.getElementById('vn-bg-'+id);return e?.textContent.trim()?'data:image/png;base64,'+e.textContent.trim():vnRoomFiles[id];}
vnBg.addEventListener('error',()=>{if(vnId){vnFailed.add(vnId);vnId='';vnSig='';vnRoom.hidden=true;delete document.body.dataset.vnRoom;}});
function vnPresent(room){return npc.filter(n=>npcScheduleRoom(n.id)===room.id&&(n.id===room.staff||r08Guests.some(g=>g.n===n.id))).map(n=>n.id);}
function vnSync(){const room=activeRoom,id=room?.id??'';if(!ready||!vnIllustratedRooms.has(id)||!vnSrc(id)||vnFailed.has(id)){if(vnId||!vnRoom.hidden||document.body.dataset.vnRoom){vnId='';vnSig='';vnRoom.hidden=true;delete document.body.dataset.vnRoom;}return;}
 if(vnId!==id){vnId=id;vnSig='';vnBg.src=vnSrc(id);vnTitle.textContent=room.label;vnRoom.hidden=false;document.body.dataset.vnRoom=id;coreStop();}
 vnRoom.querySelector('.vn-meta').textContent=core.day+'일차 · '+String(Math.floor(core.minute/60)%24).padStart(2,'0')+':'+String(Math.floor(core.minute%60)).padStart(2,'0')+' · '+core.gold.toLocaleString('ko-KR')+' G';
 const busy=!!(coreBusy||coreModal||transitionTimer||lifeAnimation),people=vnPresent(room),inspects=Object.entries(personalState().active).map(([k,v])=>k+':'+!!v.areas?.[id]).join(','),sig=[id,busy,core.rest,people.join(','),inspects].join('|');
 if(sig!==vnSig){vnSig=sig;vnActions.replaceChildren();const add=(label,act,disabled=busy)=>{const b=document.createElement('button');b.textContent=label;b.dataset.vn=act;b.disabled=disabled;vnActions.append(b);};for(const n of people)add(npcName(n),'talk:'+n);if(personalInspectPoint())add('조사','inspect');if(!vnActions.children.length)vnActions.textContent='지금은 아무도 없습니다.';for(const b of vnRoom.querySelectorAll('nav button'))b.disabled=busy;}
}
function vnApproach(x,z,range){const room=activeRoom;if(!room)return false;const p=[...room.navigation.values()].filter(v=>Math.hypot(v.x-x,v.z-z)<range&&!blocked(v.x,v.z,.26,room)).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];if(!p)return false;coreStop();player.x=p.x;player.z=p.z;return true;}
vnRoom.addEventListener('click',e=>{const b=e.target.closest('button[data-vn]');if(!b||b.disabled||vnRoom.hidden||!vnIllustratedRooms.has(activeRoom?.id)||coreModal||coreBusy||transitionTimer||lifeAnimation)return;const a=b.dataset.vn;if(a==='exit'){changeRoom(null);vnSync();return;}if(a==='bag')return renderBag(a);if(a==='journal')return renderJournal();if(a==='inspect'){const p=personalInspectPoint();if(p&&vnApproach(p.x,p.z,.8))return lifeInteract({type:'personalInspect',point:p});return;}if(a.startsWith('talk:')){const n=Number(a.split(':')[1]);if(vnPresent(activeRoom).includes(n))return npcInteract(n);}});
document.addEventListener('keydown',e=>{if(document.body.dataset.vnRoom&&!coreModal&&/^(Arrow|[wasdWASD]$)/.test(e.key)){e.preventDefault();e.stopImmediatePropagation();}},true);
const vnDraw=draw;draw=function(){vnSync();vnDraw();vnSync();};

const vnMain=main;main=async function(){await vnLoadArt();return vnMain();};
