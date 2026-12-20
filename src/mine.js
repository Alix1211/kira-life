async function buildMine(id){
 const plan=minePlans[id],main=mineCurve(plan.main),sides=plan.spur.map(mineCurve),paths=[main,...sides];
 const f={id,plan:{...plan,fog:[12,40]},group:new T.Group(),bounds:{minX:-21,maxX:21,minZ:-18,maxZ:18},
  blockers:[],occluders:[],lights:[],animals:[],unit:.68,offset:new T.Vector3(5.1,12.1,9.05),sources:new Map(),paths};
 f.height=(x,z)=>.083*Math.sin(x*.38+z*.22)+.048*Math.cos(x*.68-z*.41)+.027*Math.sin(z*.91);
 f.walkable=(x,z)=>paths.some(p=>withinMine(p,x,z));
 f.group.visible=false;f.group.name=plan.label;
 if(!mineStone)mineStone=ruinStoneTexture('mine-stone').then(tex=>{tex.wrapS=T.RepeatWrapping;tex.wrapT=T.RepeatWrapping;return tex;}).catch(e=>{mineStone=null;throw e;});
 const assets=['d-crates','d-rubble','d-barrel','d-lantern','d-table','d-chest'];
 const [texture]=await Promise.all([mineStone,...assets.map(async k=>{
  const source=await model(k),a=dimensions(source);source.updateWorldMatrix(true,true);
  f.sources.set(k,{scene:source,size:a.size,groundCenter:new T.Vector3(a.center.x,a.box.min.y,a.center.z)});
 })]);
 f.terrain=mineFloor(f,paths,texture);mineWall(f,paths,texture);
 sides.forEach(path=>mineEndCap(f,path));
 if(id==='g03')mineEndCap(f,main);
 mineRail(f,main);
 for(const [part,kind] of plan.stations){
  const p=main.rows[Math.round(part*main.count)];
  mineFrame(f,p);
  if(kind==='yard'){
   const dir=(p.nx*.49+p.nz*.87)>0?-1:1;
   const xx=p.x+p.nx*p.w*.73*dir,zz=p.z+p.nz*p.w*.73*dir;
   const theta=Math.atan2(p.tx,p.tz);
   mineScenery(f,'d-crates',xx,zz,1.01,theta+.15);
   mineScenery(f,'d-barrel',xx-p.tx*.91,zz-p.tz*.91,.74,theta-.22);
  }
 }
 for(const link of trailLinks[id])mineEndFrame(f,link,main);
 for(const [i,part] of [ .28,.50,.65,.86 ].entries()){
  const p=main.rows[Math.round(part*main.count)];
  mineMinerals(f,p,215+i*77+(id.charCodeAt(2)-48)*936,id==='g03'?10:13);
  const sign=(p.nx*.49+p.nz*.87)>0?-1:1;
  mineScenery(f,'d-rubble',p.x+p.nx*(p.w-.3)*sign,p.z+p.nz*(p.w-.3)*sign,.75+i*.08,i*.84);
 }
 for(const [k,path] of sides.entries()){
  const p=path.rows[Math.round(path.count*.77)],end=path.rows[path.count-4];
  mineMinerals(f,p,300+k*193,id==='g03'?9:12);mineLamp(f,p.x,1.90,p.z,plan.lamp,10.6);
  mineScenery(f,k===0?'d-crates':'d-rubble',end.x+end.nx*.72,end.z+end.nz*.72,1.12,k*.62-.17);
  mineScenery(f,'d-lantern',end.x-end.nx*.74,end.z-end.nz*.74,.12,0);
 }
 if(id==='g03'){
  const p=main.rows[main.count-7];
  const dir=(p.nx*.49+p.nz*.87)>0?-1:1;
  mineScenery(f,'d-table',p.x+p.nx*1.34*dir,p.z+p.nz*1.34*dir,1.52,Math.atan2(p.tx,p.tz));
  mineLamp(f,p.x,2.68,p.z,plan.lamp,22);
 }
 f.navigation=makeNavigation(f);
 fieldRoot.add(f.group);fields.set(id,f);return f;
}

// Point-light count is part of Three.js's shader program key. Keep the same
// render lights while moving and use the authored fixtures as data sources.
const undergroundLighting=new T.Group();
undergroundLighting.name='Underground point lights';
undergroundLighting.visible=false;
scene.add(undergroundLighting);
const lampSlots=Array.from({length:6},()=>{
 const light=new T.PointLight('#ffffff',0,10,1.7);
 undergroundLighting.add(light);
 return {light,source:null,selected:false};
});
function lampIntensity(source,x,z){
 const distance=Math.hypot(source.position.x-x,source.position.z-z);
 return source.intensity*(1-T.MathUtils.smoothstep(distance,8.6,13.1));
}
function setLampSource(slot,source){
 slot.source=source;
 slot.light.position.copy(source.position);
 slot.light.color.copy(source.color);
 slot.light.distance=source.distance;
 slot.light.decay=source.decay;
}
function refreshUndergroundLighting(field,x,z,dt,entering=false){
 const sources=field?.lights;
 if(entering){
  undergroundLighting.visible=!!sources?.length;
  for(const slot of lampSlots){slot.source=null;slot.light.intensity=0;}
 }
 if(!sources?.length)return;
 const candidates=[];
 for(const source of sources){
  const intensity=lampIntensity(source,x,z);
  if(intensity>.045){
   const d2=(source.position.x-x)**2+(source.position.z-z)**2;
   const retained=lampSlots.some(slot=>slot.source===source);
   candidates.push({source,d2:d2-(retained?4:0)});
  }
 }
 candidates.sort((a,b)=>a.d2-b.d2);
 const wanted=candidates.slice(0,lampSlots.length).map(c=>c.source);
 for(const slot of lampSlots){
  slot.selected=slot.source!==null&&wanted.includes(slot.source);
  const target=slot.selected?lampIntensity(slot.source,x,z):0;
  slot.light.intensity=entering?target:T.MathUtils.damp(slot.light.intensity,target,12,dt);
  if(!slot.selected&&slot.light.intensity<.05){slot.source=null;slot.light.intensity=0;}
 }
 for(const source of wanted){
  if(lampSlots.some(slot=>slot.source===source))continue;
  const slot=lampSlots.find(slot=>slot.source===null);
  if(!slot)break;
  setLampSource(slot,source);
  const target=lampIntensity(source,x,z);
  slot.light.intensity=entering?target:T.MathUtils.damp(0,target,12,dt);
 }
}

Object.assign(fieldPlans,{
 shadePath:{
  label:'그늘숲 산책로',w:50,d:40,seed:2138,sky:'#9db0a2',fog:[19,62],
  offset:[8.6,17.8,13.7],canopy:.74,palette:['#4f6948','#71885c','#9ca578'],ochre:['#737654','#948d69','#b1a17b'],
  paths:[
   {width:1.56,line:[[-28,7.2],[-22,7.2],[-17.4,8.2],[-12,8.4],[-7,5.55],[-3.5,4],[3.5,4],[9,4],[13,2],[19,2.8],[28,2.8]]},
   {width:1.06,line:[[11.1,2.85],[7.2,-1.1],[5.4,-6.1],[3.15,-9.4],[.9,-12.7],[3.6,-16.2],[7.8,-18],[8,-23]]},
   {width:.88,line:[[-12,8.4],[-12.1,2.35],[-10.55,-2.75],[-7.8,-7.1],[-4.5,-9.2],[-.90,-10.45],[1.9,-10.45],[4.27,-8.2]]}
  ],
  clearings:[[-10,5,5.2],[6.6,4.6,5.3],[13,-6.7,6.3]],
  stoneGroups:[[-19,-1.8,5],[-8,1.2,3],[12.9,-7.7,5],[16.5,5.4,5],[5.1,-15,4]],
  wood:[[-17.3,3.8,2.94,-.57],[12.2,7.2,2.23,.4],[-9.7,-8.2,2.47,1.34]],
  featured:[[-18.1,2.1,8.5,'birch'],[-13.6,5.1,9.2,'oldOak'],[9.8,8.9,7.6,'birch'],[8.65,-6.25,8.4,'treeC'],[18.5,-1.7,8.9,'oldOak']],
  stream:{bridges:[{z:4,width:2.75},{z:-10.45,width:2.05}]}
 },
 shadeHunt:{
  label:'그늘숲 수렵지',w:55,d:45,seed:8293,sky:'#acb5a0',fog:[24,70],
  offset:[8.8,18.8,15.3],canopy:.52,palette:['#56664b','#83965c','#b7b17a'],ochre:['#857854','#a48e66','#bdab7a'],
  paths:[
   {width:1.55,line:[[-31,-4.2],[-24,-4.2],[-20,-3.8],[-16,.6],[-10,3.7],[-4,4],[3,2],[9,-1.7],[15,-3.4],[19.2,.9],[18.3,7.4],[12.6,11.5],[5,12],[-2,10.7],[-8,8.4],[-10,3.7]]},
   {width:.9,line:[[-16,.6],[-12,-4.3],[-5.5,-8.1],[2.6,-8.2],[8.4,-5.3],[12,-2.6]]},
   {width:.86,line:[[5,12],[5.7,16.9],[10.3,18.6],[15.0,15.9],[16.1,10.4]]}
  ],
  clearings:[[-11,-1.65,8.3],[.5,3,12.8],[12.5,3.7,10.1],[2.5,-9.6,6.8]],
  stoneGroups:[[-20,1.2,4],[-11.5,-12,4],[-4.8,-2,4],[11.2,-7,4],[21.1,2.5,5],[8.9,16.7,6]],
  wood:[[-18.9,1.45,3.9,-.76],[5.7,-6.5,2.65,-.54],[18.8,11.1,3.1,1.43]],
  featured:[[-14.5,-5.0,7.2,'oldOak'],[-8,9.5,7.7,'birch'],[12.8,-8.6,7.1,'oldOak'],[17.1,9.9,7.8,'treeC']],
  rises:[[8.7,13.9,12.8,1.41],[-12.9,-9.5,10.0,.91],[-13.5,15.9,8.2,1.17]]
 },
 shadeDepth:{
  label:'그늘숲 깊은 숲',w:40,d:35,seed:5523,sky:'#6f8e80',fog:[10,46],
  offset:[7.0,15.4,12.1],canopy:.96,palette:['#354c41','#50705a','#718568'],ochre:['#64664d','#807b5e','#9d9070'],
  paths:[
   {width:1.14,line:[[7.6,21],[7.6,15.5],[9.1,11.5],[7.2,7.4],[2.6,4.5],[-3.1,3.2],[-8.55,-.55],[-7.6,-5.75],[-3.9,-9.3],[2.1,-9.8],[6,-11.9],[9.6,-13.4]]},
   {width:.76,line:[[-8.55,-.55],[-13.2,-.35],[-15.3,3.7],[-13.8,7.2],[-9.2,9.2],[-4.4,8.9],[.8,6.6],[2.6,4.5]]}
  ],
  clearings:[[7.6,13.5,3.35],[-8,-2.3,3.4],[10.4,-12.5,4.5]],
  stoneGroups:[[13.1,5.3,6],[-12.35,7.5,5],[-11.3,-7.65,6],[1.1,-5.6,5],[8.2,-7.8,4],[13,-12.7,4]],
  wood:[[3.8,11.7,3.8,-.64],[-4.4,-2.9,3.2,.27],[-12.2,3.65,2.45,.71],[7.2,-9.1,3.3,-.61]],
  featured:[[11.6,9.55,10.1,'treeC'],[3.15,7.45,10.2,'oldOak'],[-5.35,6.1,8.7,'treeA'],[-9.35,-4.1,10.85,'oldOak'],[-.85,-6.0,9.85,'treeC'],[11.9,-11.2,11.8,'oldOak'],[10.8,-15.2,8.6,'treeC']],
  rises:[[11.4,-12,7.45,1.56],[-12.6,-10.8,8.10,1.45],[13.0,5.9,6.5,1.21]]
 }
});
const outerHuntRoad=fieldPlans.outer.paths[0];
const huntBranch=outerHuntRoad.line.splice(7);
fieldPlans.outer.paths.push({width:1.19,line:[[4.2,.1],...huntBranch]});
outerHuntRoad.line.push([6.65,-4.3],[8.65,-9.05],[10.50,-14.3],[11.0,-22.5]);
trailLinks.outer.push({to:'shadePath',x:10.92,z:-19.21,dx:0,dz:-1,width:1.39,sign:[8.2,-16.7]});
Object.assign(trailLabel,{shadePath:'그늘숲',shadeHunt:'그늘숲 수렵지',shadeDepth:'깊은 숲'});
Object.assign(trailLinks,{
 shadePath:[
  {to:'outer',x:-24.30,z:7.28,dx:-1,dz:0,width:1.43,sign:[-22.55,9.5]},
  {to:'shadeHunt',x:24.27,z:2.8,dx:1,dz:0,width:1.37,sign:[21.9,5.03]},
  {to:'shadeDepth',x:7.91,z:-19.22,dx:0,dz:-1,width:1.15,sign:[5.75,-17.95]}
 ],
 shadeHunt:[{to:'shadePath',x:-26.66,z:-4.22,dx:-1,dz:0,width:1.40,sign:[-24.15,-6.2]}],
 shadeDepth:[{to:'shadePath',x:7.62,z:16.74,dx:0,dz:1,width:1.10,sign:[5.70,14.69]}]
});
function creekX(z){return 1.15*Math.sin(z*.15-.22)+.61*Math.sin(z*.34+.35);}
function creekRadius(z){return 1.13+.20*Math.sin(z*.16-.31);}
function bridgeAt(stream,z){return stream.bridges.find(b=>Math.abs(b.z-z)<=b.width/2);}
function creekLand(p,x,z,ground){
 const d=Math.abs(x-creekX(z))/creekRadius(z);
 const channel=T.MathUtils.lerp(-.88,ground,T.MathUtils.smoothstep(d,.56,1.65));
 if(bridgeAt(p.stream,z)&&d<=1.53)return Math.max(channel,.100-.004*d);
 return channel;
}
function shapeShadeStream(f){
 const {stream}=f.plan,positions=[],colors=[],indices=[];
 const a=new T.Color('#557f80'),b=new T.Color('#759b8c'),tint=new T.Color();
 for(let i=0;i<=110;i++){
  const z=-27+i*.49,x=creekX(z),r=creekRadius(z);
  for(let j=0;j<=4;j++){
   const edge=(j-2)/2;
   positions.push(x+edge*r*1.23,-.206,z);
   tint.copy(a).lerp(b,.25+.42*edge**2+.09*Math.sin(i*.28+j));
   colors.push(tint.r,tint.g,tint.b);
   if(i&&j){const k=i*5+j;indices.push(k-6,k-1,k-5,k-5,k-1,k);}
  }
 }
 const water=mineGeometry(positions,indices,colors);
 mineMesh(f,'그늘숲 개울',water,new T.MeshStandardMaterial({vertexColors:true,roughness:.35,metalness:.16,side:T.DoubleSide}));
 const plankColors=['#8e7757','#887053','#977b5b','#937958','#877158'];
 for(const b of stream.bridges){
  const center=creekX(b.z),y=.105,len=4.56,n=Math.ceil(len/.25);
  for(let i=0;i<n;i++){
   const x=center-len/2+(i+.5)*len/n;
   box(f.group,plankColors[i%plankColors.length],len/n-.014,.09,b.width+.06,x,y,b.z);
  }
  for(const side of [-1,1]){
   const z=b.z+side*(b.width/2+.11);
   box(f.group,'#645440',len+.10,.14,.13,center,y-.035,z);
   box(f.group,'#786649',len+.10,.105,.10,center,y+.49,z);
   for(const x of [center-len*.43,center,center+len*.43])box(f.group,'#67533e',.132,.59,.135,x,y+.24,z);
   f.blockers.push({x:center,z,w:len,d:.105,key:'bridge rail'});
  }
 }
 // Rock and reed silhouettes mark the bank without narrowing the bridge approaches.
 for(const [z,side,span] of [[-15.4,-1,.85],[-13.65,1,.72],[-7.15,1,.91],[-3.75,-1,1.02],[-.5,1,.79],[7.55,-1,1.03],[11.3,1,.73],[14.9,-1,.97],[17.1,1,.66]]){
  const x=creekX(z)+side*(creekRadius(z)*1.62);
  fieldProp(f,'forestBoulder',x,z,{span,turn:z*.27,shade:1.24,solid:[span*.66,span*.59]});
  fieldProp(f,'fernBush',x+side*.4,z+.52,{span:.54,turn:z*.68});
 }
}
function shadeLandmarks(f){
 if(f.id==='shadePath')shapeShadeStream(f);
 const rocks=f.id==='shadeHunt'?[[2.5,-1.7,2.32,.42],[3.8,-2.63,1.52,.31],[.65,-2.8,1.23,1.02],[10.1,9.7,1.65,.74]]:
  f.id==='shadeDepth'?[[-11.1,-4.2,2.02,.33],[-12.65,-4.85,1.66,.77],[12.85,6.3,2.22,.14],[13.9,4.9,1.39,-.73],[6.34,-8.3,2.1,1.18],[7.8,-7.7,1.53,.48]]:[];
 for(const [x,z,span,turn] of rocks)
  fieldProp(f,'forestBoulder',x,z,{span,turn,shade:1.24,solid:[span*.55,span*.50]});
}

Object.assign(fieldPlans,{
 farm:{label:'햇살 농지',w:50,d:40,seed:2384,sky:'#b0c4ac',fog:[23,70],offset:[9.3,18.2,14.9],canopy:.42,
  palette:['#678049','#8ba05a','#bab678'],ochre:['#8b7654','#a39265','#c9b686'],
  paths:[
   {width:1.56,line:[[28,5.2],[21,5.2],[15.3,6.5],[7.1,6.5],[.7,3.6],[-6.6,3.25],[-12,1.6],[-17.8,-3.1],[-20.4,-10.3]]},
   {width:1.10,line:[[15.3,6.5],[13.6,1.4],[11.3,-4.65],[8.2,-9.4],[3,-13.1],[-3.8,-13.2],[-11.7,-9.4],[-17.8,-3.1]]},
   {width:1.03,line:[[4.65,5.25],[4.65,11.9],[.76,15.25],[-7.25,15.1],[-9.2,9.2],[-6.6,3.25]]}
  ],
  clearings:[[-5,-5.9,16.6],[9,7,9.8],[3,13.25,9.5]],stoneGroups:[[-20.2,9.75,4],[14,-11.75,4],[20,-6.7,3],[-21,-13.8,5]],
  wood:[[-19.4,6.4,2.6,.79],[18.9,-12.4,2.3,-.71]],featured:[[-17.6,4.8,7.3,'oldOak'],[-16.3,-14.5,7.9,'birch'],[13.8,11.1,7.5,'oldOak'],[16.9,-6.05,7.15,'treeC']],
  rises:[[18,-11,12,.77],[-21,-11,9,.83]],specialSources:['homeGreenB','woodFence','crate','barrel','basket','cart','well','bench']
 },
 river:{label:'은물내',w:65,d:45,seed:6453,sky:'#a7bcb0',fog:[24,76],offset:[9.0,19.5,15.0],canopy:.53,
  palette:['#597752','#829d63','#a6aa75'],ochre:['#857658','#ab9a70','#c8b792'],
  paths:[
   {width:1.54,line:[[-14,-26],[-14,-20],[-14.8,-14.1],[-11.4,-8.1],[-9.2,-1.25],[-6.05,1.9],[-3.85,3.3],[5.80,3.3],[9.9,5.35],[12.4,10.1],[13.5,15.9],[13.9,25]]},
   {width:1.00,line:[[-14.8,-14.1],[-8.9,-14],[-5.15,-12.3],[-2.2,-10.5],[4.1,-10.5],[10.8,-10.2],[16.3,-5.4],[15.2,-.8],[9.9,5.35]]},
   {width:1.08,line:[[-9.2,-1.25],[-12.1,6.15],[-16.7,9.65],[-21.0,8.6],[-23.4,4.5]]}
  ],
  clearings:[[-9.9,-10.6,9.1],[-13,3.6,8.3],[8.1,-8.05,7.5],[14.2,7.2,9.2],[13.7,17.35,6.8]],
  stoneGroups:[[-23,-5.7,5],[-9.95,-11.2,3],[-12.9,7.4,4],[17.1,-3.3,6],[20,6.8,5],[-3,16,5]],
  wood:[[-18.65,-3.2,3.4,.69],[15.7,-9.45,3.20,-.63],[18.6,9.6,3.71,.83]],
  featured:[[-17.1,-13.65,8.5,'birch'],[-10.3,-5.2,8.2,'oldOak'],[-12.95,13.25,8.8,'oldOak'],[13.6,-13.4,7.5,'treeC'],[16.8,2.6,8.6,'birch'],[10.4,14.0,7.65,'oldOak']],
  waterType:'river',crossings:[{z:-10.5,w:2.15},{z:3.3,w:2.85}],rises:[[-22,-14,14,1.25],[19,10,13,.75]],
  specialSources:['barrel','crate','bench','basket']
 },
 lake:{label:'달그림자 호수',w:70,d:55,seed:10944,sky:'#9ab4b1',fog:[24,81],offset:[10.1,20.3,15.6],canopy:.58,
  palette:['#506a58','#738c6a','#a1aa7f'],ochre:['#7d795c','#9c9672','#b8ad89'],
  paths:[
   {width:1.46,line:[[-38,14.2],[-31.5,14.2],[-27,11.6],[-23.9,7.5],[-22.7,1.6],[-21.75,-3.1],[-22.0,-9.3],[-16.1,-14.7],[-11.35,-18.1],[-1.35,-19.85],[9.2,-20.0],[18.35,-17.2],[23.3,-10.7],[28,-6.5]]},
   {width:1.13,line:[[-27,11.6],[-23.0,15.6],[-16,19.3],[-8.15,21.5],[.3,22.0],[8.85,20.85],[17.1,18],[23.75,13.9],[28.5,8.5],[29.3,1.4],[28,-6.5]]},
   {width:1.04,line:[[-22.7,1.6],[-19.95,1.6],[-17.0,1.6],[-13.35,1.6]]},
   {width:.90,line:[[8.85,20.85],[8.25,17.8],[8.25,14.55],[8.25,10.85]]}
  ],
  clearings:[[-22.3,2.9,10.4],[-25,12.35,6.2],[-9.65,-17.8,6.3],[8.15,19.5,7.1],[24.2,-16.5,8.3]],
  stoneGroups:[[-28.6,8.1,4],[-22.25,-7.35,5],[-13.9,-15.9,3],[-10.5,19.5,6],[13.8,-19,5],[27.2,9.65,5]],
  wood:[[-25.0,-8.8,3.4,-.46],[-6.4,19.8,3.22,.76],[25.1,-13.65,3.7,-.23]],
  featured:[[-27.8,5.65,8.1,'oldOak'],[-26.1,-5.2,9.55,'birch'],[-20.75,-14.35,8.8,'treeC'],[-10.5,22.9,7.95,'birch'],[13.85,21.65,8.2,'oldOak'],[26,3.0,8.25,'treeC'],[26.3,-14.9,8.55,'oldOak']],
  waterType:'lake',shore:[4.2,-1.4,20,14.3],docks:[{axis:'x',a:-22.6,b:-12.9,c:1.6,w:2.4},{axis:'z',a:10.50,b:19.0,c:8.25,w:2.17}],
  rises:[[-27.5,-12.3,13,1.32],[23.5,20.35,11,1.30],[22.4,-20.8,10,1.26]],specialSources:['barrel','crate','bench','basket']
 }
});
const farmGate={to:'farm',x:-38.05,z:-1.5,dx:-1,dz:0,width:1.27,depth:1.1,sign:[-35.7,-3.1]};
const riverGate={to:'river',x:16.0,z:24.86,dx:0,dz:1,width:1.33,depth:1.15,sign:[17.74,22.9]};
trailLinks.village.push(farmGate,riverGate);
Object.assign(trailLabel,{farm:'햇살 농지',river:'은물내',lake:'달그림자 호수'});
Object.assign(trailLinks,{
 farm:[{to:'village',x:24.28,z:5.2,dx:1,dz:0,width:1.36,sign:[21.95,2.9]}],
 river:[{to:'village',x:-14.03,z:-21.73,dx:0,dz:-1,width:1.36,sign:[-16.15,-19.1]},
        {to:'lake',x:13.88,z:21.78,dx:0,dz:1,width:1.36,sign:[15.9,19.2]}],
 lake:[{to:'river',x:-34.30,z:14.22,dx:-1,dz:0,width:1.40,sign:[-31.65,16.18]}]
});
function putVillageWatersideExits(){
 road({line:[[-32.1,1.7],[-34.1,.6],[-36.4,-1.3],[-39.0,-1.52]],width:[2.8,2.65,2.66,2.67]},'#b8a786',.0047);
 trailSign(scenery,()=>0,farmGate);trailSign(scenery,()=>0,riverGate);
}
function riverX(z){return 1.10+2.20*Math.sin(z*.15+.18)+.61*Math.sin(z*.31-.21);}
function riverR(z){return 2.11+.70*(.5+.5*Math.cos(z*.235+.49))+.27*Math.sin(z*.15);}
function waterCrossing(p,x,z){
 if(p.waterType==='river')return p.crossings.find(b=>Math.abs(z-b.z)<=b.w/2&&Math.abs(x-riverX(b.z))<riverR(b.z)+1.9);
 return p.docks.find(b=>{
  const along=b.axis==='x'?x:z,across=b.axis==='x'?z:x;
  return along>=b.a-.055&&along<=b.b+.055&&Math.abs(across-b.c)<=b.w/2;
 });
}
function wetDistance(p,x,z){
 return p.waterType==='river'?Math.abs(x-riverX(z))/riverR(z):pondDistance(p.shore,x,z);
}
function watersideHeight(p,x,z,ground){
 const r=wetDistance(p,x,z),level=T.MathUtils.lerp(-1.21,ground,T.MathUtils.smoothstep(r,.73,1.27));
 return waterCrossing(p,x,z)?Math.max(level,.25):level;
}
function watersideLand(p,x,z){return wetDistance(p,x,z)>1.04||!!waterCrossing(p,x,z);}
function placedInField(f,id,x,z,span,angle=0,solid=false,y=f.height(x,z)){
 const {scene:source,size,groundCenter}=f.sources.get(id);
 const node=new T.Group(),copy=source.clone(true),scale=span/Math.max(size.x,size.z);
 copy.position.sub(groundCenter);node.add(copy);node.position.set(x,y,z);node.rotation.y=angle;node.scale.setScalar(scale);f.group.add(node);
 node.name=id;
 const a=dimensions(node).size;
 if(solid)f.blockers.push({x,z,w:a.x*.83,d:a.z*.81,key:id});
 if(a.y>.42)shadow(x,z,a.x*1.25,a.z*1.31,0,f.height(x,z)+.024,f.group);
 return node;
}
function fieldFence(f,axis,at,start,end){
 const n=Math.ceil((end-start)/2.2),piece=(end-start)/n;
 const source=f.sources.get('woodFence').size,align=source.z>source.x?Math.PI/2:0;
 for(let i=0;i<n;i++){
  const p=start+(i+.5)*piece;
  placedInField(f,'woodFence',axis==='x'?p:at,axis==='x'?at:p,piece,align+(axis==='x'?0:Math.PI/2),true);
 }
}
function cropBed(f,x,z,w,d,ridges){
 const colors=['#67513c','#745b40','#826749','#6d573f'];
 const y=f.height(x,z)+.014;
 // The small plots sit on surveyed yard grade, with ridges individual to each bed.
 const base=box(f.group,'#7a644b',w,.095,d,x,y+.039,z);base.name='경작지 바닥';
 for(let i=0;i<ridges;i++){
  const ridge=box(f.group,colors[i%colors.length],w/ridges*.81,.10,d-.11,x-w/2+(i+.5)*w/ridges,y+.097,z);
  ridge.name='밭고랑';
 }
}
function farmscape(f){
 const prop=(id,x,z,span,angle=0,solid=false)=>placedInField(f,id,x,z,span,angle,solid);
 const garden={x:2.9,z:11.4};
 signBoard('키라의 밭','#72734b',7.45,9.23,.25,f.group,f.height(7.45,9.23),.69);
 for(let q=0;q<3;q++)for(let row=0;row<2;row++)
  cropBed(f,garden.x-2.1+q*2.1,garden.z-1.3+row*2.35,1.76,1.83,4);
 fieldFence(f,'x',7.65,-1.6,4.8);fieldFence(f,'x',15.75,-1.6,7.3);
 fieldFence(f,'z',-1.6,7.65,15.75);fieldFence(f,'z',7.3,11.25,15.75);
 prop('crate',6.34,12.64,.64,.09,true);prop('barrel',5.66,14.64,.56,.17,true);

 const center={x:-9.35,z:-6.1};
 signBoard('빌마의 농장','#68734a',-13.5,-.02,.1,f.group,f.height(-13.5,-.02),.77);
 for(let q=0;q<4;q++){
  const x=center.x-4.66+q*3.10;
  cropBed(f,x,center.z,2.48,6.26,6);
  if(q===1||q===3){
   for(const [i,dx] of [-.72,.06,.81].entries())for(let j=0;j<8;j++){
    const px=x+dx+.045*Math.sin(j*2.12+i),pz=center.z-2.62+j*.74;
    placedInField(f,q===1?'forestLeaves':'tuft',px,pz,.42+.04*Math.sin(j*1.65),i*.57,false,f.height(px,pz)+.15);
   }
  }
 }
 fieldFence(f,'x',-10.23,-16.4,-1.7);fieldFence(f,'x',-1.89,-16.4,-12.1);fieldFence(f,'x',-1.89,-8.5,-1.7);
 fieldFence(f,'z',-16.4,-10.23,-1.89);
 prop('homeGreenB',1.92,-7.53,6.3,-.13,true);
 prop('cart',5.8,-4.43,2.0,.18,true);
 prop('crate',4.65,-5.61,.80,.27,true);prop('crate',5.12,-6.45,.84,-.24,true);
 prop('basket',-2.45,-1.01,.64,.39);prop('barrel',-1.63,-1.19,.68,.23,true);
 prop('well',-.35,5.86,2.8,0,true);prop('bench',-2.8,5.55,1.65,0,true);
}
function makeWaterDeck(f,dock,h=.263){
 const drawPlanks=['#907961','#9e8261','#a98b69','#967d5d','#9d8565','#89735b'];
 const len=dock.b-dock.a,count=Math.ceil(len/.255);
 const axisX=dock.axis==='x';
 const point=(a,c)=>axisX?[a,c]:[c,a];
 for(let i=0;i<count;i++){
  const [x,z]=point(dock.a+(i+.5)*len/count,dock.c);
  const plank=box(f.group,drawPlanks[i%drawPlanks.length],axisX?len/count-.012:dock.w,.084,axisX?dock.w:len/count-.012,x,h-.031,z);
  plank.name='물가 나무 데크';
 }
 const mid=(dock.a+dock.b)/2;
 for(const side of [-1,1]){
  const c=dock.c+side*(dock.w/2-.035);
  const [mx,mz]=point(mid,c);
  box(f.group,'#695541',axisX?len:.13,.14,axisX?.13:len,mx,h-.11,mz);
  const posts=Math.ceil(len/2.55);
  for(let j=0;j<=posts;j++){
   const [x,z]=point(dock.a+.16+j*(len-.32)/posts,c),bottom=-.83;
   box(f.group,'#735b44',.16,h+.22-bottom,.16,x,(h+.22+bottom)/2,z);
  }
  if(dock.rail){
   box(f.group,'#81674b',axisX?len:.095,.105,axisX?.095:len,mx,h+.235,mz);
   f.blockers.push({x:mx,z:mz,w:axisX?len:.094,d:axisX?.094:len,key:'bridge rail'});
  }
 }
}
function waterMarks(f,y,marks){
 const coords=[],faces=[];
 for(const [x,z,w,a] of marks){
  if(wetDistance(f.plan,x,z)>.95)continue;
  const dx=Math.cos(a),dz=Math.sin(a),cross=.020+w*.015,k=coords.length/3;
  for(const [u,v] of [[-.5,0],[-.22,-1],[.37,-.75],[.51,0],[.20,.62],[-.17,.78]])
   coords.push(x+u*w*dx-v*cross*dz,y,z+u*w*dz+v*cross*dx);
  faces.push(k,k+1,k+5,k+5,k+1,k+2,k+5,k+2,k+4,k+4,k+2,k+3);
 }
 mineMesh(f,'수면 잔물결',mineGeometry(coords,faces),new T.MeshStandardMaterial({color:'#a7c7b8',roughness:.42,side:T.DoubleSide}));
}
function riverSurface(f){
 const vs=[],colors=[],ix=[],marks=[],random=rng(1770);
 const deep=new T.Color('#23636a'),shore=new T.Color('#7ebfa4'),c=new T.Color();
 for(let i=0;i<=133;i++){
  const z=-32+i*.48,x=riverX(z),radius=riverR(z);
  for(let j=0;j<=8;j++){
   const s=(j-4)/4;
   vs.push(x+s*radius*1.14,-.193,z);
   c.copy(deep).lerp(shore,.17+.49*Math.pow(Math.abs(s),1.6)+.12*Math.sin(i*.19+j*.67));
   colors.push(c.r,c.g,c.b);
   if(i&&j){const k=i*9+j;ix.push(k-10,k-1,k-9,k-9,k-1,k);}
  }
  if(i%3===0&&i>14&&i<120)marks.push([x+(random()-.5)*radius*.97,z,.28+random()*.65,.18+random()*.31]);
 }
 mineMesh(f,'은물내 수면',mineGeometry(vs,ix,colors),new T.MeshStandardMaterial({vertexColors:true,roughness:.29,metalness:.09,side:T.DoubleSide}));
 waterMarks(f,-.186,marks);
 for(const bridge of f.plan.crossings){
  const x=riverX(bridge.z),radius=riverR(bridge.z);
  makeWaterDeck(f,{axis:'x',a:x-radius-1.6,b:x+radius+1.6,c:bridge.z,w:bridge.w,rail:true});
 }
}
function lakeSurface(f){
 const [cx,cz,rx,rz]=f.plan.shore,vs=[],colors=[],ix=[],marks=[],random=rng(799);
 const deep=new T.Color('#285379'),shore=new T.Color('#69bdb6'),c=new T.Color();
 const radial=8,steps=96;
 for(let r=0;r<=radial;r++)for(let j=0;j<=steps;j++){
  const a=j/steps*Math.PI*2,ratio=r/radial,shape=1+.077*Math.sin(a*3+.9)+.044*Math.cos(a*5-.5);
  const x=cx+Math.cos(a)*rx*shape*ratio*1.15,z=cz+Math.sin(a)*rz*shape*ratio*1.15;
  vs.push(x,-.192,z);c.copy(deep).lerp(shore,.16+.57*ratio**2+.064*Math.sin(a*8+ratio*3));
  colors.push(c.r,c.g,c.b);
  if(r&&j){const k=r*(steps+1)+j,m=k-steps-1;ix.push(m-1,m,k-1,k-1,m,k);}
  if(r>=2&&r<=7&&j%7===0)marks.push([x,z,.33+random()*.81,.08+random()*.23]);
 }
 mineMesh(f,'달그림자 호수 수면',mineGeometry(vs,ix,colors),new T.MeshStandardMaterial({vertexColors:true,roughness:.27,metalness:.08,side:T.DoubleSide}));
 waterMarks(f,-.185,marks);
 for(const dock of f.plan.docks)makeWaterDeck(f,dock);
}
function watersideLandmarks(f){
 if(f.id==='farm'){farmscape(f);return;}
 if(!f.plan.waterType)return;
 if(f.id==='river'){
  riverSurface(f);
  for(const [id,x,z,span,rot] of [['bench',-7.8,5.4,1.76,-.22],['basket',-6.7,5.8,.62,.4],['barrel',8.6,-11.8,.78,.12],['crate',8.8,-12.6,.73,-.08]])
   placedInField(f,id,x,z,span,rot,id!=='basket');
 }else{
  lakeSurface(f);
  for(const [id,x,z,span,rot] of [['bench',-21.92,3.73,1.67,1.57],['barrel',-21.41,-.28,.68,.3],['crate',-22.28,-.42,.84,.15],['basket',9.95,18.96,.68,.1]])
   placedInField(f,id,x,z,span,rot,id!=='basket');
 }
 const bank=randomBankPlants(f.plan);
 for(const [x,z,s,angle] of bank)fieldProp(f,'forestGrass',x,z,{span:s,turn:angle});
}
function randomBankPlants(p){
 const rand=rng(p.seed+852),bank=[];
 for(let i=0;i<(p.waterType==='lake'?115:108);i++){
  let x,z;
  if(p.waterType==='river'){
   z=(rand()-.5)*p.d;x=riverX(z)+(rand()>.5?-1:1)*riverR(z)*(1.13+rand()*.29);
  }else{
   const [cx,cz,rx,rz]=p.shore,a=rand()*Math.PI*2,r=1.17+rand()*.11;
   x=cx+Math.cos(a)*rx*r;z=cz+Math.sin(a)*rz*r;
  }
  if(wetDistance(p,x,z)<1.08||waterCrossing(p,x,z)||nearestTrail(p,x,z)<.86)continue;
  bank.push([x,z,.30+rand()*.49,rand()*Math.PI*2]);
 }
 return bank;
}

