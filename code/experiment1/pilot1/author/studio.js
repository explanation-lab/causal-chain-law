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
  const cam=new T.PerspectiveCamera(32,16/9,.05,190);
  const names=['Leo','Maya','Sam'],cast=names.map(node),wagon=node('Red wagon'),stone=node('Loose stone');
  const sceneProps=[...cast,wagon,stone],conditions=['careless','accidental','intentional'];
  const aspect=()=>innerWidth/innerHeight;
  const ease=(a,b,t)=>T.MathUtils.smoothstep(t,a,b);
  function keyLight(x){sun.target.position.set(x,1,0);sun.position.set(x-4.6,11.2,7.5);}
  function size(){renderer.setSize(innerWidth,innerHeight);cam.aspect=aspect();cam.updateProjectionMatrix();}
  function frame(pos,aim,fov){
    cam.position.copy(pos);cam.lookAt(aim);cam.aspect=aspect();cam.fov=fov;cam.updateProjectionMatrix();
    renderer.render(scene,cam);
  }
  function timeAt(c,t){
    for(const a of actions)a.paused=false;
    mixer.setTime(conditions.indexOf(c)*24+Math.min(24-1/24,Math.max(0,t)));
    model.scene.updateMatrixWorld(true);
  }
  const ensemble=Ensemble.create('wagon',renderer,scene);
  window.drawPose=(c,t)=>{timeAt(c,t);keyLight(-1.1);ensemble.draw();};
  window.drawGreeting=(name,t,c)=>{timeAt(c,0);keyLight(-1.1);return ensemble.greet(node(name),name,t);};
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
  renderer.setAnimationLoop(now=>{if(playing){t=(now-start)/1000%24;show();}});
})();
window.sceneReady?.catch(err=>{document.querySelector('nav').textContent=err.message;});
