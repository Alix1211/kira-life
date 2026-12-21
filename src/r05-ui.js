// R05: graphical presentation only. No progression, inventory, combat, save or packed-asset rules change.
const r05UiPanels=/*DATA:uiR05Panels*/null;
const r05UiHudArt=/*DATA:uiR05Hud*/null;
const r05UiArt={...r05UiPanels,...r05UiHudArt};
for(const [k,v] of Object.entries(r05UiArt))document.documentElement.style.setProperty('--r05-'+k,'url("'+v+'")');
const r05UiCSS=document.createElement('style');r05UiCSS.textContent=String.raw`
#kira-panel:has(#kira-status-pane:not([hidden])) .kira-window,#life-window:has(.r05-skill-root) .life-shell{width:min(1500px,97vw)!important;height:96dvh!important;max-height:96dvh!important;padding:6px 12px 12px!important;background:none!important;border:0!important;box-shadow:none!important;overflow:hidden!important}
#kira-panel:has(#kira-status-pane:not([hidden])) header,#life-window:has(.r05-skill-root) header{background:none!important;border:0!important;padding:2px 12px!important;margin:0 0 4px!important;min-height:32px!important;text-shadow:0 2px 4px #000}
#kira-status-pane.r05-status-pane:not([hidden]){display:flex!important;flex:1;min-height:0;overflow:hidden;gap:0!important}
.r05-status-layout,.r05-skill-layout{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;flex:1;min-height:0;width:100%;overflow:hidden}
.r05-wrap{container-type:size;min-width:0;min-height:0;display:flex;align-items:center;justify-content:center}
.r05-board{width:min(100cqw,91.3333cqh);aspect-ratio:822/900;position:relative;flex:none;background-size:100% 100%;background-repeat:no-repeat;filter:drop-shadow(0 4px 8px #0008);color:#4a2c22;font-size:clamp(10px,1.16vw,16px)}
.r05-status-board{background-image:var(--r05-status)}.r05-mastery-board{background-image:var(--r05-mastery)}.r05-combat-board{background-image:var(--r05-combat)}
.r05-title{position:absolute;left:25%;top:8.4%;width:50%;height:6.2%;display:flex;align-items:center;justify-content:center;font-size:clamp(13px,1.8vw,24px);font-weight:900;color:#fff0d5;text-shadow:0 2px 3px #3b1b23;white-space:nowrap}
.r05-status-face{position:absolute;left:13.4%;top:23.8%;width:25.1%;height:23%;border-radius:50%;object-fit:cover;object-position:50% 15%;pointer-events:none}
.r05-stat-gauge{position:absolute;left:50.8%;width:36.6%;height:3.25%;overflow:hidden;border-radius:8px;display:flex;align-items:center;justify-content:center;color:#fff8e8;font-size:clamp(9px,1.06vw,14px);font-weight:800;text-shadow:0 1px 3px #24181e;white-space:nowrap}
.r05-stat-gauge i{position:absolute;inset:0 auto 0 0;width:0;background:linear-gradient(0deg,#9c293b,#ef8c83);border-radius:7px;box-shadow:inset 0 1px 2px #fff5}
.r05-stat-gauge[data-key=mp] i{background:linear-gradient(0deg,#31609e,#91d1ff)}.r05-stat-gauge[data-key=st] i{background:linear-gradient(0deg,#457b39,#b3de7d)}.r05-stat-gauge[data-key=xp] i{background:linear-gradient(0deg,#743aa2,#c6a0f6)}
.r05-stat-gauge span{z-index:1}
.r05-stat-row{position:absolute;left:13%;width:74%;height:6.8%;display:grid;grid-template-columns:15% 1fr auto;gap:4%;align-items:center;font-weight:800}
.r05-stat-row .ki{width:74%;height:75%;object-fit:contain;justify-self:center;filter:drop-shadow(0 1px 2px #2f180c77)}.r05-stat-row b{padding-right:5%;font-size:clamp(13px,1.7vw,22px);color:#572a30}.r05-stat-row small{font-size:clamp(9px,.8vw,12px);color:#754b36}
.r05-mastery-row{position:absolute;width:37.83%;height:9.1%;display:grid;grid-template-columns:36% 1fr;align-items:center;gap:0;box-sizing:border-box}
.r05-mastery-row>.ki{width:68%;height:72%;object-fit:contain;justify-self:center;filter:drop-shadow(0 1px 2px #4d2a1788)}
.r05-mastery-text{min-width:0;padding:2% 7% 1% 0;display:flex;flex-direction:column;gap:3px}.r05-mastery-text b{font-size:clamp(9px,1.15vw,16px);line-height:1.05;color:#46271c}.r05-mastery-text small{font-size:clamp(9px,.95vw,13px);font-weight:800;color:#6b3b45!important;line-height:1.05}
.r05-mastery-text progress{height:5px;appearance:none;border:none;width:100%;border-radius:5px;overflow:hidden;background:#987750;display:block}.r05-mastery-text progress::-webkit-progress-bar{background:#b09677}.r05-mastery-text progress::-webkit-progress-value{background:linear-gradient(#cfb3fa,#7d3ea6)}
.r05-caption{position:absolute;left:22%;bottom:6.5%;width:56%;text-align:center;color:#fff0cf;font-weight:800;font-size:clamp(10px,1.1vw,15px);text-shadow:0 1px 3px #2d1928}
#life-window:has(.r05-skill-root) #life-content{overflow:hidden!important;padding:0!important;display:flex!important;flex-direction:column;min-height:0}
.r05-skill-root{flex:1;min-height:0;display:flex;flex-direction:column;gap:4px}.r05-skill-root .k-tabs{border:0!important;padding:0!important}
.r05-combat-list{position:absolute;left:11%;right:11%;top:18.4%;height:53.5%;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:#8a5a71 #dec5a3;padding:2px 5px 2px 0;box-sizing:border-box}
.r05-combat-list h3{margin:5px 0!important;padding:0!important;font-size:clamp(10px,1.15vw,15px)!important;line-height:1.1;color:#643b32!important;border:0}
.r05-combat-list button.r05-skill-choice{width:100%;min-height:0!important;height:clamp(37px,6.4vh,56px);display:grid!important;grid-template-columns:19% 1fr auto;align-items:center;gap:4px;text-align:left;padding:2px 4%!important;border:0!important;background:var(--r05-row) center/100% 100% no-repeat!important;box-shadow:none!important;color:#4b2d26!important;border-radius:0!important;overflow:hidden;margin:3px 0!important}
.r05-skill-choice>.ki{width:82%;height:82%;object-fit:contain;justify-self:center}.r05-skill-choice span{display:flex;flex-direction:column;gap:1px;min-width:0}.r05-skill-choice b{font-size:clamp(10px,1.2vw,15px);line-height:1.1;white-space:normal}.r05-skill-choice small{font-size:clamp(8px,.83vw,11px)!important;color:#79503c!important;line-height:1.1}.r05-skill-choice em{font-size:clamp(9px,.85vw,12px);font-style:normal;font-weight:800;color:#8a4d49;white-space:nowrap}
.r05-combat-list button.r05-skill-choice.r05-on{filter:saturate(1.2);outline:2px solid #af8a41;outline-offset:-2px}.r05-combat-list button.r05-skill-choice.r05-locked{opacity:.55;filter:grayscale(.8)}
.r05-quick-slot{position:absolute;top:75%;width:12.4%;height:11.3%;display:flex;align-items:center;justify-content:center;flex-direction:column;box-sizing:border-box}.r05-quick-slot>.ki{width:76%;height:72%;object-fit:contain}.r05-quick-slot small{position:absolute;bottom:2%;font-size:clamp(8px,.8vw,11px)!important;color:#4c2f23!important;font-weight:800;white-space:nowrap;text-shadow:0 0 2px #fff4cf}.r05-quick-slot em{font-size:clamp(9px,.9vw,12px);font-style:normal;color:#76583f}
.r05-skill-root .k-tabs button,.r03-root>.k-tabs button,#kira-panel nav button{background:var(--r05-tab) center/100% 100% no-repeat!important;border:0!important;box-shadow:none!important;color:#fff2d8!important;padding:3px 12px!important;text-shadow:0 1px 3px #241322;min-height:32px!important}
.r05-skill-root .k-tabs button.sel,.r03-root>.k-tabs button.sel,#kira-panel nav button[aria-selected=true]{filter:brightness(1.35) saturate(1.15)}
#kira-menu.r02-portrait-ready{background-image:var(--r05-portraitRing),var(--r02-hud-kira)!important;background-size:100% 100%,120% auto!important;background-position:center,center 12%!important;background-repeat:no-repeat!important;background-color:#3e283b!important;border:0!important;box-shadow:0 2px 7px #0008!important}
#kira-hud{background:var(--r05-hud) center/100% 100% no-repeat!important;left:76px!important;width:clamp(175px,19vw,242px)!important;padding:9px 14px 8px!important;border:0!important;border-radius:0!important;box-shadow:none!important;gap:2px!important}
#kira-hud .kira-name{display:flex!important;font-size:11px!important;color:#fff0d2!important;line-height:13px!important;height:auto!important;margin:0!important}
#kira-hud .kira-name b{font-size:11px!important;color:#fff1d1!important}
#kira-hud .kira-bar{grid-template-columns:14px minmax(0,1fr) 51px!important;gap:3px!important}
#kira-hud .kira-bar output{position:static!important;transform:none!important;opacity:1!important;display:block!important;font-size:9px!important;color:#fff2d2!important;text-shadow:0 1px 2px #2a1324;white-space:nowrap}
#kira-hud .kira-bar progress{height:9px!important;border-radius:2px!important;background:var(--r05-track) center/100% 100% no-repeat!important}
#kira-hud .kira-bar progress::-webkit-progress-bar{background:#372331;box-shadow:inset 0 0 0 1px #b58b5c}
#kira-hud #kira-fatigue{display:block!important;position:relative;height:12px!important;font-size:9px!important;line-height:12px;color:#fff0d0;text-align:center;background:linear-gradient(90deg,#b9833b99 var(--p,0%),#39233370 0)!important;text-shadow:0 1px 2px #291221}
#kira-hud .kira-xp-line{height:4px!important;margin:1px 0!important}
#stick{background:var(--r05-stick) center/100% 100% no-repeat!important;backdrop-filter:none!important;border:0!important;border-radius:50%!important;box-shadow:0 3px 10px #0005}
#knob{background:var(--r05-knob) center/100% 100% no-repeat!important;border:0!important;box-shadow:0 2px 5px #0006}
#r13-sprint{background:var(--ki-sprint) center/65% no-repeat,var(--r05-knob) center/100% 100% no-repeat!important;border:0!important}
#r13-sprint[data-on=yes]{filter:brightness(1.35);box-shadow:0 0 0 2px #eac37b!important}
#life-bag,#life-journal,#r13-cam,#full{background-color:transparent!important;background-image:var(--ki-bag),var(--r05-knob)!important;background-size:66% auto,100% 100%!important;background-position:center!important;background-repeat:no-repeat!important;border:0!important;border-radius:50%!important;box-shadow:0 2px 6px #0006!important}
#life-journal{background-image:var(--ki-quest),var(--r05-knob)!important}#r13-cam{background-image:var(--ki-cam),var(--r05-knob)!important}#full{background-image:var(--ki-full),var(--r05-knob)!important}
#nav-box{background:#382535!important;border:0!important;box-shadow:0 3px 8px #0007!important}#nav-box::after{content:'';position:absolute;inset:0;pointer-events:none;background:var(--r05-mapRing) center/100% 100% no-repeat;z-index:3}
#mapZoomKey{background:var(--r05-knob) center/100% 100% no-repeat!important;border:0!important;color:#fff0d3!important}
#district,#kira-date,#kira-time,#kira-gold{background:var(--r05-tab) center/100% 100% no-repeat!important;border:0!important;color:#fff0d2!important;padding:3px 12px!important}
#combat-ui button:not(#skillGear),#battle-pet,#battle-pickup{background-color:transparent!important;background-image:var(--ic),var(--r05-knob)!important;background-size:66% auto,100% 100%!important;background-position:center!important;background-repeat:no-repeat!important;border:0!important;box-shadow:0 3px 7px #0007!important}
#combat-ui #swordSkill{--ic:var(--ki-attack)}
#combat-ui #strike{--ic:var(--ki-attack);background-size:64% auto,100% 100%!important}
#combat-ui #skillGear,#r12-alternate,#kira-actions button{background:var(--r05-tab) center/100% 100% no-repeat!important;border:0!important;box-shadow:none!important;color:#fff0d4!important}
#fieldKey{background-image:var(--action-icon,var(--ki-pickup)),var(--r05-knob)!important;background-color:transparent!important;background-size:62% auto,100% 100%!important;background-position:center!important;background-repeat:no-repeat!important;border:0!important}
#life-action,#room-action{background:var(--ic,var(--ki-pickup)) center 7px/44px no-repeat,var(--r05-knob) center/100% 100% no-repeat!important;border:0!important}
#combat-ui button:disabled,#battle-pet:disabled,#fieldKey:disabled{filter:grayscale(.8) brightness(.6)}
@media(max-height:630px){#kira-hud{left:66px!important;padding:6px 10px!important;width:166px!important}#kira-hud .kira-bar{grid-template-columns:12px minmax(0,1fr) 44px!important}#kira-hud .kira-bar output{font-size:8px!important}.r05-combat-list button.r05-skill-choice{height:35px}.r05-mastery-text{gap:1px}.r05-mastery-text progress{height:3px}.r05-status-layout,.r05-skill-layout{gap:4px}#kira-panel nav button,.r05-skill-root .k-tabs button{min-height:27px!important;padding:2px 8px!important}}
/* R05 polish: actual screenshot alignment and readability, without changing game logic. */
.r05-board,.r04-equip-board,.r03-board{container-type:inline-size}
.r05-stat-row{left:13.3%;width:73.3%;height:6.35%;box-sizing:border-box;grid-template-columns:15% minmax(0,1fr) 27%;grid-template-rows:minmax(0,1fr);gap:2%;padding-right:5%;align-items:center}
.r05-stat-row>span{min-width:0;white-space:nowrap;font-size:3cqw;line-height:1.1}
.r05-stat-row b{font-size:3.45cqw;line-height:1;white-space:nowrap;text-align:right;min-width:0;padding:0;font-variant-numeric:tabular-nums}
.r05-stat-row small{font-size:2.1cqw;white-space:nowrap}
.r05-stat-row .ki{width:70%;height:72%;min-height:0;min-width:0}
.r05-stat-gauge{font-size:2.45cqw;line-height:1}
.r05-title{font-size:4cqw;line-height:1;top:8.6%;height:5.6%}
.r05-mastery-row{grid-template-rows:minmax(0,1fr)}
.r05-mastery-row>.ki{min-height:0;min-width:0;width:68%;height:70%}
.r05-mastery-text{gap:2px;padding:0 9% 0 0;align-self:center}
.r05-mastery-text b{font-size:2.55cqw;line-height:1.05;white-space:nowrap}
.r05-mastery-text small{font-size:2.1cqw!important;line-height:1.05;white-space:nowrap}
.r05-mastery-text progress{height:clamp(3px,.75cqw,5px);background:#a08262;border-radius:3px}
.r05-mastery-text progress::-webkit-progress-bar{background:#a08262}
.r05-status-board .r05-caption,.r05-mastery-board .r05-caption{display:none}
.r05-combat-board .r05-caption{top:72.5%;bottom:auto;line-height:1.05;color:#633c2d;text-shadow:none;font-size:2.35cqw}
.r05-combat-list{height:51.5%}
#life-content .r05-combat-list button.r05-skill-choice{grid-template-columns:19% minmax(0,1fr) max-content;grid-template-rows:minmax(0,1fr);height:8.3cqw;min-height:0!important;gap:3%;padding:2px 5% 2px 3%!important;box-sizing:border-box;align-items:center;line-height:1.05}
#life-content .r05-skill-choice>.ki{width:76%;height:74%;min-width:0;min-height:0;max-height:100%;object-fit:contain;align-self:center;justify-self:center}
#life-content .r05-skill-choice>span{gap:2px;min-width:0;min-height:0;align-self:center;line-height:1.05}
#life-content .r05-skill-choice b{font-size:2.6cqw;line-height:1.05;white-space:nowrap}
#life-content .r05-skill-choice small{font-size:2cqw!important;line-height:1.1;white-space:normal;color:#69452d!important}
#life-content .r05-skill-choice em{font-size:2.05cqw;line-height:1.1;color:#68402e}
#life-content .r05-skill-choice.r05-on:disabled{opacity:1!important;filter:none!important;outline:2px solid #b77d42;outline-offset:-2px}
#life-content .r05-skill-choice.r05-on em{color:#703d77;font-weight:900}
#life-content .r05-skill-choice.r05-locked:disabled{opacity:.75!important;filter:saturate(.45)!important}
#life-content .r05-skill-choice.r05-locked small{color:#6b5142!important}
#life-content .r05-quick-slot small{font-size:1.95cqw!important;line-height:1.05}
#life-content .r04-gear{grid-template-rows:minmax(0,1fr);align-items:center}
#life-content .r04-gear .ki{width:67%;height:67%;min-height:0;min-width:0;transform:translateY(-7%)}
#life-content .r04-gear.r04-empty .ki{opacity:.43}
#life-content .r04-gear small{font-size:2.05cqw!important;font-weight:800;line-height:1.1;bottom:5%;color:#593926!important;text-shadow:0 0 2px #f8e1c0!important;white-space:nowrap}
#life-content .r04-gear.r04-occupied small{color:#fff0d0!important;text-shadow:0 1px 2px #352119,0 0 3px #352119!important}
.r03-board-label{font-size:3cqw;line-height:1;top:9.6%;height:6.1%}
.r03-board-value{font-size:2.7cqw;line-height:1;white-space:nowrap}
.r03-footer button,.r03-footer span{font-size:1.8cqw!important;line-height:1;white-space:nowrap}
#kira-hud,#kira-menu,#nav-box,#district,#kira-date,#kira-time,#kira-gold{opacity:.93}
#stick,#r13-sprint,#life-bag,#life-journal,#r13-cam,#full,#mapZoomKey,#fieldKey,#combat-ui button,#battle-pet,#battle-pickup{opacity:.84}
#stick:active,#r13-sprint[data-on=yes],#fieldKey:active,#combat-ui button:active,#battle-pet:active{opacity:1}

`;
document.head.append(r05UiCSS);
const r05UiPct=(v,m)=>Math.min(100,Math.max(0,Number(v)/Math.max(1,Number(m))*100));
const r05UiPos=(x,y)=>'left:'+x+'%;top:'+y+'%';
const r05UiMasterMarkup=()=>'<div class="r05-wrap"><div class="r05-board r05-mastery-board"><div class="r05-title">숙련도</div>'+SKILLS.map((k,i)=>{const a=core.skills[k],max=a.level===100?1:18+2*a.level;return '<div class="r05-mastery-row" data-skill="'+k+'" style="'+r05UiPos(92/822*100+(i%2)*322/822*100,(185+Math.floor(i/2)*112)/900*100)+'">'+kimg('k_'+k)+'<div class="r05-mastery-text"><b>'+SKILL_LABELS[i]+'</b><small>Lv. '+a.level+(a.level===100?' · MAX':'')+'</small><progress max="'+max+'" value="'+(a.level===100?1:a.xp)+'"></progress></div></div>'}).join('')+'<div class="r05-caption">생활과 전투 숙련도</div></div></div>';
const r05UiStatusMarkup=()=>{
 const m=coreStats(),gs=gearStats(core),gauges=[['hp','HP',core.hp,m.hp],['mp','MP',core.mp,m.mp],['st','ST',core.st,m.st],['xp','EXP',core.level===90?1:core.xp,core.level===90?1:xpNext(core.level)]];
 return '<div class="r05-wrap"><div class="r05-board r05-status-board"><div class="r05-title">키라 · Lv. '+core.level+'</div><img class="r05-status-face" alt="키라" src="'+(vnArtPortraits['cg-Kira-normal']||'')+'">'+gauges.map(([key,label,v,max],i)=>'<div class="r05-stat-gauge" data-key="'+key+'" style="top:'+(21.3+i*6.83)+'%"><i style="width:'+r05UiPct(v,max)+'%"></i><span>'+label+' '+(key==='xp'&&core.level===90?'MAX':Math.floor(v)+' / '+max)+'</span></div>').join('')+[['atk','공격력',m.atk,gs.a],['mag','마법력',m.magic,Math.floor(gs.a*.5)],['def','방어력',m.def,gs.d],['fatigue','피로',Math.floor(core.fatigue)+' / '+m.st,0]].map(([ic,label,val,bonus],i)=>'<div class="r05-stat-row" style="top:'+(53.1+i*8.03)+'%">'+kimg(ic)+'<span>'+label+(bonus?'<small> (장비 +'+bonus+')</small>':'')+'</span><b>'+val+'</b></div>').join('')+'<div class="r05-caption">능력치</div></div></div>';
};
const r05UiPane=$('kira-status-pane');r05UiPane.classList.add('r05-status-pane');
const r05UiStatusRoot=document.createElement('div');r05UiStatusRoot.className='r05-status-layout';r05UiPane.replaceChildren(r05UiStatusRoot);
let r05UiStatusKey='';
coreRenderStats=function(){
 if(corePanel.hidden||r05UiPane.hidden)return;
 const key=JSON.stringify([core.level,core.xp,core.hp,core.mp,core.st,core.fatigue,core.equipment,core.skills,!!vnArtPortraits['cg-Kira-normal']]);
 if(key===r05UiStatusKey&&r05UiStatusRoot.children.length)return;
 r05UiStatusKey=key;r05UiStatusRoot.innerHTML=r05UiStatusMarkup()+r05UiMasterMarkup();
};
const r05UiNav=$('kira-panel').querySelector('nav'),r05UiSkillTab=document.createElement('button');r05UiSkillTab.type='button';r05UiSkillTab.textContent='스킬';r05UiSkillTab.onclick=()=>{coreClose();battleSkillPanel()};r05UiNav.insertBefore(r05UiSkillTab,$('kira-tab-save'));
const r05UiSkillIcon=id=>KB['m_'+id]?'m_'+id:'k_magic';
const r05UiElName={fire:'불',ice:'얼음',wind:'바람',earth:'대지',bolt:'번개'};
function r05UiLockText(d){if(d.id==='MG13')return '바람 인챈트 무기 필요';return (r05UiElName[d.el]||'속성')+' 인챈트 '+spellEnchantNeed(d)+'단계'+(d.lv>1?' · 마법 '+(d.lv===2?15:35):'') }
let r05UiSkillScroll=0;
battleSkillPanel=function(){
 if(lifeView!=='battleSkills')r05UiSkillScroll=0;
 if(!lifeOpen('battleSkills','스킬 장착'))return;
 r13SyncSpells();const b=battleState();
 const row=(icon,name,desc,act,on,locked=false)=>'<button class="r05-skill-choice'+(on?' r05-on':'')+(locked?' r05-locked':'')+'" data-act="'+act+'" '+(locked||on?'disabled':'')+'>'+kimg(icon)+'<span><b>'+htmlSafe(name)+'</b><small>'+htmlSafe(desc)+'</small></span><em>'+(locked?'미해금':on?'장착 중':'장착')+'</em></button>';
 const sword='<h3>검술 · 1개 장착</h3>'+row('k_sword','회전 베기','주변 전체','bladePick:spin',b.swordSkill==='spin')+row('attack','전방 참격','넓은 부채꼴','bladePick:cleave',b.swordSkill==='cleave');
 const magic='<h3>마법 · 1개 장착</h3>'+battleMagic.map(d=>{const ok=battleSpellAllowed(d);return row(r05UiSkillIcon(d.id),d.name,ok?'MP '+d.mp+' · 재사용 '+d.cd+'초':r05UiLockText(d),'magicPick:'+d.id,b.spells[0]===d.id, !ok)}).join('');
 const potions=core.inventory.filter(x=>['P69','P70'].includes(x.id)||/HP\s*\d+|MP\s*\d+/.test(ITEM_DATA[x.id].effect??''));
 const pot='<h3>소모품 · 1개 선택</h3>'+(potions.map(x=>row(x.id,itemLabel(x),'보유 '+x.n+'개','potionSlot:'+x.id,b.potion===x.id)).join('')||'<small>보유한 소모품이 없습니다.</small>');
 const quick=(i,icon,label)=>'<div class="r05-quick-slot" style="left:'+((235+i*125)/822*100)+'%">'+(icon?kimg(icon):'<em>—</em>')+'<small>'+label+'</small></div>';
 const equipped=battleMagic.find(d=>d.id===b.spells[0]);const qs=quick(0,b.swordSkill==='cleave'?'attack':'k_sword','검술')+quick(1,equipped?r05UiSkillIcon(equipped.id):'','마법')+quick(2,countItem(core.inventory,b.potion)?b.potion:'','소모품');
 const tabs='<nav class="k-tabs">'+k14Tab('bag','가방',false,'bag')+k14Tab('equipment','장비',false,'s_weapon')+k14Tab('battleSkills','스킬',true,'k_magic')+'<button type="button" class="r05-open-status">'+kimg('status')+'<span>능력치</span></button></nav>';
 lifeHTML('<div class="r05-skill-root">'+tabs+'<div class="r05-skill-layout"><div class="r05-wrap"><div class="r05-board r05-combat-board"><div class="r05-title">전투 기술</div><div class="r05-combat-list">'+sword+magic+pot+'</div>'+qs+'<div class="r05-caption">현재 장착</div></div></div>'+r05UiMasterMarkup()+'</div></div>');
 const list=lifeContent.querySelector('.r05-combat-list');if(list){list.scrollTop=r05UiSkillScroll;list.onscroll=()=>{r05UiSkillScroll=list.scrollTop}};
 const statusBtn=lifeContent.querySelector('.r05-open-status');if(statusBtn)statusBtn.onclick=()=>{lifeClose();coreOpen()};
};


// R05.1: art-directed layout correction. One fixed navigation pattern; one player HUD.
const r06UiStyle=document.createElement('style');
r06UiStyle.textContent=`
/* Keep the scene center completely free of metadata badges. */
#kira-hud{left:12px!important;top:12px!important;width:clamp(252px,25vw,340px)!important;min-height:94px!important;box-sizing:border-box!important;padding:10px 15px 10px 84px!important;gap:3px!important;overflow:visible!important;opacity:1!important;z-index:5!important;pointer-events:none!important;isolation:isolate}
#kira-hud[hidden]{display:none!important}
#kira-hud #kira-menu,#kira-hud #kira-menu.r02-portrait-ready{position:absolute!important;left:13px!important;right:auto!important;top:50%!important;transform:translateY(-50%)!important;width:60px!important;height:60px!important;min-width:0!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important;background-image:var(--r05-portraitRing),var(--r02-hud-kira,var(--ki-status))!important;background-size:100% 100%,225% auto!important;background-position:center,center 8%!important;background-repeat:no-repeat!important;background-color:#442d40!important;box-shadow:none!important;opacity:1!important;pointer-events:auto!important}
#kira-hud .kira-name{font:700 12px/14px system-ui,sans-serif!important;letter-spacing:0!important;align-items:center!important;margin:0!important;height:auto!important}
#kira-hud .kira-name b{font:700 11px/14px system-ui,sans-serif!important;white-space:nowrap}
#kira-hud .kira-bar{grid-template-columns:14px minmax(0,1fr) 53px!important;gap:4px!important;margin:0!important;height:13px!important}
#kira-hud .kira-bar span{width:13px!important;height:13px!important}
#kira-hud .kira-bar output{font:700 10px/13px system-ui,sans-serif!important;letter-spacing:0!important;text-align:right!important;white-space:nowrap!important}
#kira-hud .kira-bar progress{height:7px!important}
#kira-hud #kira-fatigue{font:600 9px/11px system-ui,sans-serif!important;height:11px!important;margin:0!important}
#kira-hud .kira-xp-line{height:3px!important;margin:0!important}
.r06-nav[hidden]{display:none!important}
.r06-field-meta{position:absolute;left:4px;top:calc(100% + 6px);width:max-content;max-width:calc(100vw - 24px);display:flex;flex-direction:column;align-items:flex-start;gap:3px;pointer-events:none;text-shadow:0 1px 3px #151017,0 0 5px #151017}
.r06-field-meta>div{display:flex;gap:9px;align-items:baseline;white-space:nowrap}
#kira-hud .r06-field-meta #district,#kira-hud .r06-field-meta #kira-date,#kira-hud .r06-field-meta #kira-time,#kira-hud .r06-field-meta #kira-gold{position:static!important;transform:none!important;inset:auto!important;margin:0!important;padding:0!important;width:auto!important;max-width:none!important;min-width:0!important;min-height:0!important;height:auto!important;border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;backdrop-filter:none!important;color:#fff0d0!important;text-align:left!important;font:600 12px/15px system-ui,sans-serif!important;letter-spacing:0!important;opacity:1!important;text-shadow:0 1px 3px #111,0 0 4px #111!important}
#kira-hud .r06-field-meta #district{font-weight:800!important;font-size:13px!important}
#kira-hud .r06-field-meta #kira-gold::before{width:12px;height:12px;margin-right:3px;vertical-align:-2px}
#kira-clock{top:0!important;height:0!important;gap:0!important}
#kira-clock[hidden]{display:none!important}
/* Shared navigation: same left anchor, dimensions and order on every character panel. */
#life-window.r06-character-panel .life-shell,#kira-panel .kira-window,#kira-panel:has(#kira-status-pane:not([hidden])) .kira-window{width:min(1500px,97vw)!important;height:96dvh!important;max-height:96dvh!important;padding:8px 12px 12px!important;box-sizing:border-box!important;overflow:hidden!important;background:none!important;border:0!important;box-shadow:none!important}
#life-window.r06-character-panel .life-shell>header,#kira-panel .kira-window>header{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;flex:0 0 44px!important;height:44px!important;min-height:44px!important;box-sizing:border-box!important;padding:0!important;margin:0 0 7px!important;border:0!important;background:none!important}
#life-window.r06-character-panel .life-shell>header>strong,#kira-panel .kira-window>header>strong{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip-path:inset(50%)}
#life-window.r06-character-panel #life-close,#kira-panel #kira-close{flex:0 0 40px!important;width:40px!important;height:38px!important;min-height:38px!important;margin:0!important;padding:0!important;background:var(--r05-tab) center/100% 100% no-repeat!important;border:0!important;box-shadow:none!important;color:#fff0d1!important;font:600 12px/1 system-ui,sans-serif!important;white-space:nowrap;display:grid!important;place-items:center}
#life-window.r06-character-panel header .r06-nav,#kira-panel header .r06-nav{display:flex!important;flex:1 1 auto!important;min-width:0!important;flex-wrap:nowrap!important;align-items:center!important;gap:4px!important;padding:0!important;margin:0!important;border:0!important;overflow:visible!important}
#life-window.r06-character-panel header .r06-nav button,#kira-panel header .r06-nav button{display:flex!important;flex:0 1 102px!important;align-items:center!important;justify-content:center!important;gap:4px!important;min-width:0!important;height:38px!important;min-height:38px!important;box-sizing:border-box!important;padding:4px 7px!important;margin:0!important;border:0!important;border-radius:0!important;background:var(--r05-tab) center/100% 100% no-repeat!important;box-shadow:none!important;color:#fff0d1!important;text-shadow:0 1px 2px #271721!important;font:600 clamp(11px,1.13vw,15px)/1.05 system-ui,sans-serif!important;white-space:nowrap!important;opacity:.88!important}
#life-window.r06-character-panel header .r06-nav button .ki,#kira-panel header .r06-nav button .ki{width:20px!important;height:20px!important;flex:none!important;object-fit:contain}
#life-window.r06-character-panel header .r06-nav button.sel,#kira-panel header .r06-nav button.sel{opacity:1!important;filter:brightness(1.36) saturate(1.1)!important}
#life-window.r06-character-panel header .r06-nav button:disabled,#kira-panel header .r06-nav button:disabled{opacity:.43!important;filter:saturate(.4)!important}
#life-window.r06-character-panel #life-content{flex:1!important;min-height:0!important;padding:0!important;overflow:hidden!important}
#life-window.r06-character-panel #life-content:has(.r03-root),#life-window.r06-character-panel #life-content:has(.r05-skill-root){display:flex!important;flex-direction:column!important}
.r03-root,.r05-skill-root{flex:1!important;min-height:0!important;height:100%!important}
#life-window.r06-character-panel #life-content:not(:has(.r03-root,.r05-skill-root)),#kira-save-pane:not([hidden]){padding:16px 20px!important;background:#291e29e8!important;border:1px solid #b7916466!important;border-radius:8px!important;overflow:auto!important}
#kira-status-pane.r05-status-pane:not([hidden]){flex:1!important;min-height:0!important}
.r05-status-layout,.r05-skill-layout{gap:10px!important}
/* Horizontal reading line: icon | name | meaning/condition | state. */
#life-content .r05-combat-list button.r05-skill-choice{grid-template-columns:17% minmax(0,1fr) 15%!important;gap:2%!important;padding:1px 5% 1px 3%!important;height:9.25cqw!important;align-items:center!important}
#life-content .r05-skill-choice>span{display:grid!important;grid-template-columns:fit-content(46%) minmax(0,1fr)!important;gap:7px!important;align-items:center!important;min-width:0!important;min-height:0!important;padding:0!important}
#life-content .r05-skill-choice b{font-size:clamp(9px,2.5cqw,15px)!important;line-height:1.1!important;white-space:nowrap!important;overflow:hidden;text-overflow:ellipsis}
#life-content .r05-skill-choice small{display:block!important;font-size:clamp(8px,2.05cqw,12px)!important;line-height:1.1!important;white-space:nowrap!important;color:#67412c!important;overflow:hidden;text-overflow:ellipsis}
#life-content .r05-skill-choice em{font-size:clamp(8px,2cqw,12px)!important;text-align:right!important;white-space:nowrap!important}
#life-content .r05-skill-choice.r05-on:disabled{opacity:1!important;outline:0!important;filter:brightness(1.04)!important}
#life-content .r05-skill-choice.r05-on em{color:#762d70!important}
#life-content .r05-skill-choice.r05-locked:disabled{opacity:.8!important;filter:saturate(.48)!important}
.r05-mastery-text{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;grid-template-rows:auto auto!important;align-items:center!important;gap:3px 4px!important;padding:0 11% 0 0!important}
.r05-mastery-text b{font-size:clamp(9px,2.5cqw,15px)!important;white-space:nowrap!important;line-height:1.1!important}
.r05-mastery-text small{font-size:clamp(8px,2.1cqw,12px)!important;white-space:nowrap!important;line-height:1.1!important;text-align:right!important}
.r05-mastery-text progress{grid-column:1/-1!important;width:100%!important;height:clamp(3px,.75cqw,5px)!important}
.r05-mastery-row{height:8.8%!important}
.r05-combat-board .r05-caption{display:none!important}
.r05-quick-slot{height:10.7%!important}
@media(max-height:600px){#kira-hud{width:248px!important;min-height:83px!important;padding:7px 12px 7px 72px!important;gap:2px!important}#kira-hud #kira-menu,#kira-hud #kira-menu.r02-portrait-ready{left:11px!important;width:51px!important;height:51px!important}#kira-hud .kira-bar{height:11px!important;grid-template-columns:12px minmax(0,1fr) 44px!important}#kira-hud .kira-bar output{font-size:9px!important;line-height:11px!important}#kira-hud .kira-bar span{width:11px!important;height:11px!important}#life-window.r06-character-panel .life-shell>header,#kira-panel .kira-window>header{height:36px!important;min-height:36px!important;flex-basis:36px!important;margin-bottom:4px!important}#life-window.r06-character-panel header .r06-nav button,#kira-panel header .r06-nav button,#life-window.r06-character-panel #life-close,#kira-panel #kira-close{height:32px!important;min-height:32px!important}#life-window.r06-character-panel header .r06-nav button .ki,#kira-panel header .r06-nav button .ki{width:15px!important;height:15px!important}}
@media(max-width:800px){#life-window.r06-character-panel header .r06-nav button,#kira-panel header .r06-nav button{padding:2px 4px!important;gap:2px!important;font-size:11px!important}#life-window.r06-character-panel header .r06-nav,#kira-panel header .r06-nav{gap:2px!important}}
`;
r06UiStyle.textContent+=`
#kira-panel:has(#kira-status-pane:not([hidden])) .kira-window>header{height:44px!important;min-height:44px!important;flex:0 0 44px!important;padding:0!important;margin:0 0 7px!important;box-sizing:border-box!important;border:0!important;background:none!important}
#kira-panel header .r06-nav button:not(#kira-close){height:38px!important;min-height:38px!important;padding:4px 7px!important;margin:0!important;box-sizing:border-box!important}
@media(max-height:600px){#kira-panel:has(#kira-status-pane:not([hidden])) .kira-window>header{height:36px!important;min-height:36px!important;flex:0 0 36px!important;margin:0 0 4px!important}#kira-panel header .r06-nav button:not(#kira-close){height:32px!important;min-height:32px!important}}
@media(max-width:800px){#kira-panel header .r06-nav button:not(#kira-close){padding:2px 4px!important}}
`;
document.head.append(r06UiStyle);
// Reparent only existing DOM elements; keep all state updates and handlers.
const r06Hud=$('kira-hud'),r06Menu=$('kira-menu'),r06Meta=document.createElement('div'),r06MetaLine=document.createElement('div');
r06Meta.className='r06-field-meta';r06MetaLine.append($('kira-date'),$('kira-time'),$('kira-gold'));r06Meta.append($('district'),r06MetaLine);r06Hud.prepend(r06Menu);r06Hud.append(r06Meta);
r06Hud.querySelector('.kira-name').firstChild.textContent='키라 ';
const r06Tabs=[['bag','가방','bag'],['equipment','장비','s_weapon'],['status','능력치','status'],['battleSkills','스킬','k_magic'],['storage','창고','facility'],['journal','의뢰','quest'],['save','저장','status']];
const r06LifeHeader=lifeWindow.querySelector('header'),r06CoreHeader=corePanel.querySelector('header');
const r06LifeNav=document.createElement('nav'),r06CoreNav=corePanel.querySelector('nav');
r06LifeNav.className='r06-nav k-tabs';r06CoreNav.className='r06-nav k-tabs';
r06LifeHeader.insertBefore(r06LifeNav,$('life-close'));r06CoreHeader.insertBefore(r06CoreNav,$('kira-close'));
r06LifeNav.hidden=true;
const r06StatusButton=$('kira-tab-status'),r06SaveButton=$('kira-tab-save');
function r06Select(tab,current){
 if(tab===current)return;
 if(tab==='storage'&&activeRoom?.id!=='workshop')return;
 if(tab==='status'||tab==='save'){
  if(!lifeWindow.hidden)lifeClose();
  if(corePanel.hidden)coreOpen();
  if(!corePanel.hidden)coreTab(tab);
 }else{
  if(!corePanel.hidden)coreClose();
  if(tab==='battleSkills')battleSkillPanel();
  else if(tab==='journal')renderJournal();
  else{lifeSelected=-1;renderBag(tab);}
 }
}
function r06NavFill(nav,current){
 const nodes=r06Tabs.map(([id,label,icon])=>{
  const b=nav===r06CoreNav&&id==='status'?r06StatusButton:nav===r06CoreNav&&id==='save'?r06SaveButton:document.createElement('button');
  b.type='button';b.className=id===current?'sel':'';b.dataset.r06Tab=id;b.setAttribute('aria-selected',String(id===current));b.disabled=id==='storage'&&activeRoom?.id!=='workshop';b.innerHTML=kimg(icon)+'<span>'+label+'</span>';b.onclick=()=>r06Select(id,current);return b;
 });nav.replaceChildren(...nodes);
}
const r06CoreTabBase=coreTab;coreTab=function(t){r06CoreTabBase(t);r06NavFill(r06CoreNav,t)};
const r06LifeOpenBase=lifeOpen;lifeOpen=function(view,title){
 const ok=r06LifeOpenBase(view,title);if(!ok)return ok;
 const manage=['bag','equipment','storage','battleSkills','journal'].includes(view);
 lifeWindow.classList.toggle('r06-character-panel',manage);r06LifeNav.hidden=!manage;
 if(manage)r06NavFill(r06LifeNav,view);
 return ok;
};
const r06BagBase=renderBag;renderBag=function(mode='bag'){r06BagBase(mode);if(lifeView===mode&&!lifeWindow.hidden){lifeContent.querySelector('.r03-root>.k-tabs')?.remove();}};
const r06SkillBase=battleSkillPanel;battleSkillPanel=function(){r06SkillBase();if(lifeView==='battleSkills'&&!lifeWindow.hidden){lifeContent.querySelector('.r05-skill-root>.k-tabs')?.remove();for(const row of lifeContent.querySelectorAll('.r05-skill-choice'))row.title=[row.querySelector('b')?.textContent,row.querySelector('small')?.textContent].filter(Boolean).join(' · ');}};
