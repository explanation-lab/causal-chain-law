// Same articulated Blender children and planted-foot solver as the Maplewood studies.
const VisitRig=(()=>{
 const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),sanitize=T.PropertyBinding.sanitizeNodeName;
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x);},mix=(a,b,k)=>a+(b-a)*k,pi=Math.PI;
 function character(rig,root){
  const joint=n=>root.getObjectByName(sanitize(rig+' '+n));
  const body=joint('torso'),head=joint('head'),legs=[-1,1].map(i=>[joint('hip '+i),joint('knee '+i),joint('ankle '+i)]),arms=[-1,1].map(i=>[joint('shoulder '+i),joint('elbow '+i)]);
  const eyes=[-1,1].map(i=>joint('eyelids '+i)).filter(Boolean);
  const neutralEye=eyes.map(o=>o.scale.clone());
  // Measure each actual shoe once in ankle space, including the toe and heel.
  const soles=legs.map(([, ,ankle])=>{
   ankle.updateWorldMatrix(true,true);
   const inv=ankle.matrixWorld.clone().invert(),bounds=new T.Box3();
   ankle.traverseVisible(o=>{
    if(!o.isMesh)return;
    const mat=inv.clone().multiply(o.matrixWorld),positions=o.geometry.attributes.position;
    for(let i=0;i<positions.count;i++)bounds.expandByPoint(V().fromBufferAttribute(positions,i).applyMatrix4(mat));
   });
   return {offset:.003-bounds.min.y,heel:bounds.min.z,toe:bounds.max.z,halfWidth:(bounds.max.x-bounds.min.x)/2};
  });
  return {name:rig,root,body,head,legs,arms,eyes,neutralEye,soles};
 }
 const palm=(who,side)=>who.arms[side][1].localToWorld(V(side?.012:-.012,-.205,.014));
 // Aim the two articulated arm segments at the handle in the shoulder's
 // parent space, retaining a bent elbow and blending out on release.
 function support(w,side,point,weight,closeElbow=false){
  if(weight<=0)return;
  const [shoulder,elbow]=w.arms[side],space=shoulder.parent;
  const goal=space.worldToLocal(point.clone()).sub(shoulder.position);
  const upper=elbow.position.clone(),lower=V(side?.012:-.012,-.205,.014),l1=upper.length(),l2=lower.length();
  const axis=goal.clone().normalize(),length=Math.max(.032,Math.min(goal.length(),l1+l2-.002));
  const along=(length*length+l1*l1-l2*l2)/(2*length),height=Math.sqrt(Math.max(0,l1*l1-along*along));
  const pole=closeElbow?V(side?.08:-.08,-.95,-.24):V(side?.65:-.65,-.60,-.68);pole.addScaledVector(axis,-pole.dot(axis)).normalize();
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
   if(t<=t1||i===points.length-1){
    const dt=t1-t0,v=clamp((t-t0)/dt);
    // Carry speed through successive waypoints on the same walk.
    const tangent=(p,sign)=>{
     if(!p||len<.001)return 0;
     const x=sign*((sign>0?x1:x0)-p[1]),z=sign*((sign>0?z1:z0)-p[2]);
     const other=Math.hypot(x,z);if(other<.001)return 0;
     const align=Math.max(0,-(x*dx+z*dz)/(other*len));
     return align*Math.min(1,other/Math.abs((sign>0?t1:t0)-p[0])*dt/len);
    };
    const v0=tangent(points[i-2],-1),v1=tangent(points[i+1],1);
    const k=ease(v)+v*(1-v)*((1-v)*v0-v*v1);
    return {x:mix(x0,x1,k),z:mix(z0,z1,k),distance:distance+k*len,walk:Math.min(1,6*v*(1-v)*len/(t1-t0)),yaw:len?Math.atan2(dx,dz):Math.PI/2};} distance+=len;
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
   if(opt.crouch){H=mix(H,-.85,opt.crouch);K=mix(K,1.61,opt.crouch);}
   if(opt.sitting){
    const pelvis=.715+(opt.lift||0),down=Math.max(.06,pelvis-.083);
    const forward=Math.min(.58,Math.sqrt(Math.max(0,.592**2-down**2)))*(.90+.08*j);
    const bend=Math.acos(Math.min(1,Math.max(-1,(down*down+forward*forward-.29**2-.32**2)/(2*.29*.32))));
    const thighAngle=-Math.atan2(forward,down)-Math.atan2(.32*Math.sin(bend),.29+.32*Math.cos(bend));
    H=mix(H,thighAngle,opt.sitting);K=mix(K,bend,opt.sitting);
   }
   H-=slip*(j?.42:.10);
   thigh.rotation.set(H,0,0);shin.rotation.set(K,0,0);foot.rotation.set(-H-K+fall*(j?.6:0),0,0);
   const [upper,lower]=w.arms[j];const greet=(opt.wave||0)*(j===(opt.waveSide??1)?1:0),reach=(opt.reach||0)*(opt.both||j?1:0);
   upper.rotation.set(sign*.41*Math.sin(step)*walk-.94*reach-.58*slip-fall*.40,0,sign*(.10+.45*slip+2.15*greet+.18*fall));
   lower.rotation.set(-.19-.34*reach-.48*greet,0,sign*greet*(.34+.25*Math.sin(8*t)));
   const eye=w.eyes[j];if(eye){const blink=Math.max(0,1-Math.abs(((t+1.3*j*.03)%3.6)-1.7)/.10);eye.scale.copy(w.neutralEye[j]);eye.scale.y*=1-.9*blink;}
  }
  w.root.updateMatrixWorld(true);
  if(!opt.sitting){
   const low=Math.min(...w.legs.flatMap((leg,j)=>{
    const sole=w.soles[j],samples=fall?[sole.heel,sole.toe]:[.045];
    return samples.map(zz=>leg[2].localToWorld(V(0,.003-sole.offset,zz)).y);
   }));
   w.root.position.y+=(opt.surface||0)+.014-low+(opt.lift||0);w.root.updateMatrixWorld(true);
  }
 }
 function placeShoe(who,j,world,yaw,blend,pitch=0,kneeWorld,shoeRotation){
   if(blend<=0)return;
   const [hip,knee,ankle]=who.legs[j],goal=hip.parent.worldToLocal(world).sub(hip.position);
   const upper=knee.position.clone(),lower=ankle.position.clone(),l1=upper.length(),l2=lower.length();
   const axis=goal.clone().normalize(),d=Math.max(.035,Math.min(l1+l2-.001,goal.length()));
   const forward=kneeWorld?hip.parent.worldToLocal(kneeWorld.clone()).sub(hip.position):V(0,0,1);
   forward.addScaledVector(axis,-forward.dot(axis)).normalize();
   const along=(l1*l1-l2*l2+d*d)/(2*d);
   const bend=axis.clone().multiplyScalar(along).addScaledVector(forward,Math.sqrt(Math.max(0,l1*l1-along*along)));
   const q=new T.Quaternion().setFromUnitVectors(upper.normalize(),bend.clone().normalize());
   const shin=axis.multiplyScalar(d).sub(bend).applyQuaternion(q.clone().invert());
   hip.quaternion.slerp(q,blend);knee.quaternion.slerp(new T.Quaternion().setFromUnitVectors(lower.normalize(),shin.normalize()),blend);
   const ground=shoeRotation||new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,0,'YXZ'));
   ankle.quaternion.slerp(knee.getWorldQuaternion(new T.Quaternion()).invert().multiply(ground),blend);
 }
 function supportFeet(w,feet,yaw,weight=1,crouch=false){
  if(weight<=0)return;
  // Set the pelvis within reach of BOTH ankle targets, including a low
  // trailing foot during a step up. Only then aim the two knee chains.
  const heights=feet.map((f,j)=>f.y-w.soles[j].offset-(f.lift||0));
  let rootY=(heights[0]+heights[1])/2-.053;
  if(crouch)rootY=Math.min(rootY,w.root.position.y);
  for(let j=0;j<2;j++){
   const [hip,knee,ankle]=w.legs[j],joint=hip.getWorldPosition(V());
   const horizontal=Math.hypot(feet[j].x-joint.x,feet[j].z-joint.z);
   const length=knee.position.length()+ankle.position.length()-.003;
   rootY=Math.min(rootY,feet[j].y+Math.sqrt(Math.max(.01,length*length-horizontal*horizontal))-(joint.y-w.root.position.y));
  }
  w.root.position.y=mix(w.root.position.y,rootY,weight);w.root.updateMatrixWorld(true);
  feet.forEach((f,j)=>placeShoe(w,j,V(f.x,f.y,f.z),f.yaw??yaw,weight,f.pitch||0));
  w.root.updateMatrixWorld(true);
 }

 return {character,pose,palm,support,path,supportFeet,placeShoe};
})();
