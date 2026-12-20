async function buildingsAndStreets(){
 for(const b of buildings){
  const placed=await prop(b.asset,b.x,b.z,{factor:b.scale,turn:b.turn,name:b.name??b.id,shadow:true,occlusion:true});
  const {node,size}=placed;
  registerDoor(b.id,placed,b.turn);townHouse(b,placed);
  const foot={x:b.x,z:b.z,w:size.x*.79,d:size.z*.82,h:size.y,node,id:b.id};built.push(foot);
  blocker(b.x,b.z,foot.w,foot.d,b.id);
  const depth=(Math.abs(Math.cos(b.turn))>.5?size.z:size.x)*.5;
  if(b.name){
   const [sx,sz]=offset(b,depth+.69,b.id==='guild'?-2.62:b.id==='workshop'?1.76:-.11);
   signBoard(b.name,b.color,sx,sz,b.turn);
   if(b.id==='pub'||b.id==='guild'){
    const [lx,lz]=offset(b,depth+.52,2.35);
    const lanternPost=new T.Group();
    lanternPost.position.set(lx,0,lz);lanternPost.rotation.y=b.turn;
    box(lanternPost,'#725340',.15,2.16,.15,0,1.08,0);
    box(lanternPost,'#856950',.24,.13,.25,0,2.14,0);
    box(lanternPost,'#725340',.11,.08,.30,0,1.94,.13);
    scenery.add(lanternPost);
    const [lampX,lampZ]=offset(b,depth+.71,2.35);
    await prop('lantern',lampX,lampZ,{height:.47,y:1.47,turn:b.turn+Math.PI});
    const [ix,iz]=offset(b,depth+.72,b.id==='guild'?1.55:1.68);
    const stand=b.id==='guild'?'banner':'barrel';
    await prop(stand,ix,iz,{height:b.id==='guild'?2.35:1.08,turn:b.turn,shadow:true,solid:true});
   }
   if(['forge','wood','farm'].includes(b.id)){
    const [x,z]=offset(b,depth+.17,2.0);
    await prop(b.id==='forge'?'barrel':b.id==='wood'?'crate':'basket',x,z,{height:.76,turn:.2,solid:true,shadow:true});
   }
  }
 }
 // Workshop apron keeps the Home A native entrance oriented south.
 for(const [id,x,z,scale] of [['step',-12,11.33,1.5],['step',-12.05,12.10,1.24],['pot',-13.67,11.26,.40],['pot',-14.23,10.94,.31],['crate',-9.63,10.89,.59],['barrel',-8.84,9.28,.78],['bucket',-8.57,10.01,.37]]){
  await prop(id,x,z,id==='step'?{span:scale}:{height:scale,shadow:true,solid:true});
 }
 await prop('lantern',-10.92,11.03,{height:.52,y:1.94,turn:Math.PI});
}
function flowers() {
 const seedMat=new T.MeshStandardMaterial({roughness:.9});
 const petalMat=new T.MeshStandardMaterial({roughness:.89});
 const stem=new T.InstancedMesh(new T.CylinderGeometry(.026,.034,1,6),seedMat,1050);
 const petal=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),petalMat,1050);
 const m=new T.Matrix4(),q=new T.Quaternion(),p=new T.Vector3(),s=new T.Vector3();let i=0;
 const palettes={lavender:['#9d80bd','#a48ac6','#c4a6d7'],cream:['#e5cd8d','#f3df9e','#e6c281'],pink:['#ca849d','#e09cb3','#cc778c']};
 function bloom(x,z,h,y,palette){
  if(i>=1050)return;
  p.set(x,y+h*.45,z);s.set(1,h,1);m.compose(p,q,s);stem.setMatrixAt(i,m);stem.setColorAt(i,new T.Color('#668455'));
  p.set(x,y+h,z);s.set(.067+h*.18,h*.34,.067+h*.18);m.compose(p,q,s);petal.setMatrixAt(i,m);petal.setColorAt(i,new T.Color(palette[Math.floor(rand()*3)]));i++;
 }
 for(const [x,z,w,d,kind] of gardens){
  box(scenery,'#6b543f',w,.28,d,x,.14,z);
  box(scenery,'#463e33',w-.13,.034,d-.13,x,.287,z);
  for(const sign of [-1,1]){
   for(let k=0;k<Math.ceil(w/.38);k++){
    const n=Math.ceil(w/.38),step=w/n;
    box(scenery,k%3===0?'#a49982':'#938978',step-.018,.24,.105,x-w/2+(k+.5)*step,.12,z+sign*d/2);
   }
   box(scenery,'#958b79',.105,.25,d,x+sign*w/2,.125,z);
  }
  blocker(x,z,w,d,'garden');
  const count=Math.ceil(w*d*10);
  for(let k=0;k<count;k++)bloom(x+(rand()-.5)*(w-.25),z+(rand()-.5)*(d-.24),.20+rand()*.31,.30,palettes[kind]);
 }
 for(const [x,z,y,kind] of [[-13.67,11.26,.39,'lavender'],[-14.23,10.94,.29,'cream'],[-19.55,3.45,.48,'pink'],[-20.22,3.60,.38,'cream'],[-19.12,4.47,.33,'lavender'],[-20.32,4.48,.40,'pink'],[-20.42,3.15,1.00,'lavender'],[-20.95,3.15,1.00,'cream']]){
  for(let k=0;k<8;k++)bloom(x+(rand()-.5)*.28,z+(rand()-.5)*.28,.13+rand()*.24,y,palettes[kind]);
 }
 stem.count=petal.count=i;scenery.add(stem,petal);return i;
}
async function marketAndFurnishings(){
 await prop('stall',-20.71,3.46,{span:2.86,turn:0,shadow:true,solid:true,shrink:.70,name:'꽃가게 좌판'});
 signBoard('꽃·약초', '#657c56',-21.86,4.76,.03);
 for(const [x,z,h] of [[-19.55,3.45,.49],[-20.22,3.60,.39],[-19.12,4.47,.34],[-20.32,4.48,.41]]){
  await prop('flowerPot',x,z,{height:h,turn:rand()*6.28,shadow:true});
 }
 await prop('flowerPot',-20.42,3.15,{height:.23,y:.77});await prop('flowerPot',-20.95,3.15,{height:.25,y:.75});
 await prop('cart',-7.87,-3.08,{span:2.8,turn:.48,shadow:true,solid:true,shrink:.72});
 await prop('apples',-7.29,-2.77,{height:.58,shadow:true});await prop('carrots',-8.26,-2.32,{height:.46,shadow:true});
 await prop('stall',5.32,-4.32,{span:3.1,turn:-.55,shadow:true,solid:true,shrink:.72});
 await prop('basket',4.25,-3.50,{height:.46,shadow:true});
 signBoard('장터', '#94624c',5.35,-2.73,-.66);
 for(const [id,x,z,span,turn] of [['bench',3.13,5.36,1.9,.66],['bench',-4.07,-4.38,1.9,-.25],['bench',-9.82,12.6,1.67,.12],['bench',12.94,-7.58,1.81,0],
  ['woodFence',-17.5,9.20,3.75,Math.PI/2],['woodFence',-15.77,13.54,3.04,0],['woodFence',-25.84,7.27,3.70,.1],['woodFence',-30.68,11.45,3.88,0],
  ['stoneFence',-8.53,-15.2,4.11,0],['stoneFence',18.7,-8.11,3.01,0],['wall',21.4,-20.2,5.2,Math.PI/2],['wall',27.1,-23.2,5.14,0],['wall',33.14,-23.2,5.14,0]]){
  await prop(id,x,z,{span,align:true,turn,shadow:true,solid:true,shrink:id==='bench'?.87:.93});
 }
 await prop('gate',37.9,-1.4,{span:6.2,align:true,turn:Math.PI/2,shadow:true,name:'동쪽 성문'});
 await prop('mine',36,-17.9,{factor:6.2,turn:-.38,shadow:true,solid:true,shrink:.80,name:'광산길 입구'});
 await prop('well',-1.85,5.58,{factor:4.35,turn:.23,shadow:true,solid:true,shrink:.73,name:'마을 우물'});
 for(const [x,z] of [[-37,10.7],[-34.2,11.4],[-36.2,14.4],[-33.6,15.7]])await prop('grain',x,z,{span:2.41,align:true,turn:.14});
 return flowers();
}
const villageApproaches=[];
// Village art pass. Local random streams keep navigation and spawn order intact.
const groveRand=rng(273819), villageTrees=[],villageShadows=[];
function townBatch(parent,lit=false){
 const items=new Map();
 const geometry={block:new T.BoxGeometry(1,1,1),leaf:new T.IcosahedronGeometry(1,0),round:new T.IcosahedronGeometry(1,1),pole:new T.CylinderGeometry(.43,.55,1,9),cone:new T.CylinderGeometry(.035,.5,1,9),disk:new T.CylinderGeometry(.5,.5,1,9)};
 function add(kind,color,x,y,z,w,h,d,rz=0,ry=0,rx=0){
  if(!items.has(kind))items.set(kind,[]);
  const a=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(w,h,d));
  items.get(kind).push([a,new T.Color(color)]);
 }
 function finish(){
  for(const [id,batch] of items){
   const mat=lit?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.88,flatShading:id==='leaf'});
   const mesh=new T.InstancedMesh(geometry[id],mat,batch.length);
   batch.forEach(([a,c],i)=>{mesh.setMatrixAt(i,a);mesh.setColorAt(i,c)});
   mesh.computeBoundingSphere();parent.add(mesh);
  }
 }
 return {add,finish};
}
function townHouse(b,placed){
 const {node,base}=placed,scale=node.scale.x;
 const roof=b.asset.includes('Blue')?'#466387':b.asset.includes('Green')?'#47776a':b.asset.includes('Yellow')?'#bd743e':'#ae4c40';
 // Shade the existing roof faces in local coordinates; no extra texture downloads.
 node.traverse(o=>{
  if(!o.isMesh)return;
  for(const mat of [o.material].flat()){
   mat.onBeforeCompile=shader=>{
    shader.uniforms.tileTone={value:new T.Color(roof)};
    shader.vertexShader='varying vec3 townP; varying vec3 townN;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntownP=position;townN=normal;');
    shader.fragmentShader='varying vec3 townP; varying vec3 townN; uniform vec3 tileTone;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
    vec3 c=diffuseColor.rgb;
    float hi=max(max(c.r,c.g),c.b),lo=min(min(c.r,c.g),c.b);
    float a=abs(townN.y);
    if(townP.y>.235 && a>.24 && a<.992 && hi-lo>.052 && hi>.115){
     float u=abs(townN.x)>abs(townN.z)?townP.z:townP.x;
     float row=townP.y*29.;
     vec2 cell=vec2(u*16.+.5*mod(floor(row),2.),row);
     float n=fract(sin(dot(floor(cell),vec2(12.9898,78.233)))*4375.54);
     vec2 q=fract(cell);
     float rim=smoothstep(.0,.12,q.y)*smoothstep(.0,.055,q.x);
     diffuseColor.rgb=mix(tileTone,c,.19)*(.72+.22*n+.28*rim+.13*smoothstep(.78,1.,q.y));
    }else{
     float line=fract(townP.y*20.);
     if(hi>.48 && hi-lo<.29)diffuseColor.rgb=mix(c,vec3(.98,.79,.54),.44);
     if(hi<.31 && c.r>c.b*1.4)diffuseColor.rgb*=.9+.18*line;
    }
    diffuseColor.rgb*=.66+.34*smoothstep(.0,.24,townP.y);`);
   };
   mat.customProgramCacheKey=()=> 'villageSlateV1';
  }
 });
 const g=new T.Group();node.add(g);g.scale.setScalar(1/scale);
 const detail=townBatch(g),lamp=townBatch(g,true),add=detail.add;
 const timber='#543531',cedar='#935133',brass='#e3ad5f';
 const home=/^home.*A$/.test(b.asset);
 function timberBox(x,y,z,w,h,d,c=timber,ang=0){add('block',c,x,y,z,w,h,d,ang)}
 function planter(x,y,z,w){
  timberBox(x,y,z,w,.22,.32,cedar);timberBox(x,y+.105,z,w+.055,.06,.35);
  for(let k=-3;k<=3;k++){
   const xx=x+k*w/7;
   add('leaf',k%2?'#56934f':'#84a345',xx,y+.22,z,.14,.15,.15);
   add('leaf',['#ffeeb5','#ff9281','#e8acdc','#f6bc4f'][(k+3)%4],xx,y+.325+groveRand()*.09,z+.044,.076,.072,.072);
  }
 }
 if(home){
  const z=(.325+base.position.z)*scale;
  const front=z+.045,top=.36*scale;
  for(const side of [-1,1]){
   const x=side*.181*scale,y=.183*scale;
   timberBox(x,y,front,.96,1.23,.17);
   lamp.add('block','#ffcc76',x,y,front+.096,.75,1.01,.055);
   timberBox(x,y,front+.144,.075,1.08,.068);timberBox(x,y,front+.145,.83,.079,.07);
   for(let k of [-1,1]){
    timberBox(x+.561*k,y,front+.02,.22,1.16,.086,roof);
    for(let j of [-1,1])timberBox(x+.56*k,y+.35*j,front+.081,.22,.064,.06,cedar);
   }
   planter(x,y-.69,front+.136,1.25);
   timberBox(x,top-.49,front,.15,1.24,.14,timber,side*.86);
   for(let j=0;j<9;j++){
    let xx=side*(.265*scale-.12*Math.sin(j*.81)),yy=top-.188*j;
    add('leaf',j%2?'#779c48':'#416c40',xx,yy,front+.13,.17,.19,.14);
    if(j%3===0)add('leaf','#fff0ae',xx-.06,yy,front+.256,.064,.065,.07);
   }
  }
  timberBox(0,top-.14,front+.22,2.22,.145,.88,roof);
  timberBox(0,top-.22,front+.644,2.25,.119,.108,cedar);
  for(const x of [-.91,.91])add('block',timber,x,top-.46,front+.26,.1,.79,.11,0,0,.79);
  for(let j=-3;j<=3;j++)timberBox(j*.134,1.17,front+.018,.026,1.73,.042,cedar);
  for(const y of [.55,1.63])timberBox(0,y,front+.042,1.11,.068,.038,brass);
  // Ridge caps and stone chimney crown.
  for(let i=0;i<13;i++)add('disk',i%2?roof:timber,0,.749*scale,(-.372+i*.061)*scale,.264,.065*scale,.264,0,0,Math.PI/2);
  const cz=.158*scale;
  for(let j=-4;j<6;j++)timberBox(-.19*scale,(.62+j*.038)*scale,cz,.65,.039*scale,.72,j%2?'#90614e':'#a67359');
  timberBox(-.19*scale,.846*scale,cz,.83,.21,.86,timber);
  timberBox(-.19*scale,.86*scale,cz,.58,.06,.61,'#3c3331');
 }
 const spec=portalSpecs[b.id==='farm'?'farmhouse':b.id];
 if(spec&&!home&&Number.isFinite(spec.z)&&!spec.auto){
  const z=(spec.z+base.position.z)*scale,x=(spec.x+base.position.x)*scale;
  for(let k of [-1,1])planter(x+k*(spec.width*scale/2+.58),.25,z+.1,.9);
 }
 // Sample the visible facade rather than guessing a wall from the roof dimensions.
 if(!home){
  const a=dimensions(node).size,wide=(Math.abs(Math.cos(b.turn))>.5?a.x:a.z),high=a.y;
  const probe=new T.Raycaster(),ahead=new T.Vector3(-Math.sin(b.turn),0,-Math.cos(b.turn));
  function frontAt(x,y){
   const [X,Z]=offset(b,18,x);probe.set(new T.Vector3(X,y,Z),ahead);
   const hit=probe.intersectObject(base,true)[0];
   return hit?18-hit.distance:null;
  }
  for(const sign of [-1,1]){
   if(b.id==='forge')continue;
   let x=wide*.32*sign,h=Math.min(high*.54,4.35),z=frontAt(x,h);
   if(z===null)continue;
   const leafTone=b.id==='forge'?'#ad7639':b.id==='library'?'#486450':'#5b853b';
   for(let i=0;i<14;i++){
    let sx=x+Math.sin(i*.58)*.134,sy=h-i*.143;
    const face=frontAt(sx,sy);if(face===null||Math.abs(face-z)>.56||sy<.24)break;
    add('leaf',i%3?leafTone:'#859e44',sx,sy,face+.061,.18,.207,.158,i*.3);
    if(i%4===0)add('leaf',b.id==='clinic'?'#d9bef0':'#ffdfa1',sx+.085,sy+.03,face+.19,.062,.061,.064);
   }
  }
  for(const k of [-1,1]){
   const x=k*wide*.235,y=Math.min(high*.36,2.48),z=frontAt(x,y);
   if(z===null||y<1.8)continue;
   timberBox(x,y,z+.18,.095,.11,.52);
   timberBox(x,y-.18,z+.4,.052,.36,.05);
   timberBox(x,y-.355,z+.4,.325,.075,.3);
   lamp.add('block','#ffcd6c',x,y-.55,z+.4,.225,.34,.215);
   timberBox(x,y-.738,z+.4,.29,.065,.274);
   for(const a of [-1,1])timberBox(x+a*.108,y-.55,z+.512,.023,.343,.027);
  }
 }

 detail.finish();lamp.finish();
 const occ=occluders.find(o=>o.node===node);
 if(occ)g.traverse(o=>{if(o.isMesh)occ.mats.push(o.material)});
 villageShadows.push([b.x,b.z,placed.size.x*.84,placed.size.z*.82]);
}
function pocketGardens(){
 const {add,finish}=townBatch(scenery),r=rng(312);
 for(const [x,z,w,d,kind] of gardens){
  const tone=kind==='pink'?'#ff8987':kind==='cream'?'#ffcb5c':'#ad86ed';
  for(let s of [-1,1])for(let t of [-1,1]){
   const X=x+s*(w/2-.13),Z=z+t*(d/2-.13);
   add('block','#d3b68d',X,.18,Z,.32,.36,.32);
   add('block','#f0d6ad',X,.38,Z,.38,.09,.38);
   add('round','#386346',X,.57,Z,.246,.24,.246);
   add('leaf','#759b51',X,.68,Z,.22,.17,.21);
  }
  const along=w>=d,span=Math.max(w,d)-.58;
  for(let k=0;k<span;k+=.215)for(const side of [-1,1]){
   const off=side*Math.max(.04,Math.min(w,d)*.5-.17),u=k-span/2;
   const X=x+(along?u:off),Z=z+(along?off:u);
   add('leaf',side===1?'#5b8b46':'#477245',X,.41,Z,.18,.16,.17);
   for(let j=0;j<3;j++)add('leaf',j===1?'#fff1cb':tone,X+r()*.2-.1,.54+r()*.09,Z+r()*.18-.09,.076,.071,.074);
  }
 }
 finish();
}
function bankLife(f){
 const p=f.plan,lake=f.id==='lake',r=rng(p.seed+8407),{add,finish}=townBatch(f.group),lights=townBatch(f.group,true);
 for(let j=0;j<5700;j++){
  const x=(r()-.5)*p.w,z=(r()-.5)*p.d,d=wetDistance(p,x,z);
  if(waterCrossing(p,x,z)||d>1.23||d<.55)continue;
  if(d<.94){
   if(d<.72||r()>.26)continue;
   for(let k=0;k<3;k++){
    const X=x+.28*Math.sin(k*2),Z=z+.28*Math.cos(k*2),size=.15+r()*.21;
    add('disk',k===0?'#6ea354':'#47845b',X,-.163+k*.004,Z,size,.018,size*.86,0,x);
   }
   if(r()<.42)for(let k=0;k<6;k++){
    const a=k*1.047;
    add('leaf',lake?'#ffb4ce':'#fff1c2',x+.073*Math.sin(a),-.114,z+.28+.073*Math.cos(a),.046,.056,.088,0,a,-.41);
   }
  }else if(d<1.08&&r()<.6){
   for(let k=0;k<6;k++){
    const a=k*1.047,h=.49+r()*.56,X=x+.13*Math.sin(a),Z=z+.13*Math.cos(a);
    add('leaf',k%2?'#8da648':'#55844b',X,-.22+h*.22,Z,.053,h*.59,.028,0,a,.32);
    if(k===0){
     add('pole','#928741',X,-.27+h*.44,Z,.022,h,.022);
     add('pole','#9d5a30',X,-.28+h,Z,.069,.21,.069);
    }
   }
  }else if(d>1.08&&nearestTrail(p,x,z)>1.23){
   add('leaf',r()<.5?'#819488':'#697973',x,f.height(x,z),z,.18+r()*.33,.09+r()*.19,.26,0,x);
  }
 }
 for(const o of lake?p.docks:p.crossings.map(b=>({axis:'x',c:b.z,w:b.w,a:riverX(b.z)-riverR(b.z)-1.6,b:riverX(b.z)+riverR(b.z)+1.6}))){
  for(const s of [-1,1])for(const end of [o.a+.16,o.b-.16]){
   const cross=o.c+s*(o.w/2-.035),x=o.axis==='x'?end:cross,z=o.axis==='x'?cross:end;
   add('pole','#573934',x,.89,z,.135,1.22,.135);
   for(const h of [.62,.72,1.31,1.67])add('pole','#d5a05b',x,h,z,.189,.066,.189);
   lights.add('block','#ffe391',x,1.52,z,.233,.29,.233);
   add('cone','#34575b',x,1.8,z,.56,.27,.56,0,.3);
   add('round','#ebb961',x,1.945,z,.06,.074,.06);
  }
 }
 finish();lights.finish();
 const rings=[],before=f.groveTick;
 f.markSite=o=>{
  let best=Infinity,point;
  for(let k=0;k<40;k++)for(let d=.65;d<=8;d+=.26){
   const x=o.x+Math.sin(k*.15708)*d,z=o.z+Math.cos(k*.15708)*d;
   if(d>=best||wetDistance(p,x,z)>.86||waterCrossing(p,x,z))continue;
   best=d;point=[x,z];
  }
  if(!point)return;
  const [x,z]=point,rig=new T.Group();rig.position.set(x,-.16,z);f.group.add(rig);rig.userData.fishMarker=true;
  const b=townBatch(rig,true);
  b.add('round','#ff613d',0,.064,0,.094,.154,.094);
  b.add('pole','#fff8cb',0,.102,0,.195,.057,.195);
  b.add('pole','#fce081',0,.27,0,.034,.24,.034);b.finish();
  for(let i=0;i<2;i++){
   const ring=new T.Mesh(new T.RingGeometry(.96,1,32),new T.MeshBasicMaterial({color:0xd3ffff,transparent:true,depthWrite:false}));
   ring.rotation.x=-Math.PI/2;ring.position.set(x,-.164,z);f.group.add(ring);ring.userData.fishMarker=true;rings.push({ring,rig,i});
  }
 };
 f.groveTick=t=>{before?.(t);for(const {ring,rig,i} of rings){
  const a=(t*.48+i*.5)%1;rig.position.y=-.16+.028*Math.sin(t*3);ring.scale.setScalar(.14+a*.76);ring.material.opacity=.84*(1-a);
 }};
}

function villageWoods(){
 const rand=groveRand,group=new T.Group();scenery.add(group);group.name='숲으로 둘러싸인 마을';
 const batches=townBatch(group),put=batches.add;
 const records=[],colors=['#30634b','#397152','#517f40','#648946','#547b3a','#376955'];
 const lane=(x,z)=>trailLinks.village.some(l=>{
  const dx=x-l.x,dz=z-l.z,d=dx*l.dx+dz*l.dz;
  return d>-.7&&d<12&&Math.abs(dx*l.dz-dz*l.dx)<2.2+.04*d
 })||(x>36&&x<48&&Math.abs(z+1.4)<2.25);
 function tree(x,z,h,pine,near){
  const start=records.length;
  const plant=(kind,color,X,Y,Z,W,H,D,rz=0,ry=0)=>records.push({kind,color,X,Y,Z,W,H,D,rz,ry});
  plant('pole','#674032',x,.32*h,z,h*.079,h*.68,h*.079);
  const color=new T.Color(colors[Math.floor(rand()*colors.length)]).multiplyScalar(.8+rand()*.38);
  if(pine){
   for(let k=0;k<4;k++)plant('cone',color.clone().multiplyScalar(.65+.19*k),x,h*(.398+k*.147),z,h*(.69-.116*k),h*.40,h*(.69-.116*k),0,rand()*6);
  }else{
   for(let k=0;k<5;k++){
    const t=k*1.57+x,rad=k===4?0:h*.156;
    plant(near?'round':'leaf',color.clone().multiplyScalar(.74+.126*k),x+Math.cos(t)*rad,h*(k===4?.802:.52+.046*k),z+Math.sin(t)*rad,h*.245,h*.23,h*.227,rand()*.5,rand()*6);
   }
  }
  villageTrees.push({x,z,h,start,end:records.length,hidden:false});
  villageShadows.push([x,z,h*.55,h*.43]);
 }
 // Keep the original trunks' collision footprints, replace their crowns.
 for(const p of placementLog.filter(p=>['treeA','treeB','treeC'].includes(p.id))){
  tree(p.x,p.z,p.h*.94,rand()<.21,true);
 }
 for(let k=0;k<7;k++){
  const d=1.86+k*3.25;
  for(const side of [-1,1])for(let axis=0;axis<2;axis++){
   const range=(axis?26:39)+d;
   for(let t=-range;t<range;t+=2.18+rand()*1.28){
    let x=axis?side*(39+d):t,z=axis?t:side*(26+d);
    x+=rand()*1.48-.74;z+=rand()*1.48-.74;
    if(lane(x,z)||built.some(o=>inside(x,z,o,2.0)))continue;
    tree(x,z,(k<1?4.4:5.9)+rand()*3.65,rand()<.43,k<2);
   }
  }
 }
 const shapes={pole:new T.CylinderGeometry(.33,.61,1,7),cone:new T.CylinderGeometry(.018,.52,1,9),round:new T.IcosahedronGeometry(1,1),leaf:new T.IcosahedronGeometry(1,0)};
 for(const [id,geo] of Object.entries(shapes)){
  const list=records.filter(p=>p.kind===id),mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:1,flatShading:true}),list.length);
  list.forEach((p,i)=>{
   p.m=new T.Matrix4().compose(new T.Vector3(p.X,p.Y,p.Z),new T.Quaternion().setFromEuler(new T.Euler(0,p.ry,p.rz)),new T.Vector3(p.W,p.H,p.D));p.i=i;p.mesh=mesh;
   mesh.setMatrixAt(i,p.m);mesh.setColorAt(i,new T.Color(p.color));
  });mesh.computeBoundingSphere();group.add(mesh);
 }
 const hide=new T.Matrix4().makeTranslation(0,-100,0);
 group.userData.clearView=()=>{
  const dx=camera.position.x-player.x,dz=camera.position.z-player.z,dist=Math.hypot(dx,dz);
  for(const t of villageTrees){
   const x=t.x-player.x,z=t.z-player.z,forward=(dx*x+dz*z)/dist,side=Math.abs(x*dz-z*dx)/dist;
   const hidden=forward>-.45&&forward<dist&&side<t.h*.36+.56&&forward*(camera.position.y-1)/dist<t.h+.45;
   if(hidden===t.hidden)continue;t.hidden=hidden;
   for(let i=t.start;i<t.end;i++){const a=records[i];a.mesh.setMatrixAt(a.i,hidden?hide:a.m);a.mesh.instanceMatrix.needsUpdate=true}
  }
 };
 scenery.userData.woods=group;
 for(let i=0;i<2100;i++){
  let x=rand()*100-50,z=rand()*76-38;
  const d=Math.max(Math.abs(x)-38.8,Math.abs(z)-25.7);
  if(d<.19||d>10||lane(x,z)||built.some(o=>inside(x,z,o,.5)))continue;
  let r=.39+rand()*.83;
  put('leaf',rand()<.2?'#807965':colors[Math.floor(rand()*colors.length)],x,r*.36,z,r*1.3,r*.84,r,0,rand()*6);
 }
 batches.finish();
}
function villageFloor(){
 const rand=rng(92838),cv=document.createElement('canvas');cv.width=3072;cv.height=2560;
 const g=cv.getContext('2d',{willReadFrequently:true});g.scale(cv.width/150,cv.height/132);g.translate(75,66);
 g.fillStyle='#62804a';g.fillRect(-75,-66,150,132);
 function tint(x,z,w,d,col){
  g.save();g.translate(x,z);g.scale(w,d);const grad=g.createRadialGradient(0,0,.16,0,0,1);
  grad.addColorStop(0,col);grad.addColorStop(1,'transparent');g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore();
 }
 for(let k=0;k<1700;k++)tint(rand()*108-54,rand()*84-42,1+rand()*6,1+rand()*5,['#d2ce7055','#8bab4455','#23493355','#9ca85366'][k%4]);
 for(let k=0;k<46000;k++){
  const x=rand()*92-46,z=rand()*66-33;g.fillStyle=k%4?'#cccd743b':'#35491652';
  g.fillRect(x,z,rand()*.14+.034,.067);
 }
 const paths=streets.concat(villageApproaches,[{line:[[34,-1.46],[37.95,-1.4]],width:[2.6,2.85]}]);
 for(const r of portals.values()){
  let p=r.point;if(!p)continue;
  let best=Infinity,end;
  for(const road of streets)for(let i=1;i<road.line.length;i++){
   const [x,z]=road.line[i-1],[X,Z]=road.line[i],dx=X-x,dz=Z-z,t=T.MathUtils.clamp(((p.x-x)*dx+(p.z-z)*dz)/(dx*dx+dz*dz),0,1);
   const d=Math.hypot(p.x-x-dx*t,p.z-z-dz*t);
   if(d<best){best=d;end=[x+dx*t,z+dz*t]}
  }
  if(best<7)paths.push({line:[[p.x,p.z],end],width:[1.55,1.47]});
 }
 for(const l of trailLinks.village)paths.push({line:[[l.x-l.dx*2,l.z-l.dz*2],[l.x+l.dx*13,l.z+l.dz*13]],width:[2.2,1.48]});
 g.lineCap='round';g.lineJoin='round';
 for(const [extra,col] of [[.65,'#a09660'],[.28,'#ac8759'],[0,'#c7ac7b']]){
  for(const {line,width} of paths)for(let i=1;i<line.length;i++){
   g.strokeStyle=col;g.lineWidth=(width[i-1]+width[i])*.5+extra;g.beginPath();g.moveTo(...line[i-1]);g.lineTo(...line[i]);g.stroke();
  }
 }
 const herbs=townBatch(scenery);
 const groundPixels=g.getImageData(0,0,cv.width,cv.height).data;
 for(let j=0;j<420;j++){
  const x=rand()*78-39,z=rand()*52-26;
  if(blocked(x,z,.21)||Math.hypot(x,z)<7.1)continue;
  const px=4*(Math.floor((z+66)*cv.height/132)*cv.width+Math.floor((x+75)*cv.width/150));
  if(groundPixels[px+1]<=groundPixels[px])continue;
  const count=2+Math.floor(rand()*6);
  for(let k=0;k<count;k++){
   const X=x+rand()*.8-.4,Z=z+rand()*.67-.34;
   for(let i=-1;i<2;i++)herbs.add('leaf',k%2?'#819c40':'#638f45',X+.063*i,.071,Z,.048,.12+.083*rand(),.055,-.5*i);
   if(k%3===0)herbs.add('leaf',['#fbaf5c','#ffe5af','#bb9ad9'][j%3],X,.195,Z,.058,.072,.058);
  }
 }
 for(const {line,width} of paths)for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[X,Z]=line[i],dx=X-x,dz=Z-z,len=Math.hypot(dx,dz);
  if(len<.05)continue;
  g.save();g.translate(x,z);g.rotate(Math.atan2(dz,dx));
  for(let t=0;t<len;t+=.38){
   const w=T.MathUtils.lerp(width[i-1],width[i],t/len);
   for(let a=-w*.5+.16+rand()*.15;a<w*.5;a+=.55){
    if(rand()<.19)continue;
    g.fillStyle=['#e1cc9b','#cab389','#d3b88c','#dcc39c'][Math.floor(rand()*4)];
    g.beginPath();g.roundRect(t+rand()*.046,a,.29+rand()*.083,.39+rand()*.12,.077);g.fill();
   }
   for(let side of [-1,1]){
    const a=side*(w*.5+rand()*.52);
    g.fillStyle=rand()<.5?'#8b924c':'#87974e';g.beginPath();g.ellipse(t,a,.23,.13,rand(),0,7);g.fill();
    if(rand()<.36){
     const px=x+(dx*t-dz*a)/len,pz=z+(dz*t+dx*a)/len;
     if(Math.hypot(px,pz)<7.4)continue;
     for(let n=-1;n<=1;n++)herbs.add('leaf','#76963e',px+n*.075,.06,pz,.047,.11+rand()*.09,.062,-n*.65);
     if(rand()<.45)herbs.add('leaf',rand()<.45?'#ffe9a0':'#f2a19f',px,.23,pz,.07,.06,.07);
    }
   }
  }
  g.restore();
 }
 herbs.finish();
 for(const [x,z,w,d] of villageShadows){tint(x,z,w,d,'#20382b90');tint(x+w*.41,z-d*.25,w*1.04,d*.94,'#17352a58')}
 const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;

 const plane=new T.Mesh(new T.PlaneGeometry(150,132),new T.MeshStandardMaterial({map:tex,roughness:1}));
 plane.rotation.x=-Math.PI/2;plane.position.y=-.013;scenery.add(plane);
}


async function growTrees(){
 const coordinates=[[-29.6,6.2],[-25.9,16.6],[-19.3,16.7],[-11.3,17.8],[-7.2,12.4],[-6.1,6.1],[4.8,9.6],[5.9,16.4],[21.5,12.4],[27.7,7.2],
 [-23.9,-6.88],[-15.64,-9.24],[-10.45,-12.9],[-5.2,-6.5],[2.2,-8.9],[8.8,-12],[19.8,-7.6],[27,-10.5],[33.4,7.21],
 [-33,-9],[-32,-14],[-29,-20],[-25,-25],[-21,-26],[-17,-25],[-12,-25],[-7,-27],[0,-28],[9,-29],[16,-26],[21,-26],[33,-27],[41,-16],[41,-9],[43,6],[42,15],[39,22],[31,24],[25,27],[15,28],[7,29],[-4,28],[-10,25],[-24,26],[-31,25],[-40,19],[-43,13],[-43,-4]];
 for(const [i,[x,z]] of coordinates.entries()){
  if(blockers.some(b=>inside(x,z,b,.9)))continue;
  const id=['treeA','treeB','treeC'][i%3],h=(i<19?4.5:5.8)+rand()*1.83;
  rand();placementLog.push({id,x,z,h});
  blocker(x,z,.78,.76,'tree');
  if(i%3!==1)await prop(i%2?'bushA':'bushB',x+(i%2?.94:-.88),z+.72,{span:.95+rand()*.42,turn:rand()*6.2});
 }
 for(const [x,z] of [[-17.1,7.25],[20.28,4.15],[25.8,-11],[-24,1.5],[-33.25,-3.6],[6.8,-6.73],[-11.8,14.7],[28.3,11.9]]){
  await prop('rock',x,z,{span:.53+rand()*.45,turn:rand()*6.2,shadow:true});
  await prop('tuft',x+.46,z+.15,{span:.44+rand()*.23});
 }
}
const bounds={minX:-38.8,maxX:38.3,minZ:-25.6,maxZ:25.7};
function inside(x,z,b,margin){return Math.abs(x-b.x)<b.w/2+margin&&Math.abs(z-b.z)<b.d/2+margin;}
function blocked(x,z,r=.26,room=null){
 const limits=room?.bounds??bounds, solids=room?.blockers??blockers;
 if(room?.walkable&&(!room.walkable(x,z)||!room.walkable(x-r,z)||!room.walkable(x+r,z)||!room.walkable(x,z-r)||!room.walkable(x,z+r)))return true;
 return x<limits.minX||x>limits.maxX||z<limits.minZ||z>limits.maxZ||solids.some(b=>inside(x,z,b,r));
}
function direct(a,b,r=.26,room=null){
 if(blocked(a.x,a.z,r,room)||blocked(b.x,b.z,r,room))return false;
 const dx=b.x-a.x,dz=b.z-a.z;
 if(room?.walkable){
  const n=Math.ceil(Math.hypot(dx,dz)/.35);
  for(let i=1;i<n;i++){const x=a.x+dx*i/n,z=a.z+dz*i/n;if(!room.walkable(x,z)||!room.walkable(x-r,z)||!room.walkable(x+r,z)||!room.walkable(x,z-r)||!room.walkable(x,z+r))return false;}
 }
 for(const rect of room?.blockers??blockers){
  const left=rect.x-rect.w/2-r,right=rect.x+rect.w/2+r;
  const north=rect.z-rect.d/2-r,south=rect.z+rect.d/2+r;
  if(Math.max(a.x,b.x)<=left||Math.min(a.x,b.x)>=right||Math.max(a.z,b.z)<=north||Math.min(a.z,b.z)>=south)continue;
  let low=0,high=1;
  if(Math.abs(dx)>1e-9){
   const x1=(left-a.x)/dx,x2=(right-a.x)/dx;low=Math.max(low,Math.min(x1,x2));high=Math.min(high,Math.max(x1,x2));
  }
  if(Math.abs(dz)>1e-9){
   const z1=(north-a.z)/dz,z2=(south-a.z)/dz;low=Math.max(low,Math.min(z1,z2));high=Math.min(high,Math.max(z1,z2));
  }
  if(low<high)return false;
 }
 return true;
}
const unit=.88;
let navigation;
function makeNavigation(room=null){
 const grid=new Map(),boundsToUse=room?.bounds??bounds, step=room?.unit??unit;
 for(let z=Math.ceil(boundsToUse.minZ/step);z<=Math.floor(boundsToUse.maxZ/step);z++){
  for(let x=Math.ceil(boundsToUse.minX/step);x<=Math.floor(boundsToUse.maxX/step);x++){
   const a=x*step,b=z*step;if(!blocked(a,b,.26,room))grid.set(x+','+z,{x:a,z:b,gx:x,gz:z,links:[]});
  }
 }
 for(const n of grid.values())for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,-1],[-1,1]]){
  const dst=grid.get((n.gx+dx)+','+(n.gz+dz));
  if(dst&&direct(n,dst,.26,room))n.links.push(dst);
 }
 return grid;
}
function nearest(point,room=null){
 const step=room?.unit??unit, map=room?.navigation??navigation;
 const x=Math.round(point.x/step),z=Math.round(point.z/step);
 let match=null,dist=Infinity;
 for(let dz=-2;dz<=2;dz++)for(let dx=-2;dx<=2;dx++){
  const n=map.get((x+dx)+','+(z+dz));if(!n||!direct(point,n,.26,room))continue;
  const d=Math.hypot(n.x-point.x,n.z-point.z);if(d<dist){dist=d;match=n;}
 }
 return match;
}
function route(from,goal,room=null){
 if(blocked(goal.x,goal.z,.26,room))return [];
 if(direct(from,goal,.26,room))return [goal];
 const a=nearest(from,room),b=nearest(goal,room);
 if(!a||!b)return [];
 const open=[{node:a,g:0,parent:null}],best=new Map([[a,0]]);
 const h=n=>Math.hypot(n.x-b.x,n.z-b.z);
 while(open.length){
  let idx=0;
  for(let i=1;i<open.length;i++)if(open[i].g+h(open[i].node)<open[idx].g+h(open[idx].node))idx=i;
  const cur=open.splice(idx,1)[0];
  if(cur.g>best.get(cur.node))continue;
  if(cur.node===b){
   const path=[goal];let n=cur;
   while(n){path.unshift(n.node);n=n.parent;}
   const short=[];let start=from;
   while(path.length){
    let i=path.length-1;
    while(i>0&&!direct(start,path[i],.26,room))i--;
    short.push(path[i]);start=path[i];path.splice(0,i+1);
   }return short;
  }
  for(const p of cur.node.links){
   const cost=cur.g+Math.hypot(p.x-cur.node.x,p.z-cur.node.z);
   if((best.get(p)??Infinity)<=cost)continue;
   best.set(p,cost);open.push({node:p,g:cost,parent:cur});
  }
 }
 return [];
}
function walkableLandmarks(){
 const points=[];
 for(const [x,z] of landmarks){
  if(!blocked(x,z)){points.push({x,z});continue;}
  for(let r=.9;r<4;r+=.85){
   const candidate=[0,1,2,3,4,5,6,7].map(i=>({x:x+Math.cos(i*Math.PI/4)*r,z:z+Math.sin(i*Math.PI/4)*r})).find(p=>!blocked(p.x,p.z));
   if(candidate){points.push(candidate);break;}
  }
 }return points;
}
