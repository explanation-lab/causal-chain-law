// A fixed camera for the whole causal chain. Use the cast's complete travel
// envelope, including fallen poses, to compose the shot once per viewport.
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
    const plate=document.createElement('canvas'),ctx=plate.getContext('2d');
    function greet(actor,name,t){
      const camera=frame(),saved=[];
      const keep=o=>{saved.push([o,o.quaternion.clone()]);return o;};
      const joint=key=>actor.getObjectByName(T.PropertyBinding.sanitizeNodeName(name+' '+key));
      const eye=new T.Vector3(0,0,1).applyQuaternion(camera.quaternion);
      keep(actor).rotation.set(0,Math.atan2(eye.x,eye.z),0);
      const arm=keep(joint('shoulder 1')),elbow=keep(joint('elbow 1'));
      keep(joint('head')).rotation.set(-.02,.045*Math.sin(t*2),.045);
      keep(joint('torso')).rotation.set(.015,0,-.025);
      const raise=.30+.70*T.MathUtils.smoothstep(t,0,.42)*(1-T.MathUtils.smoothstep(t,2.85,3.48));
      arm.rotation.set(-.10,0,raise*1.73);
      elbow.rotation.set(-.21,0,raise*(.98+.43*Math.sin(t*8.5)));
      draw();
      const canvas=renderer.domElement;
      plate.width=canvas.width;plate.height=canvas.height;
      const w=plate.width,h=plate.height;
      ctx.drawImage(canvas,0,0);
      function screen(height){
        const p=actor.getWorldPosition(new T.Vector3());p.y+=height;p.project(camera);
        return {x:(p.x+1)*w/2,y:(1-p.y)*h/2};
      }
      const foot=screen(0),head=screen(1.76);
      const ht=foot.y-head.y,cx=head.x,cy=head.y+ht*.42;
      // Keep the surroundings readable outside a soft pool of light.
      ctx.save();ctx.translate(cx,cy);ctx.scale(ht*.66,ht*.91);
      const glow=ctx.createRadialGradient(0,0,.56,0,0,1);
      glow.addColorStop(0,'rgba(12,37,46,0)');glow.addColorStop(.76,'rgba(12,37,46,.16)');glow.addColorStop(1,'rgba(12,37,46,.34)');
      ctx.fillStyle=glow;ctx.fillRect(-w/ht*3,-h/ht*3,w/ht*6,h/ht*6);ctx.restore();
      ctx.beginPath();ctx.ellipse(foot.x,foot.y-1,ht*.27,ht*.064,0,0,Math.PI*2);
      ctx.strokeStyle='#ffe798';ctx.lineWidth=Math.max(2.5,h*.0032);ctx.stroke();
      const font=Math.round(Math.max(22,h*.030));ctx.font='bold '+font+'px system-ui';
      const label=ctx.measureText(name).width+font,lh=font*1.55;
      const x=T.MathUtils.clamp(cx,label/2+6,w-label/2-6),y=Math.max(lh*.7+4,head.y-lh*.7);
      ctx.beginPath();ctx.roundRect(x-label/2,y-lh/2,label,lh,lh/2);
      ctx.fillStyle='#17474c';ctx.fill();ctx.strokeStyle='#fff2b4';ctx.lineWidth=3;ctx.stroke();
      ctx.fillStyle='white';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,x,y+1);
      for(const [o,q] of saved)o.quaternion.copy(q);
      return plate;
    }
    return {draw,greet,camera:frame};
  }
  return {create};
})();
