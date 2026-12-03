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
  const g=group();g.position.set(x,0,z);box(g,0,.045,0,w,.08,d,0x45837e);
  for(const s of [-1,1]){box(g,s*(w/2-.03),h/2,0,.06,h,d,0x62a597);box(g,0,h/2,s*(d/2-.025),w-.08,h,.05,0x74b4a6);}
  box(g,0,h*.72,d/2+.002,.16,.035,.012,0x386a64);return g;
 }
 const p={};
 if(id==='wagon'||id==='picnic'){
  const juice=id==='picnic';p.jug=group();const col=juice?0xa6d9dd:0x168d9f;
  vessel(p.jug,[[.002,0],[.13,.012],[.155,.065],[.175,.29],[.176,.314],[.151,.315],[.142,.095],[.002,.083]],col);
  if(juice){const shell=p.jug.children[0];shell.material=shell.material.clone();shell.material.transparent=true;shell.material.opacity=.42;shell.material.depthWrite=false;}
  const fluid=juice?0xbb263e:0x458eb5;
  p.liquid=cylinder(p.jug,0,.13,0,.158,.125,.235,fluid);
  if(juice){tube(p.jug,[[.134,.25,0],[.254,.25,0],[.271,.19,0],[.229,.108,0],[.144,.085,0]],.023,0x438fa2);}
  else tube(p.jug,[[-.165,.25,0],[-.16,.42,0],[0,.50,0],[.16,.42,0],[.165,.25,0]],.018,0xe9d099);
  p.stream=cylinder(scene,0,0,0,.022,.029,1,fluid);p.wet=wet(fluid);
  if(juice){
   tiles(-1.93,-.93,5,8);p.cup=group();vessel(p.cup,[[.012,0],[.064,0],[.081,.145],[.070,.151],[.055,.025],[.005,.022]],0xf5cb56);p.cup.position.set(.30,.765,.235);
   box(scene,.735,.37,-.155,.62,.072,.36,0xb77e48);for(const dx of [-.225,.225])box(scene,.735+dx,.18,-.155,.065,.36,.28,0x497a6b);
  }else{
   p.spray=Array.from({length:24},()=>oval(scene,0,0,0,.037,.054,.039,0x389cc7));
   p.slosh=Array.from({length:5},(_,i)=>cylinder(scene,0,0,0,.039-.002*i,.044-.002*i,1,0x469cc7));
   for(let i=0;i<5;i++)for(let j=0;j<4;j++){
    const x=3.65+.62*i,z=-.65+.62*j;
    const hill=x=>.204+3.45*(1-T.MathUtils.smoothstep(x,-3.65,4.5));
    const stone=box(scene,x,hill(x)+.007,z,.618,.046,.615,(i+j)%2?0xdbc6a6:0xeedcc2);
    stone.rotation.z=Math.atan2(hill(x+.29)-hill(x-.29),.58);
   }const pot=group();pot.position.set(4.40,.223,-.45);cylinder(pot,0,.19,0,.33,.23,.38,0xbf6c46);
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
  bin(.83,-.67,.73,.62,.48);box(scene,2.67,.008,.75,1.07,.016,.76,0x77b9aa);
 }
 if(id==='shelf'){p.lastBook=box(scene,0,0,0,.062,.25,.22,0xce6844);p.lastBook.visible=false;bin(1.28,.035,.55,.49,.39);for(const z of [.74,1.36])box(scene,2.28,.008,z,.78,.012,.029,0xd1a94d);}
 if(id==='puddle'){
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
  const bag=group();bag.position.set(-1.22,.49,-.52);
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
  // A low upright and open clip support the mop beside the gym table.
  cylinder(scene,-1.67,.023,-.39,.145,.150,.046,0x61787d);
  cylinder(scene,-1.67,.37,-.48,.016,.019,.70,0x6c888b);
  tube(scene,[[-1.70,.704,-.34],[-1.70,.704,-.397],[-1.67,.704,-.415],[-1.64,.704,-.395],[-1.64,.704,-.34]],.010,0x46676c);
  p.mop=group();cylinder(p.mop,0,.59,0,.020,.022,1.12,0x487e8b);
  cylinder(p.mop,0,.108,0,.075,.089,.125,0x39899b);
  for(let i=0;i<24;i++){
   const a=i*2.4,x=Math.cos(a),z=Math.sin(a),length=.135+.065*(i%4)/3;
   tube(p.mop,[[.052*x,.102,.052*z],[x*.083,.035,z*.092],[x*length,.016,z*length+.025*Math.sin(a*3)]],.016,i%3?0xe3e1c8:0xafc8c3);
  }
  p.bell=group();p.bell.position.set(1.99,1.94,-1.85);box(p.bell,0,0,0,.29,.31,.08,0x536b72);oval(p.bell,0,0,.066,.111,.113,.056,0xe3ab45);p.striker=box(p.bell,-.136,-.06,.066,.04,.12,.045,0x7c6461);
 }
 if(id==='steps'){
  // Outdoor equipment bench. The broom rests in front of both objects.
  box(scene,.77,.64,.19,.99,.08,.45,0xb38358);
  for(const x of [.39,1.15])for(const z of [.04,.34])box(scene,x,.30,z,.06,.59,.065,0x537e70);
  p.broom=group();cylinder(p.broom,0,.55,0,.024,.024,1.05,0xc37936);
  cylinder(p.broom,0,1.04,0,.026,.026,.10,0x385e61);
  box(p.broom,0,.09,0,.29,.10,.105,0x397f79);
  for(let i=0;i<13;i++)box(p.broom,-.142+i*.024,.043,.00,.020,.087,.095,i%2?0xbc873d:0xd7aa58);
  p.pan=group();box(p.pan,0,0,0,.24,.024,.22,0x4697aa);box(p.pan,0,.053,-.10,.24,.11,.024,0x2e798b);
  for(const x of [-.109,.109])box(p.pan,x,.035,0,.024,.071,.20,0x398799);
  cylinder(p.pan,0,.13,-.10,.018,.022,.18,0x38575b);
  p.ball=group();oval(p.ball,0,0,0,.166,.166,.166,0xf8f6df);
  for(const [x,y,z] of [[0,0,.161],[.126,.084,.066],[-.122,.08,.07],[0,-.126,.095],[.15,-.055,0],[-.14,-.065,0]])oval(p.ball,x,y,z,.044,.046,.035,0x364651);
  p.sack=group();vessel(p.sack,[[.01,0],[.118,.025],[.147,.14],[.106,.225],[.112,.261],[.09,.253],[.067,.18]],0x8f5f9a);
  p.balls=Array.from({length:14},(_,i)=>{
   const g=group(),r=i===0?.062:.034+.004*(i%2);
   oval(g,0,0,0,r,r,r,[0x246ba8,0xefa742,0xdf735a,0x55926c][i%4]);oval(g,-r*.23,r*.50,r*.70,r*.25,r*.18,r*.14,0xfff3d7);return g;
  });
 }
 return p;
}
