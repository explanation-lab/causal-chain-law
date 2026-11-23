if(new URLSearchParams(location.search).has('room'))window.sceneReady=(async()=>{
  const params=new URLSearchParams(location.search),room=params.get('room'),blocks=room==='blocks';
  if(!['blocks','shelf'].includes(room))throw Error('Unknown room');
  const cast=blocks?['Nora','Eli','June']:['Ravi','Tess','Ben'],conditions=['careless','accidental','intentional'];
  const T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z), renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true});
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene();OrchardFinish.daylight(renderer,scene);
  scene.add(new T.HemisphereLight(0xfff6e5,0xd8cfb8,1.12));
  const lamp=new T.DirectionalLight(0xfff4dd,1.84);lamp.position.set(-3.2,6.4,3);lamp.castShadow=true;
  Object.assign(lamp.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.2,far:18});lamp.shadow.mapSize.set(2048,2048);lamp.shadow.bias=-.00015;lamp.shadow.normalBias=.007;
  const fill=new T.DirectionalLight(0xe0efff,.55);fill.position.set(3.8,3,2);scene.add(lamp,lamp.target,fill);
  const glb=await new SchoolGLTFLoader().loadAsync(room+'.glb');scene.add(glb.scene);
  glb.scene.traverse(o=>{
    if(!o.isMesh)return;o.castShadow=o.receiveShadow=true;
    const m=o.material;
    if(/^(DBC29F|D6BA96|E0C7A6|D9BF9C|D9AA72|BD895D|D7AD79|AB805B)$/.test(m.name)){
      m.onBeforeCompile=sh=>{
        sh.vertexShader='varying vec3 vTimber;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvTimber=(modelMatrix*vec4(transformed,1.)).xyz;');
        sh.fragmentShader='varying vec3 vTimber;\n'+sh.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat grain=sin((vTimber.z+vTimber.y)*119.+1.9*sin(vTimber.x*2.)+.72*sin(vTimber.x*6.));diffuseColor.rgb*=1.+.042*grain;');
      };
    }
    if(/^(827AB0|3D8296|B86478|53887C|688FB1|C3A04F)$/.test(m.name)){
      const surface=OrchardFinish.surface('cloth',4);m.map=surface.map;m.normalMap=surface.normalMap;m.normalScale=surface.normalScale.clone().multiplyScalar(.22);
    }
    m.roughness=/^(282B32|645043|FFF7E5)$/.test(m.name)?.23:.60;m.envMapIntensity=.70;
  });
  const node=n=>glb.scene.getObjectByName(T.PropertyBinding.sanitizeNodeName(n));
  const mixer=new T.AnimationMixer(glb.scene),actions=glb.animations.map(c=>{const a=mixer.clipAction(c);a.clampWhenFinished=true;a.setLoop(T.LoopOnce,1);a.play();return a;});
  function at(c,t){for(const a of actions)a.paused=false;mixer.setTime(conditions.indexOf(c)*16+Math.min(16-1/24,Math.max(0,t)));glb.scene.updateMatrixWorld(true);}
  function size(){renderer.setSize(innerWidth,innerHeight);}
  const ensemble=Ensemble.create(room,renderer,scene);
  window.drawPose=(c,t)=>{at(c,t);ensemble.draw();};
  window.drawGreeting=(name,t,c)=>{at(c,0);return ensemble.greet(node(name),name,t);};
  size();addEventListener('resize',size);
  const select=document.querySelector('select'),range=document.querySelector('input'),button=document.querySelector('button'),output=document.querySelector('output');
  select.selectedIndex=Math.max(0,conditions.indexOf(params.get('condition')));range.max=16-1/24;
  if(params.has('capture')){document.querySelector('nav').hidden=true;drawPose('careless',0);return;}
  let playing=true,t=0,start=performance.now();
  function draw(){drawPose(conditions[select.selectedIndex],t);range.value=t;output.value=t.toFixed(1)+' s';}
  button.onclick=()=>{playing=!playing;start=performance.now()-t*1000;button.textContent=playing?'Pause':'Play';};
  range.oninput=()=>{playing=false;button.textContent='Play';t=+range.value;draw();};
  select.onchange=()=>{t=0;start=performance.now();draw();};
  renderer.setAnimationLoop(now=>{if(playing){t=(now-start)/1000%16;draw();}});
})();
