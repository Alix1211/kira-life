// Portrait details in the Ranger bind pose. Attach only to Kira's existing rig.
function kiraFinery(rig,bones,index){
 const head=new T.Group(),waist=new T.Group(),neck=new T.Group();
 const sphere=new T.SphereGeometry(1,18,12),materials=new Map();
 const gold='#efb965',ink='#351834',violet='#67316f',pearl='#fff1d5';
 function mat(c){
  if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:c===gold?.31:.54,metalness:c===gold?.32:0,emissive:c,emissiveIntensity:c===pearl?.23:.065}));
  return materials.get(c);
 }
 function oval(g,c,x,y,z,w,h,d,tilt=0){
  const m=new T.Mesh(sphere,mat(c));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=tilt;g.add(m);return m;
 }
 function line(g,c,r,...pts){
  const path=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  g.add(new T.Mesh(new T.TubeGeometry(path,12,r,6,false),mat(c)));
 }
 function lock(c,points,width,depth){
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p))),v=[],tri=[];
  for(let i=0;i<=16;i++){
   const u=i/16,pt=path.getPoint(u),t=path.getTangent(u);
   const n=new T.Vector3(-t.y,t.x,0).normalize(),b=t.clone().cross(n);
   const r=.015+Math.pow(Math.sin(Math.PI*u),.53)*(1.19-.43*u);
   for(let j=0;j<10;j++){
    const a=j*Math.PI/5,q=pt.clone().addScaledVector(n,width*r*Math.cos(a)).addScaledVector(b,depth*r*Math.sin(a));
    v.push(q.x,q.y,q.z);
    if(i){const k=i*10+j,l=i*10+(j+1)%10;tri.push(k-10,l-10,k,k,l-10,l)}
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(tri);geo.computeVertexNormals();
  head.add(new T.Mesh(geo,mat(c)));
 }
 lock('#693571',[[.04,2.186,.15],[.025,2.085,.486],[.04,1.91,.54],[-.038,1.733,.532]],.105,.047);
 for(const s of [-1,1]){
  lock('#582660',[[.01,2.18,.165],[s*.14,2.092,.461],[s*.183,1.956,.504],[s*.291,1.808,.445]],.134,.057);
  lock('#542459',[[s*.18,2.19,.21],[s*.355,2,.391],[s*.422,1.72,.363],[s*.394,1.45,.33],[s*.329,1.325,.32]],.086,.075);
  lock('#703676',[[s*.36,2.045,.32],[s*.45,1.818,.28],[s*.481,1.541,.235],[s*.518,1.349,.194]],.054,.051);
  lock('#482050',[[s*.415,1.955,.193],[s*.504,1.72,.101],[s*.502,1.39,.089],[s*.394,1.226,.179]],.076,.091);
  const x=s*.19;
  line(head,'#512345',.009,[s*.11,1.754,.451],[s*.186,1.771,.438],[s*.255,1.773,.414],[s*.304,1.754,.383]);
  line(neck,'#653345',.018,[s*.126,1.21,.116],[s*.196,1.163,.152],[s*.246,1.095,.211]);
  oval(head,ink,x,1.632,.416,.066,.083,.034).rotation.y=s*.4;
  oval(head,'#8949a2',x,1.617,.442,.048,.058,.018).rotation.y=s*.4;
  oval(head,ink,x,1.64,.454,.032,.044,.012);
  oval(head,pearl,x-.015,1.662,.468,.015,.017,.008);
  oval(head,'#ffb9dd',x+.019,1.598,.461,.011,.008,.005);
  line(head,ink,.011,[s*.136,1.664,.455],[s*.211,1.706,.433],[s*.279,1.694,.392],[s*.292,1.714,.383]);
  oval(head,'#f4a797',s*.278,1.529,.365,.043,.012,.009).rotation.y=s*.56;
  oval(neck,'#50204d',s*.065,1.185,.175,.088,.043,.028,s*.35);
  line(waist,gold,.005,[s*.135,.79,.19],[s*.163,.875,.193],[s*.195,.969,.201]);
  for(let j=0;j<3;j++)line(waist,'#e4ad89',.005,[s*.049,.799+j*.048,.213+j*.012],[-s*.049,.846+j*.048,.225+j*.012]);
 }
 for(let j=-3;j<=3;j++){
  const x=j*.13,z=.498-x*x*.96;
  lock(j%2?'#502054':'#5c265e',[[x*.44,2.24,-.142],[x*.93,2.089,-z*.84],[x*1.06,1.78,-z],[x*1.04,1.443,-z*1.025],[x*.92+.031,1.177+Math.abs(x)*.22,-z*.86]],.108,.042);
 }
 for(const s of [-1,1]){
  oval(waist,'#ad67a2',s*.095,.75,-.248,.113,.059,.042,s*.34);
  oval(waist,'#915287',s*.101,.637,-.299,.047,.13,.029,s*.54).rotation.x=.38;
 }
 oval(waist,gold,0,.741,-.288,.045,.046,.019);
 const flower=new T.Group();head.add(flower);flower.position.set(-.365,1.997,.485);flower.rotation.set(-.24,-.56,.07);
 for(let j=0;j<8;j++){
  const a=j*Math.PI/4;oval(flower,j%2?pearl:'#ffdbed',.073*Math.sin(a),.073*Math.cos(a),.012,.035,.076,.02,-a);
 }
 oval(flower,gold,0,0,.04,.05,.05,.032);
 oval(flower,'#a550bc',0,0,.066,.032,.032,.019);
 line(flower,gold,.007,[0,-.045,.02],[.013,-.145,.045],[.028,-.2,.057]);
 oval(flower,'#bd61db',.028,-.214,.057,.025,.044,.024);
 oval(neck,gold,0,1.183,.206,.043,.043,.022);
 oval(neck,'#c161d8',0,1.183,.223,.028,.028,.016);
 oval(waist,gold,0,.758,.221,.055,.051,.021);
 oval(waist,'#573043',0,.758,.234,.036,.033,.014);
 oval(waist,'#efbf76',0,.758,.248,.009,.036,.006);
 line(waist,'#643643',.018,[-.165,.761,.171],[-.223,.724,.257],[-.244,.666,.284]);
 oval(waist,gold,-.221,.716,.265,.024,.024,.021);
 oval(waist,'#a237bb',-.244,.59,.281,.069,.076,.066);
 oval(waist,'#f9ccff',-.267,.619,.344,.016,.024,.008);
 oval(waist,gold,-.244,.661,.281,.039,.016,.039);
 oval(waist,'#945932',-.244,.687,.281,.026,.031,.026);
 for(const [g,b] of [[head,'head'],[neck,'chest'],[waist,'spine']]){
  rig.add(g);rig.updateMatrixWorld(true);bones.bones[index(b)].attach(g);
 }
}
