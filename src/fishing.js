// River and lake. The underground spring retains its own small-space minigame.
let angling=null,fishAssets=null
const fishPanel=document.createElement('aside')
fishPanel.id='angler'
fishPanel.hidden=true
fishPanel.innerHTML=`<style>
#angler{position:fixed;inset:0;pointer-events:none;z-index:100000;color:#fff9df;font:600 clamp(13px,2.1vmin,18px) system-ui;text-shadow:0 2px 5px #092322}
#angler button{position:absolute;pointer-events:auto;touch-action:none;user-select:none;color:inherit;background:#123b39ee;border:1px solid #ebd599;border-radius:24px;font:inherit;padding:10px 18px}
#angler .leave{right:3%;top:4%}
#angler .cast{right:max(5%,env(safe-area-inset-right));bottom:max(9%,34px);width:clamp(94px,21vmin,148px);aspect-ratio:1;border:0;border-radius:50%;padding:0;background:transparent;overflow:visible;box-shadow:none;--signal:#9ff9e6;-webkit-tap-highlight-color:transparent}
#angler .cast>*{pointer-events:none}
#angler .cast svg{display:block;width:100%;height:100%;overflow:visible;filter:drop-shadow(0 5px 4px #041719aa)}
#angler .cast:active svg{transform:scale(.96)}
#angler .cast b{position:absolute;left:50%;bottom:-14px;transform:translateX(-50%);background:linear-gradient(#204944,#0c2526);padding:3px 14px;border-radius:14px;border:1px solid #efd295;white-space:nowrap;line-height:1.3;font-size:clamp(13px,2.45vmin,18px);box-shadow:0 3px 6px #06151660}
#angler .cast.warn{--signal:#ff754b}
#angler .cast.warn b{background:#992f1b;color:white}
#angler .cast.bite{--signal:#fff798}
#angler .cast.bite b{background:#ffe38a;color:#402218;text-shadow:none}
#angler .cast.bite svg{animation:fishBitePulse .42s ease-in-out infinite alternate}
@keyframes fishBitePulse{to{filter:drop-shadow(0 0 8px #ffdc54);transform:scale(1.06)}}
@media(max-width:560px){#angler .hint{left:34%;max-width:46%;padding:8px 10px}}
@media(prefers-reduced-motion:reduce){#angler .cast.bite svg{animation:none}}
#angler .hint{position:absolute;left:50%;transform:translateX(-50%);bottom:9%;text-align:center;background:#082526c9;padding:10px 18px;border-radius:18px;max-width:50%;line-height:1.45}
#angler .meter{height:5px;background:#779897;border-radius:6px;margin-top:6px;overflow:hidden}
#angler i{display:block;height:100%;background:#fae29c}
#angler .where{position:absolute;left:4%;top:5%;padding:8px 15px;background:#10312da8;border-radius:15px}
body.angling #kira-hud,body.angling #stick,body.angling #fieldKey,body.angling #fieldHint,body.angling #nav-box,body.angling #kira-actions,body.angling #mapZoomKey,body.angling #kira-clock,body.angling #district,body.angling #room-action{display:none!important}
#angler .duel{position:absolute;left:50%;top:22%;transform:translate(-50%,-50%);width:clamp(185px,32vw,340px);background:linear-gradient(#102e32ed,#071e26de);border:1px solid #c6aa73;border-radius:24px;padding:7px 18px 10px;box-sizing:border-box;box-shadow:0 3px 12px #041b255c;--pull:#ffda87}
#angler .duel.good{--pull:#82f4d4}
#angler .duel.rush{--pull:#ff8856}
#angler .rail{height:30px;position:relative;display:flex;align-items:center;justify-content:space-between;color:#a5c7bc;font-size:20px}
#angler .rail .lit{color:var(--pull);text-shadow:0 0 6px currentColor}
#angler .rail svg{position:absolute;width:38px;height:28px;color:var(--pull);transition:left .22s ease-out;filter:drop-shadow(0 2px 2px #031519)}
#angler .force{height:7px;position:relative;background:#05171c;border-radius:10px;box-shadow:0 1px #487076}
#angler .force em{position:absolute;height:100%;background:var(--pull);border-radius:10px;transition:width .1s}
#angler .force:after{content:"";position:absolute;left:50%;top:-3px;height:13px;width:2px;background:#fff3c5}
#angler .steer{position:absolute;left:4%;bottom:11%;pointer-events:auto;touch-action:none;display:flex;gap:6px;user-select:none}
#angler .steer[hidden]{display:none}
#angler .steer button{position:relative;display:grid;place-items:center;border-radius:50%;width:clamp(52px,12vmin,82px);aspect-ratio:1;padding:0;font-size:24px;color:#ffe3a6;background:radial-gradient(at 35% 25%,#386763,#0c282b 74%);box-shadow:0 3px 6px #05202388,inset 0 0 0 4px #102825,inset 0 0 0 5px #b6945d}
#angler .steer button.aim{color:#92ffe5;border-color:#86ffdf;box-shadow:0 0 9px #68efd5,inset 0 0 0 3px #133332}
#angler .steer button.pressed{background:#237e6b;color:white;transform:translateY(3px)}
#angler .steer button.wrong{background:#933f32}
@media(max-width:670px){#angler .hint{left:50%;bottom:3%;max-width:35%;font-size:12px}#angler .steer{left:2%;bottom:16%}#angler .cast{right:3%;bottom:15%}}
@media(max-width:460px){#angler .steer,#angler .cast{bottom:18%}#angler .hint{max-width:80%;width:max-content}}
#angler.trophy .hint{color:#ffe6a1;border:1px solid #fbd67d;background:linear-gradient(120deg,#40284aee,#211730ee);box-shadow:0 0 14px #ffbf4f60}
#angler.trophy .duel{border-color:#ffe095;box-shadow:0 0 14px #ffbf4f65}
</style><span class="where"></span><button class="leave">그만하기</button><div class="hint"><span></span><div class="meter" hidden><i></i></div></div><button class="cast">던지기</button>`
document.body.append(fishPanel)
const fishUI=s=>fishPanel.querySelector(s),fishButton=fishUI('.cast')
// The handle drives the drum while winding. The drag lets only the drum pay out.
const reelHoles=Array.from({length:10},(_,i)=>'<g transform="rotate('+36*i+' 64 64)"><circle cx="64" cy="32" r="7.8" fill="#081e21" stroke="#eccb89" stroke-width="1.2"/><path d="M58 34Q64 28 70 34M60 37Q64 33 68 37" stroke="#4b9b94" fill="none" stroke-width="1.5"/></g>').join('')
const reelArt=`<svg viewBox="0 0 128 128" aria-hidden="true">
<defs>
<linearGradient id="fishGold" x2=".35" y2="1"><stop stop-color="#fff4c2"/><stop offset=".25" stop-color="#e8b66a"/><stop offset=".46" stop-color="#906037"/><stop offset=".7" stop-color="#ffe5a0"/><stop offset="1" stop-color="#a3652e"/></linearGradient>
<radialGradient id="fishEnamel" cx=".3" cy=".22" r=".8"><stop stop-color="#4b9389"/><stop offset=".48" stop-color="#195354"/><stop offset="1" stop-color="#081e29"/></radialGradient>
<radialGradient id="fishWood" cx=".32" cy=".22" r=".78"><stop stop-color="#ffcc8f"/><stop offset=".32" stop-color="#bc6631"/><stop offset=".78" stop-color="#743618"/><stop offset="1" stop-color="#321a13"/></radialGradient>
</defs>
<circle cx="64" cy="64" r="61" fill="#12232a" stroke="#5a4028" stroke-width="2"/>
<circle cx="64" cy="64" r="58" fill="none" stroke="url(#fishGold)" stroke-width="5"/>
<circle cx="64" cy="64" r="52" fill="#06202a" stroke="#071621" stroke-width="5"/>
<circle class="drag-ring" cx="64" cy="64" r="52" fill="none" stroke="var(--signal)" stroke-width="4" pathLength="100" stroke-dasharray="100 100" stroke-linecap="round" transform="rotate(-90 64 64)"/>
<circle cx="64" cy="64" r="46" fill="url(#fishEnamel)" stroke="url(#fishGold)" stroke-width="4"/>
<g class="drum">${reelHoles}<path d="M51 22Q64 18 77 22" stroke="#fff5c5" fill="none" stroke-width="2.5" stroke-linecap="round"/>
<circle cx="64" cy="64" r="21" fill="#0d353b" stroke="#b8894b" stroke-width="2"/>
<circle cx="64" cy="64" r="17" fill="none" stroke="#489387" stroke-width="4" stroke-dasharray="1.6 3.7"/></g>
<g class="crank">
<path d="M43 84L89 38" stroke="#071516" stroke-opacity=".7" stroke-width="16" stroke-linecap="round"/>
<path d="M43 81L88 36" stroke="url(#fishGold)" stroke-width="13" stroke-linecap="round"/>
<circle cx="43" cy="81" r="6" fill="#183e40" stroke="#ffe2a1" stroke-width="2"/>
<circle cx="89" cy="37" r="12" fill="#351e13" stroke="#f3c67a" stroke-width="2"/>
<circle cx="89" cy="34" r="11" fill="url(#fishWood)" stroke="#512a13"/>
<path d="M82 31Q85 25 92 27" stroke="#ffdc9a" fill="none" stroke-linecap="round" stroke-width="2"/></g>
<circle cx="64" cy="64" r="12" fill="url(#fishGold)" stroke="#432d1a" stroke-width="1.5"/>
<circle cx="64" cy="64" r="8" fill="url(#fishEnamel)" stroke="#65481f"/>
<path d="M64 57L66 62L71 64L66 66L64 71L62 66L57 64L62 62Z" fill="#ffebaa"/>
</svg>`
fishButton.innerHTML=reelArt.replaceAll('\n','')+'<b>던지기</b>'
const reelParts={drum:fishUI('.drum'),crank:fishUI('.crank'),ring:fishUI('.drag-ring'),label:fishUI('.cast b')}
function reelTick(a,f,dt){
 const winding=a.phase==='reel'&&f?.held
 const payout=a.phase==='reel'&&!winding&&a.run
 const casting=a.phase==='wait'&&a.t<.78
 const speed=casting?-520:payout?-305:winding?(a.run?125:260):0
 a.crankAngle=((a.crankAngle||0)+(winding?speed*dt:0))%360
 a.drumAngle=((a.drumAngle||0)+speed*dt)%360
 reelParts.drum.setAttribute('transform','rotate('+a.drumAngle+' 64 64)')
 reelParts.crank.setAttribute('transform','rotate('+a.crankAngle+' 64 64)')
 reelParts.ring.setAttribute('stroke-dasharray',(a.phase==='reel'?Math.max(1,f.tension):100)+' 100')
 fishButton.classList.toggle('bite',a.phase==='bite')
}
function fishHint(label,button,progress=null,warn=false){
 fishUI('.hint span').textContent=label
 if(reelParts.label.textContent!==button)reelParts.label.textContent=button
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
 // Lake banks are irregular. Cast past the reeds, never onto a path or bridge.
 let spot=center.clone()
 if(!river){
  const toward=center.clone().sub(base).setY(0).normalize()
  let best=Infinity
  for(const angle of [0,.22,-.22,.44,-.44,.66,-.66]){
   const v=toward.clone().applyAxisAngle(new T.Vector3(0,1,0),angle)
   for(let d=3;d<20;d+=.25){
    const pt=base.clone().addScaledVector(v,d).setY(-.18)
    if(wetDistance(p,pt.x,pt.z)>.82||waterCrossing(p,pt.x,pt.z))continue
    const cost=d+Math.abs(angle)*3
    if(cost<best){best=cost;spot=pt}
    break
   }
  }
 }
 const dir=spot.clone().sub(base).setY(0).normalize()
 const side=new T.Vector3(dir.z,0,-dir.x)

 const a=angling={site,base,dir,side,spot,phase:'loading',time:0,t:0,round:0,heading:player.heading}
 fishPanel.hidden=false;document.body.classList.add('angling')
 fishUI('.where').textContent=(river?'은물내':'달그림자 호수')
 fishHint('물가를 살피고 있습니다','준비')
 fishAssets??=loadAngling()
 fishAssets.then(asset=>{
  if(a!==angling)return
  Object.assign(a,asset);scene.add(a.group)
  a.markers=activeField.group.children.filter(o=>o.userData.fishMarker&&o.visible);for(const m of a.markers)m.visible=false
  player.heading=Math.atan2(dir.x,dir.z);playerRig.group.rotation.y=player.heading
  a.phase='idle';fishPose(a,'Idle')
  fishHint(fishBait()?ITEM_DATA[fishBait()].name+' · '+countItem(core.inventory,fishBait())+'개':'미끼가 없습니다','던지기')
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
  resetSteering();a.group?.removeFromParent();angling=null;fishPanel.hidden=true;fishPanel.classList.remove('trophy')
  document.body.classList.remove('angling')
  player.heading=a.heading;playerRig.group.rotation.y=a.heading
  animateActor(playerRig,false,0)

 }
 fishClose()
}
fishUI('.leave').onclick=()=>lifeClose()
fishPanel.insertAdjacentHTML('beforeend',`
<div class="duel" hidden>
 <div class="rail"><span>‹‹</span><svg viewBox="0 0 48 30" aria-hidden="true"><path fill="currentColor" d="M2 4L14 11Q20 5 25 6L20 1Q30 0 35 7Q42 9 47 15Q41 24 29 24L23 29L24 23Q17 22 14 18L2 26L5 15Z"/><path stroke="#15383b" stroke-width="1.7" fill="none" d="M34 9Q28 15 34 21M16 15L24 12L22 17"/><circle cx="38" cy="13" r="2.3" fill="#11313b"/></svg><span>››</span></div>
 <div class="force"><em></em></div>
</div>
<div class="steer" hidden><button aria-label="왼쪽으로 당기기">◀</button><button aria-label="오른쪽으로 당기기">▶</button></div>`)
const duel=fishUI('.duel'),steer=fishUI('.steer'),forceBar=fishUI('.force em'),fishIcon=fishUI('.rail svg')
const fishKeys=new Set()
let steerPointer=null,reelPointer=null,padDirection=0
function resetSteering(){
 steerPointer=reelPointer=null;padDirection=0;fishKeys.clear()
 duel.hidden=steer.hidden=true
}
function fishDirection(){
 const left=fishKeys.has('arrowleft')||fishKeys.has('a')
 const right=fishKeys.has('arrowright')||fishKeys.has('d')
 return padDirection||Number(right)-Number(left)
}
for(const type of ['keydown','keyup'])window.addEventListener(type,e=>{
 const key=e.key.toLowerCase()
 if(!angling||!['arrowleft','arrowright','a','d'].includes(key))return
 e.preventDefault();e.stopImmediatePropagation()
 if(type==='keyup')fishKeys.delete(key)
 else fishKeys.add(key)
},true)
function setPad(e){
 const rect=steer.getBoundingClientRect()
 padDirection=e.clientX<rect.left+rect.width/2?-1:1
}
steer.onpointerdown=e=>{
 if(steerPointer!==null||e.button!==0)return
 e.preventDefault();steerPointer=e.pointerId;steer.setPointerCapture(e.pointerId);setPad(e)
}
steer.onpointermove=e=>{if(steerPointer===e.pointerId)setPad(e)}
steer.onpointerup=steer.onpointercancel=steer.onlostpointercapture=e=>{
 if(steerPointer===e.pointerId){steerPointer=null;padDirection=0}
}
function simpleFishing(a,f,dt){
 a.drift=-.49*Math.sin(a.time*3.1)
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
function specialCatch(site,day,serial,reward){
 if(!['A13','A27','A40','A48'].includes(reward))return false
 return lifeHash([serial,day,site,reward,'trophy'].join(':'))<.10
}
function fightFish(a,f,dt){
 duel.hidden=steer.hidden=false
 // A burst ends with a turn. Use a separate clock so the loot roll is unaffected.
 if(a.t>=a.turnAt){
  a.pull*=-1
  a.turnStart=a.t
  a.turnAt=a.t+(a.big?3.55:2.95)+.72*lifeHash(a.site.id+'turn'+a.round+':'+a.turnAt)
 }
 const remaining=a.turnAt-a.t,burst=a.big?1.24:.82
 a.run=remaining<burst
 const signal=remaining<burst+.38
 const power=a.run?.96:.46+.13*Math.sin(a.t*4)+.11*Math.sin(a.t*2)
 const steerDir=fishDirection(),good=steerDir===-a.pull,wrong=steerDir===a.pull
 const ease=1-Math.exp(-dt*6)
 a.drift+=((a.pull*power*(good?.66:wrong?1.18:1))-a.drift)*ease
 a.lean+=(steerDir-a.lean)*ease
 const grace=a.t-a.turnStart<.42
 const winding=f.held&&!a.run
 const strain=good||grace?0:wrong?17:8
 f.tension=T.MathUtils.clamp(f.tension+dt*(a.run?(f.held?58:-10):(f.held?6+strain:-26)),0,100)
 const release=signal||f.tension>78
 const speed=(a.big?13:20)*(good?1:grace?.5:wrong?-.32:.15)
 a.progress=Math.max(0,a.progress+dt*(winding?speed:a.run?(f.held?-9:-2):-1))
 f.bad=Math.max(0,f.bad+dt*(f.tension>=96||f.tension<3?1:-1))
 if(a.t>.36)fishPose(a,a.run?'Struggling':f.held?'Reeling':'Idle')
 fishIcon.style.left=(50+a.pull*power*31)+'%'
 fishIcon.style.transform='translateX(-50%) scaleX('+a.pull+')'
 forceBar.style.left=a.pull>0?'50%':'auto';forceBar.style.right=a.pull<0?'50%':'auto'
 forceBar.style.width=(power*50)+'%'
 duel.classList.toggle('rush',release);duel.classList.toggle('good',good)
 for(let i=0;i<2;i++){
  const sign=i*2-1,button=steer.children[i]
  fishUI('.rail').children[i*2].classList.toggle('lit',sign===a.pull)
  button.classList.toggle('aim',!release&&sign===-a.pull)
  button.classList.toggle('pressed',steerDir===sign)
  button.classList.toggle('wrong',wrong&&!release&&steerDir===sign)
 }
 const hint=release?'릴에서 손을 떼세요':(a.pull>0?'◀ 왼쪽':'오른쪽 ▶')+(good?' · 감으세요':'으로 당기세요')
 fishHint(hint,release?'놓기':'감기',a.progress,release)
 if(f.bad>=1.1+.25*Math.max(0,toolTier('rod')-1))fishResult(a,false)
 else if(a.progress>=100)fishResult(a,true)
}

function fishPress(){
 const a=angling
 if(!a||a.phase==='loading')return
 if(a.phase==='result'&&a.t<.85)return
 if(a.phase==='idle'||a.phase==='result'){
  const bait=fishBait()
  if(!bait||!lifeCost(5)){fishHint(!bait?'미끼가 없습니다':'체력이 부족합니다','대기');return}
  const serial=life().serial
  const f={site:a.site,bait,elapsed:0,bite:2.2+lifeHash(core.day+':'+serial)*2.8,tension:42,held:false,bad:0}
  f.reward=fishRoll(f,serial+1)
  {
   const bag=cloneBag(core.inventory)
   if(!takeStack(bag,bait,1)||!addStack(bag,f.reward,1,itemQuality(f.reward,a.site.id+(serial+1),'fish'),bagCap(core))){fishHint('가방에 자리가 없습니다','대기');return}
   if(!takeStack(core.inventory,bait,1))return
   life().serial++
  }
  lifeFishing=f;a.round++;a.phase='wait';a.t=0;a.win=false;a.run=false;a.progress=0
  a.bycatch=['A14','A55'].includes(f.reward)
  a.special=specialCatch(a.site.id,core.day,serial,f.reward)
  fishPanel.classList.remove('trophy')
  a.big=['A27','A40','A48'].includes(f.reward)
  fishPose(a,'Cast');fishHint('찌가 잠기면 길게 누르세요','입질 대기')
 }else if(a.phase==='bite'){
  Object.assign(a,{pull:a.round%2?1:-1,turnAt:a.big?3.8:3.1,turnStart:0,lean:0,drift:0});a.phase='reel';a.t=0;lifeFishing.held=true;fishPose(a,'Tug')
 }else if(a.phase==='reel')lifeFishing.held=true
}
fishButton.onpointerdown=e=>{if(reelPointer!==null||e.button!==0)return;e.preventDefault();reelPointer=e.pointerId;fishButton.setPointerCapture(e.pointerId);fishPress()}
function releaseFish(e){if(e?.pointerId!=null&&e.pointerId!==reelPointer)return;reelPointer=null;if(e?.pointerId==null){fishKeys.clear();steerPointer=null;padDirection=0}if(angling&&lifeFishing)lifeFishing.held=false}
fishButton.onpointerup=fishButton.onpointercancel=fishButton.onlostpointercapture=releaseFish
window.addEventListener('blur',releaseFish)
document.addEventListener('visibilitychange',releaseFish)
function fishResult(a,win){
 const f=lifeFishing
 resetSteering();a.phase='result';a.win=win;a.t=0
 lifeFishEnd(win)
 fishPose(a,win?'Catch':'Idle')
 fishHint(win?(a.special?'★ 특수 개체 · ':'')+ITEM_DATA[f.reward].name+' +1':'물고기를 놓쳤습니다','재투척')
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
    a.phase='bite';a.t=0;fishPose(a,'Bite')
    fishPanel.classList.toggle('trophy',a.special)
    fishHint(a.special?'★ 특수 개체! 좌우 승부':'지금 누르세요!','챔질')
   }
  }else if(a.phase==='bite'){
   if(a.t>1.65)fishResult(a,false)
  }else if(a.phase==='reel'){
   if(a.special)fightFish(a,f,dt)
   else simpleFishing(a,f,dt)
  }
 }
 reelTick(a,lifeFishing,dt)
 const {base,side,dir,spot,cork,ring,shaft,line,time:t}=a
 const target=base.clone().lerp(spot,.48);target.y+=.34
 const zoom=Math.max(1,base.distanceTo(spot)/4.7)*Math.max(1,1.24/camera.aspect)
 camera.position.copy(target).addScaledVector(dir,-3.1*zoom).addScaledVector(side,-4.5*zoom)
 camera.position.y+=3.85*zoom;camera.lookAt(target)
 playerRig.mixer.update(dt)
 const hand=playerRig.skin.getObjectByName('handslotr')??playerRig.skin.getObjectByName('handr')
 hand.getWorldPosition(shaft.position)
 const reel=a.phase==='reel',bite=a.phase==='bite',cast=a.phase==='wait',caught=a.phase==='result'&&a.win
 const tilt=cast&&a.t<.75?1.5-1.16*a.t/.75:caught?1.12:reel?.72-.36*f.tension/100+.055*Math.sin(12*t):.34
 const axis=dir.clone().multiplyScalar(Math.cos(tilt)).setY(Math.sin(tilt))
 if(reel)axis.addScaledVector(side,-a.lean*.43).normalize()
 shaft.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis)
 const tip=shaft.position.clone().addScaledVector(axis,1.93)
 cork.visible=cast||reel||bite
 const landing=caught&&!a.bycatch&&a.t<1.45
 line.visible=cork.visible||landing
 cork.position.copy(spot).addScaledVector(side,reel?-a.drift*.94:0)
 if(cast&&a.t<.76){
  const u=Math.max(0,(a.t-.24)/.52)
  cork.position.lerp(tip,1-u);cork.position.y+=Math.sin(u*Math.PI)*1.2
 }else cork.position.y+=bite?-.24:.035*Math.sin(t*6)
 if(reel)cork.position.addScaledVector(dir,-a.progress*.009+.24*a.drift)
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
