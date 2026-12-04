// The square uses the same Blender town, camera origin and hinged school door
// as Intervening Causes. Each destination uses its own cast, props and set.
async function createVisitCamera(){
 await sceneReady;
 const {T,scene,renderer,id,backWall}=stage,cast=window.visitCast;
 const first=OrchardStory.conditions.includes('A'),inside=id==='marbles'||id==='blocks';
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 const smooth=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
 const blend=(a,b,t)=>a.clone().lerp(b,t);
 const townModel=await new SchoolGLTFLoader().loadAsync('../../../../intervening_causes/experiment1/pilot2/author/orchard.glb');
 const find=name=>townModel.scene.getObjectByName(T.PropertyBinding.sanitizeNodeName(name))||
   townModel.scene.getObjectByName(name);
 const village=find('Maplewood town'),valley=find('Orchard and valley'),hinge=find('school door hinge');
 const threshold=find('school threshold').getWorldPosition(V());
 const town=new T.Scene(),world=new T.Group();world.add(valley,village);
 const squareEye=V(19.4,4.9,13.6),squareLook=V(15.95,1.35,-1.85);
 const cam=new T.PerspectiveCamera(),through=new T.PerspectiveCamera();
 const plate=portraitPlate(renderer,scene);
 renderer.localClippingEnabled=true;
 const target=new T.WebGLRenderTarget(1,1);
 const material=new T.ShaderMaterial({
  uniforms:{view:{value:target.texture},resolution:{value:new T.Vector2()}},
  vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform sampler2D view;uniform vec2 resolution;void main(){gl_FragColor=texture2D(view,gl_FragCoord.xy/resolution);\n#include <colorspace_fragment>\n}'
 });
 const marks=first?{
  marbles:[[-2.50,2.76],[-.20,2.72]],blocks:[[-2.2,2.80],[.07,2.77]],
  wagon:[[-2.07,1.64,.2725],[.35,1.67,.2725]],bridge:[[-2.46,3.15,-.030],[-.04,3.13,-.030]],
  lunch:[[-2.58,1.61],[-.78,2.60]],cart:[[-2.29,3.15,-.030],[.13,3.13,-.030]]
 }[id]:{
  marbles:[[.69,1.03],[2.69,1.32]],blocks:[[-1.35,1.34],[1.22,1.15]],
  wagon:[[-4.25,.37,.434],[2.04,.23,.12]],bridge:[[-.98,.52],[1.69,-.033,.018]],
  lunch:[[-1.25,1.97],[1.61,2.03]],cart:[[-1.22,.91],[1.73,.62,.04]]
 }[id];
 const middle=V((marks[0][0]+marks[1][0])/2,.78+(marks[0][2]||0)*.5,(marks[0][1]+marks[1][1])/2);
 const west=id==='wagon'||id==='lunch',side=west?1:-1;
 const originX={wagon:-2.0,lunch:-1.0,cart:35.0,bridge:34.0}[id]||0;
 const roomDoor=V(middle.x-.50,.018,10.40),scale=1.34,outer=threshold.clone();outer.z-=.108;
 let doorway,innerDoor;
 function portal(width,height,base){
  const o=new T.Mesh(new T.PlaneGeometry(width,height),material);
  o.material.side=T.DoubleSide;o.position.copy(base).y+=height/2;return o;
 }
 if(inside){
  town.add(world);town.fog=new T.Fog(0x8ac7de,33,88);
  OrchardFinish.daylight(renderer,town);
  town.add(new T.HemisphereLight(0xe2f5ff,0xa4ac74,.8));
  const light=new T.DirectionalLight(0xffedcf,2.35);light.position.copy(outer).add(V(-6,10,7));light.target.position.copy(outer);
  town.add(light,light.target);
  doorway=portal(1.125,1.82,outer);town.add(doorway);
  innerDoor=portal(1.125*scale,1.82*scale,roomDoor);scene.add(innerDoor);
  // Build the interior face around the same opening. On the way out, its
  // window into the square is rendered from the departing visitor's eye.
  const shell=new T.Group();scene.add(shell);
  function box(x,y,z,w,h,d,col){
   const obj=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:col}));obj.position.set(x,y,z);shell.add(obj);obj.receiveShadow=true;
  }
  const gap=1.125*scale,top=roomDoor.y+1.82*scale,edge=8.56,x=roomDoor.x,z=roomDoor.z;
  for(const [lo,hi] of [[-edge,x-gap/2],[x+gap/2,edge]]){
   box((lo+hi)/2,2.05,z,hi-lo,4.1,.13,id==='blocks'?0xffdca8:0xaed7d0);
   box((lo+hi)/2,.43,z-.075,hi-lo,.86,.04,0x74a69c);
   box((lo+hi)/2,.89,z-.091,hi-lo,.08,.075,0xffdfa2);
  }
  box(x,(top+4.1)/2,z,gap,4.1-top,.13,id==='blocks'?0xffdca8:0xaed7d0);
  for(const dx of [-1,1])box(x+dx*(gap/2+.055),top/2,z-.08,.11,top,.16,0xffe6b3);
  box(x,top+.05,z-.08,gap+.22,.10,.16,0xffe6b3);
  for(let i=-9;i<=9;i++)for(let j=4;j<=12;j++)box(i*.85,-.04,j*.85,.838,.07,.838,(i+j)%2?0xe4d6b7:0xefdfc2);
  for(const d of [-1,1])box(d*edge,2.05,(z-3.1)/2,.16,4.1,z+3.1,id==='blocks'?0xffdca8:0xaed7d0);
  const ceiling=new T.Mesh(new T.PlaneGeometry(2*edge,z+3.1),new T.MeshStandardMaterial({color:0xfff2db}));
  ceiling.rotation.x=Math.PI/2;ceiling.position.set(0,4.10,(z-3.1)/2);shell.add(ceiling);
 }else{
  // Put the square at the other end of the visit's path. Clip the old
  // hillside before it reaches the new set; keep the destination floor.
  world.position.x=-originX;
  world.remove(valley);scene.add(world);
  const originalLight=scene.environment;OrchardFinish.daylight(renderer,scene);scene.environment=originalLight;
  for(const [x,y,z,rx,ry,rz,color] of [
   [-28,-2.1,-31,19,6,8,0x83aa79],[2,-2,-37,24,6.8,9,0x92af83],[28,-2.8,-32,19,6.7,8,0x87a77c],
   [-35,-2.4,21,13,5.9,15,0x8eb382],[34,-2.5,20,14,5.8,17,0x89ac80],[0,-3.0,39,25,5.9,10,0x99b789]]){
   const hill=new T.Mesh(new T.SphereGeometry(1,28,12),new T.MeshStandardMaterial({color}));
   hill.position.set(x,y,z);hill.scale.set(rx,ry,rz);scene.add(hill);
  }
  const grass=first?-.030:-.012,grassColor=first?0x76b86a:0x77b66c;
  // Match the elevation used to build the original square's paving and
  // blend it into the flat play area. The path follows the same elevation.
  function ground(x,z){
   const townX=x+originX,y=-z,pavement=.18+3.45*(1-smooth(-3.65,4.50,townX));
   const terrain=T.MathUtils.lerp(pavement,.50,smooth(4,21,y))+
    smooth(1.3,5,Math.abs(y))*(.20*Math.sin(.55*townX+.74*y)+.20*Math.cos(.57*y-.20*townX))-4.5*smooth(3,17,-y);
   return T.MathUtils.lerp(grass,terrain-.012,smooth(6,11,side*x));
  }
  const lawn=new T.PlaneGeometry(41,49,104,120);
  lawn.rotateX(-Math.PI/2);lawn.translate(side*26.5,0,0);
  const attr=lawn.attributes.position;
  for(let i=0;i<attr.count;i++)attr.setY(i,ground(attr.getX(i),attr.getZ(i))+.002);
  lawn.computeVertexNormals();
  const turf=new T.Mesh(lawn,new T.MeshStandardMaterial({color:grassColor}));turf.receiveShadow=true;scene.add(turf);
  const firstX=16.1-originX;
  const junction=first?V(middle.x,0,2.12):{wagon:V(3.90,0,.70),bridge:V(-2.9,0,1.44),lunch:V(3.2,0,.91),cart:V(-.06,0,.53)}[id];
  const trail=new T.CatmullRomCurve3([V(firstX,0,1.75),V(firstX-side*3.1,0,3.4),V(side*7.2,0,3.5),V(side*4.8,0,2.6),junction]);
  const vertices=[],indices=[];
  // Sample the camber across the width as well as along the path. A
  // single chord between the edges can disappear below the crown of a hill.
  const rows=128,across=10;
  for(let i=0;i<=rows;i++){
   const t=i/rows,p=trail.getPoint(t),tan=trail.getTangent(t);
   for(let j=0;j<=across;j++){
    const d=(2*j/across-1)*.71,x=p.x+d*tan.z,z=p.z-d*tan.x;
    vertices.push(x,Math.max(.010,ground(x,z)+.043),z);
    if(i&&j){const n=i*(across+1)+j,prev=n-across-1;indices.push(prev-1,prev,n-1,n-1,prev,n);}
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();
  const trailMesh=new T.Mesh(g,new T.MeshStandardMaterial({color:0xdabd8e,side:T.DoubleSide}));trailMesh.receiveShadow=true;scene.add(trailMesh);
 }
 const seed=first?'B':'short-original';
 // Some story close-ups use a removable back wall. Start the trip home
 // from a clear view on the occupied side of that wall before turning out.
 function clearDeparture(original,condition){
  if(!inside)return original;
  const child=cast[1],head=child.head.getWorldPosition(V()),hip=child.legs[0][0].getWorldPosition(V());
  const centre=head.clone().lerp(hip,.42),people=new Set();
  cast.forEach(w=>w.root.traverse(o=>people.add(o)));
  const blockers=[];scene.traverseVisible(o=>{if(o.isMesh&&!people.has(o))blockers.push(o);});
  const ray=new T.Raycaster();
  const unobstructed=(eye,point)=>{
   const line=point.clone().sub(eye);ray.set(eye,line.clone().normalize());ray.far=line.length()-.09;
   return !ray.intersectObjects(blockers,false).length;
  };
  const valid=eye=>eye.y<3.83&&eye.z>-2.78&&eye.z<roomDoor.z-.50&&Math.abs(eye.x)<8.0;
  const samples=[head,hip,child.head.localToWorld(V(0,.14,.12)),
   ...child.arms.map(arm=>arm[0].getWorldPosition(V())),...child.legs.map(leg=>leg[2].getWorldPosition(V()))];
  const score=eye=>samples.reduce((n,point)=>n+Number(unobstructed(eye,point)),0);
  if(!first&&valid(original.eye)&&score(original.eye)===samples.length)return original;
  const front=[[.58,1.68,3.05],[-.70,1.85,3.05],[1.64,2.24,2.68],[-1.64,2.24,2.68]];
  const aisle=[[-2.9,1.78,.43],[2.95,1.85,.38],[-2.55,2.25,-.40],[2.78,2.4,-.42]];
  const offsets=first&&condition==='A'?[...aisle,...front]:[...front,...aisle];
  const eyes=offsets.map(v=>centre.clone().add(V(...v))).filter(valid);
  const ranked=eyes.map(eye=>({eye,visible:score(eye)})).sort((a,b)=>b.visible-a.visible);
  return {eye:ranked[0].eye,aim:centre};
 }
 let last='',departure;
 function setCast(mode,condition){
  const key=mode==='return'?condition:'welcome';
  if(key===last)return;
  drawStudy('story',mode==='return'?22.5-1/24:0,mode==='return'?condition:seed);
  last=key;backWall.visible=true;
  if(mode==='return'){
   const {aim,dir,width}=window.departureView;
   scene.updateMatrixWorld(true);
   departure=clearDeparture({aim,eye:aim.clone().addScaledVector(dir,width/(2*Math.tan(Math.PI/10)*4/3))},condition);
  }
 }
 function frame(pos,aim,vertical){
  const canvas=renderer.domElement;
  cam.position.copy(pos);cam.up.set(0,1,0);cam.lookAt(aim);
  cam.aspect=canvas.width/canvas.height;
  // Preserve the central 960 x 720 composition in the common square master.
  cam.fov=2*T.MathUtils.radToDeg(Math.atan(Math.tan(T.MathUtils.degToRad(vertical)/2)*canvas.height/720));
  cam.near=.035;cam.far=205;cam.updateProjectionMatrix();cam.updateMatrixWorld();
 }
 function compose(points){
  const mid=points[0].clone().lerp(points[1],.5);mid.y=middle.y;
  const dir=V(inside?-.14:side*.22,.35,1);
  const sep=points[0].distanceTo(points[1]),distance=Math.max(4.35,(sep+1.75)/.75);
  return {aim:mid,eye:mid.clone().addScaledVector(dir.normalize(),distance)};
 }
 const groupFrame=compose(marks.map(([x,z,y])=>V(x,y||0,z)));
 // The same two marks, faces, props and lens link arrival and both greetings.
 function greet(index,t){
  const who=cast[index],phase=smooth(.10,1.04,t)*(1-smooth(3.04,4.05,t));
  const close=V(marks[index][0],.79+(marks[index][2]||0),marks[index][1]);
  const closeEye=close.clone().add(V(index?-.14:.14,.52,3.64));
  return {eye:blend(groupFrame.eye,closeEye,phase),aim:blend(groupFrame.aim,close,phase),who};
 }
 function welcome(camEye,index,t){
  const turn=index<0?0:smooth(.12,.89,t)*(1-smooth(3.01,3.96,t));
  const turns=marks.map(([x,z],i)=>{
   const rest=Math.atan2(groupFrame.eye.x-x,groupFrame.eye.z-z)+(i?-1:1)*.48;
   const face=Math.atan2(camEye.x-x,camEye.z-z),u=i===index?turn:0;
   return {yaw:rest+(face-rest)*u*.67,head:(face-rest)*u*.33,look:-.07*u};
  });
  welcomePose(marks,turns,t);
  if(index>=0){
   const w=cast[index],j=index?1:0,sign=j?1:-1,amount=smooth(.55,1.22,t)*(1-smooth(2.83,3.46,t));
   const [upper,lower]=w.arms[j];upper.rotation.set(-.15*amount,0,sign*(.10+1.49*amount));
   lower.rotation.set(-.19-.45*amount,0,sign*amount*(.99+.33*Math.sin((t-1.18)*8.25)));
   w.root.updateMatrixWorld(true);
  }
 }
 const curve=points=>new T.CatmullRomCurve3(points,false,'centripetal');
 function showTownPortal(inRoom){
  const [shown,hidden,other]=inRoom?[innerDoor,doorway,town]:[doorway,innerDoor,scene];
  through.copy(cam);through.position.copy(inRoom?cam.position.clone().sub(roomDoor).divideScalar(scale).add(outer):
      cam.position.clone().sub(outer).multiplyScalar(scale).add(roomDoor));through.updateMatrixWorld();
  const {width,height}=renderer.domElement;if(target.width!==width||target.height!==height)target.setSize(width,height);
  material.uniforms.resolution.value.set(width,height);hidden.visible=false;shown.visible=true;
  // Discard the back of the school when viewing town from deep inside.
  const clip=inRoom?new T.Plane(V(0,0,1),-outer.z+.035):new T.Plane(V(0,0,-1),roomDoor.z+.035);
  renderer.clippingPlanes=[clip];renderer.setRenderTarget(target);renderer.render(other,through);
  renderer.clippingPlanes=[];renderer.setRenderTarget(null);renderer.render(inRoom?scene:town,cam);
  hidden.visible=true;
 }
 function turnToExit(eye,initial,end,t){
  const v=initial.clone().normalize(),w=end.clone().sub(eye).normalize();
  const yaw=Math.atan2(v.x,v.z),finish=Math.atan2(w.x,w.z);
  const diff=Math.atan2(Math.sin(finish-yaw),Math.cos(finish-yaw));
  const a=yaw+diff*t,b=T.MathUtils.lerp(Math.asin(v.y),Math.asin(w.y),t);
  return eye.clone().add(V(Math.sin(a)*Math.cos(b),Math.sin(b),Math.cos(a)*Math.cos(b)));
 }
 function travel(mode,t,duration){
  const outgoing=mode==='return',u=smooth(0,1,outgoing?1-t/duration:t/duration);
  const end=outgoing?departure:groupFrame;
  if(!inside){
   const local=p=>p.clone().sub(V(originX,0,0));
   const eye=curve([local(squareEye),local(V(17.1,3.8,7.6)),local(V(west?12.9:22.5,2.25,4.25)),V(side*6.5,2.10,3.77),V(side*3.8,2.3,4.65),end.eye]).getPoint(u);
   const aim=curve([local(squareLook),local(V(west?12.0:22.0,1.25,1.0)),V(side*5.55,1.04,2.4),V(side*2.25,.98,1.15),end.aim,end.aim]).getPoint(u);
   const facing=outgoing?turnToExit(eye,end.aim.clone().sub(end.eye),local(squareLook),smooth(.05,.47,t/duration)):aim;
   frame(eye,facing,43-7*smooth(.61,1,u));renderer.render(scene,cam);return;
  }
  // Use one continuous path for the visitor, expressed in square coordinates.
  const mapOut=p=>p.clone().sub(roomDoor).divideScalar(scale).add(outer);
  const eye=curve([squareEye,V(15.1,3.85,8.7),V(13.85,2.4,3.3),V(13.1,1.85,-2.0),
   outer.clone().add(V(0,1.20,1.50)),outer.clone().add(V(0,1.20,.30)),outer.clone().add(V(0,1.20,-.43)),
   mapOut(V(roomDoor.x,1.85,roomDoor.z-1.22)),mapOut(end.eye)]).getPoint(u);
  const inRoom=eye.z<outer.z;
  const thresholdAim=outer.clone().add(V(0,1.06,-3));
  const aim=blend(blend(squareLook,thresholdAim,smooth(.04,.48,u)),mapOut(end.aim),smooth(.61,1,u));
  const local=p=>p.clone().sub(outer).multiplyScalar(scale).add(roomDoor);
  const destination=blend(outer.clone().add(V(0,1.20,2.7)),squareLook,smooth(.34,.62,t/duration));
  const facing=outgoing?turnToExit(eye,end.aim.clone().sub(end.eye),destination,smooth(.05,.32,t/duration)):aim;
  frame(inRoom?local(eye):eye,inRoom?local(facing):facing,43-7*smooth(.64,1,u));
  hinge.rotation.y=1.48*smooth(.27,.57,u);
  showTownPortal(inRoom);
 }
 return function drawVisit(mode,t,c,duration){
  setCast(mode,c);
  if(mode.startsWith('hello')){
   const i=Number(mode.slice(-1)),shot=greet(i,t);welcome(shot.eye,i,t);frame(shot.eye,shot.aim,36);
   if(innerDoor)innerDoor.visible=false;
   renderer.render(scene,cam);
   return plate(cam,[shot.who],shot.who,960);
  }
  if(mode==='arrival')welcome(groupFrame.eye,-1,0);
  travel(mode,t,duration);return renderer.domElement;
 };
}
