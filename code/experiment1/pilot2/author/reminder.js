// Compose the memory picture directly from the three actors in the aftermath pose.
function memoryPicture(scene,renderer,ensemble,node,context){
  const T=THREE,names=OrchardStory.contexts[context].cast,width=renderer.domElement.width,height=renderer.domElement.height;
  const heads=names.map(n=>node(n+' head').localToWorld(new T.Vector3(0,.30,0)));
  const camera=ensemble.camera().clone(),direction=camera.getWorldDirection(new T.Vector3()).negate();
  // Keep the three head labels clear at recess-square thumbnail size.
  if(context==='puddle')direction.set(-.30,.30,1).normalize();
  if(context==='steps')direction.set(-.55,.30,1).normalize();
  if(context==='picnic')direction.set(1.1,.50,1).normalize();
  const right=new T.Vector3().crossVectors(new T.Vector3(0,1,0),direction).normalize();
  const up=new T.Vector3().crossVectors(direction,right);
  const points=[];
  for(let i=0;i<3;i++){
    const h=heads[i];points.push(h.clone().addScaledVector(up,.35));
    const root=node(names[i]).getWorldPosition(new T.Vector3());
    points.push(root.clone().addScaledVector(up,-.23));
  }
  const bounds=axis=>{const v=points.map(p=>p.dot(axis));return [Math.min(...v),Math.max(...v)];};
  const [lo,hi]=bounds(right),[bot,top]=bounds(up),a=width/height;
  const span=Math.max((hi-lo+1.15)/a,top-bot+.66);
  const center=right.clone().multiplyScalar((lo+hi)/2).addScaledVector(up,(bot+top)/2+.10);
  camera.position.copy(center).addScaledVector(direction,18);camera.lookAt(center);
  camera.left=-span*a/2;camera.right=-camera.left;camera.top=span/2;camera.bottom=-camera.top;
  camera.updateProjectionMatrix();camera.updateMatrixWorld();renderer.render(scene,camera);
  const plate=document.createElement('canvas');plate.width=width;plate.height=height;
  const ctx=plate.getContext('2d');ctx.drawImage(renderer.domElement,0,0);
  const font=Math.round(height*.092);ctx.font='bold '+font+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
  const boxes=heads.map((h,i)=>{const pt=h.clone().project(camera),x=(pt.x+1)*width/2,y=(1-pt.y)*height/2;
    const w=ctx.measureText(names[i]).width+font*.67;
    return {n:names[i],x,y,w,cx:Math.min(width-w/2-4,Math.max(w/2+4,x)),cy:Math.max(font*.72+3,y-font*.97)};
  }).sort((a,b)=>a.cx-b.cx);
  for(let i=1;i<boxes.length;i++){
    const a=boxes[i-1],b=boxes[i],required=(a.w+b.w)/2+6;
    if(Math.abs(a.cy-b.cy)<font*1.42&&b.cx-a.cx<required){
      const move=required-b.cx+a.cx;a.cx=Math.max(a.w/2+3,a.cx-move*.5);b.cx=Math.min(width-b.w/2-3,a.cx+required);
    }
  }
  for(const {n,x,y,w,cx,cy} of boxes){
    ctx.strokeStyle='#263845';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(x,y-font*.17);ctx.stroke();
    ctx.fillStyle='white';ctx.beginPath();ctx.roundRect(cx-w/2,cy-font*.62,w,font*1.24,font*.23);ctx.fill();ctx.stroke();
    ctx.fillStyle='#131a1c';ctx.fillText(n,cx,cy+1);
  }
  return plate;
}
