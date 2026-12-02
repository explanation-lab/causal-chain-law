// The B and C takes join the same animation on the alternate path, before contact.
window.sceneReady=(async()=>{
 const {T,canvas,scene,camera,renderer,id,ctx,props:p,mainZ:m,altZ:z,gateX:g,failX:h,V}=stage;
 const bindings={Leo:['orchard','Leo'],Sam:['orchard','Sam'],Nina:['shelf','Tess'],John:['puddle','Max'],Maya:['orchard','Maya'],Ben:['shelf','Ben'],Nora:['blocks','Nora'],June:['blocks','June'],Ava:['picnic','Ava'],Zoe:['picnic','Zoe'],Lina:['steps','Lina'],Milo:['steps','Milo']};
 const models=new Map(),loader=new SchoolGLTFLoader(),sanitize=T.PropertyBinding.sanitizeNodeName;
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);},part=(t,a,b)=>ease((t-a)/(b-a)),mix=(a,b,k)=>a+(b-a)*k,pi=Math.PI;
 async function character(name){
  const [file,rig]=bindings[name];if(!models.has(file))models.set(file,loader.loadAsync('../../../../intervening_causes/experiment1/pilot2/author/'+file+'.glb'));
  const model=await models.get(file),root=model.scene.getObjectByName(rig);scene.add(root);root.scale.setScalar(1);
  root.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;}if(/phone|book|scraped.knee|reacting.mouth/i.test(o.name))o.visible=false;});
  const joint=n=>root.getObjectByName(sanitize(rig+' '+n));
  const body=joint('torso'),head=joint('head'),legs=[-1,1].map(i=>[joint('hip '+i),joint('knee '+i),joint('ankle '+i)]),arms=[-1,1].map(i=>[joint('shoulder '+i),joint('elbow '+i)]);
  const eyes=[-1,1].map(i=>joint('eyelids '+i)).filter(Boolean);
  const neutralEye=eyes.map(o=>o.scale.clone());
  return {name,root,body,head,legs,arms,eyes,neutralEye};
 }
 const [a,b]=await Promise.all(ctx.cast.map(character));
 const palm=(who,side)=>who.arms[side][1].localToWorld(V(side?.012:-.012,-.205,.014));
 // Aim the two articulated arm segments at the handle in the shoulder's
 // parent space, retaining a bent elbow and blending out on release.
 function support(w,side,point,weight){
  if(weight<=0)return;
  const [shoulder,elbow]=w.arms[side],space=shoulder.parent;
  const goal=space.worldToLocal(point.clone()).sub(shoulder.position);
  const upper=elbow.position.clone(),lower=V(side?.012:-.012,-.205,.014),l1=upper.length(),l2=lower.length();
  const axis=goal.clone().normalize(),length=Math.max(.032,Math.min(goal.length(),l1+l2-.002));
  const along=(length*length+l1*l1-l2*l2)/(2*length),height=Math.sqrt(Math.max(0,l1*l1-along*along));
  const pole=V(side?.65:-.65,-.60,-.68);pole.addScaledVector(axis,-pole.dot(axis)).normalize();
  const bend=axis.clone().multiplyScalar(along).addScaledVector(pole,height);
  const upperQ=new T.Quaternion().setFromUnitVectors(upper.normalize(),bend.clone().normalize());
  const fore=axis.multiplyScalar(length).sub(bend).applyQuaternion(upperQ.clone().invert());
  const elbowQ=new T.Quaternion().setFromUnitVectors(lower.normalize(),fore.normalize());
  shoulder.quaternion.slerp(upperQ,weight);elbow.quaternion.slerp(elbowQ,weight);w.root.updateMatrixWorld(true);
 }
 function path(t,points){
  let distance=0;
  for(let i=1;i<points.length;i++){
   const [t0,x0,z0]=points[i-1],[t1,x1,z1]=points[i],dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz);
   if(t<=t1||i===points.length-1){const v=clamp((t-t0)/(t1-t0)),k=ease(v);return {x:mix(x0,x1,k),z:mix(z0,z1,k),distance:distance+k*len,walk:Math.min(1,6*v*(1-v)*len/(t1-t0)),yaw:len?Math.atan2(dx,dz):Math.PI/2};} distance+=len;
  }
 }
 function pose(w,location,t,opt={}){
  const {x,z,distance=0,walk=0}=location,phase=distance/.89,fall=opt.fall||0,slip=opt.slip||0,lean=opt.lean||0;
  const q=(opt.yaw??location.yaw??0),yaw=q+(opt.turn||0);
  const step=2*pi*phase,hipH=.653-.022*Math.cos(2*(step-.28));
  w.root.position.set(x,(opt.surface||0)+(opt.lift||0)+(hipH-.715)*walk-.024*(1-walk)-fall*.329,z);
  w.root.rotation.set(0,yaw,0);w.body.rotation.set(lean+fall*.34-slip*.16,0,slip*.15);
  w.head.rotation.set((opt.look??0)+.035*Math.sin(t*2)-fall*.12,opt.headTurn||0,.023*Math.sin(t*1.7));
  for(let j=0;j<2;j++){
   const sign=j?1:-1,u=(phase+j*.5)%1,v=clamp((u-.59)/.41),s=v*v*v*(10-15*v+6*v*v);
   const fore=.89*(.295-u+s),down=hipH-.073-.122*Math.sin(pi*v)**1.35;
   const knee=Math.acos(Math.max(-1,Math.min(.9999,(down*down+fore*fore-.29**2-.32**2)/(2*.29*.32))));
   const hip=-Math.atan2(fore,down)-Math.atan2(.32*Math.sin(knee),.29+.32*Math.cos(knee));
   const [thigh,shin,foot]=w.legs[j];let H=mix(hip*walk, j?.18:-1.59,fall),K=mix(knee*walk,j?1.48:1.63,fall);
   if(opt.sitting){H=mix(H,-1.47,opt.sitting);K=mix(K,1.53,opt.sitting);}
   H-=slip*(j?.42:.10);
   thigh.rotation.set(H,0,0);shin.rotation.set(K,0,0);foot.rotation.set(-H-K+fall*(j?.6:0),0,0);
   const [upper,lower]=w.arms[j];const greet=(opt.wave||0)*(j===(opt.waveSide??1)?1:0),reach=(opt.reach||0)*(opt.both||j?1:0);
   upper.rotation.set(sign*.41*Math.sin(step)*walk-.94*reach-.58*slip-fall*.40,0,sign*(.10+.45*slip+2.15*greet+.18*fall));
   lower.rotation.set(-.19-.34*reach-.48*greet,0,sign*greet*(.34+.25*Math.sin(8*t)));
   const eye=w.eyes[j];if(eye){const blink=Math.max(0,1-Math.abs(((t+1.3*j*.03)%3.6)-1.7)/.10);eye.scale.copy(w.neutralEye[j]);eye.scale.y*=1-.9*blink;}
  }
  w.root.updateMatrixWorld(true);
  if(!opt.sitting){
   const low=Math.min(...w.legs.map((leg,i)=>leg[2].localToWorld(V(0,-.080,.045)).y));
   w.root.position.y+=(opt.surface||0)+.014-low+(opt.lift||0);w.root.updateMatrixWorld(true);
  }
 }
 const startX=-3.5,stopX=g-.68,altStart=-1.90;
 function visitor(t,c){
  const C=c==='C',A=c==='A',contact=A?16.2:18.6,fall=part(t,contact+.10,contact+.74);
  const directStart=C?z:m, primary=id==='blocks'?g-.36:id==='bicycle'?g-.25:id==='lunch'?g+.12:id==='cart'?g-.46:g;
  const main=[[0,startX-.55,directStart],[3.5,startX,directStart],[9,startX,directStart],[12.15,stopX,m]];
  let pts;
  if(C){pts=[[0,-3.45,z],[3.5,-2.75,z],[10.3,-2.24,z],[13.4,altStart,z],[15.9,-.72,z]];}
  else if(A){pts=[...main,[14.3,stopX+.16,m],[16.22,primary,m],[17.1,primary+(id==='blocks'||id==='cart'?-.18:.29),m+(id==='lunch'?-.21:id==='cart'?.37:.11)],[24,primary+(id==='blocks'||id==='cart'?-.18:.29),m+(id==='lunch'?-.21:id==='cart'?.37:.11)]];}
  else{pts=[...main,[12.68,stopX,m],[14.78,altStart,z],[15.9,-.72,z]];}
  if(!A){const zz=id==='lunch'?z+.17:z;
   if(id==='lunch'){pts.push([17.05,.61,z+1.09],[17.64,h,z+.89]);}
   pts.push([18.6,h,zz],[19.4,h+(id==='lunch'?.035:.28),zz+.03],[24,h+(id==='lunch'?.035:.28),zz+.03]);}
  const loc=path(t,pts);
  if(!A&&t>=15.9){const matched=path(t,pts.slice(pts.findIndex(k=>k[0]===15.9)));loc.distance=2.14+matched.distance;}

  // Face the direction of the next leg before stepping onto it. Keep walking
  // east on the independent path, even while the first child is leaving.
  let yaw=pi/2;
  if(c==='B')yaw=pi/2*(1-part(t,12.0,12.76)+part(t,14.42,14.99));
  const sit=!A&&id==='lunch'?part(t,17.65,18.43):0;
  if(sit)yaw=mix(yaw,1.28,sit);else yaw-=.44*part(t,contact+.33,contact+1.15);
  const startled=part(t,contact,contact+.23)*(1-.52*part(t,contact+.32,contact+.95));
  pose(b,loc,t,{yaw,slip:startled,fall:sit?0:fall,sitting:sit,lift:sit*(-.17-.075*part(t,18.5,18.8)),surface:id==='bicycle'&&!A?(.27-.12*part(t,18.56,18.83)):0,look:.08+(c==='B'?.34*part(t,10.6,12)*(1-part(t,12.7,13.5)):0)+fall*.29,reach:id==='lunch'?1:0,both:id==='lunch'});
  return {contact,loc};
 }
 function owner(t){
  const mobile=id==='bicycle'||id==='cart',atX=mobile?g+.36:g+.04;
  let x=mix(atX+(mobile?1.15:0),atX,part(t,2.85,5.2)),ownerZ=m-.48;
  if(id==='cart'){x=mix(.63,.13,part(t,3.27,5.25))+.88;ownerZ=m+.25;}
  if(id==='bicycle'){x=g+1.12*(1-part(t,2.85,5.2))+.09;ownerZ=m-.82;}

  const walk=path(t,[[0,x,ownerZ],[6.8,x,ownerZ],[8.0,x+.40,ownerZ+.02],[10.8,2.13,m-.40],[24,2.13,m-.40]]);
  const act=part(t,2.9,4.0)*(1-part(t,6.05,7.03));
  const bend=part(t,3.65,5.30)*(1-part(t,5.95,6.72));
  pose(a,walk,t,{yaw:mix(-.48,1.47,part(t,6.63,7.66))-.98*part(t,10,11.2),lean:bend*(id==='rope'?.72:.26),look:.40*act,reach:act,both:mobile,
    lift:id==='rope'?Math.abs(Math.sin(pi*t*1.30))*.095*(1-part(t,2.7,3.65)):0});
 }
 const baseTop=p.top?.position.clone();
 function objects(t,c){
  const hand=palm(a,1),u=part(t,4.25,6.00),A=c==='A';
  if(id==='marbles'){
   p.pour.position.copy(hand);p.pour.rotation.z=-1.49*part(t,3.65,4.48)*(1-part(t,5.8,6.65));
   p.balls.forEach((o,i)=>{const n=(i%6)/5,v=clamp((t-4.14-i*.046)/1.29),dest=V(g+(Math.floor(i/6)-1)*.26+.055*Math.sin(i*2.2),.081,m-1.05+2.10*n);
    if(i===8){dest.set(g,.081,m);if(A)dest.x+=.59*part(t,16.12,16.65);}
    o.visible=v>0;const origin=V(g+.19,.86,m-.19);o.position.copy(origin).lerp(dest,ease(v));o.position.y=Math.max(.08,origin.y-3.8*v*v)+.09*Math.sin(v*pi*2)**2*(1-v);
   });p.drip.position.y=1.01-.95*((t*1.48)%1);
  }else if(id==='rope'){
   p.jumping.visible=t<4.7;p.jumping.position.copy(a.root.position);p.jumping.rotation.y=a.root.rotation.y;p.jumping.rotation.x=.36*Math.sin(t*7.8)*(1-part(t,2.8,4));
   p.rope.visible=t>=4.7;const k=part(t,4.7,5.65);p.rope.position.set(g,mix(.35,0,k),m);p.rope.scale.set(.67+.33*k,1,.42+.58*k);const snag=A?part(t,16.0,16.3)*(1-part(t,16.46,17.12)):0;
   p.rope.rotation.y=.14*snag;p.rope.rotation.z=.13*snag;p.rope.position.y+=.11*snag;
  }else if(id==='bicycle'){p.bike.position.set(g+1.12*(1-part(t,2.85,5.2)),.012,m);p.bike.rotation.set(.13*part(t,5.0,6.1),mix(2.7,pi/2,part(t,3.6,5.8)),0);
   const drop=!A?part(t,18.53,18.82):0;p.board.forEach((o,i)=>{o.rotation.z=(i?1:-1)*.99*drop;});
   p.bike.updateMatrixWorld(true);
   for(let j=0;j<2;j++)support(a,j,p.bike.localToWorld(V(.42,1.03,j?.19:-.19)),1-part(t,5.94,6.60));
  }else if(id==='blocks'){
   const k=part(t,3.57,5.79);p.top.position.copy(hand).lerp(baseTop,k);p.top.rotation.z=-.12*k+.08*Math.sin((t-5.9)*13)*part(t,5.85,6.1)*(1-part(t,6.55,7.2));
   if(A){const v=part(t,15.34,16.23),f=part(t,16.23,17.0);p.top.position.x-=.48*v+.37*f;p.top.position.y-=.20*v+.91*f;p.top.position.z+=.14*v+.24*f;p.top.rotation.z+=1.31*v+1.57*f;}
  }else if(id==='lunch'){
   p.cup.position.copy(hand);p.cup.rotation.z=-1.5*part(t,3.65,4.6)*(1-part(t,5.7,6.7));p.wet.scale.setScalar(Math.max(.001,part(t,4.37,6.35)));
   p.tray.position.copy(palm(b,0)).lerp(palm(b,1),.5);p.tray.rotation.y=b.root.rotation.y;
   if(c==='B')p.tray.position.y-=.18*part(t,10.8,11.55)*(1-part(t,11.85,12.5));
   p.lunchbox.visible=c==='C';p.second.bench.rotation.z=!A?-.20*part(t,18.48,18.78):0;p.second.bench.position.y=.40-(!A?.09*part(t,18.48,18.78):0);
  }else{
   const parked=part(t,3.27,5.25),roll=part(t,A?12.65:8.23,A?16.2:10.7);
   p.cart.position.set(mix(.63,.13,parked)-roll*(A?1.26:1.33),.258-.165*roll,m);p.cart.rotation.y=mix(.06,A?.19:1.34,roll);
   p.cart.updateMatrixWorld(true);
   support(a,1,p.cart.localToWorld(V(.9,.95,.13)),1-part(t,5.8,6.72));
   p.apples[0].position.x=h+(!A?.45*part(t,18.54,19.10):0);
  }
 }
 const plate=document.createElement('canvas');let gfx;
    const mask=document.createElement('canvas'),ink=document.createElement('canvas');
    const maskContext=mask.getContext('2d',{willReadFrequently:true}),stroke=ink.getContext('2d');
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
      maskContext.drawImage(renderer.domElement,x,y,width,height,0,0,width,height);
      const pixels=maskContext.getImageData(0,0,width,height);
      for(let i=0;i<pixels.data.length;i+=4)pixels.data[i+3]=pixels.data[i];
      maskContext.putImageData(pixels,0,0);maskContext.globalCompositeOperation='source-in';
      const unit=Math.max(1,h/900);
      for(const [radius,color] of [[5.6,'#fff'],[3.4,'#7623d4']]){
        maskContext.fillStyle=color;maskContext.fillRect(0,0,width,height);
        for(let i=0;i<16;i++)stroke.drawImage(mask,unit*radius*Math.cos(i*Math.PI/8),unit*radius*Math.sin(i*Math.PI/8));
      }
      stroke.globalCompositeOperation='destination-out';stroke.drawImage(mask,0,0);
      gfx.drawImage(ink,x,y);
    }
 function render(mode,t,c){
  const W=canvas.width,H=canvas.height;plate.width=W;plate.height=H;gfx=plate.getContext('2d');owner(t);visitor(t,c);objects(t,c);
  let aim=V(-.69,.77,-.08),width=7.67,dir=V(-.30,.49,1).normalize();
  if(mode==='story'){
   const close=part(t,2.70,3.52)*(1-part(t,7.58,8.70)),fork=part(t,9.55,11.13),end=part(t,c==='A'?13.5:14.30,c==='A'?15.42:17.78);
   aim.x=mix(aim.x,id==='cart'?.28:g+.03,close);aim.z=mix(aim.z,m,close);width-=2.85*close;
   aim.x=mix(aim.x,-1.51,fork);aim.z=mix(aim.z,-.17,fork);width=mix(width,6.35,fork);
   aim.x=mix(aim.x,c==='A'?g:h,end);aim.z=mix(aim.z,c==='A'?m:z,end);aim.y=mix(.81,.66,end);width=mix(width,4.22,end);if(id==='cart'&&close){dir.lerp(V(-.77,.72,1).normalize(),close).normalize();}
  }else if(mode==='memory'){
   const min=Math.min(a.root.position.x,b.root.position.x),max=Math.max(a.root.position.x,b.root.position.x);
   aim.set((min+max)/2,.70,(a.root.position.z+b.root.position.z)/2);width=Math.max(4.9,max-min+2.5);
  }else if(mode.startsWith('hello')){
   const own=mode==='hello0',who=own?a:b;
   owner(0);
   const loc=own?{x:a.root.position.x,z:a.root.position.z}:{x:-3.12,z:m+.16};
   const handsBusy=own&&['bicycle','cart','rope'].includes(id)||!own&&id==='lunch';
   const wave=part(t,.14,.76)*(1-part(t,2.14,2.88));
   if(own)pose(b,{x:-4.50,z:m-.08},t,{yaw:.29});
   pose(who,loc,t,{yaw:-.22,wave:handsBusy?0:wave,waveSide:own?0:1,
    reach:!own&&id==='lunch'?.88:0,both:!own&&id==='lunch',
    look:handsBusy?.14*Math.sin(t*3.1)*wave:0});
   objects(0,'B');aim.set(loc.x,.89,loc.z);width=4.0;
  }else{width=8.1;}
  const ar=W/H,wide=ar>1,dist=width/(2*Math.tan(pi/12)*ar);
  // The lower region is reserved for the participant's caption. On tall
  // tablets retain the feet and crossroads above that caption.
  const frameH=width/ar;aim.y-=wide?.21:.47;
  camera.fov=30;camera.aspect=ar;camera.position.copy(aim).addScaledVector(dir,dist);camera.lookAt(aim);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  let displayCamera=camera;
  if(mode==='memory'){
   const direction=(c==='A'?V(-.72,1.12,.69):V(1.04,.77,1)).normalize(),right=V(0,1,0).cross(direction).normalize(),up=direction.clone().cross(right);
   const points=[];for(const w of [a,b]){
    const foot=w.root.getWorldPosition(V(0,0,0));foot.y=.012;points.push(foot);
    const head=w.head.localToWorld(V(0,.41,0));points.push(head.clone().addScaledVector(up,.36));
   }
   const bounds=v=>{const d=points.map(p=>p.dot(v));return [Math.min(...d),Math.max(...d)];};
   const [x0,x1]=bounds(right),[y0,y1]=bounds(up),height=Math.max(y1-y0+.44,(x1-x0+1.28)/ar);
   const center=right.clone().multiplyScalar((x0+x1)/2).addScaledVector(up,(y0+y1)/2);
   const photo=new T.OrthographicCamera(-height*ar/2,height*ar/2,height/2,-height/2,.05,100);
   photo.position.copy(center).addScaledVector(direction,18);photo.lookAt(center);photo.updateMatrixWorld();displayCamera=photo;
  }
  renderer.render(scene,displayCamera);gfx.drawImage(canvas,0,0);
  function badge(who){
   const pos=who.head.localToWorld(V(0,mode==='memory'?.43:.58,0)).project(displayCamera),x=(pos.x+1)*W/2,y=(1-pos.y)*H/2,font=Math.round(Math.min(H*.056,W*.064));gfx.font='bold '+font+'px sans-serif';const w=gfx.measureText(who.name).width+font*.75;
   const cx=Math.max(w/2+5,Math.min(W-w/2-5,x)),cy=Math.max(font*.8,Math.min(H-font,y-(mode==='memory'?font*.78:font*.21)));gfx.fillStyle='white';gfx.strokeStyle='#36414b';gfx.lineWidth=2.3;gfx.beginPath();gfx.roundRect(cx-w/2,cy-font*.59,w,font*1.17,font*.21);gfx.fill();gfx.stroke();gfx.fillStyle='#16191b';gfx.textAlign='center';gfx.textBaseline='middle';gfx.fillText(who.name,cx,cy);
  }
  if(mode==='memory'){badge(a);badge(b);}if(mode.startsWith('hello')){const child=mode==='hello0'?a:b;silhouette(child.root,camera,W,H);badge(child);}
  return plate;
 }
 window.drawStudy=render;
})();
