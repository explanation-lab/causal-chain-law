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
  function channel(x1,y1,x2,y2,z,w,col){
  const g=group();g.position.set((x1+x2)/2,(y1+y2)/2,z);g.rotation.z=Math.atan2(y2-y1,x2-x1);
  const len=Math.hypot(x2-x1,y2-y1);box(g,0,-.025,0,len,.05,w,col);
  for(const side of [-1,1])box(g,0,.028,side*w/2,len,.086,.028,col);return g;
 }
 function patch(x,z,rx,rz,col,glint=0xe1f4dc){
  const g=group();g.position.set(x,.047,z);
  const pts=[];for(let i=0;i<38;i++){const a=i*Math.PI/19,k=1+.06*Math.cos(3*a)+.045*Math.sin(5*a);pts.push(new T.Vector2(Math.cos(a)*rx*k,-Math.sin(a)*rz*k));}
  const shape=new T.Shape(pts);const wet=mesh(g,new T.ShapeGeometry(shape),col,0,0,0,true);wet.rotation.x=-Math.PI/2;wet.castShadow=false;wet.material=wet.material.clone();wet.material.transparent=true;wet.material.opacity=.80;
  for(let i=0;i<4;i++)orb(g,(-.6+i*.37)*rx,.003,.32*rz*Math.sin(i*3),rx*.12,.003,rz*.019,glint);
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
   // The shallow film spreads along the grout, widening at joints. No raised pipes.
   const left=[],right=[];
   for(let i=0;i<=26;i++){
    const z=-1.60+i*.058,mid=2.125+.010*Math.sin(i*.67),r=.019+.015*(1+Math.cos(i*.54));
    left.push([mid-r,z]);right.unshift([mid+r,z]);
   }
   const film=new T.Shape([...left,...right].map(([x,z])=>new T.Vector2(x,-z)));
   const seam=mesh(scene,new T.ShapeGeometry(film),0x84bbcd,0,.002,0,true);
   seam.rotation.x=-Math.PI/2;seam.castShadow=false;seam.material=seam.material.clone();
   seam.material.transparent=true;seam.material.opacity=.68;
   for(const [z,w] of [[-1.59,.15],[-1.27,.095],[-.425,.087]])
    orb(scene,2.125,.003,z,w,.0035,.062,0x98cbd5,true);
   tube(scene,[[2.12,.80,-1.84],[2.12,1.05,-1.68],[2.02,1.07,-1.60],[2.12,.95,-1.60]],.025,steel);
   p.drip=orb(scene,2.12,.9,-1.60,.018,.034,.018,0x69c9e3,true);
  }
 }else if(id==='bridge'){
  p.row=[0,1,2].map(scooter);
  const top=.345;
  for(const z of [-.36,-.22,-.08])box(scene,1.69,top-.037,z,1.45,.074,.132,plank);
  for(const x of [1.09,2.28])for(const z of [-.33,-.09])box(scene,x,.153,z,.085,.30,.083,wood);
  p.mud=patch(2.44,.63,.40,.33,0x765237,0xbb9977);
  p.mud.position.y=-.005;
  for(let i=0;i<17;i++){
   const a=i*2.40;
   orb(p.mud,.383*Math.cos(a),.001,.30*Math.sin(a),.042,.007,.026,i%2?0x876546:0x977352);
  }
  for(let i=0;i<5;i++)orb(p.mud,(i-2)*.122,.004,-.14+.05*(i%3),.056,.008,.028,0x9c7044);
 }else if(id==='lunch'){
  p.tray=group();box(p.tray,0,0,0,1.14,.052,.56,0x60969b);
  for(const z of [-.27,.27])box(p.tray,0,.025,z,1.14,.066,.028,teal);
  for(const x of [-.56,.56])box(p.tray,x,.02,0,.027,.055,.54,teal);
  p.row=[0,1,2].map(i=>{const g=group(p.tray);cup(g,.089,.32,[0xf7cf61,0xf2a250,0xffcf6b][i]);g.userData.juice=orb(g,0,.282,0,.076,.013,.076,0xf9c439);ring(g,0,.16,0,.076,.007,0xfff2c0);return g;});
  p.spill=patch(.72,.025,.49,.237,0xe6a524);
  p.caught=[-.29,.02].map(x=>{const o=orb(p.tray,x,.034,-.02,.15,.005,.112,0xe6b94e);return o;});
  p.drain=group();p.drain.position.set(1.22,.047,.31);
  box(scene,1.22,-.26,.61,.59,.04,.59,navy);
  for(const x of [-.268,.268])box(p.drain,x,0,.30,.045,.06,.59,steel);
  for(const z of [.028,.57])box(p.drain,0,0,z,.55,.06,.045,steel);
  for(let j=0;j<8;j++)box(p.drain,-.21+j*.061,0,.30,.032,.035,.53,steel);
  crack(p.drain,[[.18,.032,.573],[.205,.032,.55],[.24,.032,.571]]);
 }else{
  if(id==='cart'){
   p.water=patch(1.54,.53,.35,.29,0x44a6cd);
   // All spouts face the viewer. Water from an upstream can lands in this
   // trough. Only the can at its open right end can wet the path.
   box(scene,-.25,.53,-.09,2.54,.09,.61,plank);
   for(const x of [-1.37,.55])for(const z of [-.32,.13])box(scene,x,.255,z,.068,.51,.07,deep);
   box(scene,-.43,.36,.38,2.20,.055,.38,teal);
   for(const z of [.19,.57])box(scene,-.43,.39,z,2.20,.092,.026,teal);
   p.cans=colors.map((col,i)=>{
    const g=group(),cx=-.146;
    const wall=[[0,0],[.145,0],[.175,.32],[.143,.42],[.128,.42],[.157,.32],[.13,.018],[0,.018]];
    mesh(g,new T.LatheGeometry(wall.map(([r,y])=>new T.Vector2(r,y)),32),col,cx,0,0);
    ring(g,cx,.42,0,.139,.012,cream);
    // The high side handle is also the solid point that strikes the next can.
    tube(g,[[cx-.12,.37,-.02],[cx-.13,.53,-.02],[cx,.611,-.02],[cx+.13,.53,-.02],[cx+.13,.37,-.02]],.025,col);
    const tip=V(cx+.085,.455,.39);
    const base=V(cx+.045,.12,.082),axis=tip.clone().sub(base);
    const spout=mesh(g,new T.CylinderGeometry(.031,.071,axis.length(),20),col,0,0,0);
    spout.position.copy(base).lerp(tip,.5);spout.quaternion.setFromUnitVectors(V(0,1,0),axis.normalize());
    const rose=orb(g,tip.x,tip.y,tip.z,.058,.042,.048,col);
    g.userData.spout=rose;
    g.userData.water=orb(g,cx,.357,0,.149,.012,.149,0x62bace,true);
    return g;
   });
   p.caught=[-.67,-.12].map(x=>orb(scene,x,.396,.39,.19,.006,.089,0x69b4cc,true));
  }else{
   p.water=patch(2.22,.12,.35,.32,0x599ec4);p.water.position.y=.008;
   orb(scene,2.245,.004,-.30,.06,.005,.31,0x85bfce,true);
   p.drip=orb(scene,2.26,.6,-.57,.018,.033,.018,0x65bbcf);
   p.catch=group();bin(p.catch,.43,.27,.38,0x479391);
   for(const dz of [-.13,.13])bar(p.catch,V(.212,.24,dz),V(.212,.67,dz),.018,teal);
   bar(p.catch,V(.212,.67,-.14),V(.212,.67,.14),.026,cream);
   for(const x of [-.14,.14])for(const z of [-.12,.12])orb(p.catch,x,0,z,.042,.04,.042,navy);
   // The starting pocket and all lanes share the same built slide. Its lift
   // gate travels in two brackets, rather than detaching from the incline.
   p.profile=[[-1.38,1.11],[-1.20,1.11],[-.62,.84],[-.36,.84],[.05,.58],[.31,.58],[.98,.30]];
   p.profile.slice(1).forEach((end,i)=>channel(...p.profile[i],...end,0,.52,wood));
   for(const x of [-1.29,.16,.88])for(const z of [-.23,.23]){
    const next=p.profile.findIndex(([xp])=>xp>x),[a,b]=p.profile.slice(next-1,next+1);
    const h=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
    box(scene,x,h/2,z,.066,h,.065,deep);
   }
   // Stops on the slide frame locate the back of the removable basket.
   // Its front and sides stay clear as the child pulls it away.
   box(scene,1.025,.215,-.231,.48,.052,.050,deep);
   for(const x of [.87,1.20]){
    box(scene,x,.242,-.212,.064,.092,.033,gold);
    bar(scene,V(.88,.30,-.23),V(x,.215,-.231),.018,deep);
   }
   const h=1.12;
   box(scene,-1.37,h+.065,0,.043,.18,.54,plank);
   for(const z of [-.24,.24]){
    box(scene,-1.24,h+.024,z,.28,.048,.033,plank);
    box(scene,-1.11,h+.082,z,.057,.22,.060,deep);
   }
   p.gate=group();bar(p.gate,V(0,0,-.24),V(0,0,.24),.022,teal);
   bar(p.gate,V(0,.038,-.22),V(0,.12,-.29),.019,steel);
   p.balls=Array.from({length:9},(_,i)=>{
    const g=group(),r=.061;
    orb(g,0,0,0,r,r,r,[red,blue,gold][Math.floor(i/3)],true);
    const stripe=mesh(g,new T.TorusGeometry(r*.972,.005,6,30),cream,0,0,0);
    stripe.rotation.set(.55,i,.22);return g;
   });
  }
 }
 p.streams=Array.from({length:3},()=>{
  const flow=mesh(scene,new T.BufferGeometry(),id==='lunch'?0xe8ad31:0x75bcd8,0,0,0,true);
  flow.castShadow=false;flow.material=flow.material.clone();flow.material.transparent=true;flow.material.opacity=.83;
  return flow;
 });
 return p;
}
