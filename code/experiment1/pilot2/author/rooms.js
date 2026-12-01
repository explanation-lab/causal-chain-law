// The entry films and indoor stories render the same room and the same cast.
const RoomStage=(()=>{
 async function load(room,renderer){
  const T=THREE,conditions=['careless','accidental','intentional'];
  const scene=new T.Scene();OrchardFinish.daylight(renderer,scene);
  scene.add(new T.HemisphereLight(0xeff9ff,0xc2a184,.76));
  const lamp=new T.DirectionalLight(0xffefd1,2.18);lamp.position.set(-4.2,6.2,3.6);lamp.castShadow=true;
  Object.assign(lamp.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.2,far:18});lamp.shadow.mapSize.set(2048,2048);lamp.shadow.bias=-.00015;lamp.shadow.normalBias=.007;
  const fill=new T.DirectionalLight(0xb5ddff,.43);fill.position.set(3.8,3,2);scene.add(lamp,lamp.target,fill);
  const edge=new T.DirectionalLight(0xffdc91,1.1);edge.position.set(-2,4,-3.8);scene.add(edge);
  const glb=await new SchoolGLTFLoader().loadAsync(room+'.glb');scene.add(glb.scene);
  const exterior=new Set();
  glb.scene.traverse(o=>{
    if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;
    const m=o.material;
    if(room==='blocks'&&['69C8F0','8499A5'].includes(m.name))exterior.add(m);
    if(m.name==='78B856'||m.name==='D9BD92'){
      m.onBeforeCompile=sh=>{
        sh.vertexShader='varying vec3 vGround;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvGround=(modelMatrix*vec4(transformed,1.)).xyz;');
        sh.fragmentShader='varying vec3 vGround;\n'+sh.fragmentShader.replace('#include <color_fragment>',
          '#include <color_fragment>\nfloat field=sin(vGround.x*.93+.43*vGround.z)*cos(vGround.z*.81-.23*vGround.x);float grain=fract(sin(dot(floor(vGround.xz*55.),vec2(27.17,51.53)))*1254.9);diffuseColor.rgb*=1.+.046*field+.036*(grain-.5);');
      };
    }
    if(/^(CC9867|DEAB74|DBC29F|D6BA96|E0C7A6|D9BF9C|D9AA72|BD895D|D7AD79|AB805B)$/.test(m.name)){
      m.onBeforeCompile=sh=>{
        sh.vertexShader='varying vec3 vTimber;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvTimber=(modelMatrix*vec4(transformed,1.)).xyz;');
        sh.fragmentShader='varying vec3 vTimber;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat grain=sin((vTimber.z+vTimber.y)*119.+1.9*sin(vTimber.x*2.)+.72*sin(vTimber.x*6.));diffuseColor.rgb*=1.+.042*grain;');
      };
    }
    if(/^(7848BD|017EAA|DB3E72|008D73|286AC1|EEA329|D75C86|187EAF|F2AD35|AB543D|7963B6|138878|147A87|E38828|53844B)$/.test(m.name)){
      const surface=OrchardFinish.surface('cloth',4);m.map=surface.map;m.normalMap=surface.normalMap;m.normalScale=surface.normalScale.clone().multiplyScalar(.22);
    }
    m.roughness=/^(282B32|645043|FFF7E5)$/.test(m.name)?.23:.60;m.envMapIntensity=.46;
    if(m.name==='66B9C1'){m.transparent=true;m.opacity=.43;m.roughness=.16;m.depthWrite=false;o.castShadow=false;}
  });
  const node=n=>glb.scene.getObjectByName(T.PropertyBinding.sanitizeNodeName(n));
  const mixer=new T.AnimationMixer(glb.scene),actions=glb.animations.map(c=>{const a=mixer.clipAction(c);a.clampWhenFinished=true;a.setLoop(T.LoopOnce,1);a.play();return a;});
  function at(c,t){
    if(room==='blocks'){
      // One broad flash in the sky and clouds behind the window lattice.
      const flash=c==='accidental'?T.MathUtils.smoothstep(t,7.22,7.36)*(1-T.MathUtils.smoothstep(t,7.49,7.86)):0;
      for(const material of exterior)material.emissive.setRGB(1,.97,.88).multiplyScalar(3.8*flash);
      edge.intensity=1.1+1.8*flash;
    }
    for(const a of actions)a.paused=false;mixer.setTime(conditions.indexOf(c)*OrchardStory.takeLengths[room]+Math.min(OrchardStory.takeLengths[room]-1/24,Math.max(0,t)));glb.scene.updateMatrixWorld(true);}
  const ensemble=Ensemble.create(room,renderer,scene);
  return {scene,ensemble,at,node};
 }
 return {load};
})();
if(new URLSearchParams(location.search).has('room')) window.sceneReady=(async()=>{
  const params=new URLSearchParams(location.search),room=params.get('room');
  if(room==='wagon'||!OrchardStory.contexts[room])throw Error('Unknown room');
  const conditions=['careless','accidental','intentional'],T=THREE;
  const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true});
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const {at,node,ensemble,scene}=await RoomStage.load(room,renderer);
  window.drawPose=(c,seconds)=>{const t=OrchardStory.poseTime(room,c,seconds);at(c,t);ensemble.story(t,null,c);};
  window.memoryFrame=(c,t)=>{at(c,t);return memoryPicture(scene,renderer,ensemble,node,room);};
  window.drawGreeting=(name,t,c)=>{at(c,0);return ensemble.greet(node(name),name,t,c);};
  function size(){renderer.setSize(innerWidth,innerHeight);}
  size();addEventListener('resize',size);
  const select=document.querySelector('select'),range=document.querySelector('input'),button=document.querySelector('button'),output=document.querySelector('output');
  select.selectedIndex=Math.max(0,conditions.indexOf(params.get('condition')));range.max=OrchardStory.lengths[room]-1/24;
  if(params.has('capture')){document.querySelector('nav').hidden=true;drawPose('careless',0);return;}
  let playing=true,t=0,start=performance.now();
  function draw(){drawPose(conditions[select.selectedIndex],t);range.value=t;output.value=t.toFixed(1)+' s';}
  button.onclick=()=>{playing=!playing;start=performance.now()-t*1000;button.textContent=playing?'Pause':'Play';};
  range.oninput=()=>{playing=false;button.textContent='Play';t=+range.value;draw();};
  select.onchange=()=>{t=0;start=performance.now();draw();};
  renderer.setAnimationLoop(now=>{if(playing){t=(now-start)/1000%OrchardStory.lengths[room];draw();}});
})();
