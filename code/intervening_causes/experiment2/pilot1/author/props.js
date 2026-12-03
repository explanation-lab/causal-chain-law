// Added props use the same metre scale as the original Blender sets.
function visitProps(scene,id){
 const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z);
 const palette=new Map();
 function mesh(p,geo,color,x=0,y=0,z=0){
  if(!palette.has(color))palette.set(color,new T.MeshStandardMaterial({color,roughness:.64}));
  const o=new T.Mesh(geo,palette.get(color));p.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o;
 }
 function group(p=scene){const g=new T.Group();p.add(g);return g;}
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,20,16);
 function box(p,x,y,z,w,h,d,col){const o=mesh(p,cube,col,x,y,z);o.scale.set(w,h,d);return o;}
 function oval(p,x,y,z,w,h,d,col){const o=mesh(p,sphere,col,x,y,z);o.scale.set(w,h,d);return o;}
 function cylinder(p,x,y,z,top,bottom,h,col){return mesh(p,new T.CylinderGeometry(top,bottom,h,28),col,x,y,z);}
 function tube(p,pts,r,col){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),32,r,8,false),col);}
 function vessel(p,profile,color){const o=mesh(p,new T.LatheGeometry(profile.map(v=>new T.Vector2(...v)),44),color);o.material.side=T.DoubleSide;return o;}
 function wet(col){
  const g=group(),shape=new T.Shape();
  for(let j=0;j<=72;j++){const a=j*Math.PI/36,k=1+.058*Math.cos(3*a)+.065*Math.sin(5*a);const x=.64*k*Math.cos(a),z=.37*k*Math.sin(a);if(j)shape.lineTo(x,z);else shape.moveTo(x,z);}
  const o=mesh(g,new T.ShapeGeometry(shape),col);o.rotation.x=-Math.PI/2;o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.74;o.material.depthWrite=false;o.castShadow=false;
  for(const [x,z,s] of [[-.12,-.17,.18],[.23,.12,.08]]){const glint=oval(g,x,.006,z,s,.004,.014,0xf2f5da);glint.castShadow=false;}return g;
 }
 function tiles(x,z,rows,cols,y=.013){
  for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)box(scene,x+i*.62,y-.024,z+j*.62,.612,.047,.612,(i+j)%2?0xe0ccae:0xeddcbe);
 }
 function bin(x,z,w,d,h){
  // One closed shell: no intersecting panels or shared coplanar surfaces.
  const g=group(),vertices=[];g.position.set(x,.011,z);
  function ring(width,depth,y){
   const a=width/2,b=depth/2,r=.029;
   return [[-a+r,y,-b],[-a,y,-b+r],[-a,y,b-r],[-a+r,y,b],[a-r,y,b],[a,y,b-r],[a,y,-b+r],[a-r,y,-b]];
  }
  const loops=[ring(w-.045,d-.045,0),ring(w,d,h),ring(w-.052,d-.052,h),ring(w-.089,d-.089,.045)];
  function quad(a,b,c,d){vertices.push(...a,...b,...c,...a,...c,...d);}
  for(let i=0;i<8;i++){
   const j=(i+1)%8;
   for(let k=0;k<3;k++)quad(loops[k][i],loops[k][j],loops[k+1][j],loops[k+1][i]);
   vertices.push(0,.045,0,...loops[3][i],...loops[3][j],0,0,0,...loops[0][j],...loops[0][i]);
  }
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geometry.computeVertexNormals();
  mesh(g,geometry,0x64a69d);return g;
 }
 const p={};
 if(id==='wagon'||id==='picnic'){
  const juice=id==='picnic',fluid=juice?0xb62c4e:0x458eb5;
  p.jug=group();
  if(juice){
   // Opaque enamel leaves the fingers visibly outside the body of the pitcher.
   vessel(p.jug,[[.004,0],[.094,.006],[.113,.045],[.126,.242],[.127,.258],[.112,.259],[.106,.05],[.004,.042]],0x3998a5);
   p.liquid=cylinder(p.jug,0,.13,0,.111,.09,.202,fluid);
   tube(p.jug,[[.108,.214,0],[.196,.231,0],[.215,.193,0],[.210,.118,0],[.187,.085,0],[.101,.084,0]],.016,0x286371);
   const spout=mesh(p.jug,new THREE.BufferGeometry(),0x3998a5);
   const points=[-.096,.211,-.061,-.17,.263,0,-.096,.211,.061,-.116,.258,-.048,-.17,.263,0,-.096,.211,-.061,-.096,.211,.061,-.17,.263,0,-.116,.258,.048];
   spout.geometry.setAttribute('position',new THREE.Float32BufferAttribute(points,3));spout.geometry.computeVertexNormals();spout.material.side=THREE.DoubleSide;
   for(const side of [-1,1]){
    oval(p.jug,0,.137,side*.113,.051,.056,.008,0xf7a43e);
    oval(p.jug,.014,.192,side*.117,.028,.012,.007,0x386b43);
   }
  }else{
   vessel(p.jug,[[.002,0],[.13,.012],[.155,.065],[.175,.29],[.176,.314],[.151,.315],[.142,.095],[.002,.083]],0x168d9f);
   p.liquid=cylinder(p.jug,0,.13,0,.158,.125,.235,fluid);
   tube(p.jug,[[-.165,.25,0],[-.16,.42,0],[0,.50,0],[.16,.42,0],[.165,.25,0]],.018,0xe9d099);
  }
  p.stream=cylinder(scene,0,0,0,juice?.016:.022,juice?.023:.029,1,fluid);p.wet=wet(fluid);
  if(juice){
   tiles(-1.93,-.93,5,8);
   p.rivulet=Array.from({length:9},(_,i)=>cylinder(scene,0,0,0,.012-.0004*i,.0125-.0004*i,1,fluid));
   p.cup=group();vessel(p.cup,[[.004,0],[.048,.002],[.066,.115],[.058,.116],[.043,.019],[.004,.018]],0xf4cc59);
   p.cup.position.set(.35,.766,-.535);
  }else{
   const splashMaterial=new T.MeshPhysicalMaterial({color:0x4dabc5,roughness:.15,
    clearcoat:.75,transparent:true,opacity:.87,depthWrite:false});
   p.spray=Array.from({length:32},(_,i)=>{
    const r=.021+.005*(i%4),drop=oval(scene,0,0,0,r,r,r,0x4dabc5);
    drop.material=splashMaterial;drop.castShadow=false;drop.userData.radius=r;return drop;
   });
   p.waterTop=group(p.jug);cylinder(p.waterTop,0,0,0,.145,.143,.006,0x479dba);
   oval(p.waterTop,-.047,.004,.013,.046,.002,.012,0xbce6e7);
   p.splashMarks=Array.from({length:4},()=>wet(fluid));
   for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const x=3.65+.62*i,z=-.65+.62*j;
    const hill=x=>.204+3.45*(1-T.MathUtils.smoothstep(x,-3.65,4.5));
    const stone=box(scene,x,hill(x)+.007,z,.618,.046,.615,(i+j)%2?0xdbc6a6:0xeedcc2);
    stone.rotation.z=Math.atan2(hill(x+.29)-hill(x-.29),.58);
   }const pot=group();pot.position.set(4.40,.223,-.45);cylinder(pot,0,.19,0,.33,.23,.38,0xbf6c46);
   p.potWater=cylinder(pot,0,.383,0,.291,.291,.004,fluid);
   p.waterfall=Array.from({length:16},(_,i)=>cylinder(scene,0,0,0,i<8?.021:.014,i<8?.023:.016,1,fluid));
   for(const obj of [p.potWater,...p.waterfall])obj.visible=false;
   for(let i=0;i<5;i++){const x=.19*Math.cos(i*1.25),z=.13*Math.sin(i*1.25),h=.48+.07*(i%3);cylinder(pot,x,h, z,.012,.012,.30,0x498348);for(let k=0;k<5;k++)oval(pot,x+.056*Math.cos(k*1.26),h+.14+.045*Math.sin(k*1.26),z,.05,.05,.024,0xf3a646);oval(pot,x,h+.14,z+.015,.037,.037,.025,0x8f6637);}
  }
 }
 if(id==='blocks'){
  p.mat=group();const roll=cylinder(p.mat,0,0,0,.135,.135,.57,0x408a96);roll.rotation.z=Math.PI/2;
  for(const side of [-1,1]){
   const spiral=[];for(let i=0;i<60;i++){const a=i*.22,r=.012+.0019*i;spiral.push([side*.287,r*Math.cos(a),r*Math.sin(a)]);}tube(p.mat,spiral,.008,0xa3d5c4);
   const stripe=cylinder(p.mat,side*.19,0,0,.137,.137,.027,0xf2ce72);stripe.rotation.z=Math.PI/2;
  }
  // The contrasting fabric edge travels around the circumference as the mat rolls.
  box(p.mat,0,.126,.044,.55,.020,.045,0xefd288);
  for(const side of [-1,1])tube(p.mat,[[side*.292,.019,.017],[side*.292,.094,.069]],.012,0xf4d68a);
  p.bin=bin(1.39,-.20,.66,.64,.48);box(scene,2.67,.008,.75,1.07,.016,.76,0x77b9aa);
 }
 if(id==='shelf'){
  p.lastBook=box(scene,0,0,0,.062,.25,.22,0xce6844);p.lastBook.visible=false;p.bin=bin(1.22,.115,.49,.63,.36);
  for(const z of [.74,1.36])box(scene,2.28,.008,z,.78,.012,.029,0xd1a94d);
  // Two progressively lower treads at the free end of Ravi's stool.
  for(const [left,right,top] of [[2.264,2.75,.39],[2.75,3.22,.19]]){
   box(scene,(left+right)/2,(top+.006)/2,-.11,right-left,top-.006,.56,0x699b9c);
  }
 }
 if(id==='puddle'){
  p.bottleFlow=Array.from({length:7},(_,i)=>{
   const section=cylinder(scene,0,0,0,.014+i*.0005,.0145+i*.0005,1,0x4da4ba);
   section.castShadow=false;return section;
  });
  // The shelf is open on the aisle. The lower, displaced towel can be seen
  // falling behind Ivy without a cupboard or a swinging door in the shot.
  for(const x of [.51,1.06])for(const z of [-.52,-.12])box(scene,x,.36,z,.055,.72,.055,0x477c80);
  box(scene,.785,.73,-.32,.70,.09,.55,0xbe966a);
  for(const [j,color] of [0x719b93,0xd78e71].entries()){
   box(scene,.77,.793+j*.033,-.255,.44,.032,.28,color);
   box(scene,.61,.795+j*.033,-.11,.036,.023,.010,0xf1dfb6);
  }
  // An open gym bag at the gym end of the hall gives the clean towel a
  // visible destination after the bell. Its opening is at the child's reach.
  box(scene,-1.33,.45,-.61,.74,.08,.42,0xc49d70);
  for(const x of [-1.58,-1.08])box(scene,x,.21,-.61,.055,.42,.27,0x508d83);
  const bag=group();p.gymBag=bag;bag.position.set(-1.22,.49,-.52);
  box(bag,0,.04,0,.45,.08,.26,0x597d9d);
  for(const z of [-.105,.105]){box(bag,0,.14,z,.45,.16,.046,0x497690);tube(bag,[[-.14,.19,z],[-.09,.32,z],[.09,.32,z],[.14,.19,z]],.012,0xd8d5a9);}
  for(const x of [-.208,.208])box(bag,x,.14,0,.044,.16,.23,0x527f96);
  oval(bag,0,.14,.135,.050,.049,.010,0xf0ba6a);
  function towel(color,trim){
   const g=group(),w=.43,d=.28,geo=new T.PlaneGeometry(w,d,24,14),pos=geo.attributes.position;
   for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),z=pos.getY(i);
    pos.setXYZ(i,x,.028+.024*Math.cos(25*x)+.016*Math.sin(26*z+11*x),z);
   }
   geo.computeVertexNormals();const fabric=mesh(g,geo,color);fabric.material.side=T.DoubleSide;
   for(const x of [-.166,-.15])tube(g,Array.from({length:12},(_,i)=>{const z=-d/2+i*d/11;return [x,.032+.024*Math.cos(25*x)+.016*Math.sin(26*z+11*x),z];}),.005,trim);
   return g;
  }
  p.linen=towel(0xe3ac3d,0xfff4bf);p.loose=towel(0x5755a1,0xd6cef4);
  // Two shapes of the same fabric, including its stitched hem. The loose
  // half folds over before the towel enters the narrow opening of the bag.
  for(const cloth of p.linen.children){
   const pos=cloth.geometry.attributes.position;
   cloth.geometry.morphAttributes.position=[Math.PI/2,Math.PI].map(angle=>{
    const folded=pos.clone();
    for(let i=0;i<pos.count;i++){
     const x=pos.getX(i);
     if(x>0)folded.setXYZ(i,x*Math.cos(angle),pos.getY(i)+x*Math.sin(angle)+.007*(1-Math.cos(angle)),pos.getZ(i));
    }
    return folded;
   });
   cloth.updateMorphTargets();
  }
  // A low upright and open clip support the mop beside the gym table.
  cylinder(scene,-1.67,.023,-.39,.145,.150,.046,0x61787d);
  cylinder(scene,-1.67,.37,-.48,.016,.019,.70,0x6c888b);
  tube(scene,[[-1.70,.704,-.34],[-1.70,.704,-.397],[-1.67,.704,-.415],[-1.64,.704,-.395],[-1.64,.704,-.34]],.010,0x46676c);
  p.mopFilm=mopFilm(scene);
  p.mop=group();cylinder(p.mop,0,.59,0,.020,.022,1.12,0x487e8b);
  p.cottonHead=group(p.mop);
  cylinder(p.cottonHead,0,.108,0,.075,.089,.125,0x39899b);
  for(let i=0;i<24;i++){
   const a=i*2.4,x=Math.cos(a),z=Math.sin(a),length=.135+.065*(i%4)/3;
   tube(p.cottonHead,[[.052*x,.102,.052*z],[x*.083,.035,z*.092],[x*length,.016,z*length+.025*Math.sin(a*3)]],.016,i%3?0xe3e1c8:0xafc8c3);
  }
  p.bell=group();p.bell.position.set(1.99,1.94,-1.85);box(p.bell,0,0,0,.29,.31,.08,0x536b72);oval(p.bell,0,0,.066,.111,.113,.056,0xe3ab45);p.striker=box(p.bell,-.136,-.06,.066,.04,.12,.045,0x7c6461);
 }
 if(id==='steps'){
  // The rake lies along the back edge. A lower front edge supports the broom.
  box(scene,.94,.64,.105,1.38,.08,.81,0xb38358);
  for(const x of [.36,1.52])for(const z of [-.195,.395])box(scene,x,.30,z,.065,.59,.065,0x537e70);
  p.broom=group();cylinder(p.broom,0,.550,0,.024,.024,1.05,0xc37936);
  cylinder(p.broom,0,1.04,0,.026,.026,.10,0x385e61);
  box(p.broom,0,.09,0,.29,.10,.105,0x397f79);
  for(let i=0;i<13;i++)box(p.broom,-.142+i*.024,.043,.00,.020,.086,.095,i%2?0xbc873d:0xd7aa58);
  const rake=group();rake.position.set(1.44,.704,-.163);
  const shaft=cylinder(rake,-.39,0,0,.016,.016,.80,0xa76837);shaft.rotation.z=Math.PI/2;
  box(rake,0,0,0,.055,.047,.23,0x4b7881);
  for(let i=0;i<6;i++)tube(rake,[[.024,.009,-.10+i*.04],[.092,.020,-.10+i*.04],[.115,.045,-.10+i*.04]],.010,0x598693);
  p.toyBox=group();
  const toy=p.toyBox;
  box(toy,0,.014,0,.421,.028,.292,0x438c93);
  for(const z of [-.140,.140]){
   box(toy,0,.110,z,.419,.194,.024,0x4aabac);
   box(toy,0,.210,z,.438,.032,.031,0xefbc73);
  }
  for(const x of [-.201,.201]){
   box(toy,x,.110,0,.020,.194,.256,0x3e9a9f);
   box(toy,x,.210,0,.032,.032,.252,0xe6ac64);
   tube(toy,[[x,.193,-.059],[x,.250,-.040],[x,.250,.040],[x,.193,.059]],.014,0xd8a064);
  }
  const star=new T.Shape();
  for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.030:.068;const x=r*Math.cos(a),y=r*Math.sin(a);if(i)star.lineTo(x,y);else star.moveTo(x,y);}star.closePath();
  mesh(toy,new T.ShapeGeometry(star),0xffdf80,0,.115,.154);
  p.ball=group();oval(p.ball,0,0,0,.158,.158,.158,0xf8f6df);
  for(const [x,y,z] of [[0,0,.155],[.12,.080,.066],[-.12,.080,.068],[0,-.120,.094],[.14,-.051,0],[-.14,-.060,0]])oval(p.ball,x,y,z,.041,.041,.034,0x364651);
  // A gathered drawstring bag hangs below the palm on twin loops. The open
  // fabric mouth and the colored marbles inside remain distinct from her hand.
  p.sack=group();
  const panels=36,cloth=[],indices=[];
  for(const [j,[y,r]] of [[.012,.061],[.036,.111],[.105,.131],[.177,.120],[.20,.095],[.221,.103],[.237,.105]].entries()){
   for(let i=0;i<panels;i++){
    const a=i*Math.PI*2/panels,k=1+.052*Math.sin(6*a+.3*j)+.035*Math.cos(5*a);
    cloth.push(r*k*Math.cos(a),y+.006*Math.sin(5*a)*(j/6),r*.90*k*Math.sin(a));
    if(j){const lo=(j-1)*panels+i,loNext=(j-1)*panels+(i+1)%panels,hi=lo+panels,hiNext=loNext+panels;indices.push(lo,hi,loNext,loNext,hi,hiNext);}
   }
  }
  const pouch=new T.BufferGeometry();pouch.setAttribute('position',new T.Float32BufferAttribute(cloth,3));pouch.setIndex(indices);pouch.computeVertexNormals();
  const shell=mesh(p.sack,pouch,0xc96849);shell.material.side=T.DoubleSide;
  oval(p.sack,0,.021,0,.090,.020,.079,0xc96b4c);
  const cord=[];for(let i=0;i<=40;i++){const a=2*Math.PI*i/40;cord.push([.099*Math.cos(a),.205+.004*Math.cos(4*a),.09*Math.sin(a)]);}tube(p.sack,cord,.010,0xffdc8e);
  for(const z of [-.035,.035])tube(p.sack,[[-.080,.206,z],[-.062,.305,z],[0,.360,z],[.062,.304,z],[.080,.206,z]],.012,0xffdc8e);
  p.bagContents=group(p.sack);
  for(const [x,z,r,col] of [[-.045,-.015,.032,0xf4bd3f],[.031,-.032,.038,0x377ac6],[.019,.043,.030,0x58a078],[-.040,.034,.028,0xe49255]]){
   oval(p.bagContents,x,.212,z,r,r,r,col);oval(p.bagContents,x-r*.24,.224,z+r*.63,r*.22,r*.18,r*.20,0xfaf6db);
  }
  p.balls=Array.from({length:14},(_,i)=>{
   const g=group(),r=i===0?.062:.034+.004*(i%2);
   oval(g,0,0,0,r,r,r,[0x246ba8,0xefa742,0xdf735a,0x55926c][i%4]);oval(g,-r*.23,r*.50,r*.70,r*.25,r*.18,r*.14,0xfff3d7);return g;
  });
 }
 return p;
}
