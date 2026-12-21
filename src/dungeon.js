async function buildRuin(){
 const f={id:'dungeon',plan:{label:'이끼 낀 회랑',sky:'#171f20',fog:[21,62]},offset:ruinOffset,
  group:new T.Group(),blockers:[],occluders:[],sources:new Map(),unit:.86,height:()=>0,cells:new Map(),animals:[],enemies:[],lights:[],
  bounds:{minX:-25,maxX:35,minZ:-25,maxZ:31}};
 f.walkable=(x,z)=>ruinCell(f,x,z);
 f.group.name='옛길 던전 · B01';f.group.visible=false;
 await Promise.all([...Object.keys(vaultAssets),'fernBush'].map(async id=>{
  const source=await model(id),a=dimensions(source);source.updateWorldMatrix(true,true);
  f.sources.set(id,{scene:source,size:a.size,groundCenter:new T.Vector3(a.center.x,a.box.min.y,a.center.z)});
 }));
 const [melee,adv,general,movement,swordAsset]=await Promise.all([load('d-melee'),load('d-dodge'),load('general'),load('move'),model('prop-sword')]);
 const all=[...melee.animations,...adv.animations,...general.animations,...movement.animations];
 heroClips=chooseClips(all,{cut0:'Melee_1H_Attack_Slice_Horizontal',cut1:'Melee_1H_Attack_Slice_Diagonal',cut2:'Melee_1H_Attack_Chop',roll:'Crouching',fall:'Death_A',hit:'Hit_A'});
 ruinArchitecture(f,await ruinStoneTexture());
 f.navigation=makeNavigation(f);
 const weapon=swordAsset.clone(true),a=dimensions(weapon);
 weapon.scale.setScalar(1.14/a.size.length());weapon.position.set(0,-.012,0);
 const hand=playerRig.skin.getObjectByName('handslotr')??playerRig.skin.getObjectByName('handr');
 if(!hand)throw Error('Sword socket missing');
 if(!ruinSword){ruinSword=new T.Group();ruinSword.rotation.set(0,0,-.53);ruinSword.visible=false;ruinSword.add(weapon);hand.add(ruinSword);}
 const standards=chooseClips(all,{idle:'Idle_A',walk:'Walking_A',strike:'Melee_1H_Attack_Slice_Horizontal',fall:'Death_A',hit:'Hit_A'});
 for(const list of ruinEncounter)for(const [kind,x,z] of list){
  const type=ruinKinds[kind],loaded=await load(type.asset),skin=loaded.scene;
  const motions=kind==='bone'?standards:chooseClips(loaded.animations,{idle:'Idle',walk:'Walk',strike:'Bite_Front',fall:'Death',hit:'HitRecieve'});
  const g=new T.Group(),a=dimensions(skin);g.add(skin);g.scale.setScalar(type.size/a.size.y);skin.position.sub(new T.Vector3(a.center.x,a.box.min.y,a.center.z));
  const enemy=makeActor({kind,type,hp:type.hp,x,z,home:{x,z},heading:0,steps:[],speed:type.speed,nextHit:.45,mode:'free',clock:0}, {group:g,skin},motions);
  enemy.motions=motions;
  if(kind==='bone'){
   const socket=skin.getObjectByName('handslotr')??skin.getObjectByName('handr');
   if(socket){const blade=weapon.clone(true);blade.rotation.set(Math.PI/2,0,Math.PI/2);socket.add(blade);}
  }
  const warn=new T.Mesh(new T.RingGeometry(.87,1,38),new T.MeshBasicMaterial({color:'#f69759',side:T.DoubleSide,transparent:true,opacity:.64,depthWrite:false}));
  warn.rotation.x=-Math.PI/2;warn.position.y=.048;warn.visible=false;enemy.warning=warn;
  g.name=kind;f.group.add(g,warn);display(enemy);f.enemies.push(enemy);
 }
 fieldRoot.add(f.group);fields.set(f.id,f);if(core.world.dungeon)coreApplyRuin(f);return f;
}
function ruinDamage(enemy,scale=1){return battleFormula(enemy,scale,'sword');}
function ruinAttack(aim=null){
 const f=ruinActive();if(!f||transitionTimer||coreModal||coreBusy||lifeAnimation||ruinCombat.hp<=0)return;
 if(ruinCombat.move){if(ruinCombat.move.kind==='strike'&&ruinCombat.move.total-ruinCombat.move.elapsed<=.25)ruinCombat.queued=true;return;}
 const live=f.enemies.filter(e=>e.hp>0&&direct(player,e,.08,f)).sort((a,b)=>distanceFromHero(a)-distanceFromHero(b));
 const enemy=aim&&live.includes(aim)?aim:live.find(e=>distanceFromHero(e)<=2.65);
 if(enemy&&distanceFromHero(enemy)>1.82){
  const d=distanceFromHero(enemy),point={x:enemy.x+(player.x-enemy.x)*1.24/d,z:enemy.z+(player.z-enemy.z)*1.24/d};
  const steps=route(player,point,f);
  if(steps.length){player.steps=steps;ruinCombat.target=enemy;return;}
  if(aim)return;
 }
 ruinCombat.target=null;player.steps=[];
 if(enemy)player.heading=Math.atan2(enemy.x-player.x,enemy.z-player.z);
 const chain=ruinCombat.chainTime>0?ruinCombat.chain:0;
 const clip=heroClips['cut'+chain];
 const total=[.32,.35,.48][chain],contact=[.13,.15,.19][chain];
 ruinCombat.move={kind:'strike',elapsed:0,contact,total,chain,damage:[1,1.05,1.35][chain]};
 animateOnce(playerRig,clip,.052);ruinCombat.chain=(chain+1)%3;ruinCombat.chainTime=total+.70;
}
function distanceFromHero(e){return Math.hypot(e.x-player.x,e.z-player.z);}
function poseTime(t,keys){
 for(let i=2;i<keys.length;i+=2)if(t<=keys[i])return T.MathUtils.lerp(keys[i-1],keys[i+1],(t-keys[i-2])/(keys[i]-keys[i-2]));
 return keys.at(-1);
}
function sampleHero(seconds){
 const action=playerRig.current;
 action.setEffectiveTimeScale(0);
 action.time=T.MathUtils.clamp(seconds,0,action.getClip().duration-.001);
}
function dodgeHeading(){
 const x=stick.x+Number(pressKeys.has('d')||pressKeys.has('arrowright'))-Number(pressKeys.has('a')||pressKeys.has('arrowleft'));
 const z=stick.y+Number(pressKeys.has('s')||pressKeys.has('arrowdown'))-Number(pressKeys.has('w')||pressKeys.has('arrowup'));
 if(Math.hypot(x,z)<.1)return player.heading;
 const off=activeField?.offset??fieldOffset;
 return Math.atan2(-off.x,-off.z)+r13Yaw+Math.atan2(-x,-z);
}
const dashDistance=(t,total)=>2.247*poseTime(t*.42/total,[0,0,.065,.07,.12,.23,.22,.65,.28,.84,.36,.97,.42,1]);
let recoil=null;
function startRecoil(enemy){
 const angle=enemy?Math.atan2(player.x-enemy.x,player.z-enemy.z):player.heading+Math.PI;
 recoil={age:0,angle,power:battleGuard?.07:.23};
}
function fightPose(a){
 if(a.kind==='strike'&&!a.heavy){
  const hit=[.252,.384,.565][a.chain],len=playerRig.current.getClip().duration;
  sampleHero(poseTime(a.elapsed,[0,0,a.contact*.69,hit*.69,a.contact,hit,a.contact+.064,hit+.108,a.total,len]));
 }else if(a.kind==='hurt')sampleHero(poseTime(a.elapsed,[0,0,.055,.11,.125,.21,.26,.63]));
 else if(a.kind==='roll')sampleHero(poseTime(a.elapsed*.42/a.total,[0,0,.1,.12,.27,.32,.42,.4]));
}
function combatOffset(dt){
 const g=playerRig.group,a=ruinCombat.move;
 if(a?.kind==='strike'){
  const push=poseTime(a.elapsed,[0,0,a.contact*.62,-.045,a.contact,.21,a.contact+.05,.22,a.total,0]);
  g.position.x+=Math.sin(player.heading)*push;g.position.z+=Math.cos(player.heading)*push;
 }
 if(recoil){
  recoil.age+=dt;
  const d=recoil.power*poseTime(recoil.age,[0,0,.052,1,.115,.68,.21,0]);
  g.position.x+=Math.sin(recoil.angle)*d;g.position.z+=Math.cos(recoil.angle)*d;
  if(recoil.age>=.21)recoil=null;
 }
}
const workCurves={
 Pickaxing:[0,1.41,.31,1.79,.48,1.96,.57,2.10,.66,2.19,.78,3.04,1,3.27],
 Chopping:[0,.83,.35,1.22,.46,1.33,.57,1.71,.68,1.83,1,2.16],
 Digging:[0,0,.57,.48,.81,.86,1,1.4],
 PickUp:[0,0,.33,.305,.57,.60,.8,.92,1,1.3],
 Working_A:[0,0,.57,.71,1,1.5]
};
function workPose(a,dt){
 const r=a.choreo,n=r.node,t=Math.min(1,(a.elapsed+dt)/a.duration)*r.count;
 const phase=t-Math.min(r.count-1,Math.floor(t));
 const time=poseTime(phase,workCurves[r.name]);
 sampleHero(r.name==='Chopping'?time%playerRig.current.getClip().duration:time);
 if(t>=r.done+.57){
  r.done++;r.pulse=.19;
  const mine=n.skill==='mine',wood=n.skill==='wood',dist=Math.min(Math.hypot(n.x-player.x,n.z-player.z),mine||wood?1.05:.78);
  const x=player.x+Math.sin(player.heading)*dist,z=player.z+Math.cos(player.heading)*dist;
  battleFlash(x,z,areaHeight(x,z)+(wood?.62:mine?.45:.24),mine?0xffce77:wood?0xf3ac68:0xacef89,.14,mine?.2:.12);
 }
 if(r.base&&n.mesh){
  r.pulse=Math.max(0,r.pulse-dt);
  const wave=Math.sin(r.pulse/.19*Math.PI*2)*r.pulse/.19;
  n.mesh.rotation.z=r.base.z+wave*(n.skill==='wood'?.028:.07);
  if(t>=r.count)n.mesh.rotation.z=r.base.z;
 }
}

function ruinDodge(){
 if(!ruinActive()||transitionTimer||coreModal||coreBusy||lifeAnimation||ruinCombat.hp<=0||ruinCombat.st<16||ruinCombat.move?.kind==='roll')return;battleGuard=false;
 if(ruinCombat.move?.kind==='fall'||ruinCombat.move?.kind==='hurt')return; if(ruinCombat.move?.kind==='strike'&&ruinCombat.move.chain===2&&ruinCombat.move.elapsed<ruinCombat.move.contact)return;
 player.heading=dodgeHeading();ruinCombat.st-=16;coreStDelay=1.25;ruinCombat.move={kind:'roll',total:.50,elapsed:0};ruinCombat.target=null;ruinCombat.queued=false;player.steps=[];
 animateOnce(playerRig,heroClips.roll,.042);
}
attackKey.onclick=()=>ruinAttack();dodgeKey.onpointerdown=e=>{if(e.button===0)ruinDodge();};dodgeKey.onclick=e=>{if(!e.detail)ruinDodge();};
shortcutKey.onclick=()=>{const f=ruinActive(),gate=f?.shortcut;if(!gate||gate.open||!canOpenShortway(f))return;
 gate.open=true;gate.model.visible=false;f.blockers.splice(f.blockers.indexOf(gate),1);f.navigation=makeNavigation(f);shortcutKey.hidden=true;
};
function canOpenShortway(f){return !!f.shortcut&&!f.shortcut.open&&player.z<.25&&Math.hypot(player.x-f.shortcut.x,player.z-f.shortcut.z)<2.25;}
function dungeonClick(ray){
 const f=ruinActive();if(!f)return false;
 const rayNear=new T.Vector3();let best=null,depth=Infinity;
 for(const e of f.enemies){
  if(e.hp<=0||distanceFromHero(e)>13||!direct(player,e,.08,f))continue;
  const p=new T.Vector3(e.x,e.type.size*.51,e.z);
  ray.ray.closestPointToPoint(p,rayNear);
  if(rayNear.distanceTo(p)>.55)continue;
  const d=rayNear.distanceTo(ray.ray.origin);if(d<depth){best=e;depth=d;}
 }
 if(best){ruinAttack(best);return true;}ruinCombat.target=null;return false;
}
function ruinEntry(from,to){
 const inside=to==='dungeon'||deepById.has(to)||!!minePlans[to];
 const underground=to==='dungeon';
 daylight.intensity=inside?(underground?1.35:1.55):2.10;sun.intensity=minePlans[to]?.49:inside?.92:2.38;skyBounce.intensity=inside?.33:.47;
 if(to==='shadePath'){daylight.intensity=1.99;sun.intensity=1.80;skyBounce.intensity=.47;}
 if(to==='shadeHunt'){daylight.intensity=2.13;sun.intensity=2.18;skyBounce.intensity=.44;}
 if(to==='shadeDepth'){daylight.intensity=1.71;sun.intensity=1.27;skyBounce.intensity=.45;}
 if(from==='dungeon'||deepById.has(from)||underground||deepById.has(to)){if(to==='village'&&battleState().hire?.departed)battleState().hire=null;
  actionBar.hidden=!ruinActive();if(ruinSword)ruinSword.visible=!!ruinActive();battleResetTransient();
  Object.assign(ruinCombat,{move:null,target:null,queued:false,chain:0,chainTime:0,hurt:0});
  if(to==='dungeon'){shortcutKey.hidden=true;}
  if(from==='dungeon')fields.get('dungeon').enemies.forEach(e=>{e.warning.visible=false;if(e.hp>0){e.mode='free';e.nextHit=.40;}});
 }
}
function hitRuinEnemy(e,amount){
 const wasAlive=e.hp>0;e.hp=Math.max(0,e.hp-amount);if(wasAlive&&!e.hp){battleDeath(e);coreRender(true);}if(e.hp>0&&['boss','elite'].includes(BATTLE_DATA[e.cid]?.rank))return;e.steps=[];e.warning.visible=false;
 e.mode=e.hp?'stagger':'dead';e.clock=e.hp?.23:1.09;
 animateOnce(e,e.hp?e.motions.hit:e.motions.fall,.045);
}
function ruinWarn(e){
 const r=e.type.range;
 if(e.kind==='thorn'){
  e.warning.position.set(e.x+Math.sin(e.heading)*r*.52,.052,e.z+Math.cos(e.heading)*r*.52);
  e.warning.rotation.set(-Math.PI/2,0,e.heading);e.warning.scale.set(.56,r*.62,1);
 }else{e.warning.position.set(e.x,.052,e.z);e.warning.scale.set(r,r,1);}
 e.warning.visible=false;
}
function ruinEnemyTurn(f,e,dt,attackSlots){
 if(!e.group.visible)return;
 if(e.mode==='dead'){e.mixer.update(dt);if((e.clock-=dt)<=0)e.group.visible=false;return;}
 const d=distanceFromHero(e);
 if(e.mode==='strike'||e.mode==='stagger'){
  e.mixer.update(dt);e.clock-=dt;
  if(e.mode==='strike'&&!e.hit&&e.clock<=.32){
   e.hit=true;e.warning.visible=false;
   const dx=player.x-e.x,dz=player.z-e.z;
   const along=dx*Math.sin(e.heading)+dz*Math.cos(e.heading);
   const across=Math.abs(dx*Math.cos(e.heading)-dz*Math.sin(e.heading));
   const caught=e.kind==='thorn'?along>-.12&&along<=e.type.range&&across<.74:d<=e.type.range&&(e.kind==='mushroom'||along>=.03);
   if(!battleHitAlly(e,f)&&caught&&direct(e,player,.07,f))ruinHitHero(e.type.atk,e);
  }
  if(e.clock<=0){e.mode='free';e.nextHit=.83;}
  return;
 }
 e.nextHit-=dt;
 const inRoom=Math.hypot(player.x-e.home.x,player.z-e.home.z)<8.3;
 if(!inRoom&&d>13.5)return;
 const target=inRoom&&ruinCombat.hp>0?player:e.home;
 const dx=target.x-e.x,dz=target.z-e.z,len=Math.hypot(dx,dz);
 const reach=e.kind==='thorn'?2.37:e.type.range*.92;
 let moving=false;
 if(inRoom&&d<reach&&e.nextHit<=0&&attackSlots>0&&ruinCombat.hp>0&&direct(e,player,.11,f)){
  e.heading=Math.atan2(dx,dz);e.mode='strike';e.clock=e.type.wind+.32;e.hit=false;
  animateOnce(e,e.motions.strike);ruinWarn(e);display(e);return;
 }
 if(len>(inRoom?reach*.78:.20)){
  const beforeX=e.x,beforeZ=e.z;
  const crowded=f.enemies.some(a=>a!==e&&a.hp>0&&Math.hypot(e.x+dx/len*.42-a.x,e.z+dz/len*.42-a.z)<.59);
  if(!crowded)slide(e,dx/len*e.speed*dt,dz/len*e.speed*dt,.22,f);
  moving=Math.hypot(e.x-beforeX,e.z-beforeZ)>.001;
  turnActor(e,dx,dz,dt);
 }else if(len>.02)turnActor(e,dx,dz,dt);
 display(e);animateActor(e,moving,dt);
}
function ruinHitHero(amount,enemy=null){
 const a=ruinCombat.move;
 if(ruinCombat.hp<=0||ruinCombat.hurt>0||a?.kind==='roll'&&a.elapsed>=.10&&a.elapsed<=.28)return;
 ruinCombat.hp=Math.max(0,ruinCombat.hp-battleIncoming(amount,enemy));coreRender(true);ruinCombat.hurt=.42;if(ruinCombat.hp>0)startRecoil(enemy);
 if(!ruinCombat.hp){player.steps=[];ruinCombat.target=null;ruinCombat.move={kind:'fall',elapsed:0,total:1.73};animateOnce(playerRig,heroClips.fall);}
 else if(!a&&!ruinCombat.move){ruinCombat.move={kind:'hurt',elapsed:0,total:.26};animateOnce(playerRig,heroClips.hit,.032);}
}
function stepRuin(dt){
 const f=ruinActive();if(!f)return false;
 shortcutKey.hidden=!canOpenShortway(f);
 ruinCombat.hurt=Math.max(0,ruinCombat.hurt-dt);coreStDelay=Math.max(0,coreStDelay-dt);if(!coreStDelay)ruinCombat.st=Math.min(coreStats().st,ruinCombat.st+dt*14);
 ruinCombat.chainTime-=dt;
 const a=ruinCombat.move;
 if(a){
  const old=a.elapsed;a.elapsed+=dt;
  if(a.kind==='roll')slide(player,Math.sin(player.heading)*(dashDistance(a.elapsed,a.total)-dashDistance(old,a.total)),Math.cos(player.heading)*(dashDistance(a.elapsed,a.total)-dashDistance(old,a.total)),.26,f);
  if(a.kind==='strike'&&old<a.contact&&a.elapsed>=a.contact){
   swordImpact(a,f);
  }
  fightPose(a);playerRig.mixer.update(dt);
  if(a.elapsed>=a.total){
   ruinCombat.move=null;
   if(a.kind==='fall'){const m=coreStats();core.hp=Math.floor(m.hp*.5);core.mp=Math.floor(m.mp*.3);core.st=Math.floor(m.st*.35);coreAdvance(60,true);battleReturn();return true;}
   if(ruinCombat.queued){ruinCombat.queued=false;ruinAttack();}
  }
 }else if(ruinCombat.target&&!player.steps.length){const e=ruinCombat.target;ruinCombat.target=null;if(e.hp>0&&distanceFromHero(e)<=2.4)ruinAttack(e);}
 let slots=2-f.enemies.filter(e=>e.mode==='strike').length;
 for(const e of f.enemies){const old=e.mode;ruinEnemyTurn(f,e,dt,slots);if(old!=='strike'&&e.mode==='strike')slots--;}
 return !!a||!!ruinCombat.move;
}
window.addEventListener('keydown',e=>{
 if(!ruinActive()||e.repeat)return;
 if(e.code==='Space'){e.preventDefault();ruinAttack();}
 else if(e.code==='ShiftLeft'||e.code==='ShiftRight'){e.preventDefault();ruinDodge();}
});

// Cell coordinates are authored per floor. Each rectangle contributes to one contiguous silhouette.
const deepPlans=[
 {name:'무너진 예배당',look:'chapel',stone:'#aca19a',wall:'#bdb0ab',sky:'#24232c',light:'#ffd6a9',front:-3,back:8,anchor:[0,1],
  rooms:[[-5,0,10,16],[-4,0,6,10],[-8,7,-3,6],[-14,-8,-1,4],[7,12,0,5],[1,8,-10,-3],[6,10,-16,-10],[-7,-2,-8,-3]]},
 {name:'오래된 채굴 통로',look:'mine',stone:'#827462',wall:'#9a8069',sky:'#27221e',light:'#ffd08e',front:9,back:-9,anchor:[3,2],
  rooms:[[7,12,9,16],[2,12,7,10],[-2,6,0,8],[6,14,2,6],[-8,-2,2,5],[-10,-3,-6,2],[-13,-7,-10,-5],[-11,-7,-16,-10],[-6,2,-9,-5]]},
 {name:'붉은 회랑',look:'red',stone:'#986d60',wall:'#ac796d',sky:'#2c2024',light:'#ffaf87',front:0,back:0,anchor:[0,-2],
  rooms:[[-3,3,8,16],[-9,9,2,8],[-13,-7,-5,3],[7,13,-5,3],[-8,8,-9,-4],[-3,3,-16,-9],[-2,2,-5,3],[-13,-8,-12,-7],[8,13,-12,-7]]},
 {name:'서리 수로',look:'frost',stone:'#89a9af',wall:'#8dabbc',sky:'#1a303a',light:'#bdefff',front:-9,back:8,anchor:[0,2],
  rooms:[[-12,-6,9,16],[-12,-7,0,9],[-9,10,-3,5],[-4,2,5,10],[6,13,-10,0],[-8,-2,-10,-3],[-11,-5,-8,-3],[5,10,-16,-10]]},
 {name:'마나 교차점',look:'mana',stone:'#8981a6',wall:'#a5a1c5',sky:'#211d38',light:'#dcb9ff',front:5,back:-7,anchor:[0,0],
  rooms:[[2,8,10,16],[1,7,5,10],[-7,7,-5,5],[-14,-7,-2,3],[7,14,-3,2],[-12,-6,-10,-5],[-9,-5,-16,-10],[-4,4,-12,-5],[4,10,-11,-7]]},
 {name:'수정 동굴',look:'crystal',stone:'#738d9e',wall:'#8095a1',sky:'#162631',light:'#91eeff',front:0,back:6,anchor:[-3,1],
  rooms:[[-3,3,10,16],[-4,2,5,10],[-11,4,-3,5],[-15,-10,-2,1],[4,12,-7,2],[-8,-2,-10,-3],[-12,-7,-12,-6],[1,9,-13,-7],[4,8,-16,-13]]},
 {name:'유리나무 숲',look:'glass',stone:'#788d84',wall:'#839e8f',sky:'#172b28',light:'#adeccc',front:0,back:0,anchor:[0,0],
  rooms:[[-4,4,10,16],[-12,-2,5,11],[2,12,5,11],[-13,13,-5,5],[-12,-3,-11,-5],[3,12,-11,-5],[-6,6,-13,-10],[-3,3,-16,-13]]},
 {name:'깊은 돌문',look:'gate',stone:'#7f8382',wall:'#a1a7a1',sky:'#161d23',light:'#eec78d',front:9,back:-8,anchor:[-1,1],
  rooms:[[6,12,9,16],[5,11,5,9],[-7,11,-4,5],[-13,-7,-2,3],[-14,-8,-9,-2],[-2,5,-10,-4],[5,12,-9,-5],[-11,-5,-13,-9],[-11,-6,-16,-13],[-9,-2,-11,-9]]},
 {name:'오래된 시설 외곽',look:'facility',stone:'#8a9695',wall:'#9facad',sky:'#1d2b31',light:'#aad9d7',front:-8,back:8,anchor:[-1,1],
  rooms:[[-11,-5,10,16],[-12,-5,4,10],[-11,10,-1,5],[-3,3,5,11],[-13,-5,-9,-1],[-5,10,-9,-4],[10,14,-10,-3],[5,11,-16,-9]]},
 {name:'기록실',look:'archive',stone:'#748387',wall:'#84979c',sky:'#172730',light:'#b4dae7',front:0,back:0,anchor:[0,1],
  rooms:[[-3,3,9,16],[-6,6,3,9],[-12,-6,-1,5],[6,12,-1,5],[-9,9,-10,3],[-3,3,-16,-10]]},
 {name:'저장고',look:'storage',stone:'#8b8c7c',wall:'#aaab95',sky:'#262b29',light:'#f0d09f',front:0,anchor:[0,0],
  rooms:[[-4,4,10,16],[-7,7,4,10],[-13,-7,-4,8],[7,13,-4,8],[-13,13,-9,4],[-10,10,-16,-9]]},
];
const deepId=n=>n===1?'dungeon':`b${String(n).padStart(2,'0')}`;
const deepById=new Map(deepPlans.map((p,i)=>[deepId(i+2),{...p,number:i+2}]));
trailLinks.dungeon.push({to:deepId(2),x:-8,z:-24.48,dx:0,dz:-1,width:1.45});
for(const [id,p] of deepById){
 const links=[{to:deepId(p.number-1),x:p.front*2,z:32.50,dx:0,dz:1,width:1.36}];
 if(p.back!==undefined)links.push({to:deepId(p.number+1),x:p.back*2,z:-32.50,dx:0,dz:-1,width:1.36});
 trailLinks[id]=links;
}
function deepStairs(f,link){
 const {x,z,dz}=link,angle=dz>0?Math.PI:0;
 const arc=ruinObject(f,'d-arch',x,z-dz*.20,0,3.65,angle);occlude(arc,{x,z,w:3.7,d:1.6,h:4.35},f.occluders);
 const tints=['#817d72','#6d6d65','#575d59','#474f50','#3c474b'];
 for(let i=0;i<tints.length;i++){
  const step=box(f.group,tints[i],2.82,.20+i*.12,.35,x,-.12-i*.063,z+dz*(i*.34-.48));
  step.name='돌계단 디딤판';
 }
 const light=new T.PointLight(dz>0?'#f2dfa6':'#b9d9e4',14,10,1.7);
 light.position.set(x+1.72,2.78,z-dz*1.3);f.lights.push(light);
}
function deepFloorTile(f,stone){
 const pts=[],uv=[],indices=[],skirt=[];
 for(const [i,j] of f.cells.values()){
  const x=i*2,z=j*2,base=pts.length/3;
  for(const [px,pz] of [[x-1,z-1],[x-1,z+1],[x+1,z+1],[x+1,z-1]]){
   pts.push(px,0,pz);uv.push((px+34)/70,(pz+34)/70);
  }
  indices.push(base,base+1,base+2,base,base+2,base+3);
  for(const [dx,dz] of [[0,-1],[-1,0],[1,0],[0,1]]){
   if(f.cells.has(ruinKey(i+dx,j+dz)))continue;
   const a=[x+dx-dz,0,z+dz+dx],b=[x+dx+dz,0,z+dz-dx];
   skirt.push(...a,...b,b[0],-.78,b[2],...a,b[0],-.78,b[2],a[0],-.78,a[2]);
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
 f.terrain=new T.Mesh(g,new T.MeshStandardMaterial({map:stone,color:f.plan.stone,roughness:.91,side:T.DoubleSide}));
 f.terrain.name='석재 바닥';f.group.add(f.terrain);
 const sides=new T.BufferGeometry();sides.setAttribute('position',new T.Float32BufferAttribute(skirt,3));sides.computeVertexNormals();
 f.group.add(new T.Mesh(sides,new T.MeshStandardMaterial({color:'#293033',side:T.DoubleSide,roughness:1})));
}
function floorCircle(f,x,z,r,edge,color,y=.017){
 const o=new T.Mesh(new T.RingGeometry(r-edge,r,64),new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.60,emissive:color,emissiveIntensity:.095}));
 o.position.set(x,y,z);o.rotation.x=-Math.PI/2;f.group.add(o);
}
function floorBand(f,x,z,w,d,color,y=.012){
 const vertices=[],indices=[];
 for(const [i,j] of f.cells.values()){
  const left=Math.max(i*2-1,x-w/2),right=Math.min(i*2+1,x+w/2);
  const near=Math.max(j*2-1,z-d/2),far=Math.min(j*2+1,z+d/2);
  if(left>=right||near>=far)continue;
  const start=vertices.length/3;
  vertices.push(left,y,near,left,y,far,right,y,far,right,y,near);
  indices.push(start,start+1,start+2,start,start+2,start+3);
 }
 if(!vertices.length)return;
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.setIndex(indices);geometry.computeVertexNormals();
 f.group.add(new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.72,side:T.DoubleSide,emissive:color,emissiveIntensity:.075})));
}
function deepShard(f,x,z,h,r,color,lean=0,y=0){
 const shape=new T.CylinderGeometry(r*.63,r, h*.72,5,1);shape.translate(0,h*.36,0);
 const tip=new T.ConeGeometry(r*.64,h*.28,5,1);tip.translate(0,h*.86,0);
 const material=new T.MeshStandardMaterial({color,metalness:.28,roughness:.23,emissive:color,emissiveIntensity:.22,flatShading:true});
 const cluster=new T.Group();cluster.add(new T.Mesh(shape,material),new T.Mesh(tip,material));cluster.rotation.z=lean;
 cluster.position.set(x,y,z);f.group.add(cluster);return cluster;
}
async function buildDeepFloor(id){
 const p=deepById.get(id);
 const f={id,plan:{...p,label:`지하 ${p.number}층 · ${p.name}`,fog:[22,60]},offset:new T.Vector3(7.3,16.7,13.1),
  group:new T.Group(),cells:new Map(),blockers:[],occluders:[],sources:new Map(),unit:.92,height:()=>0,animals:[],lights:[],
  bounds:{minX:-33,maxX:33,minZ:-33,maxZ:33}};
 f.walkable=(x,z)=>ruinCell(f,x,z);f.group.visible=false;
 const ids=['d-wall','d-parapet','d-broken','d-arch','d-column','d-rubble','d-crates','d-chest','d-chair','d-table','d-barrel','d-lantern','d-shelf','d-wood','d-gothic','d-scaffold','d-banner'];
 await Promise.all(ids.map(async id=>{
  const source=await model(id),a=dimensions(source);source.updateWorldMatrix(true,true);
  f.sources.set(id,{scene:source,size:a.size,groundCenter:new T.Vector3(a.center.x,a.box.min.y,a.center.z)});
 }));
 for(const [a,b,c,d] of p.rooms)for(let x=a;x<=b;x++)for(let z=c;z<=d;z++)f.cells.set(ruinKey(x,z),[x,z]);
 deepFloorTile(f,await ruinBaseTexture());
 const [cx,cz]=p.anchor.map(v=>v*2),placed=[],draw=[];
 const rand=rng(1024+p.number*287);
 function art(id,x,z,span,turn=0,tint='#ffffff',mode='span',solid=false,y=0){
  if(solid&&!f.walkable(x,z))return;
  const m=f.sources.get(id).size,den=mode==='width'?m.x:mode==='height'?m.y:Math.max(m.x,m.z),scale=span/den;
  draw.push({id,x,z,y,turn,tint,scale});
  if(solid){
   const c=Math.abs(Math.cos(turn)),s=Math.abs(Math.sin(turn));
   f.blockers.push({x,z,w:(m.x*c+m.z*s)*scale*.91,d:(m.z*c+m.x*s)*scale*.91,key:id});placed.push([x,z]);
   if(y===0)shadow(x,z,Math.max(.75,m.x*scale*1.49),Math.max(.75,m.z*scale*1.46),0,.007,f.group);
  }
  return y+m.y*scale;
 }
 function lamp(x,z,color=p.light,strength=20,y=2.65){
  const light=new T.PointLight(color,strength,10.5,1.65);light.position.set(x,y,z);f.lights.push(light);
 }
 function pairs(pts,id,span,tint,mode='span'){
  for(const [x,z,a=0] of pts)art(id,cx+x,cz+z,span,a,tint,mode,true);
 }
 function framing(pts,span=2.95,tint=p.wall){pairs(pts,'d-column',span,tint,'height');}
 for(const [i,j] of f.cells.values())for(const [dx,dz] of [[0,-1],[-1,0],[1,0],[0,1]]){
  if(f.cells.has(ruinKey(i+dx,j+dz)))continue;
  if(trailLinks[id].some(link=>Math.abs(i*2-link.x)<1.1&&Math.abs(j*2-link.z)<1&&dz===link.dz))continue;
  const x=i*2+dx*.99,z=j*2+dz*.99,front=dz>0||dx>0;
  const isCave=['crystal','glass','mine'].includes(p.look);
  const model=front?'d-parapet':isCave&&(i*5+j*7)%3===0?'d-broken':'d-wall';
  art(model,x,z,2.012,dx?Math.PI/2:0,p.wall,'width');
 }
 switch(p.look){
  case 'chapel':
   framing([[-6,3],[6,3],[-6,-3],[6,-3],[-6,-8],[6,-8]],4.02,'#d1bfb1');
   pairs([[-9,2,Math.PI/2],[-9,-4,Math.PI/2],[10,-3]],'d-gothic',4.25,'#aa9ba7','height');
   pairs([[-12,-4,.15],[-11,-2,.5],[9,-8,.65]],'d-rubble',1.86,'#b4a49b');
   floorBand(f,cx,cz-1,4.8,15,'#6c3f55');floorBand(f,cx-2.22,cz-1,.09,15,'#b3936f',.021);floorBand(f,cx+2.22,cz-1,.09,15,'#b3936f',.021);
   lamp(cx-7,cz-4,'#ccbaff',32);lamp(cx+7,cz-4,'#e5b5aa',26);
   break;
  case 'mine':
   for(let z=-4.9;z<=8.8;z+=.66)art('d-wood',cx-1.8,cz+z,1.74,0,'#b59165','span',false,.003);
   floorBand(f,cx-2.57,cz+2,.09,15.5,'#766658');floorBand(f,cx-1.03,cz+2,.09,15.5,'#766658');
   pairs([[-7,-3,Math.PI/2],[-7,5,Math.PI/2],[4,5,Math.PI]],'d-scaffold',3.4,'#a27e56','height');
   pairs([[4,-1,.14],[5.8,-1.8,-.16],[5,3,0]],'d-crates',1.4,'#ba8c5b');
   pairs([[-6,6,.27],[5,-4,.73],[-3.8,-4,1.15]],'d-rubble',2.15,'#ba946f');
   lamp(cx+4,cz+3,'#f5ae62',31);lamp(cx-8,cz-4,'#e6b181',23);
   break;
  case 'red':
   framing([[-3.45,2],[3.45,2],[-3.45,-5],[3.45,-5],[-7,10],[7,10]],3.45,'#af7b67');
   for(const x of [-15,15]){floorBand(f,cx+x,cz+1,.20,11,'#c48057');lamp(cx+x,cz+1,'#ff8462',32);}
   pairs([[-8,-8,.35],[9,9,.56]],'d-rubble',2.3,'#a66a5c');
   floorBand(f,cx,cz-4,9,3.0,'#563740'); floorCircle(f,cx,cz-4,1.3,.075,'#d59662');
   break;
  case 'frost':
   floorBand(f,cx+1,cz,19,4.45,'#477789');floorBand(f,cx+1,cz+2.14,19,.12,'#a9d4de',.021);floorBand(f,cx+1,cz-2.14,19,.12,'#a9d4de',.021);
   for(const x of [-7.4,7.4]){
    floorBand(f,cx+x,cz,2.9,5.2,'#779ba7',.022);lamp(cx+x,cz-3.5,'#96e2ff',25);
   }
   framing([[-9.5,-2.7],[9.5,-2.7],[-9.5,2.7],[9.5,2.7]],2.12,'#9cc8d3');
   for(const [x,z] of [[-12.2,-3.6],[10.3,3.7],[-13.1,-3.2]])deepShard(f,cx+x,cz+z,.92,.26,'#83b9d4',.17);
   break;
  case 'mana':
   floorCircle(f,cx,cz,5.63,.16,'#9b8dd1'); floorCircle(f,cx,cz,4.9,.065,'#bcb5dd');
   floorCircle(f,cx,cz,2.84,.11,'#a789c5');
   floorBand(f,cx,cz,19,.16,'#786bb1',.025);floorBand(f,cx,cz,.16,16,'#786bb1',.025);
   framing([[-6.6,-4.7],[6.6,-4.7],[-6.6,4.7],[6.6,4.7]],3.03,'#9991b0');
   for(const [x,z] of [[-6.3,0],[6.3,0],[0,-6.5],[0,6.5]]){
    deepShard(f,cx+x,cz+z,1.43,.42,'#ac92ee',.05);lamp(cx+x,cz+z,'#af8cff',16,1.7);
   }
   break;
  case 'crystal':
  case 'glass': {
   const glass=p.look==='glass';
   const clusters=glass?[[-8,-5],[-8,3],[-5,7],[4,-6],[7,3],[4,7],[9,-7]]:[[-9.5,-4],[-8.3,4.6],[-5,-4],[4,-2.8],[9,2],[8.9,-4.1],[-11,2]];
   for(const [x,z] of clusters){
    const palette=glass?['#609c8e','#9bd4b3','#79b5a4']:['#679ab9','#a1d7e2','#91a9cb'];
    const px=cx+x,pz=cz+z;
    if(!f.walkable(px,pz))continue;
    if(glass){
     const trunk=deepShard(f,px,pz,4.18,.45,palette[0],(rand()-.5)*.12);
     trunk.name='유리나무 줄기';
     for(let i=0;i<4;i++){const a=i*Math.PI*.5+.45;
      const branch=deepShard(f,px+Math.cos(a)*.70,pz+Math.sin(a)*.70,1.88+rand()*.48,.37,palette[i%3],-.68,1.83+rand()*.67);
      branch.rotation.y=a;
     }
    }else{
     for(let i=0;i<4;i++)deepShard(f,px+(rand()-.5)*1.25,pz+(rand()-.5)*1.35,1.4+rand()*1.95,.30+rand()*.27,palette[i%3],(rand()-.5)*.58);
    }
    f.blockers.push({x:px,z:pz,w:glass?.88:1.38,d:glass?.88:1.38,key:'mineral formation'});
    lamp(px,pz,palette[1],15,1.64);
   }
   break;
  }
  case 'gate':
   pairs([[-5.6,-3.1],[5.6,-3.1]],'d-gothic',5.2,'#a5a49a','height');
   framing([[-7.5,-6.5],[7.5,-6.5],[-7.5,7.5],[7.5,7.5]],4.08,'#aeafa8');
   floorBand(f,cx,cz,3.1,13.4,'#494c4e');floorBand(f,cx,cz-1,11.1,.11,'#a38f6d',.022);
   lamp(cx-5.4,cz-1);lamp(cx+5.4,cz-1);break;
  case 'facility':
   for(const z of [-5.0,.10,5.2]){
    floorBand(f,cx,cz+z,18.0,.14,'#576d72'); floorBand(f,cx,cz+z+.38,18,.035,'#9bbab9');
   }
   pairs([[-8.2,-1,Math.PI/2],[-8.2,4.2,Math.PI/2],[8,-1,-Math.PI/2],[8,4.2,-Math.PI/2]],'d-scaffold',3.3,'#859ba0','height');
   pairs([[-5.5,1.45],[5.5,1.45]],'d-table',2.44,'#85978d');
   lamp(cx-6,cz-1);lamp(cx+6,cz-1);break;
  case 'archive':
   floorCircle(f,cx,cz-2,4.85,.11,'#a4b1a8');floorCircle(f,cx,cz-2,4.35,.065,'#819899');
   framing([[-7,-5.3],[7,-5.3],[-7,4.6],[7,4.6]],3.62,'#9ea8ac');
   for(const x of [-9.4,9.4])for(const z of [-7.2,-3.6,.25,4.0])
    art('d-shelf',cx+x,cz+z,2.64,x<0?Math.PI/2:-Math.PI/2,'#a39f95','height',true);
   pairs([[-3.7,4.8],[3.7,4.8]],'d-table',2.50,'#939e9d');
   lamp(cx,cz-2,'#c0e5ee',29,3.6);break;
  case 'storage':
   for(const z of [-8.2,-3.2,2.0,7.2]){
    for(const x of [-12.7,-6.7,6.7,12.7]){
     art('d-shelf',cx+x,cz+z,3.40,Math.PI/2,'#aaa08b','height',true);
     if(Math.abs(x)>9)art('d-crates',cx+x-1.28,cz+z+1.1,1.01,.15,'#bc9e78','span',true);
    }
    floorBand(f,cx,cz+z,5.6,.10,'#aa9b75');lamp(cx-3.5,cz+z);lamp(cx+3.5,cz+z);
   }
   break;
 }
 // Side chambers get anchored clusters, leaving their junctions and the approach to every stair clear.
 const chambers=p.rooms.filter(([a,b,c,d])=>b-a>=3&&d-c>=3);
 for(const [k,[a,b,c,d]] of chambers.entries()){
  if(k%2!==0)continue;
  const x=2*a+.87,z=2*c+.89;
  if(trailLinks[id].some(l=>Math.hypot(x-l.x,z-l.z)<6)||placed.some(([x0,z0])=>Math.hypot(x-x0,z-z0)<2.75))continue;
  if(Math.hypot(x-cx,z-cz)<7)continue;
  art(k%3===0?'d-rubble':'d-crates',x,z,1.36,.28,p.wall,'span',true);
  art('d-lantern',x+.70,z+.55,.31,.15,'#fff3c9','height');lamp(x+.46,z+.47,p.light,12,1.7);
 }
 for(const link of trailLinks[id])deepStairs(f,link);
 lamp(cx,cz+4,p.light,20,3.15);
 dressVault(f,draw);ruinBatches(f,draw);f.modules=draw.length;
 f.navigation=makeNavigation(f);fieldRoot.add(f.group);fields.set(id,f);return f;
}

const minePlans = {
 g01:{label:'돌빛 광산 · 입구 갱도',sky:'#252227',floor:'#83725f',wall:'#746158',stain:'#a76f4b',lamp:'#ffd29a',
  main:[[-12,17,1.78],[-12,12,1.96],[-7.0,7.3,2.08],[.0,6.0,2.6],[5.8,1.2,1.95],[4.1,-4.5,1.64],[8.0,-9.0,1.85],[12,-11.5,2.0],[12,-17,1.83]],
  spur:[[[0,6,1.72],[-3.4,1.3,1.63],[-8.0,-1.1,1.91],[-14,-.4,2.25],[-17,-3.6,2.33]]],stations:[[.13,'frame'],[.33,'yard'],[.59,'frame'],[.79,'frame']]},
 g02:{label:'돌빛 광산 · 철맥 갱도',sky:'#20252a',floor:'#626466',wall:'#60666a',stain:'#a79079',lamp:'#ffd3a7',
  main:[[11,17,1.79],[11,11,1.77],[7.2,8,1.79],[.0,8.6,1.84],[-6,4.9,2.31],[-5.5,-1.8,1.64],[-10.9,-6.1,1.83],[-14,-10.6,1.62],[-14,-17,1.68]],
  spur:[[[0,8.6,1.58],[4,3.0,1.51],[9.1,.0,1.74],[15,-1.5,2.06]], [[-5.5,-1.8,1.41],[-1.3,-5,1.51],[2.7,-9.7,1.72],[7.2,-10.1,1.87]]],stations:[[.14,'frame'],[.29,'frame'],[.49,'yard'],[.75,'frame']]},
 g03:{label:'돌빛 광산 · 마정석 작업 구역',sky:'#1d2630',floor:'#546670',wall:'#5a6879',stain:'#82c6cf',lamp:'#b1e2e6',
  main:[[-11,17,1.76],[-11,12,1.60],[-7.5,7.1,1.80],[-.6,6.8,1.8],[4,2.0,2.22],[1.7,-4.5,2.0],[6.5,-9.2,2.08],[12.2,-9.1,2.44],[16.0,-13.2,2.8]],
  spur:[[[4,2,1.42],[9,5.1,1.46],[13.1,3.4,1.91],[16.0,.4,2.16]],[[1.7,-4.5,1.43],[-4.1,-6.1,1.55],[-9.4,-8.5,1.83],[-12.6,-12.2,2.2]]],stations:[[.13,'frame'],[.34,'frame'],[.55,'yard'],[.74,'frame']]}
};
trailLabel.g01='돌빛 광산';
const mineGate={to:'g01',x:34.74,z:-11.50,dx:0,dz:-1,width:1.02,depth:1.1,sign:[32.70,-10.45]};
trailLinks.village.push(mineGate);
function mineLink(to,points,start){
 const [x,z]=points[start?0:points.length-1];
 // Entry and exit ends have a straight approach parallel to Z.
 const dz=start?1:-1;
 return {to,x,z:z-dz*.75,dx:0,dz,width:1.10};
}
trailLinks.g01=[mineLink('village',minePlans.g01.main,true),mineLink('g02',minePlans.g01.main,false)];
trailLinks.g02=[mineLink('g01',minePlans.g02.main,true),mineLink('g03',minePlans.g02.main,false)];
trailLinks.g03=[mineLink('g02',minePlans.g03.main,true)];
function putVillageMineExit(){
 road({line:[[34.45,-8.55],[34.57,-11.26],[34.74,-13.05],[34.74,-14.61]],width:[2.7,2.55,2.46,2.32]},'#a99a7c',.0045);
 trailSign(scenery,()=>0,mineGate);
}
function mineCurve(controls){
 const curve=new T.CatmullRomCurve3(controls.map(([x,z,w])=>new T.Vector3(x,w,z)));
 const count=Math.ceil(curve.getLength()/.43),rows=[];
 for(let i=0;i<=count;i++){
  const t=i/count,p=curve.getPointAt(t),v=curve.getTangentAt(t),len=Math.hypot(v.x,v.z);
  rows.push({x:p.x,z:p.z,w:p.y,nx:v.z/len,nz:-v.x/len,tx:v.x/len,tz:v.z/len,t});
 }
 const edge=sign=>rows.map((p,i)=>{
  const start=i===0||i===rows.length-1;
  const width=p.w+(start?0:.12*Math.sin(i*.42)+.079*Math.sin(i*1.68));
  return [p.x+p.nx*width*sign,p.z+p.nz*width*sign];
 });
 const walls=[edge(-1),edge(1)],polygon=[...walls[0],...walls[1].slice().reverse()];
 const bounds={minX:Infinity,maxX:-Infinity,minZ:Infinity,maxZ:-Infinity};
 for(const [x,z] of polygon){
  bounds.minX=Math.min(bounds.minX,x);bounds.maxX=Math.max(bounds.maxX,x);
  bounds.minZ=Math.min(bounds.minZ,z);bounds.maxZ=Math.max(bounds.maxZ,z);
 }
 return {rows,walls,polygon,bounds,count};
}
function withinMine(t,x,z){
 const b=t.bounds;
 if(x<b.minX||x>b.maxX||z<b.minZ||z>b.maxZ)return false;
 let inside=false;
 for(let i=0,j=t.polygon.length-1;i<t.polygon.length;j=i++){
  const [ax,az]=t.polygon[i],[bx,bz]=t.polygon[j];
  if((az>z)!==(bz>z)&&x<(bx-ax)*(z-az)/(bz-az)+ax)inside=!inside;
 }
 return inside;
}
function mineMesh(f,name,geo,mat){
 const o=new T.Mesh(geo,mat);o.name=name;f.group.add(o);return o;
}
function mineGeometry(coords,faces,colors=null){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(coords.flatMap((x,i)=>i%3===0?[x*.28+6,(coords[i+2]+coords[i+1]*.68)*.28+6]:[]),2));
 if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 if(faces)g.setIndex(faces);
 g.computeVertexNormals();return g;
}
function mineFloor(f,paths,tex){
 const vs=[],ix=[],color=[];
 const bed=new T.Color(f.plan.floor),shade=new T.Color('#242323'),walk=new T.Color('#bc9c79'),mixed=new T.Color();
 for(const [k,path] of paths.entries())for(const [i,p] of path.rows.entries()){
  const left=path.walls[0][i],right=path.walls[1][i],offset=vs.length/3;
  for(let j=0;j<=6;j++){
   const t=j/6,x=T.MathUtils.lerp(left[0],right[0],t),z=T.MathUtils.lerp(left[1],right[1],t);
   vs.push(x,f.height(x,z)-(k===0?0:.018*k),z);
   mixed.copy(bed).lerp(shade,Math.pow(Math.abs(t-.50)*2,2)*.46);
   mixed.lerp(walk,(1-Math.pow(Math.abs(t-.5)*2,1.65))*.13+.045*Math.sin(i*.47+j*.7));
   color.push(mixed.r,mixed.g,mixed.b);
   if(i&&j){const a=offset+j;ix.push(a-8,a-7,a-1,a-1,a-7,a);}
  }
 }
 return mineMesh(f,'연속 굴곡 지면',mineGeometry(vs,ix,color),new T.MeshStandardMaterial({map:tex,vertexColors:true,roughness:.93,side:T.DoubleSide}));
}
function mineWall(f,paths,tex){
 const rand=rng(725+f.plan.main.length*29+f.id.charCodeAt(2)),vs=[],ix=[],colors=[];
 const rock=new T.Color(f.plan.wall),top=new T.Color('#54525a'),stain=new T.Color(f.plan.stain),dark=new T.Color('#211c20'),mix=new T.Color();
 for(const [k,path] of paths.entries())for(const [side,edges] of path.walls.entries()){
  const sign=side===0?-1:1,n=5,offset=vs.length/3;
  const neighbors=paths.filter((_,i)=>i!==k);
  for(const [i,[x,z]] of edges.entries()){
   const p=path.rows[i],nx=p.nx*sign,nz=p.nz*sign,bottom=f.height(x,z);
   const front=(nx*.49+nz*.87)>.12;
   const h=(front?.71:3.15)+(.5+.5*Math.sin(i*.23+side*.8))*(front?.44:1.26)+rand()*.28;
   for(let j=0;j<=n;j++){
    const t=j/n;
    const thickness=j===0?-.018:Math.sin(t*2.42)*(.26+rand()*.19)+t*t*(front?.56:1.39);
    vs.push(x+nx*thickness,bottom+t*h,z+nz*thickness);
    mix.copy(rock).lerp(t>.71?top:dark,(t>.71?.44:Math.pow(1-t,3)*.58)+rand()*.11);
    const seam=Math.max(0,Math.cos(j*2.1+i*.15))*.25*(.48+.52*Math.cos(i*.13));
    mix.lerp(stain,seam);colors.push(mix.r,mix.g,mix.b);
   }
   if(i===0)continue;
   const [px,pz]=edges[i-1];
   if(neighbors.some(q=>withinMine(q,(x+px)/2+nx*.16,(z+pz)/2+nz*.16)))continue;
   for(let j=0;j<n;j++){
    const a=offset+i*(n+1)+j,b=a-n-1;
    ix.push(a,b,a+1,a+1,b,b+1);
   }
  }
  // Solid rock lips along the rear wall keep the outer silhouette out of view.
  for(let i=1;i<edges.length;i++){
   const p=path.rows[i],q=path.rows[i-1],a=offset+i*(n+1)+n,b=a-n-1;
   if(neighbors.some(r=>withinMine(r,(p.x+q.x)/2+p.nx*sign*p.w,(p.z+q.z)/2+p.nz*sign*p.w)))continue;
   const v=vs.length/3;
   for(const [j,r] of [[a,p],[b,q]]){
    vs.push(vs[j*3]+r.nx*sign*1.62,vs[j*3+1]-.26,vs[j*3+2]+r.nz*sign*1.62);colors.push(top.r*.64,top.g*.64,top.b*.64);
   }
   ix.push(a,b,v,b,v+1,v);
  }
 }
 const mat=new T.MeshStandardMaterial({map:tex,vertexColors:true,side:T.DoubleSide,roughness:.92,flatShading:true});
 mineMesh(f,'층리 암벽과 전면 컷어웨이',mineGeometry(vs,ix,colors),mat);
}
function mineEndCap(f,tunnel){
 const i=tunnel.count,p=tunnel.rows[i],a=tunnel.walls[0][i],b=tunnel.walls[1][i];
 const vs=[],indices=[],colors=[];
 const c=new T.Color(f.plan.wall);
 for(let j=0;j<=8;j++){
  const t=j/8,x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t);
  vs.push(x,f.height(x,z),z,x+p.tx*(.38+.19*Math.sin(j*2.43)),f.height(x,z)+2.7+.9*Math.sin(j*1.31),z+p.tz*.42);
  colors.push(c.r*.49,c.g*.49,c.b*.49,c.r,c.g,c.b);
  if(j){const e=j*2;indices.push(e-2,e,e-1,e,e+1,e-1);}
 }
 mineMesh(f,'막다른 암반',mineGeometry(vs,indices,colors),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1}));
}
function mineTimber(f,name,a,b,w,d,color){
 const va=new T.Vector3(...a),vb=new T.Vector3(...b),v=vb.clone().sub(va),center=va.clone().lerp(vb,.5);
 const o=box(f.group,color,w,v.length(),d,center.x,center.y,center.z);
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());o.name=name;return o;
}
function mineRail(f,path){
 const vs=[],ix=[];
 for(const side of [-1,1]){
  const start=vs.length/3,rows=path.rows.slice(4,-3);
  for(const [i,p] of rows.entries()){
   for(const o of [-.043,.043]){
    const x=p.x+p.nx*(.45*side+o),z=p.z+p.nz*(.45*side+o);
    vs.push(x,f.height(x,z)+.108,z);
   }
   if(i){const n=start+i*2;ix.push(n-2,n-1,n,n,n-1,n+1);}
  }
 }
 mineMesh(f,'갱도 곡선 레일',mineGeometry(vs,ix),new T.MeshStandardMaterial({color:'#938b7b',metalness:.72,roughness:.39,side:T.DoubleSide}));
 const ties=new T.InstancedMesh(new T.BoxGeometry(1.27,.079,.168),paint('#5e4230'),Math.floor((path.count-8)/2));
 const d=new T.Object3D();
 for(let i=0;i<ties.count;i++){
  const row=path.rows[4+2*i];
  d.position.set(row.x,f.height(row.x,row.z)+.047,row.z);d.rotation.y=Math.atan2(-row.nz,row.nx);d.updateMatrix();ties.setMatrixAt(i,d.matrix);
 }
 ties.name='목재 침목';f.group.add(ties);
}
function mineFrame(f,p,small=false){
 const span=p.w*(small?.89:.88),h=small?2.65:3.05,ends=[];
 const colors=['#624635','#79533a','#966d4d'];
 for(const sign of [-1,1]){
  const xx=p.x+p.nx*span*sign,zz=p.z+p.nz*span*sign;
  const x=xx-p.nx*.17*sign,z=zz-p.nz*.17*sign,base=f.height(xx,zz),top=f.height(p.x,p.z)+h;
  mineTimber(f,'갱도 지주',[xx,base,zz],[x,top,z],.226,.25,colors[sign<0?0:1]);
  mineTimber(f,'지주 삼각 버팀목',[x,top-.72,z],[x-p.nx*sign*.65,top-.045,z-p.nz*sign*.65],.128,.142,colors[1]);
  ends.push([xx,top,zz]);
  if((xx-p.x)*.49+(zz-p.z)*.87<0){
   const lx=x-p.nx*sign*.18,lz=z-p.nz*sign*.18,ly=top-1.18;
   const bulb=mineMesh(f,'갱등 유리',new T.BoxGeometry(.13,.21,.13),new T.MeshStandardMaterial({color:'#f2c895',emissive:'#f6b772',emissiveIntensity:1.25}));bulb.position.set(lx,ly,lz);
   box(f.group,'#483b32',.20,.058,.20,lx,ly+.137,lz);box(f.group,'#604939',.18,.044,.18,lx,ly-.13,lz);
   mineLamp(f,lx-p.nx*sign*.24,ly,lz-p.nz*sign*.24,f.plan.lamp,16.2);
  }
 }
 mineTimber(f,'갱도 가로보',ends[0],ends[1],.23,.28,colors[1]);
}
function mineLamp(f,x,y,z,color,strength){
 const lamp=new T.PointLight(color,strength,9.1,1.72);lamp.position.set(x,y,z);f.lights.push(lamp);
}
function mineMinerals(f,p,seed,count){
 const random=rng(seed),away=p.nx*.49+p.nz*.87,sign=away>0?-1:1;
 const color=f.id!=='g03'&&seed%2===0?'#323031':f.plan.stain;
 for(let i=0;i<count;i++){
  const j=(random()-.5)*2.85,dist=p.w-.48-random()*.19,
   x=p.x+p.nx*sign*dist+p.tx*j,z=p.z+p.nz*sign*dist+p.tz*j,y=random()*.04;
  const height=(f.id==='g03'?.33:.17)+random()*(f.id==='g03'?.56:.18),width=height*(f.id==='g03'?.32:.51);
  if(f.id==='g03'){
   const s=deepShard(f,x,z,height,width,color,(random()-.5)*.71,f.height(x,z)-.075-y);
   s.rotation.y=random()*6.28;
  }else{
   const ore=mineMesh(f,'암벽 광맥 흔적',new T.DodecahedronGeometry(width,0),new T.MeshStandardMaterial({color,roughness:.67,metalness:.31}));
   ore.position.set(x,f.height(x,z)+width*.22-y,z);ore.rotation.y=random()*6.28;
  }
 }
 if(f.id==='g03')mineLamp(f,p.x+p.nx*sign*(p.w-.35),1.22,p.z+p.nz*sign*(p.w-.35),color,10.8);
}
function mineScenery(f,id,x,z,span,rotation=0){const node=ruinObject(f,id,x,z,f.height(x,z),span,rotation);return node;}
function mineEndFrame(f,link,path){
 const row=path.rows[link.dz===1?3:path.rows.length-4];
 mineFrame(f,row,true);
 mineLamp(f,link.x,1.88,link.z-link.dz*.62,link.dz===1?'#ffd3a7':f.plan.lamp,13.4);
}
let mineStone;
