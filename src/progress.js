// R05: opening quest navigation and actual craft completion, no quest bypass.
function earlyRecipe(){const m=life().main;if(m===3){try{craftPlan('P03',1,core,true);return 'P03';}catch{}try{craftPlan('P05',1,core,true);return 'P05';}catch{}return 'P03';}return ({2:'P01',4:'P09',5:'P09',6:'P09'})[m];}
function earlyCraftFinish(){const l=life();if(activeRoom?.id==='workshop'&&l.started&&[2,5].includes(l.main)&&mainCheck(l.main)){lifeClose();return mainFinish();}return false;}
function earlyMissing(){const l=life(),id=earlyRecipe();if(!l.started||!id||mainCheck(l.main))return null;let choices=l.main===3?['P03','P05']:[id];for(const key of choices){try{craftPlan(key,1,core,true);return null;}catch{}}
// Identify raw inputs of the selected recipe, including automatic intermediates.
const stock={};for(const x of [...core.inventory,...(l.workshop>=2?core.storage:[])])if(!x.protected&&!x.charge)stock[x.id]=(stock[x.id]??0)+x.n;
function needed(key,n){const have=Math.min(stock[key]??0,n);stock[key]=(stock[key]??0)-have;n-=have;if(!n)return null;const i=ITEM_DATA[key];if(!i.inp)return {id:key,n};if(!recipeAllowed(i))return null;for(const [mat,num] of Object.entries(i.inp)){const r=needed(mat,num*Math.ceil(n/i.out));if(r)return r;}return null;}
for(const [mat,n] of Object.entries(ITEM_DATA[id].inp)){const r=needed(mat,n);if(r)return r;}return null;}
function earlyTask(){const l=life(),m=l.main;if(m>6)return '';if(!l.started)return npcName(mainNPC[m])+' 만나기';if(m===1)return '새 공방 살펴보기';if(mainCheck(m)&&[3,6].includes(m))return npcName(mainNPC[m])+'에게 보고';return story()?.goal??'';}
const r05Nav=navMainTarget;navMainTarget=function(){const l=life(),m=l.main;if(l.started&&[2,3,4,5,6].includes(m)){if(mainCheck(m)&&[3,4,6].includes(m))return {id:npcScheduleRoom(mainNPC[m])??'village',n:mainNPC[m],label:npcName(mainNPC[m]),symbol:'?'};return null;}return r05Nav();};
// Update the selected objective on the journal without exposing future quests.
const r05Journal=renderJournal;renderJournal=function(){r05Journal();if(lifeView==='journal'&&earlyTask())lifeContent.insertAdjacentHTML('afterbegin','<h3 class="r05-current">'+htmlSafe(earlyTask())+'</h3>');};

// R06: locked, telegraphed attacks; fixed-stat combat; actual sword trail and hit feedback.
const combatProfiles={
 C01:['cone',1.45,1.0,.48,.66,1.2],C02:['line',2.9,.65,.72,.90,1.4],C03:['cone',1.65,1.0,.50,.85,1.3],C04:['combo',1.85,1.0,.46,.9,1.6],C05:['circle',1.75,0,.75,1.05,1.1],C06:['bolt',5,.28,.72,1.25,1.35],C07:['circle',2.0,0,.8,1.1,1.15],C08:['bolt',5.5,.28,.80,1.35,1.4],C09:['cone',2.15,1.05,.85,1.2,1.3],C10:['dash',3.4,.65,.65,1.05,1.6],C11:['cone',3.0,.7,.90,1.2,1.1],C12:['guard',1.85,.85,.7,1.0,1.2],C13:['dash',3.6,.8,.9,1.35,1.1],C14:['circle',2.5,0,.9,1.2,1.1],C15:['circle',2.25,0,.8,1.1,1.25],C16:['dash',3.8,.72,.8,1.15,1.5],C17:['guard',2.15,1.0,.8,1.0,1.3],C18:['bolt',5.5,.34,.85,1.25,1.4],C19:['combo',2.6,1.1,.95,1.6,1.0],C20:['circle',3.0,0,1.0,1.65,.95],C21:['dash',4.5,.95,1.05,1.8,1.0],C22:['cone',4.5,.65,1.1,1.85,.95]};
function r06Profile(e){const cid=e.cid??battleOld[e.kind];const [kind,range,width,wind,recover,speed]=combatProfiles[cid]??combatProfiles.C03;return {kind,range,width,wind,recover,speed};}
function r06Plan(e){const p=r06Profile(e),boss=BATTLE_DATA[e.cid]?.rank==='boss',late=boss&&e.hp<=e.type.hp*.5;const cycle=e.r06Cycle??0;e.r06Cycle=cycle+1;
 if(e.cid==='C19'&&!late)p.kind='cone';if(e.cid==='C20'&&cycle%2===1){p.kind='dash';p.range=3.6;p.width=.95;}if(e.cid==='C21'&&cycle%2===0){p.kind='line';p.range=5;p.width=.85;}if(e.cid==='C22'&&late&&cycle%2===1){p.kind='circle';p.range=3.1;}if(e.cid==='C22'&&p.kind==='cone'&&cycle%2===0)p.width=.55;
 p.repeat=(p.kind==='combo'||(late&&e.cid==='C21'))?2:1;p.damage=p.kind==='combo'?.72:1;p.x=e.x;p.z=e.z;p.heading=e.heading;return p;}
function r06Inside(p,t){const dx=t.x-p.x,dz=t.z-p.z,d=Math.hypot(dx,dz),along=dx*Math.sin(p.heading)+dz*Math.cos(p.heading),side=Math.abs(dx*Math.cos(p.heading)-dz*Math.sin(p.heading));if(p.kind==='circle')return d<=p.range;if(['line','dash','bolt'].includes(p.kind))return along>=0&&along<=p.range&&side<=p.width;return d<=p.range&&(d<.15||along>=d*Math.cos(p.width));}
// Geometry is an exact collision telegraph, not a decorative model. Cached per profile.
const r06Warnings=new Map();
function r06WarningGeometry(p){const key=[p.kind,p.range,p.width].join(':');if(r06Warnings.has(key))return r06Warnings.get(key);const verts=[];const tri=(x1,z1,x2,z2,x3,z3)=>verts.push(x1,0,z1,x2,0,z2,x3,0,z3);if(['line','dash','bolt'].includes(p.kind)){tri(-p.width,0,p.width,0,p.width,p.range);tri(-p.width,0,p.width,p.range,-p.width,p.range);}else{const a=p.kind==='circle'?Math.PI:p.width;for(let i=0;i<36;i++){const t=-a+2*a*i/36,u=-a+2*a*(i+1)/36;tri(0,0,Math.sin(t)*p.range,Math.cos(t)*p.range,Math.sin(u)*p.range,Math.cos(u)*p.range);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));r06Warnings.set(key,g);return g;}
function r06Warn(e,p){if(!e.r06Warning){e.warning.geometry.dispose();e.r06Warning=true;}e.warning.geometry=r06WarningGeometry(p);e.warning.rotation.set(0,p.heading,0);e.warning.scale.setScalar(1);e.warning.position.set(p.x,.058,p.z);e.warning.material.color.set('#f5ad55');e.warning.material.opacity=.28;e.warning.visible=false;}
function r06Target(e,f){const h=battleState().hire,a=battleAlly,d=distanceFromHero(e);return h&&a&&a.group.visible&&h.hp>0&&Math.hypot(e.x-a.x,e.z-a.z)<d*.8&&direct(e,a,.08,f)?a:player;}
function r06HurtAlly(e,p){const h=battleState().hire,a=battleAlly;if(!h||!a?.group.visible||h.hp<=0||!r06Inside(p,a)||!direct(p,a,.07,ruinActive()))return;h.hp=Math.max(0,h.hp-Math.max(1,Math.round(e.type.atk*.68*p.damage)));}
const r06EnemyBolts=[];
function r06EnemyBolt(e,p){const fx=battleGetFX(e.cid==='C08'?'#ff9b47':e.cid==='C18'?'#b6a6ee':'#85c8ed',.23);r06EnemyBolts.push({e,p,fx,x:p.x,z:p.z,dx:Math.sin(p.heading),dz:Math.cos(p.heading),left:p.range});}
function r06SegmentDistance(a,b,t){const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz;const u=l?Math.max(0,Math.min(1,((t.x-a.x)*dx+(t.z-a.z)*dz)/l)):0;return Math.hypot(t.x-a.x-dx*u,t.z-a.z-dz*u);}
function r06EnemyProjectiles(dt){const f=ruinActive();for(let i=r06EnemyBolts.length-1;i>=0;i--){const q=r06EnemyBolts[i],old={x:q.x,z:q.z},step=Math.min(q.left,dt*5.7);q.x+=q.dx*step;q.z+=q.dz*step;q.left-=step;let done=!f||!direct(old,q,.06,f);if(!done&&r06SegmentDistance(old,q,player)<=q.p.width+.23){ruinHitHero(q.e.type.atk,q.e);done=true;}const a=battleAlly,h=battleState().hire;if(!done&&a?.group.visible&&h?.hp>0&&r06SegmentDistance(old,q,a)<=q.p.width+.23){h.hp=Math.max(0,h.hp-Math.max(1,Math.round(q.e.type.atk*.68)));done=true;}if(q.fx)q.fx.position.set(q.x,.8,q.z);if(done||q.left<=.001){battleHide(q.fx);r06EnemyBolts.splice(i,1);}}}
function r06Resolve(e,f,p){e.warning.visible=false;if(p.kind==='bolt'){r06EnemyBolt(e,p);return;}if(r06Inside(p,player)&&direct(p,player,.07,f))ruinHitHero(e.type.atk*p.damage,e);r06HurtAlly(e,p);if(p.kind==='dash'){e.r06Dash={left:Math.min(p.range*.75,2.8),time:.25,heading:p.heading};} }
function r06EnemyTurn(f,e,dt,slots){if(!e.group.visible)return;if(e.mode==='dead'){e.mixer.update(dt);if((e.clock-=dt)<=0)e.group.visible=false;return;}const d=distanceFromHero(e),target=r06Target(e,f),profile=r06Profile(e),p=e.r06Attack;
 if(e.mode==='stagger'){e.warning.visible=false;e.r06Attack=null;e.r06Dash=null;e.mixer.update(dt);if((e.clock-=dt)<=0){e.mode='free';e.nextHit=.45;}return;}
 if(e.mode==='strike'&&p){e.mixer.update(dt);e.clock-=dt;if(!e.hit){e.warning.material.opacity=.28+.25*Math.max(0,1-e.clock/p.wind);if(e.clock<=0){e.hit=true;r06Resolve(e,f,p);e.clock=.4;}}else if(e.r06Dash){const q=e.r06Dash,step=Math.min(q.left,dt*q.left/Math.max(dt,q.time));slide(e,Math.sin(q.heading)*step,Math.cos(q.heading)*step,.25,f);q.left-=step;q.time-=dt;if(q.time<=0||q.left<.01)e.r06Dash=null;display(e);}if(e.hit&&e.clock<=0){if(p.repeat>1){p.repeat--;p.x=e.x;p.z=e.z;p.heading=Math.atan2(target.x-e.x,target.z-e.z);e.heading=p.heading;e.clock=Math.max(.45,p.wind*.8);e.hit=false;animateOnce(e,e.motions.strike);r06Warn(e,p);display(e);}else{e.mode='recover';e.clock=p.recover;e.r06Attack=null;}}return;}
 if(e.mode==='recover'){e.warning.visible=false;animateActor(e,false,dt);if((e.clock-=dt)<=0){e.mode='free';e.nextHit=.15;}return;}
 e.nextHit-=dt;const inRoom=e.pack?e.pack.active:Math.hypot(player.x-e.home.x,player.z-e.home.z)<8.3;if(!inRoom&&d>14)return;const t=inRoom?target:e.home,dx=t.x-e.x,dz=t.z-e.z,len=Math.hypot(dx,dz);const reach=profile.range*(profile.kind==='bolt'?.92:profile.kind==='dash'||profile.kind==='line'?.85:.86);const ranged=profile.kind==='bolt';const used=f.enemies.filter(a=>a.mode==='strike'&&(r06Profile(a).kind==='bolt')===ranged).length;
 if(inRoom&&len<=reach&&e.nextHit<=0&&used<2&&ruinCombat.hp>0&&direct(e,t,.08,f)){e.heading=Math.atan2(dx,dz);e.r06Attack=r06Plan(e);e.mode='strike';e.clock=e.r06Attack.wind;e.hit=false;animateOnce(e,e.motions.strike);r06Warn(e,e.r06Attack);display(e);return;}
 let moving=false;if(len>.02){let vx=dx/len,vz=dz/len;if(inRoom&&ranged&&len<2){vx=-vx;vz=-vz;}else if(len< (inRoom?reach*.82:.22)){vx=0;vz=0;}if(inRoom&&e.cid==='C04'&&len<3&&len>reach){const sign=(Number(e.key)||0)%2?1:-1;const xx=vx;vx=.8*vx-.6*vz*sign;vz=.8*vz+.6*xx*sign;}const bx=e.x,bz=e.z;if(!f.enemies.some(a=>a!==e&&a.hp>0&&Math.hypot(e.x+vx*.38-a.x,e.z+vz*.38-a.z)<.56))slide(e,vx*profile.speed*dt,vz*profile.speed*dt,.22,f);moving=Math.hypot(e.x-bx,e.z-bz)>.001;turnActor(e,dx,dz,dt);}display(e);animateActor(e,moving,dt);}
ruinEnemyTurn=r06EnemyTurn;
// Actual animated weapon path, pooled mesh. Uses the sword model's measured long axis.
let r06Trail=null,r06Blade=null,r06TrailSamples=[],r06TrailMove=null;
function r06SwordTrail(dt){const a=ruinCombat.move;if(!ruinSword||!ruinSword.visible||!ruinActive()){if(r06Trail)r06Trail.visible=false;r06TrailSamples=[];r06TrailMove=null;return;}if(!r06Trail){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(12*18),3).setUsage(T.DynamicDrawUsage));g.setAttribute('color',new T.BufferAttribute(new Float32Array(12*18),3).setUsage(T.DynamicDrawUsage));r06Trail=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.86,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));r06Trail.frustumCulled=false;scene.add(r06Trail);const blade=ruinSword.children[0];blade.updateMatrixWorld(true);const box=new T.Box3().setFromObject(blade),v=box.getSize(new T.Vector3());const local=new T.Box3();blade.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingBox();const b=o.geometry.boundingBox;for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z])local.expandByPoint(blade.worldToLocal(o.localToWorld(new T.Vector3(x,y,z))));}});const center=local.getCenter(new T.Vector3()),size=local.getSize(new T.Vector3()),axis=size.x>=size.y&&size.x>=size.z?'x':size.y>=size.z?'y':'z';const p=center.clone(),q=center.clone();p[axis]=local.min[axis]+size[axis]*.27;q[axis]=local.max[axis];r06Blade={blade,p,q};}
 if(a!==r06TrailMove){r06TrailMove=a;r06TrailSamples=[];}r06TrailSamples.forEach(s=>s.age+=dt);r06TrailSamples=r06TrailSamples.filter(s=>s.age<.16);if(a?.kind==='strike'&&a.elapsed>a.contact-.078&&a.elapsed<a.contact+.12){const {blade,p,q}=r06Blade;r06TrailSamples.push({p:blade.localToWorld(p.clone()),q:blade.localToWorld(q.clone()),age:0});if(r06TrailSamples.length>13)r06TrailSamples.shift();}const g=r06Trail.geometry,pos=g.attributes.position,col=g.attributes.color;let k=0;for(let i=1;i<r06TrailSamples.length;i++){const x=r06TrailSamples[i-1],y=r06TrailSamples[i];for(const [v,age] of [[x.p,x.age],[x.q,x.age],[y.q,y.age],[x.p,x.age],[y.q,y.age],[y.p,y.age]]){pos.setXYZ(k,v.x,v.y,v.z);const w=Math.max(0,1-age/.16);col.setXYZ(k++,w,w*.86,w*.56);}}pos.needsUpdate=true;col.needsUpdate=true;g.setDrawRange(0,k);r06Trail.visible=k>0;}
const r06DamageLabels=[];
function r06Number(e,n){let q=r06DamageLabels.find(q=>q.t<=0);if(!q){if(r06DamageLabels.length>=12)return;const el=document.createElement('span');el.className='combat-damage';document.body.append(el);q={el,t:0};r06DamageLabels.push(q);}q.x=e.x;q.z=e.z;q.y=e.type?.size??1.2;q.t=.65;q.el.textContent=String(n);q.el.style.display='block';}
function r06Numbers(dt){for(const q of r06DamageLabels){if(q.t<=0)continue;q.t-=dt;const p=new T.Vector3(q.x,q.y+(.65-q.t)*.9,q.z).project(camera);q.el.style.display=q.t>0&&p.z>=-1&&p.z<=1?'block':'none';q.el.style.left=(p.x*.5+.5)*innerWidth+'px';q.el.style.top=(-p.y*.5+.5)*innerHeight+'px';q.el.style.opacity=Math.max(0,Math.min(1,q.t/.2));}}
const r06OriginalDamage=battleDamage;battleDamage=function(e,amount,skill='sword'){if(e.hp<=0)return;const p=r06Profile(e),dx=player.x-e.x,dz=player.z-e.z,d=Math.hypot(dx,dz);if(p.kind==='guard'&&e.mode==='free'&&skill==='sword'&&d>.01&&dx*Math.sin(e.heading)+dz*Math.cos(e.heading)>d*.6)amount=Math.max(1,Math.round(amount*.45));const before=e.hp;r06OriginalDamage(e,amount,skill);if(!activeField?.vaultTick)r06Number(e,Math.min(before,amount));};
// Segment collision prevents tunneling, even at low frame rate. Nearest intersection wins.
battleShotTick=function(dt){const f=ruinActive();for(let i=battleShots.length-1;i>=0;i--){const p=battleShots[i],old={x:p.x,z:p.z};const step=Math.min(p.t,dt)*12;p.x+=p.dx*step;p.z+=p.dz*step;p.t-=dt;let hit=null;if(f){hit=f.enemies.filter(e=>e.hp>0&&r06SegmentDistance(old,p,e)<.58&&direct(old,e,.06,f)).sort((a,b)=>Math.hypot(a.x-old.x,a.z-old.z)-Math.hypot(b.x-old.x,b.z-old.z))[0];}if(hit){arcBurst(hit,p.element);
 if(p.element==='fire'||(p.spell&&p.element==='ice')){
  const fire=p.element==='fire',radius=p.spell?(fire?2.35:1.85):1.55;
  if(p.spell)arcEruption(hit,p.element,radius);
  for(const other of f.enemies){
  if(other!==hit&&other.hp>0&&Math.hypot(hit.x-other.x,hit.z-other.z)<=radius&&direct(hit,other,.06,f)){
   if(p.spell)markSpell(other,p.element);battleDamage(other,battleFormula(other,p.mul*(p.spell&&fire?.58:.48),'magic',p.element),'magic');arcBurst(other,p.element,.52);
  }
 }
 }
 if(p.spell)markSpell(hit,p.element);battleDamage(hit,battleFormula(hit,p.mul,'magic',p.element),'magic');if(p.frost&&BATTLE_DATA[hit.cid]?.rank==='normal'&&(hit.frostUntil??0)<=battleClock&&hit.hp){hit.mode='stagger';hit.clock=1;hit.frostUntil=battleClock+5;hit.warning.visible=false;}battleFlash(hit.x,hit.z,.8,p.color,.22,.42);}if(p.fx)p.fx.position.set(p.x,.75,p.z);if(hit||!f||p.t<=0||!direct(old,p,.06,f)){battleHide(p.fx);battleShots.splice(i,1);}}};
const r06Reset=battleResetTransient;battleResetTransient=function(){const cds=battleCooldown;r06Reset();battleCooldown=cds;for(const q of r06EnemyBolts)battleHide(q.fx);r06EnemyBolts.length=0;for(const q of r06DamageLabels){q.t=0;q.el.style.display='none';}if(r06Trail)r06Trail.visible=false;r06TrailSamples=[];for(const f of fields.values())for(const e of f.enemies??[]){if(e.hp>0&&['strike','recover','stagger'].includes(e.mode)){e.mode='free';e.nextHit=.6;}e.warning.visible=false;e.r06Attack=null;e.r06Dash=null;}};
const r06Tick=battleTick;battleTick=function(dt){r06Tick(dt);if(coreModal||coreBusy||transitionTimer||document.hidden)return;r06EnemyProjectiles(dt);r06SwordTrail(dt);r06Numbers(dt);};
// Preserve encounter progression and reward contracts across save and field changes.
const r06CoreCombat=coreCombat;coreCombat=function(){return r06CoreCombat()||!!ruinActive()&&(r06EnemyBolts.length>0||battleShots.length>0||ruinActive().enemies.some(e=>e.hp>0&&e.mode==='strike'));};
const r06ResetEnemy=battleResetEnemy;battleResetEnemy=function(e,hp){r06ResetEnemy(e,hp);e.r06Attack=null;e.r06Dash=null;e.r06Cycle=0;};
function r06Growth(id){const v=life().flags.mercenaryTrips??{};return Math.min(3,[3,8,15].filter(n=>(v[id]??0)>=n).length);}
function r06CountTrip(){const h=battleState().hire;if(!h?.departed||!h.contributed||h.hp<=0)return;const v=life().flags.mercenaryTrips??(life().flags.mercenaryTrips={});v[h.id]=Math.min(100000,(v[h.id]??0)+1);h.contributed=false;}
const r06Entry=ruinEntry;ruinEntry=function(from,to){if(to==='village'&&(from==='dungeon'||deepById.has(from)))r06CountTrip();return r06Entry(from,to);};
const r06HirePanel=battleHirePanel;battleHirePanel=function(){r06HirePanel();if(lifeView!=='hire')return;const h=battleState().hire,ids=h?[h.id]:[17,18,19];lifeContent.insertAdjacentHTML('beforeend',ids.map(id=>`<div class="life-row"><span>${htmlSafe(npcName(id))}</span><b>동행 숙련 ${r06Growth(id)+1} · 귀환 ${life().flags.mercenaryTrips?.[id]??0}회</b></div>`).join(''));};
// Pet errands use real bag stacks, the same shop ledger, and game-clock return.
const r06SupplyIds=['A02','A04','A05','A06'];let r06PetSelection=[];
function r06Errand(){return battleState().errand??null;}
function r06Sellable(x){return x&&!x.protected&&!x.charge&&workshopReservation(core,x.id)===0&&wsSellPrice(x,x.n)>0;}
function r06SendSale(indices){const b=battleState();if(b.errand||coreCombat()||areaID()!=='village'&&activeRoom?.id!=='workshop')return false;const ids=[...new Set(indices)].sort((a,b)=>b-a);if(!ids.length||ids.length>6||ids.some(i=>!r06Sellable(b.petBag[i])))return false;const items=ids.map(i=>structuredClone(b.petBag[i]));ids.forEach(i=>b.petBag.splice(i,1));b.errand={kind:'sale',items,due:battleAbs()+45+9*(ids.length-1)};return true;}
function r06SendSupply(id,n=1){const b=battleState(),name='시그네',r=stockFor(name).find(r=>r.id===id);if(b.errand||coreCombat()||areaID()!=='village'&&activeRoom?.id!=='workshop'||!r06SupplyIds.includes(id)||!r||!Number.isInteger(n)||n<1||n>5||shopRemaining(name,r)<n)return false;const price=wsBuyPrice(name,ITEM_DATA[id])*n,meta={strength:1,traits:[]},bag=cloneBag(b.petBag);if(core.gold<price||!addStack(bag,id,n,50,battlePetCap(),meta))return false;const k=`${core.day}:${name}:${id}:`;life().stock[k]=(life().stock[k]??0)+n;core.gold-=price;b.errand={kind:'buy',items:[{id,n,q:50,...meta}],due:battleAbs()+45};return true;}
function r06ReturnErrand(){const b=battleState(),e=b.errand;if(!e||battleAbs()<e.due)return false;if(e.kind==='sale'){let gold=0;for(const x of e.items){gold+=wsSellPrice(x,x.n);const k=`${Math.floor((core.day-1)/7)}:${x.id}`;life().sold[k]=(life().sold[k]??0)+x.n;}core.gold+=gold;b.errand=null;coreToast('뿌뿌! · '+gold+' G');}else{const bag=cloneBag(b.petBag);for(const x of e.items){const {id,n,q,...meta}=x;if(!addStack(bag,id,n,q,battlePetCap(),meta))return false;}b.petBag=bag;b.errand=null;coreToast('뿌뿌! · 보급품 도착');}return true;}
const r06PetPanel=battlePetPanel;battlePetPanel=function(){if(r06Errand()){if(!lifeOpen('pet','뿌뿌'))return;lifeHTML(`<h2>심부름 중</h2><p>${Math.max(0,Math.ceil(r06Errand().due-battleAbs()))}분 남음</p>`);return;}r06PetPanel();if(lifeView!=='pet'||areaID()!=='village'&&activeRoom?.id!=='workshop')return;const b=battleState();r06PetSelection=r06PetSelection.filter(k=>r06Sellable(b.petBag[k]));lifeContent.insertAdjacentHTML('beforeend',`<h3>판매 심부름</h3>${b.petBag.map((x,k)=>r06Sellable(x)?`<div class="life-row"><span>${htmlSafe(itemLabel(x))} ×${x.n}</span><b>${wsSellPrice(x,x.n)} G</b>${lifeBtn(r06PetSelection.includes(k)?'선택 해제':'선택','r06PetSelect:'+k)}</div>`:'').join('')}${lifeBtn('판매 보내기 ('+r06PetSelection.length+'/6)','r06PetSale',!r06PetSelection.length)}<h3>보급 심부름</h3>${stockFor('시그네').filter(x=>r06SupplyIds.includes(x.id)).map(x=>`<div class="life-row"><span>${htmlSafe(ITEM_DATA[x.id].name)} ×1</span><b>${wsBuyPrice('시그네',ITEM_DATA[x.id])} G</b>${lifeBtn('부탁하기','r06PetBuy:'+x.id,shopRemaining('시그네',x)<1||core.gold<wsBuyPrice('시그네',ITEM_DATA[x.id]))}</div>`).join('')}`);};
const r06PetAction=lifeAction;lifeAction=function(a,k){if(a==='r06PetSelect'){const i=+k;if(r06PetSelection.includes(i))r06PetSelection=r06PetSelection.filter(x=>x!==i);else if(r06PetSelection.length<6&&r06Sellable(battleState().petBag[i]))r06PetSelection.push(i);return battlePetPanel();}if(a==='r06PetSale'||a==='r06PetBuy'){const ok=a==='r06PetSale'?r06SendSale(r06PetSelection):r06SendSupply(k);r06PetSelection=[];if(ok){lifeClose();wsCheckpoint();coreToast('뿌뿌!');}else{coreToast('심부름을 시작할 수 없습니다.');battlePetPanel();}return;}if(a==='petTake'||a==='petAll'){r06PetSelection=[];if(r06Errand())return;}return r06PetAction(a,k);};
const r06Companion=battleCompanions;battleCompanions=function(dt){r06ReturnErrand();r06Companion(dt);if(r06Errand()&&battlePet)battlePet.group.visible=false;};
const r06Collect=battleCollect;battleCollect=function(f,auto=false){if(auto&&r06Errand())return 0;return r06Collect(f,auto);};
const r06BattleValidate=battleValidate;battleValidate=function(s){r06BattleValidate(s);const e=s.life?.flags?.battle?.errand;if(e!=null){if(!['sale','buy'].includes(e.kind)||!Number.isFinite(e.due)||e.due<0||e.due>2e9||!Array.isArray(e.items)||e.items.length<1||e.items.length>(e.kind==='sale'?6:1)||e.items.some(x=>!ITEM_DATA[x?.id]||!Number.isInteger(x.n)||x.n<1||x.n>stackCap(ITEM_DATA[x.id])||!Number.isInteger(x.q)||x.q<0||x.q>100||x.protected||x.charge)||e.kind==='buy'&&!r06SupplyIds.includes(e.items[0].id))throw Error('심부름 저장 데이터가 올바르지 않습니다.');}};

// R07: progression contract. Preserve original dialogue and IDs; use existing gameplay transactions.
const r07CraftGoals={10:['P22'],17:['P55','P56'],20:['P59'],22:['P62'],24:['P63'],26:['P79'],44:['P116']};
const r07MapGoals={9:'dungeon',14:'b03',19:'g01',21:'g01',23:'dungeon',25:'farm',29:'b07',31:'b09',32:'b09',33:'b10',34:'b10',35:'b10',36:'b10',37:'b11',38:'b11',39:'b11',40:'b11',41:'b11',42:'b12'};
const r07Own=id=>countItem(core.inventory,id)>0||Object.values(core.equipment).some(x=>x.id===id);
const r07Charged=(id,n)=>core.equipment.device?.id===id&&(core.equipment.device.charge??0)>=n;
const r07Core=()=>core.inventory.find(x=>ITEM_DATA[x.id]?.cat==='코어'&&(x.charge??0)>=8);
const r07Grant=(id,n,q=45,meta={})=>mainSupply(id,n,q,meta);
const r07Begin=mainBegin;mainBegin=function(n){const l=life(),m=l.main;if(l.started)return true;if(!r07Begin(n))return false;if(m===18)l.quest.chargeStart=l.charges;return true;};
const r07Check=mainCheck;mainCheck=function(m){const l=life(),q=l.quest;if(m===12)return !!q.review;if(m===13||m===28)return !!q.mineVisited&&!!q.dungeonVisited;if(m===17)return !!l.crafted.P55&&!!l.crafted.P56;if(m===18)return !!q.discharge;if(m===20)return core.equipment.device?.id==='P59';if(m===22)return core.equipment.device?.id==='P62';if(m===31)return !!q.structure;if(m===27)return l.orderHistory.some(o=>o.paid>0&&o.t>=2);if(m===30)return !!l.flags.deepSample;if(m===43)return !!l.flags.warehouse;return r07Check(m);};
const r07Allowed=lifeFieldAllowed;lifeFieldAllowed=function(id){const l=life();if(id==='b07'&&(l.main===28&&l.started||l.main===29))return true;return r07Allowed(id);};
// M27: guaranteed catalogued middle-tier commission, no random daily refresh or expiry softlock.
const r07Order=ORDER_DATA.find(o=>o.id==='O04-04');
// R11: normal daily commission pool; any qualifying middle-tier order advances M27.
// R11: ordinary acceptance caps and deadlines apply to every commission.
// Main review scene is a real interaction in the research room, not a count of old crafts.
const r07StoryPoint=lifeStoryPoint;lifeStoryPoint=function(m,id){if(m===12&&id==='study'&&activeRoom?.id==='study'){const p=activeRoom.staffSpot;return {x:p[0],z:p[1]+.7,label:'제작품 품평'};}return r07StoryPoint(m,id);};
const r07StoryAct=lifeStoryAction;lifeStoryAction=function(p){const l=life(),m=l.main,q=l.quest;if(!l.started||coreCombat()||coreModal||coreBusy||transitionTimer||lifeAnimation||mainCheck(m))return false;const point=lifeStoryPoint(m,areaID());if(!point||Math.hypot(point.x-player.x,point.z-player.z)>2.7)return false;
 if(m===31){q.structure=true;coreToast('조사 기록');coreAutoSave();return true;}if(m===12){if(!Object.keys(l.crafted).length)return coreToast('제작 기록이 필요합니다.');q.review=true;mainFinish();return true;}
 return r07StoryAct(p);};
// Guide charging during research, including equipped device and before normal unlock.
const r07ChargeAvailable=()=>life().started&&[16,18].includes(life().main)||lifeGate(17)&&(core.inventory.some(x=>x.capacity)||!!core.equipment.device?.capacity);
const r07Charge=renderCharge;renderCharge=function(){if(!wsAtBench())return;r07Charge();};
const r07Action=lifeAction;lifeAction=function(a,k){if(['observe','discharge','chargeOne','chargeGear','charge'].includes(a)&&!wsAtBench())return;const m=life().main;if(a==='observe'&&(!life().started||m!==16||life().quest.observed))return;if(a==='discharge'&&(!life().started||m!==18||life().quest.discharge))return;const ret=r07Action(a,k);if(['observe','discharge','chargeOne','chargeGear','equip','deliver'].includes(a)&&life().main===m)wsCheckpoint();return ret;};
const r07NPC=npcInteract;npcInteract=function(n){const l=life(),m=l.main;if(mainNPC[m]===n&&l.started&&m===12&&!mainCheck(m)){lifeReadDialogue(npcName(n),story().lines,()=>{lifeClose();if(Object.keys(l.crafted).length){l.quest.review=true;mainFinish();}});return;}if(mainNPC[m]===n&&l.started&&m===27&&!mainCheck(m)){lifeNPC=n;renderOrders(n);return;}return r07NPC(n);};
function r07MissingRecipe(){const l=life();const ids=r07CraftGoals[l.main]??[];return ids.find(id=>!r07Own(id)&&!(l.main===17&&l.crafted[id]));}
function r07DeviceGoal(){const m=life().main;return ({20:'P59',21:'P59',22:'P62',23:'P62',26:'P79'})[m];}
const r07Nav=navMainTarget;navMainTarget=function(){const l=life(),m=l.main;if(m<=6||m>45)return r07Nav();const report=()=>{const n=mainNPC[m];return n?{id:npcScheduleRoom(n)??'village',n,label:npcName(n),symbol:mainCheck(m)?'?':'!'}:null;},bench=()=>({id:'workshop',label:'키라의 공방',bench:true,symbol:'!'}),field=id=>({id,label:trailLabel[id]??id,symbol:'!'});if(m===9&&!l.started)return field('dungeon');if(m===23&&!l.started||l.started){if(mainCheck(m)&&mainNPC[m])return report();if(m===7)return areaID()==='g01'?null:field('g01');if(m===8)return {id:npcScheduleRoom(15)??'village',n:15,label:npcName(15),symbol:'!'};if(m===13)return field(!l.quest.mineVisited?'g01':'dungeon');if(m===28)return field(!l.quest.mineVisited?'g02':'b07');if(m===45)return bench();if(m===16||m===18)return null;if(m===12)return null;if(m===11||m===27)return null;const missing=r07MissingRecipe();if(missing)return null;const dev=r07DeviceGoal();if(dev){if(!r07Own(dev)||core.equipment.device?.id!==dev||([21,23,26].includes(m)&&!r07Charged(dev,m===21?1:m===23?8:6)))return null;if(m===20||m===22)return report();}if([32,36,41].includes(m)&&!r07Core())return null;if(r07MapGoals[m])return field(r07MapGoals[m]);}if(!mainNPC[m]&&r07MapGoals[m])return field(r07MapGoals[m]);return r07Nav();};
const r07NavPoint=navPoint;navPoint=function(goal){if(goal?.id===areaID()&&[13,28].includes(life().main)&&!lifeStoryPoint(life().main,areaID())&&activeField){const v=[...activeField.navigation.values()].find(n=>!blocked(n.x,n.z,.5,activeField));if(v)return {x:v.x,z:v.z};}return r07NavPoint(goal);};
const r07FieldVisit=lifeFieldVisit;lifeFieldVisit=function(){r07FieldVisit();const l=life(),m=l.main;if(!l.started)return;if(m===23&&areaID()==='dungeon'&&!l.quest.deviceHit&&r07Charged('P62',8)){/* actual heavy strike required */}};
function r07Task(){const l=life(),m=l.main;if(m<=6||m>45)return '';const n=mainNPC[m];if(!l.started&&n)return npcName(n)+' 만나기';if(l.started&&n&&mainCheck(m))return npcName(n)+'에게 보고';return story()?.goal??'';}
const r07Tick=lifeTick;lifeTick=function(dt){r07Tick(dt);if(!lifeTask.dataset.hudManaged&&!coreModal&&!coreBusy&&!transitionTimer&&life().main>6&&life().main<=45)lifeTask.textContent=r07Task()||story().title;};
// Distinct location evidence for the two comparative investigations.
const r07Point2=lifeStoryPoint;lifeStoryPoint=function(m,id){if((m===13&&id==='dungeon'||m===28&&id==='b07')&&activeField?.id===id){const f=activeField,points=[...f.navigation.values()].filter(p=>!blocked(p.x,p.z,.5,f)&&!trailLinks[id]?.some(k=>Math.hypot(p.x-k.x,p.z-k.z)<5));const ax=f.plan.anchor?.[0]*2||0,az=f.plan.anchor?.[1]*2||0;const p=points.sort((a,b)=>Math.hypot(a.x-ax,a.z-az)-Math.hypot(b.x-ax,b.z-az))[0];return p?{x:p.x,z:p.z,label:'경로 기록'}:null;}return r07Point2(m,id);};
const r07Act2=lifeStoryAction;lifeStoryAction=function(p){const m=life().main;if(life().started&&((m===13&&areaID()==='dungeon')||(m===28&&areaID()==='b07'))){const pt=lifeStoryPoint(m,areaID());if(!pt||coreCombat()||coreModal||Math.hypot(pt.x-player.x,pt.z-player.z)>2.7)return false;life().quest.dungeonVisited=true;coreToast('조사 기록');coreAutoSave();return true;}return r07Act2(p);};
// Personal chains, using existing authored dialogue and real transactions. Scenes that need new actors/props stay unavailable.
Object.assign(personalGates,{2:1,3:10,5:7,7:6,9:6,11:3,12:6,13:12,15:8,16:6,17:8,18:8,19:9});
Object.assign(personalRules,{
 'N02-1':{areas:['pub']},'N02-2':{areas:['pub'],deliver:'P45'},
 'N03-1':{areas:['forge']},'N03-2':{areas:['g01'],talk:[6],deliver:'P127'},'N03-3':{toolMine:true},
 'N05-1':{areas:['g01']},'N05-2':{areas:['g01'],deliver:'P44'},
 'N07-1':{areas:['farm']},'N07-2':{areas:['farm'],talk:[8],cropCompare:true},'N07-3':{harvest:true,areas:['farm']},
 'N09-1':{areas:['farm'],talk:[7]},'N09-2':{areas:['outer','hunt'],deliver:'P20'},
 'N11-1':{areas:['wood'],crafted:['P06']},'N11-2':{areas:['wood'],deliver:'P128'},'N11-3':{areas:['wood'],order:true},
 'N12-1':{areas:['clinic'],talk:[6]},'N12-2':{areas:['clinic'],crafted:['P09','P38']},'N12-3':{deliver:'P38',talk:[6]},
 'N13-1':{areas:['study'],crafted:['P04']},'N13-2':{compare:'P04'},'N13-3':{areas:['study','library']},
 'N15-1':{areas:['guild']},
 'N16-1':{areas:['restaurant'],talk:[6]},'N16-2':{deliver:'P46'},'N16-3':{areas:['restaurant'],order:true},
 'N17-1':{areas:['pub']},
 'N18-1':{areas:['library']},
 'N19-1':{areas:['library'],talk:[14]},'N19-2':{areas:['b02']},'N19-3':{areas:['guild'],talk:[14,15]}
});
// N15-1 needs two actual witnesses, not just entering a guild; keep inactive until scene is authored.
delete personalRules['N15-1'];
const r07Log=()=>personalState().actions??(personalState().actions=[]);
function r07Record(kind,data={}){const p=personalState(),log=r07Log();p.actionSerial=(p.actionSerial??0)+1;log.push({serial:p.actionSerial,day:core.day,minute:core.minute,kind,area:areaID(),...data});if(log.length>600)log.splice(0,log.length-600);}
const r07PersonalStart=personalStart;personalStart=function(n){const ok=r07PersonalStart(n);if(ok){const p=personalState(),a=p.active[personalID(n,personalStage(n))];a.actionSerial=p.actionSerial??0;}return ok;};
const r07PersonalReady=personalReady;personalReady=function(id){if(!r07PersonalReady(id))return false;const a=personalState().active[id],r=personalRules[id];if(!a||!r)return false;const events=r07Log().filter(x=>x.serial>(a.actionSerial??0)&&x.day>=a.day);if(r.crafted?.some(k=>!events.some(x=>x.kind==='craft'&&x.id===k)))return false;if(r.compare){const q=events.filter(x=>x.kind==='craft'&&x.id===r.compare);if(new Set(q.map(x=>x.q)).size<2)return false;}if(r.toolMine&&!events.some(x=>x.kind==='gather'&&x.skill==='mine'&&x.tool==='P24'))return false;if(r.cropCompare){const pl=life().plots;if(!pl.some((x,i)=>x.stage>=2&&x.fertilizer>0&&pl.some((y,j)=>j!==i&&y.stage>=2&&y.seedKind===x.seedKind&&!y.fertilizer))||!events.some(x=>x.kind==='farm'&&x.action==='fert'))return false;}return true;};
const r07PersonalCanStart=personalCanStart;personalCanStart=function(n){const k=personalStage(n),r=personalRules[personalID(n,k)];if(!r||!r07PersonalCanStart(n))return false;for(const id of [...(r.crafted??[]),...(r.compare?[r.compare]:[]),...(r.toolMine?['P24']:[])])if(!recipeAllowed(ITEM_DATA[id]))return false;if(r.areas?.some(a=>!portals.has(a)&&!lifeFieldAllowed(a)))return false;return true;};
const r07CraftCommit=craftCommit;craftCommit=function(id,batch,auto){const p=r07CraftCommit(id,batch,auto);for(const a of p.steps)r07Record('craft',{id:a.id,q:a.q,cat:ITEM_DATA[a.id].cat,traits:(a.traits??[]).slice(),element:a.element??0,t:a.t});return p;};
const r07Gather=lifeGather;lifeGather=function(n){const ok=r07Gather(n);if(ok)r07Record('gather',{id:n.id,skill:n.skill,tool:n.skill==='mine'?core.equipment.pickaxe?.id??'basic':n.skill==='wood'?core.equipment.axe?.id??'basic':'hand'});return ok;};
const r07Farm=lifeFarmAct;lifeFarmAct=function(a,k){const plot=lifeTarget,ok=r07Farm(a,k);if(ok)r07Record('farm',{action:a,plot});return ok;};
const r07Deliver=deliverOrder;deliverOrder=function(id,name){const ok=r07Deliver(id,name);if(ok)r07Record('order',{id,npc:name,item:ORDER_DATA.find(o=>o.id===id)?.item});return ok;};
const r07Buy=lifeBuy;lifeBuy=function(name,r,n){const ok=r07Buy(name,r,n);if(ok)r07Record('buy',{npc:name,id:r.id,n});return ok;};
const r07FishEnd=lifeFishEnd;lifeFishEnd=function(win){const f=lifeFishing,before=personalState().fish;const res=r07FishEnd(win);if(f&&personalState().fish>before)r07Record('fish',{site:f.site.id,weather:lifeWeather(),period:Math.floor(core.minute/360)});return res;};
const r07Trip=r06CountTrip;r06CountTrip=function(){const h=battleState().hire,old=life().flags.mercenaryTrips?.[h?.id]??0;r07Trip();if(h&&(life().flags.mercenaryTrips?.[h.id]??0)>old)r07Record('trip',{npc:h.id});};
const r07VisitRecord=lifeFieldVisit;lifeFieldVisit=function(){const p=personalState(),id=areaID();if(p.lastArea!==id){r07Record('visit',{from:p.lastArea??''});p.lastArea=id;}r07VisitRecord();};
// Keep original first-scene dialogue at introduction, outcomes after objectives. Non-owner dialogue only at actual encounter.
const r07Prompt=personalPrompt;personalPrompt=function(n,id){const d=PERSONAL_DATA[id],r=personalRules[id];if(id.endsWith('-1')){const lines=d.lines.filter(x=>x.startsWith(npcName(n)+':')||x.startsWith('키라:'));if(lines.some(x=>x.startsWith(npcName(n)+':'))){lifeReadDialogue(npcName(n),lines,()=>{lifeView='personalOffer';lifeHTML(`<p>${htmlSafe(d.goal)}</p><div class="life-dialog-footer">${lifeBtn('맡을게요','personalAccept:'+id)}${lifeBtn('나중에','close')}</div>`);});return;}}return r07Prompt(n,id);};
const r07PersonalLines=personalLines;personalLines=function(id,n){if(id.endsWith('-1')){const responses={1:'현장을 보고 오니 이제 누구의 말부터 들어야 할지 알겠군. 수고했네.',2:'편지는 여기 둘게. 오늘은 아직 문 열 시간이 남았으니까.',3:'이제 어디가 문제인지 조금은 보이는군. 서두르지 말자고.',4:'역시 가게 안에서 물건만 보고 있으면 모르는 게 많다니까.',5:'확인한 구간은 작업 기록에 적어 두지. 위험한 곳은 그대로 두게.',6:'이런 이야기를 누구한테 할 줄은 몰랐어. 하하, 고맙네.',7:'시험해 볼 만하겠어. 무리해서 기존 밭을 건드리진 말자.',8:'그 자리를 기억해 둘게요. 뿌리까지 살피는 건 중요하니까요.',9:'발자국이 있었던 자리, 잊지 마. 다음에는 숲 쪽을 보자.',10:'그래, 거기가 내가 말한 자리야. 물결부터 잘 기억해 두게.',11:'네가 어디서 멈췄는지 적어 뒀어. 이게 생각보다 도움이 되네.',12:'복용하는 사람의 이야기도 기록해 두겠습니다. 감사합니다.',13:'흠, 확인해 볼 것이 생겼군. 다음 연구 때 그 기록을 가져오게.',14:'다음에는 다른 기록과 함께 대조해 봐야겠어요.',16:'그 손님들 이야기는 내가 직접 더 들어봐야겠군.',17:'이번에는 혼자 정하지 않을 거야. 그건 약속하지.',18:'같은 조건인지부터 기록할게요. 그게 시작이니까요.',19:'소문을 사는 돈보다 확인하는 시간이 더 들겠군. 나쁘진 않아.',20:'좋아. 이제 실제 생산 여력을 알아볼 수 있겠군.'};return [npcName(n)+': '+(responses[n]??'기록을 확인했어요.')];}return r07PersonalLines(id,n);};
const r07PersonalTask=personalTaskText;personalTaskText=function(id){const r=personalRules[id];let text=r07PersonalTask(id);if(r?.crafted)text+=' · '+r.crafted.map(k=>ITEM_DATA[k].name+' 제작').join(' / ');if(r?.compare)text+=' · '+ITEM_DATA[r.compare].name+' 다른 품질 2회 제작';if(r?.toolMine)text+=' · 구리 곡괭이로 채광';if(r?.cropCompare)text+=' · 동일 작물 두 밭, 한 밭에 비료';return text;};
// Private achievements: record only committed actions. Never render a list of undiscovered conditions.
function r07Award(id){const p=personalState();if(p.hidden[id])return false;p.hidden[id]=core.day;const rewards={H01:[['A01',3],['A02',3],['A03',3]],H06:[['A16',2],['A17',2]],H09:[['P16',2]]};for(const [item,n] of rewards[id]??[]){if(!gainItem(item,n,45)){life().flags.recovery??=[];life().flags.recovery.push({id:item,n,q:45});}}if(id==='H04'&&lifeGate(12))life().learned.P42=true;if(id==='H07')coreGain(20,'alchemy',20);coreToast(HIDDEN_DATA[id].title);coreAutoSave();return true;}
const r07HiddenTick=personalTick;let r07HiddenLast=-1;
personalTick=function(){r07HiddenTick();const p=personalState(),serial=p.actionSerial??0;if(r07HiddenLast===serial)return;r07HiddenLast=serial;const logs=r07Log(),same=logs.filter(x=>x.day===core.day),craft=logs.filter(x=>x.kind==='craft'),mine=same.some(x=>x.kind==='gather'&&x.skill==='mine');const distinct=(xs,f)=>new Set(xs.map(f)).size;
 const basic=craft.filter(x=>x.t===1);if(distinct(basic,x=>x.cat)>=5&&distinct(basic,x=>x.day)>=3)r07Award('H01');
 if([...new Set(logs.filter(x=>x.kind==='gather').map(x=>x.area))].some(a=>distinct(logs.filter(x=>x.kind==='gather'&&x.area===a),x=>x.tool)>=3))r07Award('H02');
 const fish=logs.filter(x=>x.kind==='fish');if(distinct(fish,x=>x.site)>=3&&(distinct(fish,x=>x.weather)>=2||distinct(fish,x=>x.period)>=2))r07Award('H04');
 if(mine&&same.some(x=>x.kind==='craft'&&ITEM_DATA[x.id].cat==='중간재')&&same.some(x=>x.kind==='craft'&&ITEM_DATA[x.id].cat==='약품')&&same.some(x=>x.kind==='order'))r07Award('H06');
 if([...new Set(craft.map(x=>x.id))].some(id=>distinct(craft.filter(x=>x.id===id),x=>JSON.stringify([x.element,x.traits]))>=2))r07Award('H07');
 const buys=logs.filter(x=>x.kind==='buy');if([...new Set(buys.map(x=>x.npc))].filter(n=>distinct(buys.filter(x=>x.npc===n),x=>x.day)>=2).length>=4&&Object.keys(p.done).filter(x=>x.endsWith('-1')).length>=4)r07Award('H08');
 const region={outer:'forest',hunt:'forest',shadePath:'shade',shadeHunt:'shade',shadeDepth:'shade',river:'river',lake:'lake',farm:'farm',g01:'mine',g02:'mine',g03:'mine',dungeon:'dungeon',b02:'dungeon',b03:'dungeon',b04:'dungeon',b05:'dungeon',b06:'dungeon',b07:'dungeon',b08:'dungeon',b09:'dungeon',b10:'dungeon',b11:'dungeon',b12:'dungeon'};if(areaID()==='workshop'&&distinct(logs.filter(x=>x.kind==='visit'&&region[x.area]),x=>region[x.area])>=5)r07Award('H09');
 if([17,18,19].every(n=>(life().flags.mercenaryTrips?.[n]??0)>0))r07Award('H10');
 if(life().main===46){const end=p.endSerial??(p.endSerial=serial);const after=logs.filter(x=>x.serial>end);if(distinct(after.filter(x=>['gather','farm','fish','craft'].includes(x.kind)),x=>x.kind==='gather'?x.skill:x.kind)>=4&&after.some(x=>x.kind==='order'))r07Award('H12');}
};
// Additional private scene eligible only at the actual relevant NPC after gameplay conditions.
const r07Hidden=hiddenTry;hiddenTry=function(n){const p=personalState();if(p.lastHidden===core.day)return false;const logs=r07Log();let id=null;if(n===1&&life().main===46&&areaID()==='village'&&Object.keys(p.done).length>=3&&logs.some(x=>x.kind==='craft'&&x.t>=4&&x.serial>(p.endSerial??Infinity))&&!p.hidden.E18)id='E18';if(!id)return r07Hidden(n);lifeReadDialogue(npcName(n),HIDDEN_DATA[id].lines,()=>{p.hidden[id]=core.day;p.lastHidden=core.day;personalTalk(n);npcAfter(n);coreAutoSave();});return true;};

const r07Validate=validateLife;validateLife=function(s){r07Validate(s);const p=s.life?.flags?.personal;if(!p)return;if(p.actions!==undefined&&(!Array.isArray(p.actions)||p.actions.length>600||p.actions.some(x=>!x||!Number.isInteger(x.serial)||x.serial<1||!Number.isInteger(x.day)||x.day<1||typeof x.kind!=='string'||typeof x.area!=='string')))throw Error('사건 기록 저장 데이터 오류');if(p.actionSerial!==undefined&&(!Number.isSafeInteger(p.actionSerial)||p.actionSerial<0))throw Error('사건 순번 저장 데이터 오류');};

// R08: world topology is the approved axial map, not geometric adjacency.
const worldRegions=[
 ['R00','공방 마을',0,0,'village','#927955'],['R01','햇살 농지',-1,0,'farm','#a0a064'],['R02','바람숲',-1,1,'outer','#588061'],['R03','은물내',0,-1,'river','#578b9b'],['R04','돌빛 광산',1,0,'g01','#868487'],['R05','옛길 던전',1,-1,'dungeon','#887187'],['R06','그늘숲',-2,1,'shadePath','#43684d'],['R07','달그림자 호수',-1,-1,'lake','#547b9e']
].map(([id,name,q,r,area,color])=>({id,name,q,r,area,color}));
const worldEdges=[['R00','R01',12],['R00','R02',18],['R00','R03',15],['R00','R04',20],['R00','R05',25],['R02','R06',18],['R03','R07',18]];
function worldRegion(area=areaID()){if(area==='village'||portals.has(area))return 'R00';if(['outer','hunt'].includes(area))return 'R02';if(/^shade/.test(area))return 'R06';if(/^g0/.test(area))return 'R04';if(area==='dungeon'||/^b\d\d$/.test(area))return 'R05';return worldRegions.find(x=>x.area===area)?.id??'R00';}
function worldState(s=core){return life(s).flags.worldMap??(life(s).flags.worldMap={seen:{R00:true},target:null});}
function worldVisible(r){return r.id==='R00'||worldRegion()===r.id||lifeFieldAllowed(r.area);}
function worldPath(from,to){if(!worldRegions.some(r=>r.id===to&&worldVisible(r)))return null;const queue=[[from,[],0]],seen=new Set([from]);while(queue.length){const [id,steps,time]=queue.shift();if(id===to)return {steps,time};for(const [a,b,min] of worldEdges){const k=a===id?b:b===id?a:null;if(k&&!seen.has(k)&&worldRegions.some(r=>r.id===k&&worldVisible(r))){seen.add(k);queue.push([k,[...steps,k],time+min]);}}}return null;}
function worldRouteGoal(){const s=worldState(),r=worldRegions.find(r=>r.id===s.target&&worldVisible(r));if(!r||worldRegion()===r.id)return null;return {id:r.area,label:r.name,symbol:'◆'};}
function worldGuide(id){const p=worldPath(worldRegion(),id);if(!p||!p.steps.length)return false;worldState().target=id;navLast=1;return true;}
const worldBtn=document.createElement('button');worldBtn.id='world-map-button';worldBtn.textContent='세계지도';worldBtn.onclick=()=>worldRender();$('nav-label').parentNode?.append(worldBtn);if(!worldBtn.parentNode)document.body.append(worldBtn);
function worldRender(selected=worldState().target??worldRegion()){if(!lifeOpen('worldmap','세계지도'))return;const shown=worldRegions.filter(worldVisible),cur=worldRegion(),goal=worldRegion(navMainTarget()?.id??areaID()),selectedRegion=shown.find(r=>r.id===selected)??shown.find(r=>r.id===cur),p=worldPath(cur,selectedRegion.id),xy=r=>[350+94*(r.q+r.r/2),240-81*r.r];const links=worldEdges.filter(([a,b])=>shown.some(r=>r.id===a)&&shown.some(r=>r.id===b));const lines=links.map(([a,b])=>{const [x,y]=xy(shown.find(r=>r.id===a)),[u,v]=xy(shown.find(r=>r.id===b));return `<path d="M${x} ${y}L${u} ${v}" stroke="#d5bc8b" stroke-width="9" opacity=".55" stroke-linecap="round"/>`;}).join('');const cells=shown.map(r=>{const [x,y]=xy(r),poly=Array.from({length:6},(_,i)=>{const a=(i*60-90)*Math.PI/180;return `${x+51*Math.cos(a)},${y+51*Math.sin(a)}`;}).join(' '),is=selectedRegion.id===r.id;return `<g data-region="${r.id}" role="button" tabindex="0" aria-label="${htmlSafe(r.name)}"><polygon points="${poly}" fill="${r.color}" stroke="${r.id===cur?'#fff1bb':is?'#f1cc86':'#95866d'}" stroke-width="${r.id===cur||is?3:1.5}"/><image href="${uiMapAsset(r.id)}" x="${x-43}" y="${y-43}" width="86" height="76" preserveAspectRatio="xMidYMid meet"/><text x="${x}" y="${y+3}" text-anchor="middle" font-size="12" font-weight="700" fill="#fff6df">${htmlSafe(r.name)}</text>${r.id===cur?`<text x="${x}" y="${y+22}" text-anchor="middle" font-size="10" fill="#fff1bb">현재 위치</text>`:''}${r.id===goal?`<text x="${x+30}" y="${y-23}" text-anchor="middle" font-size="20" fill="#ffde89">!</text>`:''}</g>`;}).join('');lifeHTML(`<div class="world-layout"><svg id="world-hex-svg" viewBox="110 105 510 275" aria-label="지역 연결 지도">${lines}${cells}</svg><aside><h2>${htmlSafe(selectedRegion.name)}</h2>${p?.steps.length?`<p>${[cur,...p.steps].map(id=>worldRegions.find(r=>r.id===id).name).join(' → ')}</p><p>이동 ${p.time}분</p>${lifeBtn('길 안내','worldGuide:'+selectedRegion.id)}`:'<p>현재 지역</p>'}${worldState().target?lifeBtn('길 안내 해제','worldCancel'):''}</aside></div>`);const el=$('world-hex-svg');if(el){el.onclick=e=>{const a=e.target.closest('[data-region]');if(a)worldRender(a.dataset.region);};el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){const a=e.target.closest('[data-region]');if(a)worldRender(a.dataset.region);}};}}
const worldNavDraw=navDraw;navDraw=function(dt){const prev=navMainTarget,g=worldRouteGoal();if(g)navMainTarget=()=>g;try{worldNavDraw(dt);}finally{navMainTarget=prev;}uiMarker();mapLabel.textContent=g?'◆ '+g.label:activeRoom?.label??activeField?.plan.label??'마을';worldBtn.hidden=coreCombat()||!ready;};
const worldSwitch=switchField;switchField=async function(link){const from=worldRegion(),area=areaID();await worldSwitch(link);const to=worldRegion();if(areaID()!==area&&to!==from){const edge=worldEdges.find(([a,b])=>a===from&&b===to||b===from&&a===to);if(edge)coreAdvance(edge[2]);worldState().seen[to]=true;if(worldState().target===to)worldState().target=null;coreAutoSave();}};

// All personal-chain IDs remain original. New evidence comes from completed field actions or live encounters.
Object.assign(personalRules,{
 'N02-3':{areas:['pub'],meet:[17,19]},
 'N05-3':{areas:['g02'],repair:'mine'},
 'N09-3':{areas:['farm'],repair:'fence',reportMeet:[7]},
 'N15-1':{talk:[17,19]},
 'N15-2':{areas:['dungeon','b02']},
 'N15-3':{areas:['guild'],meet:[17,19]},
 'N17-2':{areas:['dungeon'],escort:17},
 'N17-3':{areas:['guild'],talk:[15],meet:[15]},
 'N18-2':{spellCompare:true},
 'N18-3':{areas:['library','study'],talk:[13]}
});
// Guests keep their regular daytime role and are physically placed in a reachable position when visiting.
function r08GuestRoom(n){if(battleState().hire?.id===n)return null;const h=core.minute/60%24,p=personalState();if(n===9&&p.active['N09-3']?.r08?.repairDay&&core.day>p.active['N09-3'].r08.repairDay&&h>=9&&h<16)return 'farmhouse';if(([17,19].includes(n)&&p.active['N15-3']||n===17&&p.active['N17-3'])&&h>=10&&h<16)return 'guild';if(n===18&&h>=10&&h<17&&lifeGate(8))return 'library';if([17,18,19].includes(n)&&h>=18&&h<23&&lifeGate(8))return 'pub';if(n===15&&h>=21&&h<23)return 'pub';if(n===6&&h>=17&&h<20)return 'restaurant';if(n===9&&h>=18&&h<20)return 'restaurant';if(n===10&&h>=18&&h<20)return 'restaurant';if(n===16&&h>=23&&h<24)return 'pub';if(n===3&&h>=19&&h<21&&p.done['N03-3']&&p.done['N11-3'])return 'wood';if(n===11&&h>=19&&h<21&&p.done['N03-3']&&p.done['N11-3'])return 'wood';return null;}
const r08Schedule=npcScheduleRoom;npcScheduleRoom=function(n){return r08GuestRoom(n)??r08Schedule(n);};
let r08Guests=[],r08GuestCache={key:'',points:[]};const r08NPCStep=npcStepSchedule;npcStepSchedule=function(dt){r08NPCStep(dt);r08Guests=[];const room=activeRoom;if(!room)return;const desired=npc.filter(n=>n.id!==room.staff&&npcScheduleRoom(n.id)===room.id);if(!desired.length)return;const key=room.id+':'+desired.map(n=>n.id).join(',');if(r08GuestCache.key!==key){const entry={x:0,z:room.d/2-.64},points=[];const available=[...room.navigation.values()].filter(v=>!blocked(v.x,v.z,.38,room)&&Math.hypot(v.x-entry.x,v.z-entry.z)>1.2&&Math.hypot(v.x-(room.staffSpot?.[0]??0),v.z-(room.staffSpot?.[1]??0))>1.25).sort((a,b)=>Math.hypot(a.x,a.z)-Math.hypot(b.x,b.z));for(const n of desired){const pt=available.find(v=>!points.some(g=>Math.hypot(v.x-g.x,v.z-g.z)<1.15)&&route(entry,v,room).length);if(pt)points.push({n:n.id,x:pt.x,z:pt.z,group:n.group});}r08GuestCache={key,points};}r08Guests=r08GuestCache.points;for(const g of r08Guests){const n=npc[g.n-1];n.group.visible=true;n.group.position.set(g.x,0,g.z);n.group.rotation.y=.35;n.mixer.update(dt);}};
function r08Present(n){if(activeRoom)return (activeRoom.staff===n&&npc[n-1]?.group.visible)||r08Guests.some(g=>g.n===n);if(activeField)return false;return !!npc[n-1]?.group.visible&&Math.hypot(npc[n-1].x-player.x,npc[n-1].z-player.z)<5;}
const r08Near=lifeNearby;lifeNearby=function(){const a=r08Near(),g=r08Guests.map(g=>({...g,d:Math.hypot(player.x-g.x,player.z-g.z)})).filter(x=>x.d<=2.55).sort((a,b)=>a.d-b.d)[0];return g&&(!a||g.d<a.d)?{type:'npc',n:g.n,label:npcName(g.n)+' 대화',d:g.d}:a;};
const r08Ray=lifeRayClick;lifeRayClick=function(ray){if(activeRoom){for(const g of r08Guests){const v=new T.Vector3(g.x,.72,g.z),p=new T.Vector3();ray.ray.closestPointToPoint(v,p);if(p.distanceTo(v)>.65)continue;if(Math.hypot(player.x-g.x,player.z-g.z)<=2.4)lifeInteract({type:'npc',n:g.n});else{const steps=route(player,{x:g.x,z:g.z},activeRoom);if(steps.length){player.steps=steps;lifePending={type:'npc',n:g.n,x:g.x,z:g.z};}}return true;}}return r08Ray(ray);};
const r08NavPoint=navPoint;navPoint=function(goal){if(goal?.n&&goal.id===areaID()){const g=r08Guests.find(x=>x.n===goal.n);if(g)return {x:g.x,z:g.z,actor:npc[g.n-1]};}return r08NavPoint(goal);};
const r08CanStart=personalCanStart;personalCanStart=function(n){if(!r08CanStart(n))return false;const id=personalID(n,personalStage(n));if(id==='N02-3'&&!lifeGate(8)||id==='N05-3'&&!lifeFieldAllowed('g02')||id==='N18-2'&&!lifeFieldAllowed('b02')||id==='N15-2'&&!lifeFieldAllowed('b02'))return false;return true;};
const r08PStart=personalStart;personalStart=function(n){const ok=r08PStart(n);if(ok){const a=personalState().active[personalID(n,personalStage(n))];a.r08={};}return ok;};
const r08Ready=personalReady;personalReady=function(id){if(!r08Ready(id))return false;const p=personalState(),a=p.active[id],r=personalRules[id],events=r07Log().filter(x=>x.serial>(a.actionSerial??0));if(r.meet&&(!a.r08?.meeting||areaID()===r.areas[0]&&!r.meet.every(r08Present)))return false;if(r.reportMeet&&areaID()==='farmhouse'&&!r.reportMeet.every(r08Present))return false;if(r.repair&&(!a.r08?.repairDay||r.repair==='fence'&&core.day<=a.r08.repairDay))return false;if(r.escort&&!events.some(x=>x.kind==='trip'&&x.npc===r.escort&&x.serial>(a.r08?.escortSerial??Infinity)))return false;if(r.spellCompare&&!['MG01','MG02','MG03'].some(sp=>new Set(events.filter(x=>x.kind==='magic'&&x.id===sp).map(x=>x.area)).size>=2))return false;return true;};
// The repaired field props use original model assets; never change required exits or plot collision.
function r08RepairPoint(id,f=activeField){if(!f)return null;const target=id==='N09-3'?{x:-8.9,z:-1.05}:{x:0,z:0};return [...f.navigation.values()].filter(x=>!blocked(x.x,x.z,.4,f)&&!trailLinks[f.id]?.some(e=>Math.hypot(e.x-x.x,e.z-x.z)<4)).sort((a,b)=>Math.hypot(a.x-target.x,a.z-target.z)-Math.hypot(b.x-target.x,b.z-target.z))[0];}
async function r08RepairVisual(f){const id=f.id==='farm'?'N09-3':f.id==='g02'?'N05-3':null;if(!id)return;const p=personalState(),on=!!(p.active[id]?.r08?.repairDay||p.done[id]);if(f.r08Repair){f.r08Repair.visible=on;return;}if(!on||f.r08Building)return;f.r08Building=true;try{const point=r08RepairPoint(id,f);if(!point)return;const asset=f.id==='farm'?'woodFence':'d-lantern',src=await lifeSource(f,asset);const anchor=f.id==='farm'?{x:-9.2,z:-10.65}:point;const g=lifeProp(f,src,anchor.x,anchor.z,f.id==='farm'?1.2:.3);g.name='보수된 작업 구역';f.r08Repair=g;}finally{f.r08Building=false;}}
const r08FieldRefresh=lifeRefreshField;lifeRefreshField=function(f=activeField){r08FieldRefresh(f);if(f)r08RepairVisual(f).catch(console.error);};
const r08InspectPoint=personalInspectPoint;personalInspectPoint=function(){const p=personalState(),id=areaID();for(const q of ['N09-3','N05-3']){const a=p.active[q];if(a&&personalRules[q].areas.includes(id)&&!a.r08?.repairDay){const v=r08RepairPoint(q);if(v)return {...v,ids:[q]};}}return r08InspectPoint();};
const r08Inspect=personalInspect;personalInspect=function(o){const p=personalState();if(!o||Math.hypot(o.x-player.x,o.z-player.z)>2.7)return;const accepted=[];for(const id of o.ids){const a=p.active[id],r=personalRules[id];if(!a||!r?.areas?.includes(areaID()))continue;a.r08??={};if(r.meet){if(!r.meet.every(r08Present)){coreToast('동료들이 모였을 때 이야기를 나누세요.');continue;}a.r08.meeting=true;}if(r.escort){const h=battleState().hire;if(h?.id!==r.escort||h.hp<=0||!battleAlly?.group.visible){coreToast('동행 중에 조사해야 합니다.');continue;}a.r08.escortSerial=p.actionSerial??0;}if(r.repair&&!a.r08.repairDay){if(!lifeCost(4)){coreToast('피로가 쌓였습니다.');continue;}lifeSpend(4);a.r08.repairDay=core.day;r08RepairVisual(activeField).catch(console.error);}accepted.push(id);}if(accepted.length)r08Inspect({...o,ids:accepted});};
const r08Task=personalTaskText;personalTaskText=function(id){const r=personalRules[id],a=personalState().active[id];if(r?.repair==='fence'&&a?.r08?.repairDay&&core.day<=a.r08.repairDay)return PERSONAL_DATA[id].title+' · 다음 날 밭 확인';if(r?.meet)return PERSONAL_DATA[id].title+' · '+(r.meet.map(npcName).join('·'))+'와 함께 만나기';if(r?.escort)return PERSONAL_DATA[id].title+' · '+npcName(r.escort)+'와 탐사 후 귀환';if(r?.spellCompare)return PERSONAL_DATA[id].title+' · 같은 마법을 서로 다른 던전 층에서 사용';return r08Task(id);};
// Personal dialogue only after real prerequisites, preserve author lines for final scenes.
const r08Lines=personalLines;personalLines=function(id,n){if(['N09-3','N17-3'].includes(id)&&[...(personalRules[id].reportMeet??[]),...(personalRules[id].meet??[])].every(r08Present))return PERSONAL_DATA[id].lines;return r08Lines(id,n);};
const r08PComplete=personalComplete;personalComplete=function(id){const r=personalRules[id];if(r?.meet&&!r.meet.every(r08Present)||r?.reportMeet&&!r.reportMeet.every(r08Present))return false;return r08PComplete(id);};
// Action hooks for private records, stored separately from the visible journal.
const r08Release=battleRelease;battleRelease=function(a){const mp=core.mp,res=r08Release(a);if(core.mp<mp)r07Record('magic',{id:a.id});return res;};
const r08Collect=battleCollect;battleCollect=function(f,auto=false){const n=r08Collect(f,auto);if(auto&&n)r07Record('pet',{n});return n;};
const r08Trip=r06CountTrip;r06CountTrip=function(){const h=battleState().hire;if(h?.departed&&h.contributed&&h.hp>0){const p=personalState(),trip=p.r08TripAreas??[];r07Record('tripArea',{npc:h.id,areas:[...new Set(trip)]});p.r08TripAreas=[];}return r08Trip();};
const r08Visit=lifeFieldVisit;lifeFieldVisit=function(){const s=worldState(),id=worldRegion();s.seen[id]=true;if(s.target===id)s.target=null;const h=battleState().hire,p=personalState();if(h&&ruinActive()){p.r08TripAreas??=[];if(!p.r08TripAreas.includes(areaID()))p.r08TripAreas.push(areaID());}return r08Visit();};
const r08ChargeOne=chargeOne;chargeOne=function(k){const x=core.inventory[k],ok=r08ChargeOne(k);if(ok)r07Record('charge',{id:x.id});return ok;};
const r08Device=battleDevice;battleDevice=function(id){const ok=r08Device(id);if(ok)r07Record('deviceUse',{id});return ok;};
const r08StoryAct=lifeStoryAction;lifeStoryAction=function(o){const x=core.equipment.device,old=x?.charge??0,r=r08StoryAct(o);if(x&&x.charge<old)r07Record('deviceUse',{id:x.id});return r;};
const r08Food=lifeUse;lifeUse=function(k){const id=core.inventory[k]?.id,ok=r08Food(k);if(ok&&ITEM_DATA[id]?.cat==='음식')r07Record('meal',{id});return ok;};
const r08Expand=wsExpand;wsExpand=function(){const ok=r08Expand();if(ok)r07Record('expand',{stage:life().workshop});return ok;};
// Record successful ally casting, never a mere contract or a failed hit.
let r08AllyScope=false;const r08Companion=battleCompanions;battleCompanions=function(dt){r08AllyScope=true;try{return r08Companion(dt);}finally{r08AllyScope=false;}};
const r08Damage=battleDamage;battleDamage=function(e,n,skill){const hp=e.hp,r=r08Damage(e,n,skill);if(r08AllyScope&&skill==='magic'&&battleState().hire?.id===18&&e.hp<hp&&!r07Log().some(x=>x.day===core.day&&x.area===areaID()&&x.kind==='allyMagic'))r07Record('allyMagic',{npc:18,first:!r07Log().some(x=>x.day===core.day&&x.area===areaID()&&x.kind==='magic')});return r;};
// Private incidents are only evaluated at actual meetings, never listed before discovery.
function r08Private(){const p=personalState();return p.r08Private??(p.r08Private={});}
function r08Reward(id,n,q=45){if(!gainItem(id,n,q)){life().flags.recovery??=[];life().flags.recovery.push({id,n,q});}}
function r08FinishHidden(id,n,reward){const p=personalState();if(p.hidden[id])return;p.hidden[id]=core.day;p.lastHidden=core.day;delete r08Private()[id];reward?.();if(n){personalTalk(n);npcAfter(n);}else lifeClose();coreAutoSave();}
function r08Scene(id,n,lines,reward){if(!lifeOpen('dialog',n?npcName(n):HIDDEN_DATA[id].title))return false;lifeReadDialogue(n?npcName(n):HIDDEN_DATA[id].title,lines,()=>r08FinishHidden(id,n,reward));return true;}
const r08HiddenBefore=hiddenTry;hiddenTry=function(n){const p=personalState(),l=life(),a=areaID(),h=core.minute/60%24,logs=r07Log(),rel=k=>l.relations[npcName(k)]??0,done=k=>!!p.done[k],unique=(arr,k)=>new Set(arr.map(k)).size,events=(k,pred=()=>true)=>logs.filter(x=>x.kind===k&&pred(x)),orders=l.orderHistory.filter(o=>o.paid>0),npcOrders=k=>orders.filter(o=>ORDER_DATA.find(x=>x.id===o.id)?.npc===npcName(k)),craft=events('craft'),trips=k=>events('tripArea',x=>x.npc===k),state=r08Private();if(p.lastHidden===core.day)return false;
 const follow=(id,lines,condition,reward)=>state[id]&&condition(state[id])?r08Scene(id,n,lines,reward):false;
 const first=(id,lines)=>{if(state[id]||p.hidden[id])return false;lifeReadDialogue(npcName(n),lines,()=>{state[id]={day:core.day,serial:p.actionSerial??0,orders:orders.length};p.lastHidden=core.day;personalTalk(n);lifeClose();});return true;};
 const scene=(id,reward)=>!p.hidden[id]&&r08Scene(id,n,HIDDEN_DATA[id].lines,reward);
 if(n===4&&a==='shop'){
  if(follow('E02',HIDDEN_DATA.E02.lines.slice(4),s=>orders.slice(s.orders).some(o=>core.day>=o.day+2),()=>l.rep+=5))return true;
  if(orders.length>=8&&(p.talks[4]?.length??0)>=6&&events('buy',x=>x.npc===npcName(4)).length&&first('E02',HIDDEN_DATA.E02.lines.slice(0,4)))return true;}
 if(n===8&&a==='village'&&rel(8)>=20&&lifeGate(6)){
  if(follow('E01',HIDDEN_DATA.E01.lines.slice(3),s=>unique(craft.filter(x=>x.id==='P12'&&x.serial>s.serial),x=>JSON.stringify([x.q,x.traits,x.element]))>=2,()=>r08Reward('P12',1,60)))return true;
  if(craft.filter(x=>x.id==='P09').length>=7&&unique(craft.filter(x=>x.id==='P09'),x=>x.day)>=2&&craft.filter(x=>x.id==='P12').length>=4&&unique(craft.filter(x=>x.id==='P12'),x=>x.day)>=2&&!state.E01&&!p.hidden.E01){lifeReadDialogue(npcName(n),HIDDEN_DATA.E01.lines.slice(0,3),()=>{lifeView='privateOffer';lifeHTML(`<div class="life-dialog-footer">${lifeBtn('함께 확인','privateAccept:E01')}${lifeBtn('오늘은 사양','close')}</div>`);});return true;}}
 if(n===17&&a==='pub'&&trips(17).length>=3&&new Set(trips(17).flatMap(t=>t.areas??[])).size>=2&&r08Present(2)&&scene('E03'))return true;
 if(n===18&&a==='library'&&lifeGate(12)&&trips(18).length&&unique(events('magic',x=>x.day===core.day),x=>x.id)>=2&&first('E04',HIDDEN_DATA.E04.lines.slice(0,4)))return true;
 if(n===18&&a==='pub'&&follow('E04',HIDDEN_DATA.E04.lines.slice(4),s=>events('allyMagic',x=>x.serial>s.serial&&x.first).some(x=>trips(18).some(t=>t.serial>x.serial)),()=>coreGain(20,'magic',20)))return true;
 if(n===19&&a==='pub'&&done('N19-3')&&trips(19).length>=2&&new Set(trips(19).flatMap(t=>t.areas??[])).size>=2&&trips(19).some(t=>events('soloVisit',x=>x.serial>t.serial&&t.areas.includes(x.area)).length)&&scene('E05'))return true;
 if(n===1&&a==='village'&&h>=14&&h<17&&Math.hypot(player.x-portals.get('shop').point.x,player.z-portals.get('shop').point.z)<5&&done('N01-3')&&rel(1)>=30&&unique(events('talk',x=>x.npc===1),x=>x.area)>=2&&scene('E06'))return true;
 if(n===16&&a==='restaurant'&&h>=17&&r08Present(6)&&events('gather',x=>x.day===core.day&&x.skill==='mine').length>=3&&scene('E07'))return true;
 // E08 requires a real structural expansion, not a storage-only upgrade. Deliberately not exposed.
 if((n===11||n===3)&&a==='wood'&&r08Present(11)&&r08Present(3)&&done('N03-3')&&done('N11-3')&&craft.some(x=>x.cat==='마도구')&&scene('E10'))return true;
 if(n===20&&a==='village'){if(follow('E12',['다프니: 이번엔 물건을 열어 보기 전에 네 공방 것인 줄 알았대. 품질 확인은 여전히 했겠지만.','키라: 그게 더 좋아요. 이름만 보고 사면 제가 긴장할 이유가 없어지잖아요.'],s=>npcOrders(20).length>(s.npcOrders??s.orders),()=>l.rep+=5))return true;if(npcOrders(20).length>=4&&unique(npcOrders(20),o=>ORDER_DATA.find(x=>x.id===o.id)?.item)>=2&&!state.E12&&!p.hidden.E12){lifeReadDialogue(npcName(n),HIDDEN_DATA.E12.lines,()=>{state.E12={day:core.day,serial:p.actionSerial??0,npcOrders:npcOrders(20).length};p.lastHidden=core.day;personalTalk(n);lifeClose();});return true;}}
 if(n===14&&a==='library'&&rel(14)>=20&&lifeWeather()==='비'&&events('gather',x=>x.day===core.day).length&&scene('E13'))return true;
 if((n===15||n===2)&&a==='pub'&&h>=21&&r08Present(15)&&r08Present(2)&&rel(15)>=20&&rel(2)>=20&&core.day>=7&&scene('E14'))return true;
 if((n===9||n===10)&&a==='restaurant'&&r08Present(9)&&r08Present(10)&&done('N09-3')&&done('N10-3')&&unique(events('fish'),x=>x.day)>=3&&scene('E15'))return true;
 if(n===14&&a==='library'&&rel(13)>=20&&rel(14)>=20&&unique(craft.filter(x=>x.t>=2),x=>x.cat)>=3&&first('E16',HIDDEN_DATA.E16.lines.slice(0,5)))return true;
 if(n===13&&a==='study'&&follow('E16',HIDDEN_DATA.E16.lines.slice(5),s=>core.day>=s.day,()=>coreGain(20,'alchemy',20)))return true;
 if((n===2||n===16)&&a==='pub'&&lifeGate(27)&&r08Present(2)&&r08Present(16)&&unique(events('visit',x=>x.area==='pub'),x=>x.day)>=3&&unique(events('visit',x=>x.area==='restaurant'),x=>x.day)>=3&&unique(orders,x=>x.day)>=3&&scene('E17'))return true;
 if(n===2&&a==='pub'&&h>=23&&r08Guests.length<=1&&rel(2)>=20&&p.logs.filter(x=>x.kind==='pubEvening').length>=3&&scene('E09'))return true;return n===1?r08HiddenBefore(n):false;};
const r08PrivateVisit=lifeFieldVisit;lifeFieldVisit=function(){const p=personalState(),id=areaID(),old=p.lastArea;if(old!==id){if(ruinActive()){p.r08Expedition??=[];if(!p.r08Expedition.includes(id))p.r08Expedition.push(id);if(!battleState().hire)r07Record('soloVisit');}if(!ruinActive()&&/^b\d\d$|^dungeon$/.test(old??'')){if(id==='village'&&core.hp>0&&!coreCombat()&&!r08Defeat)for(const from of p.r08Expedition??[old])r07Record('return',{from});p.r08Expedition=[];}}return r08PrivateVisit();};
const r08PrivateTick=personalTick;let r08HiddenStamp='';personalTick=function(){r08PrivateTick();const p=personalState(),logs=r07Log(),serial=p.actionSerial??0,key=core.day+':'+serial+':'+areaID();if(key!==r08HiddenStamp){r08HiddenStamp=key;const returns=new Set(),revisited=new Set();let qualifyingReturnDay=-1;for(const e of logs){if(e.kind==='visit'&&returns.has(e.area))revisited.add(e.area);if(e.kind==='return'){if(revisited.has(e.from))qualifyingReturnDay=e.day;returns.add(e.from);}if(e.kind==='craft'&&e.day===qualifyingReturnDay)r07Award('H05');}const phases={},complete=[];for(const e of logs){if(e.kind==='charge'){const v=phases[e.id];if(v?.used&&e.day>v.day&&!complete.includes(e.id))complete.push(e.id);phases[e.id]={day:e.day,used:false};}else if(e.kind==='deviceUse'&&phases[e.id])phases[e.id].used=true;}if(complete.some(id=>['P59','P79','P60','P117'].includes(id))&&complete.some(id=>['P62','P98','P118'].includes(id)))r07Award('H11');}
 if(!p.hidden.E11&&p.lastHidden!==core.day&&areaID()==='workshop'&&!coreModal&&!coreBusy&&!transitionTimer&&!lifeAnimation&&battlePet?.group.visible&&!r06Errand()&&!(life().started&&[1,2,5,12,16,18,45].includes(life().main))&&new Set(logs.filter(x=>x.kind==='pet').map(x=>x.area)).size>=2&&life().main>8)r08Scene('E11',null,HIDDEN_DATA.E11.lines);
};
const r08Action=lifeAction;lifeAction=function(a,k){if(a==='worldGuide'){if(worldGuide(k))lifeClose();return;}if(a==='worldCancel'){worldState().target=null;worldRender(worldRegion());return;}if(a==='privateAccept'&&k==='E01'&&lifeView==='privateOffer'){const p=personalState();r08Private().E01={day:core.day,serial:p.actionSerial??0};p.lastHidden=core.day;lifeClose();return;}const d=core.equipment.device,old=d?.charge??0;const r=r08Action(a,k);if(a==='chargeGear'&&d&&d.charge>old)r07Record('charge',{id:d.id});return r;};
const r08Talk=personalTalk;personalTalk=function(n){const r=r08Talk(n);if(!r07Log().some(x=>x.kind==='talk'&&x.npc===n&&x.day===core.day&&x.area===areaID()))r07Record('talk',{npc:n});return r;};
// Actual witness lines, distinct from the generic daily conversation.
const r08WitnessNPC=npcInteract;npcInteract=function(n){const p=personalState(),a=p.active['N15-1'];if(a&&[17,19].includes(n)&&!a.talk[n]&&r08Present(n)&&!(mainNPC[life().main]===n&&(!life().started||mainCheck(life().main)))){const lines=n===17?['비고: 앞에서 싸운 건 나였어. 그동안 뒤에서는 뭘 했는지 솔직히 보지 못했지.','키라: 본 것은 그대로 말씀해 주세요. 나머지는 제가 확인할게요.']:['아킬레아스: 앞에서 싸울 수 있도록 돌아갈 통로를 확인해 두었지. 그 사람한테는 내 일이 안 보였을 거야.','키라: 그 통로에 남긴 기록이 있나요?','아킬레아스: 있어. 길의 표시와 사용한 도구를 확인해 봐.'];lifeReadDialogue(npcName(n),lines,()=>{personalTalk(n);lifeClose();});return;}return r08WitnessNPC(n);};
// Mayor's market visit and the actual workshop decoration visit.
const r08Schedule2=npcScheduleRoom;npcScheduleRoom=function(n){const h=core.minute/60%24;if(n===1&&personalState().done['N01-3']&&h>=14&&h<17&&mainNPC[life().main]!==1)return null;return r08Schedule2(n);};
function r08Decoration(){return personalState().r08Decoration??null;}
async function r08DecorateWorkshop(){const r=portals.get('workshop'),p=personalState(),expanded=r07Log().filter(x=>x.kind==='expand').at(-1)??{day:core.day};if(!r?.group)return;if(!expanded||life().workshop<2){if(r.r08WindowPot)r.r08WindowPot.visible=false;return;}if(r.r08WindowPot){r.r08WindowPot.visible=true;p.r08Decoration??={day:expanded.day};return;}if(r.r08WindowLoading)return;r.r08WindowLoading=true;try{const g=r.group,children=new Set(g.children);await setProp(r,'flowerPot',1.70,-r.d/2+.22,{width:.14,y:1.415});r.r08WindowPot=g.children.find(x=>!children.has(x));if(r.r08WindowPot)p.r08Decoration??={day:expanded.day};}finally{r.r08WindowLoading=false;}}
const r08Visit2=lifeFieldVisit;lifeFieldVisit=function(){const result=r08Visit2();if(areaID()==='workshop')r08DecorateWorkshop().catch(console.error);return result;};
const r08Expand2=wsExpand;wsExpand=function(){const ok=r08Expand2();if(ok)r08DecorateWorkshop().catch(console.error);return ok;};
const r08Outdoor=npcOutdoorGoal;npcOutdoorGoal=function(n){const h=core.minute/60%24,p=personalState(),dec=r08Decoration();if(n.id===1&&p.done['N01-3']&&h>=14&&h<17&&mainNPC[life().main]!==1){const m=portals.get('shop')?.point;if(m)return {x:m.x,z:m.z};}if([8,11].includes(n.id)&&dec&&core.day>=dec.day+2&&h>=18&&h<20&&!p.hidden.E08&&(life().relations[npcName(8)]??0)>=20&&(life().relations[npcName(11)]??0)>=20){const m=portals.get('workshop').point;const pts=[...navigation.values()].filter(v=>!blocked(v.x,v.z,.3)&&Math.hypot(v.x-m.x,v.z-m.z)<3).sort((a,b)=>Math.hypot(a.x-m.x,a.z-m.z)-Math.hypot(b.x-m.x,b.z-m.z));return pts[n.id===8?0:Math.min(pts.length-1,9)]??r08Outdoor(n);}return r08Outdoor(n);};
const r08Hidden2=hiddenTry;hiddenTry=function(n){const p=personalState(),h=core.minute/60%24,d=r08Decoration();if([8,11].includes(n)&&areaID()==='village'&&d&&core.day>=d.day+2&&h>=18&&h<20&&!p.hidden.E08&&p.lastHidden!==core.day&&r08Present(8)&&r08Present(11)&&Math.hypot(player.x-portals.get('workshop').point.x,player.z-portals.get('workshop').point.z)<5&&(life().relations[npcName(8)]??0)>=20&&(life().relations[npcName(11)]??0)>=20){const lines=HIDDEN_DATA.E08.lines.slice();lines[0]='라스무스: 네 공방 창가가 달라졌더라. 화분을 올릴 자리가 생겼던데?';lines[1]='아네모네: 창가에 꽃이 잘 어울릴 것 같아서 하나 가져왔어요. 장식 위치는 키라 씨 마음대로 하세요.';return r08Scene('E08',n,lines,()=>r08Reward('A09',2,55));}return r08Hidden2(n);};
// Repeatable irrigation actually waters planted plots, consuming stored charge once.
const r08RenderFarm=renderFarm;renderFarm=function(k){r08RenderFarm(k);const d=core.equipment.device;if(lifeView==='farm'&&areaID()==='farm'&&lifeGate(26)&&d?.id==='P79'&&d.charge>=6&&life().plots.some(p=>p.stage===2&&p.water!==core.day))lifeContent.insertAdjacentHTML('beforeend',lifeBtn('마나 관수','r08Irrigate'));};
function r08Irrigate(){const d=core.equipment.device,plots=life().plots.filter(p=>p.stage===2&&p.water!==core.day);if(areaID()!=='farm'||lifeView!=='farm'||!lifeGate(26)||d?.id!=='P79'||d.charge<6||!plots.length)return false;d.charge-=6;for(const p of plots.slice(0,6))p.water=core.day;r07Record('deviceUse',{id:'P79'});coreToast('관수 완료');renderFarm(lifeTarget);return true;}
const r08Action2=lifeAction;lifeAction=function(a,k){if(a==='r08Irrigate'){r08Irrigate();return;}return r08Action2(a,k);};
const r08Award=r07Award;r07Award=function(id){if(personalState().hidden[id])return false;const rewards={H02:['P06',1],H05:['P16',1],H08:['P16',2],H10:['P16',2],H11:['P56',2],H12:['P16',2]};if(rewards[id])r08Reward(...rewards[id]);return r08Award(id);};
// Defeat is not a successful return: retain ordinary recovery but suppress private trip evidence.
let r08Defeat=false;const r08Return=battleReturn;battleReturn=function(){r08Defeat=true;const r=r08Return();setTimeout(()=>{r08Defeat=false;},3000);return r;};
const r08Trip2=r06CountTrip;r06CountTrip=function(){if(r08Defeat){const h=battleState().hire;if(h)h.contributed=false;personalState().r08TripAreas=[];return;}return r08Trip2();};
const r08Validate=validateLife;validateLife=function(s){r08Validate(s);const w=s.life?.flags?.worldMap;if(w&&(!w.seen||typeof w.seen!=='object'||w.target!==null&&!worldRegions.some(r=>r.id===w.target)||Object.keys(w.seen).some(k=>!worldRegions.some(r=>r.id===k)||w.seen[k]!==true)))throw Error('월드맵 저장 데이터 오류');};

// R12: field objects, gathering transactions and code-rendered interface.
const R12_FIELD_VERSION=1;
const r12OriginalItemIds=new Set(Object.keys(ITEM_DATA));
const r12NewItems={
 A57:{name:'석재',cat:'광물',el:'토',v:7,trait:'보호'},
 A58:{name:'일반 원목',cat:'목재',el:'토',v:9,trait:'견고'},
 A59:{name:'들꽃',cat:'약초',el:'풍',v:5,trait:'지속'},
 A60:{name:'숲버섯',cat:'식재',el:'토',v:6,trait:'활력'},
 A61:{name:'목재 폐품',cat:'회수품',el:'화',v:2,trait:'보존'},
 A62:{name:'금속 폐품',cat:'회수품',el:'토',v:3,trait:'정밀'},
 A63:{name:'천 폐품',cat:'회수품',el:'풍',v:2,trait:'절약'},
 A64:{name:'도기 파편',cat:'회수품',el:'토',v:1,trait:'정밀'}
};
for(const [id,v] of Object.entries(r12NewItems))ITEM_DATA[id]={id,t:1,gate:1,src:'필드 채집·회수',...v};
const r12Recipes={
 P131:{name:'목재 보관함',cat:'생활품',el:'토',inp:{A58:3,P02:1,P07:1},effect:'공방 수납 확장 · 사용하면 창고 +8칸, 최대 3회'},
 P132:{name:'석재 받침대',cat:'생활품',el:'토',inp:{A57:3,A05:1},effect:'작업용 받침대 · 공방에서 사용하면 휴식 피로 회복 +5, 최대 2회'},
 P133:{name:'들꽃 차',cat:'음식',el:'풍',inp:{A59:2,P01:1},effect:'피로15 회복 · 음식 일일 한도 공유'},
 P134:{name:'버섯 구이',cat:'음식',el:'화',inp:{A60:2,A03:1},effect:'피로15 회복 · 음식 일일 한도 공유'},
 P135:{name:'들꽃 향유',cat:'생활품',el:'풍',inp:{A59:3,A08:1,P03:1},effect:'향기로운 생활용품 · 판매와 재료 축적'},
 P136:{name:'목재 수리 부품',cat:'생활품',el:'토',inp:{A58:2,P02:1,P07:1},effect:'공방 설비 수리·판매용 부품'}
};
for(const [id,r] of Object.entries(r12Recipes)){const v=Math.ceil(Object.entries(r.inp).reduce((n,[k,q])=>n+ITEM_DATA[k].v*q,0)*1.2);ITEM_DATA[id]={id,t:1,gate:2,out:1,v,teacher:'키라',...r};}
const r12Recycle=[
 {id:'wood',from:'A61',n:2,to:'A03',out:3,label:'목재 분류',minutes:6},
 {id:'cloth',from:'A63',n:2,to:'A04',out:2,label:'섬유 회수',minutes:6},
 {id:'pottery',from:'A64',n:3,to:'A06',out:2,label:'파편 분쇄',minutes:6},
 {id:'metal',from:'A62',n:3,to:'A16',out:1,label:'금속 선별',minutes:10,gate:7}
];
function r12State(s=core){const l=life(s);const r=l.flags.fieldLife??(l.flags.fieldLife={version:1,nodes:{},recycled:{},boxes:0,benches:0,discoveries:{}});for(const id of ['P01','P02','P03','P04','P05','P06','P07',...Object.keys(r12Recipes)])l.learned[id]=true;return r;}
const r12FieldAllowed=lifeFieldAllowed;lifeFieldAllowed=function(id){if(['outer','hunt','farm','river'].includes(id))return true;return r12FieldAllowed(id);};
const r12ChestCap=chestCap;
// Keep the original storage progression, adding only explicitly installed furniture.
chestCap=s=>Math.min(240,r12ChestCap(s)+(s.life?.flags?.fieldLife?.boxes??0)*8);
const r12LifeUse=lifeUse;
lifeUse=function(k){const x=core.inventory[k];if(!x||!['P131','P132'].includes(x.id))return r12LifeUse(k);if(activeRoom?.id!=='workshop'){coreToast('공방에서 설치할 수 있습니다.');return false;}const r=r12State(),key=x.id==='P131'?'boxes':'benches',max=key==='boxes'?3:2;if(r[key]>=max){coreToast('설치할 자리가 모두 찼습니다.');return false;}if(x.protected||workshopReservation(core,x.id)>0)return false;if(!takeStack(core.inventory,x.id,1))return false;r[key]++;r07Record('install',{id:x.id});coreToast(key==='boxes'?'창고가 8칸 넓어졌습니다.':'작업 받침대를 설치했습니다.');coreAutoSave();return true;};
const r12Recover=coreRecover;
coreRecover=function(){const before=core.rest;r12Recover();if(core.rest>before&&r12State().benches)core.fatigue=Math.max(0,core.fatigue-r12State().benches*5);};
// Exact stock ownership: a surname suffix must not merge two NPC inventories.
stockFor=function(name){return r13Stock(name);};
// Capture original environmental models so that visible scenery itself is usable.
const r12FieldProp=fieldProp;
fieldProp=function(f,id,x,z,opts){const start=f.group.children.length,blocks=f.blockers.length;r12FieldProp(f,id,x,z,opts);const node=f.group.children[start];if(node){f.r12Objects??=[];f.r12Objects.push({id,x,z,opts,node,blocks:f.blockers.slice(blocks)});}return node;};
const r12SetDecor=setForestDecor;
setForestDecor=function(f,decor){f.r12Decor=decor.filter(d=>Math.abs(d.x)<f.plan.w/2-.7&&Math.abs(d.z)<f.plan.d/2-.7);const trees=new Set(['treeA','treeB','treeC','birch','oldOak']);const visible=decor.filter(d=>!trees.has(d.id)||d.x<f.plan.w/2-.4&&d.z<f.plan.d/2-.4);return r12SetDecor(f,visible);};
const r12Occlusion=updateOcclusion;
updateOcclusion=function(dt){r12Occlusion(dt);if(!activeField?.r12Ready)return;const dx=camera.position.x-player.x,dz=camera.position.z-player.z,len=Math.hypot(dx,dz)||1;for(const o of activeField.occluders??[]){const x=o.rect.x-player.x,z=o.rect.z-player.z,front=(x*dx+z*dz)/len,side=Math.abs(x*dz-z*dx)/len;if(front<-.5||front>19||side>7)continue;const target=front>1?.12:.32;o.alpha=T.MathUtils.damp(o.alpha,target,16,dt);for(const m of o.mats){if(!m.transparent){m.transparent=true;m.depthWrite=false;m.needsUpdate=true;}m.opacity=o.alpha;}}};
/* ==== R13 2단계: 광맥(덩이·경도)·재생·반짝임 ==== */
const R13G={regen:{A06:2,A05:2,A18:2,A16:3,A17:3,A24:4,A32:5,A38:5,A41:6,A46:6,A49:7,A52:7,A53:7},hard:[2,3,4,5,6]};
function r13Days(n){const k=n.kind,h=lifeHash(n.key+':d');
 if(R13G.regen[n.id]&&n.skill==='mine')return R13G.regen[n.id];
 if(k==='rock'||k==='pebble')return 2;
 if(k==='boulder')return 3;
 if(k==='tree')return 3+Math.floor(h*3);
 if(k==='log')return 3+Math.floor(h*2);
 if(k==='twig')return 2+Math.floor(h*2);
 if(k==='clay'||k==='sand')return 2;
 if(['scrapwood','scrapmetal','scrapcloth','pottery'].includes(k))return 3;
 return 1+Math.floor(h*3);}
function r13Vein(n){const s=r12State();s.veins??={};const l=life(),tot=n.veinAll.length;let v=s.veins[n.key];if(!v||(v.left<=0&&(l.nodes[n.key]??0)<=core.day))v=s.veins[n.key]={left:tot};return v;}
function r13VeinVisual(n,on){if(!n.veinAll)return;const v=r13Vein(n);n.veinAll.forEach((m,i)=>{m.visible=!!on&&i<v.left;});}
function r13Settle(n,l,s,epoch){if(n.veinAll){const v=r13Vein(n);v.left=Math.max(0,v.left-1);if(v.left>0)return;}const d=r13Days(n);l.nodes[n.key]=core.day+d;s.nodes[n.key]={generation:epoch+1,lastDay:core.day,readyDay:core.day+d};}
function r13Hits(n){const t=n.t??ITEM_DATA[n.id].t;let base=n.kind==='vein'?R13G.hard[Math.min(4,t-1)]:n.kind==='boulder'?3:n.kind==='rock'?2:n.kind==='tree'?3:n.kind==='log'?2:1;
 if(n.skill==='mine'||n.skill==='wood'){const tool=toolTier(n.skill==='mine'?'pickaxe':'axe');base=Math.max(base>1?2:1,base-Math.max(0,tool-Math.max(1,t-1)));}return base;}
function r13Prep(n){n.hits=r13Hits(n);return n.hits>1?Math.round((n.hits*.62+.35)*100)/100:n.duration;}
function r13Why(n){if(!nodeAccess(n))return n.skill==='mine'?'더 단단한 곡괭이가 필요합니다.':'더 튼튼한 도끼가 필요합니다.';if(n.skill==='mine'&&!life().tools.pickaxe&&!core.equipment.pickaxe)return '곡괭이가 필요합니다.';if(n.skill==='wood'&&!life().tools.axe&&!core.equipment.axe)return '도끼가 필요합니다.';if(!lifeCost(n.cost))return '피로가 쌓였습니다.';return '지금은 채집할 수 없습니다.';}
function r13Veins(f){const byId={};for(const n of f.lifeNodes)if(n.kind==='vein'&&n.legacy)(byId[n.id]??=[]).push(n);const drop=new Set();
 for(const [id,all] of Object.entries(byId)){const left=[...all];let gi=0;
  while(left.length){const c=left.length;let size;if(c<=7)size=c;else{size=3+Math.floor(lifeHash(f.id+':'+id+':'+gi)*5);size=Math.min(size,c-3);}gi++;
   const a=left.shift();left.sort((p,q)=>Math.hypot(p.x-a.x,p.z-a.z)-Math.hypot(q.x-a.x,q.z-a.z));const members=left.splice(0,size-1);
   a.veinAll=[a.mesh];const k=size;members.forEach((m,i)=>{const ang=i/Math.max(1,k-1)*Math.PI*2+lifeHash(f.id+id+gi)*6.28,tx=a.x+Math.cos(ang)*.8,tz=a.z+Math.sin(ang)*.8;m.mesh.position.x+=tx-m.x;m.mesh.position.z+=tz-m.z;m.mesh.position.y+=f.height(tx,tz)-f.height(m.x,m.z);m.mesh.scale.multiplyScalar(.72+.5*lifeHash(m.key+':s'));m.mesh.rotation.y=lifeHash(m.key+':r')*6.28;m.mesh.visible=true;a.veinAll.push(m.mesh);drop.add(m);});
   a.label=ITEM_DATA[a.id].name+' 광맥';}}
 if(drop.size)f.lifeNodes=f.lifeNodes.filter(n=>!drop.has(n));}
const r13GlintTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,248,214,1)');r.addColorStop(.28,'rgba(255,236,160,.55)');r.addColorStop(1,'rgba(255,236,160,0)');g.fillStyle=r;g.fillRect(0,0,64,64);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;})();
const r13Glints=[];let r13GlintClock=0;
function r13GlintUpdate(dt){r13GlintClock+=dt;let list=[];if(ready&&!coreModal&&activeField?.r12Ready&&!activeRoom){list=r12AvailableNodes().filter(n=>nodeAccess(n)&&r12Ready(n)).map(n=>({n,d:Math.hypot(n.x-player.x,n.z-player.z)})).filter(o=>o.d<10).sort((a,b)=>a.d-b.d).slice(0,14);}
 while(r13Glints.length<list.length){const sp=new T.Sprite(new T.SpriteMaterial({map:r13GlintTex,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));sp.renderOrder=6;sp.visible=false;scene.add(sp);r13Glints.push(sp);}
 r13Glints.forEach((sp,i)=>{const o=list[i];if(!o){sp.visible=false;return;}const n=o.n,big=n.kind==='tree'||n.kind==='boulder',ph=lifeHash(n.key+':g')*6.28,p=.5+.5*Math.sin(r13GlintClock*2.6+ph);sp.visible=true;sp.position.set(n.x,areaHeight(n.x,n.z)+(big?1.5:.42)+.06*Math.sin(r13GlintClock*2+ph),n.z);const sz=(big?1.1:.55)*(.7+.5*p);sp.scale.set(sz,sz,1);sp.material.opacity=.35+.55*p;});}
const r12Kinds={
 twig:{label:'마른 가지',action:'줍기',id:'A03',skill:'gather',cost:0,n:1,days:3,clip:'PickUp',duration:.72},
 pebble:{label:'돌멩이',action:'줍기',id:'A06',skill:'gather',cost:0,n:1,days:2,clip:'PickUp',duration:.72},
 herb:{label:'푸른 약초',action:'채집',id:'A01',skill:'gather',cost:2,n:2,days:1,clip:'PickUp',duration:1.05},
 flower:{label:'들꽃',action:'따기',id:'A59',skill:'gather',cost:1,n:2,days:1,clip:'PickUp',duration:.95},
 mushroom:{label:'숲버섯',action:'따기',id:'A60',skill:'gather',cost:1,n:2,days:1,clip:'PickUp',duration:.95},
 grass:{label:'섬유풀',action:'채취',id:'A04',skill:'gather',cost:1,n:2,days:1,clip:'Work_A',duration:1.05},
 shrub:{label:'열매 관목',action:'채집',id:'A12',skill:'gather',cost:2,n:2,days:1,clip:'PickUp',duration:1.1},
 rock:{label:'작은 암석',action:'파쇄',id:'A06',skill:'mine',cost:3,n:3,days:2,clip:'Pickaxe',asset:'tool-pick',duration:1.65,hits:2},
 boulder:{label:'채석 바위',action:'채석',id:'A57',skill:'mine',cost:6,n:3,days:2,clip:'Pickaxe',asset:'tool-pick',duration:2.6,hits:3},
 log:{label:'쓰러진 나무',action:'해체',id:'A58',skill:'wood',cost:4,n:3,days:3,clip:'Chop',asset:'tool-axe',duration:2.0,hits:2},
 tree:{label:'나무',action:'벌목',id:'A58',skill:'wood',cost:6,n:4,days:3,clip:'Chop',asset:'tool-axe',duration:3,hits:3},
 sap:{label:'수액',action:'채취',id:'A08',skill:'gather',cost:2,n:2,days:1,clip:'Work_A',duration:1.2},
 clay:{label:'점토 퇴적층',action:'파내기',id:'A05',skill:'gather',cost:2,n:2,days:2,clip:'Dig',asset:'r12-shovel',duration:1.5},
 sand:{label:'모래톱',action:'채취',id:'A18',skill:'gather',cost:2,n:2,days:2,clip:'Dig',asset:'r12-shovel',duration:1.5},
 water:{label:'샘물',action:'물 뜨기',id:'A02',skill:'gather',cost:1,n:3,days:1,clip:'Work_A',duration:1.2},
 scrapwood:{label:'버려진 목재',action:'회수',id:'A61',skill:'gather',cost:1,n:2,days:3,clip:'PickUp',duration:1.0},
 scrapmetal:{label:'금속 폐품',action:'회수',id:'A62',skill:'gather',cost:1,n:2,days:3,clip:'PickUp',duration:1.1},
 scrapcloth:{label:'천 폐품',action:'회수',id:'A63',skill:'gather',cost:0,n:2,days:3,clip:'PickUp',duration:.9},
 pottery:{label:'도기 파편',action:'회수',id:'A64',skill:'gather',cost:0,n:3,days:3,clip:'PickUp',duration:.9}
};
function r12KindFor(id,skill){return ({A01:'herb',A02:'water',A03:'twig',A04:'grass',A05:'clay',A06:skill==='mine'?'rock':'pebble',A07:'herb',A08:'sap',A12:'shrub',A18:'sand',A23:'mushroom',A25:'log',A26:'shrub',A28:'grass',A33:'flower',A34:'log',A42:'herb',A43:'log',A47:'herb',A50:'flower'})[id]??(skill==='mine'?'rock':skill==='wood'?'log':'herb');}
function r12Ready(n){return (life().nodes[n.key]??0)<=core.day&&(nodeAccess(n)||n.skill==='mine'||n.skill==='wood');}
function r12NodeVisualBase(n,on){if(n.mesh){n.mesh.visible=on;if(n.r12SavedScale)n.mesh.scale.copy(n.r12SavedScale);}if(n.r12Blocks)for(const b of n.r12Blocks){b.w=on?b.r12w:0;b.d=on?b.r12d:0;}if(n.stump)n.stump.visible=!on;if(n.sharedTree){const tree=n.sharedTree;if(!tree.mesh.visible)n.mesh.visible=false;}}
function r12NodeVisual(n,on){r12NodeVisualBase(n,on);r13VeinVisual(n,on);}
function r12Register(f,kind,x,z,mesh,opts={}){const spec=r12Kinds[kind];const id=opts.id??spec.id;const n={...spec,...opts,id,kind,r12:true,x,z,mesh,key:opts.key??`r12:${f.id}:${kind}:${x.toFixed(2)}:${z.toFixed(2)}`,t:ITEM_DATA[id].t};n.label=opts.label??(id!==spec.id?ITEM_DATA[id].name:spec.label);n.r12SavedScale=mesh?.scale.clone();if(opts.blocks){n.r12Blocks=opts.blocks;for(const b of opts.blocks){b.r12w=b.w;b.r12d=b.d;}}f.lifeNodes.push(n);return n;}
function r12Approach(f,x,z,r=1.25){return [...f.navigation.values()].filter(p=>Math.hypot(p.x-x,p.z-z)<r+1.1&&!blocked(p.x,p.z,.28,f)).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];}
function r12GroundPatch(f,x,z,type,span=1.2){const g=new T.Group(),pts=[];for(let i=0;i<18;i++){const a=i/18*Math.PI*2,r=span*(.75+.14*Math.sin(i*2.7));pts.push(new T.Vector2(Math.cos(a)*r,Math.sin(a)*r*.58));}const shape=new T.Shape(pts),geo=new T.ShapeGeometry(shape,2);geo.rotateX(-Math.PI/2);const mat=new T.MeshStandardMaterial({color:type==='clay'?'#b58664':'#d0c199',roughness:1,side:T.DoubleSide});const base=new T.Mesh(geo,mat);g.add(base);for(let i=0;i<5;i++){const ridge=new T.Mesh(geo.clone(),new T.MeshStandardMaterial({color:type==='clay'?'#956c52':'#b8ab83',roughness:1,side:T.DoubleSide}));ridge.scale.set(.35+i*.08,1,.12);ridge.position.set((i-2)*span*.16,.012+i*.002,(i-2)*span*.15);g.add(ridge);}g.position.set(x,f.height(x,z)+.028,z);f.group.add(g);return g;}
async function r12FlowerModel(f,x,z,id='A59'){return fieldBloom(f,x,z,id)}
let r12MushroomSource=null;
function r12MushroomAsset(){if(r12MushroomSource)return r12MushroomSource;const cluster=new T.Group();function surface(profile,segments,bend,colors){const p=[],c=[],idx=[];for(let j=0;j<profile.length;j++){const [radius,y]=profile[j];for(let i=0;i<=segments;i++){const a=i/segments*Math.PI*2,r=radius*(1+.035*Math.sin(i*2.7+j)),col=new T.Color(colors[Math.min(colors.length-1,Math.floor(j/profile.length*colors.length))]);p.push(Math.cos(a)*r+bend*y*y,y,Math.sin(a)*r);c.push(col.r,col.g,col.b);if(j&&i){const b=j*(segments+1)+i;idx.push(b,b-1,b-segments-2,b,b-segments-2,b-segments-1);}}}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.setIndex(idx);geo.computeVertexNormals();return new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide}));}for(const [ox,oz,size,bend] of [[0,0,1,.3],[.29,.12,.65,-.25],[-.19,.22,.48,.2]]){const m=new T.Group();m.add(surface([[.055,0],[.065,.08],[.046,.23],[.06,.36]],10,bend,['#c2aa7c','#ead8a9']));m.add(surface([[0,.54],[.12,.53],[.25,.47],[.33,.36],[.32,.31],[.24,.29],[.06,.32]],18,bend,['#a66d44','#bd8a59','#d5b27d','#e4ce9a']));m.position.set(ox,0,oz);m.scale.setScalar(size);m.rotation.y=ox*8;cluster.add(m);}cluster.name='숲버섯 군락 · R12 제작';r12MushroomSource=cluster;return cluster;}
async function r12MushroomModel(f,x,z){const g=r12MushroomAsset().clone(true);g.position.set(x,f.height(x,z),z);g.rotation.y=lifeHash(x+':'+z)*6.28;f.group.add(g);return g;}
async function r12Prop(f,asset,x,z,span){const src=await lifeSource(f,asset);return lifeProp(f,src,x,z,span);}
function r12ClusterPoints(f){const pts=[...f.navigation.values()].filter(p=>!blocked(p.x,p.z,.45,f)&&!(trailLinks[f.id]??[]).some(l=>Math.hypot(p.x-l.x,p.z-l.z)<2.5)&&!(f.id==='farm'&&farmCenters.some(c=>Math.hypot(p.x-c.x,p.z-c.z)<3)));return pts.sort((a,b)=>lifeHash(f.id+':'+a.x+':'+a.z)-lifeHash(f.id+':'+b.x+':'+b.z));}
async function r12Prepare(f){if(f.r12Ready)return f;r12State();const old=f.lifeNodes??[];f.lifeNodes=[];const points=r12ClusterPoints(f),taken=[];const accept=(p,gap=1.0)=>!taken.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<gap);const next=(predicate=()=>true,gap=1.0)=>{const p=points.find(p=>accept(p,gap)&&predicate(p));if(p)taken.push(p);return p;};
 // Retain old supply keys and quantities for imported saves, replacing the presentation.
 for(const n of old){n.mesh.visible=false;const kind=r12KindFor(n.id,n.skill);let p={x:n.x,z:n.z},mesh;const wet=f.plan.waterType;
  if(wet&&['clay','sand','water','grass'].includes(kind)){const bank=next(p=>{const w=wetDistance(f.plan,p.x,p.z);return w>1.12&&w<1.7;});if(bank)p=bank;}
  if(kind==='clay'||kind==='sand')mesh=r12GroundPatch(f,p.x,p.z,kind);else if(kind==='flower')mesh=await r12FlowerModel(f,p.x,p.z,n.id);else if(kind==='mushroom')mesh=await r12MushroomModel(f,p.x,p.z);else{mesh=n.mesh;mesh.visible=true;if(kind==='twig'){n.mesh.visible=false;mesh=await r12Prop(f,'r12-log',p.x,p.z,.48);}else if(kind==='log'){mesh.scale.multiplyScalar(2.4);}else if(kind==='water'){mesh.scale.multiplyScalar(1.35);}else if(kind==='rock'){mesh.scale.multiplyScalar(1.6);}else if(kind==='herb'||kind==='grass'||kind==='shrub'){mesh.scale.multiplyScalar(1.7);}}
  const entry=r12Register(f,kind,p.x,p.z,mesh,{id:n.id,key:n.key,n:n.n,days:n.days,seedKind:n.seedKind,skill:kind==='twig'?'gather':n.skill,legacy:true});taken.push(p);
 }
 // Use original trees, boulders and fallen logs as full-size resources.
 for(const o of f.r12Objects??[]){if(!r12Approach(f,o.x,o.z,1.8))continue;let kind=/^(treeA|treeB|treeC|birch|oldOak)$/.test(o.id)?'tree':o.id==='fallenLog'?'log':['rock','forestBoulder'].includes(o.id)?(o.opts.span>.8?'boulder':'rock'):null;if(!kind)continue;if(Math.abs(o.x)>(f.plan.w??100)/2-1||Math.abs(o.z)>(f.plan.d??100)/2-1)continue;const n=r12Register(f,kind,o.x,o.z,o.node,{blocks:o.blocks,n:kind==='tree'?4:r12Kinds[kind].n});if(kind==='tree'){const sap=r12Register(f,'sap',o.x,o.z,null,{key:n.key+':sap',sharedTree:n});sap.mesh=o.node;sap.sharedVisual=true;}taken.push(o);}
 const outdoor=!!f.plan.paths;
 if(outdoor){
  // Small resource discoveries sit along paths and in the actual clearings.
  const features=[['twig','r12-log',.42,16],['pebble','ore-stone',.25,16],['flower',null,.5,9],['mushroom',null,.5,8],['grass','forestGrass',.7,10],['scrapwood','r12-boards',.85,4],['scrapcloth','r12-cloth',.62,3],['pottery','r12-pottery',.7,3],['scrapmetal','r12-parts',.65,3]];
  for(const [kind,asset,span,count] of features){for(let i=0;i<count;i++){const p=next(p=>{if(f.plan.waterType&&wetDistance(f.plan,p.x,p.z)<1.18)return false;const d=nearestTrail(f.plan,p.x,p.z);if(['twig','pebble'].includes(kind))return d>.25&&d<3.0;if(['scrapwood','scrapmetal','scrapcloth','pottery'].includes(kind))return d<4.0;return d>1&&d<7;},kind==='flower'||kind==='mushroom'?1.3:.95);if(!p)break;const mesh=kind==='flower'?await r12FlowerModel(f,p.x,p.z):kind==='mushroom'?await r12MushroomModel(f,p.x,p.z):await r12Prop(f,asset,p.x,p.z,span);mesh.rotation.y=lifeHash(f.id+kind+i)*6.28;r12Register(f,kind,p.x,p.z,mesh);}}
 }
 if(/^g0/.test(f.id)){for(const [i,p] of points.filter((p,i)=>i%29===0).slice(0,14).entries()){const mesh=await r12Prop(f,'r12-stone',p.x,p.z,.9+(i%3)*.25);r12Register(f,i%3?'rock':'boulder',p.x,p.z,mesh);}}
 if(f.id==='b08'&&!f.lifeFish?.some(x=>x.id==='B08')){const centre=f.plan.anchor??[0,0],p=points.filter(p=>Math.abs(p.x-centre[0]*2)<5&&Math.abs(p.z-centre[1]*2)<5).sort((a,b)=>Math.hypot(a.x-centre[0]*2,a.z-centre[1]*2)-Math.hypot(b.x-centre[0]*2,b.z-centre[1]*2))[0];if(p){const water=r12GroundPatch(f,p.x+1.65,p.z,'sand',1.5);water.traverse(m=>{if(m.isMesh)m.material=new T.MeshStandardMaterial({color:'#3d827f',roughness:.18,metalness:.22,side:T.DoubleSide});});water.name='심층 지하 샘';f.lifeFish.push({id:'B08',gate:29,table:[['A14',.3],['A27',.35],['A48',.35]],x:p.x,z:p.z});}}
 // Existing mineral nodes are now visible ore-bearing chunks, not tiny floor tokens.
 for(const n of f.lifeNodes)if(n.legacy&&n.skill==='mine'&&/^A(16|17|24|32|38|41|46|49|52|53)$/.test(n.id)){n.kind='vein';n.label=ITEM_DATA[n.id].name+' 광맥';n.action='채광';n.clip='Pickaxe';n.asset='tool-pick';n.cost=5;n.hits=3;n.duration=2.2;n.mesh.scale.multiplyScalar(1.8);n.r12SavedScale=n.mesh.scale.clone();}
 r13Veins(f);
 if(groveIDs.includes(f.id)||f.id==='river'||f.id==='lake')plantUnderstory(f);
 f.r12Ready=true;f.r12NodeCount=f.lifeNodes.length;f.r12ByKind=Object.fromEntries([...new Set(f.lifeNodes.map(n=>n.kind))].map(k=>[k,f.lifeNodes.filter(n=>n.kind===k).length]));r12Refresh(f);return f;
}
const r12PrepareOriginal=lifePrepareField;
lifePrepareField=async function(f){await r12PrepareOriginal(f);await r12Prepare(f);await wildPrepare(f);return f;};
function r12Refresh(f=activeField){if(!f?.r12Ready)return;for(const n of f.lifeNodes){const on=r12Ready(n);if(n.sharedVisual)continue;r12NodeVisual(n,on);}for(const n of f.lifeNodes)if(n.sharedVisual)n.available=r12Ready(n)&&n.sharedTree.mesh.visible;}
const r12RefreshOriginal=lifeRefreshField;
lifeRefreshField=function(f=activeField){if(f?.r12Ready){r12Refresh(f);lifeUpdatePlots(f);r08RepairVisual(f).catch(console.error);}else r12RefreshOriginal(f);};
function r12CanGather(n){if(!r12Ready(n)||!nodeAccess(n)||n.sharedVisual&&!n.available)return false;if(n.skill==='mine'&&!life().tools.pickaxe&&!core.equipment.pickaxe)return false;if(n.skill==='wood'&&!life().tools.axe&&!core.equipment.axe)return false;return lifeCost(n.cost);}
function r12Gather(n){if(!r12CanGather(n))return false;const l=life(),s=r12State(),record=s.nodes[n.key]??{},epoch=record.generation??0,seed=n.key+':'+epoch;
 const skill=n.skill,tool=toolTier(skill==='mine'?'pickaxe':skill==='wood'?'axe':''),q=Math.max(0,Math.min(100,[35,45,55,65,75][ITEM_DATA[n.id].t-1]+Math.min(10,Math.max(0,tool-1)*5)+Math.floor(core.skills[skill].level/10)+Math.floor(lifeHash(seed+':q')*17)-8));
 const bonus=['mine','wood'].includes(skill)?Math.min(2,Math.max(0,tool-1)):0,quantity=n.n+bonus,meta={...workshopMeta(n.id,seed),...(n.seedKind?{seedKind:n.seedKind}:{})},bag=cloneBag(core.inventory),items=[{id:n.id,n:quantity,q,meta}];
 if(['tree','log'].includes(n.kind))items.push({id:'A03',n:1+Math.min(1,bonus),q,meta:workshopMeta('A03',seed)});
 if(n.kind==='boulder')items.push({id:'A06',n:2,q,meta:workshopMeta('A06',seed)});
 if(n.kind==='vein'&&lifeHash(seed+':byproduct')<.08+bonus*.05)items.push({id:'A06',n:1,q,meta:workshopMeta('A06',seed)});
 for(const x of items)if(!addStack(bag,x.id,x.n,x.q,bagCap(core),x.meta))return false;
 core.inventory=bag;core.fatigue+=n.cost;r13Settle(n,l,s,epoch);for(const x of items){l.history[x.id]=(l.history[x.id]??0)+x.n;s.discoveries[x.id]=true;}
 const light=n.cost===0;coreGain(light?1:4+2*ITEM_DATA[n.id].t,skill,light?1:6+3*ITEM_DATA[n.id].t);if(l.main===7&&n.id==='A16')l.quest.mined=true;
 r07Record('gather',{id:n.id,skill,tool:skill==='mine'?core.equipment.pickaxe?.id??'basic':skill==='wood'?core.equipment.axe?.id??'basic':'hand'});
 r12Refresh(activeField);if(n.r12Blocks?.length)activeField.navigation=makeNavigation(activeField);
 r12Flyup(n,items.map(x=>ITEM_DATA[x.id].name+' +'+x.n).join(' · '));return true;
}
const r12LifeGather=lifeGather;lifeGather=function(n){return n.r12?r12Gather(n):r12LifeGather(n);};
function r12AvailableNodes(){return (activeField?.lifeNodes??[]).filter(n=>n.r12&&r12Ready(n)&&(!n.sharedVisual||n.available));}
const r12Nearby=lifeNearby;
lifeNearby=function(){let base=r12Nearby();if(base?.type==='node'&&base.node.r12)base=null;if(activeRoom?.id==='workshop'&&life().main===1){const d=Math.hypot(player.x+4.10,player.z+.47);if(wsAtBench())base={type:'craft',label:'제작',d};}const near=r12AvailableNodes().map(n=>({type:'node',node:n,label:n.label+' · '+n.action,d:Math.hypot(player.x-n.x,player.z-n.z)})).filter(o=>o.d<=(o.node.kind==='tree'?3.1:2.5)).sort((a,b)=>a.d-b.d);if(!near.length)return base;const pick=near[0];if(base&&base.d<pick.d-.25)return base;return pick;};
const r12Interact=lifeInteract;
lifeInteract=function(o){if(o?.type!=='node'||!o.node.r12)return r12Interact(o);const n=o.node;if(coreModal||coreBusy||transitionTimer||lifeAnimation||!r12Ready(n))return;if(!r12CanGather(n)){coreToast(r13Why(n));return;}lifeStartMotion(n.clip,n.asset??null,r13Prep(n),n,()=>{if(!r12Gather(n))coreToast('가방에 빈칸이 필요합니다.');});};
// Work clips are loaded with PickUp from the original rig, and loop for multi-hit jobs.
const r12LoadMotions=lifeLoadMotions;lifeLoadMotions=async function(){const c=await r12LoadMotions();if(!c.PickUp){const g=await load('general');for(const a of g.animations)c[a.name]=a;}return c;};
const r12StartMotion=lifeStartMotion;
lifeStartMotion=async function(clip,asset,duration,target,commit){
 const node=target?.r12||target?.mesh&&['wood','mine','gather'].includes(target.skill);
 const name=node?({Pickaxe:'Pickaxing',Chop:'Chopping',Dig:'Digging',Work_A:target.r12?'Working_A':'PickUp'}[clip]??clip):clip;
 const ok=await r12StartMotion(name,asset,duration,target,commit);
 if(ok&&node&&workCurves[name]&&lifeAnimation){
  lifeAnimation.duration=duration||lifeAnimation.duration;
  lifeAnimation.choreo={name,node:target,base:target.mesh?.rotation.clone(),count:target.hits||1,done:0,pulse:0};
 }
 return ok;
};
const r12Animate=lifeAnimate;
lifeAnimate=function(dt){if(lifeAnimation?.choreo)workPose(lifeAnimation,dt);r12Animate(dt);};
function r12RayPick(ray){const candidates=r12AvailableNodes();let best=null,depth=Infinity;for(const n of candidates){const p=new T.Vector3(n.x,areaHeight(n.x,n.z)+.3,n.z),near=new T.Vector3();ray.ray.closestPointToPoint(p,near);const radius=n.kind==='tree'?.9:n.kind==='boulder'?.9:.7;if(near.distanceTo(p)>radius)continue;const d=near.distanceTo(ray.ray.origin);if(d<depth){best=n;depth=d;}}if(!best)return false;const o={type:'node',node:best,x:best.x,z:best.z};if(Math.hypot(best.x-player.x,best.z-player.z)<2.5){lifeInteract(o);return true;}const options=[...activeField.navigation.values()].filter(p=>Math.hypot(p.x-best.x,p.z-best.z)<2.2&&!blocked(p.x,p.z,.28,activeField)).sort((a,b)=>Math.hypot(a.x-player.x,a.z-player.z)-Math.hypot(b.x-player.x,b.z-player.z));for(const p of options){const steps=route(player,p,activeField);if(steps.length){player.steps=steps;lifePending=o;pendingDoor=null;return true;}}return true;}
const r12Ray=lifeRayClick;lifeRayClick=function(ray){if(activeField?.r12Ready&&r12RayPick(ray))return true;return r12Ray(ray);};
function r12Flyup(n,text){const p=new T.Vector3(n.x,areaHeight(n.x,n.z)+1,n.z).project(camera),el=document.createElement('div');el.className='r12-flyup';el.textContent=text;el.style.left=(p.x*.5+.5)*innerWidth+'px';el.style.top=(-p.y*.5+.5)*innerHeight+'px';document.body.append(el);setTimeout(()=>el.remove(),1800);}
const r12TargetLabel=document.createElement('div');r12TargetLabel.className='r12-gather-target';r12TargetLabel.hidden=true;document.body.append(r12TargetLabel);
const r12Cargo=document.createElement('div');r12Cargo.id='r12-cargo';document.body.append(r12Cargo);
const r12Alternate=document.createElement('button');r12Alternate.id='r12-alternate';r12Alternate.hidden=true;document.body.append(r12Alternate);r12Alternate.onclick=()=>{const near=lifeNearby(),n=near?.node;if(!n)return;const sap=activeField.lifeNodes.find(x=>x.sharedTree===n&&x.available);if(sap)lifeInteract({type:'node',node:sap});};
const r12Tick=lifeTick;let r12HudTime=0;
lifeTick=function(dt){r12Tick(dt);r13GlintUpdate(dt);r12HudTime+=dt;if(r12HudTime<.1)return;r12HudTime=0;r12State();r12Cargo.hidden=!ready||coreModal;r12Cargo.textContent='가방  '+core.inventory.length+' / '+bagCap(core);if(!lifeTask.dataset.hudManaged&&activeField&&!life().started&&life().main===1)lifeTask.hidden=true;};
function r12RecyclePlan(row,batch=1){if(!Number.isInteger(batch)||batch<1||batch>20)throw Error('수량을 확인해 주세요.');if(row.gate&&!lifeGate(row.gate))throw Error('금속 가공을 배운 뒤 사용할 수 있습니다.');const bag=cloneBag(core.inventory),storage=cloneBag(core.storage),pool=[...bag.map(x=>({...x,origin:'bag'})),...(life().workshop>=2?storage.map(x=>({...x,origin:'storage'})):[])];const used=workshopTake(pool,row.from,row.n*batch,false,false,workshopReservation(core,row.from));if(!used)throw Error(ITEM_DATA[row.from].name+' 부족');const q=Math.round(used.reduce((n,x)=>n+x.q*x.n,0)/(row.n*batch)),out=row.out*batch,meta={...workshopMeta(row.to,'recycle:'+core.day+':'+life().serial),strength:1};const b=pool.filter(x=>x.origin==='bag'&&x.n>0).map(({origin,...x})=>x),st=pool.filter(x=>x.origin==='storage'&&x.n>0).map(({origin,...x})=>x);if(!addStack(b,row.to,out,q,bagCap(core),meta))throw Error('가방에 빈칸이 필요합니다.');if(!lifeCost(2*batch)||core.minute+row.minutes*batch>=1560)throw Error('오늘 작업 시간이 부족합니다.');return {bag:b,storage:st,q,out,cost:2*batch,minutes:row.minutes*batch};}
function r12RecyclePanel(){if(activeRoom?.id!=='workshop'||!wsAtBench()||!lifeOpen('r12recycle','자원 회수'))return;lifeHTML(`<nav class="life-tabs">${lifeBtn('제조법','wsCraft')}${lifeBtn('자원 회수','r12recycle',false,'class="selected"')}${lifeBtn('시설','wsFacility')}</nav><div class="r12-recycle">${r12Recycle.filter(r=>!r.gate||lifeGate(r.gate)).map(r=>{let plan=null,err='';try{plan=r12RecyclePlan(r);}catch(e){err=e.message;}return `<article><h2>${htmlSafe(r.label)}</h2><p>${htmlSafe(ITEM_DATA[r.from].name)} ×${r.n}<br>→ ${htmlSafe(ITEM_DATA[r.to].name)} ×${r.out}</p><p class="r12-resource-note">${plan?'Q'+plan.q+' · '+r.minutes+'분 · 피로 2':htmlSafe(err)}</p>${lifeBtn('회수하기','r12recover:'+r.id,!plan)}</article>`;}).join('')}</div>`);}
const r12Craft=wsRenderCraft;wsRenderCraft=function(){r12State();r12Craft();if(lifeView==='craft')lifeContent.querySelector('.life-tabs')?.insertAdjacentHTML('beforeend',lifeBtn('자원 회수','r12recycle'));};renderCraft=wsRenderCraft;
const r12Bag=renderBag;
renderBag=function(mode='bag'){r12Bag(mode);const bag=mode==='storage'?core.storage:core.inventory,x=bag[lifeSelected];if(!x)return;const uses=Object.values(ITEM_DATA).filter(i=>i.inp?.[x.id]&&recipeAllowed(i)).slice(0,8),aside=lifeContent.querySelector('aside');if(aside&&uses.length)aside.insertAdjacentHTML('beforeend','<h3>만들 수 있는 것</h3><div class="r12-uses">'+uses.map(i=>lifeBtn(i.name,'r12recipe:'+i.id)).join('')+'</div>');if(aside&&['P131','P132'].includes(x.id))aside.insertAdjacentHTML('beforeend',lifeBtn('공방에 설치','r12install',activeRoom?.id!=='workshop'));};
const r12BagBatch=renderBag;renderBag=function(mode='bag'){r12BagBatch(mode);if(activeRoom?.id==='workshop'&&mode==='bag')lifeContent.querySelector('.life-tabs')?.insertAdjacentHTML('beforeend',lifeBtn('재료 모두 보관','r12store'));};
const r12Action=lifeAction;
lifeAction=function(a,k){if(a==='r12recycle'){r12RecyclePanel();return;}if(a==='r12recover'){const row=r12Recycle.find(x=>x.id===k);if(!row)return;let p;try{p=r12RecyclePlan(row);}catch(e){coreToast(e.message);return;}lifeClose();lifeStartMotion('Work_A',null,1.3,{x:-4.10,z:-.47},()=>{try{p=r12RecyclePlan(row);core.inventory=p.bag;core.storage=p.storage;core.fatigue+=p.cost;coreAdvance(p.minutes);life().serial++;r12State().recycled[k]=(r12State().recycled[k]??0)+row.n;coreGain(6,'craft',8);r07Record('recycle',{id:row.to,n:p.out});coreToast(ITEM_DATA[row.to].name+' +'+p.out);r12RecyclePanel();}catch(e){coreToast(e.message);}});return;}if(a==='r12recipe'){if(activeRoom?.id!=='workshop'){coreToast('공방 작업대에서 제작할 수 있습니다.');return;}lifeTarget=k;lifeClose();renderCraft();return;}if(a==='r12install'){lifeUse(lifeSelected);renderBag();return;}return r12Action(a,k);};
const r12NPC= npcAfter;npcAfter=function(n){r12NPC(n);if(n===3&&!life().tools.pickaxe&&!core.equipment.pickaxe&&!lifeWindow.hidden)lifeContent.insertAdjacentHTML('beforeend',lifeBtn('기본 곡괭이 · 40 G','r12basicpick',core.gold<40));};
const r12ToolsAction=lifeAction;lifeAction=function(a,k){if(a==='r12basicpick'){if(lifeNPC!==3||core.gold<40||life().tools.pickaxe||core.equipment.pickaxe)return;core.gold-=40;life().tools.pickaxe=true;coreToast('기본 곡괭이를 구입했습니다.');npcAfter(3);coreAutoSave();return;}return r12ToolsAction(a,k);};
const r12StoreAction=lifeAction;lifeAction=function(a,k){if(a==='r12store'){if(activeRoom?.id!=='workshop')return;const storage=cloneBag(core.storage),remaining=[];let moved=0;for(const x of core.inventory){if(!x.id.startsWith('A')||x.protected||workshopReservation(core,x.id)>0){remaining.push(x);continue;}const {id,n,q,...meta}=x;if(addStack(storage,id,n,q,chestCap(core),meta))moved+=n;else remaining.push(x);}core.storage=storage;core.inventory=remaining;coreToast(moved?'재료 '+moved+'개 보관':'보관할 재료 또는 빈칸이 없습니다.');renderBag();coreAutoSave();return;}return r12StoreAction(a,k);};
// Replace every generated UI artwork reference with a small consistent SVG vocabulary.
const r12Glyphs={bag:'M5 7h14v14H5z M9 7V4h6v3',leaf:'M5 19C2 9 10 3 21 3c0 11-6 18-16 16z M5 19L16 8',wood:'M5 5l14 14 M7 3l14 14 M3 7l14 14 M12 9l4-5',stone:'M3 16l3-9 9-4 6 9-4 8H7z M6 7l5 7 10-2 M11 14l-4 6',flower:'M12 10C3 0 2 15 10 12c-9 8 5 14 3 2 9 7 13-7 1-3 5-10-8-11-2-1z M12 14v9',fish:'M4 12c5-8 10-8 15 0-5 8-10 8-15 0z M19 12l4-5v10z',gear:'M9 4h6l1 3 3 1 1 6-3 2-1 4h-6l-1-3-4-1-1-6 3-2z M10 10h4v4h-4z',seed:'M6 18C1 9 9 4 17 4c0 8-3 15-11 14z M7 18l7-10',ore:'M3 16l5-11h8l5 11-9 6z M8 5l4 17 4-17',sword:'M5 21l4-4 M6 14l4 4 M9 15L20 3l1 5-12 11',shield:'M4 4l8-2 8 2v9c0 5-8 9-8 9s-8-4-8-9z',alchemy:'M9 3h6 M10 3v7L4 20h16l-6-10V3 M7 16h10'};
function r12Icon(i){const key=uiItemIcon(i),path=r12Glyphs[key]??r12Glyphs[/potion|crystal/.test(key)?'alchemy':key==='berry'||key==='mushroom'?'leaf':'bag'];return `<i class="r12-icon"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg></i>`;}
const r12ItemRows=itemRows;itemRows=function(bag,mode){return r12ItemRows(bag,mode).replace(/<i class="ui-item-icon"[^>]*><\/i>/g,'').replace(/(<button[^>]*data-act="select:(\d+)"[^>]*>)/g,(m,a,k)=>a+r12Icon(ITEM_DATA[bag[+k]?.id]));};
uiMapAsset=()=>'';uiMarker=()=>{};
const r12HTML=lifeHTML;lifeHTML=function(s){r12HTML(s);};
cgFace=function(name,speaker,text){
 const id=cgChoice(name,name===speaker?text:''),el=id?document.getElementById(id):null;
 const src=el?.dataset.file||(el?.textContent?'data:image/png;base64,'+el.textContent.trim():'');
 return '<figure class="cg-face'+(name===speaker?'':' cg-listening')+'">'+(src?'<img src="'+src+'" alt="'+htmlSafe(name)+'" decoding="async">':'')+'</figure>';
};
// Save into a separate database; importing R11 files leaves the source save intact.
coreOpenDB=function(){if(coreDB)return coreDB;coreDB=new Promise((resolve,reject)=>{const r=indexedDB.open((vaultMode?'VaultPractice':'KiraVillage76836')+'_R12',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('saves'))r.result.createObjectStore('saves');};r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('저장소 사용 중'));});return coreDB;};
const r12Snapshot=coreSnapshot;coreSnapshot=function(){const p=r12Snapshot();p.contentVersion='R12_FIELD_1';return p;};
const r12Validate=validateLife;validateLife=function(s){r12Validate(s);const r=s.life?.flags?.fieldLife;if(!r)return;if(r.version!==1||!r.nodes||typeof r.nodes!=='object'||!Number.isInteger(r.boxes)||r.boxes<0||r.boxes>3||!Number.isInteger(r.benches)||r.benches<0||r.benches>2)throw Error('필드 생활 저장 오류');for(const n of Object.values(r.nodes))if(!Number.isInteger(n.generation)||n.generation<1||!Number.isInteger(n.lastDay)||!Number.isInteger(n.readyDay)||n.readyDay<n.lastDay)throw Error('채집 재생 기록 오류');};
// Minimal read-only diagnostics are only exposed in the separate test build.



/* ==== R13 3단계 B: 검 인챈트 마법·검 교체·Depth·무리·정예·펫·선물 ==== */
const R13MERC=false; // 용병 전체 스위치 (플레이 후 결정: true 로 바꾸면 계약 가능)
const R13EL={EN01:'fire',EN02:'wind',EN05:'ice',EN06:'earth'};
enchantData.EN05={name:'서리의 날',slot:'weapon',mat:'A36'};
enchantData.EN06={name:'돌의 날',slot:'weapon',mat:'P63'};
Object.assign(battleMagic.find(d=>d.id==='MG01'),{el:'fire',lv:1,kind:'shot'});
Object.assign(battleMagic.find(d=>d.id==='MG02'),{el:'ice',lv:1,kind:'shot',frost:true});
Object.assign(battleMagic.find(d=>d.id==='MG03'),{el:'wind',lv:1,kind:'cone'});
Object.assign(battleMagic.find(d=>d.id==='MG04'),{el:'earth',lv:1,kind:'shield'});
battleMagic.push(
 {id:'MG05',name:'불꽃 폭발',el:'fire',lv:2,kind:'nova',mp:20,sec:.7,cd:6,range:0,rad:2.6,mul:1.25,color:'#ff7a33',clip:'Ranged_Magic_Spellcasting'},
 {id:'MG06',name:'화염 칼날',el:'fire',lv:3,kind:'cone',mp:26,sec:.7,cd:8,range:4,mul:1.7,color:'#ff5c2a',clip:'Ranged_Magic_Spellcasting'},
 {id:'MG07',name:'서리 파동',el:'ice',lv:2,kind:'nova',frost:true,mp:20,sec:.7,cd:7,range:0,rad:3,mul:.9,color:'#bfe9ff',clip:'Ranged_Magic_Spellcasting'},
 {id:'MG08',name:'얼음 가시',el:'ice',lv:3,kind:'shot',frost:true,mp:24,sec:.7,cd:7,range:6.5,mul:1.9,color:'#7fd0ff',clip:'Ranged_Magic_Shoot'},
 {id:'MG09',name:'돌풍',el:'wind',lv:2,kind:'nova',mp:18,sec:.6,cd:5,range:0,rad:3.2,mul:.85,color:'#c9f5e6',clip:'Ranged_Magic_Spellcasting'},
 {id:'MG10',name:'질풍 베기',el:'wind',lv:3,kind:'cone',mp:24,sec:.65,cd:7,range:4.6,mul:1.6,color:'#a0ffe0',clip:'Ranged_Magic_Spellcasting'},
 {id:'MG11',name:'지진',el:'earth',lv:2,kind:'nova',stagger:true,mp:22,sec:.8,cd:8,range:0,rad:2.8,mul:1.2,color:'#d9b56f',clip:'Ranged_Magic_Raise'},
 {id:'MG12',name:'바위 투척',el:'earth',lv:3,kind:'shot',mp:24,sec:.75,cd:7,range:6,mul:1.9,color:'#c7a468',clip:'Ranged_Magic_Shoot'});
battleMagic.push({id:'MG13',name:'연쇄 번개',el:'bolt',lv:1,kind:'chain',range:7,mp:14,sec:.64,cd:3.2,mul:1.34,color:'#c9bbff',clip:'Ranged_Magic_Spellcasting'});
battleSpellAllowed=function(d){if(arcPreview())return ['MG01','MG02','MG13'].includes(d.id);if(d.id==='MG13')return core.equipment.weapon?.enchant==='EN02';const w=core.equipment.weapon;if(!w||!d.el||R13EL[w.enchant]!==d.el)return false;if(battleEnLevel(w)<spellEnchantNeed(d))return false;return d.lv===1||(core.skills.magic?.level??0)>=(d.lv===2?15:35);};
battleRelease=function(a){const d=battleMagic.find(x=>x.id===a.id),f=ruinActive();if(!d||!f||(!arcPreview()&&core.mp<d.mp))return;const e=a.aim;if(!arcPreview()&&d.kind==='shot'&&(!e?.hp||distanceFromHero(e)>d.range||!direct(player,e,.08,f)))return;
 if(!arcPreview())core.mp-=d.mp;battleCooldown[d.id]=battleClock+d.cd;const mul=d.mul*(d.kind!=='shield'&&battleDevice('P118')?1.2:1),el=d.el==='fire'||d.el==='ice'?d.el:'';battleFlash(player.x,player.z,.9,d.color,.18,.38);
 if(d.kind==='chain'){
  if(battleTargets(d).length)arcChain(d,mul);
  else if(arcPreview()){const t={x:player.x+3*Math.sin(player.heading),z:player.z+3*Math.cos(player.heading)};arcBolt(arcTip.getWorldPosition(new T.Vector3()),t,0);arcBolt(xyz(t,5),t,.03);arcBurst(t,'bolt');}
  return;
 }
 if(d.kind==='nova'||d.kind==='cone'){
  const r=d.rad||d.range,cone=d.kind==='cone';
  arcWave(d.el,r,cone);
  if(cone||d.el==='wind')arcSweep(player,d.el,r,cone?Math.acos(.6):Math.PI,1,true);
  if(!cone&&['fire','ice','earth'].includes(d.el))arcEruption(player,d.el,r);
 }
 if(d.kind==='shield'){arcWave('earth',1.25);battleShield=6;battleFlash(player.x,player.z,.85,d.color,.25,.65);return;}
 if(d.kind==='cone'){for(const x of battleTargets(d).filter(t=>Math.cos(Math.atan2(t.x-player.x,t.z-player.z)-player.heading)>=.6).slice(0,10)){markSpell(x,d.el);battleDamage(x,battleFormula(x,mul,'magic',el),'magic');battleFlash(x.x,x.z,.8,d.color,.22,.65);}return;}
 if(d.kind==='nova'){battleFlash(player.x,player.z,.3,d.color,.35,d.rad*.9);for(const x of battleTargets({range:d.rad}).slice(0,14)){markSpell(x,d.el);battleDamage(x,battleFormula(x,mul,'magic',el),'magic');if((d.frost||d.stagger)&&BATTLE_DATA[x.cid]?.rank==='normal'&&x.hp&&(x.frostUntil??0)<=battleClock){x.mode='stagger';x.clock=1;x.frostUntil=battleClock+5;}battleFlash(x.x,x.z,.8,d.color,.22,.5);}return;}
 const aim=e?.hp>0?e:{x:player.x+5*Math.sin(player.heading),z:player.z+5*Math.cos(player.heading)};
 battleLaunch(aim,d.color,mul,d.el,!!d.frost,true);};
// Studying a page permanently reduces its weapon requirement. Normal unlocks still work.
const spellBooks=[
 {title:'잿불의 서',boss:'C22',ids:['MG05','MG06'],items:['A58','A60']},
 {title:'서리의 서',boss:'C21',ids:['MG07','MG08'],items:['A57','A59']},
 {title:'산들바람의 서',boss:'C20',ids:['MG09','MG10'],items:['A59','A58']},
 {title:'바위의 서',boss:'C19',ids:['MG11','MG12'],items:['A57','A60']}
];
function spellStudied(id){return life().flags.spellStudies?.[id]===true}
function spellEnchantNeed(d){return Math.max(1,d.lv-(spellDecoded(d.id)?1:0))}
function spellFound(book){
 const floor=Object.keys(battleFloors).find(k=>battleFloors[k].includes(book.boss));
 return !!life().flags.grimoires?.[book.boss]||!!battleState().cleared?.[floor]||book.ids.some(spellStudied);
}
function spellDiscovery(cid){
 const book=spellBooks.find(b=>b.boss===cid);
 if(!book||life().flags.grimoires?.[cid])return;
 (life().flags.grimoires??={})[cid]=true;
 coreToast(book.title+' 발견');
}
let trialBoss=null;
const spellTrials=[
 {level:15,title:'불꽃과 강철',goal:'마법 적중 후 2.4초 안에 검술 또는 기본 3타로 연계',reward:'마법서 첫 장 해독'},
 {level:35,title:'왕관을 가르는 검',goal:'보스에게 마법과 검을 연계하고 그 전투에서 승리',reward:'마법서 둘째 장 해독'}
];
function activeSpellTrial(){
 const q=spellTrials[life().flags.spellTrial??0];
 return q&&core.skills.magic.level>=q.level?q:null;
}
function spellQuestRow(){
 const q=activeSpellTrial();
 return q?'<div class="k-row">'+kimg('k_magic')+'<div><b>'+q.title+' · 마법 '+q.level+'</b><small>'+q.goal+'</small><small>'+q.reward+'</small></div></div>':'';
}
function spellDecoded(id){
 const b=spellBooks.find(x=>x.ids.includes(id));
 return spellStudied(id)||!!b&&(life().flags.spellTrial??0)>b.ids.indexOf(id)&&spellFound(b);
}
function finishSpellTrial(q){
 life().flags.spellTrial=spellTrials.indexOf(q)+1;
 r13SyncSpells();coreToast(q.title+' 완료 · '+q.reward);
}
function spellTrialCut(e){
 const q=activeSpellTrial();
 if(!q||arcPreview())return;
 if(q===spellTrials[0])finishSpellTrial(q);
 else if(BATTLE_DATA[e.cid]?.rank==='boss')trialBoss=e;
}
function spellTrialVictory(e){
 if(e!==trialBoss)return;
 trialBoss=null;
 if(!arcPreview()&&activeSpellTrial()===spellTrials[1])finishSpellTrial(spellTrials[1]);
}
function r13SyncSpells(){
 const b=battleState();
 if(b.swordSkill!=='cleave')b.swordSkill='spin';
 const allowed=battleMagic.filter(battleSpellAllowed);
 const pick=allowed.find(x=>x.id===b.preferredSpell)||allowed.find(x=>x.id===b.spells[0])||allowed[0];
 if(b.spells.length!==(pick?1:0)||b.spells[0]!==pick?.id)b.spells=pick?[pick.id]:[];
}

// 검 교체: 가방의 다른 검과 즉시 맞바꿈 (두 자루로 두 속성)
let r13SwapAt=0;
const r13SwapKey=document.createElement('button');r13SwapKey.className='magic-key';r13SwapKey.textContent='검 교체';r13SwapKey.hidden=true;actionBar.append(r13SwapKey);
const r13OtherSword=()=>core.inventory.findIndex(x=>ITEM_DATA[x.id]?.cat==='무기'&&!x.protected);
r13SwapKey.onclick=()=>{if(!ruinActive()||coreModal||coreBusy||ruinCombat.move||r13SwapAt>battleClock)return;const k=r13OtherSword();if(k<0)return;const cur=core.equipment.weapon,nx=core.inventory[k];if(cur)core.inventory[k]={...cur,n:1};else core.inventory.splice(k,1);core.equipment.weapon={...nx,n:1};r13SwapAt=battleClock+1;battleFlash(player.x,player.z,.9,'#ffffff',.18,.5);coreRender(true);};
// 정예 접두·추가 드랍·층 클리어·선물
const r13BA=battleActor;battleActor=async function(cid,p,f,key){const e=await r13BA(cid,p,f,key),d=BATTLE_DATA[cid];if(d.rank==='normal'){const h=lifeHash(f.id+':'+key+':af');if(h<.16){const i=Math.floor(h/.16*4),name=['거대한','날랜','단단한','탐욕의'][i];e.affix=name;if(i===0){e.type.hp=Math.round(e.type.hp*1.9);e.hp=e.type.hp;e.type.atk=Math.round((e.type.atk??d.atk)*1.2);e.group.scale.multiplyScalar(1.28);}else if(i===1){e.speed*=1.4;e.type.speed=e.speed;}else if(i===2){e.type.def=Math.round(e.type.def*1.6);e.type.hp=Math.round(e.type.hp*1.3);e.hp=e.type.hp;}else e.greedy=true;e.warning.material.color.set('#c76bff');e.group.name=name+' '+d.name;}}return e;};
const R13GIFT=['A59','A60','A33','A47','A50','A44','A45','A46'];
function r13GiftItem(seed){const id=R13GIFT[Math.floor(lifeHash(seed+':gp')*R13GIFT.length)];return {id,n:1,q:60+Math.floor(lifeHash(seed+':gq')*41)};}
function r13ExtraDrops(e,cid,seed){const d=BATTLE_DATA[cid];let out=[];if(e.affix){out=out.concat(battleDropList(cid,seed+':x'));if(e.greedy)out=out.concat(battleDropList(cid,seed+':y'));}else if(d.rank==='normal'&&lifeHash(seed+':bonus')<.12)out=out.concat(battleDropList(cid,seed+':b').slice(0,1));if(lifeHash(seed+':gift')<.01)out.push(r13GiftItem(seed));return out;}
function r13Clear(f,e,d){const b=battleState();b.cleared??={};if(d.rank==='boss'||!f.enemies.some(x=>x.hp>0&&x!==e))b.cleared[f.id]=true;}
const r13SettleBase=r13Settle;r13Settle=function(n,l,s,epoch){r13SettleBase(n,l,s,epoch);const seed=n.key+':'+core.day+':'+epoch;if(lifeHash(seed+':gift')<.012){const g=r13GiftItem(seed);if(gainItem(g.id,g.n,g.q))coreToast('뜻밖의 '+ITEM_DATA[g.id].name+' +1');}};
// Depth: 앞 단계를 클리어해야 다음 단계 개방. 채집 지역은 도구·숙련 규칙이 막으므로 개방.
const R13CHAIN=['dungeon','b02','b03','b04','b05','b06','b07','b08','b09','b10','b11'];
const r13FieldPrev=lifeFieldAllowed;
lifeFieldAllowed=function(id){const l=life();if(['g01','g02','g03','shadePath','shadeHunt','shadeDepth','lake'].includes(id))return true;if(id==='b12')return !!battleState().cleared?.b10;const i=R13CHAIN.indexOf(id);if(i<0)return r13FieldPrev(id);if(i===0)return true;if(id==='b07'&&l.started&&(l.main===28||l.main===29))return true;return !!battleState().cleared?.[R13CHAIN[i-1]];};
// 타격감: 피해 숫자 + 짧은 정지
{const st=document.createElement('style');st.textContent='.r13-dmg{position:fixed;z-index:9;pointer-events:none;color:#fff;font:700 18px system-ui;text-shadow:0 2px 3px #000;animation:r13-up .8s ease-out forwards}.r13-dmg.big{font-size:26px;color:#ffd66b}@keyframes r13-up{from{transform:translate(-50%,0);opacity:1}to{transform:translate(-50%,-44px);opacity:0}}';document.head.append(st);}
function r13HitFx(e,dealt,before){const big=dealt>=(e.type?.hp??1)*.18,kill=e.hp<=0;r13Stop=Math.max(r13Stop,kill?.12:big?.09:.04);const pr=new T.Vector3(e.x,areaHeight(e.x,e.z)+1.4,e.z).project(camera);if(pr.z>1||document.querySelectorAll('.r13-dmg').length>14)return;const el=document.createElement('div');el.className='r13-dmg'+(big||kill?' big':'');el.textContent=Math.round(dealt);el.style.left=((pr.x*.5+.5)*innerWidth+(Math.random()*20-10))+'px';el.style.top=((-pr.y*.5+.5)*innerHeight)+'px';document.body.append(el);setTimeout(()=>el.remove(),800);}
const r13HR=hitRuinEnemy;hitRuinEnemy=function(e,amount){const before=e.hp;r13HR(e,amount);if(before>0)r13HitFx(e,Math.min(before,amount),before);};
// 뿌뿌: 곁의 적을 직접 때림
let r13PetAt=0,r13UiAt=0;
function r13PetFight(dt){const f=ruinActive();if(!f||!battlePet?.group.visible)return;r13PetAt-=dt;if(r13PetAt>0)return;const e=f.enemies.filter(x=>x.hp>0&&Math.hypot(x.x-battlePet.x,x.z-battlePet.z)<2.2).sort((a,b)=>Math.hypot(a.x-battlePet.x,a.z-battlePet.z)-Math.hypot(b.x-battlePet.x,b.z-battlePet.z))[0];if(!e)return;r13PetAt=1.3;battleDamage(e,Math.max(2,Math.round(coreStats().atk*.35*100/(100+e.type.def))),'sword');battleFlash(e.x,e.z,.6,'#ffb3d9',.18,.4);}

// MG13 is selected through the existing battleSpellKeys slot; no separate lightning button.

const r13BT=battleTick;battleTick=function(dt){r13BT(dt);if(coreModal||coreBusy||transitionTimer)return;r13PetFight(dt);r13UiAt+=dt;if(r13UiAt<.15)return;r13UiAt=0;r13SyncSpells();const f=ruinActive();r13SwapKey.hidden=!f;r13SwapKey.disabled=r13OtherSword()<0||r13SwapAt>battleClock;};
