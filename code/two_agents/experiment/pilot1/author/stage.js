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
 if(indoor){
  for(let i=-7;i<=7;i++)for(let j=-4;j<=3;j++)box(scene,i*.85,-.04,j*.85,.838,.07,.838,(i+j)%2?0xe4d6b7:0xefdfc2);
  box(scene,0,2.1,-3.10,17,4.25,.22,id==='blocks'?0xffdca8:0xaed7d0);
  box(scene,0,.46,-2.965,17,.89,.05,0x73a69c);box(scene,0,.92,-2.92,17,.085,.1,trim);
  for(const x of [-5,-1.6,2,5.6]){
   box(scene,x,2.45,-2.94,2.56,1.34,.1,0xe8c590);box(scene,x,2.45,-2.87,2.40,1.19,.06,0x85cfef);
   for(const dx of [-.49,.47])orb(scene,x+dx,2.2,-2.80,.35,.3,.025,0x7bb889);
   box(scene,x,2.45,-2.77,.08,1.29,.09,trim);box(scene,x,2.45,-2.77,2.47,.075,.09,trim);
  }
 }else{
  for(let i=0;i<15;i++)tree(-14+i*2.1,-6.2-(i%3)*1.2,2.2+(i%5)*.21,i);
  for(let i=0;i<6;i++){
   const x=-12+4.7*i,z=-10-i%2;
   box(scene,x,1.7,z,3.5,3.4,2.5,[0xedb76b,0xf2c78c,0x96cdb7][i%3]);
   const roof=mesh(scene,new T.ConeGeometry(2.85,1.2,4),0xb76750,x,3.96,z);roof.rotation.y=Math.PI/4;
   for(const dx of [-.9,.8])box(scene,x+dx,2,z+1.26,.68,.83,.07,0x78b6cd);
  }
  box(scene,0,-.032,-1.40,13,.07,2.40,0xdcb78d);box(scene,-2.72,-.03,.13,2.1,.07,3.55,0xe1bd95);
  box(scene,0,-.031,1.48,13,.07,1.86,id==='bicycle'?0xae8e66:0xdfbc93);
  fence(-6,6,-2.65);fence(2.15,5.76,.30);
 }
 // The primary opening is between the back fence/wall and the end of the divider.
 // The return face of the partition hides the second hazard from a child at the fork.
 if(id==='blocks'||id==='marbles')shelf(1.0,.13,4.24,1.25);
 else if(id==='rope'){
  box(scene,1,.7,.12,4.24,1.4,.46,0xb76c52);
  for(let i=0;i<6;i++){box(scene,1,.14+i*.23,.36,4.24,.022,.016,0xe4be92);for(let k=0;k<7;k++)box(scene,-.99+k*.62+(i%2)*.3,.25+i*.23,.36,.018,.21,.015,0xe6c29d);}
  box(scene,1,1.43,.12,4.43,.12,.58,0xc48a62);
 }else if(id==='cart'){hedge(1.78,.12,2.68,1.17);hedge(-.34,.12,1.56,.34);}
 else hedge(1,.12,4.24,1.17);
 const mainZ=-1.38,altZ=1.53,gateX=-1.20,failX=1.0;
 const props={},colors=[0xe96641,0x437cbf,0xf3c850,0x419d82,0x996abc,0x56b6c1];
 function puddle(p,x,z,rx,rz,color){
  const g=group(p);g.position.set(x,.014,z);
  for(let i=0;i<7;i++){const a=2*Math.PI*i/7;orb(g,Math.cos(a)*rx*.30,0,Math.sin(a)*rz*.29,rx*(.66+.08*(i%2)),.014,rz*.69,color,true);}
  if(color===0x59b6cc||color===0x58adcb){g.traverse(o=>{if(o.isMesh){o.material.transparent=true;o.material.opacity=.67;o.material.depthWrite=false;o.castShadow=false;}});}
  for(let i=0;i<3;i++)orb(g,.08+.14*i,.016,.08*i,.13,.006,.022,0xc3e4dd);return g;
 }
 function wheel(p,x,y,z,r){const o=mesh(p,new T.TorusGeometry(r,r*.11,10,30),0x36424a,x,y,z);for(let i=0;i<6;i++){const a=i*Math.PI/6;bar(p,V(x+r*Math.cos(a),y+r*Math.sin(a),z),V(x-r*Math.cos(a),y-r*Math.sin(a),z),.008,0xbabfc0);}return o;}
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
  for(const zz of [mainZ-1.16,mainZ+1.16])box(scene,gateX,1.12,zz,.16,2.24,.15,0x3c8d88);
  box(scene,gateX,2.27,mainZ,.16,.16,2.47,0x3c8d88);
  box(scene,2.23,.018,mainZ,1.8,.037,1.33,0xe39e71);
  for(let i=0;i<3;i++)box(scene,2.22+i*.22,.18,-2.08,.22,.33,.22,colors[i]);
 }
 if(id==='rope'){gateway(gateX,mainZ-1.13,mainZ+1.15,0x4b8e77);gateway(2.65,altZ-.93,altZ+.97,0x4b8e77);}
 if(id==='cart'){gateway(gateX,mainZ-.82,mainZ+.82,0x447d67);
  for(const side of [-1,1])box(scene,gateX,.38,mainZ+side*1.04,.12,.74,.48,0xad8b63);}
 if(id==='bicycle'){for(const zz of [mainZ-1.04,mainZ+1.04]){box(scene,gateX,.24,zz,.66,.47,.36,0x9d775d);orb(scene,gateX,.49,zz,.34,.16,.19,0x579554);}}
 if(id==='marbles'){
  props.pour=group();orb(props.pour,0,.01,0,.13,.17,.115,0x8060a7);cyl(props.pour,0,.13,0,.074,.045,0xf1c657);
  props.balls=Array.from({length:18},(_,i)=>orb(scene,0,0,0,.079,.079,.079,colors[i%6],true));
  props.wet=puddle(scene,failX,altZ,.78,.60,0x59b6cc);
  box(scene,1.25,.53,.56,.68,1.06,.31,0x669baf);orb(scene,1.25,1.03,.69,.48,.105,.25,0xb5dae3,true);
  tube(scene,[[1.46,1.02,.68],[1.46,1.21,.72],[1.37,1.20,.76],[1.33,1.12,.78]],.035,0x547888);
  props.drip=orb(scene,1.4,.50,.93,.026,.049,.026,0x55bad9,true);
 }else if(id==='rope'){
  props.rope=group();
  const path=[[-.39,.033,-1.13],[-.17,.04,-.80],[.22,.032,-.32],[.28,.04,.18],[-.18,.038,.31],[-.41,.035,-.12],[-.14,.065,-.45],[.20,.068,-.16],[.28,.033,.54],[-.20,.033,.87],[-.27,.034,1.09]];
  tube(props.rope,path,.047,0xe94d43);for(const a of [path[0],path.at(-1)]){const o=cyl(props.rope,...a,.06,.23,0x3b6fc2);o.rotation.x=1.38;}
  props.jumping=group();tube(props.jumping,[[-.37,.86,.03],[-.59,.42,.18],[0,.045,.34],[.59,.42,.18],[.37,.86,.03]],.034,0xe94d43);
  props.mud=puddle(scene,failX,altZ,.79,.62,0x75513c);
 }else if(id==='bicycle'){
  props.bike=group();const g=props.bike;
  for(const x of [-.58,.58])wheel(g,x,.35,0,.33);
  const lines=[[[-.58,.35,0],[-.19,.79,0]], [[-.58,.35,0],[.02,.36,0]],[[.02,.36,0],[-.19,.79,0]], [[-.19,.79,0],[.44,.82,0]],[[.44,.82,0],[.02,.36,0]],[[.58,.35,0],[.42,1.05,0]]];
  for(const [a,b] of lines)bar(g,V(...a),V(...b),.041,0x1d91a5);
  bar(g,V(.42,1.03,-.23),V(.42,1.03,.23),.032,0x525b68);orb(g,-.20,.86,0,.17,.046,.095,0x544954);
  bar(g,V(.015,.37,-.19),V(.015,.24,.22),.028,0xb6b7b5);box(g,.01,.23,.245,.18,.047,.15,0xf8a839);
  props.board=[];
  box(scene,.0,.04,altZ,12,.09,1.77,0x725d50);
  for(const zz of [-.78,.78])box(scene,.05,.11,altZ+zz,12,.19,.1,0x795c46);
  for(let i=-10;i<=12;i++){const x=1+i*.45;if(i){box(scene,x,.22,altZ,.437,.105,1.80,i%2?0xc69160:0xd7a570);continue;}
   for(const side of [-1,1]){const hinge=group();hinge.position.set(x+side*.217,.22,altZ);
    box(hinge,-side*.11,0,0,.217,.105,1.8,0xd2a06f);props.board.push(hinge);}}
 }else if(id==='blocks'){
  props.blocks=[];for(let row=0;row<4;row++){const n=4-row;for(let i=0;i<n;i++){const b=box(scene,gateX,.18+.355*row,mainZ+(i-(n-1)/2)*.55,.41,.35,.54,colors[(i+row*2)%6]);props.blocks.push(b);}}
  props.top=props.blocks.at(-1);props.wet=puddle(scene,failX,altZ,.79,.60,0x3c79d7);
  const can=tin(scene,0x4974b0);can.position.set(1.45,.11,1.05);can.rotation.z=1.5;
 }else if(id==='lunch'){
  props.first=table(-.13,mainZ);props.second=table(failX+.45,altZ);props.second.group.rotation.y=-Math.PI/2;props.wet=puddle(scene,gateX,mainZ,.66,1.18,0x58adcb);
  props.cup=tin(scene,0xee825e);props.tray=group();box(props.tray,0,0,.03,.54,.055,.35,0x517e9c);orb(props.tray,.12,.065,.04,.07,.066,.07,0xf39346);box(props.tray,-.075,.071,.03,.18,.062,.16,0xf4cf83);
  props.lunchbox=group();props.lunchbox.position.set(failX+.99,.93,altZ+.22);box(props.lunchbox,0,0,0,.44,.15,.28,0xc65d78);box(props.lunchbox,0,.17,-.13,.44,.25,.04,0xeb8e9c);
 }else{
  props.cart=group();const g=props.cart;
  box(g,0,.38,0,1.08,.10,.67,0x469380);for(const z of [-.32,.32])box(g,0,.58,z,1.11,.35,.055,0x479e83);
  for(const x of [-.53,.53])box(g,x,.58,0,.055,.35,.66,0x60b195);
  for(const x of [-.35,.35])for(const z of [-.36,.36]){const o=cyl(g,x,.20,z,.18,.09,0x484746);o.rotation.x=Math.PI/2;}
  for(let i=0;i<5;i++)orb(g,-.35+i*.18,.77,0,.18,.16,.17,0xdf9f40);
  bar(g,V(.5,.48,0),V(.90,.95,0),.037,0x645248);bar(g,V(.90,.95,-.18),V(.90,.95,.18),.042,0x645248);
  const ramp=box(scene,-.06,.114,mainZ,2.58,.24,1.49,0xd19f72);ramp.rotation.z=.135;
  props.apples=Array.from({length:7},(_,i)=>{const g=group();orb(g,0,.093,0,.11,.097,.107,i%2?0xe99a39:0xc74b40);bar(g,V(0,.16,0),V(.02,.23,0),.012,wood);g.position.set(failX+(i?(.36*Math.sin(i*2)):0),0,altZ+(i?(.4*Math.cos(i*2)):0));return g;});
 }
 sign(scene,0,indoor?3.53:2.42,indoor?-2.79:-3.02,ctx.name,'#31685d',3.45);
 if(!indoor){
  // A planted border encloses the fork. The two gaps are the two entrances.
  for(let i=0;i<31;i++){const x=-5.6+i*.36;const stone=orb(scene,x,.055,2.64,.20,.10,.13,i%2?0xb59e81:0xc2a789);}
  for(let i=0;i<51;i++){const x=-6+i*.245,zz=-3.2-.25*Math.cos(i*2.2);if(i%3===0){cyl(scene,x,.23,zz,.018,.44,0x4f883f);orb(scene,x,.46,zz,.10,.064,.09,colors[i%6]);}}
 }
 if(!indoor)for(const x of [-1.48,1.48])box(scene,x,1.31,-3.08,.11,2.29,.12,wood);
 return {T,canvas,scene,camera,renderer,id,ctx,props,group,V,indoor,gateX,mainZ,altZ,failX};
})();
