function battleCast(id){const d=battleMagic.find(x=>x.id===id),f=ruinActive();if(!d||!f||!battleSpellAllowed(d)||coreModal||coreBusy||transitionTimer||lifeAnimation||skillLocked()||(!arcPreview()&&core.mp<d.mp)||battleCooldown[id]>battleClock)return;const e=battleTargets(d)[0];if(d.range&&!e&&!arcPreview()){coreToast('사정거리 밖');return;}battleGuard=false;player.steps=[];ruinCombat.target=null;if(e)player.heading=Math.atan2(e.x-player.x,e.z-player.z);const clip=battleClips?.[d.clip];if(!clip)return;ruinCombat.move={kind:'magic',id,elapsed:0,contact:0,total:.32,aim:e};animateOnce(playerRig,clip,.035);playerRig.current.setEffectiveTimeScale(clip.duration/.32);playerRig.group.rotation.y=player.heading;playerRig.mixer.update(0);battleRelease(ruinCombat.move);}
function battleRelease(a){const d=battleMagic.find(x=>x.id===a.id),f=ruinActive();if(!d||!f||(!arcPreview()&&core.mp<d.mp))return;const e=a.aim;if(d.range&&(!e?.hp||distanceFromHero(e)>d.range||!direct(player,e,.08,f)))return;if(!arcPreview())core.mp-=d.mp;battleCooldown[d.id]=battleClock+d.cd;const mul=d.mul*(d.id!=='MG04'&&battleDevice('P118')?1.2:1);battleFlash(player.x,player.z,.9,d.color,.18,.38);if(d.id==='MG04'){battleShield=6;battleFlash(player.x,player.z,.85,d.color,.25,.65);return;}if(d.id==='MG03'){for(const x of battleTargets(d).filter(e=>Math.cos(Math.atan2(e.x-player.x,e.z-player.z)-player.heading)>=.707).slice(0,2)){battleDamage(x,battleFormula(x,mul,'magic'),'magic');battleFlash(x.x,x.z,.8,d.color,.22,.65);}return;}battleLaunch(e,d.color,mul,d.id==='MG01'?'fire':'ice',d.id==='MG02');}
function battleLaunch(e,color,mul,element,frost,spell=false){const fx=battleGetFX(color,.23),dx=e.x-player.x,dz=e.z-player.z,dist=Math.max(.01,Math.hypot(dx,dz));if(fx)fx.position.set(player.x,.75,player.z);battleShots.push({fx,x:player.x,z:player.z,dx:dx/dist,dz:dz/dist,t:.6,e,mul,element,frost,color,spell});}
function battleShotTick(dt){const f=ruinActive();for(let i=battleShots.length-1;i>=0;i--){const p=battleShots[i],old={x:p.x,z:p.z};p.t-=dt;p.x+=p.dx*dt*12;p.z+=p.dz*dt*12;if(p.fx)p.fx.position.set(p.x,.75,p.z);if(!f||p.t<=0||!direct(old,p,.06,f)){if(!hit&&f)arcBurst(p,p.element);battleHide(p.fx);battleShots.splice(i,1);continue;}const e=f.enemies.find(e=>e.hp>0&&Math.hypot(e.x-p.x,e.z-p.z)<.58&&direct(old,e,.06,f));if(e){battleDamage(e,battleFormula(e,p.mul,'magic',p.element),'magic');if(p.frost&&BATTLE_DATA[e.cid]?.rank==='normal'&&(e.frostUntil??0)<=battleClock&&e.hp){e.mode='stagger';e.clock=1;e.frostUntil=battleClock+5;}battleFlash(e.x,e.z,.8,p.color,.22,.42);battleHide(p.fx);battleShots.splice(i,1);}}}
// One finisher consumes one live elemental effect. Splash never primes another hit.
const spellMarks=new Map();
function markSpell(e,el){
 if(hues[el])spellMarks.set(e,{el,until:battleClock+2.4});
}
function triggerSpellCut(hits,f){
 const primed=hits.filter(x=>spellMarks.get(x)?.until>battleClock);
 const e=primed.find(x=>BATTLE_DATA[x.cid]?.rank==='boss')??primed[0];
 if(!e)return;
 const {el}=spellMarks.get(e);spellMarks.delete(e);spellTrialCut(e);
 if(el==='ice'||el==='earth'){
  arcEruption(e,el,1.1);
  return e;
 }
 const radius=el==='fire'?2.6:2;
 arcSweep(e,el,radius,Math.PI,1,true,true);
 if(el==='wind'||el==='bolt')core.st=Math.min(coreStats().st,core.st+6);
 for(const x of f.enemies){
  if(x===e||x.hp<=0||Math.hypot(x.x-e.x,x.z-e.z)>radius||!direct(e,x,.06,f))continue;
  arcBurst(x,el,.55);
  battleDamage(x,battleFormula(x,el==='fire'?.64:.38,'magic',el),'magic');
 }
}
function swordImpact(a,f){
   const finish=a.chain===2,r=a.heavy?(a.cleave?5:3.45):(finish?2.45:1.85);
   const cosine=a.heavy?(a.cleave?.52:-1):(finish?-.16:.46);
   arcSweep(player,'blade',r,Math.acos(cosine),a.chain===1?-1:1,a.heavy||finish);
   const hits=f.enemies.filter(e=>{
    const dx=e.x-player.x,dz=e.z-player.z,d=Math.hypot(dx,dz);
    const dot=(Math.sin(player.heading)*dx+Math.cos(player.heading)*dz)/Math.max(.01,d);
    return e.hp>0&&d<=r&&(dot>=cosine||d<.26)&&direct(player,e,.06,f);
   }).sort((e,b)=>distanceFromHero(e)-distanceFromHero(b)).slice(0,a.heavy?16:finish?7:3);
   if(a.heavy)arcWave("blade",r,!!a.cleave);
   const shattered=(finish||a.heavy)&&triggerSpellCut(hits,f);
   let power=a.damage;if(hits.length&&a.heavy&&battleDevice('P62')){power=2;life().quest.deviceHit=true;}for(const e of hits){if(e.hp<=0)continue;battleDamage(e,ruinDamage(e,power+(e===shattered?.9:0)),'sword');battleFlash(e.x,e.z,1,'#ffe1a4',.15,.35);}
}
function skillLocked(){
 const a=ruinCombat.move;
 return a&&!(a.kind==='strike'&&!a.heavy||a.kind==='magic'&&a.elapsed>.12);
}
function battleHeavy(){
 const f=ruinActive();if(!f||coreBusy||coreModal||transitionTimer||lifeAnimation||skillLocked()||core.st<12||core.hp<=0)return;
 const cleave=battleState().swordSkill==='cleave',e=battleTargets({range:cleave?5:3.45})[0];
 if(e)player.heading=Math.atan2(e.x-player.x,e.z-player.z);
 core.st-=12;coreStDelay=1.25;player.steps=[];ruinCombat.target=null;ruinCombat.queued=false;
 const a=ruinCombat.move={kind:'strike',heavy:true,cleave,damage:cleave?1.85:1.65,elapsed:0,contact:0,total:.46};
 const clip=cleave?heroClips.cut0:(battleClips.Melee_2H_Attack_Spin??heroClips.cut0);
 animateOnce(playerRig,clip,.035);playerRig.current.setEffectiveTimeScale(clip.duration/a.total);
 swordImpact(a,f);
}
function battleReturn(){if(coreBusy)return;coreBusy=true;coreStop();const l=trailLinks.village.find(l=>l.to==='dungeon');const p=spawnFromLink(l);corePlace({id:'village',x:p.x,z:p.z,heading:0}).then(()=>{battleState().hire=null;coreToast('마을로 돌아왔습니다.');}).catch(console.error).finally(()=>{coreBusy=false;coreAutoSave();});}
function battlePotion(){const b=battleState();if(!ruinActive()||ruinCombat.move||coreModal||transitionTimer||b.potionUntil>battleAbs())return;const k=core.inventory.findIndex(x=>x.id===b.potion&&!x.protected);if(k<0)return;const x=core.inventory[k];if(['P69','P70'].includes(x.id)){const e=battleTargets({range:5})[0];if(!e)return;const frost=x.id==='P70';battleLaunch(e,frost?'#99ddff':'#ff9b47',(frost?.85:1.2)*(.75+x.q/200),frost?'ice':'fire',frost);if(--x.n===0)core.inventory.splice(k,1);}else if(!lifeUse(k))return;b.potionUntil=battleAbs()+12;coreRender(true);}
// Companion models are separate from the village's NPC objects.
async function battleCreatePet(){
 const skin=pinkSlime(true),g=new T.Group();g.add(skin);g.name='뿌뿌';
 const bounce=(name,time,jump)=>new T.AnimationClip(name,time,[
  new T.NumberKeyframeTrack('.position[y]',[0,time*.23,time*.5,time*.77,time],[0,jump*.72,jump,jump*.72,0]),
  new T.VectorKeyframeTrack('.scale',[0,time*.23,time*.62,time],[1.07,.86,1.07,.945,1.13,.945,.99,1.02,.99,1.07,.86,1.07])
 ]);
 g.scale.setScalar(.82);
 const pet=makeActor({x:player.x,z:player.z,heading:0,steps:[],speed:6.8},{group:g,skin},{idle:bounce('idle',1.4,.055),walk:bounce('hop',.43,.42)});
 actors.add(g);g.visible=false;return pet;
}
async function battleCreateAlly(id){const m=await character(profiles[id]);const a=makeActor({id,x:player.x,z:player.z,heading:player.heading,steps:[],speed:5.8,attack:0,wind:0,enemy:null},m,clips);actors.add(a.group);a.group.visible=false;return a;}
function battleHire(id){if(!R13MERC){coreToast('용병 계약은 아직 열려 있지 않습니다.');return true;}const b=battleState(),tier=Math.max(1,Math.min(5,Math.ceil(life().main/9))),price=100+45*tier;if(b.hire||life().main<=8||![17,18,19].includes(id)||core.gold<price)return false;core.gold-=price;b.hire={id,until:battleAbs()+720,price,departed:false,hp:80+12*tier,max:80+12*tier};return true;}
function battleDismiss(){const b=battleState();if(!b.hire)return false;if(!b.hire.departed)core.gold+=b.hire.price;b.hire=null;return true;}
function battlePetCap(){return [12,18,24,24][life().workshop-1];}
function battleCollect(f,auto=false){const b=battleState(),list=f.wild?wildState(f).drops:b.loot[f.id]??[],radius=auto?(coreCombat()?6:12):1.8,origin=auto&&battlePet?battlePet:player;let got=0;for(let i=0;i<list.length;){const o=list[i];if(Math.hypot(o.x-origin.x,o.z-origin.z)>radius||!direct(origin,o,.06,f)){i++;continue;}const success=auto?addStack(b.petBag,o.id,o.n,o.q,battlePetCap()):gainItem(o.id,o.n,o.q);if(!success){i++;continue;}list.splice(i,1);got++;coreToast((auto?'뿌뿌 · ':'')+ITEM_DATA[o.id].name+' +'+o.n);if(auto)break;}if(got)battleSyncLoot(f);return got;}
let sackTemplate;
function groundSack(){
 if(sackTemplate)return sackTemplate.clone();
 const g=new T.Group();
 function add(geo,color,y){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,flatShading:true,roughness:.86}));
  m.position.y=y;g.add(m);return m;
 }
 const bag=add(new T.LatheGeometry([[0,0],[.18,.012],[.245,.105],[.223,.26],[.104,.38],[.09,.42],[.16,.52],[.117,.532],[.055,.46],[0,.45]].map(p=>new T.Vector2(...p)),16),0xd48b46,0);
 const p=bag.geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i),fold=Math.sin(8*Math.atan2(x,z)+1.4);
  const s=1+fold*y*.26;
  p.setXYZ(i,x*s+y*y*.12,y+(y>.47?fold*.025:0),z*s*.87);
 }
 bag.geometry.computeVertexNormals();
 add(new T.CylinderGeometry(.115,.123,.058,12),0x6f321c,.398);
 add(new T.CylinderGeometry(.124,.124,.023,12),0xffcf61,.4);
 for(const side of [-1,1]){
  const knot=add(new T.TorusGeometry(.056,.013,5,10),0xffcd64,.397);
  knot.position.set(.03+side*.05,.397,.123);knot.scale.y=.62;knot.rotation.z=side*.59;
 }
 const coin=add(new T.CylinderGeometry(.071,.071,.027,8),0xffbf32,.24);
 coin.rotation.x=Math.PI/2;coin.position.z=.211;
 const shadow=new T.Mesh(new T.CircleGeometry(.31,16),new T.MeshBasicMaterial({color:0x180e09,transparent:true,opacity:.52,depthWrite:false}));
 shadow.rotation.x=-Math.PI/2;shadow.position.y=.012;g.add(shadow);
 sackTemplate=g;return g.clone();
}
function battleSyncLoot(f){
 if(!f?.wild&&!f?.enemies?.length)return;
 const bags=f.sacks??=new Map(), locations=new Map();
 for(const item of f.wild?wildState(f).drops:battleState().loot[f.id]??[])locations.set(item.x+','+item.z,item);
 for(const [k,m] of bags)if(!locations.has(k)){m.removeFromParent();bags.delete(k)}
 for(const [k,o] of locations)if(!bags.has(k)){
  const g=groundSack();g.position.set(o.x,f.height?.(o.x,o.z)??0,o.z);
  g.rotation.y=.45;g.userData.dropClock=0;g.userData.ground=g.position.y;
  bags.set(k,g);f.group.add(g);
 }
}
function dropTick(dt){
 for(const g of activeField?.sacks?.values()??[]){
  const u=g.userData;if(u.dropClock>=.46)continue;
  u.dropClock+=dt;const t=Math.min(1,u.dropClock/.46);
  const h=t<.75?.48*(1-t/.75)+.37*Math.sin(t*Math.PI/.75):.075*Math.sin((t-.75)*4*Math.PI);
  g.position.y=u.ground+h;g.rotation.z=.32*(1-t)*Math.cos(t*6);
 }
}

function rollPose(a){
 const g=playerRig.group,t=a.elapsed/a.total;
 const phase=T.MathUtils.smoothstep(t,.065,.94);
 const tuck=Math.sin(Math.PI*phase);
 const axis=new T.Vector3(1,0,0).applyQuaternion(g.quaternion);
 const bend=(name,angle)=>{
  const b=playerRig.skin.getObjectByName(name);
  if(!b)return;
  const v=axis.clone().applyQuaternion(b.parent.getWorldQuaternion(new T.Quaternion()).invert());
  b.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(v,angle*tuck));
 };
 bend('spine',.55);bend('chest',.26);bend('head',.48);
 for(const side of ['l','r']){
  bend('upperleg'+side,-.64);bend('lowerleg'+side,.68);
  bend('upperarm'+side,-.48);
 }
 const radius=.67*g.scale.y;
 const pivot=new T.Vector3(0,radius,(.09+.19*tuck)*g.scale.y);
 const local=new T.Quaternion().setFromEuler(new T.Euler(phase*2*Math.PI,0,-.32*tuck,'ZXY'));
 const offset=pivot.clone().sub(pivot.clone().applyQuaternion(local)).applyQuaternion(g.quaternion);
 g.position.add(offset);g.position.y+=.055*tuck-.07*Math.sin(Math.PI*t*2);
 g.quaternion.multiply(local);
}
function swordPose(dt){
 if(!ruinSword)return;
 const a=ruinCombat.move;
 if(arcWand)arcWand.visible=!!ruinActive()&&!lifeAnimation&&a?.kind==='magic';
 ruinSword.visible=!!ruinActive()&&!lifeAnimation&&a?.kind!=='roll'&&!arcWand?.visible;
 const ready=battleGuard||a?.kind==='strike'||a?.kind==='magic';
 ruinSword.rotation.x=T.MathUtils.damp(ruinSword.rotation.x,ready?0:.48,ready?35:11,dt);
 ruinSword.rotation.z=T.MathUtils.damp(ruinSword.rotation.z,ready?0:-.32,ready?35:11,dt);
}

function battleFollow(a,x,z,dt,area){let dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz),moving=false;if(d>12){a.x=player.x;a.z=player.z;d=0;}if(d>.5){const before={x:a.x,z:a.z};if(direct(a,{x,z},.18,area)){slide(a,dx/d*Math.min(d,dt*a.speed),dz/d*Math.min(d,dt*a.speed),.18,area);a.steps=[];}else{a.pathDelay=(a.pathDelay??0)-dt;if(a.pathDelay<=0){a.pathDelay=.65;a.steps=route(a,{x,z},area);}if(a.steps.length)moveActor(a,dt);}moving=Math.hypot(a.x-before.x,a.z-before.z)>.002;if(moving)turnActor(a,a.x-before.x,a.z-before.z,dt);}a.group.position.set(a.x,areaHeight(a.x,a.z),a.z);a.group.rotation.y=a.heading;animateActor(a,moving,dt);}
function battleCompanions(dt){const b=battleState(),f=ruinActive(),area=walkArea(),id=areaID(),unlocked=life().flags.slime||life().main>8;if(b.hire&&battleAbs()>=b.hire.until&&!coreCombat())b.hire=null;if(b.hire&&f)b.hire.departed=true;if(battleLoading===false&&((unlocked&&!battlePet)||(b.hire&&battleAlly?.id!==b.hire.id))){battleLoading=true;(async()=>{try{if(unlocked&&!battlePet)battlePet=await battleCreatePet();if(b.hire&&battleAlly?.id!==b.hire.id){if(battleAlly)actors.remove(battleAlly.group);battleAlly=await battleCreateAlly(b.hire.id);}}catch(e){console.error('companion',e);}finally{battleLoading=false;}})();}const changed=battleLastArea!==id;battleLastArea=id;for(const a of [battlePet,battleAlly])if(a&&changed){a.x=player.x;a.z=player.z;a.steps=[];a.wind=0;a.enemy=null;}if(battlePet){battlePet.group.visible=!!unlocked;const place=activeField?.wild?activeField:f,loot=place&&(place.wild?wildState(place).drops:b.loot[place.id]??[]).filter(o=>distanceFromHero(o)<(coreCombat()?6:12)&&direct(player,o,.06,place)).sort((a,c)=>distanceFromHero(a)-distanceFromHero(c))[0];let x=player.x-Math.sin(player.heading)*.95,z=player.z-Math.cos(player.heading)*.95;if(loot){x=loot.x;z=loot.z;}if(blocked(x,z,.18,area)){x=player.x;z=player.z;}if(unlocked){battleFollow(battlePet,x,z,dt,area);battlePet.collectWait=(battlePet.collectWait??0)-dt;if(place&&battlePet.collectWait<=0&&loot){if(battleCollect(place,true))battlePet.collectWait=2;}}}if(battleAlly){const a=battleAlly,h=b.hire;a.group.visible=!!h&&h.hp>0&&a.id===h.id;if(a.group.visible){let x=player.x+Math.cos(player.heading)*1.25,z=player.z-Math.sin(player.heading)*1.25;const enemy=f?.enemies.filter(e=>e.hp>0&&distanceFromHero(e)<5&&direct(player,e,.08,f)).sort((e,k)=>distanceFromHero(e)-distanceFromHero(k))[0];if(a.wind>0){a.wind-=dt;a.mixer.update(dt);if(a.wind<=0&&a.enemy?.hp>0&&Math.hypot(a.enemy.x-a.x,a.enemy.z-a.z)<(a.id===18?4.5:1.9)&&direct(a,a.enemy,.08,f)){h.contributed=true;const skill=a.id===18?'magic':'sword';battleDamage(a.enemy,Math.max(1,Math.round(battleFormula(a.enemy,1,skill)*(.82+.13*r06Growth(a.id)))),skill);battleFlash(a.enemy.x,a.enemy.z,.8,a.id===18?'#9db9ff':'#ffe1a4',.16,.35);}return;}a.attack=Math.max(0,a.attack-dt);if(enemy){const d=Math.hypot(enemy.x-a.x,enemy.z-a.z),reach=a.id===18?4:1.45;if(d<=reach&&direct(a,enemy,.08,f)&&a.attack<=0&&battleClips){a.heading=Math.atan2(enemy.x-a.x,enemy.z-a.z);a.group.rotation.y=a.heading;const clip=a.id===18?battleClips.Ranged_Magic_Shoot:battleClips.Melee_1H_Attack_Slice_Diagonal;animateOnce(a,clip);a.enemy=enemy;a.wind=.45;a.attack=2.3-.12*r06Growth(a.id);return;}if(d>reach){x=enemy.x+(a.x-enemy.x)*reach*.75/d;z=enemy.z+(a.z-enemy.z)*reach*.75/d;}else{x=a.x;z=a.z;}}if(blocked(x,z,.18,area)){x=player.x;z=player.z;}battleFollow(a,x,z,dt,area);}}}
const guardKey=document.createElement('button');guardKey.id='swordSkill';guardKey.textContent='회전 베기';actionBar.append(guardKey);
const battleSpellKeys=[0].map(i=>{const el=document.createElement('button');el.className='magic-key';el.hidden=true;el.onclick=()=>battleCast(battleState().spells[i]);actionBar.append(el);return el;});
const potionKey=document.createElement('button');potionKey.className='magic-key';potionKey.hidden=true;potionKey.onclick=battlePotion;actionBar.append(potionKey);
const pickKey=document.createElement('button');pickKey.id='battle-pickup';pickKey.textContent='줍기';pickKey.hidden=true;pickKey.onclick=()=>{const f=activeField?.wild?activeField:ruinActive();if(f&&!battleCollect(f))coreToast('가방이 가득 찼습니다.');};document.body.append(pickKey);
const petKey=document.createElement('button');petKey.id='battle-pet';petKey.textContent='뿌뿌';petKey.hidden=true;petKey.onclick=()=>battlePetPanel();document.body.append(petKey);
function instantButton(el,fn){
 el.onpointerdown=e=>{if(e.button===0){e.preventDefault();fn()}};
 el.onclick=e=>{if(!e.detail)fn()};
}
instantButton(attackKey,()=>ruinAttack());
instantButton(guardKey,battleHeavy);
instantButton(battleSpellKeys[0],()=>{const id=battleState().spells[0];if(id)battleCast(id)});
const skillGear=document.createElement('button');skillGear.id='skillGear';skillGear.textContent='스킬 장착';actionBar.append(skillGear);
skillGear.onclick=()=>{if(coreCombat()){coreToast('전투가 끝나면 교체할 수 있어요');return}battleSkillPanel()};
window.addEventListener('blur',()=>{battleHeld=false;});
const battleBaseStep=stepRuin;stepRuin=function(dt){const f=ruinActive();if(!f)return false;const was=ruinCombat.move;const result=battleBaseStep(dt);if(battleGuard&&!ruinCombat.move){const clip=battleClips?.Melee_Blocking??battleClips?.Melee_Block;if(clip){if(playerRig.current?.getClip()!==clip){const a=playerRig.mixer.clipAction(clip);a.reset().setLoop(T.LoopRepeat,Infinity).setEffectiveTimeScale(1).setEffectiveWeight(1).play();a.crossFadeFrom(playerRig.current,.08,false);playerRig.current=a;}playerRig.mixer.update(dt);}return true;}return result;};
function battleTick(dt){if(coreModal||coreBusy||transitionTimer||document.hidden){battleGuard=false;return;}dropTick(dt);battleClock+=dt;battleShield=Math.max(0,battleShield-dt);battleShotTick(dt);for(let i=battleEffects.length-1;i>=0;i--){const q=battleEffects[i];q.t-=dt;if(q.t<=0){battleHide(q.fx);battleEffects.splice(i,1);}else{q.fx.material.opacity=q.t/q.max;const size=q.size*(1+.5*(1-q.t/q.max));q.fx.scale.set(size,size,1);}}battleCompanions(dt);battleUIElapsed+=dt;if(battleUIElapsed<.12)return;battleUIElapsed=0;const f=ruinActive(),b=battleState();actionBar.hidden=!f;r13SyncSpells();guardKey.disabled=core.st<12;
guardKey.textContent=b.swordSkill==='cleave'?'전방 참격':'회전 베기';guardKey.dataset.cut=b.swordSkill;for(const [k,el] of battleSpellKeys.entries()){const d=battleMagic.find(x=>x.id===b.spells[k]);el.hidden=!f||!d||!battleSpellAllowed(d);if(!el.hidden){el.textContent=d.name;el.disabled=(!arcPreview()&&core.mp<d.mp)||battleCooldown[d.id]>battleClock;}}const n=countItem(core.inventory,b.potion);potionKey.hidden=!f||!n;if(!potionKey.hidden){potionKey.textContent=ITEM_DATA[b.potion].name+' '+n;potionKey.disabled=b.potionUntil>battleAbs();}pickKey.hidden=!f||!(b.loot[f.id]??[]).some(x=>distanceFromHero(x)<1.8&&direct(player,x,.06,f));petKey.hidden=!(life().flags.slime||life().main>8);if(!petKey.hidden){petKey.textContent=`뿌뿌 ${b.petBag.length}/${battlePetCap()}`;petKey.disabled=coreCombat();}}
function battlePetPanel(){if(!lifeOpen('pet','뿌뿌'))return;const b=battleState();lifeHTML(`<div class="life-list">${b.petBag.map((x,k)=>`<div class="life-row"><span>${htmlSafe(itemLabel(x))} ×${x.n}</span>${lifeBtn('가방으로','petTake:'+k)}</div>`).join('')||'<p>뿌뿌!</p>'}</div>${lifeBtn('모두 받기','petAll')}`);}
function battleHirePanel(){if(!lifeOpen('hire','용병 계약'))return;const b=battleState(),t=Math.max(1,Math.min(5,Math.ceil(life().main/9))),price=100+45*t;lifeHTML(b.hire?`<h2>${htmlSafe(npcName(b.hire.id))}</h2><p>${Math.max(0,Math.ceil((b.hire.until-battleAbs())/60))}시간 남음</p>${lifeBtn('계약 종료','hireEnd')}`:[17,18,19].map(i=>`<div class="life-row"><span>${htmlSafe(npcName(i))}</span><b>${price} G</b>${lifeBtn('고용','hireOne:'+i,core.gold<price)}</div>`).join(''));}
const battlePrevNpcAfter=npcAfter;npcAfter=function(n){if(n!==2||life().main<=8)return battlePrevNpcAfter(n);if(!lifeOpen('npc',npcName(n)))return;lifeHTML(`${cgDialogue('티라',battleState().hire?'동행 중인 친구는 잘해 주고 있니?':'혼자 내려가면 고생이지. 요즘 손이 비는 모험가들이 있어. 같이 가 볼래?')}<div class="life-dialog-footer">${lifeBtn('용병 계약','hire')}${stockFor(npcName(n)).length?lifeBtn('거래','shop'):''}${openOrders(npcName(n)).length?lifeBtn('주문','orders'):''}${lifeBtn('헤어지기','close')}</div>`);};
function battleSkillPanel(){if(!lifeOpen('battleSkills','스킬 장착'))return;r13SyncSpells();const b=battleState();
 const row=(name,act,on)=>'<div class="life-row"><span>'+name+'</span>'+lifeBtn(on?'장착 중':'장착',act,on)+'</div>';
 lifeHTML('<h3>검 스킬 · 하나 선택</h3>'+row('회전 베기 · 주변 전체','bladePick:spin',b.swordSkill==='spin')+row('전방 참격 · 넓은 부채꼴','bladePick:cleave',b.swordSkill==='cleave')+'<h3>마법 · 하나 선택</h3>'+(battleMagic.filter(battleSpellAllowed).map(d=>row(d.name+(arcPreview()?'':' · MP '+d.mp),'magicPick:'+d.id,b.spells[0]===d.id)).join('')||'속성을 부여한 검을 장착하세요.')+`<h3>소모품</h3>${core.inventory.filter(x=>['P69','P70'].includes(x.id)||/HP\s*\d+|MP\s*\d+/.test(ITEM_DATA[x.id].effect??'')).map(x=>`<div class="life-row"><span>${htmlSafe(itemLabel(x))} ×${x.n}</span>${lifeBtn('선택','potionSlot:'+x.id,b.potion===x.id)}</div>`).join('')}`);}
const battlePrevRenderBag=renderBag;renderBag=function(mode='bag'){battlePrevRenderBag(mode);if(lifeView===mode){const nav=lifeContent.querySelector('.life-tabs');if(nav)nav.insertAdjacentHTML('beforeend',lifeBtn('전투 준비','battleSkills'));}};
// Inlay: same slot and recipe tier; replace, not stack.
function battleEnchantChoice(k,id,tier){const x=core.equipment[k],d=enchantData[id],i=ITEM_DATA[x?.id],t=tier+2,gate=[24,29,42][tier-1],powder=['P56','P86','P104'][tier-1];if(!x||!d||!i||d.slot!==k||i.t<t||!r13Gate(gate,[35,55,75][tier-1])||core.gold<120*t)return false;const next=cloneBag(core.inventory);if(!takeStack(next,powder,2)||!takeStack(next,d.mat,1))return false;core.inventory=next;core.gold-=120*t;x.enchant=id;x.enchantLevel=tier;return true;}
renderEnhance=function(){if(!lifeOpen('enhance','장비 강화'))return;let html='';for(const [k,x] of Object.entries(core.equipment)){const i=ITEM_DATA[x.id];if(!['weapon','head','body','feet'].includes(k))continue;const level=x.plus??0,mat=enhanceMat[i.t],n=[1,1,2,2,3][level],price=45*i.t*(level+1);html+=`<div class="life-row"><span>${htmlSafe(itemLabel(x))}</span>${level<5?`<small>${ITEM_DATA[mat].name} ×${n} · ${price} G</small>${lifeBtn('강화','upgrade:'+k,countItem(core.inventory,mat)<n||core.gold<price)}`:'<b>MAX</b>'}</div>`;for(const [id,d] of Object.entries(enchantData))if(d.slot===k)for(let t=1;t<=3;t++){const gate=[24,29,42][t-1],p=['P56','P86','P104'][t-1];if(i.t<t+2||!r13Gate(gate,[35,55,75][t-1]))continue;html+=`<div class="life-row"><span>${d.name} ${['I','II','III'][t-1]}</span><small>${ITEM_DATA[p].name} ×2 · ${ITEM_DATA[d.mat].name} · ${120*(t+2)} G</small>${lifeBtn('인챈트','battleEnchant:'+k+','+id+','+t,countItem(core.inventory,p)<2||countItem(core.inventory,d.mat)<1||core.gold<120*(t+2))}</div>`;}}lifeHTML(html||'<p>강화할 장비가 없습니다.</p>');};
const battlePrevAction=lifeAction;lifeAction=function(a,k){const b=battleState();if(a==='battleSkills')return battleSkillPanel();if(a==='bladePick'||a==='magicPick'){
 if(a==='bladePick')b.swordSkill=k==='cleave'?'cleave':'spin';
 else if(battleMagic.some(d=>d.id===k&&battleSpellAllowed(d)))b.preferredSpell=k;
 r13SyncSpells();return battleSkillPanel();}if(a==='potionSlot'){if(ITEM_DATA[k]&&countItem(core.inventory,k))b.potion=k;return battleSkillPanel();}if(a==='hire')return battleHirePanel();if(a==='hireOne'){if(!battleHire(+k))coreToast('고용비 부족');return battleHirePanel();}if(a==='hireEnd'){battleDismiss();return battleHirePanel();}if(a==='petTake'||a==='petAll'){const indices=a==='petAll'?b.petBag.map((_,i)=>i).reverse():[+k];for(const i of indices){const x=b.petBag[i];if(x&&gainItem(x.id,x.n,x.q))b.petBag.splice(i,1);}return battlePetPanel();}if(a==='battleEnchant'){const [slot,id,t]=k.split(',');if(!battleEnchantChoice(slot,id,+t))coreToast('재료 또는 골드 부족');return renderEnhance();}return battlePrevAction(a,k);};
function battleValidate(s){const b=s.life?.flags?.battle;if(!b)return;const fail=()=>{throw Error('전투 저장 데이터가 올바르지 않습니다.');},num=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max,validItem=x=>ITEM_DATA[x?.id]&&Number.isInteger(x.n)&&x.n>=1&&x.n<=stackCap(ITEM_DATA[x.id])&&Number.isInteger(x.q)&&x.q>=0&&x.q<=100;for(const [zone,record] of Object.entries(s.life.flags.wildFields??{})){
 if(!wildZones.has(zone)||!record||!num(record.until,0,Number.MAX_SAFE_INTEGER)||!Array.isArray(record.down)||record.down.length>54||!record.down.every(k=>typeof k==='string'&&String(+k)===k&&Number.isInteger(+k)&&+k>=0&&+k<54))fail();
 if(!Array.isArray(record.drops)||record.drops.length>100000||!record.drops.every(x=>validItem(x)&&['A17','A22'].includes(x.id)&&num(x.x,-200,200)&&num(x.z,-200,200)))fail();
}
if(!b.floors||!b.loot||!Array.isArray(b.petBag)||b.petBag.length>[12,18,24,24][s.life.workshop-1]||!b.petBag.every(validItem)||!Array.isArray(b.spells)||b.spells.length>5||!b.spells.every(id=>battleMagic.some(d=>d.id===id))||!ITEM_DATA[b.potion]||!num(b.serial,0,1e12)||!num(b.deviceUntil,0,2e9)||!num(b.potionUntil,0,2e9))fail();for(const [id,rows] of Object.entries(b.floors)){if(id!=='dungeon'&&!battleFloors[id]||!rows||typeof rows!=='object'||Object.keys(rows).length>13)fail();for(const [key,v] of Object.entries(rows))if(!/^(?:[0-9]|1[01]|boss)$/.test(key)||!v||!num(v.hp,0,1845)||!num(v.deadDay,0,s.day))fail();}for(const [id,items] of Object.entries(b.loot)){if(id!=='dungeon'&&!battleFloors[id]||!Array.isArray(items)||items.length>100000)fail();for(const x of items)if(!validItem(x)||!num(x.x,-200,200)||!num(x.z,-200,200)||!/^loot\d+$/.test(x.key))fail();}if(b.hire&&(![17,18,19].includes(b.hire.id)||!num(b.hire.until,0,2e9)||!num(b.hire.hp,0,b.hire.max)||!num(b.hire.max,1,200)||!num(b.hire.price,0,325)||typeof b.hire.departed!=='boolean'))fail();}
function battleHitAlly(e,f){const h=battleState().hire,a=battleAlly;if(!h||!a||!a.group.visible||h.hp<=0)return false;const dx=a.x-e.x,dz=a.z-e.z,d=Math.hypot(dx,dz);if(d>=distanceFromHero(e)||d>e.type.range||Math.sin(e.heading)*dx+Math.cos(e.heading)*dz<.3*d||!direct(e,a,.08,f))return false;h.hp=Math.max(0,h.hp-Math.max(1,Math.round(e.type.atk*.68)));battleFlash(a.x,a.z,.8,'#f7a58f',.15,.4);if(h.hp<=0)coreToast(npcName(h.id)+' · 전투 불능');return true;}

const PERSONAL_DATA=/*DATA:personal*/null;
const HIDDEN_DATA=/*DATA:hidden*/null;
