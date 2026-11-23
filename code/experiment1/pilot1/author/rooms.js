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
  const actors=cast.map(node),cam=new T.PerspectiveCamera(31,1,.04,120),original=glb.cameras[0];
  const mixer=new T.AnimationMixer(glb.scene),actions=glb.animations.map(c=>{const a=mixer.clipAction(c);a.clampWhenFinished=true;a.setLoop(T.LoopOnce,1);a.play();return a;});
  const world=o=>o.getWorldPosition(new T.Vector3());
  function at(c,t){for(const a of actions)a.paused=false;mixer.setTime(conditions.indexOf(c)*14+Math.min(14-1/24,Math.max(0,t)));glb.scene.updateMatrixWorld(true);}
  function size(){renderer.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();}
  function compose(pos,target,fov,points=[]){
    cam.position.copy(pos);cam.lookAt(target);cam.aspect=innerWidth/innerHeight;cam.fov=fov;cam.updateProjectionMatrix();
    if(points.length){
      cam.projectionMatrix.elements[9]=-.16;
      for(let i=0;i<45;i++){
        cam.updateMatrixWorld();
        if(points.every(p=>{const q=p.clone().project(cam);return Math.abs(q.x)<.88&&q.y>-.45&&q.y<.89;}))break;
        cam.translateZ(.15);
      }
    }
    renderer.render(scene,cam);
  }
  window.drawPose=(c,t)=>{
    at(c,t);
    if(innerWidth/innerHeight>=.97){
      cam.position.copy(world(original));original.getWorldQuaternion(cam.quaternion);
      cam.aspect=innerWidth/innerHeight;cam.fov=original.fov*(cam.aspect<1.55?1.18:1);
      cam.translateY(-.15);cam.updateProjectionMatrix();renderer.render(scene,cam);return;
    }
    const subject=world(actors[t<4.75?0:t<10.60?1:2]);
    const hazard=blocks?V(.07,1.25,0):V(.68,1.47,0);
    const aim=subject.clone().lerp(hazard,.53);aim.y=1.01;
    if(t>=10.6)aim.x=blocks?.71:1.02;
    const offset=t<4.75?V(1.08,1.32,5.12):V(.65,1.28,5.12);
    const points=[subject.clone().add(V(0,1.58,0)),subject.clone().add(V(0,.14,0)),hazard];
    if(!blocks)points.push(V(1.25,1.97,-.10));
    if(t>=9.4)points.push(world(actors[2]).add(V(.08,1.55,0)));
    compose(aim.clone().add(offset),aim,38,points);
  };
  function neutral(name,headshot){
    at('intentional',6.05);
    const actor=node(name),saved=[];
    const props=blocks?[...Array.from({length:8},(_,i)=>node('Tower block '+(i+1))),node('Open blue book'),node('Lightning in window'),node('Distant storm')]:[node('Overhanging box'),node('Library step')];
    const all=[...actors,...props];actor.traverse(o=>{if(!o.isMesh)all.push(o);});
    for(const o of new Set(all.filter(Boolean)))saved.push([o,o.position.clone(),o.quaternion.clone(),o.visible]);
    for(const o of actors)o.visible=o===actor;for(const o of props)if(o)o.visible=false;
    actor.position.set(-2.32,.016,.80);actor.rotation.set(0,-.13,0);
    actor.traverse(o=>{const n=o.userData.name||o.name;if(/ (hip|knee|shoulder|elbow|torso|head)( |$)/.test(n)){o.rotation.set(0,0,0);if(n.includes('elbow'))o.rotation.x=-.21;}});
    let image;
    try{
      const p=actor.position;
      if(headshot){
        renderer.setSize(450,450,false);cam.aspect=1;cam.fov=24;cam.position.copy(p).add(V(.34,1.54,2.48));cam.lookAt(p.clone().add(V(0,1.32,0)));cam.updateProjectionMatrix();renderer.render(scene,cam);
        image=renderer.domElement.toDataURL('image/jpeg',.93);size();
      }else compose(p.clone().add(V(.56,1.23,4.24)),p.clone().add(V(0,.69,0)),35);
    }finally{for(const [o,p,q,v] of saved){o.position.copy(p);o.quaternion.copy(q);o.visible=v;}glb.scene.updateMatrixWorld(true);}
    return image;
  }
  window.drawMeet=n=>neutral(n,false);window.castPortrait=n=>neutral(n,true);
  size();addEventListener('resize',size);
  const select=document.querySelector('select'),range=document.querySelector('input'),button=document.querySelector('button'),output=document.querySelector('output');
  select.selectedIndex=Math.max(0,conditions.indexOf(params.get('condition')));range.max=14-1/24;
  if(params.has('capture')){document.querySelector('nav').hidden=true;drawPose('careless',0);return;}
  let playing=true,t=0,start=performance.now();
  function draw(){drawPose(conditions[select.selectedIndex],t);range.value=t;output.value=t.toFixed(1)+' s';}
  button.onclick=()=>{playing=!playing;start=performance.now()-t*1000;button.textContent=playing?'Pause':'Play';};
  range.oninput=()=>{playing=false;button.textContent='Play';t=+range.value;draw();};
  select.onchange=()=>{t=0;start=performance.now();draw();};
  renderer.setAnimationLoop(now=>{if(playing){t=(now-start)/1000%14;draw();}});
})();
