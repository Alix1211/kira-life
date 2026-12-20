async function character(config){
 const [asset,prop]=await Promise.all([load(config.base),config.prop?load('prop-'+config.prop):null]);
 const body=asset.scene.getObjectByName(config.base==='Rogue_Hooded'?'RogueHooded_Body':config.base+'_Body');
 if(!body?.skeleton)throw Error('Skin missing '+config.name);
 const group=new T.Group();group.add(asset.scene);group.updateMatrixWorld(true);
 if(config.id===0)wardrobe(group,asset.scene,body);
 else npcAppearance(group,asset.scene,body,config,prop?.scene);
 group.scale.setScalar(config.height??1);
 return {group,skin:asset.scene};
}
const player={x:-11.65,z:13.35,vx:0,vz:0,speed:5.6,steps:[],heading:Math.PI},stick=new T.Vector2();
const follow=new T.Vector3(player.x,0,player.z),look=new T.Vector3(),pressKeys=new Set();
const cameraOffset=new T.Vector3(8.8,20.4,15.6),direction=new T.Vector3(),right=new T.Vector3(),ahead=new T.Vector3();
const cameraRay=new T.Raycaster(),pick=new T.Vector2(),groundPlane=new T.Plane(new T.Vector3(0,1,0),0);
let playerRig,clips,ready=false,destinations=[],flowerCount=0;
let shoulders=[],walkTuck=0;
const tuckAxis=new T.Vector3(),tuckParent=new T.Quaternion(),tuckRotation=new T.Quaternion();
function relaxShoulders(moving,dt){
 walkTuck=T.MathUtils.damp(walkTuck,moving?1:0,15,dt);
 for(const [i,bone] of shoulders.entries()){
  if(!bone||walkTuck<.001)continue;
  bone.parent.getWorldQuaternion(tuckParent).invert();
  tuckAxis.set(Math.sin(player.heading),0,Math.cos(player.heading)).applyQuaternion(tuckParent);
  tuckRotation.setFromAxisAngle(tuckAxis,(i===0?-1:1)*.155*walkTuck);
  bone.quaternion.premultiply(tuckRotation);
 }
}
const roomOffset=new T.Vector3();
const clock=new T.Clock(),pov=new T.Vector3(),hitRay=new T.Ray(),occlusionBox=new T.Box3(),occlusionPoint=new T.Vector3();
function makeActor(person,model,anim){
 const mixer=new T.AnimationMixer(model.skin);
 const actions={idle:mixer.clipAction(anim.idle),walk:mixer.clipAction(anim.walk)};
 actions.idle.play();mixer.update(0);
 return {...person,...model,mixer,actions,current:actions.idle};
}
function animateActor(a,moving,dt){
 const action=moving?a.actions.walk:a.actions.idle;
 if(a.current!==action){action.reset().setEffectiveWeight(1).play();action.crossFadeFrom(a.current,.16,false);a.current=action;}
 a.mixer.update(dt);
}
async function sculpture(idle){
 const specimen=await load('Knight'),stone=new T.MeshStandardMaterial({color:'#9d9b8d',roughness:1});
 specimen.scene.traverse(o=>{if(o.isMesh){o.material=stone;if(/Visor/.test(o.name))o.visible=false;}});
 const mixer=new T.AnimationMixer(specimen.scene);mixer.clipAction(idle).play();mixer.update(.15);
 const plinth=new T.Group();plinth.position.set(.51,0,.03);scenery.add(plinth);
 box(plinth,'#9c9b89',2.15,.25,2.04,0,.125,0);box(plinth,'#b7ad97',1.82,.17,1.70,0,.335,0);
 box(plinth,'#8f8b79',1.37,.64,1.30,0,.74,0);box(plinth,'#b5aa96',1.65,.14,1.62,0,1.13,0);
 box(plinth,'#bfa774',.69,.24,.035,0,.75,.667);
 specimen.scene.position.y=1.20;specimen.scene.scale.setScalar(.82);specimen.scene.rotation.y=.14;plinth.add(specimen.scene);
 shadow(.51,.03,3.95,3.37);blocker(.51,.03,2.25,2.12,'statue');
}
function chooseWalk(n){
 for(let tries=0;tries<6;tries++){
  const t=destinations[(n.id*7+n.visits*5+tries*3)%destinations.length];
  if(Math.hypot(t.x-n.x,t.z-n.z)<2.6)continue;
  const path=route(n,t);
  if(path.length){n.steps=path;n.visits++;return;}
 }
 n.pause=.7;n.visits++;
}
function slide(a,dx,dz,r=.26,room=null){
 if(!blocked(a.x+dx,a.z,r,room))a.x+=dx;
 if(!blocked(a.x,a.z+dz,r,room))a.z+=dz;
}
function moveActor(a,dt){
 let velX=0,velZ=0;
 if(a.steps.length){
  const p=a.steps[0],dx=p.x-a.x,dz=p.z-a.z,dist=Math.hypot(dx,dz);
  if(dist<=a.speed*dt){
   a.x=p.x;a.z=p.z;a.steps.shift();
   if(!a.steps.length&&a.id)a.pause=1.1+(a.id%4)*.42;
   return false;
  }
  velX=dx/dist;velZ=dz/dist;
  a.x+=velX*a.speed*dt;a.z+=velZ*a.speed*dt;
 }else return false;
 turnActor(a,velX,velZ,dt);return true;
}
function turnActor(a,x,z,dt){
 const goal=Math.atan2(x,z),delta=Math.atan2(Math.sin(goal-a.heading),Math.cos(goal-a.heading));
 a.heading+=delta*(1-Math.exp(-dt*15));
}
function display(a){
 a.group.position.set(a.x,a===playerRig?areaHeight(a.x,a.z):0,a.z);a.group.rotation.set(0,a.heading,0);
}
let captured=null;
const stickArea=$('stick'),knob=$('knob');
function handleStick(e){
 const r=stickArea.getBoundingClientRect(),size=r.width*.36;
 stick.set((e.clientX-r.left-r.width/2)/size,(e.clientY-r.top-r.height/2)/size);
 if(stick.length()>1)stick.normalize();
 if(stick.length()<.10)stick.set(0,0);
 knob.style.transform='translate('+stick.x*size+'px,'+stick.y*size+'px)';
}
stickArea.addEventListener('pointerdown',e=>{if(captured!==null)return;captured=e.pointerId;stickArea.setPointerCapture(captured);pendingDoor=null;player.steps=[];handleStick(e);});
stickArea.addEventListener('pointermove',e=>{if(e.pointerId===captured)handleStick(e);});
function releaseStick(e){if(e.pointerId!==captured)return;captured=null;stick.set(0,0);knob.style.transform='';}
for(const event of ['pointerup','pointercancel','lostpointercapture'])stickArea.addEventListener(event,releaseStick);
window.addEventListener('blur',()=>{pressKeys.clear();stick.set(0,0);captured=null;knob.style.transform='';});
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(!['w','a','s','d','arrowleft','arrowright','arrowup','arrowdown'].includes(k))return;e.preventDefault();pressKeys.add(k);});
window.addEventListener('keyup',e=>pressKeys.delete(e.key.toLowerCase()));
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{}};
/* ==== R13 3단계 A: 카메라 회전·달리기 ==== */
const R13MOVE={base:5.6,up:new T.Vector3(0,1,0)};
let r13Stop=0,r13Yaw=0,r13Sprint=false,r13Drag=null,r13Dragged=false;
renderer.domElement.addEventListener('pointerdown',e=>{if(activeRoom||r13Drag)return;r13Drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw:r13Yaw};});
renderer.domElement.addEventListener('pointermove',e=>{if(!r13Drag||e.pointerId!==r13Drag.id)return;const dx=e.clientX-r13Drag.x;if(!r13Dragged&&Math.abs(dx)<12)return;r13Dragged=true;r13Yaw=r13Drag.yaw-dx*.0065;});
for(const ev of ['pointerup','pointercancel'])renderer.domElement.addEventListener(ev,e=>{if(r13Drag&&e.pointerId===r13Drag.id)r13Drag=null;},true);
window.addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(k==='q')r13Yaw+=.12;else if(k==='e')r13Yaw-=.12;else if(k==='shift'&&!ruinActive())r13Sprint=true;else if(k==='r')r13Yaw=0;});
window.addEventListener('keyup',e=>{if(e.key.toLowerCase()==='shift')r13Sprint=false;});
const r13SprintBtn=document.createElement('button');r13SprintBtn.id='r13-sprint';r13SprintBtn.textContent='달리기';r13SprintBtn.onclick=()=>{r13Sprint=!r13Sprint;};document.body.append(r13SprintBtn);
const r13CamBtn=document.createElement('button');r13CamBtn.id='r13-cam';r13CamBtn.textContent='⟲';r13CamBtn.onclick=()=>{r13Yaw=0;};document.body.append(r13CamBtn);
setInterval(()=>{r13SprintBtn.dataset.on=r13Sprint?'yes':'no';r13SprintBtn.hidden=!ready||!!activeRoom||coreModal;r13CamBtn.hidden=!ready||!!activeRoom||coreModal||Math.abs(r13Yaw)<.02;},200);
renderer.domElement.addEventListener('pointerup',e=>{
 if(r13Dragged){r13Dragged=false;return;}
 if(!ready||captured!==null||transitionTimer||coreModal||coreBusy||lifeAnimation)return;
 const r=renderer.domElement.getBoundingClientRect();
 pick.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);
 cameraRay.setFromCamera(pick,camera);
 if(!walkArea()){
  const hit=cameraRay.intersectObjects(Array.from(portals.values(),p=>p.door))[0];
  if(hit){requestDoor(Array.from(portals.values()).find(p=>p.door===hit.object));return;}
 }
 if(dungeonClick(cameraRay))return;
 if(lifeRayClick(cameraRay))return;lifePending=null;
 const hit=activeField?cameraRay.intersectObject(activeField.terrain)[0]?.point:cameraRay.ray.intersectPlane(groundPlane,new T.Vector3());
 if(hit){pendingDoor=null;player.steps=route(player,activeRoom?hit:trailTarget(hit),walkArea());}
});
function updateOcclusion(dt){
 pov.set(player.x,areaHeight(player.x,player.z)+1.02,player.z);
 const length=pov.distanceTo(camera.position);occlusionPoint.copy(pov).sub(camera.position).normalize();
 hitRay.set(camera.position,occlusionPoint);
 const cameraX=camera.position.x-player.x,cameraZ=camera.position.z-player.z,groundLength=Math.hypot(cameraX,cameraZ);
 for(const o of activeField?.occluders??occluders){
  const b=o.rect,y=b.y??0;
  occlusionBox.min.set(b.x-b.w/2,y,b.z-b.d/2);occlusionBox.max.set(b.x+b.w/2,y+b.h,b.z+b.d/2);
  const hit=hitRay.intersectBox(occlusionBox,occlusionPoint);
  const occludes=hit&&hit.distanceTo(camera.position)<length-.25;
  const dx=b.x-player.x,dz=b.z-player.z;
  const forward=(dx*cameraX+dz*cameraZ)/groundLength;
  const side=Math.abs(dx*cameraZ-dz*cameraX)/groundLength;
  const foreground=activeField&&forward>0&&forward<6.1&&side<1.65;
  o.requested=occludes?(activeField?.25:.085):foreground?.46:1;
  o.alpha=T.MathUtils.damp(o.alpha,o.requested,13,dt);
  if(Math.abs(o.alpha-o.requested)<.008)o.alpha=o.requested;
  for(const m of o.mats){
   const transparent=o.alpha<.999;
   if(m.transparent!==transparent){m.transparent=transparent;m.depthWrite=!transparent;m.needsUpdate=true;}
   m.opacity=o.alpha;
  }
 }
}
let districtText='';
function district(){
 if(activeRoom)return;
 const name=activeField?.plan.label??(player.x<-27?'서쪽 농장길':player.x<-15&&player.z<7?'꽃시장 골목':player.z>7&&player.x<-6?'공방 골목':player.z>7&&player.x>3?'펍 거리':player.z<-5&&player.x>8?'모험가 길드 거리':Math.hypot(player.x,player.z)<8.5?'마을 광장':'키라의 마을');
 if(name!==districtText){$('district').textContent=name;districtText=name;}
}
function update(dt){
 if(transitionTimer||coreModal||coreBusy)return;
 if(lifeAnimation){lifeAnimate(dt);return;}
 const x=stick.x+(pressKeys.has('d')||pressKeys.has('arrowright')?1:0)-(pressKeys.has('a')||pressKeys.has('arrowleft')?1:0);
 const z=stick.y+(pressKeys.has('s')||pressKeys.has('arrowdown')?1:0)-(pressKeys.has('w')||pressKeys.has('arrowup')?1:0);
 let moving=false;
 if(ruinActive()&&(ruinCombat.move||battleGuard)){
  player.steps=[];
 }else if(x||z){
  if(ruinActive())ruinCombat.target=null;
  pendingDoor=null;player.steps=[];
  const offset=activeRoom?roomOffset:activeField?activeField.offset??fieldOffset:cameraOffset;
  ahead.set(-offset.x,0,-offset.z);if(!activeRoom)ahead.applyAxisAngle(R13MOVE.up,r13Yaw);ahead.normalize();right.set(-ahead.z,0,ahead.x);
  direction.copy(right).multiplyScalar(x).addScaledVector(ahead,-z);
  const length=direction.length();direction.multiplyScalar(Math.min(1,length)/length);
  player.speed=R13MOVE.base*(r13Sprint&&!activeRoom?1.5:1);const bx=player.x,bz=player.z,speed=activeRoom?3.4:player.speed;if(r13Sprint&&!activeRoom)core.fatigue+=dt*.03;
  slide(player,direction.x*dt*speed,direction.z*dt*speed,.26,walkArea());
  moving=Math.hypot(bx-player.x,bz-player.z)>.001;turnActor(player,direction.x,direction.z,dt);
 }else {
  moving=moveActor(player,activeRoom?dt*.62:dt);
  if(pendingDoor&&!player.steps.length){
   const door=pendingDoor;
   pendingDoor=null;if(Math.hypot(door.point.x-player.x,door.point.z-player.z)<.3){changeRoom(door);return;}
  }
 }
 if(!(ruinActive()&&ruinCombat.move)&&walkIntoTrail())return;
 const fighting=stepRuin(dt);
 Object.assign(playerRig,{x:player.x,z:player.z,heading:player.heading});
 display(playerRig);combatOffset(dt);if(ruinCombat.move?.kind==="roll")rollPose(ruinCombat.move);if(!fighting){animateActor(playerRig,moving,dt);relaxShoulders(moving,dt);}
 if(activeField)moveWildlife(activeField,dt);
 npcStepSchedule(dt);
 district();setDoorButton();
}
function draw(){
 const realDt=clock.getDelta();r13Stop=Math.max(0,r13Stop-realDt);const dt=Math.min(realDt,.042)*(r13Stop>0?.1:1);if(ready){update(dt);coreTick(dt,realDt);lifeTick(dt);activeField?.groveTick?.(performance.now()*.001);swordPose(dt);battleTick(dt);arcTick(coreModal||coreBusy?0:dt);fieldActionTick(dt);if(!coreModal&&!transitionTimer&&!coreBusy)personalTick();}
 look.set(player.x,areaHeight(player.x,player.z),player.z);follow.lerp(look,1-Math.exp(-dt*6.3));
 const ratio=camera.aspect<1.2?1.22:1;
 if(activeRoom){
  const scale=Math.max(activeRoom.w/6,1);
  roomOffset.set(4.7,7.4,8.7).multiplyScalar(scale*ratio);
  camera.position.copy(roomOffset);
  if(activeRoom.id==='workshop'){
  activeRoom.homeTick?.(performance.now()*.001);
  const track=T.MathUtils.clamp(1.48-camera.aspect*.62,.32,1);
  const cx=follow.x*track,cz=follow.z*.31;
  roomOffset.set(.4,6.6,8.35).multiplyScalar(Math.max(1,1.02/camera.aspect**.46));
  camera.position.copy(roomOffset).add(new T.Vector3(cx,.63,cz));camera.lookAt(cx,.63,cz);
 }else camera.lookAt(0,.53,0);
 }else {
  camera.position.copy(activeField?activeField.offset??fieldOffset:cameraOffset).multiplyScalar(ratio*.87).applyAxisAngle(R13MOVE.up,r13Yaw).add(follow);
  camera.lookAt(follow.x,follow.y+.47,follow.z-.5);
 }
 if(angling)fishFrame(realDt);
 camera.updateMatrixWorld(true);
 if(ready&&!activeRoom)updateOcclusion(dt);if(!activeRoom&&!activeField)scenery.userData.woods?.userData.clearView();
 activeField?.vaultTick?.(performance.now()*.001);refreshUndergroundLighting(activeField,player.x,player.z,dt);
 if(!document.body.dataset.vnRoom)renderer.render(scene,camera);navDraw(dt);
}
async function main(){
 const stage=async text=>{window.kiraBoot.step(text);await new Promise(resolve=>setTimeout(resolve,0))}
 await stage('1/6 · 마을과 건물')
 ground();
 await buildingsAndStreets();
 await stage('2/6 · 시장과 숲');
 flowerCount=await marketAndFurnishings();
 await growTrees();
 putVillageForestExit();
 await putVillageDungeonExit();
 putVillageMineExit();
 putVillageWatersideExits();
 await stage('3/6 · 캐릭터 동작');
 const [idleAsset,moveAsset]=await Promise.all([load('general'),load('move')]);
 clips={idle:idleAsset.animations.find(x=>x.name==='Idle_A'),walk:moveAsset.animations.find(x=>x.name==='Walking_A')};
 await sculpture(clips.idle);
 navigation=makeNavigation();destinations=walkableLandmarks();
 if(destinations.length<15)throw Error('Too few reachable destinations');
 resolveNewDoors();villageWoods();villageFloor();pocketGardens();
 await stage('4/6 · 키라');
 const who=await character(profiles[0]);
 shoulders=['upperarml','upperarmr'].map(n=>who.skin.getObjectByName(n));
 playerRig=makeActor(player,who,clips);actors.add(playerRig.group);display(playerRig);
 for(let i=1;i<profiles.length;i++){
  if(i%4===1)await stage('5/6 · 마을 주민 '+i+' / '+(profiles.length-1));
  const config=profiles[i],point=destinations[(i-1)%destinations.length],m=await character(config);
  const person={id:i,x:point.x,z:point.z,speed:1.7+(i%7)*.18,heading:i*.87,pause:.20+(i%5)*.32,visits:0,steps:[]};
  const unit=makeActor(person,m,clips);
  unit.current.time=(i*.31)%clips.idle.duration;
  actors.add(unit.group);display(unit);npc.push(unit);
 }
 await stage('6/6 · '+(fishPractice?'은물내':'시작 지역'));ready=true;hud.hidden=false;$('kira-clock').hidden=false;life();coreRender(true);lifeFieldVisit();
 if(vaultMode==='workshop'){
 await corePlace({id:'workshop',x:0,z:2.32,heading:Math.PI});coreRender(true);
}else if(vaultMode){
 const id=typeof vaultMode==='string'?vaultMode:deepId(vaultMode),link=trailLinks[id][0];
 const pos=vaultMode===1?{x:0,z:22.85}:spawnFromLink(link);
 await corePlace({id,...pos,heading:Math.PI});coreRender(true);
}
draw();renderer.setAnimationLoop(draw);window.kiraBoot.finish();document.body.dataset.ready="yes";
 if(fishPractice){const site=activeField.lifeFish[0];Object.assign(player,{x:site.x,z:site.z});display(Object.assign(playerRig,{x:site.x,z:site.z}));lifeTarget=site;renderFish()}
}
// Door dimensions in the original glTF coordinates, recorded before exterior scaling.
const portalSpecs={
 workshop:{label:'키라의 공방',x:0,z:.325,bottom:0,top:.294,width:.154,stairToe:.36,w:9.74,d:5.92},
 pub:{label:'펍',x:-.14,z:.303,bottom:.21,top:.525,width:.205,stairToe:.65,w:10.4,d:8.0,staff:2,staffSpot:[-2.10,-2.52]},
 guild:{label:'모험가 길드',x:0,z:.742,bottom:.05,top:.482,width:.287,stairToe:.85,w:11.2,d:8.5,staff:15,staffSpot:[1.32,-2.65]},
};
const portals=new Map(),interiorRoot=new T.Group(),insideFog=scene.fog;
interiorRoot.visible=false;scene.add(interiorRoot);
const exteriorSky=scene.background;
let activeRoom=null,pendingDoor=null,transitionTimer=0;
const roomButton=$('room-action'),roomState=$('room-state');
function registerDoor(id,placed,turn){
 const data=portalSpecs[id];if(!data)return;
 const {node,base}=placed;
 node.updateWorldMatrix(true,true);
 const center=base.localToWorld(new T.Vector3(data.x,(data.bottom+data.top)/2,data.z));
 const toe=base.localToWorld(new T.Vector3(data.x,0,data.stairToe));
 const direction=new T.Vector3(Math.sin(turn),0,Math.cos(turn));
 toe.addScaledVector(direction,.44);
 const door=new T.Mesh(new T.BoxGeometry(data.width*node.scale.x,(data.top-data.bottom)*node.scale.y,.24),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false}));
 door.position.copy(center);door.rotation.y=turn;door.name=data.label+' 현관';scenery.add(door);
 const point=new T.Vector3(toe.x,0,toe.z);
 portals.set(id,{...data,id,door,point,direction,bounds:{minX:-data.w/2+.29,maxX:data.w/2-.29,minZ:-data.d/2+.29,maxZ:data.d/2-.23},blockers:[],unit:.31});
}
function shell(room,palette) {
 const {group:g,w,d}=room;
 const [plaster,beam,stone,floor]=palette;
 box(g,stone,w+.32,.29,d+.30,0,-.19,0);
 const shades=floor;
 const count=Math.ceil(w/.43);
 for(let i=0;i<count;i++){
  const x=(i+.5)*w/count-w/2;let start=-d/2;
  const ends=[-d/2+1.21+(i%6)*.31,-d/2+3.54+(i%6)*.31,-d/2+5.82+(i%6)*.29,d/2].filter(v=>v<=d/2).sort((a,b)=>a-b);
  for(const end of ends){
   box(g,shades[(i+Math.round(end*3)+13)%shades.length],w/count-.012,.046,end-start-.013,x,-.021,(start+end)/2);
   start=end;
  }
 }
 const h=room.id==='workshop'?2.73:3.36,back=-d/2-.055,left=-w/2-.05;
 box(g,plaster,w+.18,h,.18,0,h/2,back);
 box(g,plaster,.18,h,d+.21,left,h/2,0);
 box(g,stone,.18,.31,d+.1,w/2+.045,.155,0);
 box(g,stone,(w-1.48)/2,.36,.16,-(w+1.48)/4,.18,d/2);
 box(g,stone,(w-1.48)/2,.36,.16,(w+1.48)/4,.18,d/2);
 for(const y of [.14,1.05,h-.08]){
  box(g,beam,w+.2,.13,.12,0,y,back+.104);
  box(g,beam,.12,.13,d+.21,left+.101,y,0);
 }
 for(let x=-w/2;x<w/2+.15;x+=w/Math.ceil(w/2.8))box(g,beam,.154,h,.151,x,h/2,back+.09);
 for(let z=-d/2;z<d/2+.1;z+=d/Math.ceil(d/2.8))box(g,beam,.144,h,.154,left+.078,h/2,z);
 box(g,beam,1.52,.055,.38,0,.026,d/2-.11);
}
function windowAt(group,x,y,z,rotation=0,tint='#a9bba8'){
 const g=new T.Group();g.position.set(x,y,z);g.rotation.y=rotation;group.add(g);
 box(g,'#705040',1.07,.93,.073,0,0,0);
 box(g,tint,.85,.69,.081,0,0,.041);
 box(g,'#a99165',.058,.71,.040,0,0,.091);
 box(g,'#a99165',.87,.056,.04,0,0,.092);
 box(g,'#87684c',1.13,.09,.22,0,-.46,.10);
}
function rug(group,color,w,d,x,z){
 box(group,color,w,.019,d,x,.016,z);
 for(const sign of [-1,1]){
  box(group,'#d4b387',.035,.012,d-.15,x+sign*(w/2-.08),.031,z);
  box(group,'#d4b387',w-.15,.012,.035,x,.03,z+sign*(d/2-.08));
 }
}
function hearth(room,x,z){
 const g=room.group;
 box(g,'#8b817b',1.23,2.72,.21,x,1.36,z-.36);
 for(let row=0;row<8;row++)for(let col=0;col<3;col++)
  box(g,['#95877f','#9e9087','#817875'][(row+col)%3],.353,.168,.042,x-.38+col*.38+(row%2?.041:-.041),.19+row*.194,z-.22);
 box(g,'#766f68',1.31,.105,.94,x,.053,z+.24);
}
async function setProp(room,id,x,z,opts={}){
 const original=(await model(id)).clone(true),a=dimensions(original);
 const factor=opts.height?opts.height/a.size.y:opts.depth?opts.depth/a.size.z:opts.width/a.size.x;
 const group=new T.Group();group.name=id;
 original.position.sub(new T.Vector3(a.center.x,a.box.min.y,a.center.z));
 group.add(original);group.scale.setScalar(factor);
 if(opts.shape)group.scale.multiply(new T.Vector3(...opts.shape));
 group.position.set(x,opts.y??0,z);group.rotation.y=opts.turn??0;room.group.add(group);
 const {size}=dimensions(group);
 if(![size.x,size.y,size.z].every(Number.isFinite))throw Error('Invalid interior dimensions '+id);
 if(opts.solid)room.blockers.push({x,z,w:size.x*.95,d:size.z*.91,key:id});
 room.propCount++;
 return size;
}
