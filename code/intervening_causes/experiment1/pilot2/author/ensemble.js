// Establish the whole cast, then move continuously with the story beat.
const Ensemble = (() => {
  const T=THREE;
  const stages={
    wagon:{eye:[1.0,3.35,16],portraitEye:[-4.8,5.0,15],bounds:[
      [-7.18,3.63,2.50],[-6.46,5.47,2.44],[-5.84,3.50,-1.72],[-5.26,5.65,-1.70],
      [-3.4,5.14,0],[4.67,.08,.40],[4.18,2.05,0]]},
    picnic:{eye:[4.3,3.75,10],portraitEye:[4.3,3.75,10],bounds:[[-2.3,0,.63],[-2.15,1.78,.6],[-.75,1.94,-.94],[1.65,.02,.25],[2.02,2.85,-2.14]]},
    puddle:{eye:[.60,3.5,11],portraitEye:[1.5,3.8,12],bounds:[[-2.55,0,-.86],[-2.49,1.84,-.85],[2.58,1.80,-1.38],[2.20,.0,.20],[1.99,1.64,.04]]},
    steps:{eye:[3.7,3.15,10],portraitEye:[3.7,3.15,10],bounds:[[-3.3,.65,-.86],[-3.13,2.60,-.86],[-2.18,2.83,-.86],[-.26,.02,1.47],[.2,1.26,1.49]]},
    blocks:{eye:[2.50,2.90,11],portraitEye:[3.6,3.25,10],bounds:[
      [-3.48,.02,-.65],[-3.3,1.84,-.67],[-1.69,1.83,-1.9],[-.48,2.18,-.32],
      [1.62,.02,.05],[1.55,1.84,-.20]]},
    shelf:{eye:[-.25,2.65,11],portraitEye:[1.2,3.2,11],bounds:[
      [-3.27,.02,.23],[-3.15,1.83,.1],[1.35,2.48,.1],[3.79,.02,.60],[3.66,1.86,.59],[3.0,1.87,-1.60]]}
  };
  function create(id,renderer,scene){
    const stage=stages[id],cam=new T.OrthographicCamera(-1,1,1,-1,.05,340);
    let size='';
    function frame(){
      const canvas=renderer.domElement,w=canvas.width,h=canvas.height;
      if(size===w+'/'+h)return cam;
      size=w+'/'+h;
      const aspect=w/h,dir=new T.Vector3(...(aspect<1?stage.portraitEye:stage.eye)).normalize();
      const right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),dir).normalize();
      const up=new T.Vector3().crossVectors(dir,right);
      const vectors=stage.bounds.map(p=>new T.Vector3(...p));
      const ext=axis=>vectors.map(v=>v.dot(axis));
      const xs=ext(right),ys=ext(up);
      const lo=Math.min(...xs),hi=Math.max(...xs),bottom=Math.min(...ys),top=Math.max(...ys);
      const height=Math.max((hi-lo)/(.89*aspect),(top-bottom)/.72);
      const aim=right.clone().multiplyScalar((lo+hi)/2).addScaledVector(up,(top+bottom)/2-.045*height);
      cam.position.copy(aim).addScaledVector(dir,22);cam.lookAt(aim);
      cam.left=-aspect*height/2;cam.right=-cam.left;cam.top=height/2;cam.bottom=-cam.top;
      cam.updateProjectionMatrix();cam.updateMatrixWorld();return cam;
    }
    const draw=()=>renderer.render(scene,frame());
    const moving=cam.clone(),ease=T.MathUtils.smoothstep;
    const shedCamera=new T.PerspectiveCamera(50,1,.035,16);
    function story(t,wagon,condition){
      const master=frame(),aspect=master.right/master.top;
      if(id==='steps'&&condition==='accidental'&&t>=11.85&&t<16.17){
        // Physically inside the pavilion, on the same side of Theo's path
        // as the exterior shot. Cut back as he runs toward the threshold.
        const running=ease(t,15.48,16.17);
        shedCamera.aspect=aspect;shedCamera.fov=aspect<1?76:64;
        shedCamera.position.set(-1.27,2.16,-1.11+.08*running);
        shedCamera.lookAt(-1.13,1.99-.09*running,-2.53+.38*running);
        shedCamera.updateProjectionMatrix();renderer.render(scene,shedCamera);return;
      }
      let aim,height,weight,view;
      if(id==='shelf'){
        const reader=ease(t,3.04,4.50),approach=ease(t,4.90,7.52);
        weight=1-ease(t,13.2,15.85);
        // Follow Ravi's placement down to the seated reader, then widen to Tess.
        aim=new T.Vector3(1.15,1.20-.29*reader,-.03+.24*reader);
        aim.lerp(new T.Vector3(.45,.99,.11),approach);
        height=T.MathUtils.lerp(Math.max(3.14,2.62/aspect),Math.max(3.10,4.46/aspect),approach);
        view=new T.Vector3(2.8,2.2,11).lerp(condition==='careless'?new T.Vector3(-3.5,2.45,12):new T.Vector3(-1.05,1.75,12),approach);
      }else if(id==='wagon'){
        weight=ease(t,8.9,13.4)*(1-ease(t,20.3,23.95));
        const p=wagon.getWorldPosition(new T.Vector3());
        const follow=ease(t,15.78,17.0);
        aim=new T.Vector3(p.x-.60+.90*follow+.38*ease(t,17.9,18.8),p.y+.51,p.z);
        height=Math.max(3.1,4.55/aspect);
        view=new T.Vector3(-.85,2.25,13);
      }else if(['picnic','puddle','steps'].includes(id)){
        // Move in from the ensemble to the hand, foot or wet floor. Keep
        // the receiving child and the complete path of the object in view.
        weight=ease(t,11.8,16.10)*(1-ease(t,20.35,23.8));
        const follow=ease(t,17.58,19.65);
        if(id==='picnic'){
          weight=1;
          const widen=ease(t,9.18,12.65);
          aim=new T.Vector3(.69-.92*widen,1.10+.07*widen,-.27);
          height=T.MathUtils.lerp(Math.max(2.62,2.86/aspect),Math.max(2.95,3.80/aspect),widen);
          if(aspect>=1){
            const reader=ease(t,7.8,10.15);
            aim.y-=.41*reader;
            height+=.16*reader;
          }
          view=new T.Vector3(1.45+11.05*widen,1.88+3.12*widen,10);
        }else if(id==='puddle'){
          const spill=1-ease(t,5.18,8.25);
          weight=Math.max(spill,ease(t,10.03,12.35)*(1-ease(t,20.35,23.8)));
          aim=spill>0?new T.Vector3(.20,1.04,-.72):new T.Vector3(-2.42+1.39*ease(t,13.65,16.24)+1.94*ease(t,16.10,19.28),.90,.04);
          height=spill>0?Math.max(2.94,3.33/aspect):Math.max(2.62,3.10/aspect);
          view=spill>0?new T.Vector3(-4.0,4.20,10):new T.Vector3(3.30,2.95,11);
          if(spill>0){
            const grip=1-ease(t,1.70,3.58);
            aim.lerp(new T.Vector3(-.03,.98,-.14),grip);
            height=T.MathUtils.lerp(height,Math.max(2.24,1.92/aspect),grip);
            view.lerp(new T.Vector3(-3.4,2.1,10),grip);
          }
        }else{
          weight=ease(t,9.4,12.65)*(1-ease(t,20.85,23.8));
          aim=new T.Vector3(-1.15,1.30,-.12);
          height=Math.max(3.42,3.46/aspect);view=new T.Vector3(-4.9,3.10,10);
        }
      }else{
        // Settle before Eli reaches the tower and keep the lens still until the blocks land.
        const opening=1-ease(t,3.53,4.72);
        weight=Math.max(opening,ease(t,4.79,6.54)*(1-ease(t,12.07,15.35)));
        view=opening>0?new T.Vector3(-3.4,2.45,10):new T.Vector3(-2.85,2.88,10);
        aim=opening>0?new T.Vector3(-.17,1.39,-.23):new T.Vector3(.12,1.10,.05);
        height=opening>0?Math.max(2.76,2.55/aspect):Math.max(2.66,3.13/aspect);
      }
      if(condition==='accidental'){
        if(id==='blocks'){
          // Widen to the actual window for the single flash, before Eli recoils.
          const flash=ease(t,5.8,6.85)*(1-ease(t,9.64,10.75));
          aim.lerp(new T.Vector3(-1.17,1.65,-.53),flash);
          height+=flash*.92;
        }else if(id==='wagon'){
          const see=ease(t,10.3,12.1)*(1-ease(t,16.15,17.45));
          aim.x-=(1.72-1.03*ease(t,13.52,15.80))*see;
          aim.z+=.49*see;height+=1.36*see;
          view.lerp(new T.Vector3(-2.45,5.30,11),see);
        }else if(id==='shelf'){
          const see=ease(t,4.8,6.35)*(1-ease(t,9.0,9.66));
          aim.x-=1.0*see;height+=1.22*see;
        }else if(id==='steps'){
          const see=ease(t,15.64,15.94)*(1-ease(t,17.2,18.45));
          aim.lerp(new T.Vector3(-1.13,1.55,-.72),see);
          view.lerp(new T.Vector3(-1.55,2.15,10),see);
        }else if(id==='puddle'){
          // Establish the bottle over the palm, then open out to the dry
          // route past Max before settling into the approved doorway shot.
          const widen=ease(t,2.4,5.2), door=ease(t,8.45,12.4);
          weight=1;
          aim.set(-1.50+.90*widen,.93,-.03+.59*(1-widen));
          aim.lerp(new T.Vector3(-1.88,.93,.02),door);
          height=T.MathUtils.lerp(Math.max(2.40,2.7/aspect),Math.max(2.86,3.96/aspect),widen);
          height=T.MathUtils.lerp(height,Math.max(2.33,3.35/aspect),door);
          view.set(10.6,3.1,8.8).lerp(new T.Vector3(3.05,2.45,11.0),ease(t,3.0,6.5));
        }else if(id==='picnic'){
          const see=ease(t,12.2,13.52)*(1-ease(t,16.25,17.42));
          aim.x-=1.53*see;view.lerp(new T.Vector3(2.8,2.9,10),see);
        }
      }
      if(!weight)return draw();
      const direction=master.getWorldDirection(new T.Vector3());
      const center=master.position.clone().addScaledVector(direction,22).lerp(aim,weight);
      direction.negate().lerp(view.normalize(),weight).normalize();
      moving.position.copy(center).addScaledVector(direction,id==='blocks'?22-18.8*weight:22);moving.lookAt(center);
      moving.top=T.MathUtils.lerp(master.top,height/2,weight);moving.bottom=-moving.top;
      moving.right=moving.top*aspect;moving.left=-moving.right;
      moving.updateProjectionMatrix();renderer.render(scene,moving);
    }
    const plate=document.createElement('canvas'),ctx=plate.getContext('2d');
    const mask=document.createElement('canvas'),ink=document.createElement('canvas');
    const m=mask.getContext('2d',{willReadFrequently:true}),stroke=ink.getContext('2d');
    const black=new T.MeshBasicMaterial({color:0,side:T.DoubleSide,fog:false,toneMapped:false});
    const white=new T.MeshBasicMaterial({color:0xffffff,side:T.DoubleSide,fog:false,toneMapped:false});
    const back=new T.Color(0);
    function silhouette(actor,camera,w,h){
      // Keep the set in the depth pass. Rails, props and furniture can cover
      // a limb; only pixels belonging to the visible child get a contour.
      const visible=new Set(),original=[];
      actor.traverse(o=>visible.add(o));
      const bounds=new T.Box3().setFromObject(actor),points=[];
      for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
        const v=new T.Vector3(x,y,z).project(camera);points.push([(v.x+1)*w/2,(1-v.y)*h/2]);
      }
      const x=Math.max(0,Math.floor(Math.min(...points.map(v=>v[0])))-12),y=Math.max(0,Math.floor(Math.min(...points.map(v=>v[1])))-12);
      const width=Math.min(w-x,Math.ceil(Math.max(...points.map(v=>v[0])))-x+12),height=Math.min(h-y,Math.ceil(Math.max(...points.map(v=>v[1])))-y+12);
      if(width<=0||height<=0)return;
      const background=scene.background,shadows=renderer.shadowMap.enabled;
      scene.background=back;renderer.shadowMap.enabled=false;
      scene.traverseVisible(o=>{if(o.isMesh){original.push([o,o.material]);o.material=visible.has(o)?white:black;}});
      renderer.render(scene,camera);
      for(const [o,material] of original)o.material=material;
      scene.background=background;renderer.shadowMap.enabled=shadows;
      mask.width=ink.width=width;mask.height=ink.height=height;
      m.drawImage(renderer.domElement,x,y,width,height,0,0,width,height);
      const pixels=m.getImageData(0,0,width,height);
      for(let i=0;i<pixels.data.length;i+=4)pixels.data[i+3]=pixels.data[i];
      m.putImageData(pixels,0,0);m.globalCompositeOperation='source-in';
      const unit=Math.max(1,h/900);
      for(const [radius,color] of [[5.6,'#fff'],[3.4,'#7623d4']]){
        m.fillStyle=color;m.fillRect(0,0,width,height);
        for(let i=0;i<16;i++)stroke.drawImage(mask,unit*radius*Math.cos(i*Math.PI/8),unit*radius*Math.sin(i*Math.PI/8));
      }
      stroke.globalCompositeOperation='destination-out';stroke.drawImage(mask,0,0);
      ctx.drawImage(ink,x,y);
    }
    const faceLight=new T.PointLight(0xffedce,0,1.4);scene.add(faceLight);
    function greet(actor,name,t,condition){
      let camera=frame();
      const inset={Ava:[2.2,.40,1.6],Finn:[.7,.40,2.6],Ivy:[-1.75,.86,.14],Theo:[-1.32,.63,.20]}[name];
      if(inset){
        // Meet the second child where they wait, before they enter the main action.
        const aspect=camera.right/camera.top,at=actor.getWorldPosition(new T.Vector3());
        at.y+=.97;camera=camera.clone();camera.top=1.35;camera.bottom=-1.35;
        camera.right=aspect*1.35;camera.left=-camera.right;
        camera.position.copy(at).add(new T.Vector3(...inset));camera.lookAt(at);
        camera.updateProjectionMatrix();camera.updateMatrixWorld();
      }
      const saved=[];
      const keep=o=>{saved.push([o,o.quaternion.clone()]);return o;};
      const joint=key=>actor.getObjectByName(T.PropertyBinding.sanitizeNodeName(name+' '+key));
      const eye=camera.getWorldDirection(new T.Vector3()).negate();
      const turn=ease(t,0,.53)*(1-ease(t,2.85,3.46));
      const reading=['Zoe','Ben'].includes(name)||(['Maya','Eli','Tess'].includes(name)&&condition==='careless');
      const holding=reading||['Ravi','Leo','Ava','Omar','Lina','Milo'].includes(name);
      const face=keep(joint('head'));
      const front=new T.Vector3(0,0,1).applyQuaternion(actor.getWorldQuaternion(new T.Quaternion()));
      const angle=Math.atan2(eye.x*front.z-eye.z*front.x,eye.x*front.x+eye.z*front.z);
      if(!holding)keep(actor).rotateY(angle*turn*.78);
      face.rotateY(T.MathUtils.clamp(angle*(holding?1:.30),-.95,.95)*turn);
      if(reading)face.rotateX(-.43*turn);
      else if(holding)face.rotateX(.12*turn*Math.sin(t*4.4));
      else{
        const hand=name==='Theo'?-1:1;
        const arm=keep(joint('shoulder '+hand)),elbow=keep(joint('elbow '+hand));
        arm.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(-.13,0,hand*1.75)),turn);
        elbow.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(-.21,0,hand*(.99+.42*Math.sin(t*8.4)))),turn);
      }
      const brow=face.getWorldPosition(new T.Vector3());brow.y+=.23;
      faceLight.position.copy(brow).addScaledVector(eye,.54);faceLight.position.y+=.15;
      faceLight.intensity=.32*turn;renderer.render(scene,camera);faceLight.intensity=0;
      const canvas=renderer.domElement;plate.width=canvas.width;plate.height=canvas.height;
      const w=plate.width,h=plate.height;ctx.drawImage(canvas,0,0);silhouette(actor,camera,w,h);
      brow.y+=.28;brow.project(camera);
      const cx=(brow.x+1)*w/2,head={y:(1-brow.y)*h/2};
      const font=Math.round(Math.max(22,h*.030));ctx.font='bold '+font+'px system-ui';
      const label=ctx.measureText(name).width+font,lh=font*1.55;
      const x=T.MathUtils.clamp(cx,label/2+6,w-label/2-6),y=Math.max(lh*.7+4,head.y-lh*.7);
      ctx.beginPath();ctx.roundRect(x-label/2,y-lh/2,label,lh,lh/2);
      ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle='#103963';ctx.lineWidth=3;ctx.stroke();
      ctx.fillStyle='#000';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,x,y+1);
      for(const [o,q] of saved)o.quaternion.copy(q);
      return plate;
    }
    return {draw,story,greet,camera:frame};
  }
  return {create};
})();
