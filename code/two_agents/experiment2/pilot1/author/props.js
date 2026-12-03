// Each animated piece has its pivot at the wheel contact, hinge, or rim.
function buildProps(s){
 const {T,scene,id,V,group,mesh,box,orb,cyl,bar,tube,wood,plank,deep,cream}=s;
 const red=0xce5d42,teal=0x3b9c96,gold=0xeab240,blue=0x5294bb,steel=0x83999b,navy=0x354d59;
 const colors=[red,teal,gold],p={};
 function ring(g,x,y,z,r,rim,col){
  const o=mesh(g,new T.TorusGeometry(r,rim,8,36),col,x,y,z);o.rotation.x=Math.PI/2;return o;
 }
 function wheel(g,x,y,z,r){
  const pivot=group(g);pivot.position.set(x,y,z);const tire=cyl(pivot,0,0,0,r,.07,navy);tire.rotation.x=Math.PI/2;
  const hub=cyl(pivot,0,0,Math.sign(z)*.04,r*.58,.026,cream);hub.rotation.x=Math.PI/2;
  box(pivot,0,0,Math.sign(z)*.059,r*.80,.022,.012,steel);return pivot;
 }
 function wheeled(i){
  const g=group(),col=colors[i],bin=id==='blocks',h=bin?.135:.185;
  g.userData.wheels=[];
  for(const x of [-.25,.25])for(const z of [-.265,.265])g.userData.wheels.push(wheel(g,x,h,z,h));
  box(g,0,h+.095,0,.78,.11,.56,col);
  for(const z of [-.259,.259]){
   box(g,0,h+.27,z,.78,bin?.32:.24,.048,col);box(g,0,h+.425,z,.82,.038,.064,bin?cream:plank);
  }
  for(const x of [-.37,.37])box(g,x,h+.27,0,.052,bin?.32:.24,.52,col);
  for(let j=0;j<6;j++){
   const x=(j%3-1)*.224,z=(Math.floor(j/3)-.5)*.21;
   if(bin){const block=box(g,x,h+.35+(j%2)*.04,z,.17,.23,.17,[gold,red,blue][j%3]);block.rotation.y=j*.4;}
   else{orb(g,x,h+.385,z,.113,.115,.108,j%2?0xe68542:0xc65136);cyl(g,x,h+.50,z,.013,.048,wood);}
  }
  if(!bin)for(const z of [-.22,.22])bar(g,V(-.35,.45,z),V(-.38,.66,z),.025,steel);
  bar(g,V(-.385,bin?.51:.655,-.24),V(-.385,bin?.51:.655,.24),.027,navy);
  return g;
 }
 function scooter(i){
  const g=group(),col=colors[i];
  for(const y of [.105,1.01]){
   const w=cyl(g,0,y,0,.103,.095,navy);w.rotation.x=Math.PI/2;
   const cap=cyl(g,0,y,.054,.057,.016,cream);cap.rotation.x=Math.PI/2;
  }
  box(g,-.055,.55,0,.065,.81,.16,col);
  box(g,-.095,.57,0,.018,.59,.123,navy);
  bar(g,V(-.025,.97,0),V(.045,.20,0),.031,steel);
  bar(g,V(.046,.20,-.185),V(.046,.20,.185),.031,navy);
  for(const z of [-.15,.15])bar(g,V(.046,.20,z-.035),V(.046,.20,z+.035),.039,col);
  return g;
 }
 function cup(g,r,h,col){
  const profile=[[0,.01],[r*.72,.01],[r,h],[r-.016,h],[r*.70,.031],[0,.031]];
  mesh(g,new T.LatheGeometry(profile.map(([x,y])=>new T.Vector2(x,y)),32),col,0,0,0);
  ring(g,0,h,0,r-.006,.010,cream);
 }
 function bin(g,w,h,d,col){
  box(g,0,.027,0,w,.05,d,col);
  for(const z of [-1,1])box(g,0,h/2,z*d*.5,w,h,.038,col);
  for(const x of [-1,1])box(g,x*w*.5,h/2,0,.038,h,d,col);
 }
 function basin(r,col){
  const g=group();mesh(g,new T.LatheGeometry([[0,-.11],[.54*r,-.11],[r,.14],[r*.94,.15],[r*.50,-.077],[0,-.077]].map(v=>new T.Vector2(...v)),38),col,0,0,0);
  ring(g,0,.143,0,r,.014,cream);
  return g;
 }
 function channel(x1,y1,x2,y2,z,w,col){
  const g=group();g.position.set((x1+x2)/2,(y1+y2)/2,z);g.rotation.z=Math.atan2(y2-y1,x2-x1);
  const len=Math.hypot(x2-x1,y2-y1);box(g,0,-.025,0,len,.05,w,col);
  for(const side of [-1,1])box(g,0,.028,side*w/2,len,.086,.028,col);return g;
 }
 function patch(x,z,rx,rz,col){
  const g=group();g.position.set(x,.047,z);
  const pts=[];for(let i=0;i<38;i++){const a=i*Math.PI/19,k=1+.06*Math.cos(3*a)+.045*Math.sin(5*a);pts.push(new T.Vector2(Math.cos(a)*rx*k,-Math.sin(a)*rz*k));}
  const shape=new T.Shape(pts);const wet=mesh(g,new T.ShapeGeometry(shape),col,0,0,0,true);wet.rotation.x=-Math.PI/2;wet.castShadow=false;wet.material=wet.material.clone();wet.material.transparent=true;wet.material.opacity=.80;
  for(let i=0;i<4;i++)orb(g,(-.6+i*.37)*rx,.003,.32*rz*Math.sin(i*3),rx*.12,.003,rz*.019,0xe1f4dc);
  return g;
 }
 function crack(g,pts){tube(g,pts,.009,0x593e37);}
 if(id==='wagon'||id==='blocks'){
  p.row=[0,1,2].map(wheeled);
  if(id==='wagon'){
   // The broad board spans laterally so a load can reach it beside Ben.
   p.planks=[-1,1].map(side=>{
    const g=group();g.position.set(1.98,.12,side<0?-.87:.91);
    box(g,0,-.053,-side*.438,1.18,.105,.886,plank);
    for(const x of [-.53,.53])for(const z of [.15,.73])orb(g,x,.001,-side*z,.019,.004,.019,steel);
    if(side===1)crack(g,[[-.53,.003,-.873],[-.34,.002,-.842],[-.17,.003,-.869],[.05,.002,-.834],[.23,.003,-.864],[.52,.002,-.875]]);
    crack(g,[[-.56,-.102,-side*.81],[-.22,-.103,-side*.76],[.05,-.103,-side*.85],[.26,-.104,-side*.79]]);return g;
   });
   for(const z of [-.93,.97])box(scene,1.98,.008,z,1.30,.115,.17,wood);
  }else{
   p.water=patch(1.91,.22,.48,.35,0x518fba);p.water.position.y=.009;
   // A flexible runner with a lifted leading edge, updated around its fold.
   const geo=new T.PlaneGeometry(1.12,.83,22,4);geo.rotateX(-Math.PI/2);
   p.mat=mesh(scene,geo,0x43988f,1.89,.028,.22);p.mat.material=p.mat.material.clone();p.mat.material.side=T.DoubleSide;
   p.matCoords=geo.attributes.position.array.slice();
   for(const x of [1.85,2.06]){tube(scene,[[x,.04,-1.67],[x+.07,.026,-1.09],[x+.12,.022,-.56],[x+.045,.018,-.19]],.009,0x77b5c3);}
   tube(scene,[[2.12,.80,-1.84],[2.12,1.05,-1.68],[2.02,1.07,-1.60],[1.98,.95,-1.60]],.025,steel);
   p.drip=orb(scene,1.98,.9,-1.60,.018,.034,.018,0x69c9e3,true);
  }
 }else if(id==='bridge'){
  p.row=[0,1,2].map(scooter);p.seat=group();p.seat.position.set(1.55,.51,-.08);
  for(const x of [-.18,0,.18])box(p.seat,x,0,0,.167,.085,1.68,plank);
  p.legs=[];for(const x of [1.37,1.73])for(const z of [-.77,.61]){
   const leg=group();leg.position.set(x,.025,z);box(leg,0,.22,0,.09,.44,.10,wood);p.legs.push(leg);
   if(z<0)crack(leg,[[-.045,.19,.052],[.0,.23,.052],[.044,.20,.052]]);
  }
 }else if(id==='lunch'){
  p.tray=group();box(p.tray,0,0,0,1.14,.052,.56,0x60969b);
  for(const z of [-.27,.27])box(p.tray,0,.025,z,1.14,.066,.028,teal);
  for(const x of [-.56,.56])box(p.tray,x,.02,0,.027,.055,.54,teal);
  p.row=[0,1,2].map(i=>{const g=group(p.tray);cup(g,.10,.35,[0xf7cf61,0xf2a250,0xffcf6b][i]);g.userData.juice=orb(g,0,.303,0,.087,.013,.087,0xf9c439);ring(g,0,.16,0,.088,.008,0xfff2c0);return g;});
  p.spill=patch(.72,.025,.49,.237,0xe6a524);
  p.caught=[-.29,.02].map(x=>{const o=orb(p.tray,x,.034,-.02,.15,.005,.112,0xe6b94e);return o;});
  p.drain=group();p.drain.position.set(1.22,.047,.31);
  box(scene,1.22,-.26,.61,.59,.04,.59,navy);
  for(const x of [-.268,.268])box(p.drain,x,0,.30,.045,.06,.59,steel);
  for(const z of [.028,.57])box(p.drain,0,0,z,.55,.06,.045,steel);
  for(let j=0;j<8;j++)box(p.drain,-.21+j*.061,0,.30,.032,.035,.53,steel);
  crack(p.drain,[[.18,.032,.573],[.205,.032,.55],[.24,.032,.571]]);
 }else{
  const garden=id==='cart',waterColor=0x44a6cd;
  p.water=patch(garden?1.20:.95,garden?.075:-1.20,garden?.34:.44,garden?.30:.32,waterColor);
  p.water.position.y=garden?.046:.009;
  p.catch=group();bin(p.catch,.43,.30,.40,0x479391);
  p.catch.position.set(.93,.023,.01);
  p.shortRamp=channel(-1.22,1.27,.78,.37,0,.23,garden?teal:wood);
  p.inlet=channel(-1.24,1.33,-.83,1.23,0,.21,teal);
  p.outlet=channel(.20,.55,.78,.37,0,.205,garden?teal:wood);
  p.buckets=[[-.64,1.0,gold],[.0,.66,blue]].map(([x,y,col])=>{
   const g=basin(.28,col);g.position.set(x,y,0);return g;});
  p.stands=p.buckets.map(b=>{
   const g=group();g.position.copy(b.position);for(const z of [-.30,.30]){box(g,0,-b.position.y/2,z,.07,b.position.y,.063,deep);orb(g,0,0,z,.045,.045,.03,cream);}return g;});
  for(const x of [-1.21,.75])box(scene,x,x<0?.64:.17,-.13,.07,x<0?1.27:.34,.075,wood);
  if(garden){
   tube(scene,[[-1.42,.02,-.27],[-1.42,1.40,-.27],[-1.34,1.49,-.23],[-1.20,1.49,-.04],[-1.20,1.37,0]],.041,steel);
   p.tap=group();p.tap.position.set(-1.42,1.23,-.22);bar(p.tap,V(-.094,0,0),V(.094,0,0),.025,red);
   p.fill=p.buckets.map(b=>orb(b,0,.01,0,.21,.008,.21,0x54b8d6,true));
  }else{
   p.hopper=group();p.hopper.position.set(-1.26,1.43,0);cup(p.hopper,.18,.17,0xd59a52);
   p.balls=Array.from({length:31},(_,i)=>{const g=group();const r=.026+.004*(i%4);orb(g,0,r,0,r,r,r,[red,gold,blue,teal,0x885bac][i%5],true);
    const band=mesh(g,new T.TorusGeometry(r*.93,r*.10,6,18),cream,0,r,0);band.rotation.set(.5,i*.6,.2);return g;});
   p.drip=orb(scene,.28,.92,-1.18,.014,.026,.014,0x65bbcf);
   orb(scene,.51,.011,-1.18,.25,.009,.07,0x73bfd2,true);
  }
 }
 p.streams=Array.from({length:6},()=>cyl(scene,0,0,0,.026,1,id==='lunch'?0xf2c347:0x59bedb));
 return p;
}
