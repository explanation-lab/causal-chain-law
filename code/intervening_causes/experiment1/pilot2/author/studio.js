/* The film, portraits and town journeys share the same exported Blender world. */
if(!new URLSearchParams(location.search).has("room")) window.sceneReady = (async () => {
  const T=THREE, V=(x,y,z)=>new T.Vector3(x,y,z);
  const renderer=new T.WebGLRenderer({canvas:document.querySelector('canvas'),antialias:true,preserveDrawingBuffer:true});
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.shadowMap.enabled=true; renderer.shadowMap.type=T.PCFSoftShadowMap;
  const scene=new T.Scene();
  scene.fog=new T.Fog(0x8ac7de,33,88);
  const sky=OrchardFinish.daylight(renderer,scene);
  scene.add(new T.HemisphereLight(0xe2f5ff,0xa4ac74,.72));
  const sun=new T.DirectionalLight(0xffedcf,2.35);
  sun.castShadow=true;
  Object.assign(sun.shadow.camera,{left:-10,right:10,top:9,bottom:-9,near:.3,far:38});
  sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.009;sun.shadow.bias=-.00012;
  scene.add(sun,sun.target);
  const rim=new T.DirectionalLight(0xb3e1ff,.86);rim.position.set(3,5,-4);scene.add(rim);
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
    grass:'60AB40 7FBD3C AAD858 64B948', leaves:'459061 357E60 79AC63 308B47 4AAB42 77BA41 4C9D3D 66AA3C 8BBA40 689C58',
    cloth:'008D82 293E53 FFAA3E 644063 F2AD19 3B6C75 AD5B42 BF7352 BF3541 205F66',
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
      m.envMapIntensity=.49;
    }
  });
  const mixer=new T.AnimationMixer(model.scene);
  const actions=model.animations.map(clip=>{const a=mixer.clipAction(clip);a.setLoop(T.LoopOnce,1);a.clampWhenFinished=true;a.play();return a;});
  const cam=new T.PerspectiveCamera(32,16/9,.05,190);
  const names=['Leo','Maya','Sam'],cast=names.map(node),wagon=node('Red wagon'),stone=node('Loose stone');
  const sceneProps=[...cast,wagon,stone],conditions=['careless','accidental','intentional'];
  const aspect=()=>innerWidth/innerHeight;
  const ease=(a,b,t)=>T.MathUtils.smoothstep(t,a,b);
  function keyLight(x){sun.target.position.set(x,1,0);sun.position.set(x-5.9,9.3,6.8);}
  function size(){renderer.setSize(innerWidth,innerHeight);cam.aspect=aspect();cam.updateProjectionMatrix();}
  function frame(pos,aim,fov){
    cam.position.copy(pos);cam.lookAt(aim);cam.aspect=aspect();cam.fov=fov;cam.updateProjectionMatrix();
  }
  function timeAt(c,t){
    for(const a of actions)a.paused=false;
    mixer.setTime(conditions.indexOf(c)*24+Math.min(24-1/24,Math.max(0,t)));
    model.scene.updateMatrixWorld(true);
  }
  const ensemble=Ensemble.create('wagon',renderer,scene);
  window.drawPose=(c,seconds)=>{const t=OrchardStory.poseTime('wagon',c,seconds);timeAt(c,t);keyLight(-1.1);ensemble.story(t,wagon,c);};
  window.memoryFrame=(c,t)=>{timeAt(c,t);keyLight(-1.1);return memoryPicture(scene,renderer,ensemble,node,"wagon");};
  window.drawGreeting=(name,t,c)=>{timeAt(c,0);keyLight(-1.1);return ensemble.greet(node(name),name,t,c);};
  // A continuous camera path passes the school and follows the grass trail to the crest.
  const path=new T.CatmullRomCurve3([V(19.4,4.9,13.6),V(14.0,5.4,12.4),V(7.2,4.45,9.75),V(.7,5.35,9.15),V(-3.9,5.8,7.95)]);
  const sight=new T.CatmullRomCurve3([V(15.95,1.35,-1.85),V(11.3,1.30,-1.0),V(5.2,1.52,-.5),V(-1.0,3.45,-.25),V(-3.75,4.07,0)]);
  const entrances=new Map(),spin=[node('Wind spinner 0'),node('Wind spinner 1')];
  // Swallows and the two paper pinwheels mark the breeze in the square.
  // Keep background movement outside the three experimental events.
  const birds=[0,1].map(()=>{
    const group=new T.Group(),paint=new T.MeshStandardMaterial({color:0x254b65,roughness:.76,side:T.DoubleSide});
    const body=new T.Mesh(new T.SphereGeometry(1,12,8),paint);body.scale.set(.036,.032,.12);group.add(body);
    for(const side of [-1,1]){
      const shape=new T.BufferGeometry();
      shape.setAttribute('position',new T.Float32BufferAttribute([0,0,.052,side*.145,.051,.011,side*.27,.052,-.113,side*.110,-.006,-.047,0,0,-.063],3));
      shape.setIndex([0,1,3,1,2,3,0,3,4]);shape.computeVertexNormals();
      group.add(new T.Mesh(shape,paint));
    }
    group.visible=false;scene.add(group);return group;
  });
  function breeze(t){
    const turn=2*Math.PI*t/5;
    spin.forEach((o,i)=>o.rotation.z=.5*i+turn+.12*Math.sin(turn+i));
    birds.forEach((bird,i)=>{
      const a=turn+i*.32;
      bird.visible=true;bird.position.set(12.3+3.5*Math.sin(a),5.4+.30*Math.cos(a*2)+i*.24,-10.1+1.15*Math.cos(a)+i*.27);
      bird.rotation.y=Math.atan2(3.5*Math.cos(a),-1.15*Math.sin(a));
      for(let n=1;n<=2;n++)bird.children[n].rotation.z=(n===1?-1:1)*(.12+.42*Math.sin(a*10+i));
    });
  }
  window.prepareTown=async phase=>{
    const id=phase.replace(/^(to|from)-/,'');
    if(!OrchardStory.contexts[id]||id==='wagon'||entrances.has(id))return;
    const room=await RoomStage.load(id,renderer);
    if(id==='picnic'||id==='steps'){
      // The square and destination are in one continuous exterior. The picnic
      // route passes between the actual fence posts, and the garden route
      // stays on the paving in front of Milo and the shed throughout.
      const picnic=id==='picnic',origin=picnic?3.0:28.7;
      const village=node('Maplewood town').clone(true);
      village.position.x-=origin;
      const townZ=picnic?-2.45:0;village.position.z+=townZ;room.scene.add(village);
      const local=v=>v.clone().add(V(-origin,0,townZ));
      const positions=picnic?
        [V(12.7,3.35,6.7),V(10.5,2.04,1.81),V(7.0,1.63,-.11),V(4.72,1.55,-.98),
         V(3.51,1.52,-1.16),V(2.80,1.71,-1.02),V(2.95,1.95,1.41)]:
        [V(-10.3,3.0,5.83),V(-8.1,1.96,2.64),V(-6.48,1.58,1.80),V(-4.58,2.06,3.23),
         V(-2.70,2.16,3.76),V(-.86,2.26,4.08),V(.48,2.12,4.04)];
      const sights=picnic?
        [V(8.6,1.08,-.75),V(4.63,1.00,-1.08),V(2.19,1.05,-1.11),V(.71,1.08,-.55),
         V(.02,1.06,-.44),V(-.18,1.03,-.39),V(-.15,1.1,-.35)]:
        [V(-6.0,.82,.94),V(-3.67,1.16,-.82),V(-2.40,1.15,-.65),V(-1.55,1.09,-.47),
         V(-1.36,1.16,-.30),V(-1.33,1.18,-.28),V(-1.28,1.19,-.25)];
      entrances.set(id,{room,village,positions:[local(path.getPoint(0)),...positions],sights:[local(sight.getPoint(0)),...sights]});
      return;
    }
    const name=id==='shelf'?'library':'school';
    const threshold=node(name+' threshold').getWorldPosition(V(0,0,0)),target=new T.WebGLRenderTarget(1,1);
    const material=new T.ShaderMaterial({
      uniforms:{view:{value:target.texture},resolution:{value:new T.Vector2()}},
      vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'uniform sampler2D view; uniform vec2 resolution; void main(){gl_FragColor=texture2D(view,gl_FragCoord.xy/resolution);\n#include <colorspace_fragment>\n}'
    });
    const opening=new T.Mesh(new T.PlaneGeometry(1.125,1.82),material);
    opening.position.copy(threshold).add(V(0,.89,-.108));opening.visible=false;scene.add(opening);
    entrances.set(id,{threshold,opening,target,material,room,hinge:node(name+' door hinge'),camera:new T.PerspectiveCamera()});
  };
  function journey(id,u,outbound,condition){
    const route=entrances.get(id);
    if(route.village){
      const {room,positions,sights}=route;
      room.at(condition,outbound?0:OrchardStory.takeLengths[id]-1/24);
      const fixed=room.ensemble.camera(),direction=fixed.getWorldDirection(V(0,0,0));
      const target=fixed.position.clone().addScaledVector(direction,22);
      // Orthographic composition at the destination determines the final visitor lens.
      const fov=aspect()<1?53:43,distance=fixed.top/Math.tan(T.MathUtils.degToRad(fov/2));
      const end=target.clone().addScaledVector(direction,-distance);
      const progress=ease(0,1,u);
      const pos=new T.CatmullRomCurve3([...positions,end]).getPoint(progress);
      const aim=new T.CatmullRomCurve3([...sights,target]).getPoint(progress);
      if(aspect()<1){const lift=1-ease(0,.29,u);pos.y+=1.5*lift;pos.z+=3.4*lift;}
      frame(pos,aim,fov);
      // Finish on the same orthographic ensemble view that opens the greetings.
      const settle=ease(.88,1,u);
      if(settle){
        cam.position.lerp(fixed.position,settle);cam.lookAt(aim);
        const d=cam.position.distanceTo(aim);
        cam.fov=T.MathUtils.radToDeg(2*Math.atan(fixed.top/d));cam.updateProjectionMatrix();
        const m=cam.projectionMatrix.elements,n=fixed.projectionMatrix.elements;
        for(let k=0;k<16;k++)m[k]=T.MathUtils.lerp(m[k]/d,n[k],settle);
        cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      }
      renderer.render(room.scene,cam);return;
    }
    const {threshold:q,opening,target,material,room,hinge,camera}=route;
    const start=path.getPoint(0),x=q.x,y=q.y,z=q.z;
    const pos=new T.CatmullRomCurve3([start,V(15.1,4.0,8.7),V(13.9,2.44,3.3),
      V(14.1,1.77,-2.48),V(x,1.32+y,z+1.98),V(x,1.18+y,z+.58),V(x,1.18+y,z-.40)]).getPoint(Math.min(u/.8,1));
    const aim=sight.getPoint(0).lerp(V(x,1.13+y,z-4.0),ease(0,.57,u));
    const wide=aspect()>=1,establishing=1-ease(.13,.64,u);
    if(!wide){pos.y+=1.5*establishing;pos.z+=3.4*establishing;}
    frame(pos,aim,wide?43:53);keyLight(x);
    hinge.rotation.y=1.48*ease(.39,.65,u);
    opening.visible=true;
    // The room is rendered from the visitor's eye into the open doorway.
    // Once the eye crosses the plane, draw that same view full frame.
    room.at(condition,outbound?0:OrchardStory.takeLengths[id]-1/24);
    const entry=V(id==='blocks'?-.66:.10,1.40,6.55);
    const camPosition=entry.addScaledVector(pos.clone().sub(q).sub(V(0,1.18,0)),1.24);
    const fixed=room.ensemble.camera(),reveal=ease(.80,1,u);
    const direction=V(0,0,-1).applyQuaternion(cam.quaternion);
    const masterAim=fixed.position.clone().addScaledVector(fixed.getWorldDirection(V(0,0,0)),22);
    const entryDistance=Math.max(3,camPosition.distanceTo(masterAim));
    const entryAim=camPosition.clone().addScaledVector(direction,entryDistance);
    const centre=entryAim.lerp(masterAim,reveal);
    camera.position.copy(camPosition).lerp(fixed.position,reveal);camera.lookAt(centre);
    const distance=camera.position.distanceTo(centre);
    const halfHeight=T.MathUtils.lerp(entryDistance*Math.tan(T.MathUtils.degToRad(cam.fov/2)),fixed.top,reveal)*(1+.09*Math.sin(Math.PI*reveal));
    camera.aspect=aspect();camera.fov=T.MathUtils.radToDeg(2*Math.atan(halfHeight/distance));
    camera.near=.045;camera.far=260;camera.updateProjectionMatrix();
    // Keep the cast at the same apparent scale while changing from the
    // visitor's perspective to the fixed full-cast story lens.
    if(reveal>0){
      const m=camera.projectionMatrix.elements,n=fixed.projectionMatrix.elements;
      for(let k=0;k<16;k++)m[k]=T.MathUtils.lerp(m[k]/distance,n[k],reveal);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    }
    if(pos.z>opening.position.z+.075){
      const w=renderer.domElement.width,h=renderer.domElement.height;
      if(target.width!==w||target.height!==h)target.setSize(w,h);
      material.uniforms.resolution.value.set(w,h);
      renderer.setRenderTarget(target);renderer.render(room.scene,camera);
      renderer.setRenderTarget(null);renderer.render(scene,cam);
    }else renderer.render(room.scene,camera);
    opening.visible=false;hinge.rotation.y=0;
  }
  window.drawTown=(phase,t=0,condition='intentional')=>{
    const visibility=sceneProps.map(o=>o.visible);
    for(const o of sceneProps)o.visible=false;
    breeze(t);
    const indoor=/blocks|shelf|picnic|puddle|steps/.test(phase),outbound=phase.startsWith('to-')&&phase!=='to-square';
    if(indoor){
      const u=T.MathUtils.clamp(t/(6.5-1/24),0,1);
      journey(phase.replace(/^(to|from)-/,''),outbound?u:1-u,outbound,condition);
    }else{
      const u=phase==='town'?0:outbound?ease(0,4,t):1-ease(0,4,t);
      const pos=path.getPoint(u),aim=sight.getPoint(u);
      keyLight(aim.x);
      if(aspect()<1){pos.y+=1.5;pos.z+=3.4;}
      frame(pos,aim,aspect()<1?53:43);renderer.render(scene,cam);
    }
    birds.forEach(bird=>bird.visible=false);sceneProps.forEach((o,i)=>o.visible=visibility[i]);
  };
  // The response camera looks down across the lawn. Both rows in the tablet
  // portrait arrangement stand on grass in front of the play equipment.
  // In the allocation view the live deck and chute replace the distant
  // town-model slide. These five materials belong only to that prop.
  const distantSlide=[];
  node('Maplewood town').traverse(o=>{
    if(o.isMesh&&['DA9A42','E9BC65','4F9CAB','278FA7','85D0D3'].includes(o.material.name))distantSlide.push(o);
  });
  window.drawRecessGround=(progress=1)=>{
    const visibility=sceneProps.map(o=>o.visible);
    for(const o of sceneProps)o.visible=false;
    const tall=aspect()<1;
    for(const part of distantSlide)part.visible=false;
    keyLight(16.5);
    const eye=tall?V(16.85,7.9,16.9):V(17.75,4.50,13.4);
    const aim=tall?V(16.25,.20,5.55):V(16.15,1.00,.95);
    const start=path.getPoint(0);
    if(tall){start.y+=1.5;start.z+=3.4;}
    const u=ease(0,1,progress);
    frame(start.lerp(eye,u),sight.getPoint(0).lerp(aim,u),T.MathUtils.lerp(tall?53:43,tall?43:35,u));renderer.render(scene,cam);
    sceneProps.forEach((o,i)=>o.visible=visibility[i]);
    for(const part of distantSlide)part.visible=true;
  };
  size();addEventListener('resize',size);
  const params=new URLSearchParams(location.search),select=document.querySelector('select'),range=document.querySelector('input'),button=document.querySelector('button');
  range.max=OrchardStory.lengths.wagon-1/24;
  select.selectedIndex=Math.max(0,conditions.indexOf(params.get('condition')));
  if(params.has('capture')){document.querySelector('nav').hidden=true;drawTown('town');return;}
  let playing=true,start=performance.now(),t=0;
  function show(){range.value=t;document.querySelector('output').value=t.toFixed(1)+' s';drawPose(conditions[select.selectedIndex],t);}
  select.onchange=()=>{t=0;start=performance.now();show();};
  button.onclick=()=>{playing=!playing;start=performance.now()-t*1000;button.textContent=playing?'Pause':'Play';};
  range.oninput=()=>{playing=false;button.textContent='Play';t=Number(range.value);show();};
  renderer.setAnimationLoop(now=>{if(playing){t=(now-start)/1000%OrchardStory.lengths.wagon;show();}});
})();
window.sceneReady?.catch(err=>{document.querySelector('nav').textContent=err.message;});
