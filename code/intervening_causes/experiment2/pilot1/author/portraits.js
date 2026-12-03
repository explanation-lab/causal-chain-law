// Photograph the visible silhouette and name over the scene using Pilot 2’s mask pass.
function portraitPlate(renderer,scene){
 const T=THREE;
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

 return function(camera,people,outlined,referenceWidth=renderer.domElement.width){
  const image=renderer.domElement,w=image.width,h=image.height;plate.width=w;plate.height=h;
  ctx.drawImage(image,0,0);if(outlined)silhouette(outlined.root,camera,w,h);
  const font=Math.round(referenceWidth*(outlined?.038:.045));ctx.font='bold '+font+'px system-ui';
  const labels=people.map(person=>{
   const at=person.head.localToWorld(new T.Vector3(0,.45,0)).project(camera);
   const width=ctx.measureText(person.name).width+font*.74;
   return {name:person.name,width,x:T.MathUtils.clamp((1+at.x)*w/2,width/2+3,w-width/2-3),y:(1-at.y)*h/2-font*.52};
  }).sort((a,b)=>a.x-b.x);
  for(let i=1;i<labels.length;i++){const prev=labels[i-1],curr=labels[i];if(curr.x-prev.x<(prev.width+curr.width)*.5+3&&Math.abs(curr.y-prev.y)<font*1.42)curr.y=prev.y-font*1.46;}
  for(const {name,width,x,y} of labels){
   ctx.fillStyle='white';ctx.strokeStyle='#263845';ctx.lineWidth=2;ctx.beginPath();ctx.roundRect(x-width/2,y-font*.61,width,font*1.22,font*.22);ctx.fill();ctx.stroke();ctx.fillStyle='#141414';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(name,x,y+1);
  }return plate;
 };
}
