let arcWand,arcTip;
async function equipArcWand(){
 if(arcWand)return;
 const obj=(await model('prop-wand')).clone(true);
 obj.scale.setScalar(1.57);arcWand=new T.Group();arcWand.add(obj);
 arcTip=new T.Object3D();arcTip.position.y=1.09;arcWand.add(arcTip);
 arcWand.visible=false;ruinSword.parent.add(arcWand);
}
const arcEvents=[],arcTemp=new T.Object3D(),arcColor=new T.Color();
let arcBatch;
const hues={fire:['#ff4214','#ff9924','#fff4aa'],ice:['#3796ff','#54ecff','#eeffff'],bolt:['#8454ff','#73aaff','#ffffff'],wind:['#20bf99','#8affce','#f4ffff'],earth:['#ed8745','#ffcc60','#fff6be'],blade:['#ff943b','#ffdd7a','#fffada']};
const xyz=(p,h=.75)=>new T.Vector3(p.x,areaHeight(p.x,p.z)+h,p.z);
function arcBit(p,color,w,h=w,d=w,q=null){
 const i=arcBatch.count;if(i>=720)return;
 arcTemp.position.copy(p);arcTemp.scale.set(w,h,d);arcTemp.quaternion.identity();if(q)arcTemp.quaternion.copy(q);
 arcTemp.updateMatrix();arcBatch.setMatrixAt(i,arcTemp.matrix);arcBatch.setColorAt(i,arcColor.set(color));arcBatch.count++;
}
const arcAxis=new T.Vector3(0,1,0);
function arcLine(p,q,c,w){
 const v=q.clone().sub(p),h=v.length();if(h<.001)return;
 arcBit(p.clone().lerp(q,.5),c,w,h*.74,w,new T.Quaternion().setFromUnitVectors(arcAxis,v.normalize()));
}
function arcFx(time,draw){
 if(arcEvents.length>=85)arcEvents.shift();
 arcEvents.push({age:0,time,draw});
}
function arcBurst(o,el,r=1){
 const p=xyz(o,.34),pal=hues[el]||hues.earth;
 const ice=el==='ice';
 arcFx(ice?.62:.43,t=>{
  const fade=1-t,spread=1-fade**3;
  for(let j=0;j<16;j++){
   const a=j*2.4,b=.36+.64*(j%7)/6,x=Math.sin(a)*r*b,z=Math.cos(a)*r*b;
   const v=p.clone().add(new T.Vector3(x*spread,(1.25*b+.2)*Math.sin(t*2.9)-.18*t,z*spread));
   if(ice&&j%2===0){
    const base=p.clone().add(new T.Vector3(x*.55,-.29,z*.55));
    const end=base.clone().add(new T.Vector3(x*.52,1.65*b,z*.52).multiplyScalar(Math.min(1,t*7,fade*3)));
    arcLine(base,end,pal[0],.18*fade+.04);arcLine(base.clone().lerp(end,.4),end,pal[2],.085*fade);
   }else arcBit(v,pal[j%3],.105*fade,(el==='fire'?.41:.19)*fade,.105*fade);
  }
  arcBit(p,pal[1],.54*fade**2,.66*fade**2,.54*fade**2);
 });
}
function arcWave(el,r,cone=false){
 const o=xyz(player,.19),pal=hues[el]||hues.earth,yaw=player.heading;
 arcFx(el==='blade'?.32:.48,t=>{
  const radius=r*(el==='blade'?.65+.35*t:.18+.82*(1-(1-t)**3));
  let last;
  for(let i=0;i<=44;i++){
   const a=yaw+(cone?(i/44-.5)*1.85:i/44*6.283+t*2.5),b=Math.sin(a*2+3*t);
   const p=o.clone().add(new T.Vector3(Math.sin(a)*radius,.19+.14*b+.19*t,Math.cos(a)*radius));
   if(last){
    arcLine(last,p,pal[0],(.12+.05*b)*(1-t));
    arcLine(last,p,pal[2],.053*(1-t));
   }
   if(i%2===0)arcBit(p.clone().add(new T.Vector3(0,t*(.6+b*.33),0)),pal[i%3],.055*(1-t),.16*(1-t),.055*(1-t));
   last=p;
  }
 });
}
function arcBolt(from,to,delay){
 const p=from.clone(),q=xyz(to,.84);
 arcFx(.32+delay,k=>{
  const t=(k*(.32+delay)-delay)/.32;if(t<0)return;
  let last=p;
  for(let j=1;j<=11;j++){
   const a=j*13.47+Math.floor(t*6)*7.9,v=p.clone().lerp(q,j/11);
   if(j!==11)v.add(new T.Vector3(.23*Math.cos(a),.22*Math.sin(a*3),.23*Math.sin(a)));
   arcLine(last,v,'#6945ff',.135*(1-t));arcLine(last,v,'#e4ffff',.062*(1-t));
   if(j%4===0)arcLine(v,v.clone().add(new T.Vector3(.47*Math.cos(a),.41,.44*Math.sin(a))),'#86abff',.045*(1-t));
   last=v;
  }
 });
}
function arcChain(d,mul){
 const pool=battleTargets(d),f=ruinActive();
 let origin=arcTip.getWorldPosition(new T.Vector3()),prev=player;
 for(let i=0;i<5;i++){
  const dist=e=>Math.hypot(e.x-prev.x,e.z-prev.z);
  const e=pool.filter(e=>e.hp>0&&(!i||dist(e)<=3.7)&&direct(prev,e,.06,f)).sort((a,b)=>dist(a)-dist(b))[0];
  if(!e)break;
  pool.splice(pool.indexOf(e),1);
  arcBolt(origin,e,i*.045);
  if(!i)arcBolt(xyz(e,5.3),e,0);
  else arcBolt(xyz(e,2.7),e,i*.045);
  arcSweep(e,'bolt',.94,Math.PI,1,false,true);
  arcBurst(e,'bolt',.63);origin=xyz(e,.85);prev=e;
  markSpell(e,'bolt');battleDamage(e,battleFormula(e,mul*.86**i,'magic'),'magic');
 }
}
// One reusable gradient strip batch for blades, wind and expanding shock fronts.
let sweepMesh,sweepCount=0;
const sweepSteps=40,sweepLimit=10,sweepProfile=[1,.35,.1,0];
function arcSweep(o,el,r,half,sign,wide,ground=false){
 const center=xyz(o,ground?.12:.76),yaw=player.heading,pal=hues[el];
 const tint=pal.map(c=>new T.Color(c));
 arcFx(ground?.46:wide?.34:.21,t=>{
  if(sweepCount>=sweepLimit)return;
  if(!sweepMesh){
   const g=new T.BufferGeometry(),ids=[];
   for(const key of ['position','color'])g.setAttribute(key,new T.BufferAttribute(new Float32Array(sweepLimit*(sweepSteps+1)*4*3),3).setUsage(T.DynamicDrawUsage));
   for(let i=0;i<sweepLimit*(sweepSteps+1);i++)if(i%(sweepSteps+1)!==sweepSteps){
    for(let k=i*4;k<i*4+3;k++)ids.push(k,k+4,k+1,k+1,k+4,k+5);
   }
   g.setIndex(ids);
   sweepMesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,toneMapped:false}));
   sweepMesh.material.forceSinglePass=true;sweepMesh.frustumCulled=false;scene.add(sweepMesh);
  }
  const {position,color}=sweepMesh.geometry.attributes;
  let index=sweepCount++*(sweepSteps+1)*4;
  const k=1-(1-t)**3,radius=r*(ground?.12+.88*k:.74+.26*k);
  for(let i=0;i<=sweepSteps;i++){
   const u=i/sweepSteps,phase=half===Math.PI?u+t*.42:u*(.68+.32*k)+.32*k*(1-k);
   const a=yaw+sign*(2*phase-1)*half,x=Math.sin(a),z=Math.cos(a);
   const taper=ground?1:Math.sin(Math.PI*u)**.55;
   const y=center.y+(ground?0:half===Math.PI?.29*Math.sin(2*a+t*5):sign*(u-.5)*.79);
   const width=(wide?.77:.4)*taper*(1-t);
   for(let j=0;j<4;j++){
    const d=radius-width*sweepProfile[j],c=tint[j===2?2:j===1?0:1],v=(j===0||j===3?0:1)*(1-t)*taper*1.6;
    position.setXYZ(index,center.x+x*d,y+.12*(r-d),center.z+z*d);
    color.setXYZ(index++,c.r*v,c.g*v,c.b*v);
   }
  }
 });
}
function arcEruption(o,el,r){
 arcSweep(o,el,r,Math.PI,1,true,true);
 const p=xyz(o,.03),pal=hues[el];
 arcFx(.59,t=>{
  for(let i=0;i<18;i++){
   const a=i*2.4,u=t*1.25-(i%5)*.06;if(u<=0||u>=1)continue;
   const fire=el==='fire',d=r*(.32+.13*(i%5))*(fire?1-(1-u)**3:1);
   const h=(.66+.27*(i%4))*Math.sin(Math.PI*u**.65);
   const b=p.clone().add(new T.Vector3(d*Math.sin(a),0,d*Math.cos(a)));
   const q=b.clone().add(new T.Vector3(.32*h*Math.sin(a),h,.32*h*Math.cos(a)));
   arcLine(b,q,pal[0],.19*h);arcLine(b,q,pal[1],.082*h);
   if(fire)arcBit(q,pal[2],.052*h);
  }
 });
}
function arcTick(dt){
 sweepCount=0;if(sweepMesh)sweepMesh.visible=false;
 if(!ruinActive()){if(arcBatch)arcBatch.visible=false;arcEvents.length=0;return;}
 if(!arcBatch){
  arcBatch=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false}),720);
  arcBatch.instanceMatrix.setUsage(T.DynamicDrawUsage);arcBatch.frustumCulled=false;scene.add(arcBatch);
 }
 arcBatch.count=0;
 for(const [e,m] of spellMarks){
  if(e.hp<=0||m.until<=battleClock){spellMarks.delete(e);continue}
  const t=battleClock*5,fade=Math.min(1,(m.until-battleClock)*3);
  for(let i=0;i<3;i++){
   const a=t+i*2.094,p=xyz(e,.53+.18*Math.sin(a));
   p.x+=.45*Math.cos(a);p.z+=.45*Math.sin(a);
   arcBit(p,hues[m.el][1],.07*fade,.17*fade,.07*fade);
  }
 }
 if(arcWand?.visible){
  const a=ruinCombat.move,d=battleMagic.find(d=>d.id===a?.id);
  if(d){
   const p=arcTip.getWorldPosition(new T.Vector3()),pal=hues[d.el],t=Math.min(1,a.elapsed/Math.max(.01,a.contact));
   arcBit(p,pal[1],.11+.12*t);
   for(let j=0;j<10;j++){
    const angle=j*2.4+9*a.elapsed,r=.43*(1-t)+.16;
    arcBit(p.clone().add(new T.Vector3(Math.cos(angle)*r,Math.sin(angle*2)*r*.6,Math.sin(angle)*r)),pal[j%3],.04);
   }
  }
 }
 for(const p of battleShots){
  const pal=hues[p.element]||hues.earth;
  for(let j=0;j<10;j++){
   const t=j*.1,v=xyz(p,.78);v.x-=p.dx*t;v.z-=p.dz*t;v.y+=Math.sin(j+battleClock*23)*t*.15;
   arcBit(v,pal[j%3],.16*(1-t));
  }
 }
 for(let i=arcEvents.length-1;i>=0;i--){
  const e=arcEvents[i];e.draw(e.age/e.time);e.age+=dt;if(e.age>=e.time)arcEvents.splice(i,1);
 }
 if(sweepCount){
  const g=sweepMesh.geometry;g.setDrawRange(0,sweepCount*sweepSteps*18);
  g.attributes.position.needsUpdate=g.attributes.color.needsUpdate=true;sweepMesh.visible=true;
 }
 arcBatch.visible=!!arcBatch.count;
 if(arcBatch.visible){arcBatch.instanceMatrix.needsUpdate=true;arcBatch.instanceColor.needsUpdate=true;}
}

const arcPreview=()=>typeof vaultMode==='number'&&vaultMode>0;
