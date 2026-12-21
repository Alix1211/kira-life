// Only engaged packs enter the combat loop.
const wildZones=new Set(['outer','hunt','shadePath','shadeHunt','shadeDepth','g01','g02','g03']);
function dustBody(){
 const body=new T.Group(),random=rng(351);
 const sphere=new T.SphereGeometry(1,24,16);
 function oval(color,x,y,z,w,h,d){
  const mesh=new T.Mesh(sphere,new T.MeshStandardMaterial({color,roughness:.74}));
  mesh.position.set(x,y,z);mesh.scale.set(w,h,d);body.add(mesh);return mesh;
 }
 oval(0x211f32,0,.51,0,.52,.48,.48);
 const coat=new T.InstancedMesh(new T.ConeGeometry(1,1,4),new T.MeshStandardMaterial({roughness:1}),620);
 const pivot=new T.Object3D(),axis=new T.Vector3(0,1,0),normal=new T.Vector3();
 for(let i=0;i<coat.count;i++){
  const y=(i+.5)/coat.count*2-1,r=Math.sqrt(1-y*y),a=i*2.399963;
  normal.set(Math.sin(a)*r,y,Math.cos(a)*r);
  pivot.position.copy(normal).multiplyScalar(.496);pivot.position.x*=1.08;pivot.position.y+=.51;
  normal.x+=random()*.4-.2;normal.y+=random()*.25;
  pivot.quaternion.setFromUnitVectors(axis,normal.normalize());
  pivot.scale.set(.033,.09+.105*random(),.032);pivot.updateMatrix();
  coat.setMatrixAt(i,pivot.matrix);coat.setColorAt(i,new T.Color([0x161323,0x282539,0x373246,0x211d2f][i%4]));
 }
 body.add(coat);
 for(const s of [-1,1]){
  oval(0xfff8df,s*.183,.59,.481,.182,.199,.126);
  oval(0x131020,s*.137,.584,.597,.063,.074,.033);
  const glint=oval(0xffffff,s*.137-.016,.609,.629,.018,.021,.01);
  glint.material.emissive.set(0xffffff);
 }
 return body;
}
function wildSafe(f,p){return trailLinks[f.id].some(l=>Math.hypot(p.x-l.x,p.z-l.z)<4.6)}

// Sample only the connected component of the entrance. Prefer clearings by resources.
function wildSites(f){
 const entry=spawnFromLink(trailLinks[f.id][0]),start=nearest(entry,f);
 const seen=new Set(start?[start]:[]);
 for(const cell of seen)for(const n of cell.links)seen.add(n);
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const points=[...seen].filter(p=>!wildSafe(f,p)&&!blocked(p.x,p.z,.39,f));
 const nodes=f.lifeNodes??[],sites=[],depth=['shadeDepth','g03'].includes(f.id)?2:['outer','g01'].includes(f.id)?0:1;
 const candidates=points.filter((_,i)=>i%3===0).map(p=>({p,resource:nodes.reduce((d,n)=>Math.min(d,dist(n,p)),10)}));
 for(let k=0;k<4+depth;k++){
  const ranked=candidates.map(({p,resource})=>{
   const gap=sites.reduce((d,s)=>Math.min(d,dist(p,s.center)),25);
   return {p,gap,score:(k?Math.min(gap,15):-Math.abs(dist(entry,p)-6)*2)-Math.abs(resource-2.4)};
  }).filter(v=>v.gap>7&&dist(entry,v.p)>4.8).sort((a,b)=>b.score-a.score);
  for(const {p} of ranked){
   const group=[p],near=points.filter(x=>dist(p,x)<3.25&&direct(p,x,.25,f)).sort((a,b)=>dist(p,a)-dist(p,b));
   for(const x of near){
    if(group.every(y=>dist(y,x)>1.23))group.push(x);
    if(group.length>=7+depth)break;
   }
   if(group.length>=5){sites.push({center:p,group,members:[]});break}
  }
 }
 return sites;
}
function wildClone(source){
 const group=source.group.clone(),map=new Map();
 function pair(a,b){map.set(a,b);a.children.forEach((child,i)=>pair(child,b.children[i]))}
 pair(source.group,group);
 for(const [a,b] of map)if(a.isSkinnedMesh){
  const skeleton=a.skeleton.clone();skeleton.bones=a.skeleton.bones.map(bone=>map.get(bone));
  b.bind(skeleton,a.bindMatrix);
 }
 return makeActor({cid:'C01',kind:'normal',motions:source.motions,warning:source.warning.clone(),steps:[],speed:2.1},{group,skin:map.get(source.skin)},source.motions);
}
async function wildPrepare(f){
 if(!wildZones.has(f.id)||f.wild)return;
 const packs=wildSites(f);if(!packs.length)return;
 await battleInitClips();
 const dust=!!minePlans[f.id],source=await battleActor('C01',packs[0].center,f,'wild');
 source.skin.visible=false;source.group.add(dust?dustBody():pinkSlime());
 source.group.name=dust?'먼지뭉치':'분홍 슬라임';
 const size=dust?1:1.04,all=[];
 for(const pack of packs)for(const p of pack.group){
  const e=all.length?wildClone(source):source;
  if(e!==source)f.group.add(e.group,e.warning);
  e.home={x:p.x,z:p.z};e.key=String(all.length);e.pack=pack;
  e.type={...source.type,hp:dust?38:32,atk:7,def:2,name:source.group.name};
  e.baseScale=size*(.78+.23*lifeHash(f.id+':wild:'+e.key));e.dust=dust;
  pack.members.push(e);all.push(e);
 }
 f.wild={packs,all};wildRestore(f);
}
function wildState(f){
 const flags=life().flags;
 return (flags.wildFields??={})[f.id]??={down:[],until:0,drops:[]};
}
function wildRestore(f){
 const w=f.wild,state=wildState(f);f.enemies=[];
 if(!state.until&&w.all.every(e=>state.down.includes(e.key)))state.down=[];
 w.saveAfter=false;
 for(const pack of w.packs){pack.active=false;pack.pending=!state.until&&!state.down.length&&pack.members.some(e=>distanceFromHero(e.home)<4)&&activeField===f}
 for(const e of w.all){
  battleResetEnemy(e,state.until||state.down.includes(e.key)?0:e.type.hp);
  e.r06Attack=null;e.r06Dash=null;e.group.scale.setScalar(e.baseScale);
  e.group.position.y=f.height(e.x,e.z);
 }
 battleSyncLoot(f);
}
function wildDefeat(f,e){
 const w=f.wild,state=wildState(f);
 if(state.down.includes(e.key))return;
 state.down.push(e.key);w.saveAfter=true;
 coreGain(3,(e.contribution?.magic??0)>(e.contribution?.sword??0)?'magic':'sword',2);
 if(e.pack.members.every(x=>!x.hp)){
  const id=e.dust?'A17':'A22';
  state.drops.push({id,n:1,q:itemQuality(id,f.id+':'+core.day+':'+e.key,'sword'),x:e.x,z:e.z,key:'loot'+(++battleState().serial)});
  battleSyncLoot(f);
 }
 if(w.all.every(x=>!x.hp)){
  state.until=Date.now()+300000+Math.floor(Math.random()*180001);
  state.down=[];
 }
}
function wildTick(f,dt){
 const w=f.wild,state=wildState(f),safe=wildSafe(f,player);
 if(state.until&&Date.now()>=state.until&&!ruinCombat.move&&!battleShots.length){
  state.until=0;state.down=[];
  for(const pack of w.packs)pack.pending=true;
 }
 const busy=ruinCombat.move||battleShots.length,active=[];
 for(const pack of w.packs){
  if(pack.pending){
   if(!safe&&pack.members.some(e=>distanceFromHero(e.home)<5.2)){for(const e of pack.members)e.group.visible=false;continue}
   pack.pending=false;
   for(const e of pack.members){battleResetEnemy(e,e.type.hp);e.r06Attack=null;e.r06Dash=null}
  }
  const live=pack.members.filter(e=>e.hp);
  const close=live.some(e=>distanceFromHero(e)<5&&direct(player,e,.1,f));
  if(!safe&&close)pack.active=true;
  else if(!busy&&(safe||!live.length||distanceFromHero(pack.center)>8.5)){
   if(pack.active)for(const e of live){
    e.mode='free';e.r06Attack=null;e.nextHit=.7;e.warning.visible=false;
    if(ruinCombat.target===e)ruinCombat.target=null;
   }
   pack.active=false;
  }
  for(const e of pack.members){
   if(!e.group.visible)continue;
   if(pack.active||!e.hp){active.push(e);continue}
   const d=Math.hypot(e.home.x-e.x,e.home.z-e.z);
   if(d>.05){const u=Math.min(1,dt*2/d);e.x+=(e.home.x-e.x)*u;e.z+=(e.home.z-e.z)*u}
   e.heading=Math.atan2(player.x-e.x,player.z-e.z);display(e);
   if(distanceFromHero(e)<15)animateActor(e,false,dt);
  }
 }
 if(active.length||!busy)f.enemies=active;
 if(!f.enemies.length){
  if(w.engaged){ruinCombat.target=null;battleHeld=false;fieldClock=0}
  if(w.saveAfter&&!coreCombat()){w.saveAfter=false;coreAutoSave()}
 }
 w.engaged=!!f.enemies.length;
}
function wildPose(f){
 const t=performance.now()*.001;
 for(const e of f.wild.all){
  if(!e.group.visible)continue;
  const phase=t*(e.pack.active?10:5)+Number(e.key)*2.4;
  const hop=Math.max(0,Math.sin(phase)),bounce=e.mode==='strike'?.43:e.dust?.14:.28;
  const s=e.baseScale*(e.hp?1:Math.min(1,Math.max(0,e.clock*2)));
  const stretch=e.mode==='stagger'?.68:.92+.19*hop;
  e.group.scale.set(s/Math.sqrt(stretch),s*stretch,s/Math.sqrt(stretch));
  e.group.position.y=f.height(e.x,e.z)+(e.hp?hop*bounce:0);
  if(e.dust)e.group.rotation.z=.12*Math.sin(phase);
 }
}
function pinkSlime(pet=false){
 const face=new T.Group();
 const profile=new T.SplineCurve([[0,.018],[.28,.022],[.45,.07],[.555,.21],[.575,.39],[.53,.55],[.42,.68],[.24,.78],[.13,.85],[.052,.94],[.022,.956],[0,.956]].map(([r,y])=>new T.Vector2(r,y)));
 // Translucent shell around a smaller pink core. No screen-space transmission pass.
 const shape=new T.LatheGeometry(profile.getPoints(36),36);
 const jelly=new T.MeshPhongMaterial({color:0xff86ae,emissive:0xb13d69,specular:0xfff3f7,shininess:62,transparent:true,opacity:.67,depthWrite:false});
 jelly.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',[
   'float rim = pow(1.0 - clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),2.0);',
   'outgoingLight += vec3(0.64,0.28,0.34)*rim;',
   'diffuseColor.a += 0.24*rim;',
   '#include <opaque_fragment>'
  ].join('\n'));
 };
 const body=new T.Mesh(shape,jelly);body.scale.z=.94;face.add(body);
 const coreMesh=new T.Mesh(shape,new T.MeshStandardMaterial({color:0xff94b6,emissive:0x99294e,roughness:.42}));
 coreMesh.scale.set(.78,.75,.72);coreMesh.position.y=.046;face.add(coreMesh);
 const round=new T.SphereGeometry(1,16,12);
 const ink=new T.MeshBasicMaterial({color:0x291529}),shine=new T.MeshBasicMaterial({color:0xfffaff});
 const rose=new T.MeshStandardMaterial({color:0xff5578,emissive:0xb32b47,roughness:.7});
 function dot(mat,x,y,z,w,h,d){
  const m=new T.Mesh(round,mat);m.position.set(x,y,z);m.scale.set(w,h,d);face.add(m);return m;
 }
 for(const s of [-1,1]){
  const eye=dot(ink,s*.215,.517,.482,.067,.087,.048);
  eye.rotation.set(-.26,s*.38,0);
  dot(shine,s*.215-.015,.551,.524,.016,.018,.012);
  dot(rose,s*.313,.385,.454,.092,.044,.018).rotation.y=s*.56;
 }
 const gloss=new T.MeshBasicMaterial({color:0xfff6fa,transparent:true,opacity:.77,depthWrite:false});
 const gleam=dot(gloss,-.255,.717,.215,.087,.032,.026);
 gleam.rotation.set(-.78,-.61,.38);gleam.renderOrder=2;
 dot(gloss,-.36,.652,.204,.023,.022,.023).renderOrder=2;
 if(pet){
  const ribbon=new T.MeshStandardMaterial({color:0x52d7ed,emissive:0x154960,roughness:.35});
  for(const sign of [-1,1]){
   dot(ribbon,.263+.108*sign,.816,.192,.121,.086,.064).rotation.z=sign*.47;
   dot(ribbon,.263+.065*sign,.722,.209,.045,.105,.028).rotation.z=sign*.51;
  }
  dot(new T.MeshStandardMaterial({color:0xffc84c,emissive:0x995300,metalness:.25,roughness:.22}),.26,.786,.258,.074,.077,.069);
  dot(ink,.26,.756,.32,.015,.018,.011);
 }
 const path=new T.CatmullRomCurve3([[-.139,.407],[-.126,.367],[-.075,.357],[0,.391],[.075,.357],[.126,.367],[.139,.407]].map(([x,y])=>new T.Vector3(x,y,.545-.89*x*x)));
 face.add(new T.Mesh(new T.TubeGeometry(path,26,.009,6,false),ink));
 return face;
}
