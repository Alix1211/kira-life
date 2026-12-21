async function furnishHome(r){
 const {scene:home}=await load('kira-home');
 home.name='키라의 공방과 침실';
 // Original home GLB is retained. Its primitives split furniture by material.
 const parts=[];home.traverse(o=>{if(o.isMesh)parts.push(o)});
 for(const i of [28,29,33,34,50,51,52])parts[i].removeFromParent();
 for(const i of [30,31,32])parts[i].position.y+=.44;
 for(const i of [27,35,36]){
  const mesh=parts[i],g=mesh.geometry,p=g.attributes.position,idx=g.index,keep=[];
  for(let j=0;j<(idx||p).count;j+=3){
   const tri=idx?[idx.getX(j),idx.getX(j+1),idx.getX(j+2)]:[j,j+1,j+2];
   if(!tri.every(k=>p.getX(k)<-3.5&&p.getZ(k)>-1.65&&p.getZ(k)<.68))keep.push(...tri);
  }
  mesh.geometry=g.clone().setIndex(keep);
 }
 const {scene:pot}=await load('forge-vessel');
 pot.position.set(-4.1,0,-.47);pot.scale.setScalar(1.07);
 r.group.add(home,pot);
 const bubbles=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0xbaffef}),10);
 bubbles.frustumCulled=false;pot.add(bubbles);
 const bubble=new T.Object3D();
 const walls=[[.89,1.12,-3,-.75],[.89,1.12,.96,3.2],[-2.82,-.38,-.74,1.69],[-4.99,-3.21,-1.36,.42],[-4.52,-3,-2.58,-1.96],[-2.22,-.23,-2.88,-1.93],[-.23,.89,-2.87,-2.11],[-4.76,-4.04,2.12,2.84],[2.75,4.66,-2.53,-.12],[1.16,2.74,-2.8,-1.88],[4.16,4.92,1.05,2.26],[1.32,1.96,1.96,2.6]];
 for(const [a,b,d,e] of walls){
  const x=(a+b)/2,z=(d+e)/2;
  r.blockers.push({x,z,w:b-a,d:e-d,key:'home'});
  shadow(x,z,(b-a)*1.22+.29,(e-d)*1.24+.3,0,.058,r.group);
 }
 r.propCount=walls.length;
 const glow=(x,y,z,color,power)=>{
  const light=new T.PointLight(color,power,4.6,2);light.position.set(x,y,z);r.group.add(light);return light;
 };
 const fire=glow(-1.23,.74,-1.44,0xff711f,3.8);
 glow(-3.65,1.93,-1.85,0xffd193,2.6);
 glow(2.39,1.54,-1.89,0xffad51,3.2);
 r.homeTick=t=>{
  for(let i=0;i<10;i++){
   const u=(t*.7+i*.31)%1,a=i*2.4+t*.4,radius=.17+.23*(i%4)/3;
   bubble.position.set(Math.sin(a)*radius,1.02+u*(lifeAnimation ? .72 : .38),Math.cos(a)*radius);
   bubble.scale.setScalar(.035*Math.sin(u*Math.PI));bubble.updateMatrix();bubbles.setMatrixAt(i,bubble.matrix);
  }
  bubbles.instanceMatrix.needsUpdate=true;
  fire.intensity=3.7+.32*Math.sin(t*6)+.21*Math.sin(t*11.7)};
}

async function furnishWorkshop(r){
 const {group:g,w,d}=r;
 shell(r,['#d4c2ae','#61453b','#827d80',['#a87855','#ac805d','#ad7d58','#b38360','#a57958','#b78b66']]);
 windowAt(g,1.38,1.83,-d/2+.12,0);windowAt(g,-w/2+.115,1.83,.18,Math.PI/2);
 hearth(r,-1.53,-2.22);rug(g,'#735b7d',1.51,2.58,.98,-.72);
 const bench=await setProp(r,'room-workbench',-1.61,-.48,{height:1,shape:[.81,1,.71],turn:Math.PI/2,solid:true});
 const shelf=await setProp(r,'room-shelf',-1.87,1.19,{height:1.72,turn:Math.PI/2,solid:true});
 const bedside=await setProp(r,'room-nightstand',.64,-2.18,{height:.58,solid:true});
 const table=await setProp(r,'room-table',1.56,.65,{height:.77,shape:[.42,1,.67],solid:true});
 await Promise.all([
  setProp(r,'room-journal',-1.52,-.51,{width:.45,y:bench.y*.99,turn:.14}),
  setProp(r,'room-bottles',-1.59,-.85,{width:.39,y:bench.y*.99,turn:-.24}),
  setProp(r,'scroll',-1.53,-.18,{width:.28,y:bench.y*.99,turn:.44}),
  setProp(r,'potion',-1.55,.06,{height:.23,y:bench.y*.99}),
  setProp(r,'room-cauldron',-1.54,-1.97,{width:.90,y:.10,solid:true}),
  setProp(r,'basket',-1.76,1.92,{width:.64,solid:true}),
  setProp(r,'potion',-1.84,1.21,{height:.23,y:shelf.y*.80}),
  setProp(r,'room-vial',-1.83,1.41,{height:.19,y:shelf.y*.80}),
  setProp(r,'lantern',-.61,-2.53,{height:.47,y:1.81,turn:Math.PI}),
  setProp(r,'room-bed',1.60,-1.51,{depth:2.10,shape:[.81,1,1],solid:true}),
  setProp(r,'room-candle',.64,-2.18,{height:.17,y:bedside.y}),
  setProp(r,'mug',1.39,.70,{height:.16,y:table.y*.96}),
  setProp(r,'prop-books',1.74,.50,{height:.10,y:table.y*.96,turn:1.18}),
  setProp(r,'room-stool',1.55,1.48,{height:.39,solid:true}),
  setProp(r,'basket',-.88,-2.24,{width:.46,solid:true}),
 ]);
}
async function furnishPub(r){
 const g=r.group;
 shell(r,['#b99579','#684435','#746863',['#8e5f43','#936a4d','#9e7253','#8b6246','#967154']]);
 windowAt(g,2.88,2.2,-3.86,0,'#c8aa81');
 windowAt(g,-5.10,2.2,-.17,Math.PI/2,'#c5ae8c');windowAt(g,-5.10,2.2,2.36,Math.PI/2,'#c5ae8c');
 hearth(r,3.9,-3.42);rug(g,'#795145',2.58,3.9,.06,1.27);
 const bar=await setProp(r,'room-counter',-2.22,-1.85,{height:1.08,shape:[1.41,1,1],solid:true});
 await setProp(r,'room-shelf',-2.82,-3.53,{height:2.22,solid:true});
 for(const [x,z] of [[-4.02,-3.12],[3.18,-3.15],[4.30,-.9]])await setProp(r,'barrel',x,z,{height:.89,solid:true});
 for(const [x,z,rot] of [[-3.22,.61,.06],[3.15,.23,-.07],[-2.70,2.59,.06]]){
  const table=await setProp(r,'room-table',x,z,{height:.79,shape:[.68,1,.87],turn:rot,solid:true});
  for(const side of [-1,1])await setProp(r,'room-stool',x,z+side*.80,{height:.44,solid:true});
  await setProp(r,'room-plate',x-.29,z+.09,{width:.32,y:table.y+.01});
  await setProp(r,'mug',x+.27,z-.04,{height:.18,y:table.y+.01});
 }
 await setProp(r,'mug',-2.65,-1.84,{height:.22,y:bar.y+.012});
 await setProp(r,'room-bottles',-1.71,-1.83,{width:.47,y:bar.y+.014});
 await setProp(r,'bench',4.42,2.27,{height:.58,shape:[.72,1,1],turn:Math.PI/2,solid:true});
 for(const x of [-3.69,.24,2.01])await setProp(r,'lantern',x,-3.66,{height:.51,y:2.02,turn:Math.PI});
}
async function furnishGuild(r){
 const g=r.group;
 shell(r,['#b6b4a7','#514c4c','#888384',['#a59b8b','#afa595','#a49b8b','#aca08e','#a0988a']]);
 windowAt(g,-4.12,2.29,-4.12,0,'#a4b7b6');windowAt(g,4,2.29,-4.12,0,'#a4b7b6');
 windowAt(g,-5.48,2.29,-2.19,Math.PI/2,'#a4b7b6');
 rug(g,'#665862',2.53,4.28,.06,-.25);
 const desk=await setProp(r,'room-counter',1.68,-2,{height:1.11,shape:[1.23,1,1],solid:true});
 await setProp(r,'prop-books',1.22,-2,{height:.21,y:desk.y+.007});
 await setProp(r,'room-journal',2.12,-2.06,{width:.52,turn:.19,y:desk.y+.018});
 const table=await setProp(r,'room-table',-3.47,-.73,{height:.96,shape:[.75,1,1],solid:true});
 await setProp(r,'room-map',-3.47,-.73,{width:.97,turn:-.14,y:table.y+.015});
 await setProp(r,'scroll',-3.04,-.62,{width:.33,y:table.y+.035});
 await setProp(r,'room-rack',-3.84,-3.46,{height:1.86,solid:true});
 await setProp(r,'room-chest',-1.8,-3.55,{width:1.02,solid:true});
 await setProp(r,'bench',-4.81,1.88,{height:.56,shape:[.74,1,1],turn:Math.PI/2,solid:true});
 await setProp(r,'bench',4.56,1.73,{height:.56,shape:[.74,1,1],turn:Math.PI/2,solid:true});
 for(const x of [-2.65,3.66])await setProp(r,'banner',x,-3.92,{height:1.76,y:.95,turn:Math.PI});
 const board=new T.Group();board.position.set(-5.39,1.88,1.8);board.rotation.y=Math.PI/2;g.add(board);
 box(board,'#5e473c',2.52,1.39,.13,0,0,0);
 box(board,'#957859',2.27,1.15,.066,0,0,.075);
 for(const [x,y,w,h,angle] of [[-.80,.17,.37,.58,-.10],[-.37,-.08,.33,.46,.07],[.13,.11,.45,.64,.04],[.66,-.04,.39,.48,-.09]]){
  const paper=box(board,'#d7c29c',w,h,.026,x,y,.116);paper.rotation.z=angle;
  box(board,'#574438',.047,.047,.029,x,y+h*.4,.135);
  for(let i=0;i<4;i++)box(board,'#a28a6d',w*.61,.013,.018,x,y+.086-i*.057,.136);
 }
 for(const x of [-2.2,2.95])await setProp(r,'lantern',x,-3.92,{height:.51,y:2.14,turn:Math.PI});
}
async function getInterior(r){
 if(r.loading)return r.loading;
 r.group=new T.Group();r.group.name=r.label+' 실내';r.group.visible=false;interiorRoot.add(r.group);
 r.propCount=0;
 const fill=new T.PointLight(r.id==='pub'?'#ffc282':'#ffd5a0',r.id==='pub'?19:13,12,1);
 fill.position.set(-2.1,3,-1.2);if(r.id==='workshop'){fill.intensity=4;fill.position.set(0,3,1)}r.group.add(fill);
 const build={workshop:furnishHome,pub:furnishPub,guild:furnishGuild}[r.id]??furnishWorkplace;
 r.loading=build(r).then(()=>{r.navigation=makeNavigation(r);fixStaffSpot(r);return r;}).catch(err=>{
  interiorRoot.remove(r.group);r.blockers.length=0;r.loading=null;throw err;
 });
 return r.loading;
}
function setDoorButton(){
 if(!ready)return;
 if(activeField){roomButton.hidden=true;return;}
 if(activeRoom){
  roomButton.hidden=false;roomButton.textContent='밖으로';
 }else{
  const closest=nearbyDoor();roomButton.hidden=!closest;
  if(closest)roomButton.textContent='들어가기';
 }
}
function nearbyDoor(){
 return Array.from(portals.values()).find(p=>Math.hypot(p.point.x-player.x,p.point.z-player.z)<=2.0);
}
function changeRoom(d){
 if(transitionTimer||coreModal||coreBusy)return;
 pendingDoor=null;player.steps=[];stick.set(0,0);knob.style.transform='';
 // The scene change is asynchronous until the selected room's own furnishings are ready.
 transitionTimer=1;
 if(d){
  roomState.textContent='불러오는 중';
  return getInterior(d).then(()=>{
   activeRoom=d;scenery.visible=false;interiorRoot.visible=true;d.group.visible=true;coreRoomLighting();
   for(const n of npc)n.group.visible=false;
   if(d.staff){
    const staff=npc[d.staff-1];staff.group.position.set(d.staffSpot[0],0,d.staffSpot[1]);staff.group.rotation.y=.07;staff.group.visible=true;
   }
   scene.background=new T.Color(d.id==='pub'?'#4c3a31':'#484449');scene.fog=null;
   player.x=0;player.z=d.d/2-.64;player.heading=Math.PI;
   $('district').textContent=d.label;
  }).catch(err=>{console.error(err);roomState.textContent='실내를 열 수 없습니다.';}).finally(()=>{
   if(activeRoom)roomState.textContent='';follow.set(player.x,0,player.z);transitionTimer=0;setDoorButton();lifeFieldVisit();coreAutoSave();
  });
 }
 const previous=activeRoom;if(!previous){transitionTimer=0;return;}
 previous.group.visible=false;activeRoom=null;interiorRoot.visible=false;scenery.visible=true;
 scene.background=exteriorSky;scene.fog=insideFog;
 player.x=previous.point.x+previous.direction.x*.42;player.z=previous.point.z+previous.direction.z*.42;
 player.heading=Math.atan2(previous.direction.x,previous.direction.z);
 for(const n of npc){display(n);n.group.visible=true;}
 follow.set(player.x,0,player.z);transitionTimer=0;districtText='';district();setDoorButton();lifeFieldVisit();coreAutoSave();
}
function requestDoor(r){
 if(walkArea()||transitionTimer||!r)return;
 if(Math.hypot(r.point.x-player.x,r.point.z-player.z)<.28){changeRoom(r);return;}
 const p=route(player,r.point);
 if(p.length){player.steps=p;pendingDoor=r;}
}
roomButton.onclick=()=>{
 if(activeRoom)changeRoom(null);
 else requestDoor(nearbyDoor());
};

