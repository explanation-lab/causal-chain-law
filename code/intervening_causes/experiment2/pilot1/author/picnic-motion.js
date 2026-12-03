// Average the small patch of mesh at a supporting plane. In A the bottom
// wicker edge at impact meets the top of the seated child's bent knee.
function supportPatch(mesh,toSpace,top){
 const vertices=[],pt=new THREE.Vector3();
 mesh.traverse(o=>{
  if(!o.isMesh)return;
  const mat=toSpace.clone().multiply(o.matrixWorld),coords=o.geometry.attributes.position;
  for(let j=0;j<coords.count;j++)vertices.push(pt.fromBufferAttribute(coords,j).applyMatrix4(mat).clone());
 });
 const height=vertices.reduce((best,p)=>top?Math.max(best,p.y):Math.min(best,p.y),top?-Infinity:Infinity);
 const patch=vertices.filter(p=>Math.abs(p.y-height)<.0007);
 const center=patch.reduce((sum,p)=>sum.add(p),new THREE.Vector3()).multiplyScalar(1/patch.length);
 center.y=height;return center;
}

function standReader(w,t,route,walk){
 const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),Q=()=>new THREE.Quaternion();
 const smooth=THREE.MathUtils.smoothstep,blend=(a,b,k)=>a.clone().lerp(b,k);
 const rise=smooth(t,17.96,20.12),slip=smooth(t,21.12,21.79);
 const seat=w.root.position.clone(),facing=w.root.quaternion.clone(),torso=w.body.quaternion.clone(),head=w.head.quaternion.clone();
 const feet=w.legs.map(l=>l[2].getWorldPosition(V())),knees=w.legs.map(l=>l[1].getWorldPosition(V()));
 const shoes=w.legs.map(l=>l[2].getWorldQuaternion(Q()));
 const arms=w.arms.flat(),armPose=arms.map(o=>o.quaternion.clone());
 walk(w,t,route,{look:.13,fall:slip,slip:.77*smooth(t,21.06,21.30)*(1-smooth(t,21.65,22.25))});
 if(t>=20.12)return;
 const goal=w.root.position.clone(),yaw=w.root.rotation.y,goalRot=w.root.quaternion.clone();
 const planted=w.legs.map(l=>l[2].getWorldPosition(V()));
 const shoeEnd=w.legs.map(l=>l[2].getWorldQuaternion(Q()));
 const turn=smooth(t,18.23,19.25),push=smooth(t,18.95,19.84);
 // Lift the near foot under its knee. Then lean over that flat shoe and
 // fold the trailing leg under the pelvis. Only then extend the front leg.
 const forward=V(Math.sin(yaw),0,Math.cos(yaw));
 const back=planted[0].clone().addScaledVector(forward,-.23);
 const weight=blend(seat,goal,smooth(t,18.38,19.62));
 weight.y=THREE.MathUtils.lerp(seat.y,goal.y,.21*smooth(t,18.38,18.99)+.79*push);
 weight.addScaledVector(forward,.072*smooth(t,18.4,19.05)*(1-push));
 w.root.position.copy(weight);w.root.quaternion.copy(facing.slerp(goalRot,turn));
 const lean=smooth(t,17.98,18.86)*(1-smooth(t,19.05,19.92));
 w.body.quaternion.slerp(torso,1-rise);w.body.rotateX(.48*lean);
 w.body.rotateZ(.12*lean);w.head.quaternion.slerp(head,1-rise);w.head.rotateX(.12*lean);
 arms.forEach((arm,i)=>arm.quaternion.slerp(armPose[i],1-rise));w.root.updateWorldMatrix(true,true);
 const near=smooth(t,17.98,18.59),fold=smooth(t,18.40,19.06),follow=smooth(t,19.43,20.08);
 const targets=[blend(blend(feet[0],back,fold),planted[0],follow),blend(feet[1],planted[1],near)];
 targets[0].y+=.095*Math.sin(Math.PI*fold)+.085*Math.sin(Math.PI*follow);
 targets[1].y+=.142*Math.sin(Math.PI*near);
 // Keep both targets reachable while the leading shoe bears her weight.
 for(const [j,leg] of w.legs.entries()){
  const hip=leg[0].getWorldPosition(V()),ankle=targets[j],length=leg[1].position.length()+leg[2].position.length()-.002;
  const dx=hip.x-ankle.x,dz=hip.z-ankle.z;
  const upper=ankle.y+Math.sqrt(Math.max(0,length*length-dx*dx-dz*dz));
  if(hip.y>upper){w.root.position.y-=hip.y-upper;w.root.updateWorldMatrix(true,true);}
 }
 for(const [j,leg] of w.legs.entries()){
  const k=j?near:fold,pole=blend(knees[j],leg[0].getWorldPosition(V()).addScaledVector(forward,.4),k);
  VisitRig.placeShoe(w,j,targets[j],yaw,1,0,pole,shoes[j].slerp(shoeEnd[j],k));
 }
 w.root.updateWorldMatrix(true,true);
}
