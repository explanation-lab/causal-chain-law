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
   tiles(-1.93,-.93,5,8);p.cup=group();vessel(p.cup,[[.012,0],[.064,0],[.081,.145],[.070,.151],[.055,.025],[.005,.022]],0xf5cb56);p.cup.position.set(.355,.77,.035);
   box(scene,.77,.37,-.30,.81,.072,.48,0xb77e48);for(const dx of [-.27,.27])box(scene,.77+dx,.18,-.3,.065,.36,.36,0x497a6b);
  }else{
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
  }bin(.83,-.67,.73,.62,.48);box(scene,2.67,.008,.75,1.07,.016,.76,0x77b9aa);
 }
 if(id==='shelf'){p.lastBook=box(scene,0,0,0,.062,.25,.22,0xce6844);p.lastBook.visible=false;bin(1.13,.36,.80,.68,.43);for(const z of [.74,1.36])box(scene,2.28,.008,z,.78,.012,.029,0xd1a94d);}
 if(id==='puddle'||id==='steps'){
  const garden=id==='steps',w=1.06;p.hinge=group();p.hinge.position.set(1.59,0,-.59);
  const wood=garden?0x498b73:0x719daa,trim=garden?0xe6bd82:0xe6cf9c,back=garden?0x8a654d:0x8e765f;
  // A ground-level equipment bay adjoins the original garden shed.
  const cx=1.59-w/2;
  box(scene,cx,.86,-1.29,w+.12,1.72,.08,back);box(scene,cx,1.74,-.95,w+.17,.10,.79,trim);
  for(const side of [-1,1])box(scene,cx+side*(w/2+.024),.85,-.96,.07,1.70,.70,wood);
  box(scene,cx,.075,-.95,w,.15,.68,trim);
  if(garden){const roof=box(scene,cx-.17,1.89,-.95,w+.81,.16,1.18,0x467958);roof.rotation.z=-.11;box(scene,.26,.78,-1.18,.46,1.56,.18,0xe0cba4);}
  box(p.hinge,-w/2,.89,0,w,1.68,.07,wood);for(const yy of [.53,1.25])box(p.hinge,-.53,yy,.043,.86,.55,.025,garden?0x60977b:0x85aab2);
  if(garden){for(let i=0;i<7;i++)box(p.hinge,-.10-i*.143,.89,.064,.011,1.58,.014,0x40765f);const brace=box(p.hinge,-.53,.88,.083,.072,1.35,.038,0x91b18a);brace.rotation.z=-.62;}
  oval(p.hinge,-.94,.93,.087,.044,.044,.048,0xe7bc63);
  p.first=group();p.second=group();
  if(garden){
   cylinder(p.first,0,.55,0,.024,.024,1.06,0xbc8a55);
   box(p.first,0,.072,0,.25,.14,.096,0xd5ac5b);for(let i=0;i<9;i++)box(p.first,-.12+i*.03,.032,.052,.017,.058,.012,0xaa7d39);
   oval(p.second,0,0,0,.166,.166,.166,0xf8f6df);
   for(const [x,y,z] of [[0,0,.161],[.126,.084,.066],[-.122,.08,.07],[0,-.126,.095],[.15,-.055,0],[-.14,-.065,0]])oval(p.second,x,y,z,.044,.046,.035,0x364651);
   p.sack=group();vessel(p.sack,[[.01,0],[.118,.025],[.147,.14],[.106,.225],[.112,.261],[.09,.253],[.067,.18]],0x8f5f9a);
   p.balls=[];for(let i=0;i<15;i++){const g=group();const r=i===0?.048:.033+.004*(i%2);oval(g,0,0,0,r,r,r,[0x277bb2,0xeab44a,0xd2685b,0x538d68][i%4]);oval(g,-r*.23,r*.50,r*.63,r*.24,r*.16,r*.14,0xfff3d7);p.balls.push(g);}
  }else{
   // A folded towel drapes over the peg in two layers with a striped hem.
   for(const [z,len] of [[0,.34],[.046,.24]]){
    const cloth=new T.PlaneGeometry(.245,len,12,12),v=cloth.attributes.position;
    for(let i=0;i<v.count;i++){const x=v.getX(i),y=v.getY(i);v.setXYZ(i,x+.014*Math.sin(8*y),y+(len-.34)/2+.011*Math.cos(28*x),z+.025*Math.cos(x*36)+.024*(.18-y));}
    cloth.computeVertexNormals();const panel=mesh(p.first,cloth,0xf0bb54);panel.material.side=T.DoubleSide;
    for(const dy of [.018,.039])tube(p.first,Array.from({length:12},(_,i)=>{const x=-.12+i*.022;return [x,-.17+(.34-len)+dy,z+.031*Math.cos(x*36)+.023];}),.005,0xffedb4);
   }
   for(const x of [.80,1.27]){box(scene,x,1.19,-1.18,.065,.065,.20,0x986e48);tube(scene,[[x,1.15,-1.12],[x-.065,1.18,-.95],[x,1.21,-.90]],.009,0x8c7055);}

   box(p.second,0,0,0,.265,.36,.11,0xd6654e);for(const side of [-1,1]){const arm=box(p.second,side*.159,.014,0,.075,.25,.089,0xd16b52);arm.rotation.z=side*.26;}
   box(p.second,0,.015,.06,.012,.31,.012,0xf4cfa0);
   p.mop=group();cylinder(p.mop,0,.55,0,.021,.021,1.08,0xc09659);box(p.mop,0,.055,0,.38,.079,.13,0x4a888e);
   for(let j=0;j<11;j++)box(p.mop,-.172+j*.034,.027,.03,.028,.046,.16,0xc8d8c6);
   p.bell=group();p.bell.position.set(1.99,1.94,-1.85);box(p.bell,0,0,0,.29,.31,.08,0x536b72);oval(p.bell,0,0,.066,.111,.113,.056,0xe3ab45);p.striker=box(p.bell,-.136,-.06,.066,.04,.12,.045,0x7c6461);
  }
 }
 return p;
}
