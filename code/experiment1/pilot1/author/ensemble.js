// Establish the whole cast, then move continuously with the story beat.
const Ensemble = (() => {
  const T=THREE;
  const stages={
    wagon:{eye:[1.0,3.35,16],portraitEye:[-4.8,5.0,15],bounds:[
      [-7.18,3.63,2.50],[-6.46,5.47,2.44],[-5.84,3.50,-1.72],[-5.26,5.65,-1.70],
      [-3.4,5.14,0],[4.67,.08,.40],[4.18,2.05,0]]},
    picnic:{eye:[1.2,4.0,12],portraitEye:[2.2,4.2,11],bounds:[[-2.41,.02,.63],[-2.39,1.77,.63],[-1.80,1.88,-1.45],[1.73,.04,.24],[1.67,1.67,.4],[-1.45,3.12,-2.95]]},
    puddle:{eye:[.60,3.5,11],portraitEye:[1.5,3.8,12],bounds:[[-2.55,0,-.86],[-2.49,1.84,-.85],[2.58,1.80,-1.38],[2.20,.0,.20],[1.99,1.64,.04]]},
    steps:{eye:[2.05,3.11,11],portraitEye:[2.46,3.90,12],bounds:[[-3.22,.64,.15],[-2.25,2.64,-1.34],[-1.96,2.43,-.80],[2.42,.03,.39],[2.35,1.22,.11]]},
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
    function story(t,wagon,condition){
      const master=frame(),aspect=master.right/master.top;
      let aim,height,weight,view;
      if(id==='shelf'){
        weight=ease(t,4.9,7.55)*(1-ease(t,12,15.85));
        aim=new T.Vector3(-.25,1.07,-.10);
        height=Math.max(3.10,4.86/aspect);
        view=condition==='careless'?new T.Vector3(-5.1,3.1,12):new T.Vector3(-1.05,1.75,12);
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
          const setting=(1-ease(t,7.32,10.15));
          weight=Math.max(weight,setting);
          aim=new T.Vector3(.20+.22*follow-.30*(1-ease(t,.05,2.42)),1.18,.12);
          height=Math.max(2.98,3.85/aspect);view=new T.Vector3(8.0,4.0,5.0);
        }else if(id==='puddle'){
          weight=ease(t,10.03,12.35)*(1-ease(t,20.35,23.8));
          aim=new T.Vector3(-2.42+1.39*ease(t,13.65,16.24)+1.94*ease(t,16.10,19.28),.90,.04);
          height=Math.max(2.62,3.10/aspect);view=new T.Vector3(3.30,2.95,11);
        }else{
          aim=new T.Vector3(-.57+1.48*follow,1.14,-.25);
          height=Math.max(3.06,3.75/aspect);view=new T.Vector3(2.65,3.59,12);
        }
      }else if(condition==='careless'&&id==='blocks'){
        weight=ease(t,4.5,7.62)*(1-ease(t,11.46,14.65));
        aim=new T.Vector3(-.64+.90*ease(t,9.62,10.73),1.10,-.41);
        height=Math.max(2.76,3.42/aspect);// Look along the edge of the supply stool to expose the bag and
        // the first moving block. Follow the fall across to June.
        view=new T.Vector3(-11.7,4.4,.55).lerp(new T.Vector3(-2.0,3.25,10.8),ease(t,9.72,10.61));
      }else{
        // Follow Eli while keeping the window, his feet and the tower
        // within the same shot in every condition.
        weight=ease(t,4.5,6.66)*(1-ease(t,11.15,13.65));
        view=master.getWorldDirection(new T.Vector3()).negate();
        aim=master.position.clone().addScaledVector(view,-22);aim.y+=aspect<1?.24:.56;
        height=2*master.top*1.05;
      }
      if(!weight)return draw();
      const direction=master.getWorldDirection(new T.Vector3());
      const center=master.position.clone().addScaledVector(direction,22).lerp(aim,weight);
      direction.negate().lerp(view.normalize(),weight).normalize();
      moving.position.copy(center).addScaledVector(direction,id==='blocks'&&condition==='careless'?22-17*weight:22);moving.lookAt(center);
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
      const reading=['Maya','Eli','Tess'].includes(name)&&condition==='careless';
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
