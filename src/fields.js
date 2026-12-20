const fieldPlans={
 outer:{label:'바람숲 외곽',w:50,d:40,seed:437,sky:'#9eb69c',fog:[22,67],
  paths:[{width:1.62,line:[[-8,23],[-8,18],[-9.2,12],[-7,7],[-3.7,3],[.3,1],[4.2,.1],[9,-2.4],[14,-4.6],[19.2,-7.25],[28,-7.25]]},
   {width:1.04,line:[[-7.5,8],[-12.6,7],[-17.4,4],[-18.9,-1],[-15.4,-5.8],[-9.5,-6.1],[-3.6,-3.7],[1,1]]},
   {width:.91,line:[[4,.2],[6.9,6.4],[11.6,8.2],[14.5,6],[15.1,1.9],[13,-3.7]]}],
  clearings:[[-16.8,-1.2,4.2],[-1.7,1.7,4.3],[12.5,6.8,3.7]],
  stoneGroups:[[-16,-.6,4],[-9.6,-6.4,3],[8.3,-9.7,6],[20.1,-5.1,4],[-6.4,17.9,3]],
  wood:[[-13.9,5.15,2.45,1.22],[-17.6,-3.85,2.92,-.37],[6.6,5.15,1.76,-.6],[14.2,-7.9,2.37,.51]],
  featured:[[-16.2,-4.1,8.9,'oldOak'],[-11.8,9.1,6.9,'treeC'],[4.8,-2.5,7.8,'oldOak'],[17.6,-10.1,7.2,'birch'],[.8,6.2,7.4,'birch']]},
 hunt:{label:'바람숲 사냥터',w:45,d:40,seed:941,sky:'#adc1a4',fog:[24,69],
  paths:[{width:1.36,line:[[-25,3.7],[-18,3.7],[-14.6,2],[-11.6,-.9],[-8.2,-5],[-4.3,-8.1],[1.2,-8.8],[6.5,-5.8],[7.4,1.5],[4.8,7.4],[-1.1,10.1],[-7.6,8.7],[-11.6,4.5],[-14.6,2]]},
   {width:.83,line:[[-11.6,-.9],[-6.6,.4],[-1.1,1.4],[3.5,-.2],[7.2,-2.2]]}],
  clearings:[[-3.3,1.7,9.3],[4.2,7.9,5.4],[-8.8,-4.4,4.7],[12.7,-5.1,7.0]],
  stoneGroups:[[-15.3,1.3,4],[3.2,-9.8,5],[11,-9.9,4],[17.8,-7.5,6],[10.9,3.9,5],[-1.1,12.5,4]],
  wood:[[-14.2,6.15,2.58,.72],[-8.3,-8.05,3.12,1.25],[4.3,9.35,2.9,-1.16]],
  featured:[[-17.7,6.9,7.1,'treeC'],[-7.2,-11.1,8.6,'oldOak'],[5.8,-11.8,6.2,'treeB'],[10.5,3.6,8.7,'oldOak'],[-11.3,9.9,6.4,'birch']],
  pond:[13.15,-5.25,5.25,3.9]}
};
const trailLinks={
 village:[{to:'outer',x:-27.58,z:-24.86,dx:0,dz:-1,width:1.30,sign:[-25.73,-22.76]}],
 outer:[{to:'village',x:-8,z:19.25,dx:0,dz:1,width:1.45,sign:[-10.0,17.10]},
  {to:'hunt',x:24.3,z:-7.25,dx:1,dz:0,width:1.42,sign:[21.95,-9.2]}],
 hunt:[{to:'outer',x:-21.82,z:3.7,dx:-1,dz:0,width:1.38,sign:[-18.74,1.40]}]
};
const trailLabel={village:'마을',outer:'바람숲 외곽',hunt:'바람숲 사냥터'};
const fieldRoot=new T.Group(),fields=new Map(),fieldBuilds=new Map();
scene.add(fieldRoot);
const fieldOffset=new T.Vector3(8.2,17.3,13.8);
const passage=$('passage');
let activeField=null;
function areaHeight(x,z){return activeField?.height(x,z)??0;}
function walkArea(){return activeRoom??activeField;}
function trailLinksHere(){return trailLinks[activeField?.id??'village'];}
function isAtTrail(link,x,z){
 const vx=x-link.x,vz=z-link.z;
 const depth=vx*link.dx+vz*link.dz;
 return Math.abs(vx*link.dz-vz*link.dx)<=link.width&&depth>=-.49&&depth<=(link.depth??Infinity);
}
function walkIntoTrail(){
 if(activeRoom||transitionTimer)return false;
 const link=trailLinksHere().find(l=>isAtTrail(l,player.x,player.z));
 if(!link)return false;
 switchField(link);
 return true;
}
function trailTarget(point){
 const link=trailLinksHere().find(l=>isAtTrail(l,point.x,point.z));
 return link?{x:link.x,z:link.z}:point;
}
function trailSign(group,height,link){
 const [x,z]=link.sign;
 const y=height(x,z);
 // The same wood and lettering as the village signs, at trail scale.
 signBoard(trailLabel[link.to],'#536647',x,z,.42,group,y,.76);
}
function putVillageForestExit(){
 road({line:[[-27.5,-23.75],[-27.58,-26.25],[-28.35,-30.3]],width:[2.42,2.65,2.77]},'#bbab86',.001);
 trailSign(scenery,()=>0,trailLinks.village[0]);
}
function nearestTrail(p,x,z){
 let best=Infinity;
 for(const lane of p.paths)for(let j=1;j<lane.line.length;j++){
  const [ax,az]=lane.line[j-1],[bx,bz]=lane.line[j];
  const dx=bx-ax,dz=bz-az;
  const t=T.MathUtils.clamp(((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz),0,1);
  best=Math.min(best,Math.hypot(x-ax-dx*t,z-az-dz*t)/lane.width);
 }
 return best;
}
function pondDistance([px,pz,rx,rz],x,z){
 const a=(x-px)/rx,b=(z-pz)/rz,angle=Math.atan2(b,a);
 return Math.hypot(a,b)/(1+.077*Math.sin(angle*3+.9)+.044*Math.cos(angle*5-.5));
}
const wave=(x,z)=>.56*Math.sin(x*.168-z*.20)+.26*Math.cos(x*.38+z*.23)+.18*Math.sin(z*.56-x*.49);
function forestHeight(p,x,z){
 const edge=Math.max(Math.abs(x)-p.w/2+4,Math.abs(z)-p.d/2+4);
 const mound=.40*wave(x,z)+.22*wave(x*.63+17,z*.71-9)+Math.max(0,edge)*.061;
 const trail=T.MathUtils.smoothstep(nearestTrail(p,x,z),.48,2.1);
 let ground=T.MathUtils.lerp(mound*.31,mound,trail);
 for(const [cx,cz,r,amplitude] of p.rises??[]){
  const d=Math.hypot(x-cx,z-cz)/r;
  if(d<1)ground+=amplitude*Math.pow(.5+.5*Math.cos(Math.PI*d),1.42);
 }
 if(p.stream)ground=creekLand(p,x,z,ground);
 if(p.waterType)ground=watersideHeight(p,x,z,ground);
 if(p.label==='햇살 농지'){
  const kira=Math.max(Math.abs(x-2.9)/5.8,Math.abs(z-11.9)/5.0);
  const vilma=Math.max(Math.abs(x+9.35)/8.4,Math.abs(z+6.1)/5.0);
  ground*=T.MathUtils.smoothstep(Math.min(kira,vilma),.71,1.32);
 }
 if(!p.pond)return ground;
 const pool=pondDistance(p.pond,x,z);
 const blend=T.MathUtils.smoothstep(pool,.74,1.42);
 return T.MathUtils.lerp(-1.19+pool*.87,ground,blend);
}
function makeForestGround(f){
 const {plan:p}=f;
 const w=p.w+20,d=p.d+20;
 const geom=new T.PlaneGeometry(w,d,Math.ceil(w*2.8),Math.ceil(d*2.8));
 geom.rotateX(-Math.PI/2);
 const pos=geom.attributes.position,tints=[];
 const grass=new T.Color(),tint=new T.Color(),path=new T.Color(),soil=new T.Color('#645f41'),shoreSand=new T.Color('#9b9476');
 const greens=(p.palette??(p.pond?['#648047','#839655','#a9ab66']:['#5d773f','#788e4c','#97a267'])).map(s=>new T.Color(s));
 const ochres=(p.ochre??['#847556','#a28d63','#beaa7c']).map(s=>new T.Color(s));
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i);
  const pathRatio=nearestTrail(p,x,z),mottle=wave(x*1.7+34,z*1.3-5);
  const speckle=wave(x*8.4,z*7.6);
  const clearing=Math.max(0,...p.clearings.map(([cx,cz,r])=>1-Math.hypot(x-cx,z-cz)/r));
  const level=T.MathUtils.clamp(.48+mottle*.33+clearing*.26+speckle*.054,0,1);
  const band=level*2,step=Math.min(1,Math.floor(band));
  grass.copy(greens[step]).lerp(greens[step+1],band-step);
  path.copy(ochres[1]).lerp(ochres[mottle<0?0:2],Math.abs(mottle)*.63);
  const wear=T.MathUtils.smoothstep(pathRatio+mottle*.19+speckle*.055,.43,1.23);
  tint.copy(path).lerp(grass,wear);
  if(p.waterType)tint.lerp(shoreSand,(1-T.MathUtils.smoothstep(wetDistance(p,x,z),.93,1.27))*.83);
  if(p.stream)tint.lerp(soil,(1-T.MathUtils.smoothstep(Math.abs(x-creekX(z))/creekRadius(z),1.05,2))*.65);
  if(p.pond){const distance=pondDistance(p.pond,x,z);tint.lerp(soil,(1-T.MathUtils.smoothstep(distance,.89,1.22))*.88);}
  tints.push(tint.r,tint.g,tint.b);
  pos.setY(i,f.height(x,z));
 }
 geom.setAttribute('color',new T.Float32BufferAttribute(tints,3));geom.computeVertexNormals();
 const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,roughness:1}));
 mesh.name=f.plan.label+' 지면';f.group.add(mesh);f.terrain=mesh;
}
function makePond(f){
 const [x,z,rx,rz]=f.plan.pond,level=-.315;
 const rim=[];
 for(let i=0;i<64;i++){
  const a=i/64*Math.PI*2,b=1+.077*Math.sin(a*3+.9)+.044*Math.cos(a*5-.5);
  rim.push([x+rx*b*1.035*Math.cos(a),z+rz*b*1.035*Math.sin(a)]);
 }
 const xyz=[x,level,z],col=[],idx=[];
 const middle=new T.Color('#557a72');col.push(middle.r,middle.g,middle.b);
 for(let i=0;i<rim.length;i++){
  const [vx,vz]=rim[i],c=new T.Color('#759c84').lerp(new T.Color('#617f66'),.27+.27*Math.sin(i*.43));
  xyz.push(vx,level,vz);col.push(c.r,c.g,c.b);idx.push(0,1+(i+1)%rim.length,1+i);
 }
 const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(xyz,3));mesh.setAttribute('color',new T.Float32BufferAttribute(col,3));mesh.setIndex(idx);mesh.computeVertexNormals();
 const water=new T.Mesh(mesh,new T.MeshStandardMaterial({vertexColors:true,roughness:.36,metalness:.08,side:T.DoubleSide}));
 water.name='사냥터 물웅덩이';f.group.add(water);
 for(let side=-1;side<=1;side+=2)for(let i=0;i<4;i++){
  const a=(side>0?.34:3.61)+i*.38,xx=x+Math.cos(a)*rx*.79,zz=z+Math.sin(a)*rz*.78;
  const vertices=[];
  for(let j=0;j<9;j++){const t=j/8,dx=(t-.5)*(.74+i*.34);vertices.push(new T.Vector3(xx+dx,level+.012,zz+Math.sin(t*2.8)*.036));}
  const line=new T.Line(new T.BufferGeometry().setFromPoints(vertices),new T.LineBasicMaterial({color:'#c7dbb2',transparent:true,opacity:.20+i*.055}));
  f.group.add(line);
 }
 for(let k=-4;k<=4;k++){
  const dx=k*1.02,dz=rz*.71*Math.sqrt(1-(dx/(rx*1.02))**2);
  f.blockers.push({x:x+dx,z,w:1.05,d:2*dz,key:'pond'});
 }
}
function fieldProp(f,id,x,z,opts){
 const original=f.sources.get(id),object=original.scene.clone(true),node=new T.Group();
 const scale=opts.height?opts.height/original.size.y:opts.span/Math.max(original.size.x,original.size.z);
 object.position.sub(original.groundCenter);
 node.add(object);node.scale.setScalar(scale);node.rotation.y=opts.turn??0;
 node.position.set(x,f.height(x,z)+(opts.raise??0),z);node.name=id;
 f.group.add(node);
 if(opts.solid)f.blockers.push({x,z,w:opts.solid[0],d:opts.solid[1],key:id});
 if(opts.canopy){
  const size=dimensions(node).size;
  occlude(node,{x,z,w:size.x*.64,d:size.z*.64,h:size.y,y:node.position.y},f.occluders);
  ++f.treeCount;
 }
 if(opts.shade){
  const a=original.size,factor=scale*opts.shade;
  shadow(x,z,a.x*factor,a.z*factor,0,node.position.y+.032,f.group);
 }
}
function setForestDecor(f,decor){
 const lookup=new Map(),pin=new T.Vector3(),orientation=new T.Quaternion(),scale=new T.Vector3(),axis=new T.Vector3(0,1,0),matrix=new T.Matrix4();
 for(const d of decor){
  const cell=`${d.id}/${Math.floor((d.x+80)/13)}/${Math.floor((d.z+80)/13)}`;
  if(!lookup.has(cell))lookup.set(cell,[]);
  lookup.get(cell).push(d);
 }
 for(const set of lookup.values()){
  const source=f.sources.get(set[0].id);
  source.scene.traverse(mesh=>{
   if(!mesh.isMesh)return;
   const geometry=mesh.geometry.clone();geometry.applyMatrix4(mesh.matrixWorld);geometry.translate(-source.groundCenter.x,-source.groundCenter.y,-source.groundCenter.z);
   const group=new T.InstancedMesh(geometry,mesh.material,set.length);group.name=set[0].id;
   for(const [i,item] of set.entries()){
    const k=item.span/Math.max(source.size.x,source.size.z);
    pin.set(item.x,f.height(item.x,item.z)+.015,item.z);orientation.setFromAxisAngle(axis,item.turn);scale.set(k,k,k);
    group.setMatrixAt(i,matrix.compose(pin,orientation,scale));
    group.setColorAt(i,new T.Color(item.tint));
   }
   group.computeBoundingSphere();f.group.add(group);
  });
 }
}
function forestVegetation(f){
 const {plan:p}=f,rand=rng(p.seed),decor=[];
 const greens=['#e6edcb','#d9e8c5','#f5f3db','#d0dfbb','#edf1ca'];
 const shrubs=['bushA','bushB','fernBush','lowBramble'];
 const smallPlants=['tuft','forestGrass','forestLeaves'];
 const edgeTrees=['treeA','treeB','treeC','birch'];
 const usable=(x,z,gap=.98)=>nearestTrail(p,x,z)>gap&&(!p.pond||pondDistance(p.pond,x,z)>1.02)&&(!p.stream||Math.abs(x-creekX(z))>creekRadius(z)*1.76)&&(!p.waterType||wetDistance(p,x,z)>1.14)&&
  (p.label!=='햇살 농지'||!(x>-17&&x<10&&z>-11&&z<16));
 const put=(id,x,z,span,tint)=>decor.push({id,x,z,span,tint:tint??greens[Math.floor(rand()*greens.length)],turn:rand()*Math.PI*2});
 const trees=[];
 function tree(x,z,h,id){
  fieldProp(f,id,x,z,{height:h,turn:rand()*Math.PI*2,shade:.95,solid:[.71,.73],canopy:true});
  trees.push([x,z]);
 }
 for(const [x,z,h,id] of p.featured)tree(x,z,h,id);
 const chanceForTree=p.canopy??(p.pond?.58:.83);
 for(let zz=-p.d/2+1.8;zz<p.d/2;zz+=3.65)for(let xx=-p.w/2+1.8;xx<p.w/2;xx+=3.7){
  const x=xx+(rand()-.5)*2.75,z=zz+(rand()-.5)*2.75;
  const inOpen=p.clearings.some(([a,b,r])=>Math.hypot(x-a,z-b)<r);
  if(!usable(x,z,1.6)||inOpen||rand()>chanceForTree||trees.some(([a,b])=>Math.hypot(x-a,z-b)<2.8))continue;
  const type=edgeTrees[Math.floor(rand()*edgeTrees.length)],height=4.4+rand()*3.4;
  tree(x,z,height,type);
  for(let j=0;j<3;j++){
   const a=rand()*6.28,d=.8+rand()*1.9,xx=x+Math.cos(a)*d,zz=z+Math.sin(a)*d;
   if(usable(xx,zz,1.15))put(shrubs[Math.floor(rand()*shrubs.length)],xx,zz,.53+rand()*1.1);
  }
 }
 // Layered vegetation outside the playable boundary continues the woodland silhouette.
 for(const sign of [-1,1]){
  for(let a=-p.w/2-4;a<=p.w/2+4;a+=2.56){
   const x=a+(rand()-.5)*1.83,z=sign*(p.d/2+1.8+rand()*2.6);
   if(usable(x,z,1.7))put(edgeTrees[Math.floor(rand()*edgeTrees.length)],x,z,4.3+rand()*3.4,'#d6e3be');
   if(usable(x,z-sign*1.35,1.7))put('lowBramble',x,z-sign*1.35,1.7+rand()*1.5);
  }
  for(let a=-p.d/2-3;a<=p.d/2+3;a+=2.55){
   const x=sign*(p.w/2+1.65+rand()*3.0),z=a+(rand()-.5)*1.72;
   if(usable(x,z,1.95))put(edgeTrees[Math.floor(rand()*edgeTrees.length)],x,z,4.5+rand()*3.1,'#dbe6c6');
   if(usable(x-sign*1.09,z,1.85))put('fernBush',x-sign*1.09,z,1.45+rand()*1.75);
  }
 }
 for(const path of p.paths)for(let i=1;i<path.line.length;i++){
  const [x,z]=path.line[i-1],[xx,zz]=path.line[i];
  const dx=xx-x,dz=zz-z,len=Math.hypot(dx,dz);
  for(let j=0;j<len;j+=.62){
   const distance=path.width*(.92+rand()*.55),side=rand()<.5?-1:1;
   const gx=x+(dx*j+side*dz*distance)/len,gz=z+(dz*j-side*dx*distance)/len;
   if(usable(gx,gz,.83))put(smallPlants[Math.floor(rand()*smallPlants.length)],gx,gz,.23+rand()*.51);
  }
 }
 for(let i=0;i<(p.pond?400:340);i++){
  const x=(rand()-.5)*(p.w+6),z=(rand()-.5)*(p.d+5);
  if(!usable(x,z,.82)||wave(x*1.09+7,z*1.25)>.44)continue;
  const id=smallPlants[Math.floor(rand()*smallPlants.length)];
  put(id,x,z,.25+rand()*.54);
 }
 for(const [x,z,n] of p.stoneGroups)for(let i=0;i<n;i++){
  const angle=rand()*6.28,r=.25+rand()*1.85,a=x+Math.cos(angle)*r,b=z+Math.sin(angle)*r;
  if(!usable(a,b,.81))continue;
  const h=i===0?.98+rand()*.55:.24+rand()*.57;
  fieldProp(f,i%2?'rock':'forestBoulder',a,b,{span:h,shade:1.15,solid:i===0?[h*.56,h*.50]:null,turn:rand()*6.28});
 }
 for(const [x,z,span,turn] of p.wood){
  fieldProp(f,'fallenLog',x,z,{span,turn,shade:1.12});
  const shape=f.sources.get('fallenLog').size,alongX=shape.x>=shape.z;
  const dx=alongX?Math.cos(turn):Math.sin(turn),dz=alongX?-Math.sin(turn):Math.cos(turn);
  const diameter=Math.min(shape.x,shape.z)/Math.max(shape.x,shape.z)*span*.78;
  for(const u of [-.33,-.11,.11,.33]){
   const length=span*.25;
   f.blockers.push({x:x+u*span*dx,z:z+u*span*dz,w:Math.max(diameter,Math.abs(dx)*length),d:Math.max(diameter,Math.abs(dz)*length),key:'fallenLog'});
  }
  for(let j=0;j<5;j++)put(j%2?'forestLeaves':'tuft',x+(rand()-.5)*span,z+(rand()-.5)*1.55,.30+rand()*.34);
 }
 if(p.pond){
  const [x,z,rx,rz]=p.pond;
  for(let i=0;i<55;i++){
   const a=rand()*6.28,r=1+rand()*.23;
   if(r<1.10&&Math.cos(a)<-.5&&rand()<.9)continue;
   const px=x+Math.cos(a)*rx*r,pz=z+Math.sin(a)*rz*r;
   if(pondDistance(p.pond,px,pz)<.99)continue;
   put(i%5?'forestGrass':'rock',px,pz,.29+rand()*.55,'#d9dfab');
  }
 }
 f.decorCount=decor.length;setForestDecor(f,decor);
}
const wildlifePatrols=[
 [[-5.5,3.8],[-2.2,1.4],[2.0,4.7],[.2,7.9],[-5.3,6.3]],
 [[-6.9,-4.0],[-2.2,-5.4],[1.5,-3.5],[-1.8,-.2],[-5.1,-.8]],
 [[9.8,.6],[12.7,.8],[15.7,.5],[16.0,2.4],[10.2,2.8]]
];
async function addForestWildlife(f){
 const first=await load('forest-bunny');
 const idle=first.animations.find(c=>c.name==='Idle'),walk=first.animations.find(c=>c.name==='Run');
 if(!idle||!walk)throw Error('Bunny motion missing');
 for(const [i,positions] of wildlifePatrols.entries()){
  const skin=(i===0?first:await load('forest-bunny')).scene;
  const group=new T.Group();group.name='숲토끼';group.add(skin);
  const a=dimensions(skin);skin.position.set(-a.center.x,-a.box.min.y,-a.center.z);
  group.scale.setScalar((.68+i*.06)/a.size.y);
  const points=positions.map(([x,z])=>({x,z})).filter(p=>!blocked(p.x,p.z,.23,f));
  if(points.length<3)throw Error('Blocked wildlife route');
  const animal=makeActor({x:points[0].x,z:points[0].z,heading:i*1.8,speed:3.4+i*.3,steps:[],pause:1.1+i*1.3,points,next:1},{group,skin},{idle,walk});
  f.group.add(group);f.animals.push(animal);positionWildlife(f,animal);
 }
}
function positionWildlife(f,animal){
 const {x,z,heading,group}=animal;
 group.position.set(x,f.height(x,z),z);group.rotation.y=heading;
}
function moveWildlife(f,dt){
 for(const animal of f.animals){
  if(!animal.group.visible)continue;
  if(!animal.steps.length&&(animal.pause-=dt)<=0){
   const next=animal.points[animal.next];
   animal.steps=route(animal,next,f);animal.next=(animal.next+1)%animal.points.length;
   animal.pause=2.15;
  }
  const moving=moveActor(animal,dt);animateActor(animal,moving,dt);positionWildlife(f,animal);
 }
}
const groveIDs=['outer','hunt','shadePath','shadeHunt'];
function groveDetail(f){
 const p=f.plan,i=p.waterType?(f.id==='lake'?2:0):groveIDs.indexOf(f.id),cool=i>1,rand=rng(p.seed+6712),batch=townBatch(f.group),add=batch.add;
 const colors=f.terrain.geometry.attributes.color,c=new T.Color(),gold=new T.Color(cool?'#ffdf9a':'#ffe99e'),shade=new T.Color(cool?'#214f50':'#365d3a');
 const pos=f.terrain.geometry.attributes.position;
 for(let k=0;k<pos.count;k++){
  const x=pos.getX(k),z=pos.getZ(k),l=Math.sin(x*.82+z*.51)+Math.sin(z*1.62-x*.54)+.56*Math.cos(x*3.2-z*2.51)+.32*Math.sin(x*6+z*4);
  const sun=T.MathUtils.smoothstep(l,.42,1.97),path=nearestTrail(p,x,z)<.84;
  c.fromBufferAttribute(colors,k).lerp(shade,(1-sun)*(path?.19:cool?.54:.36)).multiplyScalar(.82+sun*.39).lerp(gold,sun*(path?.26:.18));
  colors.setXYZ(k,c.r,c.g,c.b);
 }
 const blooms=[['#fff4ba','#ffbe52'],['#f58863','#ffe3a4'],['#c1a6ff','#ffdbed'],['#73ddd3','#b4caff']][i];
 const ok=(x,z)=>!(p.waterType&&wetDistance(p,x,z)<1.23)&&!(p.pond&&pondDistance(p.pond,x,z)<1.1||p.stream&&Math.abs(x-creekX(z))<creekRadius(z)*1.36);
 for(let k=0;k<p.w*p.d*.88;k++){
  const x=(rand()-.5)*p.w,z=(rand()-.5)*p.d,r=nearestTrail(p,x,z);
  if(!ok(x,z))continue;
  const y=f.height(x,z),a=rand()*6.28;
  if(r<.94){
   if(r>.55&&rand()<.64)add('leaf',rand()<.5?'#c8964c':'#dac592',x,y+.016,z,.091,.019,.047,0,a);
   continue;
  }
  if(r>1.85&&rand()>.42){
   if(r>2.12&&rand()<.31&&!p.clearings.some(([a,b,r])=>Math.hypot(x-a,z-b)<r)){
    for(let j=0;j<5;j++){
     const X=x+.44*Math.cos(j*2),Z=z+.44*Math.sin(j*2);
     if(!ok(X,Z))continue;
     add('leaf',j<3?(cool?'#29574a':'#40622e'):(cool?'#4d8760':'#789941'),X,f.height(X,Z)+.17,Z,.53,.25+rand()*.36,.42,0,j);
    }
   }
   continue;
  }
  const h=.11+rand()*.22;
  for(let j=0;j<5;j++){
   const t=a+1.257*j;
   add('leaf',j%2?(cool?'#539a70':'#83a845'):(cool?'#96bf68':'#b4c654'),x+.085*Math.sin(t),y+h*.34,z+.085*Math.cos(t),.052,h*.71,.029,0,t,.69);
  }
  if(rand()<.24){
   for(let j=0;j<4;j++){
    const xx=x+.24*Math.sin(a+j*1.6),zz=z+.24*Math.cos(a+j*1.6),hh=h*(.54+rand()*.61);
    add('pole','#678346',xx,y+hh*.5,zz,.018,hh,.018);
    add('leaf',blooms[j%2],xx,y+hh,zz,.075,.052,.073,.3,a);
   }
  }else if(r>1.42&&rand()<.14){
   add('leaf','#61705a',x,y+.067,z,.41,.22,.29,0,a);
   add('leaf',cool?'#578166':'#809843',x,y+.175,z,.36,.145,.26,0,a);
  }
 }
 for(let side of [-1,1])for(let axis of [0,1])for(let k=-32;k<=32;k+=1.85){
  const x=axis?k:side*(p.w/2+5+rand()*3),z=axis?side*(p.d/2+5+rand()*3):k;
  if(nearestTrail(p,x,z)<1.85)continue;
  const y=f.height(x,z),h=5+rand()*4;
  add('pole','#58463a',x,y+h*.29,z,.45,h*.65,.45);
  for(let j=0;j<3;j++)add('cone',['#214c42','#31674c',cool?'#48846d':'#588750'][j],x,y+h*(.42+j*.19),z,4.9-j*.85,h*.55,4.9-j*.85,0,k);
 }
 batch.finish();
 const dust=new T.BufferGeometry(),v=[];
 for(let j=0;j<380;j++){
  const x=(rand()-.5)*p.w,z=(rand()-.5)*p.d;v.push(x,f.height(x,z)+.55+rand()*2.3,z)
 }
 dust.setAttribute('position',new T.Float32BufferAttribute(v,3));
 const motes=new T.Points(dust,new T.PointsMaterial({color:cool?0xbaffdf:0xffedab,size:.065,transparent:true,opacity:.67,depthWrite:false,blending:T.AdditiveBlending}));
 f.group.add(motes);f.groveTick=t=>{motes.position.set(.42*Math.sin(t*.49),.25*Math.sin(t*.72),.24*Math.cos(t*.48));motes.material.opacity=.53+.21*Math.sin(t*1.3)};
}

async function buildField(id){
 const plan=fieldPlans[id],{w,d}=plan;
 const f={id,plan,group:new T.Group(),offset:plan.offset?new T.Vector3(...plan.offset):undefined,unit:.86,bounds:{minX:-w/2,maxX:w/2,minZ:-d/2,maxZ:d/2},blockers:[],occluders:[],sources:new Map(),treeCount:0,
  height:(x,z)=>forestHeight(plan,x,z),animals:[]};
 f.group.name=plan.label;f.group.visible=false;
 if(plan.waterType)f.walkable=(x,z)=>watersideLand(plan,x,z);
 if(plan.stream)f.walkable=(x,z)=>!!bridgeAt(plan.stream,z)||Math.abs(x-creekX(z))>=creekRadius(z)*1.20;
 const sourceIds=['treeA','treeB','treeC','birch','oldOak','bushA','bushB','fernBush','lowBramble','tuft','forestGrass','forestLeaves','rock','forestBoulder','fallenLog',...(plan.specialSources??[])];
 await Promise.all(sourceIds.map(async id=>{
  const source=await model(id),a=dimensions(source);source.updateWorldMatrix(true,true);
  f.sources.set(id,{scene:source,size:a.size,groundCenter:new T.Vector3(a.center.x,a.box.min.y,a.center.z)});
 }));
 makeForestGround(f);if(plan.pond)makePond(f);
 forestVegetation(f);if(groveIDs.includes(id)||plan.waterType)groveDetail(f);
 shadeLandmarks(f);
 watersideLandmarks(f);if(plan.waterType)bankLife(f);
 for(const link of trailLinks[id])trailSign(f.group,f.height,link);
 f.navigation=makeNavigation(f);
 if(id==='hunt')await addForestWildlife(f);
 fieldRoot.add(f.group);fields.set(id,f);return f;
}
function getField(id){
 if(!fieldBuilds.has(id))fieldBuilds.set(id,(id==='dungeon'?buildRuin():deepById.has(id)?buildDeepFloor(id):minePlans[id]?buildMine(id):buildField(id)).catch(error=>{fieldBuilds.delete(id);throw error;}));
 return fieldBuilds.get(id);
}
function spawnFromLink(link){return {x:link.x-link.dx*2.02,z:link.z-link.dz*2.02};}
async function switchField(link){
 if(activeRoom||transitionTimer||!trailLinksHere().includes(link))return;
 const from=activeField?.id??'village',to=link.to,isReturn=to==='village';
 if(!lifeFieldAllowed(to)){const p=spawnFromLink(link);Object.assign(player,p);player.steps=[];coreToast('아직 갈 수 없는 곳입니다.');return;}
 const incoming=trailLinks[to].find(l=>l.to===from),spawn=spawnFromLink(incoming);
 transitionTimer=1;player.steps=[];pendingDoor=null;stick.set(0,0);pressKeys.clear();knob.style.transform='';passage.dataset.active='yes';
 try{
  const [next]=await Promise.all([isReturn?null:getField(to).then(lifePrepareField),new Promise(resolve=>setTimeout(resolve,145))]);
  if(blocked(spawn.x,spawn.z,.26,next))throw Error('Trail arrival obstructed: '+to);
  if(activeField)activeField.group.visible=false;
  activeField=next;
  scenery.visible=isReturn;
  if(next)next.group.visible=true;
  for(const n of npc){n.group.visible=isReturn;if(isReturn)display(n);}
  scene.background=isReturn?exteriorSky:new T.Color(next.plan.sky);
  scene.fog=isReturn?insideFog:new T.Fog(next.plan.sky,...next.plan.fog);
  Object.assign(player,spawn,{heading:Math.atan2(-incoming.dx,-incoming.dz)});
  Object.assign(playerRig,spawn,{heading:player.heading});display(playerRig);
  follow.set(player.x,areaHeight(player.x,player.z),player.z);
  ruinEntry(from,to);
  refreshUndergroundLighting(next,spawn.x,spawn.z,0,true);
  districtText='';district();
 }catch(error){
  console.error(error);
  const position=spawnFromLink(link);Object.assign(player,position);follow.set(position.x,areaHeight(position.x,position.z),position.z);
  roomState.textContent='통로를 열 수 없습니다.';
  setTimeout(()=>{if(roomState.textContent==='통로를 열 수 없습니다.')roomState.textContent='';},2300);
 }finally{transitionTimer=0;passage.dataset.active='no';setDoorButton();lifeFieldVisit();coreAutoSave();}
}

const ruinOffset=new T.Vector3(7.0,15.8,12.5);
const ruinRooms=[
 {name:'입구',x:[-3,3],z:[10,15]}, {x:[-1,1],z:[8,10]},
 {name:'무너진 전실',x:[-5,5],z:[2,8],fight:0},
 {name:'이끼 저장실',x:[-12,-8],z:[3,7]}, {x:[-8,-5],z:[4,5]},
 {name:'물길 회랑',x:[7,17],z:[-5,1],fight:1}, {x:[3,8],z:[0,2]},
 {name:'기둥의 방',x:[-9,2],z:[-12,-5],fight:2}, {x:[-4,-2],z:[-5,2]},
 {x:[2,9],z:[-9,-7]}, {x:[8,10],z:[-8,-4]},
 {name:'옛 경비실',x:[-12,-9],z:[-6,-3]}, {x:[-10,-8],z:[-8,-5]},
 {x:[-11,-10],z:[-3,3]},
];
const ruinKey=(x,z)=>`${x},${z}`;
const ruinEncounter=[
 [['slime',-5.8,8.5],['slime',4.0,9.0],['bone',2.8,5.0],['thorn',-.9,6.1]],
 [['slime',17.6,-2.8],['bone',23.0,-4.7],['thorn',28.1,-2.2],['mushroom',30.0,-7.1]],
 [['slime',-10.5,-14.8],['bone',-13.9,-18.7],['thorn',-7.1,-20.2],['mushroom',.35,-16.4]]
];
const ruinKinds={slime:{asset:'d-slime',hp:65,atk:15,def:8,size:1.02,speed:1.9,range:1.38,wind:.60},
 thorn:{asset:'d-thorn',hp:80,atk:18,def:12,size:1.13,speed:2.2,range:2.65,wind:.71},
 bone:{asset:'d-bone',hp:75,atk:18,def:10,size:1.44,speed:2.4,range:1.68,wind:.60},
 mushroom:{asset:'d-mushroom',hp:70,atk:15,def:10,size:1.10,speed:1.95,range:1.92,wind:.78}};
const vaultAssets={
 'd-shelf':'shelf_large','d-wood':'floor_wood_large_dark','d-gothic':'wall_archedwindow_open','d-scaffold':'wall_open_scaffold','d-banner':'banner_triple_red',
 'd-wall':'wall','d-parapet':'barrier_column','d-broken':'wall_broken','d-arch':'wall_doorway_sides','d-grate':'floor_tile_grate',
 'd-door':'wall_gated','d-torch':'torch_mounted','d-rubble':'rubble_half','d-column':'pillar_decorated',
 'd-crates':'crates_stacked','d-barrel':'barrel_small_stack','d-chest':'chest','d-table':'table_long_broken','d-candles':'candle_triple','d-lantern':'candle_lit','d-chair':'chair'
};
const actionBar=$('combat-ui'),attackKey=$('strike'),dodgeKey=$('dodge'),shortcutKey=$('shortway'),healthBar=$('health');
const ruinCombat={hp:100,st:100,move:null,queued:false,target:null,chain:0,chainTime:0,hurt:0};
let ruinSword,heroClips,ruinLife;
const archPortal={to:'dungeon',x:35.75,z:24.90,dx:0,dz:1,width:1.34,sign:[33.45,22.85]};
trailLinks.village.push(archPortal);
trailLinks.dungeon=[{to:'village',x:0,z:30.47,dx:0,dz:1,width:1.46,sign:[-4.6,27.25]}];
trailLabel.dungeon='옛길 던전';
const ruinActive=()=>activeField?.enemies?.length?activeField:null;
function ruinCell(f,x,z){return f.cells.has(ruinKey(Math.floor((x+1)/2),Math.floor((z+1)/2)));}
async function putVillageDungeonExit(){
 const line=[[33.7,9.8],[35.05,12.1],[35.75,16.5],[35.75,29]],width=[2.6,2.7,3.2,3.3];
 road({line,width:width.map(w=>w+.5)},'#a49476',.001);
 road({line,width},'#bcaa87',.003);
 trailSign(scenery,()=>0,archPortal);
 await prop('d-arch',35.75,24.1,{height:3.65,turn:0,shadow:true});
 for(const [x,z,span] of [[33.15,24.35,1.4],[38.2,23.8,1.5],[32.6,21.25,.9]])
  await prop('d-rubble',x,z,{span,shadow:true,solid:true,shrink:.65});
}
function ruinObject(f,id,x,z,y,span,angle=0){
 const model=f.sources.get(id),obj=model.scene.clone(),g=new T.Group();
 obj.position.sub(model.groundCenter);g.add(obj);g.position.set(x,y,z);
 g.rotation.y=angle;g.scale.setScalar(span/model.size.x);
 f.group.add(g);g.name=id;return g;
}
function ruinBatches(f,items){
 const lists=new Map();
 for(const z of items){const sector=`${z.id}/${Math.floor((z.x+100)/14)}/${Math.floor((z.z+100)/14)}`;
  if(!lists.has(sector))lists.set(sector,[]);lists.get(sector).push(z);
 }
 const temp=new T.Object3D(),color=new T.Color();
 for(const rows of lists.values()){
  const source=f.sources.get(rows[0].id);
  source.scene.traverse(mesh=>{
   if(!mesh.isMesh)return;
   const shape=mesh.geometry.clone();shape.applyMatrix4(mesh.matrixWorld);shape.translate(-source.groundCenter.x,-source.groundCenter.y,-source.groundCenter.z);
   const many=new T.InstancedMesh(shape,mesh.material,rows.length);many.name=rows[0].id;
   for(const [i,o] of rows.entries()){
    temp.position.set(o.x,o.y,o.z);temp.rotation.y=o.turn;temp.scale.setScalar(o.scale);temp.updateMatrix();
    many.setMatrixAt(i,temp.matrix);many.setColorAt(i,color.set(o.tint));
   }
   many.computeBoundingSphere();f.group.add(many);
  });
 }
}
async function ruinStoneTexture(id='d-stone'){
 const bytes=await assetBytes($('asset-'+id));
 const bitmap=await createImageBitmap(new Blob([bytes],{type:'image/jpeg'}));
 const texture=new T.Texture(bitmap);texture.flipY=false;texture.colorSpace=T.SRGBColorSpace;
 texture.anisotropy=4;texture.needsUpdate=true;return texture;
}
let deepStone;
function ruinBaseTexture(){return deepStone??=ruinStoneTexture('d-base');}
// Local dressing only. Use an independent stream and never register gameplay blockers.
function dressVault(f,draw){
 const look=f.plan.look||'moss',n=f.plan.number||1,r=rng(n*13871+25);
 const [accent,trim,glow]=({
  moss:['#386451','#bc9859','#ffaf46'],chapel:['#72455c','#dcb56e','#ffce7e'],
  mine:['#795337','#ab8051','#ff9135'],red:['#982e2e','#e0a850','#ff5724'],
  frost:['#38788f','#a3d2db','#89edff'],mana:['#635597','#c5a2ec','#bf95ff'],
  crystal:['#346289','#5d9dac','#54efff'],glass:['#347360','#91b886','#83ffbd'],
  gate:['#535661','#b58952','#ff9c4d'],facility:['#385a5d','#bb8e58','#68e0c0'],
  archive:['#30516c','#d9bb77','#ffd895'],storage:['#734738','#c18d5c','#ffb95e']
 })[look];
 const frost=['frost','mana','crystal','glass'].includes(look),wood=['mine','storage','archive'].includes(look);
 const wild=['moss','glass'].includes(look),stone=wood?'#573a2b':'#465059',rim=wood?'#835339':'#747776';
 const group=new T.Group();group.name='B'+n+' · '+look;f.group.add(group);
 const a=townBatch(group),b=townBatch(group,true),add=a.add,lit=b.add;
 const c=document.createElement('canvas');c.width=c.height=n===1?1536:1024;
 const ctx=c.getContext('2d');ctx.drawImage(f.terrain.material.map.image,0,0,c.width,c.height);
 ctx.scale(c.width/(n===1?62:70),c.height/(n===1?58:70));ctx.translate(n===1?26:34,n===1?26:34);
 function wash(x,z,radius,color){
  const g=ctx.createRadialGradient(x,z,0,x,z,radius);g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');ctx.fillStyle=g;ctx.fillRect(x-radius,z-radius,radius*2,radius*2)
 }
 const embers=[],lamps=[];
 function beacon(x,z,size=1){
  add('disk','#25242c',x,.13,z,.81*size,.28,.81*size);
  add('pole',stone,x,.54,z,.54*size,.78,.54*size);
  for(const y of [.28,.83])add('disk',trim,x,y,z,.59*size,.083,.59*size);
  add('pole','#382d33',x,.99,z,.86*size,.27,.86*size,Math.PI);
  lit('disk',glow,x,1.115,z,.63*size,.058,.63*size);
  for(let i=-1;i<=1;i++){
   lit('leaf',i===0?'#fff7ca':glow,x+i*.141,1.32,z,.13,i===0?.38:.24,.14,-i*.28);
  }
  const l=new T.PointLight(glow,13.5,7.3,1.82);l.position.set(x,1.65,z);f.lights.push(l);lamps.push(l);
  wash(x,z,2.3,glow+'50');wash(x,z,.8,'#161b26db');
  for(let i=0;i<6;i++)embers.push(x,1.25+r(),z);
 }
 function crystal(x,z,h){
  for(let k=-1;k<=1;k++){
   const s=h*(k===0?1:.58+r()*.25);
   add('pole',accent,x+k*.23,s*.38,z,.32,s*.89,.34,-k*.35);
   lit('cone',glow,x+k*(.23+.15*s),s*.86,z,.26,.35*s,.26,-k*.35);
  }
  wash(x,z,1.47,glow+'52');
 }
 function banner(x,z,turn,y){
  const off=(d)=>[x+Math.cos(turn)*d,z-Math.sin(turn)*d];
  function panel(d,py,w,h,color,angle=0){
   const [u,v]=off(d);add('block',color,u,py,v,w,h,.047,angle,turn)
  }
  panel(0,y,.92,1.95,accent);panel(0,y+1.02,1.37,.086,trim);
  for(const side of [-1,1])panel(.417*side,y,.055,1.96,trim);
  const dx=Math.sin(turn)*.034,dz=Math.cos(turn)*.034;
  add('block',trim,x+dx,y+.1,z+dz,.43,.43,.043,.785,turn);
  add('block',accent,x+dx*2,y+.1,z+dz*2,.257,.257,.043,.785,turn);
  add('block',trim,x+dx,y-.37,z+dz,.045,.47,.05,0,turn)
 }
 const links=trailLinks[f.id];
 for(const [i,j] of f.cells.values()){
  const X=i*2,Z=j*2;
  if(r()<.12)wash(X,Z,1.7+r()*2,accent+'43');
  for(const [u,v] of [[-1,0],[1,0],[0,-1],[0,1]]){
   if(f.cells.has(ruinKey(i+u,j+v)))continue;
   const x=X+u,z=Z+v,angle=Math.atan2(-u,-v);
   const atDoor=links.some(l=>Math.hypot(x-l.x,z-l.z)<3.35);
   const back=u<0||v<0,k=Math.abs((u?j:i)+80);
   wash(x,z,2.32,'#080f19dc');
   // Faceted foundations extend below the original walls into the chasm.
   add('block','#252936',x,-5.49,z,2.08,10.82,2.09,0,angle);
   add('leaf','#252b35',x+u*.74,-4.6-r(),z+v*.74,1.86,4.61+r()*.43,1.85,0,r()*6);
   if(k%2===0)add('pole','#1d222b',x+u*1.25,-6.34,z+v*1.25,2.65,9.7,2.65);
   if(frost&&k%3===2){
    for(let h=-1;h<=1;h++)add('cone',accent,x+u*2.65+v*h*.45,-2.7,z+v*2.65+u*h*.45,.74,3.58-h*h,.8,.18*h);
   }
   if(atDoor)continue;
   if(back&&k%3===0){
    const h=wood?3.22:3.45;
    add('block',stone,x,h/2,z,.68,h,.69);
    for(const y of [.26,h-.37,h])add('block',y===h-.37?trim:rim,x,y,z,.89,y===h-.37?.09:.31,.89);
    if(k%6===0)banner(x-u*.39,z-v*.39,angle,h-1.46);
   }
   if(back&&k%5===2)beacon(x-u*.5,z-v*.5,.85);
   if(!back&&k%3===1)add('block',rim,x,.55,z,.53,1.21,.53);
   if(frost&&k%2===0)crystal(x-u*.41,z-v*.41,(back?1.13:.51)+r()*.47);
   if(wild){
    for(let h=0;h<5;h++){
     const side=r()*1.92-.96,q=.19+r()*.39,sx=x-u*q+side*v,sz=z-v*q-side*u;
     wash(sx,sz,.74,accent+'99');
     add('leaf',h%2?'#476537':'#628144',sx,.086,sz,.29+r()*.18,.12+r()*.2,.34,0,r()*5);
     if(back&&k%3===0&&h<2)for(let m=0;m<7;m++){
      add('leaf',m%2?'#5f843d':'#42633f',x-u*.44+v*(h-.5)*.34,3.13-m*.216,z-v*.44-u*(h-.5)*.34,.195,.245,.18,.4*m);
     }
    }
   }else if(r()<.63){
    for(let q=0;q<3;q++)add('leaf',rim,x-u*.39+r()*.44-.22,.072,z-v*.39+r()*.44-.22,.11+r()*.22,.17,.21,0,r()*6)
   }
   if(wood&&back&&k%4===1){
    for(let q=0;q<3;q++)add('block',q%2?rim:stone,x-u*.31,.67+q*.72,z-v*.31,2.01,.14,.18,0,angle);
   }
  }
 }
 for(const item of draw){
  if(item.id==='d-column'||item.id==='d-shelf'||item.id==='d-crates')wash(item.x,item.z,1.65,'#080d19c0')
 }
 const pit=new T.Mesh(new T.PlaneGeometry(150,150),new T.MeshBasicMaterial({color:new T.Color(f.plan.sky).multiplyScalar(.34)}));
 pit.rotation.x=-Math.PI/2;pit.position.y=-9;group.add(pit);
 const entry=n===1?[0,24.4]:[f.plan.front*2,28.5];
 const [cx,cz]=entry;
 for(let side of [-1,1]){
  const x=cx+side*2.38;
  if(!f.walkable(x,cz))continue;
  if(n===1)beacon(cx+side*3.28,25.29);
  else if(frost)crystal(x,cz,1.75);
  else if(!f.blockers.some(q=>inside(x,cz,q,.5)))beacon(x,cz);
  if(n===1){
   banner(side*3.13,21.25,0,1.37);
   for(let j=0;j<9;j++){
    const px=side*(3.18+r()*.61),pz=20.35+r()*.86;
    add('leaf','#557c43',px,.15,pz,.29,.28,.29);
   }
  }
 }
 // Worn stone inlay, aligned with the stair, outside the fight area.
 for(const side of [-1,1]){
  ctx.fillStyle=trim+'a8';
  for(let i=0;i<14;i++){
   const x=cx+side*1.62,z=cz-4.9+.55*i;
   if(!f.walkable(x,z))continue;
   ctx.fillRect(x,z,.073,.46);ctx.fillRect(x+side*.17,z,.035,.47);
  }
 }
 const map=new T.CanvasTexture(c);map.flipY=false;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 f.terrain.material.map=map;
 if(n===1){const l=new T.PointLight(0x79def0,27,12,1.7);l.position.set(0,3.52,10);f.lights.push(l)}
 a.finish();b.finish();
 const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(embers,3);
 geo.setAttribute('position',pos);const dust=new T.Points(geo,new T.PointsMaterial({size:.043,color:glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
 group.add(dust);f.vaultTick=t=>{
  lamps.forEach((l,i)=>l.intensity=13.5+1.22*Math.sin(i+t*5)+.79*Math.cos(t*9+i));
  for(let j=0;j<embers.length;j+=3){
   const phase=(embers[j+1]+t*.53)%1;
   pos.setXYZ(j/3,embers[j]+Math.sin(t*3+j)*phase*.27,1.36+phase*1.03,embers[j+2]+.19*Math.cos(t*2+j));
  }
  pos.needsUpdate=true;
 };
}

function ruinArchitecture(f,stone){
 const draw=[],verts=[],indices=[],uv=[],foundation=[];
 f.artPlacements=[];
 function add(id,x,z,y,span,turn=0,tint='#ffffff',axis='width'){
  const model=f.sources.get(id);
  const base=axis==='height'?model.size.y:axis==='x'?model.size.x:Math.max(model.size.x,model.size.z);
  const scale=span/base,height=model.size.y*scale;
  const row={id,x,z,y,turn,tint,scale,height};draw.push(row);return row;
 }
 function place(id,x,z,span,turn=0,options={}){
  const y=options.support?options.support.y+options.support.height:0;
  const r=add(id,x,z,y,span,turn,options.tint,options.axis);
  f.artPlacements.push({...r,on:options.support?.id??'floor'});
  if(options.solid){
   const a=f.sources.get(id).size,c=Math.abs(Math.cos(turn)),s=Math.abs(Math.sin(turn));
   const w=(a.x*c+a.z*s)*r.scale,d=(a.x*s+a.z*c)*r.scale;
   f.blockers.push({x,z,w:w*.86,d:d*.86,key:id});
  }
  if(!options.support)shadow(x,z,span*1.50,span*1.28,0,.020,f.group);
  return r;
 }
 function lamp(x,y,z,color,strength){
  const light=new T.PointLight(color,strength,8,1.8);light.position.set(x,y,z);
  f.lights.push(light);
 }
 for(const rect of ruinRooms)for(let i=rect.x[0];i<=rect.x[1];i++)for(let j=rect.z[0];j<=rect.z[1];j++)f.cells.set(ruinKey(i,j),[i,j]);
 for(const [i,j] of f.cells.values()){
  const x=2*i,z=2*j,b=verts.length/3;
  for(const [px,pz] of [[x-1,z-1],[x-1,z+1],[x+1,z+1],[x+1,z-1]]){verts.push(px,0,pz);uv.push((px+26)/62,(pz+26)/58);}
  indices.push(b,b+1,b+2,b,b+2,b+3);
  for(const [u,v] of [[0,-1],[-1,0],[1,0],[0,1]]){
   if(f.cells.has(ruinKey(i+u,j+v)))continue;
   const cx=x+u*.99,cz=z+v*.99;
   const a=[cx-v,-.001,cz+u],b=[cx+v,-.001,cz-u],c=[cx+v,-.65,cz-u],d=[cx-v,-.65,cz+u];
   foundation.push(...a,...b,...c,...a,...c,...d);
   if(j===15&&v===1&&Math.abs(i)<=1)continue;
   const front=v===1||u===1,turn=u?Math.PI/2:0,chip=(i*19+j*11)%11===0;
   const id=front?'d-parapet':chip?'d-broken':'d-wall';
   const tint=i>7&&j<2?'#93aeaa':j< -5?'#a6aaa3':'#b5ac9a';
   add(id,cx,cz,0,2.01,turn,tint,'x');
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
 f.terrain=new T.Mesh(g,new T.MeshStandardMaterial({map:stone,roughness:.9,side:T.DoubleSide}));f.terrain.name='회랑의 연속 석재 바닥';f.group.add(f.terrain);
 const skirt=new T.BufferGeometry();skirt.setAttribute('position',new T.Float32BufferAttribute(foundation,3));skirt.computeVertexNormals();
 f.group.add(new T.Mesh(skirt,new T.MeshStandardMaterial({color:'#343634',roughness:1,side:T.DoubleSide})));
 const solid={solid:true};
 // Entrance. Walkway framed by stone piers, with broken masonry at the wall feet.
 for(const [x,z] of [[-3.13,20.7],[3.13,20.7],[-3.28,24.6],[3.30,24.6],[-8.75,5.2],[8.45,14.7]])
  place('d-column',x,z,2.42,0,{solid:true,axis:'height',tint:'#b9ae9a'});
 place('d-rubble',-4.78,26.38,1.7,.48,solid);place('d-rubble',4.83,24.93,1.13,-.21,solid);
 place('d-rubble',-8.95,14.08,1.60,.56,solid);place('d-rubble',-9.36,13.18,.77,-.14);
 place('d-rubble',9.25,5.10,1.63,.60,solid);
 for(const [x,z] of [[-4.75,26.75],[4.75,24.65],[-7.6,15.45],[-9.65,12.80],[9.55,5.35]])place('fernBush',x,z,.48,.45,{tint:'#a0aa79'});
 // The wet gallery uses an elongated blue-green floor and masonry concentrated at the waterline.
 for(const [x,z] of [[15.15,-8.75],[21.2,-9.7],[27.75,-9.7],[33.45,-8.7],[33.53,-1.1]])
  place('d-column',x,z,1.94,0,{solid:true,axis:'height',tint:'#829d99'});
 for(const x of [18.8,24.6,30.0]){
  add('d-grate',x,-8.9,0,1.20,0,'#8ba3a0');lamp(x,1.82,-8.25,'#79b6b0',10.4);
 }
 place('d-rubble',30.8,-9.92,.84,.62);place('d-rubble',33.56,-6.32,.99,0,solid);
 // The inner room is a crooked colonnade framing a single inlaid circle.
 for(const [x,z] of [[-12.9,-21.7],[-1.9,-21.7],[-12.9,-12.3],[-1.9,-12.3],[-16.1,-22.4],[1.14,-22.4]])
  place('d-column',x,z,3.04,0,{solid:true,axis:'height',tint:'#b0aa96'});
 place('d-rubble',-15.74,-13.15,1.79,.61,solid);place('d-rubble',1.72,-18.55,.90,.80);
 for(const [x,z] of [[-12.86,-21.15],[-1.87,-21.13],[-15.89,-22.0]]){
  place('d-lantern',x,z,.33,.18,{axis:'height'});lamp(x,1.65,z,'#f4bb75',13);
 }
 lamp(-7.4,3.4,-17.0,'#9da8b4',19);
 // Storage. All floor props are set from their measured base and scale uniformly.
 place('d-crates',-23.45,12.38,1.87,-.10,solid);place('d-crates',-23.65,10.67,1.15,.11,solid);
 place('d-barrel',-22.21,12.53,1.0,.7,solid);place('d-barrel',-18.56,12.94,1.04,.20,solid);
 place('d-chest',-21.10,7.52,1.32,.15,solid);
 place('d-rubble',-23.12,6.92,1.16,.48,solid);place('fernBush',-23.86,6.21,.60,1.6);
 lamp(-21.28,1.65,9.8,'#f7b775',14);
 // A table and a chair read as a guard post. Raised props sit on measured supports.
 const table=place('d-table',-22.55,-10.22,2.06,.09,solid);
 place('d-candles',-22.82,-10.13,.44,.22,{support:table});
 place('d-chair',-21.42,-9.10,.91,-1.16,{solid:true,axis:'height'});
 place('d-barrel',-23.54,-7.98,1.06,.33,solid);place('d-chest',-23.39,-11.50,1.08,-.24,solid);
 lamp(-22.52,1.57,-9.49,'#f3bb81',15);
 for(const [x,z,y,turn] of [[-6.70,24.25,.94,Math.PI/2],[-6.70,28.2,.94,Math.PI/2],[-10.70,13.45,.98,Math.PI/2],[-10.70,6.2,.98,Math.PI/2],[13.30,-4.35,1.05,Math.PI/2],[-18.70,-20.63,1.04,Math.PI/2],[-24.70,7.65,.97,Math.PI/2]]){
  add('d-torch',x,z,y,.79,turn,'#fff1d2','height');lamp(x,1.62,z+.24,'#f4b86b',13);
 }
 dressVault(f,draw);ruinBatches(f,draw);f.modules=draw.length;
 f.shortcut={x:-21.03,z:.48,w:3.96,d:.40,key:'shortcut',open:false};
 f.shortcut.model=ruinObject(f,'d-door',f.shortcut.x,f.shortcut.z,0,3.96);
 f.blockers.push(f.shortcut);
 trailSign(f.group,()=>0,trailLinks.dungeon[0]);
 deepStairs(f,trailLinks.dungeon[1]);
}
function animateOnce(actor,clip,fade=.09){
 const action=actor.mixer.clipAction(clip);
 action.reset().setLoop(T.LoopOnce,1).setEffectiveWeight(1).setEffectiveTimeScale(1);action.clampWhenFinished=true;action.play();
 if(actor.current!==action)action.crossFadeFrom(actor.current,fade,false);
 actor.current=action;
}
function chooseClips(list,names){
 return Object.fromEntries(Object.entries(names).map(([name,clip])=>{
  const motion=list.find(k=>k.name===clip);if(!motion)throw Error('Missing animation '+clip);return [name,motion];
 }));
}
