/* The film, portraits and town journeys share the same exported Blender world. */
if(!new URLSearchParams(location.search).has("room")) window.sceneReady = (async () => {
  const T=THREE, V=(x,y,z)=>new T.Vector3(x,y,z);
  const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene();
  scene.fog=new T.Fog(0xb3d9da,19,58);
  const sky=OrchardFinish.daylight(renderer,scene);
  scene.add(new T.HemisphereLight(0xe8f3ff,0xc6b798,.94));
  const sun=new T.DirectionalLight(0xfff1db,2.20);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-10,right:10,top:9,bottom:-9,near:.3,far:38});
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.009;sun.shadow.bias=-.00012;
  scene.add(sun,sun.target);
  const rim=new T.DirectionalLight(0xd8ecff,.72);rim.position.set(3,5,-4);scene.add(rim);
  const model=(await new SchoolGLTFLoader().loadAsync('orchard.glb'));
  scene.add(model.scene);
  const lookup=new Map();
  model.scene.traverse(o=>{lookup.set(o.userData.name||o.name,o);});
  function node(name){
    const found=lookup.get(name)||model.scene.getObjectByName(T.PropertyBinding.sanitizeNodeName(name));
    if(!found)throw Error('Missing Blender node '+name);
    return found;
  }
  const materialGroups={
    grass:'78AE58 94BC63 ACCC75 89BA64', leaves:'719675 608C73 84A77A 528856 73A65D 83AF63 659953 76AA5A 84AC5D 689C58',
    cloth:'147F78 293E53 F0AE70 743E44 DFAD48 3B6C75 AD5B42 BF7352 BF3541 205F66',
    wood:'827258 836D54 C99152 CC9A61',stone:'858787'
  };
  const treated=new Set();
  model.scene.traverse(o=>{
    if(!o.isMesh)return;
    o.castShadow=o.material.name!=='FAF1DA';o.receiveShadow=true;
    for(const m of Array.isArray(o.material)?o.material:[o.material]){
      if(treated.has(m))continue;treated.add(m);
      const kind=Object.keys(materialGroups).find(k=>materialGroups[k].split(' ').includes(m.name));
      if(kind){
        const repeats=kind==='cloth'?5:kind==='leaves'?2:1;
        const tile=OrchardFinish.surface(kind,repeats);
        m.map=tile.map;m.normalMap=tile.normalMap;m.normalScale=tile.normalScale.clone().multiplyScalar(kind==='cloth'?.27:.80);
        m.roughness=kind==='leaves'?.62:.85;
        if(kind==='grass'){
          m.onBeforeCompile=sh=>{
            sh.vertexShader='varying vec3 vMeadow;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvMeadow=(modelMatrix*vec4(transformed,1.)).xyz;');
            sh.fragmentShader='varying vec3 vMeadow;\n'+sh.fragmentShader.replace('#include <color_fragment>',
              '#include <color_fragment>\nfloat tint=0.5+0.5*sin(vMeadow.x*.88+vMeadow.z*.53)*cos(vMeadow.z*.77-vMeadow.x*.16); diffuseColor.rgb*=mix(vec3(.82,.92,.84),vec3(1.12,1.05,.96),tint);');
          };
        }
      }else{
        m.roughness=/^(645043|282B32|4A6964|FFF7E5|FFFCF0)$/.test(m.name)?.22:/^(CF493B|E66446|C64633|E5D5B4|4F7477)$/.test(m.name)?.31:.57;
      }
      m.envMapIntensity=.74;
    }
  });
  const mixer=new T.AnimationMixer(model.scene);
  const actions=model.animations.map(clip=>{const a=mixer.clipAction(clip);a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;a.play();return a;});
  const filmCam=model.cameras[0],cam=new T.PerspectiveCamera(32,16/9,.05,190);
  const names=['Leo','Maya','Sam'],cast=names.map(node),wagon=node('Red wagon'),stone=node('Loose stone');
  const sceneProps=[...cast,wagon,stone],conditions=['careless','accidental','intentional'];
  const aspect=()=>innerWidth/innerHeight;
  const ease=(a,b,t)=>T.MathUtils.smoothstep(t,a,b);
  const ground=x=>.18+3.45*(1-ease(-3.65,4.5,x));
  function keyLight(x){sun.target.position.set(x,1,0);sun.position.set(x-4.6,11.2,7.5);}
  function size(){renderer.setSize(innerWidth,innerHeight);cam.aspect=aspect();cam.updateProjectionMatrix();}
  function frame(pos,aim,fov,include=[]){
    cam.position.copy(pos);cam.lookAt(aim);cam.aspect=aspect();cam.fov=fov;cam.updateProjectionMatrix();
    if(include.length){
      cam.projectionMatrix.elements[9]=-.14;
      for(let i=0;i<38;i++){
        cam.updateMatrixWorld();
        if(include.every(p=>{const q=p.clone().project(cam);return Math.abs(q.x)<.87&&q.y>-.46&&q.y<.9;}))break;
        cam.translateZ(.22);
      }
    }
    renderer.render(scene,cam);
  }
  function timeAt(c,t){
    for(const a of actions)a.paused=false;
    mixer.setTime(conditions.indexOf(c)*18+Math.min(18-1/24,Math.max(0,t)));
    model.scene.updateMatrixWorld(true);
  }
  const world=o=>o.getWorldPosition(new T.Vector3());
  window.drawPose=(c,t)=>{
    timeAt(c,t);
    const wx=world(wagon).x,aspectRatio=aspect();
    keyLight(t<12.92?-3:wx);
    filmCam.updateWorldMatrix(true,false);
    if(aspectRatio<1){
      const eye=V(0,0,0),aim=V(0,0,0);
      let x,y,offset,fov;
      if(t<3.75){x=wx-.76;y=ground(wx)+.73;offset=V(2.5,1.50,7.4);fov=45;}
      else if(t<5.88){x=-3.46;y=ground(-3)+.54;offset=V(.7,1.40,7.35);fov=42;}
      else if(t<7.12){x=.20;y=2.01;offset=V(10.9,5.9,7.7);fov=48;}
      else if(t<8.35){x=5.7;y=1.00;offset=V(1.35,.93,4.4);fov=37;}
      else if(t<12.92){x=T.MathUtils.lerp((world(cast[1]).x+wx)/2,-3.68,ease(9.8,11.4,t));y=ground(-3.7)+.62;offset=V(2.24,1.20,7.4);fov=41;}
      else if(t<15.05){x=T.MathUtils.lerp(-3.63,wx+.56,ease(12.95,14.2,t));y=ground(x)+.52;offset=V(2.75,1.8,7.4);fov=43;}
      else{x=5.24;y=.86;offset=V(1.34,1.05,6.85);fov=39;}
      aim.set(x,y,0);eye.copy(aim).add(offset);
      const include=[];
      if(t<7.12||t>=8.35){
        include.push(V(wx-.90,ground(wx)+.55,.50),V(wx+.90,ground(wx)+.55,.50));
      }
      if(t>=5.88&&t<8.35||t>=15.05){
        const p=world(cast[2]);include.push(V(p.x+.30,ground(p.x)+.05,.12),V(p.x,ground(p.x)+1.60,0));
      }
      if(t<4.35||t>=8.35&&t<12.92){
        const p=world(t<4.35?cast[0]:cast[1]);include.push(p.clone().add(V(0,1.58,0)),p.clone().add(V(0,.12,.10)));
      }
      frame(eye,aim,fov,include);return;
    }
    cam.position.copy(world(filmCam));filmCam.getWorldQuaternion(cam.quaternion);
    cam.aspect=aspectRatio;cam.fov=filmCam.fov*(aspectRatio<1.5?1.14:1);
    // Leave ground in the lower safe area for the read-aloud footer.
    cam.translateY(-.18);cam.updateProjectionMatrix();renderer.render(scene,cam);
  };
  const book=node("Maya's open book"),mark=node("Sam's scraped knee");
  function withNeutralCast(name,draw){
    timeAt('intentional',10);
    const saved=[],all=[...sceneProps,book,mark];
    const actor=node(name);
    actor.traverse(o=>{if(o!==actor&&!o.isMesh)all.push(o);});
    for(const o of new Set(all))saved.push([o,o.position.clone(),o.quaternion.clone(),o.visible]);
    for(const prop of sceneProps)prop.visible=prop===actor;
    book.visible=mark.visible=false;
    actor.position.set(-5.45,ground(-5.45)+.028,0);
    actor.rotation.set(0,{Leo:-.24,Maya:.13,Sam:-.13}[name],0);
    for(const [o] of saved){
      const n=o.userData.name||o.name;
      if(/ (hip|knee|shoulder|elbow|torso|head)( |$)/.test(n)&&o!==actor){
        o.rotation.set(0,0,0);
        if(n.includes('elbow'))o.rotation.x=-.25;
        if(n.includes('shoulder'))o.rotation.z=n.endsWith('-1')?-.09:.09;
      }
    }
    try{draw(actor);}finally{for(const [o,p,q,vis] of saved){o.position.copy(p);o.quaternion.copy(q);o.visible=vis;}model.scene.updateMatrixWorld(true);}
  }
  window.drawMeet=name=>withNeutralCast(name,actor=>{
    const p=actor.position,portrait=aspect()<1;
    keyLight(p.x);frame(p.clone().add(V(.68,1.10,4.10)),p.clone().add(V(0,portrait?.65:.72,0)),portrait?36:34);
  });
  window.castPortrait=name=>{
    let jpg;
    withNeutralCast(name,actor=>{
      const p=actor.position;keyLight(p.x);renderer.setSize(450,450,false);
      cam.aspect=1;cam.fov=25;cam.position.copy(p).add(V(.48,1.56,2.35));cam.lookAt(p.clone().add(V(0,1.32,0)));cam.updateProjectionMatrix();
      renderer.render(scene,cam);jpg=renderer.domElement.toDataURL('image/jpeg',.95);
    });
    size();return jpg;
  };
  // A continuous camera path passes the school and follows the grass trail to the crest.
  const path=new T.CatmullRomCurve3([V(19.4,4.9,13.6),V(14.0,5.4,12.4),V(7.2,4.45,9.75),V(.7,5.35,9.15),V(-3.9,5.8,7.95)]);
  const sight=new T.CatmullRomCurve3([V(15.95,1.35,-1.85),V(11.3,1.30,-1.0),V(5.2,1.52,-.5),V(-1.0,3.45,-.25),V(-3.75,4.07,0)]);
  window.drawTown=(phase,t=0)=>{
    const visibility=sceneProps.map(o=>o.visible);
    for(const o of sceneProps)o.visible=false;
    const u=phase==='town'?0:phase.startsWith('to-')&&phase!=='to-square'?ease(0,4,t):1-ease(0,4,t);
    let pos=path.getPoint(u),aim=sight.getPoint(u);
    if(/blocks|shelf/.test(phase)){
      const x=phase.includes('blocks')?11.5:17.45;
      const entryZ=phase.includes('blocks')?-4.0:-5.85;
      pos=new T.CatmullRomCurve3([path.getPoint(0),V(16.0,3.05,8.25),V(x+.62,1.93,entryZ+4.7)]).getPoint(u);
      aim=sight.getPoint(0).lerp(V(x,1.26,entryZ-.80),u);
    }
    keyLight(aim.x);
    if(aspect()<1){pos.y+=2.0;pos.z+=4.2;}
    frame(pos,aim,aspect()<1?47:37);
    sceneProps.forEach((o,i)=>o.visible=visibility[i]);
  };
  // The response camera looks down across the lawn. Both rows in the tablet
  // portrait arrangement stand on grass in front of the play equipment.
  window.drawRecessGround=()=>{
    const visibility=sceneProps.map(o=>o.visible);
    for(const o of sceneProps)o.visible=false;
    const tall=aspect()<1;
    keyLight(16.5);
    const eye=tall?V(16.85,7.9,16.9):V(17.75,4.50,13.4);
    const aim=tall?V(16.25,.20,5.55):V(16.15,1.00,.95);
    frame(eye,aim,tall?43:35);
    sceneProps.forEach((o,i)=>o.visible=visibility[i]);
  };
  size();addEventListener('resize',size);
  const params=new URLSearchParams(location.search),select=document.querySelector('select'),range=document.querySelector('input'),button=document.querySelector('button');
  select.selectedIndex=Math.max(0,conditions.indexOf(params.get('condition')));
  if(params.has('capture')){document.querySelector('nav').hidden=true;drawTown('town');return;}
  let playing=true,start=performance.now(),t=0;
  function show(){range.value=t;document.querySelector('output').value=t.toFixed(1)+' s';drawPose(conditions[select.selectedIndex],t);}
  select.onchange=()=>{t=0;start=performance.now();show();};
  button.onclick=()=>{playing=!playing;start=performance.now()-t*1000;button.textContent=playing?'Pause':'Play';};
  range.oninput=()=>{playing=false;button.textContent='Play';t=Number(range.value);show();};
  renderer.setAnimationLoop(now=>{if(playing){t=(now-start)/1000%18;show();}});
})();
window.sceneReady?.catch(err=>{document.querySelector('nav').textContent=err.message;});
