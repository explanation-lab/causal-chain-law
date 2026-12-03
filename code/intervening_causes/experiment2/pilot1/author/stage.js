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
 const namesToHide=['Loose stone','Orchard terrier','Distant storm','Yellow diamond kite','Turning pinwheel','Striped playground ball','Garden bumblebee',"Maya's phone",'Eli’s iPad','Open blue book',"Sam's scraped knee",...Array.from({length:6},(_,i)=>'Gust leaf '+i)];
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
 const tools={T,id,ctx,cast,props,node,V,ease,mix,rad,floor,trajectory,walk,local,hand,grasp,keypos,stream};
 const stage=makeVisit(tools);
 const dir=V(...({wagon:[.24,.40,1],blocks:[.65,.39,1],shelf:[.05,.48,1],picnic:[.70,.47,1],puddle:[.10,.44,1],steps:[-.40,.55,1]}[id])).normalize();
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
  if(id==='steps'){
   const sweep=(c==='B'||c==='C')&&mode==='story'?ease(t,8.60,12.25):0;
   dir.set(-.40,.55,1).lerp(c==='C'?V(.85,.79,1):V(-1.44,.85,.67),sweep).normalize();
   if(c==='B'&&(mode==='story'||mode==='memory'))dir.lerp(V(.13,.48,1).normalize(),ease(t,16.48,18.42)).normalize();
  }
  if(id==='shelf')dir.set(.05,.48,1).lerp(V(-.71,.67,1.12),mode==='story'&&c==='A'?ease(t,10.2,13.48):0).normalize();
  const onSteps=id==='shelf'&&mode==='story'&&t>=4.57&&t<9.18;
  if(onSteps)dir.set(1.18,1.12,.34).normalize();
  if(id==='blocks')dir.set(.65,.39,1).lerp(V(-.13,.43,1),c==='A'&&mode==='story'?ease(t,10,13.6):0).normalize();
  if(id==='picnic'){
   dir.set(1.63,.88,.76).normalize();
   if(c==='A'&&mode==='story')dir.lerp(V(1.64,.49,-.20).normalize(),ease(t,16.94,17.92)).normalize();
   if(c==='B'&&mode==='story')dir.lerp(V(.08,.67,1).normalize(),ease(t,10.6,13.6)).normalize();
   if(c!=='A'&&mode==='story'&&t>=17.95)dir.set(.22,.52,1).normalize();
  }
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
   if(id==='puddle'&&t<7.3){
    const opening=frame([...body(cast[0]),V(-.71,.015,.55),V(.33,.015,.56)],3.48);
    const widen=ease(t,4.65,7.30);
    box={center:opening.center.lerp(wide.center,widen),width:mix(opening.width,wide.width,widen)};
   }
   if(id==='blocks'&&c==='A'){
    const fall=frame([V(-.58,.008,.75),V(.18,1.98,-.11),V(1.48,.01,.81),V(1.28,1.62,.62)],3.46);
    const follow=ease(t,13.02,15.37);
    box={center:box.center.lerp(fall.center,follow),width:mix(box.width,fall.width,follow)};
   }
   if(id==='shelf'&&c==='A'){
    const contact=frame([...cast.slice(1).flatMap(body),V(.96,2.16,-.08),V(.88,.02,.02)],3.85);
    box={center:wide.center.clone().lerp(contact.center,k),width:mix(wide.width,contact.width,k)};
   }
   if(onSteps)box=frame([V(1.44,.64,-.23),V(1.68,2.43,-.13),V(3.58,.01,.03),V(3.52,1.55,-.11)],3.65);
   if(id==='wagon'){
    // Establish the entire hill. In B, stay with the wagon as it reaches the
    // paving so the water coming over the rim can be read during Maya's run.
    box=frame([V(-5.95,3.62,-1.55),V(-5.55,5.36,-1.55),V(6.52,.21,1.33),V(6.30,1.91,.60),V(3.52,.28,2)],13.6);
    if(c!=='A'){
     const bottom=frame([...cast.slice(1).flatMap(body),V(c==='B'?2.5:3.62,.24,c==='B'?-1.6:-.55),V(6.55,.22,1.42)],c==='B'?5.85:4.3);
     const follow=ease(t,c==='B'?11.35:12.55,c==='B'?14.65:14.9);
     box={center:box.center.clone().lerp(bottom.center,follow),width:mix(box.width,bottom.width,follow)};
    }
   }
  }else if(mode.startsWith('hello')){
   const i=Number(mode.slice(-1)),w=cast[i],busy=i===0||['Ben','Maya','Eli','Finn','Ivy','Tess','Zoe'].includes(w.name);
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
 window.drawStudy=shot;window.setStudioSize=(w,h)=>renderer.setSize(w,h);window.stageData={cast,node,props,camera,direction:dir};return true;
})();
