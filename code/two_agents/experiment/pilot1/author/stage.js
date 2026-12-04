// World units are metres. +X follows the paths. +Z points towards the camera.
const stage=(()=>{
 const T=THREE,canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,innerWidth/innerHeight,.05,100);
 const id=new URLSearchParams(location.search).get('context')||'marbles',ctx=OrchardStory.contexts[id];
 const indoor=['marbles','blocks'].includes(id);
 scene.background=new T.Color(indoor?0xffead2:0x92d8fb);
 scene.fog=new T.FogExp2(indoor?0xffead2:0xabdef5,.023);
 scene.add(new T.HemisphereLight(0xfff5e2,0xb1cadd,1.43));
 const sun=new T.DirectionalLight(0xffe3b3,2.05);sun.position.set(-5,10,5);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-8,right:8,top:7,bottom:-7,near:.1,far:30});
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.018;sun.shadow.bias=-.00025;scene.add(sun);
 const fill=new T.DirectionalLight(0xc1e4ff,.75);fill.position.set(4,4,-4);scene.add(fill);
 const V=(x,y,z)=>new T.Vector3(x,y,z),group=(p=scene)=>{const g=new T.Group();p.add(g);return g;};
 const geos={},mats=new Map(),mat=(col,shine=false)=>{
  const key=col+':'+shine;if(!mats.has(key))mats.set(key,new T.MeshStandardMaterial({color:col,roughness:shine?.25:.79,metalness:shine?.12:0}));
  return mats.get(key);
 };
 // Small-scale surface grain keeps timber, masonry and painted metal distinguishable.
 const timber=new Set([0xd7a570,0xc69160,0xb97c44,0xe1a564,0xc28c57,0x965e43,0xd19f72,0x976643]);
 function finish(o,col){
  if(timber.has(col)&&!o.material.map){
   const c=document.createElement('canvas');c.width=c.height=128;const d=c.getContext('2d');d.fillStyle='#fff';d.fillRect(0,0,128,128);
   for(let i=0;i<66;i++){d.strokeStyle='rgba(102,78,51,'+(.05+.055*(i%3))+')';d.beginPath();for(let k=0;k<=128;k+=4){const y=2*i+Math.sin((k/128)*Math.PI*2+i*.6)*.85;if(k)d.lineTo(k,y);else d.moveTo(0,y);}d.stroke();}
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;o.material.map=tex;o.material.needsUpdate=true;
  }
 }
 function mesh(p,geo,col,x,y,z,shine){const o=new T.Mesh(geo,mat(col,shine));p.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;finish(o,col);return o;}
 function box(p,x,y,z,w,h,d,col){const o=mesh(p,geos.box||=new T.BoxGeometry(1,1,1),col,x,y,z);o.scale.set(w,h,d);return o;}
 function orb(p,x,y,z,w,h,d,col,shine){const o=mesh(p,geos.sphere||=new T.SphereGeometry(1,20,14),col,x,y,z,shine);o.scale.set(w,h,d);return o;}
 function cyl(p,x,y,z,r,h,col){const o=mesh(p,geos.cyl||=new T.CylinderGeometry(1,1,1,20),col,x,y,z);o.scale.set(r,h,r);return o;}
 function bar(p,a,b,r,col){const d=b.clone().sub(a),mid=a.clone().lerp(b,.5),o=cyl(p,mid.x,mid.y,mid.z,r,d.length(),col);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o;}
 function tube(p,pts,r,col,loop=false){const curve=new T.CatmullRomCurve3(pts.map(a=>V(...a)),loop);return mesh(p,new T.TubeGeometry(curve,Math.max(20,pts.length*8),r,9,loop),col,0,0,0);}
 function sign(p,x,y,z,label,col,w=2.5){
  const c=document.createElement('canvas');c.width=768;c.height=144;const g=c.getContext('2d');
  g.fillStyle=col;g.fillRect(0,0,768,144);g.strokeStyle='#fff7d4';g.lineWidth=5;g.strokeRect(9,9,750,126);
  g.font='bold 62px system-ui';g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.fillText(label,384,73,720);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
  const face=new T.Mesh(new T.PlaneGeometry(w,w*144/768),new T.MeshBasicMaterial({map:tex}));face.position.set(x,y,z);p.add(face);return face;
 }
 const wood=0xb97c44,trim=0xffdfa2,deep=0x366766,plank=0xe1a564,stone=0xd1c6ae;
 function fence(x0,x1,z,h=.74){
  for(let x=x0;x<=x1+.01;x+=.72){box(scene,x,h/2,z,.12,h,.13,0x976643);orb(scene,x,h,z,.078,.065,.08,trim);}
  for(const y of [.24,h-.18])box(scene,(x0+x1)/2,y,z,x1-x0,.105,.08,plank);
 }
 function shelf(x,z,length,h){
  box(scene,x,h*.5,z,length,h,.48,0xc28c57);
  for(const y of [.1,h*.50,h])box(scene,x,y,z+.07,length+.09,.09,.58,0x965e43);
  const colors=[0xf6c04b,0x3b9b94,0xcb6964,0x4a81a6,0xeda154];
  for(let i=0;i<Math.floor(length/.18);i++){const ht=.20+(i%4)*.055;box(scene,x-length/2+.13+i*.18,h*.50+.05+ht/2,z+.23,.13,ht,.17,colors[i%5]);}
 }
 function hedge(x,z,w,h){box(scene,x,.14,z,w,.28,.72,0xbf8d6b);box(scene,x,h*.5+.14,z,w,h,.60,0x497d47);
  const n=Math.ceil(w/.32);for(let i=0;i<n;i++)orb(scene,x-w/2+(i+.5)*w/n,h+.09,z,.28,.23,.35,i%2?0x58994d:0x64a153);}
 function tree(x,z,h,k){cyl(scene,x,h*.48,z,.16,h*.96,0x946341);for(let i=0;i<3;i++)orb(scene,x+(i-1)*.34,h+i%2*.55,z,.77,.9,.74,[0x4c924e,0x74b05a,0x5da568][(i+k)%3]);}
 box(scene,0,-.18,0,90,.30,90,indoor?0xe1c194:0x76b86a);
 const backWall=group();
 if(indoor){
  for(let i=-7;i<=7;i++)for(let j=-4;j<=3;j++)box(scene,i*.85,-.04,j*.85,.838,.07,.838,(i+j)%2?0xe4d6b7:0xefdfc2);
  box(backWall,0,2.1,-3.10,17,4.25,.22,id==='blocks'?0xffdca8:0xaed7d0);
  box(backWall,0,.46,-2.965,17,.89,.05,0x73a69c);box(backWall,0,.92,-2.92,17,.085,.1,trim);
  for(const x of [-5,-1.6,2,5.6]){
   box(backWall,x,2.45,-2.94,2.56,1.34,.1,0xe8c590);box(backWall,x,2.45,-2.87,2.40,1.19,.06,0x85cfef);
   for(const dx of [-.49,.47])orb(backWall,x+dx,2.2,-2.80,.35,.3,.025,0x7bb889);
   box(backWall,x,2.45,-2.77,.08,1.29,.09,trim);box(backWall,x,2.45,-2.77,2.47,.075,.09,trim);
  }
 }else{
  for(let i=0;i<15;i++){
   const x=-14+i*2.1;
   const setback=['cart','wagon'].includes(id)&&x>-5&&x<6?9:0;
   tree(x,-6.2-(i%3)*1.2-setback,2.2+(i%5)*.21,i);
  }
  for(let i=0;i<6;i++){
   const x=-12+4.7*i,z=-10-i%2;
   box(scene,x,1.7,z,3.5,3.4,2.5,[0xedb76b,0xf2c78c,0x96cdb7][i%3]);
   const roof=mesh(scene,new T.ConeGeometry(2.85,1.2,4),0xb76750,x,3.96,z);roof.rotation.y=Math.PI/4;
   for(const dx of [-.9,.8])box(scene,x+dx,2,z+1.26,.68,.83,.07,0x78b6cd);
  }
  box(scene,0,-.032,-1.40,13,.07,2.40,0xdcb78d);box(scene,-2.72,-.03,.13,2.1,.07,3.55,0xe1bd95);
  box(scene,0,-.031,1.48,13,.07,1.86,id==='wagon'?0xae8e66:0xdfbc93);
  if(id==='wagon'){fence(-6,-2.97,-2.68);fence(-1.70,6,-2.68);}
  else if(id==='bridge'){fence(-6,6,-4.02);}
  else{fence(-6,6,id==='lunch'?-3.55:-2.65);}
  fence(2.15,5.76,.30);
 }
 // The primary opening is between the back fence/wall and the end of the divider.
 // The return face of the partition hides the second hazard from a child at the fork.
 if(id==='blocks'||id==='marbles')shelf(1.0,id==='blocks'?.38:.13,4.24,1.25);
 else if(id==='bridge'){
  box(scene,1,.7,.12,4.24,1.4,.46,0xb76c52);
  for(let i=0;i<6;i++){box(scene,1,.14+i*.23,.36,4.24,.022,.016,0xe4be92);for(let k=0;k<7;k++)box(scene,-.99+k*.62+(i%2)*.3,.25+i*.23,.36,.018,.21,.015,0xe6c29d);}
  box(scene,1,1.43,.12,4.43,.12,.58,0xc48a62);
 }else if(id==='cart'){hedge(1.78,.12,2.68,1.17);hedge(-.34,.12,1.56,.34);}
 else hedge(1,.12,4.24,1.17);
 const mainZ=-1.38,gateX=-1.20;
 const blindTurn=['marbles','bridge','blocks','cart'].includes(id);
 const altZ=blindTurn?1.20:1.53,failX=blindTurn?.83:1.0;
 const blindWalls=[];
 if(blindTurn){
  // Both entrances feed a right-angle passage. The viewer can look over the set
  // but a child walking alongside the inner wall cannot see through its end.
  const brick=id==='bridge',leaf=id==='cart';
  const finishColor=brick?0xb76c52:leaf?0x648e50:id==='blocks'?0xc28c57:0x86b9b0;
  function innerWall(x,z,w,d){
   const wall=box(scene,x,.91,z,w,1.82,d,finishColor);blindWalls.push(wall);
   box(scene,x,1.83,z,w+.04,.065,d+.035,leaf?0x74a35d:brick?0xd09370:trim);
   box(scene,x,.09,z,w+.015,.15,d+.018,leaf?0x916b47:wood);
   if(leaf){for(let i=0;i<9;i++)orb(scene,x+(i%3-1)*w*.31,1.78,z+(Math.floor(i/3)-1)*d*.28,w*.27,.14,d*.27,0x689c58);}
   if(brick){for(let i=0;i<7;i++)box(scene,x,.19+i*.24,z,w+.007,.018,d+.007,0xdca88a);}
  }
  innerWall(-.94,.68,.55,1.37);
  innerWall(-.39,1.11,1.70,.50);
  innerWall(.285,1.255,.39,.53);
  innerWall(.475,1.26,.20,.51);
  // The outside edge follows the same bend. There is no adjacent grass
  // or strip of tile between the spill and the boundary of the passage.
  function barrier(x1,z1,x2,z2){
   const len=Math.hypot(x2-x1,z2-z1),n=Math.ceil(len/.82);
   for(let i=0;i<=n;i++){const f=i/n,x=x1+(x2-x1)*f,z=z1+(z2-z1)*f;
    box(scene,x,.40,z,.095,.80,.095,indoor?0x63878a:wood);orb(scene,x,.81,z,.064,.048,.064,trim);}
   const tint=indoor?0x7ba5a0:plank;
   for(const y of [.17,.60])bar(scene,V(x1,y,z1),V(x2,y,z2),.049,tint);
   if(indoor)box(scene,(x1+x2)/2,.16,(z1+z2)/2,Math.abs(x2-x1)+.082,.32,Math.abs(z2-z1)+.082,0x86aaa3);
  }
  barrier(-6,.08,-2.38,.08);barrier(-6,1.29,-2.29,1.29);
  barrier(-2.29,1.29,-2.29,2.30);barrier(-2.29,2.30,1.41,2.30);
  barrier(1.41,2.30,1.41,.91);barrier(1.41,.91,4.35,.91);
  if(!indoor){box(scene,.68,-.017,1.86,6.07,.052,1.04,0xd4aa7c);}
 }
 const props={},colors=[0xe96641,0x437cbf,0xf3c850,0x419d82,0x996abc,0x56b6c1];
 function acrossPassage(color){
  const g=group();g.position.set(failX+.075,.031,altZ);g.scale.z=1.18;g.rotation.y=Math.PI/2;
  const pts=[[-.17,-.40],[.40,-.40],[.48,-.26],[.44,-.10],[.50,.11],[.41,.34],[.42,.43],[-.19,.43],[-.16,.28],[-.20,.12],[-.15,-.08],[-.18,-.24]];
  const shape=new T.Shape();pts.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
  const patch=mesh(g,new T.ShapeGeometry(shape),color,0,0,0,true);patch.rotation.x=-Math.PI/2;patch.castShadow=false;
  if(id==='marbles'){patch.material.transparent=true;patch.material.opacity=.81;}
  for(let i=0;i<6;i++){const x=-.11+.125*i,z=.35*Math.sin(2.4*i);orb(g,x,.006,z,.054+.008*i,.002,.009,id==='bridge'?0xa38264:id==='blocks'?0x9fbeee:0xb7e6e5);}
  return g;
 }
 function table(x,z){const g=group();g.position.set(x,0,z);
  box(g,0,.85,-.58,1.8,.12,.77,wood);box(g,0,.30,.025,1.62,.12,.15,0xa06845);
  for(const dx of [-.67,.67]){box(g,dx,.43,-.6,.13,.8,.15,deep);box(g,dx,.19,.41,.12,.36,.13,deep);}
  return {bench:box(g,0,.40,.41,1.86,.12,.55,plank),group:g};
 }
 function tin(p,col){const g=group(p);cyl(g,0,.095,0,.084,.19,col);cyl(g,0,.197,0,.087,.018,0xffe4af);return g;}
 function gateway(x,lo,hi,color){
  for(const zz of [lo,hi]){box(scene,x,.63,zz,.18,1.26,.19,color);box(scene,x,1.28,zz,.23,.085,.24,trim);}
 }
 if(id==='marbles'){
  // A wall joins the playroom entrance to the rear wall and to the corridor.
  // Its opening is fully trimmed, with a threshold flush with the tile.
  for(const [zz,depth] of [[-2.59,.91],[-.32,.68]])box(scene,gateX,1.36,zz,.21,2.72,depth,0x8ebeb5);
  box(scene,gateX,2.46,mainZ,.21,.53,2.40,0x8ebeb5);
  for(const zz of [-2.16,-.64])box(scene,gateX,1.095,zz,.235,2.19,.065,0x337f78);
  box(scene,gateX,2.18,mainZ,.25,.08,1.58,0x337f78);
  box(scene,2.23,.018,mainZ,1.8,.037,1.33,0xe39e71);
  for(let i=0;i<3;i++)box(scene,2.70+i*.22,.18,-2.37,.22,.33,.22,colors[i]);
 }
 if(id==='bridge')gateway(2.65,altZ-.93,altZ+.97,0x4b8e77);
 if(id==='cart'){gateway(gateX,mainZ-.82,mainZ+.82,0x447d67);
  for(const side of [-1,1])box(scene,gateX,.38,mainZ+side*1.04,.12,.74,.48,0xad8b63);}
 if(id==='marbles'){
  props.pour=group();const bag=props.pour;
  // The handle is in the hand. The fabric bag hangs below, with an open mouth.
  const profile=[[.07,-.37],[.16,-.34],[.18,-.24],[.16,-.13],[.115,-.085]];
  const fabric=mesh(bag,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),40),0xd59c54,0,0,0);fabric.scale.z=.78;fabric.material.side=T.DoubleSide;
  orb(bag,0,-.341,0,.154,.034,.12,0xb77b41);orb(bag,0,-.092,0,.111,.014,.085,0x533b32);
  for(const dx of [-.10,.10])tube(bag,[[dx,-.153,.018],[dx*.76,-.047,.038],[dx*.24,.022,.036],[0,.026,0]],.012,0x337373);
  const rim=mesh(bag,new T.TorusGeometry(.115,.014,8,36),0x39857e,0,-.081,0);rim.rotation.x=Math.PI/2;rim.scale.y=.78;
  for(const dx of [-.093,.093])tube(bag,[[dx,-.12,.074],[dx*1.20,-.23,.105],[dx,-.32,.096]],.006,0xf7db9b);
  props.bagContents=Array.from({length:8},(_,i)=>orb(bag,.072*Math.cos(i*2.4),-.077+.007*(i%2),.047*Math.sin(i*2.4),.018,.018,.018,colors[i%6],true));
  for(let i=0;i<20;i++){const angle=i*Math.PI/10,xx=.153*Math.cos(angle),zz=.122*Math.sin(angle);
   const stitch=orb(bag,xx,-.312,zz,.009,.004,.006,0xfce1ab);stitch.rotation.y=-angle;}
  props.balls=Array.from({length:60},(_,i)=>{
   const g=group();const r=.0125+(i%4)*.002;
   orb(g,0,r,0,r,r,r,colors[i%6],true);
   const stripe=mesh(g,new T.TorusGeometry(r*.935,r*.14,6,16),i%2?0xffe77e:0xdff8fa,0,r,0);stripe.rotation.set(.7,i*.69,.45);return g;
  });
  props.wet=acrossPassage(0x308dba);
  const fountain=group();fountain.position.set(.89,0,.45);
  box(fountain,0,.57,.02,.48,.77,.16,0x668e9b);orb(fountain,0,.93,.105,.34,.09,.18,0xb7d6dc,true);
  tube(fountain,[[.15,.96,.08],[.15,1.09,.10],[.09,1.11,.15],[.08,1.02,.18]],.023,0x566e78);
  tube(fountain,[[-.12,.85,.18],[-.13,.68,.19],[-.11,.46,.20]],.010,0x8cdce2);
  tube(scene,[[.78,.041,.63],[.79,.041,.72],[.84,.041,.84]],.014,0x64b9cc);
  props.drip=orb(scene,.78,.40,.65,.014,.030,.014,0x6ab6cf,true);
 }else if(id==='bridge'){
  // Short banks expose the shallow bed under the sliding deck panel.
  const rise=.43,near=gateX-.54,far=gateX+.54;
  function bank(x0,y0,x1,y1){
   const profile=new T.Shape();profile.moveTo(x0,0);profile.lineTo(x1,0);profile.lineTo(x1,y1);profile.lineTo(x0,y0);profile.closePath();
   mesh(scene,new T.ExtrudeGeometry(profile,{depth:1.02,bevelEnabled:false}),0xc99765,0,0,mainZ-.51);
  }
  bank(near-1.35,.012,near-.34,rise);bank(near-.34,rise,near,rise);
  bank(far,rise,far+.39,rise);bank(far+.39,rise,far+1.40,.012);
  for(const xx of [near,far])box(scene,xx,.19,mainZ,.075,.38,1.07,0x8e735c);
  box(scene,gateX,.012,mainZ,1.03,.022,1.17,0xa78263);
  for(let i=0;i<17;i++)orb(scene,gateX+.40*Math.sin(i*4.1),.029,mainZ+.48*Math.cos(i*2.32),.041,.017,.029,0xc5a381);
  for(const xx of [near-.24,far+.24]){
   box(scene,xx,.60,mainZ+.55,.09,1.20,.085,0x528576);
   box(scene,xx,.53,mainZ-.55,.085,1.06,.085,0x528576);
  }
  bar(scene,V(near-.24,1.05,mainZ+.55),V(far+.24,1.05,mainZ+.55),.035,0x568f7c);
  box(scene,gateX,.198,mainZ-1.55,1.12,.396,2.04,0xb08966);
  for(const dx of [-.60,.60])box(scene,gateX+dx,.45,mainZ-1.73,.075,.90,2.30,0x86a483);
  box(scene,gateX,.174,mainZ+.72,1.03,.35,.24,0x83a180);
  const panel=props.panel=group();
  for(let i=0;i<5;i++)box(panel,-.448+i*.224,-.042,0,.219,.084,1.05,i%2?0xe6ae68:0xf0bf7c);
  for(const side of [-1,1])box(panel,0,-.070,side*.49,1.14,.085,.060,0x4d948e);
  for(const dx of [-.219,.219])bar(panel,V(dx,0,-.46),V(dx,.64,-.68),.022,0x356d6c);
  bar(panel,V(-.25,.64,-.68),V(.25,.64,-.68),.031,0x3d8280);
  props.mud=acrossPassage(0x765035);
 }else if(id==='wagon'){
  // A side opening lets the pull-wagon roll into the lane between the planters.
  for(const [x,z,len] of [[-3.34,-2.38,1.07],[-2.30,-.22,1.62]]){
   box(scene,x,.19,z,len,.38,.38,0xbc8051);box(scene,x,.39,z,len+.04,.07,.42,0xe2ae75);
   for(let i=0;i<6;i++)orb(scene,x+len*((i+.5)/6-.5),.47,z,.16,.14,.14,i%2?0x6aa45d:0x72ad65);
  }
  // One intermediate tread leads to the elevated boardwalk from the side path.
  props.entryTread=box(scene,-3.52,.073,.37,1.07,.146,.52,0xc69160);
  const wagon=props.wagon=group();props.wagonWheels=[];
  box(wagon,0,.291,0,.68,.090,1.38,0xd84536);
  for(const side of [-1,1]){
   box(wagon,side*.335,.427,0,.065,.237,1.39,0xd74a3b);
   box(wagon,side*.34,.554,0,.083,.034,1.43,0xff7962);
   box(wagon,0,.424,side*.674,.65,.238,.068,0xd84838);
   box(wagon,0,.55,side*.679,.72,.032,.09,0xff7962);
  }
  box(wagon,0,.340,0,.585,.016,1.25,0xf17859);
  for(const dz of [-.45,.45]){bar(wagon,V(-.43,.18,dz),V(.43,.18,dz),.037,0x454b58);
   for(const side of [-1,1]){
    const wheel=group(wagon);wheel.position.set(side*.373,.18,dz);
    const tire=cyl(wheel,0,0,0,.174,.099,0x393f4b);tire.rotation.z=Math.PI/2;
    const hub=cyl(wheel,side*.055,0,0,.092,.024,0xf3cb84);hub.rotation.z=Math.PI/2;
    for(const a of [0,2.094,4.189])bar(wheel,V(side*.068,0,0),V(side*.068,.066*Math.cos(a),.066*Math.sin(a)),.010,0x976e4c);
    props.wagonWheels.push(wheel);
   }}
  bar(wagon,V(0,.27,.68),V(0,.78,.79),.024,0x43525b);
  tube(wagon,[[-.10,.81,.80],[-.09,.88,.81],[.09,.88,.81],[.10,.81,.80],[0,.78,.79],[-.10,.81,.80]],.021,0x43525b);
  props.board=[];
  // Leave the broken plank room to fold down on each side of a stringer.
  for(const [left,right] of [[-6,.78],[1.22,6]])box(scene,(left+right)/2,.04,altZ,right-left,.09,1.77,0x725d50);
  box(scene,1,.04,altZ,.20,.09,1.77,0x8b684d);
  for(const zz of [-.78,.78])box(scene,.05,.11,altZ+zz,12,.19,.1,0x795c46);
  for(let i=-15;i<=11;i++){const x=1+i*.45;if(i){box(scene,x,.22,altZ,.437,.105,1.80,i%2?0xc69160:0xd7a570);continue;}
   for(const side of [-1,1]){const hinge=group();hinge.position.set(x+side*.217,.2725,altZ);
    box(hinge,-side*.11,-.0525,0,.217,.105,1.8,0xd2a06f);props.board.push(hinge);}}
 }else if(id==='blocks'){
  // Low cabinets form a real opening just wider than the base.
  for(const [zz,length] of [[-2.43,.93],[-.35,.93]]){
   box(scene,gateX-.045,.32,zz,.45,.64,length,0xc28c57);
   box(scene,gateX-.045,.66,zz,.51,.065,length+.035,plank);
   for(const dz of [-.23,0,.22]){box(scene,gateX-.283,.36,zz+dz,.04,.45,.18,0x8ca69d);}}
  props.blocks=[];
  const courses=[[.54,.39,.60,0,0x488caa],[.54,.36,.51,-.115,0xffbd45],[.56,.35,.49,-.308,0xe67537]];
  let height=0;
  for(const [w,hh,d,dx,color] of courses){
   const block=group();box(block,0,0,0,w,hh,d,color);
   for(const side of [-1,1])box(block,side*(w/2-.017),0,0,.025,hh+.002,d+.002,0xf2c994);
   block.position.set(gateX+dx,height+hh/2,mainZ);height+=hh;props.blocks.push(block);
  }
  props.blockRest=props.blocks.map(o=>o.position.clone());
  props.blockSupply=[V(gateX,.693+.18,mainZ-.93),V(gateX,.693+.175,mainZ+.96)];
  props.wet=acrossPassage(0x417dcc);const can=tin(scene,0x5078a7);
  can.position.set(.57,.10,.91);can.rotation.z=1.46;
 }else if(id==='lunch'){
  // A flush tiled patio still shows its grout through the spilled water.
  box(scene,-.08,.000,mainZ,4.96,.014,2.31,0x887e76);
  for(let ix=0;ix<8;ix++)for(let iz=0;iz<4;iz++)
   box(scene,-2.25+ix*.62,.009,mainZ+(iz-1.5)*.577,.608,.010,.565,(ix+iz)%2?0xe9cfab:0xe1bfa0);
  props.first=table(.86,mainZ);props.second=table(failX,altZ);props.second.bench.visible=false;
  props.seatHalves=[-1,1].map(side=>{
   const pivot=group(props.second.group);pivot.position.set(side*.91,.40,.41);
   const outline=new T.Shape();outline.moveTo(0,-.257);outline.lineTo(-side*.87,-.257);
   for(let k=0;k<=6;k++)outline.lineTo(-side*(.91+(k%2?.047:-.039)),-.257+k*.083);
   outline.lineTo(0,.241);outline.closePath();
   const seat=mesh(pivot,new T.ExtrudeGeometry(outline,{depth:.102,bevelEnabled:false}),plank,0,.052,0);
   seat.rotation.x=Math.PI/2;return pivot;
  });props.wet=group();props.wet.position.set(gateX,.021,mainZ);
  const pool=new T.Shape();for(let i=0;i<=72;i++){const a=i*Math.PI/36,k=1+.058*Math.sin(3*a)+.035*Math.sin(7*a),x=.70*Math.cos(a)*k,y=1.12*Math.sin(a)*k;if(i)pool.lineTo(x,y);else pool.moveTo(x,y);}
  const film=mesh(props.wet,new T.ShapeGeometry(pool),0x42a7c1,0,0,0,true);film.rotation.x=-Math.PI/2;film.material.transparent=true;film.material.opacity=.53;film.material.depthWrite=false;film.castShadow=false;
  for(const [x,zz] of [[-.31,.30],[.22,-.53],[.04,.70]])orb(props.wet,x,.005,zz,.105,.002,.012,0xc5e4df);
  props.ripple=mesh(scene,new T.TorusGeometry(1,.029,6,40),0xc4eeea,0,.041,0);props.ripple.rotation.x=-Math.PI/2;props.ripple.castShadow=false;
  // An open, handled enamel cup. Its grip sits outside the vessel.
  const cup=props.cup=group();
  const profile=[[.005,0],[.097,0],[.119,.196],[.117,.212],[.105,.215],[.089,.024],[.005,.024]];
  mesh(cup,new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),40),0x28a2bb,0,0,0);
  const rim=mesh(cup,new T.TorusGeometry(.112,.009,9,36),0xffedd4,0,.213,0);rim.rotation.x=Math.PI/2;
  tube(cup,[[-.103,.171,0],[-.171,.165,0],[-.196,.126,0],[-.191,.077,0],[-.157,.056,0],[-.100,.07,0]],.017,0x18798c);
  props.cupWater=orb(cup,0,.173,0,.104,.004,.104,0x75c4dd,true);
  props.stream=cyl(scene,0,0,0,.017,1,0x79c9dc);props.tray=group();box(props.tray,0,0,.03,.54,.055,.35,0x517e9c);orb(props.tray,.12,.065,.04,.07,.066,.07,0xf39346);box(props.tray,-.075,.071,.03,.18,.062,.16,0xf4cf83);
  for(const side of [-1,1])tube(props.tray,[[side*.26,.012,-.135],[side*.311,.010,-.134],[side*.316,.010,-.092],[side*.311,.010,-.052],[side*.26,.012,-.050]],.014,0x3d667e);
  props.lunchbox=group();props.lunchbox.position.set(failX+.46,.93,altZ-.58);box(props.lunchbox,0,0,0,.44,.15,.28,0xc65d78);box(props.lunchbox,0,.17,-.13,.44,.25,.04,0xeb8e9c);
 }else{
  props.cart=group();const g=props.cart;
  box(g,0,.38,0,1.08,.10,.67,0x469380);for(const z of [-.32,.32])box(g,0,.58,z,1.11,.35,.055,0x479e83);
  for(const x of [-.53,.53])box(g,x,.58,0,.055,.35,.66,0x60b195);
  for(const x of [-.35,.35])for(const z of [-.36,.36]){const o=cyl(g,x,.20,z,.18,.09,0x484746);o.rotation.x=Math.PI/2;}
  for(let i=0;i<5;i++)orb(g,-.35+i*.18,.77,0,.18,.16,.17,0xdf9f40);
  bar(g,V(.5,.48,0),V(.90,.95,0),.037,0x645248);bar(g,V(.90,.95,-.18),V(.90,.95,.18),.042,0x645248);
  // Continuous wedge with a visible triangular side and a level garden path below.
  const profile=new T.Shape();profile.moveTo(-1.75,0);profile.lineTo(1.00,0);profile.lineTo(1.00,.64);profile.lineTo(-1.75,.025);profile.closePath();
  mesh(scene,new T.ExtrudeGeometry(profile,{depth:1.31,bevelEnabled:false}),wood,0,0,mainZ-.655);
  box(scene,2.58,.32,mainZ,3.16,.64,1.31,0xc99663);for(let i=0;i<13;i++){const xx=-1.65+i*.214;const rib=box(scene,xx,.040+(xx+1.75)*.224,mainZ,.020,.012,1.30,0xd8a879);rib.rotation.z=.22;}
  props.wheels=g.children.filter(o=>o.geometry===geos.cyl&&Math.abs(o.position.y-.20)<.002);
  props.wheels.forEach(w=>{box(w,0,.52,0,.24,.06,1.5,0xe7cd94);box(w,0,-.52,0,.24,.06,1.5,0xe7cd94);});
  props.peels=[];
  function banana(x,zz,angle,size){
   const peel=group();peel.position.set(x,.014,zz);peel.rotation.y=angle;peel.scale.setScalar(size);
   for(let n=0;n<4;n++){
    const arm=group(peel);arm.rotation.y=n*Math.PI/2+.14*Math.sin(n);
    const pos=[],idx=[];
    for(let i=0;i<=12;i++){
     const u=i/12,w=.056*Math.sin(Math.PI*(.04+.96*u))**.65;
     const y=.132*(1-u)**3+.034*u**4,dist=.012+.196*u;
     for(const s of [-1,0,1])pos.push(s*w,y+(s===0?.009:0),dist);
     if(i){const k=i*3;idx.push(k-3,k,k-2,k-2,k,k+1,k-2,k+1,k-1,k-1,k+1,k+2);}
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();
    const flap=mesh(arm,geo,0xf8c62f,0,0,0);flap.material.side=T.DoubleSide;
    tube(arm,[[0,.133,.018],[0,.068,.065],[0,.032,.102],[0,.016,.145],[0,.028,.19]],.007,0xffee9c);
   }
   const tip=cyl(peel,0,.158,0,.023,.087,0xf2bf33);tip.rotation.z=-.20;orb(peel,.009,.204,0,.019,.010,.018,0x775633);return peel;
  }
  for(const [dx,dz,ang,size] of [[.00,.02,.1,1.14],[-.24,-.02,.62,.94],[.39,-.10,-.24,1.02],[-.12,-.24,.80,.92]])props.peels.push(banana(failX+dx,altZ+dz,ang,size));

 }
 const signX=['cart','wagon','bridge'].includes(id)?4.65:0;
 sign(indoor?backWall:scene,signX,indoor?3.53:2.42,indoor?-2.79:id==='lunch'?-3.79:-3.02,ctx.name,'#31685d',3.45);
 if(!indoor){
  // A planted border encloses the fork. The two gaps are the two entrances.
  for(let i=0;i<31;i++){const x=-5.6+i*.36;const stone=orb(scene,x,.055,id==='lunch'?3.08:2.64,.20,.10,.13,i%2?0xb59e81:0xc2a789);}
  for(let i=0;i<51;i++){const x=-6+i*.245,zz=(id==='lunch'?-4.06:-3.2)-.25*Math.cos(i*2.2);if(id==='wagon'&&x>-3.16&&x<-1.61)continue;if(i%3===0){cyl(scene,x,.23,zz,.018,.44,0x4f883f);orb(scene,x,.46,zz,.10,.064,.09,colors[i%6]);}}
 }
 if(!indoor)for(const x of [-1.48,1.48])box(scene,x+signX,1.31,id==='lunch'?-3.85:-3.08,.11,2.29,.12,wood);
 return {T,canvas,scene,backWall,camera,renderer,id,ctx,props,group,V,indoor,blindTurn,blindWalls,gateX,mainZ,altZ,failX};
})();
