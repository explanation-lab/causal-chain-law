// Establish the whole cast, then move continuously with the story beat.
const Ensemble = (() => {
  const T=THREE;
  const stages={
    wagon:{eye:[1.0,3.35,16],portraitEye:[-4.8,5.0,15],bounds:[
      [-7.18,3.63,2.50],[-6.46,5.47,2.44],[-5.84,3.50,-1.72],[-5.26,5.65,-1.70],
      [-3.4,5.14,0],[4.67,.08,.40],[4.18,2.05,0]]},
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
    function story(t,wagon){
      const master=frame(),aspect=master.right/master.top;
      let aim,height,weight,view;
      if(id==='shelf'){
        weight=ease(t,4.9,7.55)*(1-ease(t,12,15.85));
        aim=new T.Vector3(-.25,1.07,-.10);
        height=Math.max(3.10,4.86/aspect);
        view=new T.Vector3(-1.05,1.75,12);
      }else if(id==='wagon'){
        weight=ease(t,8.9,13.4)*(1-ease(t,20.3,23.95));
        const p=wagon.getWorldPosition(new T.Vector3());
        const follow=ease(t,15.78,17.0);
        aim=new T.Vector3(p.x-.60+.90*follow+.38*ease(t,17.9,18.8),p.y+.51,p.z);
        height=Math.max(3.1,4.55/aspect);
        view=new T.Vector3(-.85,2.25,13);
      }else{return draw();}
      if(!weight)return draw();
      const direction=master.getWorldDirection(new T.Vector3());
      const center=master.position.clone().addScaledVector(direction,22).lerp(aim,weight);
      direction.negate().lerp(view.normalize(),weight).normalize();
      moving.position.copy(center).addScaledVector(direction,22);moving.lookAt(center);
      moving.top=T.MathUtils.lerp(master.top,height/2,weight);moving.bottom=-moving.top;
      moving.right=moving.top*aspect;moving.left=-moving.right;
      moving.updateProjectionMatrix();renderer.render(scene,moving);
    }
    const plate=document.createElement('canvas'),ctx=plate.getContext('2d');
    const faceLight=new T.PointLight(0xffedce,0,1.4);scene.add(faceLight);
    function greet(actor,name,t,condition){
      const camera=frame(),saved=[];
      const keep=o=>{saved.push([o,o.quaternion.clone()]);return o;};
      const joint=key=>actor.getObjectByName(T.PropertyBinding.sanitizeNodeName(name+' '+key));
      const eye=camera.getWorldDirection(new T.Vector3()).negate();
      const turn=ease(t,0,.53)*(1-ease(t,2.85,3.46));
      const reading=(name==='Maya'||name==='Eli')&&condition==='careless';
      const holding=reading||name==='Ravi'||name==='Leo';
      const face=keep(joint('head'));
      const front=new T.Vector3(0,0,1).applyQuaternion(actor.getWorldQuaternion(new T.Quaternion()));
      const angle=Math.atan2(eye.x*front.z-eye.z*front.x,eye.x*front.x+eye.z*front.z);
      if(!holding)keep(actor).rotateY(angle*turn*.78);
      face.rotateY(T.MathUtils.clamp(angle*(holding?1:.30),-.95,.95)*turn);
      if(reading)face.rotateX(-.43*turn);
      else if(holding)face.rotateX(.12*turn*Math.sin(t*4.4));
      else{
        const arm=keep(joint('shoulder 1')),elbow=keep(joint('elbow 1'));
        arm.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(-.13,0,1.75)),turn);
        elbow.quaternion.slerp(new T.Quaternion().setFromEuler(new T.Euler(-.21,0,.99+.42*Math.sin(t*8.4))),turn);
      }
      const brow=face.getWorldPosition(new T.Vector3());brow.y+=.23;
      faceLight.position.copy(brow).addScaledVector(eye,.54);faceLight.position.y+=.15;
      faceLight.intensity=.32*turn;draw();faceLight.intensity=0;
      const canvas=renderer.domElement;plate.width=canvas.width;plate.height=canvas.height;
      const w=plate.width,h=plate.height;ctx.drawImage(canvas,0,0);
      brow.y+=.28;brow.project(camera);
      const cx=(brow.x+1)*w/2,head={y:(1-brow.y)*h/2};
      // Frame the visible rig in screen space. Use two ink colors so the
      // cue remains visible against both bright grass and dark clothing.
      const feet=actor.getWorldPosition(new T.Vector3());
      const foot=feet.clone().project(camera);
      const centerX=(foot.x+1)*w/2,bottom=(1-foot.y)*h/2;
      const height=bottom-head.y,width=height*.49;
      ctx.beginPath();ctx.roundRect(centerX-width/2-4,head.y-3,width+8,height+8,width*.23);
      ctx.strokeStyle='#fff';ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle='#103963';ctx.lineWidth=3;ctx.stroke();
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
