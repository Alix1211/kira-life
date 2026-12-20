// River and lake. The underground spring retains its own small-space minigame.
let angling=null,fishPractice=false,fishAssets=null
const fishPanel=document.createElement('aside')
fishPanel.id='angler'
fishPanel.hidden=true
fishPanel.innerHTML=`<style>
#angler{position:fixed;inset:0;pointer-events:none;z-index:100000;color:#fff9df;font:600 clamp(13px,2.1vmin,18px) system-ui;text-shadow:0 2px 5px #092322}
#angler button{position:absolute;pointer-events:auto;touch-action:none;user-select:none;color:inherit;background:#123b39ee;border:1px solid #ebd599;border-radius:24px;font:inherit;padding:10px 18px}
#angler .leave{right:3%;top:4%}
#angler .cast{right:6%;bottom:10%;border-radius:50%;width:clamp(82px,17vmin,132px);aspect-ratio:1;box-shadow:0 0 0 4px #123b3977,inset 0 0 18px #86cdb540;font-size:1.12em}
#angler .cast:active{background:#286e61}
#angler .cast.warn{background:#8c4132}
#angler .hint{position:absolute;left:50%;transform:translateX(-50%);bottom:9%;text-align:center;background:#082526c9;padding:10px 18px;border-radius:18px;max-width:50%;line-height:1.45}
#angler .meter{height:5px;background:#779897;border-radius:6px;margin-top:6px;overflow:hidden}
#angler i{display:block;height:100%;background:#fae29c}
#angler .where{position:absolute;left:4%;top:5%;padding:8px 15px;background:#10312da8;border-radius:15px}
body.angling #kira-hud,body.angling #stick,body.angling #fieldKey,body.angling #fieldHint,body.angling #nav-box,body.angling #kira-actions,body.angling #mapZoomKey,body.angling #kira-clock,body.angling #district,body.angling #room-action{display:none!important}
</style><span class="where"></span><button class="leave">그만하기</button><div class="hint"><span></span><div class="meter" hidden><i></i></div></div><button class="cast">던지기</button>`
document.body.append(fishPanel)
const fishUI=s=>fishPanel.querySelector(s),fishButton=fishUI('.cast')
function fishHint(label,button,progress=null,warn=false){
 fishUI('.hint span').textContent=label
 fishButton.textContent=button
 fishButton.classList.toggle('warn',warn)
 fishUI('.meter').hidden=progress===null
 fishUI('i').style.width=Math.max(0,Math.min(100,progress))+'%'
}
async function loadAngling(){
 const [small,big,rod,motions]=await Promise.all([load('fishing-tetra'),load('fishing-koi'),load('fishing-rod'),lifeLoadMotions()])
 const group=new T.Group()
 const swimmers=[small,big].map(({scene:mesh,animations},i)=>{
  const body=new T.Group(),bounds=new T.Box3().setFromObject(mesh)
  const size=bounds.getSize(new T.Vector3())
  mesh.position.sub(bounds.getCenter(new T.Vector3()))
  body.scale.setScalar((i?.90:.56)/Math.max(size.x,size.y,size.z))
  body.add(mesh);group.add(body)
  const mixer=new T.AnimationMixer(mesh)
  mesh.traverse(o=>{if(o.isMesh)o.frustumCulled=false})
  return {body,mixer,swim(name){
   const clip=animations.find(c=>c.name.endsWith(name))
   if(clip&&this.clip!==clip){mixer.stopAllAction();mixer.clipAction(clip).play();this.clip=clip}
  }}
 })
 const pole=rod.scene,box=new T.Box3().setFromObject(pole),height=box.max.y-box.min.y
 const shaft=new T.Group();pole.position.y-=box.min.y+height*.09
 shaft.add(pole);shaft.scale.setScalar(2.12/height);group.add(shaft)
 const cork=new T.Group();group.add(cork)
 for(const [y,color,r] of [[0,0xfaf5d2,.073],[.088,0xff5129,.055]]){
  const part=new T.Mesh(new T.SphereGeometry(r,12,10),new T.MeshBasicMaterial({color}))
  part.position.y=y;cork.add(part)
 }
 const ring=new T.Mesh(new T.RingGeometry(.94,1,48),new T.MeshBasicMaterial({color:0xd0ffff,transparent:true,side:T.DoubleSide}))
 ring.rotation.x=-Math.PI/2;group.add(ring)
 const line=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:13},()=>new T.Vector3())),new T.LineBasicMaterial({color:0xfffadc,transparent:true,opacity:.83}))
 line.frustumCulled=false;group.add(line)
 return {group,swimmers,shaft,cork,ring,line,motions}
}
const fishLegacy=renderFish,fishClose=lifeClose
function fishBait(){return ['P121','P42','P15','A15'].find(id=>countItem(core.inventory,id)>0)}
renderFish=function(){
 if(angling)return
 if(!['river','lake'].includes(activeField?.id))return fishLegacy()
 if(!lifeOpen('fish','낚시'))return
 lifeWindow.hidden=true
 const site=lifeTarget,p=activeField.plan,river=p.waterType==='river'
 const center=new T.Vector3(...(river?[riverX(site.z),-.18,site.z]:[p.shore[0],-.18,p.shore[1]]))
 const base=new T.Vector3(player.x,areaHeight(player.x,player.z),player.z)
 const dir=center.clone().sub(base).setY(0).normalize()
 const side=new T.Vector3(dir.z,0,-dir.x)
 const spot=new T.Vector3(site.x,-.18,site.z).addScaledVector(dir,Math.min(4,Math.hypot(center.x-site.x,center.z-site.z)))
 const a=angling={site,base,dir,side,spot,phase:'loading',time:0,t:0,round:0,heading:player.heading}
 fishPanel.hidden=false;document.body.classList.add('angling')
 fishUI('.where').textContent=(river?'은물내':'달그림자 호수')+(fishPractice?' · 연습':'')
 fishHint('물가를 살피고 있습니다','준비')
 fishAssets??=loadAngling()
 fishAssets.then(asset=>{
  if(a!==angling)return
  Object.assign(a,asset);scene.add(a.group)
  a.markers=activeField.group.children.filter(o=>o.userData.fishMarker&&o.visible);for(const m of a.markers)m.visible=false
  player.heading=Math.atan2(dir.x,dir.z);playerRig.group.rotation.y=player.heading
  a.phase='idle';fishPose(a,'Idle')
  fishHint(fishPractice?'미끼 소모 없이 연습합니다':fishBait()?ITEM_DATA[fishBait()].name+' · '+countItem(core.inventory,fishBait())+'개':'미끼가 없습니다','던지기')
 }).catch(e=>{console.error(e);fishAssets=null;if(a===angling){lifeClose();coreToast('낚시 장비를 불러오지 못했습니다.')}})
}
function fishPose(a,name){
 if(a.pose===name)return
 a.pose=name
 const clip=a.motions['Fishing_'+name]
 if(!clip)return
 animateOnce(playerRig,clip)
 if(['Idle','Reeling','Struggling'].includes(name))playerRig.current.setLoop(T.LoopRepeat,Infinity)
 else playerRig.current.setEffectiveTimeScale(clip.duration/(name==='Cast'?.75:.48))
}
lifeClose=function(){
 const a=angling
 if(a){
  for(const m of a.markers??[])m.visible=true
  a.group?.removeFromParent();angling=null;fishPanel.hidden=true
  document.body.classList.remove('angling')
  player.heading=a.heading;playerRig.group.rotation.y=a.heading
  animateActor(playerRig,false,0)
  if(fishPractice)lifeFishing=null
  fishPractice=false
 }
 fishClose()
}
fishUI('.leave').onclick=()=>lifeClose()
function fishPress(){
 const a=angling
 if(!a||a.phase==='loading')return
 if(a.phase==='result'&&a.t<.85)return
 if(a.phase==='idle'||a.phase==='result'){
  const bait=fishPractice?'A15':fishBait()
  if(!bait||!fishPractice&&!lifeCost(5)){fishHint(!bait?'미끼가 없습니다':'체력이 부족합니다','대기');return}
  const serial=fishPractice?a.round:life().serial
  const f={site:a.site,bait,elapsed:0,bite:2.2+lifeHash(core.day+':'+serial)*2.8,tension:42,held:false,bad:0}
  f.reward=fishPractice?['A13','A27','A40'][a.round%3]:fishRoll(f,serial+1)
  if(!fishPractice){
   const bag=cloneBag(core.inventory)
   if(!takeStack(bag,bait,1)||!addStack(bag,f.reward,1,itemQuality(f.reward,a.site.id+(serial+1),'fish'),bagCap(core))){fishHint('가방에 자리가 없습니다','대기');return}
   if(!takeStack(core.inventory,bait,1))return
   life().serial++
  }
  lifeFishing=f;a.round++;a.phase='wait';a.t=0;a.win=false;a.run=false;a.progress=0
  a.bycatch=['A14','A55'].includes(f.reward)
  a.big=['A27','A40','A48'].includes(f.reward)
  fishPose(a,'Cast');fishHint('찌가 잠기면 길게 누르세요','입질 대기')
 }else if(a.phase==='bite'){
  a.phase='reel';a.t=0;lifeFishing.held=true;fishPose(a,'Tug')
 }else if(a.phase==='reel')lifeFishing.held=true
}
fishButton.onpointerdown=e=>{if(!e.isPrimary)return;e.preventDefault();fishButton.setPointerCapture(e.pointerId);fishPress()}
function releaseFish(){if(angling&&lifeFishing)lifeFishing.held=false}
fishButton.onpointerup=fishButton.onpointercancel=fishButton.onlostpointercapture=releaseFish
window.addEventListener('blur',releaseFish)
document.addEventListener('visibilitychange',releaseFish)
function fishResult(a,win){
 const f=lifeFishing
 a.phase='result';a.win=win;a.t=0
 if(fishPractice)lifeFishing=null
 else lifeFishEnd(win)
 fishPose(a,win?'Catch':'Idle')
 fishHint(win?ITEM_DATA[f.reward].name+(fishPractice?' · 연습 성공':' +1'):'물고기를 놓쳤습니다','재투척')
}
function fishFrame(delta){
 const a=angling
 if(!a.group||document.hidden)return
 const dt=Math.min(delta,.22),f=lifeFishing
 a.t+=dt;a.time+=dt
 if(f){
  f.elapsed+=dt
  if(a.phase==='wait'){
   if(a.t>.75)fishPose(a,'Idle')
   if(f.elapsed>=f.bite){
    a.phase='bite';a.t=0;fishPose(a,'Bite');fishHint('지금 누르세요!','챔질')
   }
  }else if(a.phase==='bite'){
   if(a.t>1.65)fishResult(a,false)
  }else if(a.phase==='reel'){
   const cycle=a.big?4.4:3.2,phase=a.t%cycle
   a.run=phase>cycle-(a.big?1.45:.82)
   const warn=phase>cycle-(a.big?1.92:1.24)
   if(a.t>.36)fishPose(a,a.run?'Struggling':f.held?'Reeling':'Idle')
   f.tension=T.MathUtils.clamp(f.tension+dt*((f.held?10:-32)+(a.run?23:-4)),0,100)
   a.progress=Math.max(0,a.progress+dt*(f.held?(a.run?1:a.big?12:19):a.run?-5:-1))
   f.bad=Math.max(0,f.bad+dt*(f.tension>=95||f.tension<4?1:-1))
   fishHint(f.tension<18?'줄이 느슨합니다 · 감으세요':(warn&&f.tension>32)||f.tension>78?'손을 떼고 줄을 푸세요':'길게 눌러 감으세요',(warn&&f.tension>32)||f.tension>78?'놓기':'감기',a.progress,(warn&&f.tension>32)||f.tension>78)
   if(f.bad>=1.25+.25*Math.max(0,toolTier('rod')-1))fishResult(a,false)
   else if(a.progress>=100)fishResult(a,true)
  }
 }
 const {base,side,dir,spot,cork,ring,shaft,line,time:t}=a
 const target=base.clone().lerp(spot,.53);target.y+=.34
 const zoom=Math.max(1,1.24/camera.aspect)
 camera.position.copy(target).addScaledVector(dir,-3.1*zoom).addScaledVector(side,-4.5*zoom)
 camera.position.y+=3.85*zoom;camera.lookAt(target)
 playerRig.mixer.update(dt)
 const hand=playerRig.skin.getObjectByName('handslotr')??playerRig.skin.getObjectByName('handr')
 hand.getWorldPosition(shaft.position)
 const reel=a.phase==='reel',bite=a.phase==='bite',cast=a.phase==='wait',caught=a.phase==='result'&&a.win
 const tilt=cast&&a.t<.75?1.5-1.16*a.t/.75:caught?1.12:reel?.72-.36*f.tension/100+.055*Math.sin(12*t):.34
 const axis=dir.clone().multiplyScalar(Math.cos(tilt)).setY(Math.sin(tilt))
 shaft.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis)
 const tip=shaft.position.clone().addScaledVector(axis,1.93)
 cork.visible=cast||reel||bite
 const landing=caught&&!a.bycatch&&a.t<1.45
 line.visible=cork.visible||landing
 cork.position.copy(spot).addScaledVector(side,reel?Math.sin(t*3.1)*.46:0)
 if(cast&&a.t<.76){
  const u=Math.max(0,(a.t-.24)/.52)
  cork.position.lerp(tip,1-u);cork.position.y+=Math.sin(u*Math.PI)*1.2
 }else cork.position.y+=bite?-.24:.035*Math.sin(t*6)
 if(reel)cork.position.addScaledVector(dir,-a.progress*.009)
 const end=cork.position.clone()
 if(landing){
  const u=Math.min(1,a.t/.75)
  end.lerpVectors(spot,base.clone().addScaledVector(dir,1).setY(base.y+1.06),u)
  end.y+=Math.sin(Math.PI*u)*1.25
 }
 const points=line.geometry.attributes.position
 for(let i=0;i<=12;i++){
  const u=i/12,v=tip.clone().lerp(end,u)
  points.setXYZ(i,v.x,v.y-Math.sin(Math.PI*u)*(reel?.04:.19),v.z)
 }
 points.needsUpdate=true
 ring.visible=bite||reel||cast&&a.t>.76
 ring.position.copy(cork.position);ring.position.y=-.145
 const wave=t*(bite?3:1.5)%1
 ring.scale.setScalar(.12+wave*(bite||reel?.85:.48));ring.material.opacity=1-wave
 for(const [i,fish] of a.swimmers.entries()){
  const body=fish.body,selected=!a.bycatch&&+!!a.big===i
  const hooked=selected&&(reel||bite),jump=selected&&caught&&a.t<1.45
  fish.swim(jump?'Out_Of_Water':hooked?'Swimming_Fast':'Swimming_Normal')
  fish.mixer.update(dt)
  const phase=t*.9+i*Math.PI
  body.position.copy(spot).addScaledVector(side,Math.sin(phase)*1.1).addScaledVector(dir,.52*Math.cos(phase))
  body.position.y=-.19+.025*Math.sin(phase*4)
  body.rotation.y=player.heading+Math.atan2(Math.cos(phase),-.5*Math.sin(phase))
  if(hooked){
   body.position.copy(cork.position);body.position.y=-.15+(a.run?.12*Math.sin(t*13):0)
   body.rotation.y=player.heading+Math.PI+.75*Math.sin(5*t)
  }
  if(jump){
   body.position.copy(end)
   body.rotation.y=player.heading+1.4
  }
 }
}
