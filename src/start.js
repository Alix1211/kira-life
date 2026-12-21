// R10 presentation helpers: category artwork is shared, item IDs and quantities remain unchanged.
function uiItemIcon(i){const t=String(i?.cat??'')+' '+String(i?.name??'');if(/마정석|마나석|마력석|마석|코어|수정/.test(t))return 'magic-crystal';if(/씨앗|종자/.test(t))return 'seed';if(/버섯/.test(t))return 'mushroom';if(/물약|회복약|포션|비약|정제수|용액|약품|약제|물|오일/.test(t))return /마나|정제수|샘물|냉기/.test(t)?'blue-potion':'red-potion';if(/약초|허브|잎|식물/.test(t))return 'leaf';if(/꽃/.test(t))return 'flower';if(/열매|과일/.test(t))return 'berry';if(/생선|물고기|새우|어류/.test(t))return 'fish';if(/고기|육류/.test(t))return 'meat';if(/목재|나무|가지|수피|수지|판자/.test(t))return 'wood';if(/곡괭이|채광/.test(t))return 'pickaxe';if(/검|칼|무기/.test(t))return 'sword';if(/방어구|방패|갑옷|투구|장갑|신발/.test(t))return 'shield';if(/광물|광석|금속|주괴|분말|석탄/.test(t))return 'ore';if(/흙|돌|점토|모래/.test(t))return 'stone';if(/마도구|장치|도구|기구/.test(t))return 'gear';if(/식재|요리|음식/.test(t))return 'berry';if(/연금|촉매/.test(t))return 'alchemy';return 'bag';}
function uiMapAsset(region){const names={R00:'village',R01:'hex-grass',R02:'hex-forest',R03:'hex-water',R04:'hex-rock',R05:'ruins',R06:'hex-dark',R07:'hex-water'};const v=getComputedStyle(document.documentElement).getPropertyValue('--ui-'+(names[region]??'hex-grass')).trim();return v.startsWith('url(')?v.slice(4,-1).replace(/^['"]|['"]$/g,''):'';}
function uiMarker(){const el=document.getElementById('nav-marker');if(el)el.dataset.uiMarker=el.textContent.trim()==='?'?'report':'quest';}

import * as T from 'three';
import { GLTFLoader } from 'gltf-loader';
const materials = {};
function cloth(color) {
  return materials[color] ??= new T.MeshStandardMaterial({color,roughness:.89,side:T.DoubleSide});
}

function wardrobe(rig, model, originalBody) {
  const bones = originalBody.skeleton;
  const index = name => bones.bones.findIndex(b => b.name === name);
  const satin = '#b678be', skirt = '#51255f', edgeColor = '#e6af64', linen = '#fff0f4', seam = '#603344', chestLinen = '#fff0f2';
  function weights(height, x, skirtWeight) {
    const mix=(name,amount)=>[index(name),amount];
    if (skirtWeight && height<.62) {
      const bend = T.MathUtils.clamp((.62-height)*1.55,0,.52);
      const left = T.MathUtils.smoothstep(x,-.14,.14);
      return [mix('hips',1-bend),mix('upperlegl',bend*left),mix('upperlegr',bend*(1-left))];
    }
    if (height<.75) {
      const f=T.MathUtils.clamp((height-.58)/.17,0,1);
      return [mix('hips',1-f),mix('spine',f)];
    }
    const f=T.MathUtils.clamp((height-.76)/.38,0,1);
    return [mix('spine',1-f),mix('chest',f)];
  }
  function mesh(name, rows, color, options={}) {
    const positions=[], ids=[], values=[], triangles=[];
    const count=options.steps ?? 40;
    const range=options.range ?? [-Math.PI,Math.PI];
    for(const [y,width,depth,front,back,pleat=0] of rows) {
      for(let i=0;i<=count;i++) {
        const a=T.MathUtils.lerp(range[0],range[1],i/count), c=Math.cos(a), s=Math.sin(a);
        const fold=1+pleat*Math.cos(a*9);
        const x=width*s*fold;
        const z=depth*c*fold + front*Math.max(c,0)**3 + back*Math.min(c,0)**3 + (options.offset ?? 0);
        positions.push(x,y,z);
        const [one,two,three=[0,0]] = weights(y,x,options.skirt);
        ids.push(one[0],two[0],three[0],0);
        values.push(one[1],two[1],three[1],0);
      }
    }
    for(let row=0;row<rows.length-1;row++) for(let col=0;col<count;col++) {
      const p=row*(count+1)+col,q=p+count+1;
      triangles.push(p,q,p+1,p+1,q,q+1);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(ids,4));
    geo.setAttribute('skinWeight',new T.Float32BufferAttribute(values,4));
    geo.setIndex(triangles);geo.computeVertexNormals();
    const piece=new T.SkinnedMesh(geo,cloth(color));
    piece.name=name;
    rig.add(piece);
    piece.bind(bones,originalBody.bindMatrix);
    piece.frustumCulled=false;
    return piece;
  }

  mesh('Shoulders',[[.94,.262,.159,.043,.009],[1.046,.302,.174,.055,.008],[1.126,.332,.154,.023,.009],[1.18,.28,.127,.012,0],[1.23,.148,.118,.01,0],[1.32,.12,.11,.01,0],[1.33,.001,.001,0,0]],'#f4bd96');
  // Follow the same chest weights along the bodice and its scalloped border.
  const bodice=[[.933,.285,.203,.049,.01],[.99,.318,.208,.059,.016],[1.055,.342,.193,.053,.017],[1.103,.345,.172,.028,.018]];
  const neckline=(piece,lace)=>{
   const p=piece.geometry.attributes.position;
   for(let i=0;i<p.count;i++){
    const a=((i%41)/40-.5)*2*Math.PI,s=Math.sin(a),c=Math.max(0,Math.cos(a));
    const rise=(p.getY(i)-.933)/.17;
    p.setY(i,p.getY(i)+rise*(.027*s*s-.092*c**9)+(lace&&i>=41?.012*Math.cos(20*a):0));
    p.setZ(i,p.getZ(i)+rise*c*(.048+.045*Math.sin(2*a)**2));
   }
   piece.geometry.computeVertexNormals();
  };
  neckline(mesh('Violet bodice',bodice,satin),false);
  neckline(mesh('Lace',[[1.077,.355,.193,.048,.021],[1.11,.353,.18,.035,.022]],chestLinen,{range:[-Math.PI,Math.PI]}),true);
  const fall=[[.285,.413,.287,.013,.046,.041],[.302,.412,.288,.015,.047,.041],[.35,.41,.28,.016,.051,.036],[.456,.389,.263,.018,.058,.028],[.55,.343,.238,.013,.045,.018],[.654,.276,.195,.012,.023,.01],[.762,.234,.17,.008,.005]];
  mesh('Full skirt',fall,skirt,{skirt:true});
  mesh('Woven hem',fall.slice(0,2).map(([y,w,d,f,b,p])=>[y+.003,w+.005,d+.004,f,b,p]),edgeColor,{skirt:true});
  mesh('Apron',[[.348,.42,.29,.038,0,.013],[.373,.422,.284,.038,0,.012],[.47,.405,.273,.035,0,.012],[.56,.354,.251,.024,0,.008],[.668,.283,.213,.019,0],[.774,.242,.178,.019,0]],linen,{range:[-.95,.95],skirt:true,offset:.010});
  mesh('Waist tie',[[.744,.247,.178,.017,.008],[.767,.242,.177,.016,.008],[.79,.242,.175,.019,.008]],seam);
  // Scalloped apron and fitted vest.
  mesh('Corset',[[.687,.275,.218,.012,.036],[.795,.247,.193,.018,.019],[.886,.264,.204,.035,.023],[.976,.3,.212,.063,.016]],'#542555');
  mesh('Leather sash',[[.71,.275,.221,.016,.02],[.79,.255,.211,.013,.019]],seam);
  mesh('Gilt neckline',[[.955,.299,.216,.059,.02],[.976,.308,.217,.066,.02]],edgeColor);
  for(const y of [.35,.437,.52]){
   const w=.437-(y-.35)*.42,d=.308-(y-.35)*.24;
   mesh('Apron flounce',[[y,w,d,.046,0,.043],[y+.068,w-.044,d-.032,.044,0,.012]],'#edbddf',{range:[-.91,.91],skirt:true,offset:.017});
  }
  kiraFinery(rig,bones,index);
  const pouch=new T.Group();
  pouch.name='Alchemy belt pouch';
  function accessory(name,geometry,color,x,y,z,roughness=.82) {
    const item=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness}));
    item.name=name;
    item.position.set(x,y,z);
    pouch.add(item);
    return item;
  }
  const bag=accessory('Leather pouch',new T.SphereGeometry(1,20,14),'#784633',0,-.095,0);
  bag.scale.set(.117,.112,.078);
  const flap=accessory('Folded leather flap',new T.SphereGeometry(1,20,12),'#a46b44',0,-.057,.050);
  flap.scale.set(.126,.076,.052);
  const loop=accessory('Belt loop',new T.BoxGeometry(.077,.129,.037),'#693b29',0,.024,-.040);
  loop.rotation.z=.10;
  const clasp=accessory('Brass stud',new T.SphereGeometry(.021,12,8),'#d3a35c',.008,-.082,.102,.48);
  clasp.scale.z=.55;
  for(const [x,y,z,tint] of [[-.066,.030,.008,'#c084df'],[.053,.010,.017,'#bf8670']]) {
    const shape=[[0,-.072],[.038,-.072],[.044,-.062],[.044,.016],[.034,.036],[.022,.043],[.022,.069],[0,.069]]
      .map(([radius,height])=>new T.Vector2(radius,height));
    accessory('Tinted reagent vial',new T.LatheGeometry(shape,18),tint,x,y,z,.25);
    accessory('Cork stopper',new T.CylinderGeometry(.025,.020,.026,14),'#ceb48a',x,y+.080,z);
  }
  pouch.position.set(-.319,.689,.057);
  pouch.rotation.y=-.66;
  rig.add(pouch);
  rig.updateMatrixWorld(true);
  bones.bones[index('spine')].attach(pouch);

  model.traverse(o=>{
    if(!o.isSkinnedMesh) return;
    if(/Body|Cape|Quiver/.test(o.name)) { o.visible=false; return; }
    const mat=o.material.clone(), source=mat.map.image, sheet=document.createElement('canvas');
    sheet.width=source.width; sheet.height=source.height;
    const brush=sheet.getContext('2d');brush.drawImage(source,0,0);
    function recolor(x,y,top,bottom) {
      const g=brush.createLinearGradient(0,y*sheet.height/4,0,(y+1)*sheet.height/4);
      g.addColorStop(0,top);g.addColorStop(1,bottom);
      brush.fillStyle=g;brush.fillRect(x*sheet.width/8,y*sheet.height/4,sheet.width/8,sheet.height/4);
    }
    if(/Head/.test(o.name)) {
      recolor(1,0,'#743979','#3b174b');
      const p=o.geometry.attributes.position, uv=o.geometry.attributes.uv;
      const hair = i => Math.floor(uv.getX(i)*8)===1 && Math.floor(uv.getY(i)*4)===0;
      // Vertex indices for the separate nose and facial-hair components in the bundled Ranger head.
      const removedFaceDetails = rangerFaceDetails;
      const original=o.geometry.index.array, cut=[];
      for(let i=0;i<original.length;i+=3) {
        const face=[original[i],original[i+1],original[i+2]];
        if (face.every(index => removedFaceDetails.has(index))) continue;
        if(face.every(j=>j>=482&&j<=594))continue;
        cut.push(...face);
      }
      o.geometry.setIndex(cut);
      for(let i=0;i<p.count;i++) {
        if(Math.floor(uv.getX(i)*8)!==1 || Math.floor(uv.getY(i)*4)!==0) continue;
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
        const drop=T.MathUtils.clamp((1.91-y)/.55,0,1);
        const rim=T.MathUtils.clamp((.35-z)*3.2,0,1);
        p.setXYZ(i,x*(1+.047*rim), y-.25*drop*rim,z-.04*drop*rim);
      }
      for(let i=0;i<p.count;i++) {
        const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
        if(hair(i)||y>=1.585)continue;
        const lower=1-T.MathUtils.smoothstep(y,1.24,1.585);
        const corner=T.MathUtils.smoothstep(Math.abs(x),.07,.34);
        const lip=y>1.38&&y<1.485&&z>.39&&Math.abs(x)<.16;
        p.setXYZ(i,x*(1-.154*lower)*(lip?.76:1),y+lower*(.025+.018*corner),z-.019*lower);
      }
      p.needsUpdate=true;o.geometry.computeVertexNormals();

    }
    if(/Arm/.test(o.name)) {
      recolor(6,0,'#f8cbab','#efb18d');recolor(7,0,'#e8b2ec','#995ca5');
      recolor(1,1,'#f2c178','#925438');recolor(7,2,'#743e4a','#432533');
      recolor(3,0,'#f6c392','#cd8d69');
    }
    if(/Leg/.test(o.name)) { recolor(3,2,'#632e40','#381934'); recolor(7,1,'#67344a','#3c203c'); }
    const tex=new T.CanvasTexture(sheet);tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;
    tex.anisotropy=4;mat.map=tex;mat.roughness=.65;o.material=mat;o.frustumCulled=false;
  });
}

const rangerFaceDetails = new Set([595, 596, 597, 598, 599, 600, 601, 602, 603, 604, 605, 606, 607, 608, 609, 610, 611, 612, 613, 614, 615, 616, 617, 618, 619, 620, 621, 622, 623, 624, 625, 626, 627, 628, 629, 630, 631, 632, 633, 634, 635, 636, 637, 638, 639, 640, 641, 642, 643, 644, 645, 646, 740, 741, 742, 743, 744, 745, 746, 747, 748, 749, 750, 751, 752, 753, 754, 755, 756, 757, 758, 759, 760, 761, 762, 763, 764, 765, 766, 767, 768, 769, 770, 771, 772, 773, 774, 775, 776, 777, 778, 779, 780, 781, 782, 783, 784, 785, 786, 787, 788, 789, 790, 791, 792, 793, 794, 795, 796, 797, 798, 799, 800, 801, 802, 803, 804, 805, 806, 807, 808, 809, 810, 811, 812, 813, 814, 815, 816, 817, 818, 819, 820, 821, 822, 823, 824, 825, 826, 827, 828, 829, 830, 831, 832, 833, 834, 835, 836, 837, 838, 839, 840, 841, 842, 843, 844, 845, 846, 847, 848, 849, 850, 851, 852, 853, 854, 855, 856, 857, 858, 859, 860, 861, 862, 863, 864, 865, 866, 867, 868, 869, 870, 871, 872, 873, 874, 875, 876, 877, 878, 879, 880, 881, 882, 883, 884, 885, 886, 887, 888, 889, 890, 891, 892, 893, 894, 895, 896, 897, 898, 899, 900, 901, 902, 903, 904, 905, 906, 907, 908, 909, 910, 911, 912, 913, 914, 915, 916, 917, 918, 919, 920, 921, 922, 923, 924, 925, 926, 927, 928, 929, 930, 931, 932, 933, 934, 935, 936, 937, 938, 939, 940, 941, 942, 943, 944, 945, 946, 947, 948, 949]);
// Entries follow the character bible IDs; role props are model-review equipment.
const profiles = [
  ['키라','연금술사','Ranger'],
  ['아스게르','촌장','Mage','#59484b','#c7b7a6','council','scroll',.97],
  ['티라','펍 주인','Ranger','#8a4550','#6e4131','bun','mug',1],
  ['스벤','대장장이','Barbarian','#593b31','#583c34','smith','hammer',1.07],
  ['시그네','잡화점 주인','Rogue','#876945','#684332','bob','ledger',.96],
  ['토르킬','광산 감독','Knight','#4f646c','#777374','cap','plans',1.04],
  ['크누드','광부','Barbarian','#665037','#8f714f','miner','pickaxe',1.03],
  ['빌마','농장주','Ranger','#536f44','#ae7339','tail','seeds',.97],
  ['아네모네','꽃·약초 상인','Mage','#877361','#785050','braid','plant',.99],
  ['비야르케','사냥꾼','Ranger','#465641','#4f3b32','hood','bow',1.05],
  ['에스벤','낚시꾼','Rogue','#425868','#645745','brim','bucket',1.03],
  ['라스무스','목수','Knight','#8b603e','#714737','wood','saw',1.02],
  ['이안테','의사','Rogue','#c2c5af','#392d31','medic','medicine',1],
  ['테오프라스토스','은퇴한 연금술사','Mage','#675563','#d2cec5','elder','spellbook',.91],
  ['네펠리','도서관 사서','Mage','#4f5e7e','#4d334c','shawl','books',.95],
  ['프레야','모험가 길드 접수원','Knight','#83484e','#9e672d','uniform','map',.99],
  ['스텔리오스','식당 주인','Barbarian','#bfb5a0','#533729','chef','spoon',1.04],
  ['비고','검사·용병','Knight','#5e6779','#735039','guard','sword',1.06],
  ['칼리스타','마법사·모험가','Mage','#383673','#352c59','witch','wand',1.01],
  ['아킬레아스','도적·탐험가','Rogue_Hooded','#384a48','#402f32','scout','dagger',1.02],
  ['다프니','행상인','Ranger','#a46643','#633a2e','traveler','pack',.99],
].map(([name,role,base,color,hair,style,prop,height],id)=>({id,name,role,base,color,hair,style,prop,height}));

const women=new Set([2,4,7,8,12,14,15,18,20]);

function npcAppearance(rig, model, skin, person, prop) {
  const {style,color,hair}=person;
  const skeleton=skin.skeleton;
  const bone=name=>skeleton.bones.find(b=>b.name===name);
  function attach(object,name,x,y,z) {
    object.position.set(x,y,z);rig.add(object);rig.updateMatrixWorld(true);bone(name).attach(object);
  }
  function fitted(name,mat,center,scales,anchor,geometry=new T.SphereGeometry(1,18,12)) {
    const m=new T.Mesh(geometry,cloth(mat));m.name=name;m.scale.set(...scales);attach(m,anchor,...center);return m;
  }
  function headwear(kind,shade) {
    const shapes={
      cap:[[0,0],[.53,0],[.53,.053],[.44,.066],[.42,.21],[.29,.29],[0,.31]],
      low:[[0,0],[.49,0],[.50,.07],[.39,.10],[.39,.25],[.29,.29],[0,.31]],
      brim:[[0,0],[.65,0],[.64,.056],[.41,.082],[.37,.274],[.26,.305],[0,.324]],
      chef:[[0,0],[.35,0],[.35,.12],[.43,.16],[.48,.32],[.38,.45],[.23,.5],[0,.52]],
      wrap:[[0,0],[.48,0],[.53,.076],[.49,.19],[.42,.32],[.23,.43],[0,.45]],
    };
    const g=new T.LatheGeometry(shapes[kind].map(([r,y])=>new T.Vector2(r,y)),24);
    const m=fitted('Tailored headwear',shade,[0,kind==='chef'?1.90:1.94,-.03],[1,1,.94],'head',g);
    if(kind==='brim'||kind==='cap')m.rotation.z=.085;
  }
  function chestLayer(name,shade,halfWidth,top,bottom,depth) {
    const points=[],faces=[];
    for(let row=0;row<=12;row++) {
      const f=row/12, y=T.MathUtils.lerp(top,bottom,f);
      const width=halfWidth*(.77+.23*f);
      for(let col=0;col<=14;col++) {
        const u=col/7-1;
        points.push(width*u,y,depth+(1-u*u)*.075+Math.sin(Math.PI*f)*.02);
      }
    }
    for(let r=0;r<12;r++)for(let c=0;c<14;c++){const i=r*15+c;faces.push(i,i+1,i+15,i+15,i+1,i+16);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex(faces);g.computeVertexNormals();
    const fabric=new T.SkinnedMesh(g,cloth(shade));fabric.name=name;
    const indices=[],weights=[];
    const ids=['hips','spine','chest'].map(n=>skeleton.bones.indexOf(bone(n)));
    for(let i=0;i<points.length;i+=3){
      const y=points[i+1],h=T.MathUtils.smoothstep(y,.53,.82),c=T.MathUtils.smoothstep(y,.79,1.11);
      indices.push(...ids,0);weights.push(1-h,h*(1-c),h*c,0);
    }
    g.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(weights,4));
    rig.add(fabric);fabric.bind(skeleton,skin.bindMatrix);fabric.frustumCulled=false;
  }
  model.traverse(o=>{
    if(!o.isSkinnedMesh)return;
    o.frustumCulled=false;
    const limb=/Arm/.test(o.name),head=/_Head/.test(o.name);
    if(/BearHat|Helmet|Quiver/.test(o.name) || /_Hat/.test(o.name)&&style!=='witch' ||
       /_Cape/.test(o.name)&&!['council','elder','witch','scout','hunter'].includes(style)) {
      o.visible=false;return;
    }
    if(head && person.base==='Ranger' && women.has(person.id)) {
      const index=o.geometry.index.array, keep=[];
      for(let i=0;i<index.length;i+=3) {
        const tri=[index[i],index[i+1],index[i+2]];
        if(!tri.every(x=>rangerFaceDetails.has(x)))keep.push(...tri);
      }
      o.geometry.setIndex(keep);o.geometry.computeVertexNormals();
    }
    const mat=o.material.clone(), src=mat.map?.image;
    if(!src) return;
    // Preserve face/skin atlas cells. Recolor the cloth on its own copy.
    if(limb || /_Leg/.test(o.name)) { o.material=mat;return; }
    const palette=document.createElement('canvas');
    palette.width=src.width;palette.height=src.height;
    const context=palette.getContext('2d');
    context.drawImage(src,0,0);
    if(head) {
      const slots={Ranger:[1,0],Mage:[1,0],Rogue:[1,0],Barbarian:[1,0],Knight:[1,0],Rogue_Hooded:[1,0]};
      const slot=slots[person.base];
      if(person.base==='Ranger'){
        const g=context.createLinearGradient(0,0,0,palette.height/4);
        g.addColorStop(0,hair);g.addColorStop(1,new T.Color(hair).multiplyScalar(.51).getStyle());
        context.fillStyle=g;context.fillRect(slot[0]*palette.width/8,0,palette.width/8,palette.height/4);
      }
    }else {
      context.globalCompositeOperation='multiply';
      context.fillStyle=new T.Color(color).lerp(new T.Color('#ffffff'),.22).getStyle();
      context.fillRect(0,0,palette.width,palette.height);
    }
    const tex=new T.CanvasTexture(palette);tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;
    mat.map=tex;
    o.material=mat;
  });
  const hats={cap:['cap','#526d70'],miner:['low','#8c6d47'],brim:['brim','#8e663e'],chef:['chef','#e0d7c2'],hood:['wrap','#4f6651'],traveler:['wrap','#a86a48']};
  if(hats[style])headwear(...hats[style]);
  if(['council','elder'].includes(style)){
    fitted('Silver hair crown',hair,[0,2.013,-.133],[.474,.278,.371],'head');
    fitted('Silver hair at nape',hair,[0,1.75,-.280],[.372,style==='elder'?.416:.264,.229],'head');
    fitted('Silver chin beard',hair,[0,1.286,.296],[.187,style==='elder'?.25:.143,.098],'head');
  }
  if(['bun','tail','braid','medic','uniform','bob','shawl'].includes(style)) {
    const long=['tail','braid','medic','uniform'].includes(style);
    fitted('Styled back hair',hair,[0,1.91,-.198],[.455,.314,.294],'head');
    if(long){
      fitted('Hair tied at nape',hair,[.05,1.73,-.43],[.135,.143,.145],'head');
      for(let i=0;i<(style==='braid'?4:2);i++)
        fitted('Hair plait',hair,[.05+.032*i,1.64-.12*i,-.43+.021*i],[.10-.012*i,.107,.112-.009*i],'head');
    }else if(style==='bun'){
      fitted('High bun',hair,[0,2.18,-.307],[.199,.179,.182],'head');
    }else {
      for(const side of [-1,1]) fitted('Jaw-length hair',hair,[side*.353,1.57,-.088],[.118,.264,.16],'head');
    }
  }
  if(style==='smith'||style==='wood'||style==='bun'||style==='chef')
    chestLayer('Work apron',style==='smith'?'#774630':style==='wood'?'#99603f':style==='bun'?'#cfa991':'#e3d6be',.289,1.035,.405,.288);
  if(style==='medic')chestLayer('Clinic coat front','#dddccc',.314,1.14,.38,.283);
  if(style==='uniform')chestLayer('Guild waistcoat','#a65760',.272,1.105,.60,.286);
  if(style==='shawl')chestLayer('Library shoulder shawl','#687d9c',.341,1.19,.84,.261);
  if(style==='council')chestLayer('Council coat facing','#8a5d62',.303,1.1,.412,.274);
  if(style==='bob')chestLayer('Shopkeeper vest','#a68563',.278,1.10,.675,.258);
  if(style==='braid')chestLayer('Herbalist front panel','#a59975',.294,1.06,.49,.274);
  if(style==='tail')chestLayer('Farm work sash','#a5b170',.257,.84,.68,.235);
  if(style==='elder')chestLayer('Layered scholar stole','#7d647d',.254,1.145,.42,.301);
  if(style==='guard'){
    fitted('Stowed helmet clasp','#be9a6a',[-.32,.72,.19],[.064,.065,.033],'spine');
  }
  if(style==='traveler'||style==='scout'){
    fitted('Travel pack body',style==='traveler'?'#926543':'#545044',[0,.84,-.27],[.306,.376,.184],'spine');
    fitted('Pack flap','#77503b',[0,1.055,-.403],[.283,.14,.077],'chest');
  }
  if(style==='plant'||style==='braid'){
    const stems=[[0,.02,0],[.084,.065,.035],[-.081,.042,-.008]];
    for(const [x,y,z] of stems)fitted('Herbal sprig','#648962',[.28+x,.72+y,.31+z],[.028,.074,.021],'spine');
  }
  if(!prop) return;
  const handProps=new Set(['mug','hammer','pickaxe','bucket','saw','spoon','sword','wand','dagger']);
  const onHand=handProps.has(person.prop);
  const propsBox=new T.Box3().setFromObject(prop),sz=propsBox.getSize(new T.Vector3()),center=propsBox.getCenter(new T.Vector3());
  const scale=({sword:.90,pickaxe:.74,bow:.80,wand:.48,hammer:.53,saw:.60,dagger:.49,pack:.43,bucket:.45,spellbook:.51,plant:.28,mug:.30,spoon:.42})[person.prop]??.37;
  const socket=new T.Group();socket.name='Role prop '+person.prop;
  socket.add(prop);
  prop.position.sub(center);
  socket.scale.setScalar(scale/Math.max(sz.x,sz.y,sz.z,.01));
  if(onHand){
    const hand=bone('handslotr')??bone('handr');hand.add(socket);
    socket.position.set(0,.11,.02);
    if(!['mug','bucket'].includes(person.prop))socket.rotation.z=Math.PI/2;
  }else if(person.prop==='bow'){
    attach(socket,'spine',-.19,.97,-.31);socket.rotation.z=.47;
  }else if(person.prop==='pack'){
    attach(socket,'spine',.31,.83,-.13);
  }else {
    attach(socket,'spine',person.id%2===0?-.28:.28,.68,.23);
    socket.rotation.z=person.id%2===0?-.18:.18;
  }
}


// +Z is south. Scale is a single multiplier on the original model.
const buildings=[
 ['workshop','키라의 공방','homeBlueA',-12,8,9.25,0,'#806095','potion'],
 ['shop','잡화점','marketGreen',-16,-5.5,7.6,0,'#668054','crate'],
 ['forge','대장간','forgeRed',28,-4.7,8.7,0,'#a16a50','hammer'],
 ['wood','목공방','millGreen',29,-17,6.7,0,'#957454','saw'],
 ['clinic','진료소','homeGreenA',-14,-17,9.7,0,'#809165','potion'],
 ['library','도서관','churchBlue',-6.1,-20,6.4,0,'#6f7294','book'],
 ['guild','모험가 길드','barracksRed',15.1,-14.4,7.0,0,'#9d5256','shield'],
 ['pub','펍','tavernYellow',12,13,7.8,Math.PI,'#a67940','mug'],
 ['restaurant','식당','homeRedB',-1,19.8,9.7,Math.PI,'#a66b53','basket'],
 ['study','테오프라스토스의 연구실','homeBlueB',-23,-18,8.5,0,'#85739f','scroll'],
 ['hall','촌장 집무실','hallGreen',3.2,-23.4,8.2,0,'#75845c','scroll'],
 ['farm','빌마의 농장','millYellow',-35.1,4.5,7.4,0,'#a18850','basket'],
 ['home1',null,'homeRedA',-20.2,8.5,8.4,0,null,null],
 ['home2',null,'homeGreenB',-26.6,11.7,8.25,.12,null,null],
 ['home3',null,'homeYellowA',23,17.5,8.8,Math.PI,null,null],
 ['home4',null,'homeBlueA',30,14.7,8.6,-Math.PI/2,null,null],
].map(([id,name,asset,x,z,scale,turn,color,icon])=>({id,name,asset,x,z,scale,turn,color,icon}));
const streets=[
 {line:[[-37,3],[-31,1.9],[-24,1.2],[-18,1.1],[-12.2,1.5],[-5.7,2.8],[.7,2.9],[7,3.3],[16.5,4.2],[23.8,2.6],[34,2.5]],width:[3,3.25,3.8,3.8,4.2,4.6,5.4,5.1,4.5,3.65,3.3]},
 {line:[[-27.5,-24],[-27,-11],[-25,-4],[-19,1.6],[-16,5],[-16.3,12.1],[-15.2,17.1],[-8,22],[-3.5,24]],width:[2.4,2.75,2.8,3,2.75,2.55,2.62,2.62,2.4]},
 {line:[[-16,-11],[-11,-10.8],[-5,-11.1],[1.8,-11.6],[8,-9.5],[12,-6.6],[12,-1],[13,3.8],[12.9,7.7],[13,20.8],[16,25]],width:[2.8,3,3.1,3.1,4.0,3.95,4,4.3,4,3.1,2.8]},
 {line:[[-4.6,-11.6],[-3.2,-5.5],[-2.45,.3],[-2.75,6.4],[-3.0,12.5],[-2.4,16.1]],width:[3.0,3.2,3.5,3.6,3.1,2.6]},
 {line:[[18,2],[23.7,1.5],[29,1.8],[33.5,-1.5],[35,-8.5],[30,-12.1]],width:[2.6,3.05,3.0,2.9,2.7,2.5]},
 {line:[[19.5,4],[21.2,8.5],[25.8,10.2],[28.1,10.2],[34.2,9.8]],width:[2.5,2.4,2.9,2.6,2.5]},
];
const gardens=[
 [-10,11.1,2.9,1.18,'lavender'],[-20.4,11.7,1.6,1,'cream'],[1.1,-5.4,2.7,1.16,'pink'],[5.3,6.2,2.3,1.1,'lavender'],
 [17.35,-6.74,2.55,1.15,'cream'],[-17.4,-1.6,2.6,1,'pink'],[-26,4.2,2.15,.95,'lavender'],[27,10.3,2.8,1.1,'cream'],
 [-7.6,-15,2.2,1.2,'lavender'],[-3.9,15.4,2.1,1.1,'cream'],[-23.5,-12.5,1.6,1.05,'pink']
];
const landmarks=[
 [0,0.65],[5.4,-2.3],[-7.1,-2.55],[-11.7,12.7],[15.8,-6.35],[11.9,5.0],
 [-18.6,2.25],[-26.7,1.0],[-33,10.2],[25.1,1.0],[29,-11.7],[-12,-11.2],[-3.4,-10.8],[3.6,-9.9],
 [-21.5,17.2],[28.1,10.5],[-3.2,13.4],[18.3,1.8],[15.4,7.3],[3.6,7.6]
];

const $=id=>document.getElementById(id), status=$('status'), world=$('world');
const scene=new T.Scene();
scene.background=new T.Color('#9bbbaa');scene.fog=new T.Fog('#9bbbaa',46,104);
let renderer;
try { renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'}); }
catch(error){status.textContent='이 브라우저에서 3D 화면을 열 수 없습니다.';throw error;}
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13;
world.append(renderer.domElement);
const camera=new T.PerspectiveCamera(40,1,.2,145);
new ResizeObserver(()=>{
 const w=world.clientWidth,h=world.clientHeight;
 if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
}).observe(world);
const daylight=new T.HemisphereLight('#fff4d9','#879e87',2.1);scene.add(daylight);
const sun=new T.DirectionalLight('#ffe8be',2.38);sun.position.set(-18,27,13);scene.add(sun);
const skyBounce=new T.DirectionalLight('#c9defc',.47);skyBounce.position.set(23,9,-24);scene.add(skyBounce);

const assets=new GLTFLoader(),models=new Map(),paints=new Map();
const scenery=new T.Group(),actors=new T.Group();scene.add(scenery,actors);
const blockers=[],built=[],occluders=[],npc=[];
const rng=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const rand=rng(386);
async function assetBytes(el){
 if(el.dataset.alias)el=$(el.dataset.alias);
 let bytes;
 if(el.dataset.file){
  const r=await fetch(el.dataset.file);
  if(!r.ok)throw Error('Missing file: '+el.dataset.file);
  bytes=await r.arrayBuffer();
 }else{
  const s=el.textContent.trim();
  bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(s).buffer:Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer;
 }
 if(!el.dataset.gzip)return bytes;
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 return new Response(stream).arrayBuffer();
}
async function load(id) {
 const element=$('asset-'+id);
 if(!element)throw Error('Missing asset: '+id);
 return assets.parseAsync(await assetBytes(element),'');
}
function model(id){
 if(!models.has(id))models.set(id,load(id).then(m=>m.scene));
 return models.get(id);
}
function paint(color){
 if(!paints.has(color))paints.set(color,new T.MeshStandardMaterial({color,roughness:.90}));
 return paints.get(color);
}
function box(parent,color,w,h,d,x,y,z){
 const o=new T.Mesh(new T.BoxGeometry(w,h,d),paint(color));o.position.set(x,y,z);parent.add(o);return o;
}
function dimensions(o){
 const a=new T.Box3().setFromObject(o);
 if(a.isEmpty())throw Error('Empty scenery');
 return {box:a,size:a.getSize(new T.Vector3()),center:a.getCenter(new T.Vector3())};
}
function circle(radius,x,z,color,y=.013){
 const obj=new T.Mesh(new T.CircleGeometry(radius,42),paint(color));
 obj.rotation.x=-Math.PI/2;obj.position.set(x,y,z);scenery.add(obj);return obj;
}
const shadeCanvas=document.createElement('canvas');shadeCanvas.width=shadeCanvas.height=128;
const ctx=shadeCanvas.getContext('2d');
const fade=ctx.createRadialGradient(64,64,4,64,64,63);
fade.addColorStop(0,'#24392485');fade.addColorStop(.57,'#263c2552');fade.addColorStop(1,'#263c2500');
ctx.fillStyle=fade;ctx.fillRect(0,0,128,128);
const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(shadeCanvas),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});
function shadow(x,z,w,d,r=0,y=.035,parent=scenery){
 const obj=new T.Mesh(new T.PlaneGeometry(w,d),shade);
 obj.rotation.set(-Math.PI/2,0,r);obj.position.set(x+.32,y,z+.20);parent.add(obj);
}
function blocker(x,z,w,d,key){
 const b={x,z,w,d,key};blockers.push(b);return b;
}
const placementLog=[];
function occlude(node,rect,list=occluders) {
 const mats=[];
 node.traverse(o=>{
  if(!o.isMesh)return;
  if(Array.isArray(o.material))o.material=o.material.map(m=>m.clone());
  else o.material=o.material.clone();
  mats.push(...[o.material].flat());
 });
 list.push({node,rect,mats,alpha:1,requested:1});
}
async function prop(id,x,z,opts={}){
 const base=(await model(id)).clone(true),p=new T.Group(),a=dimensions(base);
 const s=opts.factor??(opts.height?opts.height/a.size.y:opts.span?opts.span/Math.max(a.size.x,a.size.z):1);
 base.position.sub(new T.Vector3(a.center.x,a.box.min.y,a.center.z));
 p.add(base);p.scale.setScalar(s);
 const major=opts.align&&a.size.z>a.size.x?Math.PI/2:0;
 p.rotation.y=major+(opts.turn??0);
 p.position.set(x,opts.y??0,z);p.name=opts.name??id;scenery.add(p);
 const b=dimensions(p).size;
 if(opts.solid)blocker(x,z,b.x*(opts.shrink??1),b.z*(opts.shrink??1),p.name);
 placementLog.push({id,name:p.name,x,z,y:p.position.y,w:b.x,h:b.y,d:b.z});
 if(opts.shadow)shadow(x,z,b.x*(opts.shadowFactor??1.38),b.z*(opts.shadowFactor??1.37),0,opts.y?opts.y+.004:.048);
 if(opts.occlusion)occlude(p,{x,z,w:b.x*.77,d:b.z*.77,h:b.y});
 return {node:p,size:b,base};
}
function road({line,width},color,y){ if(y>=0){if(color!=="#a49476")villageApproaches.push({line,width});return;}
 const points=line.map(([x,z])=>new T.Vector3(x,y,z));
 const vv=[],idx=[];
 for(let i=0;i<points.length;i++){
  const tangent=points[Math.min(i+1,points.length-1)].clone().sub(points[Math.max(0,i-1)]).normalize();
  const wing=new T.Vector3(-tangent.z,0,tangent.x).multiplyScalar(width[i]/2);
  for(const sign of [-1,1])vv.push(...points[i].clone().addScaledVector(wing,sign).toArray());
  if(i){const a=i*2;idx.push(a-2,a,a-1,a-1,a,a+1);}
 }
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(vv,3));geom.setIndex(idx);geom.computeVertexNormals();
 const obj=new T.Mesh(geom,new T.MeshStandardMaterial({color,roughness:1,side:T.DoubleSide}));scenery.add(obj);
}
function ground() {
 const ground=new T.Mesh(new T.PlaneGeometry(150,132),paint('#83995f'));
 ground.rotation.x=-Math.PI/2;ground.position.y=-.05;scenery.add(ground);
 for(const [x,z,r,c] of [[-30,7,16,'#789655'],[29,-14,17,'#7b9459'],[-23,-18,15,'#859e63'],[21,16,18,'#91a36a'],[0,-22,17,'#81975b']])circle(r,x,z,c,-.042+rand()*.004);
 // The village ground atlas includes the streets.
 circle(7.0,.42,.21,'#a69581',.013);circle(6.76,.42,.21,'#b8ab96',.021);
 // Worn, staggered cobbles around the square and the two landmark fronts.
 const mat=new T.MeshStandardMaterial({roughness:1});
 const geo=new T.CylinderGeometry(.5,.53,.09,6,1);
 const stones=new T.InstancedMesh(geo,mat,1250),m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),axis=new T.Vector3(0,1,0);
 let i=0;
 const colors=['#bdb09a','#c6b9a1','#a99f8e','#cfc0a6','#b5aa98','#c0b293','#afa896'];
 function cobble(x,z,f=1){
  p.set(x+(rand()-.5)*.10,.015+rand()*.002,z+(rand()-.5)*.11);
  q.setFromAxisAngle(axis,rand()*6.283);
  s.set((.48+rand()*.15)*f,.75,(.45+rand()*.13)*f);
  m.compose(p,q,s);stones.setMatrixAt(i,m);
  stones.setColorAt(i,new T.Color(colors[Math.floor(rand()*colors.length)]));i++;
 }
 for(let z=-6.3;z<7;z+=.48)for(let x=-6.3;x<7;x+=.50){
  const sx=x+(Math.floor((z+6.3)/.48)%2)*.23;
  if(Math.hypot(sx-.42,z-.21)<6.52)cobble(sx,z);
 }
 for(const [cx,cz,w,d] of [[14.4,6.45,6.2,2.7],[15.8,-7.25,7.0,2.7]])for(let z=cz-d/2;z<cz+d/2;z+=.59)for(let x=cx-w/2;x<cx+w/2;x+=.65)if(rand()>.16)cobble(x,z,1.23);
 stones.count=i;scenery.add(stones);
}
const signs=[];
function signBoard(title,color,x,z,angle=0,parent=scenery,y=0,scale=1) {
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=148;
 const c=canvas.getContext('2d');
 c.fillStyle='#513c32';c.fillRect(0,0,512,148);
 c.fillStyle='#78604a';c.fillRect(8,8,496,132);
 c.fillStyle=color;c.fillRect(19,19,474,110);
 c.strokeStyle='#e6ce98';c.lineWidth=3;c.strokeRect(26,25,460,98);
 c.fillStyle='#fff1d1';c.font='bold 52px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(title,256,74,432);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
 const width=Math.max(1.85,Math.min(3.0,.37*title.length));
 const frame=new T.Group();frame.position.set(x,y,z);frame.rotation.y=angle;frame.scale.setScalar(scale*1.2);frame.name=title+' 간판';parent.add(frame);
 const post='#795647';
 if(parent===scenery){
  box(frame,'#59362c',width+.18,.098,.225,0,1.563,0);
  box(frame,'#c8965d',width+.09,.06,.18,0,.903,0);
  for(const x of [-width*.4,width*.4])box(frame,'#c28b49',.15,.138,.14,x,1.651,0);
 }
 for(const dx of [-width*.40,width*.40])box(frame,post,.075,1.49,.09,dx,.745,0);
 const board=new T.Mesh(new T.PlaneGeometry(width,.58),new T.MeshBasicMaterial({map:texture}));
 board.position.set(0,1.22,.066);frame.add(board);
 const back=board.clone();back.rotation.y=Math.PI;back.position.z=-.066;frame.add(back);signs.push({title,x,z});
}
function offset(b,distance,side=0){
 return [b.x+Math.sin(b.turn)*distance+Math.cos(b.turn)*side,b.z+Math.cos(b.turn)*distance-Math.sin(b.turn)*side];
}
