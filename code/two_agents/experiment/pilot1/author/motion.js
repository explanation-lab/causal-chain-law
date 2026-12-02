// The B and C takes join the same animation on the alternate path, before contact.
window.sceneReady=(async()=>{
 const {T,canvas,scene,camera,renderer,id,ctx,props:p,mainZ:m,altZ:z,gateX:g,failX:h,V,blindTurn}=stage;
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
   const low=Math.min(...w.legs.map((leg,i)=>leg[2].localToWorld(V(0,-.080,.045)).y));
   w.root.position.y+=(opt.surface||0)+.014-low+(opt.lift||0);w.root.updateMatrixWorld(true);
  }
 }
 const startX=-3.5,stopX=g-.68,altStart=-1.90;
 // Distance along the route drives both the speed and each planted foot.
 const trayRoute=new T.CatmullRomCurve3([[-2.11,m],[-2.05,m+.41],[-1.99,.02],[-1.95,.89],[-1.72,1.84],[-1.13,2.27],[-.31,2.35],[.56,2.36],[h,2.31]].map(([x,z])=>V(x,0,z)),false,'centripetal');
 const trayLength=trayRoute.getLength();
 function trayTrack(distance){
  const u=clamp(distance/trayLength),p=trayRoute.getPointAt(u),dir=trayRoute.getTangentAt(u);
  return {x:p.x,z:p.z,yaw:Math.atan2(dir.x,dir.z)};
 }
 function carryWalk(t){
  const start=9.14,end=16.32,blend=.76,elapsed=Math.max(0,Math.min(end-start,t-start));
  const speed=trayLength/(end-start-blend);
  let dist=elapsed-blend/2;
  if(elapsed<blend)dist=elapsed*elapsed/(2*blend);
  if(elapsed>end-start-blend)dist=end-start-blend-(end-start-elapsed)**2/(2*blend);
  dist*=speed;
  return {...trayTrack(dist),distance:dist,walk:clamp(elapsed/blend)*clamp((end-start-elapsed)/blend)};
 }
 function plantTrayFeet(loc,t){
  const stride=.64,step=loc.distance/stride;
  b.root.position.y=-.068+.010*Math.sin(Math.PI*2*(step+.12))**2;b.root.updateMatrixWorld(true);
  for(let j=0;j<2;j++){
   const cycle=step+j*.5,base=Math.floor(cycle),phase=cycle-base;
   function footAt(k){
    const spot=trayTrack(stride*(k+.28-j*.5));
    return V(spot.x+(j?1:-1)*.112*Math.cos(spot.yaw),.086,spot.z-(j?1:-1)*.112*Math.sin(spot.yaw));
   }
   const swing=clamp((phase-.56)/.44),world=footAt(base).lerp(footAt(base+1),ease(swing));
   world.y+=.079*Math.sin(pi*swing);
   const [hip,knee,ankle]=b.legs[j],goal=hip.parent.worldToLocal(world).sub(hip.position);
   const upper=knee.position.clone(),lower=ankle.position.clone(),l1=upper.length(),l2=lower.length();
   const axis=goal.clone().normalize(),d=Math.max(.035,Math.min(l1+l2-.001,goal.length()));
   const forward=V(0,0,1);forward.addScaledVector(axis,-forward.dot(axis)).normalize();
   const along=(l1*l1-l2*l2+d*d)/(2*d);
   const bend=axis.clone().multiplyScalar(along).addScaledVector(forward,Math.sqrt(Math.max(0,l1*l1-along*along)));
   const q=new T.Quaternion().setFromUnitVectors(upper.normalize(),bend.clone().normalize());
   const shin=axis.multiplyScalar(d).sub(bend).applyQuaternion(q.clone().invert());
   const blend=part(t,9.14,9.54)*(1-part(t,16.15,16.65));
   hip.quaternion.slerp(q,blend);knee.quaternion.slerp(new T.Quaternion().setFromUnitVectors(lower.normalize(),shin.normalize()),blend);
   const ground=new T.Quaternion().setFromAxisAngle(V(0,1,0),loc.yaw);
   ankle.quaternion.slerp(knee.getWorldQuaternion(new T.Quaternion()).invert().multiply(ground),blend);
  }
  b.root.updateMatrixWorld(true);
 }
 const gateAngle=t=>1.568*(1-part(t,2.10,5.38))+1.568*part(t,8.38,10.64);
 function gateWorld(x,y,z,t){
  return V(x,y,z).applyAxisAngle(V(0,1,0),gateAngle(t)).add(p.gate.position);
 }
 // Both hands accelerate the cart on the ramp before it rolls free.
 function cartTravel(t){
  if(t<7.84){const u=clamp((t-5.65)/2.19);return .36*u*u;}
  const u=clamp((t-7.84)/5.42);
  return .36+2.06*(.865*u+.135*u*u);
 }
 function boardwalkVisitor(t,c){
  const points=c==='C'?[[0,-3.45,z],[3.5,-2.75,z],[10.3,-2.24,z],[13.4,altStart,z],[15.9,-.72,z]]:
   [[0,startX-.55,m],[3.5,startX,m],[7.70,-3.25,m],[8.84,-2.96,m],[9.66,-3.01,m+.45],[11.14,-2.75,m+1.07],[14.78,altStart,z],[15.9,-.72,z]];
  const last=[[15.9,-.72,z],[18.6,h,z],[19.4,h+.28,z+.03],[24,h+.28,z+.03]];
  const loc=path(t,[...points,...last.slice(1)]);
  if(t>=15.9)loc.distance=2.14+path(t,last).distance;
  let yaw=c==='B'?pi/2*(1-part(t,8.57,9.29)+part(t,13.5,15.12)):pi/2;
  const fall=part(t,18.70,19.34);yaw-=.44*part(t,18.93,19.75);
  pose(b,loc,t,{yaw,fall,slip:part(t,18.6,18.83)*(1-.52*part(t,18.92,19.55)),surface:(c==='B'?.27*part(t,12.8,14.25):.27)-.12*part(t,18.56,18.83),
   look:.08+(c==='B'?.34*part(t,10.6,12)*(1-part(t,12.7,13.5)):0)+fall*.29});
 }
 // A rounded corner keeps the walk moving through the last dry footfall.
 // B and C share exactly this track from the entrance of the blind bend.
 function cornerTrack(t,late){
  const start=late?15.63:15.10,impact=late?19.0:18.2;
  const u=clamp((t-start)/(impact-start)),s=u;
  const points=[V(-1.68,0,.72),V(-1.65,0,1.29),V(-1.49,0,1.63),V(-1.18,0,1.79),
   V(-.50,0,1.85),V(.24,0,1.87),V(.57,0,1.86),V(.79,0,1.73),V(.84,0,1.51),V(h,0,z+.115)];
  const curve=new T.CatmullRomCurve3(points),pos=curve.getPointAt(s),dir=curve.getTangentAt(s);
  return {x:pos.x,z:pos.z,distance:2.0+s*curve.getLength(),walk:.86,yaw:Math.atan2(dir.x,dir.z)};
 }
 function visitor(t,c){
  if(id==='orchard_gate'&&c!=='A')return boardwalkVisitor(t,c);
  const A=c==='A',C=c==='C',cart=id==='cart',picnic=id==='lunch';
  const contact=A?(cart?13.02:id==='orchard_gate'?9.24:16.15):(cart?19.0:18.2);
  const stop=g-(cart?1.03:.78);
  let loc,yaw;
  if(!A&&blindTurn){
   const start=cart?15.63:15.10;
   if(t<start){
    const pts=C?[[0,-4.43,.64],[3.45,-3.53,.64],[9,-3.25,.64],[start-1.38,-2.36,.65],[start,-1.68,.72]]:
     [[0,-4.28,m],[3.55,-3.58,m],[8.75,-3.58,m],[cart?12.85:11.72,stop,m],[cart?13.55:12.24,stop,m],[start,-1.68,.72]];
    if(id==='blocks'&&!C){pts[1]=[4,-3.86,m];pts[2]=[8.45,-3.03,m];}
    if(cart&&!C){pts.splice(3,2,[10.96,stop-.15,m],[11.65,stop-.02,m],[12.59,stop-.20,m+.65],[13.55,stop-.10,m+1.28]);}
    loc=path(t,pts);
    yaw=C?pi/2*(1-part(t,start-.76,start)):pi/2*(1-part(t,cart?11.18:11.87,cart?11.87:12.65));
   }else{loc=cornerTrack(t,cart);yaw=loc.yaw;}
   if(t>=contact){
    const k=part(t,contact,contact+.70);loc={...loc,x:h+.035*k,z:z+.115-.26*k,walk:.86*(1-k)};yaw=pi-.26*k;
   }
  }else if(picnic&&!A){
   const pts=C?[[0,-3.85,z+.86],[4,-3.09,z+.86],[10,-2.46,z+.86],[13.8,-1.55,z+.85]]:
    [[0,-4.4,m],[3.5,-3.60,m],[9,-3.60,m],[11.4,stop,m],[12.25,stop,m],[14.1,-1.63,z+.85]];
   pts.push([16.8,h-.11,z+.86],[17.56,h,z+.80],[18.20,h,z+.42],[24,h,z+.42]);
   loc=path(t,pts);yaw=Math.PI/2+1.44*part(t,16.7,17.68);
   if(!C){
    if(t<9.14){loc=path(t,[[0,-4.22,m],[7.97,-2.11,m],[9.14,-2.11,m]]);yaw=pi/2*(1-part(t,8.40,9.14));}
    else if(t<16.32){loc=carryWalk(t);yaw=loc.yaw;}
    else{loc=path(t,[[16.32,h,2.31],[17.46,h,z+.80],[18.20,h,z+.42],[24,h,z+.42]]);yaw=mix(trayTrack(trayLength).yaw,pi,part(t,16.32,17.52));}
   }
  }else{
   const bump=cart?g-.92:id==='orchard_gate'?g-.50:id==='blocks'?g-.71:id==='lunch'?g-.39:g-.17;
   const recoil=['orchard_gate','blocks','cart'].includes(id)?-.22:picnic?-.20:.20;
   const pts=[[0,-4.28,m],[3.55,-3.58,m],[9,-3.58,m],[contact-1.04,bump-.45,m],[contact,bump,m],[contact+.69,bump+recoil,m+.09],[24,bump+recoil,m+.09]];
   if(id==='orchard_gate'){
    loc=path(t,[[0,-4.25,m],[4.0,-3.64,m],[7.60,-3.05,m],[9.24,-2.65,m],[9.86,-2.96,m+.26],[24,-2.96,m+.26]]);
   }else if(id==='blocks'){
    loc=path(t,[[0,-4.36,m],[4,-3.86,m],[8.45,-3.03,m],[14.8,-2.45,m],[contact,g-.84,m],[contact+.7,g-1.02,m+.05],[24,g-1.02,m+.05]]);
   }else{loc=path(t,pts);}
   yaw=Math.PI/2-.27*part(t,contact+.12,contact+1);
  }
  const fall=part(t,contact+.07,contact+.80),slip=part(t,contact,contact+.18)*(1-.88*part(t,contact+.3,contact+1.1));
  let sitting=0,lift=0;
  if(picnic){
   if(A){sitting=part(t,contact+.05,contact+.72);lift=-.642*sitting;}
   else{const sit=part(t,17.54,18.18),collapse=part(t,18.25,18.78);sitting=sit;lift=-.222*sit-.417*collapse;}
  }
  pose(b,loc,t,{yaw,slip,fall:picnic?0:fall,sitting,lift,look:.035+.31*fall+(c==='B'?.27*part(t,10.8,11.65)*(1-part(t,12.44,13.12)):0)});
  if(picnic&&c==='B'&&t>=9.14&&t<16.32)plantTrayFeet(loc,t);
  if(!picnic&&t>contact+.55){
   const knee=b.legs[0][1].localToWorld(V(-.023,.019,.074));
   support(b,0,knee,part(t,contact+.55,contact+1.39));
  }
  return {contact,loc};
 }
 const jumpPeriod=1.04;
 function jumpAngle(t){
  // Three turns, finishing with the cord hanging in front of Nina.
  return 2*pi*(Math.min(t,3*jumpPeriod)/jumpPeriod+.24)+1.34*part(t,3*jumpPeriod,3.85);
 }
 function owner(t){
  let x=g+.17,zz=m-.43,yaw=-.48;
  if(id==='blocks'){
   const first=part(t,2.23,3.91),next=part(t,4.12,5.87),last=part(t,6.25,8.17);
   x=g+.565-.062*first+.062*next-.080*last;
   zz=m-.93+.93*first+.96*next-.96*last;yaw=-pi/2;
  }
  if(id==='marbles'){x=g+.46;zz=m-.16;yaw=-1.8;}
  if(id==='rope'){x=g+.01;zz=m;yaw=1.45;}
  if(id==='orchard_gate'){
   const at=gateWorld(-1.12,0,-.34,Math.min(t,8.36));
   x=at.x;zz=at.z;yaw=gateAngle(Math.min(t,8.36));
  }
  if(id==='lunch'){x=g+.12;zz=m-.64;yaw=-.35;}
  if(id==='cart'){x=1.92-.36*part(t,5.65,7.84);zz=m;yaw=-pi/2;}
  const walk=path(t,[[0,x,zz],[6.85,x,zz],[7.85,x+.35,zz-.10],[10.9,id==='cart'?2.36:2.18,m-.58],[24,id==='cart'?2.36:2.18,m-.58]]);
  // Walk around the stack from its far side. Keep Ava between the
  // serving table and the fence rather than crossing either bench.
  if(id==='lunch'&&t>=6.85){Object.assign(walk,path(t,[[6.85,x,zz],[7.9,x+.35,-2.57],[10.7,2.17,-2.57],[24,2.17,-2.57]]));}
  if(id==='orchard_gate'){
   if(t<8.38){Object.assign(walk,{x,z:zz,distance:2.25-1.24*(1.568-gateAngle(t)),walk:part(t,2.10,2.6)*(1-part(t,4.96,5.38))});}
   else{Object.assign(walk,path(t,[[8.38,x,zz],[9.54,x+.42,zz-.04],[12.44,.32,zz-.02],[24,.32,zz-.02]]));yaw=pi/2*part(t,8.4,9.4);}
   pose(a,walk,t,{yaw,look:.18,lean:.17*part(t,2.02,2.6)*(1-part(t,5.0,5.47))});return;
  }
  if(id==='cart'){
   let lean=.31*part(t,5.01,5.91)*(1-part(t,7.80,8.54));
   if(t<=8.35){Object.assign(walk,{x,z:zz,distance:.36*part(t,5.65,7.84),walk:.82*part(t,5.45,6.03)*(1-part(t,7.56,8.05))});}
   else{Object.assign(walk,path(t,[[8.35,x,zz],[9.35,x+.07,zz-.32],[11.95,2.60,zz-.42],[24,2.60,zz-.42]]));yaw=mix(-pi/2,1.35,part(t,8.56,9.80));}
   pose(a,walk,t,{yaw,lean,surface:.64,look:.13});return;
  }
  if(id==='blocks'){
   const lower=part(t,3.16,3.87)*(1-part(t,4.08,4.78));
   if(t<=8.50){Object.assign(walk,{x,z:zz,distance:Math.abs(zz-(m-.93))+1.97*part(t,6.22,8.17),walk:.58*(part(t,2.18,2.51)*(1-part(t,3.58,3.91))+part(t,4.14,4.47)*(1-part(t,5.54,5.87))+part(t,6.29,6.64)*(1-part(t,7.84,8.17)))});}
   else{Object.assign(walk,path(t,[[8.50,x,zz],[9.35,x+.52,zz-.13],[12.33,2.20,m-.60],[24,2.20,m-.60]]));}
   pose(a,walk,t,{yaw:mix(-pi/2,pi/2,part(t,8.53,9.46)),look:.28,lean:.14+.45*lower+.42*part(t,7.0,8.16)*(1-part(t,8.49,9.09)),crouch:.96*lower});return;
  }
  const work=part(t,2.75,4.10)*(1-part(t,6.08,6.85));
  const angle=jumpAngle(t),cycle=angle/(2*pi)%1;
  const flight=(cycle+.21)%1/.44,active=1-part(t,3.04,3.63);
  const hop=(flight<1?4*flight*(1-flight):0)*active;
  const gather=active*(.62*part(cycle,.56,.70)*(1-part(cycle,.70,.83))+
   .54*part(cycle,.17,.26)*(1-part(cycle,.27,.43))+.25*hop);
  const lean=id==='rope'?.55*part(t,3.55,4.59)*(1-part(t,5.3,6.25)):.21*work;
  pose(a,walk,t,{yaw:mix(yaw,1.42,part(t,6.69,7.75))-.98*part(t,10,11.2),lean,crouch:id==='rope'?gather:0,look:.26*work,reach:work,lift:id==='rope'?.195*hop:0});
 }
 const droppedCord=new T.CatmullRomCurve3([[.22,-1.0],[-.08,-.70],[.16,-.39],[.31,-.055],[.115,.20],[-.205,.235],[-.335,.02],[-.16,-.175],[.085,-.048],[.21,.27],[.055,.59],[-.32,1.0]].map(([x,zz],i)=>V(g+x,.023+(i===8?.032:0),m+zz)));
 function skippingRope(t,A,greeting){
  const angle=greeting?.56:jumpAngle(t),settle=greeting?0:part(t,3.48,5.42);
  const stretch=greeting?0:part(t,3.63,4.55)*(1-part(t,5.30,6.13));
  const tips=[];
  for(let side=0;side<2;side++){
   const sign=side?1:-1;
   const grip=V(sign*(.334+.025*Math.cos(angle)),.87+.029*Math.sin(angle)-.11*stretch,.092+.056*Math.sin(angle));
   const target=a.root.localToWorld(grip);support(a,side,target,1-(greeting?0:part(t,4.91+side*.18,5.35+side*.18)));
   const hand=palm(a,side);
   const end=V(g+(.18-.54*side),.034,m+sign*.93);
   const release=greeting?0:part(t,4.91+side*.18,5.35+side*.18);
   const handle=p.handles[side];handle.position.copy(hand).lerp(end,release);
   const axis=V(sign*.68,-.24*Math.cos(angle),.48*Math.sin(angle)).applyAxisAngle(V(0,1,0),a.root.rotation.y);
   axis.lerp(V(.50,0,sign*.866),release).normalize();
   handle.quaternion.setFromUnitVectors(V(0,1,0),axis);
   tips.push(handle.position.clone().addScaledVector(axis,.082));
  }
  const coords=[];
  for(let i=0;i<=32;i++){
   const u=i/32,arc=Math.sin(pi*u)**.78,pt=tips[0].clone().lerp(tips[1],u);
   const delta=V(-.19*Math.sin(2*pi*u),-1.07*Math.cos(angle)*arc,1.15*Math.sin(angle)*arc);
   delta.applyAxisAngle(V(0,1,0),a.root.rotation.y);pt.addScaledVector(delta,1-settle);
   const floor=droppedCord.getPointAt(u);
   const snag=A?part(t,16.0,16.28)*(1-part(t,16.39,16.98))*Math.sin(pi*u)**6:0;
   floor.x+=.18*snag;floor.y+=.115*snag;
   floor.addScaledVector(tips[0].clone().sub(droppedCord.getPoint(0)),(1-u)**10);
   floor.addScaledVector(tips[1].clone().sub(droppedCord.getPoint(1)),u**10);
   pt.lerp(floor,settle);pt.y=Math.max(.019,pt.y);
   coords.push(pt);
  }
  coords[0]=tips[0];coords[32]=tips[1];
  const newGeo=new T.TubeGeometry(new T.CatmullRomCurve3(coords),48,.016,8,false);
  p.cord.geometry.dispose();p.cord.geometry=newGeo;
 }
 function objects(t,c,greeting=false){
  const A=c==='A';
  if(id==='marbles'){
   const pour=part(t,3.46,4.37)*(1-part(t,5.9,6.56));
   const anchor=a.root.localToWorld(V(.34,.87+.15*pour,.12+.10*pour));support(a,1,anchor,1-part(t,6.42,7.02));
   p.pour.position.copy(palm(a,1));p.pour.rotation.set(.14,0,2.04*pour);
   p.bagContents.forEach((o,i)=>{o.visible=t<4.09+i*.11;});
   const mouth=p.pour.localToWorld(V(0,-.08,0));
   p.balls.forEach((o,i)=>{
    const start=4.0+i*.019,v=clamp((t-start)/1.40),f=clamp((t-start)/.49);
    const random=n=>{const v=Math.sin(n*64.713+7.31)*24593.147;return v-Math.floor(v);};
    let dx=random(i+.58)*.88-.41,dz=random(i+114.1)*1.44-.72;
    if(i===15){dx=-.16;dz=.09;}
    const dest=V(g+dx,0,m+dz);
    const k=1-(1-v)**1.8;o.position.copy(mouth).lerp(dest,k);
    o.position.y=Math.max(.006,mouth.y*(1-f*f))+.043*Math.max(0,Math.sin((v-.35)*pi*3))*(1-v)*(v>.35);
    if(i===15&&A)o.position.x+=.35*part(t,16.09,16.53);
    o.visible=t>=start;
   });p.drip.position.y=.45-.411*((t*1.71)%1);
  }else if(id==='rope'){skippingRope(t,A,greeting);}
  else if(id==='orchard_gate'){
   p.gate.rotation.y=gateAngle(t);
   if(!greeting)support(a,0,p.gate.localToWorld(p.gateGrip.clone()),part(t,.91,1.86)*(1-part(t,8.12,8.39)));
   const drop=!A?part(t,18.53,18.82):0;p.board.forEach((o,i)=>{o.rotation.z=(i?1:-1)*.99*drop;});
  }else if(id==='blocks'){
   const [base,middle,top]=p.blocks;
   const one=part(t,2.23,3.91),two=part(t,6.25,8.17);
   const bounce=two*(1-part(t,9.78,11.40)),tilt=(.084+.069*Math.sin((t-8.17)*8.6)*bounce)*two;
   base.rotation.z=0;middle.rotation.z=.039*one+.39*tilt;top.rotation.z=.055*two+tilt;
   middle.position.copy(p.blockSupply[0]).lerp(p.blockRest[1],one);middle.position.y+=.25*Math.sin(pi*one);
   top.position.copy(p.blockSupply[1]).lerp(p.blockRest[2],two);top.position.y+=.265*Math.sin(pi*two);
   top.position.x-=.21*tilt;
   if(A){
    const falling=part(t,15.38,16.17),clear=part(t,16.17,16.90);
    const arm=b.arms[1][0].localToWorld(V(.035,-.14,0));
    const impact=arm.add(V(.19,-.018,-.15));top.position.lerp(impact,falling);
    top.position.x-=.24*clear;top.position.z-=.32*clear;top.position.y=mix(top.position.y,.210,clear);
    top.rotation.z+=.89*falling+1.82*clear;middle.rotation.z+=.17*falling;
   }
   for(const [index,block,start,end] of [[1,middle,1.26,3.95],[2,top,5.43,8.21]]){
    const weight=greeting?0:part(t,start,start+.54)*(1-part(t,end,end+.36));
    for(let j=0;j<2;j++)support(a,j,block.localToWorld(V(index===1?.235:.221,0,(j?1:-1)*(index===1?.241:.231))),weight);
   }
  }else if(id==='lunch'){
   const pour=part(t,3.72,4.55)*(1-part(t,5.55,6.62));
   const target=a.root.localToWorld(V(.315,.91+.12*pour,.19+.085*pour));
   support(a,1,target,1);
   p.cup.rotation.set(0,a.root.rotation.y,-1.82*pour,'YXZ');
   const handle=V(-.191,.116,0).applyQuaternion(p.cup.quaternion);
   p.cup.position.copy(palm(a,1)).sub(handle);p.cupWater.visible=t<5.5||greeting;
   const spout=p.cup.localToWorld(V(.111,.213,0));const end=V(g+.10,.021,m-.38);
   const water=end.clone().sub(spout);p.stream.position.copy(spout).lerp(end,.5);p.stream.scale.y=water.length();p.stream.quaternion.setFromUnitVectors(V(0,1,0),water.normalize());p.stream.visible=t>4.11&&t<5.64;
   p.wet.scale.setScalar(Math.max(.001,part(t,4.14,5.96)));
   const skid=part(t,16.03,16.58);p.ripple.visible=A&&t>16.04&&t<16.62;
   p.ripple.position.set(g-.32+.083*skid,.044,m+.09);p.ripple.scale.set(.035+.16*skid,.035+.075*skid,1);

   // Both grips follow a level tray. Its position leads the arms so the
   // walking arm swing cannot pull the hands through the rim.
   const offer=c==='B'?.065*part(t,10.8,11.52)*(1-part(t,11.77,12.5)):0;
   const shoulders=b.arms[0][0].getWorldPosition(V(0,0,0)).lerp(b.arms[1][0].getWorldPosition(V(0,0,0)),.5);
   p.tray.position.copy(shoulders).add(V(0,-.195-offer,.241).applyQuaternion(b.root.quaternion));
   p.tray.rotation.set(0,b.root.rotation.y,0);
   for(let j=0;j<2;j++)support(b,j,p.tray.localToWorld(V(j?.242:-.242,-.025,.034)),1);
   const drop=!A?part(t,18.24,18.70):0;
   p.seatHalves.forEach((o,i)=>{
    const side=i?1:-1,angle=.68*drop,overhang=.24+.14*drop;
    o.rotation.z=side*angle;
    o.position.x=side*(.67+overhang*Math.cos(angle));o.position.y=.40+overhang*Math.sin(angle);
   });
   p.lunchbox.visible=c==='C';
  }else{
   const coast=clamp((t-13.26)/3.18),travel=cartTravel(t)+(A?0:.76*(1-(1-coast)**2));
   const x=.86-travel,slope=.224;
   const angle=slope*(1-part(t,12.64,13.26));
   p.cart.position.set(x,Math.max(.030,.030+(x+1.75)*slope),m);p.cart.rotation.set(0,0,angle,'YXZ');
   for(const wheel of p.wheels)wheel.rotation.y=travel/.18;
   p.cart.updateMatrixWorld(true);
   const grip=greeting?0:part(t,3.40,4.62)*(1-part(t,7.84,8.14));
   for(let j=0;j<2;j++)support(a,j,p.cart.localToWorld(V(.9,.95,j?.135:-.135)),grip);
   const peel=p.peels[0],slide=!A?part(t,18.93,19.4):0;peel.position.x=h+.035*slide;peel.position.z=z+.02-.30*slide;peel.rotation.y=.1+.58*slide;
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
      const x=0,y=0,width=w,height=h;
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
 function poseStory(t,c){owner(t);visitor(t,c);objects(t,c);}
 function render(mode,t,c){
  const W=canvas.width,H=canvas.height;plate.width=W;plate.height=H;gfx=plate.getContext('2d');poseStory(t,c);
  let aim=V(-.69,.77,-.08),width=7.67,dir=V(-.30,.49,1).normalize();
  if(mode==='story'){
   const close=part(t,2.70,3.52)*(1-part(t,7.58,8.70)),fork=part(t,9.55,11.13),end=part(t,c==='A'?13.5:14.30,c==='A'?15.42:17.78);
   aim.x=mix(aim.x,id==='cart'?.28:g+.03,close);aim.z=mix(aim.z,m,close);width-=2.85*close;
   aim.x=mix(aim.x,-1.51,fork);aim.z=mix(aim.z,-.17,fork);width=mix(width,6.35,fork);
   aim.x=mix(aim.x,c==='A'?g:h,end);aim.z=mix(aim.z,c==='A'?m:z,end);aim.y=mix(.81,.66,end);width=mix(width,4.22,end);if(id==='cart'&&close){dir.lerp(V(-.77,.72,1).normalize(),close).normalize();}
   if(blindTurn){
    const route=c!=='A',cart=id==='cart',impact=cart?19:18.2;
    if(t<9.3){
     dir=V(-.76,.47,.40).normalize();
     if(id==='marbles'&&close>.01){width-=.74*close;aim.y-=.12*close;}
     if(id==='marbles'&&t>=3.66&&t<=7.1){aim.set(g+.02,.49,m);width=2.58;dir=V(-.80,.87,.32).normalize();}
     if(id==='rope'){aim.z=mix(aim.z,m,1-part(t,7.75,9.2));width=mix(width,4.82,(1-part(t,2.8,3.6)));aim.y+=.15;}
     if(cart){aim.x=mix(-.35,.42,close);aim.z=m;aim.y=1.03;width=mix(6.15,4.55,close);dir=V(-.30,.84,-1).normalize();}
    }else if(route){
     // Walk up behind the child, then cut across the axis of the narrow
     // passage as the leading shoe comes around the solid return wall.
     const approach=part(t,10.5,14.4);dir=V(-1,.39,.03).normalize();
     aim.set(mix(-1.23,b.root.position.x+.30,approach),.85,mix(-.28,b.root.position.z+.32,approach));width=mix(5.85,3.60,approach);
     if(t>=impact-1.02){dir=V(1.05,1.59,-.45).normalize();aim.set(h+.02,.76,z+.09);width=3.12;}
     if(cart&&c==='B'&&t<14.10){dir=V(-.40,.93,-.87).normalize();aim.set(-1.44,.67,m+.41);width=5.08;}
    }else if(id==='marbles'){
     const follow=part(t,10.0,13.80);dir.lerp(V(-.95,.67,.42).normalize(),follow).normalize();
     aim.set(mix(-1.5,g-.27,follow),.73,mix(-.45,m,follow));width=mix(5.75,3.36,follow);
    }else if(id==='rope'){
     dir.lerp(V(-.79,.56,-.44).normalize(),part(t,10.2,14.1)).normalize();width=mix(width,3.62,end);
    }else if(id==='blocks'){
     dir=V(-.85,.82,.19).normalize();width=mix(width,3.68,end);
    }else if(cart){
     const k=part(t,9.3,12.0);dir=V(-.65,.72,-.76).normalize();
     aim.set(mix(-.34,g-.48,k),.70,m);width=mix(6.3,4.7,k);
    }
   }
   if(id==='orchard_gate'&&t<13.66){
    const k=part(t,1.50,2.44)*(1-part(t,11.51,13.66));
    dir.lerp(V(-.42,.69,-.95).normalize(),k).normalize();aim.lerp(V(-2.02,.72,m-.28),k);width=mix(width,4.35,k);
   }
   if(id==='blocks'&&(t<10.85||c==='A')){
    dir=V(-.37,.73,-1).normalize();
    aim.set(g-(t<10.85?.22:.58),.76,m);width=t<10.85?4.36:3.70;
   }
   if(id==='cart'&&t>=3.15&&t<9.3){const k=part(t,3.15,3.75);aim.lerp(V(1.18,1.21,m),k);width=mix(width,4.52,k);dir.lerp(V(-.20,.63,-1.0).normalize(),k).normalize();}
   if(id==='lunch'&&c==='A'&&t>10){const side=part(t,10.0,14.45);dir.lerp(V(-.37,.54,-.83).normalize(),side).normalize();aim.x=mix(aim.x,g-.46,side);width=mix(width,3.62,end);}
   if(id==='lunch'&&c==='B'&&t>8.4&&t<16.85){const follow=part(t,8.4,9.25)*(1-part(t,15.48,16.85));aim.lerp(V(b.root.position.x,.72,b.root.position.z),follow);width=mix(width,4.58,follow);}
   if(id==='lunch'&&c!=='A'&&t>15){dir.lerp(V(-.87,.48,.48).normalize(),part(t,15,16.85)).normalize();aim.z=mix(aim.z,z+.38,end);width=mix(width,3.25,end);}
   if(c==='C'&&t<3.46){
    const join=part(t,2.65,3.46);
    aim.lerp(V(-2.65,.72,.19),1-join);width=mix(6.66,width,join);
    dir.lerp(V(-.58,.79,.79).normalize(),1-join).normalize();
   }
  }else if(mode==='memory'){
   const min=Math.min(a.root.position.x,b.root.position.x),max=Math.max(a.root.position.x,b.root.position.x);
   aim.set((min+max)/2,.70,(a.root.position.z+b.root.position.z)/2);width=Math.max(4.9,max-min+2.5);
  }else if(mode.startsWith('hello')){
   const own=mode==='hello0',who=own?a:b;
   owner(0);
   const loc=own?{x:a.root.position.x,z:a.root.position.z}:{x:-3.12,z:m+.16};
   if(own&&id==='cart'){loc.x=1.85;loc.z=m-.41;}
   if(own&&id==='blocks'){loc.x=g+.72;loc.z=m+.025;}
   const handsBusy=own&&id==='rope'||!own&&id==='lunch';
   const wave=part(t,.14,.76)*(1-part(t,2.14,2.88));
   if(own)pose(b,{x:-4.50,z:m-.08},t,{yaw:.29});
   pose(who,loc,t,{yaw:own&&id==='cart'?-2.88:own&&id==='rope'?-1.13:own&&id==='blocks'?2.62:own&&id==='orchard_gate'?-2.16:own&&id==='lunch'?-2.14:-.22,wave:handsBusy?0:wave,waveSide:own?0:1,
    reach:!own&&id==='lunch'?.88:0,both:!own&&id==='lunch',
    surface:own&&id==='cart'?.64:0,look:handsBusy?.14*Math.sin(t*3.1)*wave:0});
   objects(0,'B',true);aim.set(loc.x,.89,loc.z);width=4.0;
   if(own&&id==='rope'){dir=V(-.88,.43,.25).normalize();aim.set(g,.82,m);width=3.78;}
   if(own&&id==='orchard_gate'){dir=V(-.81,.48,-.52).normalize();aim.set(loc.x+.15,.85,loc.z+.04);width=3.68;}
   if(own&&id==='blocks'){dir=V(.54,.56,-1).normalize();aim.set(loc.x,.86,loc.z);width=3.62;}
   if(own&&id==='cart'){dir=V(-.22,.51,-1).normalize();aim.set(1.56,1.47,m);width=3.80;}
   if(own&&id==='lunch'){dir=V(-.74,.52,-.48).normalize();aim.set(loc.x-.10,.85,loc.z);width=3.35;}
   if(own&&id==='marbles'){dir=V(-.75,.35,.55).normalize();width=3.48;}

  }else{width=8.1;}
  const ar=W/H,wide=ar>1,dist=width/(2*Math.tan(pi/12)*ar);
  // The lower region is reserved for the participant's caption. On tall
  // tablets retain the feet and crossroads above that caption.
  aim.y-=wide?.21:.47;
  camera.fov=30;camera.aspect=ar;camera.position.copy(aim).addScaledVector(dir,dist);camera.lookAt(aim);camera.updateProjectionMatrix();camera.updateMatrixWorld();
  let displayCamera=camera;
  if(mode==='memory'){
   const direction=(blindTurn&&c!=='A'?V(.86,1.64,.33):c==='A'?V(-.72,1.12,.69):V(1.04,.77,1)).normalize(),right=V(0,1,0).cross(direction).normalize(),up=direction.clone().cross(right);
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
  // Film through the classroom's removable back wall when the camera is on that side.
  stage.backWall.visible=id!=='blocks'||displayCamera.position.z>=-2.75;
  renderer.render(scene,displayCamera);gfx.drawImage(canvas,0,0);
  function badge(who){
   const pos=who.head.localToWorld(V(0,mode==='memory'?.43:.58,0)).project(displayCamera),x=(pos.x+1)*W/2,y=(1-pos.y)*H/2,font=Math.round(Math.min(H*.056,W*.064));gfx.font='bold '+font+'px sans-serif';const w=gfx.measureText(who.name).width+font*.75;
   const cx=Math.max(w/2+5,Math.min(W-w/2-5,x)),cy=Math.max(font*.8,Math.min(H-font,y-(mode==='memory'?font*.78:font*.21)));gfx.fillStyle='white';gfx.strokeStyle='#36414b';gfx.lineWidth=2.3;gfx.beginPath();gfx.roundRect(cx-w/2,cy-font*.59,w,font*1.17,font*.21);gfx.fill();gfx.stroke();gfx.fillStyle='#16191b';gfx.textAlign='center';gfx.textBaseline='middle';gfx.fillText(who.name,cx,cy);
  }
  if(mode==='memory'){badge(a);badge(b);}if(mode.startsWith('hello')){const child=mode==='hello0'?a:b;silhouette(child.root,camera,W,H);badge(child);}
  return plate;
 }
 window.drawStudy=render;
 // Authoring landmarks used to check contact and child-eye sight lines.
 window.storyRig={owner:a,visitor:b,palm,poseStory};
})();
