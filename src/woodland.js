// Reusable vertex-coloured plants. No textures or per-blade scene nodes.
const woodlandShapes=new Map()
const woodlandPaint=new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide,flatShading:true})
function plantGeometry(kind){
 if(woodlandShapes.has(kind))return woodlandShapes.get(kind)
 const xyz=[],rgb=[],r=rng(837+kind.length*9),tau=Math.PI*2
 function tri(a,b,c,tone,light=1){
  const v=new T.Color(tone).multiplyScalar(light)
  xyz.push(...a,...b,...c)
  for(let i=0;i<3;i++)rgb.push(v.r,v.g,v.b)
 }
 // A folded blade or petal, anchored at its stalk.
 function leaf(x,y,z,a,len,h,w,tone){
  const s=Math.sin(a),c=Math.cos(a),base=[x,y,z],tip=[x+s*len,y+h,z+c*len]
  const mx=x+s*len*.53,my=y+h*.62+len*.13,mz=z+c*len*.53
  const l=[mx-c*w,my,mz+s*w],b=[mx+c*w,my,mz-s*w]
  tri(base,l,b,tone,.82);tri(l,tip,b,tone,1.16)
 }
 function stem(x,y,z,dx,h,dz,w,tone){
  const top=[x+dx,y+h,z+dz]
  for(const [u,v] of [[w,0],[0,w]]){
   const a=[x-u,y,z-v],b=[x+u,y,z+v],c=[top[0]+u*.55,top[1],top[2]+v*.55],d=[top[0]-u*.55,top[1],top[2]-v*.55]
   tri(a,b,c,tone);tri(a,c,d,tone)
  }
 }
 function crown(x,y,z,w,h,color){
  const top=[x,y+h,z],low=[x,y-h*.83,z],loop=[]
  for(let i=0;i<7;i++)loop.push([x+Math.sin(i*tau/7)*w,y+(r()-.5)*h*.51,z+Math.cos(i*tau/7)*w])
  loop.forEach((p,i)=>{tri(top,p,loop[(i+1)%7],color,1.08+r()*.23);tri(low,loop[(i+1)%7],p,color,.62)})
 }
 if(kind==='grass'||kind==='reed'||kind==='fern'){
  const reed=kind==='reed',fern=kind==='fern'
  for(let i=0;i<(reed?15:10);i++){
   const a=i*2.4,d=r()*.27,x=Math.sin(a)*d,z=Math.cos(a)*d,h=(.11+r()*.21)*(reed?2.8:fern?1.35:1)
   leaf(x,-.045,z,a,fern?.32+r()*.23:.06+r()*.2,h,fern?.105:reed?.039:.052,['#589345','#9ec453','#739e3c','#b8d872'][i%4])
   if(reed&&i%6===0){stem(x,0,z,0,.78,0,.012,'#a5a554');stem(x,.73,z,0,.18,0,.042,'#bd773e')}
  }
 }else if(kind==='copse'||kind==='briar'){
  const tree=kind==='copse'
  if(tree)stem(0,0,0,.86,2.86,.13,.125,'#81502f')
  for(let j=0;j<6;j++){
   const a=j*2.4,d=(tree?.84:.45)*(1-j*.11)
   crown((tree?.87:0)+Math.sin(a)*d,(tree?2.19:.21)+j*(tree?.29:.07),Math.cos(a)*d,tree?.89:.45,tree?.88:.31,['#326448','#397c47','#569340','#6ba23a','#8cbb43','#b4ce59'][j])
  }
 }else{
  const harvest=kind.startsWith('pick'),lily=kind==='lily',tall=harvest?.69:lily?.04:.3
  const color=({'pickA33':'#edfaff','pickA50':'#c8aaff',pickA59:'#ffdb55',rose:'#ff9290',blue:'#aaaaff',cream:'#fff6cc',lily:'#ffb7d9'})[kind]||'#ffda76'
  for(let j=0;j<(harvest?5:lily?1:3);j++){
   const a=j*2.4,d=j?(harvest?.25:.19):0,x=Math.sin(a)*d,z=Math.cos(a)*d,h=tall*(j?.58+r()*.34:1)
   if(lily)crown(0,-.014,0,.28,.023,'#63ad70')
   else{
    stem(x*.6,-.02,z*.6,x*.4,h+.02,z*.4,.014,'#47833b')
    for(let k=0;k<3;k++)leaf(x*.7,.018,z*.7,a+k*2,.19,h*.55,.065,k?'#81b842':'#488952')
   }
   const size=harvest?.15:lily?.125:.085
   for(let k=0;k<6;k++)leaf(x,h,z,a+k*tau/6,size,size*(lily?.78:.31),size*.43,color)
   if(harvest||lily)crown(x,h+.035,z,.054,.046,'#ffad32')
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.computeVertexNormals();geo.computeBoundingSphere();woodlandShapes.set(kind,geo);return geo
}
function fieldBloom(f,x,z,id){
 const o=new T.Mesh(plantGeometry('pick'+id),woodlandPaint)
 o.name='야생화 '+id;o.position.set(x,f.height(x,z),z);o.rotation.y=lifeHash(x+':'+z)*6.28
 f.group.add(o);return o
}
function plantUnderstory(f){
 if(f.greenCount)return
 const p=f.plan,r=rng(p.seed+68049),wet=!!p.waterType,lake=f.id==='lake',cool=lake||f.id.startsWith('shade')
 const groups=new Map(),counts=f.greenCount={},tau=Math.PI*2
 const clear=(x,z)=>!f.lifeFish.some(s=>Math.hypot(x-s.x,z-s.z)<2.5)&&!trailLinks[f.id].some(s=>Math.hypot(x-s.x,z-s.z)<2.5)
 const dry=(x,z)=>!(p.pond&&pondDistance(p.pond,x,z)<1.06)&&!(p.stream&&Math.abs(x-creekX(z))<creekRadius(z)*1.3)&&(!wet||wetDistance(p,x,z)>1.09&&!waterCrossing(p,x,z))
 function add(kind,x,z,size,y=f.height(x,z),color='#ffffff'){
  const cell=kind+':'+Math.floor(x/18)+':'+Math.floor(z/18)
  if(!groups.has(cell))groups.set(cell,[])
  groups.get(cell).push([x,y,z,size,r()*tau,color]);counts[kind]=(counts[kind]||0)+1
 }
 // Secondary trees share the harvested trunk, visibility, and camera fade.
 for(const {node,opts,x,z} of f.r12Objects??[]){
  if(!opts.canopy||!clear(x,z)||nearestTrail(p,x,z)<1.75||r()>.84)continue
  const sapling=new T.Mesh(plantGeometry('copse'),woodlandPaint.clone())
  sapling.scale.setScalar((.77+r()*.52)/node.scale.x)
  sapling.rotation.y=r()*tau;node.add(sapling)
  const fade=f.occluders.find(o=>o.node===node)
  if(fade)fade.mats.push(sapling.material)
  counts.copse=(counts.copse||0)+1
 }
 const tones=cool?['#a4d4c7','#97caae','#b3d9c5']:['#eeefbb','#d7e8a1','#cce4c9']
 const blossoms=lake?['blue','cream','rose']:cool?['blue','cream','blue']:['cream','rose','gold']
 for(let i=0;i<p.w*p.d*.54;i++){
  const x=(r()-.5)*p.w,z=(r()-.5)*p.d,road=nearestTrail(p,x,z)
  if(road<.87||!dry(x,z))continue
  const tone=tones[Math.floor(r()*3)],patch=wave(x*2.1,z*2.1)
  const thick=road>1.32&&clear(x,z)
  const bloom=blossoms[Math.floor(r()*3)]
  const flowering=patch>.05&&r()<.38
  for(let j=0;j<(patch>0?5:3);j++){
   const a=r()*tau,d=r()*.94,X=x+Math.sin(a)*d,Z=z+Math.cos(a)*d
   if(nearestTrail(p,X,Z)<.8||!dry(X,Z))continue
   add(flowering&&j<2?bloom:thick&&j===2?'fern':'grass',X,Z,(thick?.82:.56)+r()*.56,undefined,flowering? '#ffffff':tone)
  }
  if(thick&&road>1.68&&patch<.08&&r()<.58&&!f.lifeNodes.some(n=>Math.hypot(n.x-x,n.z-z)<.94))
   add('briar',x,z,.76+r()*.67,undefined,tone)
 }
 if(wet)for(let j=0;j<(lake?510:280);j++){
  const a=r()*tau,z=lake?p.shore[1]+Math.sin(a)*p.shore[3]:(r()-.5)*p.d
  const x=lake?p.shore[0]+Math.cos(a)*p.shore[2]:riverX(z)+(r()<.5?-1:1)*riverR(z)
  const X=x+(r()-.5)*2,Z=z+(r()-.5)*2,d=wetDistance(p,X,Z)
  if(!clear(X,Z)||waterCrossing(p,X,Z)||d<.65||d>1.15)continue
  if(d<.965){
   if(r()<(lake?.8:.3))add('lily',X,Z,.68+r()*.7,-.148)
  }else add('reed',X,Z,.64+r()*.54,Math.max(-.22,f.height(X,Z)-.04))
 }
 const temp=new T.Object3D()
 for(const [cell,rows] of groups){
  const kind=cell.split(':')[0]
  const mesh=new T.InstancedMesh(plantGeometry(kind),woodlandPaint,rows.length)
  mesh.name='물가와 숲 · '+kind
  rows.forEach(([x,y,z,s,a,tone],i)=>{
   temp.position.set(x,y,z);temp.scale.setScalar(s);temp.rotation.y=a;temp.updateMatrix()
   mesh.setMatrixAt(i,temp.matrix);mesh.setColorAt(i,new T.Color(tone))
  })
  mesh.computeBoundingSphere();f.group.add(mesh)
 }
}
