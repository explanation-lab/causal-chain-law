window.sceneReady=(async()=>{
 const T=THREE,id=new URLSearchParams(location.search).get('context')||'puddle',ctx=OrchardStory.contexts[id];
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=x=>Math.max(0,Math.min(1,x)),mix=T.MathUtils.lerp;
 const ease=(t,a,b)=>T.MathUtils.smoothstep(t,a,b),rad=T.MathUtils.degToRad;
 const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true});
 renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 const scene=new T.Scene();OrchardFinish.daylight(renderer,scene);
 scene.background=new T.Color(['puddle','shelf','blocks'].includes(id)?0xffe7b8:0x98d9f5);
 const sun=new T.DirectionalLight(0xffefd5,2.0);sun.position.set(-4,8,5);sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-8,right:8,top:7,bottom:-7,near:.1,far:30});sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.009;sun.shadow.bias=-.0002;
 scene.add(sun,sun.target,new T.HemisphereLight(0xf1f7ff,0xb9b09a,.88));
 const fill=new T.DirectionalLight(0xc7deff,.51);fill.position.set(4,2,2);scene.add(fill);
 const loader=new SchoolGLTFLoader(),glb=await loader.loadAsync('../../../experiment1/pilot2/author/'+(id==='wagon'?'orchard':id)+'.glb');
 scene.add(glb.scene);const node=n=>glb.scene.getObjectByName(T.PropertyBinding.sanitizeNodeName(n));
 glb.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.material.roughness=.66;}});
 const namesToHide=['Loose stone','Orchard terrier','Distant storm','Yellow diamond kite','Turning pinwheel','Striped playground ball','Garden bumblebee',"Maya's phone",'Eli’s iPad','Open blue book','Zoe’s picture book',"Sam's scraped knee",...Array.from({length:6},(_,i)=>'Gust leaf '+i)];
 namesToHide.forEach(n=>{const g=node(n);if(g)g.visible=false;});
 const cast=ctx.cast.map(n=>VisitRig.character(n,node(n)));
 // Evaluate the authored pose absolutely. Interactive chapter jumps and reverse
 // seeks must give the same pose as a sequential render, including a held key.
 const rest=[];
 glb.scene.traverse(o=>{if(!o.isMesh||o.parent===glb.scene)
  rest.push([o,o.position.clone(),o.quaternion.clone(),o.scale.clone()]);});
 const tracks=glb.animations.flatMap(clip=>clip.tracks.map(track=>{
  const binding=T.PropertyBinding.parseTrackName(track.name);
  const target=glb.scene.getObjectByName(binding.nodeName);
  const value=target?.[binding.propertyName];
  return value?.fromArray?{value,sample:track.createInterpolant()}:null;
 }).filter(Boolean));
 function originalPose(time){
  for(const [o,position,rotation,scale] of rest){o.position.copy(position);o.quaternion.copy(rotation);o.scale.copy(scale);}
  for(const {value,sample} of tracks)value.fromArray(sample.evaluate(time));
  glb.scene.updateMatrixWorld(true);
 }
 const props=visitProps(scene,id);
 function floor(x,z){
  if(id==='picnic')return .019;
  if(id!=='wagon')return .006;
  const base=.18+3.45*(1-ease(x,-3.65,4.50));
  const h=base+ease(Math.abs(z),1.3,5)*(.20*Math.sin(.55*x-.74*z)+.20*Math.cos(-.57*z-.20*x))+.024;
  return x>3.33&&z>-.97&&z<1.53?.235+3.45*(1-ease(x,-3.65,4.50)):h;
 }
 const frames=new Map();
 function trajectory(keys,t){
  const loc=VisitRig.path(t,keys);
  let i=1;while(i<keys.length-1&&keys[i][0]<t)i++;
  const a=keys[i-1],b=keys[i],u=ease(t,a[0],b[0]);
  const angle=rad(a[3])+Math.atan2(Math.sin(rad(b[3]-a[3])),Math.cos(rad(b[3]-a[3])))*u;
  return {...loc,yaw:angle};
 }
 function walk(w,t,keys,opt={}){
  const loc=trajectory(keys,t);const yaw=opt.yaw??loc.yaw;
  const height=floor(loc.x,loc.z);
  VisitRig.pose(w,loc,t,{surface:height,...opt,yaw});
  const weight=(1-(opt.fall||0))*(1-(opt.sitting||0))*(1-(opt.crouch||0));
  if(weight>.005){
   const k=JSON.stringify(keys);
   if(!frames.has(k))frames.set(k,MapleWalk.plan(time=>{const p=trajectory(keys,time);return {loc:p,opt:{yaw:p.yaw}};},0,25));
   const feet=frames.get(k)(t).map((f,j)=>({...f,y:floor(f.x,f.z)+w.soles[j].offset+(f.lift||0)}));
   VisitRig.supportFeet(w,feet,yaw,weight);
  }
  return loc;
 }
 function local(w,x,y,z){return w.root.localToWorld(V(x,y,z));}
 function hand(w,j,point,weight=1){VisitRig.support(w,j,point,weight,true);}
 function grasp(w,item,points,weight=1){item.updateWorldMatrix(true,false);points.forEach((pt,j)=>hand(w,j,item.localToWorld(V(...pt)),weight));}
 function keypos(o,x,y,z){o.position.set(x,y,z);o.updateWorldMatrix(true,false);}
 function stream(o,src,dst,f){o.visible=f>.01;if(!o.visible)return;const delta=dst.clone().sub(src);o.position.copy(src).lerp(dst,.5);o.scale.set(f,delta.length(),f);o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());}
 const tools={T,id,ctx,cast,props,node,V,ease,mix,rad,floor,walk,local,hand,grasp,keypos,stream};
 const stage=makeVisit(tools);
 const dir=V(...({wagon:[.24,.40,1],blocks:[.26,.42,1],shelf:[.27,.45,1],picnic:[.72,.46,1],puddle:[-.19,.42,1],steps:[.23,.43,1]}[id])).normalize();
 const camera=new T.OrthographicCamera(-1,1,1,-1,.05,220),portrait=portraitPlate(renderer,scene);
 const faceLight=new T.PointLight(0xffedc8,0,2);scene.add(faceLight);
 function frame(points,minimum=3.2,aspect=16/9){
  const right=V(0,1,0).cross(dir).normalize(),up=dir.clone().cross(right);
  const range=v=>{const coords=points.map(pt=>pt.dot(v));return [Math.min(...coords),Math.max(...coords)];};
  const [x1,x2]=range(right),[y1,y2]=range(up);
  const width=Math.max(minimum,(x2-x1)+.78,(y2-y1+.65)*aspect);
  const center=right.multiplyScalar((x1+x2)/2).addScaledVector(up,(y1+y2)/2+.07);
  // Anchor camera depth near the action even when the scenery is very deep.
  center.addScaledVector(dir,points.reduce((s,p)=>s+p.dot(dir),0)/points.length);
  return {width,center};
 }
 const pointAt=(o,x,y,z)=>o.localToWorld(V(x,y,z));
 function body(w){return [w.root.getWorldPosition(V()).add(V(0,-.015,0)),w.head.localToWorld(V(0,.44,0))];}
 function setCamera(box){
  const aspect=innerWidth/innerHeight;
  camera.right=box.width/2;camera.left=-camera.right;camera.top=camera.right/aspect;camera.bottom=-camera.top;
  camera.position.copy(box.center).addScaledVector(dir,18);camera.lookAt(box.center);camera.updateProjectionMatrix();camera.updateMatrixWorld();
 }
 function shot(mode,t,c){
  const posed=mode.startsWith('hello')?0:t;
  // Reuse the original maker's meticulously keyed grips and releases. Stop
  // before the old intervention; the new second and third roles have separate tracks.
  const original=id==='blocks'||id==='shelf'?16:24;
  const baseTime=Math.min(posed*({blocks:.65,shelf:.66,puddle:.90,picnic:.94,wagon:1.04,steps:1}[id]),id==='blocks'?7.9:id==='shelf'?7:8.3);
  originalPose(2*original+baseTime);
  const result=stage(posed,c,mode);
  const all=cast.flatMap(body),wide=frame(all,4.8),aspect=mode==='memory'?innerWidth/innerHeight:16/9;
  let box=wide;
  if(mode==='story'){
   const close=frame([...cast.slice(1).flatMap(body),...result],3.7);
   const k=ease(t,7.6,10.6);box={center:wide.center.clone().lerp(close.center,k),width:mix(wide.width,close.width,k)};
   if(id==='wagon'&&t<7.6){
    const maker=frame([...body(cast[0]),node('Red wagon').getWorldPosition(V())],4.0);
    const f=ease(t,.1,1.9)*(1-ease(t,5.5,7.6));box.center.lerp(maker.center,f);box.width=mix(box.width,maker.width,f);
   }
   if(id==='wagon'&&c==='A'&&t>8){
    const w=node('Red wagon');const toCart=frame([...body(cast[1]),pointAt(w,0,.35,0)],5.0);
    const chase=frame([pointAt(w,0,.32,0),pointAt(w,.90,.72,0)],4.70);
    const land=frame([...body(cast[2]),pointAt(w,.22,.66,0)],4.35);
    const follow=ease(t,14.2,15.8),end=ease(t,17.25,19.0);
    toCart.center.lerp(chase.center,follow).lerp(land.center,end);
    toCart.width=mix(mix(toCart.width,chase.width,follow),land.width,end);
    const k=ease(t,8,10.5);box.center.lerp(toCart.center,k);box.width=mix(box.width,toCart.width,k);
   }
   if(id==='wagon'&&c!=='A'&&t>12.8){
    const tight=frame(cast.slice(1).flatMap(body),4.65),k=ease(t,12.8,15.20);
    box.center.lerp(tight.center,k);box.width=mix(box.width,tight.width,k);
   }
  }else if(mode.startsWith('hello')){
   const i=Number(mode.slice(-1)),w=cast[i],busy=i===0||['Ben','Maya','Eli','Finn','Ivy','Tess'].includes(w.name);
   const wave=ease(t,.08,.58)*(1-ease(t,2.3,3.14));w.head.rotateY(.39*wave);w.head.rotateX(.12*Math.sin(t*4)*wave);
   if(!busy){const [sh,el]=w.arms[1];sh.rotation.z+=1.90*wave;el.rotation.z+=(.67+.31*Math.sin(t*8))*wave;}
   w.root.updateMatrixWorld(true);
   const target=frame(body(w),3.98);box={center:target.center,width:target.width};
   faceLight.position.copy(w.head.getWorldPosition(V())).add(V(.2,.32,.56));faceLight.intensity=.57*wave;
  }else if(mode==='memory'){box=frame([...all,...result],4.8,aspect);}
  setCamera(box);renderer.render(scene,camera);faceLight.intensity=0;
  if(mode==='memory')return portrait(camera,cast,null);
  if(mode.startsWith('hello')){const w=cast[Number(mode.slice(-1))];return portrait(camera,[w],w);}
  return renderer.domElement;
 }
 window.drawStudy=shot;window.setStudioSize=(w,h)=>renderer.setSize(w,h);window.stageData={cast,node,props,camera};return true;
})();
