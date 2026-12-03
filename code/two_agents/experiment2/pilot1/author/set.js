// World units are metres. +X follows the paths. +Z points towards the camera.
const stage=(()=>{
 const T=THREE,canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=T.SRGBColorSpace;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(30,innerWidth/innerHeight,.05,100);
 const id=new URLSearchParams(location.search).get('context')||'marbles',ctx=OrchardStory.contexts[id];
 const indoor=['marbles','blocks'].includes(id);
 scene.background=new T.Color(indoor?0xffead2:0x92d8fb);
 scene.fog=new T.FogExp2(indoor?0xffead2:0xabdef5,.013);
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
 box(scene,0,-.43,0,90,.30,90,indoor?0xe1c194:0x76b86a);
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
  fence(-7,7,-3.1);
 }
 const softGreen=0x77b66c,cream=0xf6d499,skyBlue=0x368caa;
 function surface(x,z,w,d,color,y=0){return box(scene,x,y-.032,z,w,.064,d,color);}
 function legs(p,x,z,w,d,h,col){for(const dx of [-1,1])for(const dz of [-1,1])box(p,x+dx*(w/2-.06),h/2,z+dz*(d/2-.06),.087,h,.087,col);}
 function worktable(x,z,w,d,h){legs(scene,x,z,w,d,h-.085,deep);box(scene,x,h-.045,z,w,.09,d,plank);}
 function plant(x,z){
  cyl(scene,x,.15,z,.18,.3,0xbc704c);cyl(scene,x,.30,z,.20,.055,0xd58d65);
  for(let i=0;i<3;i++){const xx=x+.10*Math.cos(2*i),zz=z+.09*Math.sin(2*i);
   bar(scene,V(x,.30,z),V(xx,.54+.05*i,zz),.013,0x598344);orb(scene,xx,.54+.05*i,zz,.078,.052,.064,[0xffbe4a,0xee7762,0xdc8eb2][i]);}
 }
 function grassWithHole(x,z,rx,rz){
  const s=new T.Shape();s.moveTo(-16,-12);s.lineTo(16,-12);s.lineTo(16,12);s.lineTo(-16,12);s.closePath();
  const hole=new T.Path();hole.absellipse(x,-z,rx,rz,0,2*Math.PI,true,0);s.holes.push(hole);
  const g=mesh(scene,new T.ShapeGeometry(s,42),softGreen,0,-.012,0);g.rotation.x=-Math.PI/2;
  const soil=mesh(scene,new T.CylinderGeometry(1,.8,.24,36,1,true),0x805942,x,-.135,z);soil.scale.set(rx,1,rz);soil.material.side=T.DoubleSide;
  orb(scene,x,-.24,z,rx*.80,.025,rz*.80,0x5b4536);
  for(let i=0;i<19;i++){const a=i*2.4;const xx=x+(rx+.016)*Math.cos(a),zz=z+(rz+.012)*Math.sin(a);
   bar(scene,V(xx,-.01,zz),V(xx+.025*Math.cos(a),.038+.015*(i%3),zz+.016),.009,0x538e49);}
 }
 if(id==='wagon'||id==='lunch'){
  const shape=new T.Shape();shape.moveTo(-16,-12);shape.lineTo(16,-12);shape.lineTo(16,12);shape.lineTo(-16,12);shape.closePath();
  const cut=new T.Path(),limits=id==='wagon'?[1.375,2.60,-.90,.949]:[.92,1.52,.30,.94];
  const [x1,x2,z1,z2]=limits;cut.moveTo(x1,-z1);cut.lineTo(x2,-z1);cut.lineTo(x2,-z2);cut.lineTo(x1,-z2);cut.closePath();shape.holes.push(cut);
  mesh(scene,new T.ShapeGeometry(shape),softGreen,0,-.012,0).rotation.x=-Math.PI/2;
  box(scene,(x1+x2)/2,-.255,(z1+z2)/2,x2-x1,.035,z2-z1,0x80654b);
 }else if(!indoor&&id!=='cart')surface(0,0,32,24,softGreen,-.012);
 if(id==='cart')grassWithHole(1.55,1.17,.23,.19);
 if(id==='wagon'){
  // The shallow slope meets the timber path flush.
  const s=new T.Shape();s.moveTo(-5.55,-.04);s.lineTo(1.4,-.04);s.lineTo(1.4,.12);s.lineTo(-5.55,.12+6.95*.30/5.4);s.closePath();
  mesh(scene,new T.ExtrudeGeometry(s,{depth:2.30,bevelEnabled:false}),softGreen,0,0,-1.77);
  for(let x=2.82;x<4.4;x+=.49)box(scene,x,.064,.01,.475,.11,1.77,plank);
  hedge(-3.7,-2.45,1.7,.61);plant(3.23,-1.5);
 }else if(id==='bridge'){
  surface(-1.20,0,6.40,3.20,0xe3c493);
  for(const x of [-3.2,3.2]){box(scene,x,.83,-1.75,.14,1.66,.15,deep);orb(scene,x,1.68,-1.75,.12,.14,.12,cream);}
  fence(-6,-3.2,-1.75);fence(3.2,6,-1.75);
  surface(.77,.24,2.40,1.80,0x70a99c,.016);
  for(const x of [-2.6,-2.0,-1.4]){tube(scene,[[x,0,-1.15],[x,.48,-1.15],[x+.28,.48,-1.15],[x+.28,0,-1.15]],.033,skyBlue);}
 }else if(id==='blocks'){
  shelf(-2.6,-2.13,2.15,1.1);worktable(2.28,-2.12,1.5,.61,.76);
  box(scene,2.24,.70,-1.99,1.42,.18,.63,0xb8d1c9);orb(scene,2.18,.809,-1.98,.34,.016,.22,0x74a7a9,true);
 }else if(id==='marbles'){
  shelf(-2.8,-2.35,2.1,1.24);
  // Keep the wet tile behind Sam and the foreground open for his backward step.
  for(const [z,d] of [[-2.52,1.12]])box(backWall,.93,.82,z,.15,1.64,d,0x83b4aa);
  const fountain=group();fountain.position.set(2.22,0,-.80);
  box(fountain,0,.49,0,.49,.88,.38,0x5994a2);
  orb(fountain,0,.93,.04,.32,.065,.26,0xb7dad9,true);
  tube(fountain,[[-.09,.96,.10],[-.09,1.10,.15],[.01,1.10,.18],[.04,1.02,.18]],.020,0x456b74);
  box(fountain,.04,.83,.22,.17,.08,.12,0x659197);
  surface(.28,-.02,1.05,.99,0xe1b67e,.009);
 }else if(id==='lunch'){
  for(let i=-4;i<=5;i++)for(let j=-2;j<=2;j++){if(i===2&&j===1)continue;surface(i*.61,j*.61,.599,.599,(i+j)%2===0?0xc3d3cf:0xa9c1c0,.036);}
  fence(-4,.15,1.37,.68);fence(1.77,4.28,1.37,.68);
  worktable(-.20,-.24,1.24,.74,.73);worktable(2.45,-1.58,1.75,.82,.78);
  for(const z of [-1.08,-2.10]){legs(scene,2.45,z,1.54,.33,.39,wood);box(scene,2.45,.39,z,1.59,.10,.36,plank);}
  plant(-2,-1.42);
 }else{
  for(let i=0;i<7;i++){const x=-.05+i*.61;surface(x,.53,.574,.66,i%2?0xc8bda5:0xdccbac,.037);}
  for(const [start,end] of [[-2.39,-.67],[1.28,2.82]]){
   for(const z of [start,end]){
    box(scene,.36,.52,z,.12,1.07,.13,wood);
    orb(scene,.36,1.07,z,.091,.083,.092,cream);
   }
   for(const h of [.25,.58])box(scene,.36,h,(start+end)/2,.078,.096,end-start,plank);
  }
  hedge(-1.52,-1.89,2.71,.56);for(const x of [2.15,2.62,3.15])plant(x,-1.65);
 }
 sign(indoor?backWall:scene,-.3,indoor?3.15:1.93,indoor?-2.75:-2.82,ctx.name,'#31685d',3.42);
 if(!indoor)for(const x of [-1.82,1.22])box(scene,x,.96,-2.89,.09,1.9,.09,wood);
 return {T,scene,backWall,camera,renderer,id,ctx,V,group,mesh,box,orb,cyl,bar,tube,surface,legs,wood,plank,deep,cream};
})();
