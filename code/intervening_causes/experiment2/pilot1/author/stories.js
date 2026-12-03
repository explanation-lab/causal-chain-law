// Each take starts with the same Blender performance from the hazard creator.
// The other two children and all causal contacts are staged on the same clock as the captions.
function makeVisit({id,cast,props:p,node,V,ease:E,mix,rad,floor,trajectory,walk,local,hand,grasp,keypos,stream}){
 const [maker,actor,guest]=cast,pi=Math.PI;
 const point=(o,x=0,y=0,z=0)=>o.localToWorld(V(x,y,z));
 const span=(t,a,b,c,d)=>E(t,a,b)*(1-E(t,c,d));
 function track(...keys){return keys;}
 function settle(w,t,points,at,kind){
  const f=E(t,at,at+.75),flinch=span(t,at-.13,at+.14,at+.55,at+1.15);
  if(kind==='stand')return walk(w,t,points,{look:.28*f,lean:.12*f,slip:.21*flinch});
  if(kind==='seat'){
   walk(w,t,points,{sitting:f,lift:-.55*f,look:.22*f,slip:.7*flinch,lean:-.13*f});
  }else walk(w,t,points,{fall:f,slip:flinch*.63,look:.24*f,lean:.14*f});
  if(kind!=='seat'){
   const knee=point(w.legs[0][1],0,-.01,.075);hand(w,0,knee,E(t,at+.44,at+1.14)*.98);
  }
 }
 function drink(w,tilt,two=true){
  const center=local(w,0,.78,.37);p.jug.position.copy(center);
  p.jug.rotation.set(-.07,0,-tilt);
  grasp(w,p.jug,[[-.13,.20,.015],[.15,.19,.03]],1);
  if(!two)hand(w,0,local(w,-.27,1,.36));
  return center;
 }
 function liquid(t,start,end,dst,full,amount=1){
  const k=E(t,start,end),flow=span(t,start,start+.19,end-.25,end);
  const lip=point(p.jug,.168,.29,0);
  stream(p.stream,lip,dst,flow);
  p.wet.position.copy(dst);
  if(id==='wagon')p.wet.rotation.z=Math.atan2(floor(dst.x+.12,dst.z)-floor(dst.x-.12,dst.z),.24);p.wet.visible=k>.001;p.wet.scale.set(.04+full*k,1,.04+full*k);
  p.liquid.scale.y=1-amount*.65*k;p.liquid.position.y=.13-.065*k;
 }
 let splashRun;
 function wagon(t,c){
  const A=c==='A',B=c==='B',cart=node('Red wagon'),home=cart.position.clone();
  const depart=A?14.1:B?10.3:9.6,arrive=A?19.72:B?17.35:12.85;
  const roll=E(t,depart,arrive),grass=c==='C'?E(t,10.05,arrive):0;
  if(t>8.2){
   const x=mix(home.x,A?3.34:B?4.06:-1.06,roll);
   const bend=THREE.MathUtils.clamp((x-.88)/3.18,0,1);
   const z=B?-2.58*bend*bend*(3-2*bend):-1.92*grass;
   const heading=B?Math.atan(2.58*6*bend*(1-bend)/3.18):grass*.23;
   keypos(cart,x,(floor(x-.56,z)+floor(x+.56,z))/2,z);
   cart.rotation.set(0,heading,Math.atan2(floor(x+.56,z)-floor(x-.56,z),1.12));
   cart.children.filter(o=>o.name.startsWith('Wheel')).forEach(o=>o.rotation.z-=(B?Math.hypot(x-home.x,z):x-home.x)/.272);
  }
  // All three takes begin with Maya on the lower path. She stays put in B
  // until the oncoming wagon reaches the last part of the hill.
  const bottom=[3.75,.04,-72];
  const approach=track([0,...bottom],[1.7,...bottom],[9,-2.2,.65,-82],[12.2,-3.78,.69,-79],[13.03,-4.30,.23,-98],[13.57,-4.28,-.03,63],[14.1,-3.94,-.055,96],[15.15,-3.67,.37,73],[18,-2.65,.74,76],[25,-2.65,.74,76]);
  const dodge=track([0,3.75,.04,-18],[13.9,3.75,.04,-18],[14.32,3.84,.08,46],[14.98,4.13,.18,68],[15.72,4.72,.22,81],[16.40,5.38,.35,75],[16.76,5.58,.65,27],[17.32,5.68,1.47,7],[17.77,5.67,1.94,1],[18.63,5.67,1.94,-68],[25,5.67,1.94,-68]);
  const waterFlowers=track([0,...bottom],[12.95,...bottom],[14.82,3.90,-.42,80],[19.08,3.90,-.42,80],[20.26,3.60,-.51,62],[25,3.60,-.51,62]);
  const route=A?approach:B?dodge:waterFlowers;
  walk(actor,t,route,{lean:B?.16*span(t,14.1,14.7,16.45,17.15):0,look:B?-.06:.10,headTurn:B?-.54*span(t,10.5,12.5,14.0,14.7):0});
  const spill=V(4.58,floor(4.58,.75)+.024,.75);
  for(const o of [p.potWater,...p.waterfall])o.visible=false;
  if(B){
   splashRun??=runningBucket(p,dodge,trajectory,floor);
   splashRun(t);p.wet.visible=false;p.stream.visible=false;
   hand(actor,0,point(p.jug,0,.49,0));
  }else{
   p.waterTop.visible=false;
   for(const o of [...p.spray,...p.splashMarks])o.visible=false;
   if(A){
    p.jug.position.copy(local(actor,.20,.45,.20));p.jug.rotation.set(0,0,0);
    hand(actor,1,point(p.jug,0,.49,0));hand(actor,0,local(actor,-.24,.73,.02));
    liquid(t,29,31,spill,1.42);
   }else{
    const lift=span(t,14.57,15.56,18.32,19.20),tilt=span(t,15.32,16.11,17.98,18.51);
    p.jug.position.copy(local(actor,.04,.59+.30*lift,.25+.10*lift));
    p.jug.rotation.set(0,-.06,-1.03*tilt,'YXZ');
    grasp(actor,p.jug,[[-.13,.26,0],[.15,.11,.02]]);
    const lip=point(p.jug,.169,.306,0),petals=V(4.46,.928,-.325),soil=V(4.48,.608,-.25);
    const rim=V(4.49,.607,-.137),paving=V(4.57,.249,.05);
    function pourPart(offset,count,from,to,flow,curve){
     let previous=from;
     for(let j=1;j<=count;j++){
      const u=j/count,end=from.clone().lerp(to,u);end.y=mix(from.y,to.y,curve?u*u:u);
      stream(p.waterfall[offset+j-1],previous,end,flow);previous=end;
     }
    }
    const pour=span(t,15.79,16.02,17.99,18.27),overflow=span(t,16.41,16.77,18.16,18.59);
    pourPart(0,6,lip,petals,pour,true);pourPart(6,4,petals,soil,pour*.75,true);
    pourPart(10,6,rim,paving,overflow,true);
    for(let i=0;i<9;i++){
     const age=(t-15.96-i*.079)%.44,drop=p.spray[i];
     drop.visible=pour>.6&&age>0&&age<.32;
     if(drop.visible){
      const angle=i*2.40;
      drop.scale.set(.011,.018,.011);
      drop.position.copy(petals).add(V(Math.cos(angle)*age*.43,.43*age-3.7*age*age,Math.sin(angle)*age*.45));
     }
    }
    p.potWater.visible=t>16.12;p.potWater.scale.setScalar(.01+.99*E(t,16.12,16.72));
    p.stream.visible=false;
    const wet=E(t,16.58,18.54);p.wet.visible=wet>.001;
    p.wet.position.copy(paving).lerp(spill,wet*.78);
    p.wet.scale.set(1.02*wet,1,1.76*wet);
    p.liquid.scale.y=1-.67*E(t,15.8,18.24);p.liquid.position.y=.15-.064*E(t,15.8,18.24);
   }
  }
  const at=A?19.72:21.05;
  const victim=track([0,6.30,.72,-85],[A?14.4:17.63,6.30,.72,-85],[at-.55,A?4.50:4.95,B?.98:.73,-84],[at,A?4.26:4.63,B?1.07:.74,-78],[at+.76,A?4.49:4.77,B?1.18:.96,-49],[25,A?4.49:4.77,B?1.18:.96,-49]);
  settle(guest,t,victim,at,'knee');
  return [cart.position.clone(),spill];
 }
 let juneContact;
 function blocks(t,c){
  const A=c==='A',B=c==='B',table=node('Activity table assembly');
  const tray=track([0,-2.65,.71,84],[9.4,-2.65,.71,84],[13.1,-1.10,.61,82],[15.45,-.27,.49,85],[16.35,-.10,.47,107],[17.86,-.40,.56,100],[25,-.40,.56,100]);
  const steady=track([0,-2.65,.71,84],[7.5,-2.65,.71,84],[11.3,-1.14,.42,95],[13.2,-.43,.22,83],[14.6,-.29,.195,85],[25,-.29,.195,85]);
  const carry=track([0,-2.65,.71,84],[8.3,-2.65,.71,84],[12,-1.54,.64,89],[16.6,.03,.53,92],[17.25,.14,.52,89],[18.56,.23,.40,106],[25,.23,.40,106]);
  walk(actor,t,A?tray:B?steady:carry,{look:B?-.23*span(t,11.8,12.7,19,22):.12,lean:B?.07*E(t,12.7,14.4):0});
  const impact=17.58;
  if(A){
   const pass=track([0,3.39,1.12,-87],[12.94,3.39,1.12,-87],[16.46,1.54,.81,-76],[impact,.99,.66,-73],[25,.99,.66,-73]);
   function approach(time){
    const hurt=E(time,impact,impact+.32);
    const bend=E(time,impact+.13,impact+.82)*(1-.18*E(time,impact+2.65,impact+3.70));
    walk(guest,time,pass,{look:.42*hurt,lean:.23*hurt+.49*bend});
    if(bend){
     const feet=guest.legs.map(l=>point(l[2])),yaw=guest.root.rotation.y;
     guest.root.position.y-=.19*bend;guest.root.position.x+=.044*bend;guest.root.updateMatrixWorld(true);
     feet.forEach((ankle,j)=>VisitRig.placeShoe(guest,j,ankle,yaw,1));
     guest.root.updateMatrixWorld(true);
    }
   }
   if(!juneContact){
    approach(impact);
    // Find the front of the actual near kneecap, excluding the ankle and
    // shoe. The broad face of the green block first meets this surface.
    const shin=guest.legs[1][1],center=point(shin),v=V();
    juneContact=center.clone();
    for(const piece of shin.children.filter(o=>o!==guest.legs[1][2]))piece.traverse(o=>{
     if(!o.isMesh)return;
     const positions=o.geometry.attributes.position;
     for(let i=0;i<positions.count;i++){
      v.fromBufferAttribute(positions,i).applyMatrix4(o.matrixWorld);
      if(Math.abs(v.y-center.y)<.050&&v.x<juneContact.x)juneContact.copy(v);
     }
    });
   }
   approach(t);
   const sore=point(guest.legs[1][1],.085,-.016,.053);
   sore.z+=.012*Math.sin((t-impact)*6);
   hand(guest,1,sore,E(t,impact+.13,impact+.79));
  }else{
   const v=track([0,3.39,1.12,-87],[13.8,3.39,1.12,-87],[17.4,2.34,.62,-84],[19.78,1.63,.56,-83],[20.45,1.50,.70,-50],[25,1.50,.70,-50]);
   settle(guest,t,v,19.78,'knee');
  }
  const shake=A?span(t,15.89,16.11,16.13,16.58):0;
  table.position.z-=.032*shake;
  const start=B?14.01:16.89,land=start+.43;
  const mat=p.mat;
  // The axis points out of the screen. A contrasting end spiral and fabric
  // edge turn at the angular speed dictated by the distance on the floor.
  const handPose=local(actor,0,.86,.32);
  const releaseRoute=B?steady:carry,release=VisitRig.path(start,releaseRoute);
  const yaw=B?rad(85):rad(90);
  const origin=V(release.x+.32*Math.sin(yaw),.84,release.z+.32*Math.cos(yaw));
  const target=V(1.50,.149,.55),dx=target.x-origin.x,dz=target.z-origin.z,length=Math.hypot(dx,dz);
  const axisYaw=Math.atan2(dx,dz);
  const shift=!A&&!B?.10*span(t,16.0,16.45,16.6,16.95):0;
  if(A||t<start){
   mat.position.copy(handPose);mat.position.y+=shift;mat.rotation.set(0,A?actor.root.rotation.y:axisYaw,0,'YXZ');
   if(A){
    mat.position.y-=.169*span(t,14.83,15.86,16.90,17.73);
    if(t>15.45&&t<17.68){
     const lip=.135-.032*shake;
     mat.position.z+=Math.max(0,lip-new THREE.Box3().setFromObject(mat,true).min.z);
    }
   }
  }else{
   const air=Math.min(1,(t-start)/.43),q=Math.max(0,Math.min(1,(t-land)/(19.62-land)));
   const run=.11*air+.89*q*(1.64-.64*q);
   mat.position.set(origin.x+dx*run,mix(origin.y,.149,air*air),origin.z+dz*run);
   mat.rotation.set((run*length)/.138,axisYaw,0,'YXZ');
  }
  const grip=A?1:1-E(t,start-.1,start+.05);
  grasp(actor,mat,[[-.18,0,.03],[.18,0,.03]],grip);
  for(let j=0;j<8;j++){
   const o=node('Tower block '+(j+1));if(t<9)continue;
   const orig=o.position.clone();
   if(B){
    const tilt=E(t,11.78,13.28),height=j/7;
    const pivot=V(.10,1.00,-.10),angle=.36*tilt*E(j,1,4);
    const x=orig.x-pivot.x,y=orig.y-pivot.y;
    o.position.set(pivot.x+x*Math.cos(angle)-y*Math.sin(angle),pivot.y+x*Math.sin(angle)+y*Math.cos(angle),orig.z+.09*tilt*height);
    o.rotation.z+=angle;continue;
   }
   if(j<3)continue;
   const topple=A?15.97:10.6;
   if(t<topple)continue;
   const samples=blockMotion[j-3],rate=A?11.4:12,frame=Math.min((t-topple)*rate,samples.length-1);
   const idx=Math.floor(frame),a=samples[idx],b=samples[Math.min(idx+1,samples.length-1)],u=frame-idx;
   o.position.set(mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u));
   o.quaternion.fromArray(a,3).slerp(new THREE.Quaternion().fromArray(b,3),u);
   if(!A||j<7)continue;
   // The top block tips toward the near edge, then hits the bent knee.
   // It deflects into the open floor in front of both children.
   const hit=juneContact.clone();hit.x-=.145;
   const forward=hit.clone().sub(orig);forward.y=0;forward.normalize();
   const release=samples[10],releaseTime=topple+10/rate,advance=release[0]-orig.x;
   const rotationAtRelease=new THREE.Quaternion().fromArray(release,3);
   if(frame<=10){
    const advance=o.position.x-orig.x;
    o.position.x=orig.x+advance*forward.x;o.position.z=orig.z+advance*forward.z;
   }else{
    const from=orig.clone().addScaledVector(forward,advance);from.y=release[1];
    const flight=Math.min(1,(t-releaseTime)/(impact-releaseTime));
    const dropSpeed=(release[1]-samples[9][1])*rate*(impact-releaseTime);
    o.position.copy(from).lerp(hit,flight);
    o.position.y=from.y+dropSpeed*flight+(hit.y-from.y-dropSpeed)*flight*flight;
    const contactRotation=new THREE.Quaternion().setFromEuler(new THREE.Euler(pi/2,0,0));
    o.quaternion.copy(rotationAtRelease).slerp(contactRotation,flight);
   }
   if(t>=impact){
    const travel=Math.min(1,(t-impact)/.50),settle=E(t,impact+.50,impact+.82);
    o.position.set(hit.x-.21*travel-.055*settle,hit.y,hit.z+.26*travel+.07*settle);
    o.rotation.set(pi/2+.94*travel+(pi/2-.94)*settle,.25*travel,-.42*Math.sin(pi*travel),'YXZ');
    const bottom=new THREE.Box3().setFromObject(o,true).min.y;
    const rest=hit.y+.006-bottom;
    o.position.y=mix(hit.y,rest,travel*travel)+.046*Math.sin(pi*travel)+.038*Math.sin(pi*settle);
   }
  }
  if(B){for(const [j,idx] of [[0,4],[1,3]]){
   const o=node('Tower block '+idx);hand(actor,j,point(o,-.075,j?.025:-.02,.09),E(t,j?13.92:13.28,j?14.5:14.0));
  }}
  return [node('Tower block 7').position.clone(),mat.position.clone()];
 }
 // Raise the handle-end casters over the visible shoe. Sample its actual
 // surface under the rounded tire and hinge the cart about its opposite axle.
 function liftCaster(cart,ankle){
  const axle=cart.getObjectByName('Swivel_caster001'),pivot=cart.getObjectByName('Swivel_caster003');
  const wheel=point(axle),bounds=new THREE.Box3().setFromObject(ankle,true);
  if(wheel.x<bounds.min.x-.09||wheel.x>bounds.max.x+.09||wheel.z<bounds.min.z-.08||wheel.z>bounds.max.z+.08)return;
  const fixed=point(pivot),down=V(0,-1,0),ray=new THREE.Raycaster(),sample=V();
  let lift=0;
  for(let ix=-6;ix<=6;ix++)for(let iz=-4;iz<=4;iz++){
   const x=ix/6,z=iz/4,r2=x*x+z*z;if(r2>1)continue;
   sample.set(x*.080,0,z*.049).applyQuaternion(cart.quaternion).add(wheel);
   sample.y=bounds.max.y+.05;ray.set(sample,down);
   const hit=ray.intersectObject(ankle,true)[0];if(!hit)continue;
   lift=Math.max(lift,hit.point.y+.080*Math.sqrt(1-r2)+.002-wheel.y);
  }
  if(lift<=0)return;
  cart.rotateZ(-Math.asin(Math.min(.40,lift/(pivot.position.x-axle.position.x))));
  cart.position.add(fixed.sub(point(pivot)));cart.updateWorldMatrix(true,true);
 }
 function shelf(t,c){
  const A=c==='A',B=c==='B',cart=node('Rolling book cart'),box=node('Overhanging box'),shelf=node('Freestanding shelf');
  const impact=A?18.64:B?15.67:18.53,stool=node('Library step');
  stool.position.x=1.88;stool.position.y-=.004;stool.scale.x=.93;stool.scale.z=.78;
  if(t>=4.60){
   // Back down facing the shelf. Each shoe clears the nosing before it
   // drops to the next tread, while the other leg supports his weight.
   const yaw=-pi/2,first=4.60,finish=8.94;
   const path=[1.694,2.04,2.535,3.015,3.50],levels=[.647,.647,.39,.19,.006];
   const feet=maker.legs.map((leg,j)=>{
    let x=path[0],height=levels[0],lift=0;
    for(let i=1;i<path.length;i++){
     const begin=first+(i-1)*1.08+j*.51;
     const u=THREE.MathUtils.clamp((t-begin)/.57,0,1);
     x+=(path[i]-path[i-1])*E(u,.06,.69);
     height+=(levels[i]-levels[i-1])*E(u,.68,1);
     lift+=.090*E(u,0,.26)*(1-E(u,.67,1));
    }
    return {x,z:j?.022:-.192,y:height+maker.soles[j].offset+lift,lift,yaw};
   });
   const center=(feet[0].x+feet[1].x)/2,shift=E(t,first,first+.34);
   maker.root.position.set(center,.623,-.085);maker.root.rotation.set(0,yaw,0);
   const balance=shift*(1-E(t,8.55,finish)),pose=(joint,x,y,z)=>{
    const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(x,y,z));
    joint.quaternion.slerp(q,shift);
   };
   pose(maker.body,.10*balance,0,.045*Math.sin((t-first)*2*pi/1.08)*balance);
   pose(maker.head,.12+.11*balance,-.60*balance,0);
   for(const [j,[arm,elbow]] of maker.arms.entries()){
    pose(arm,-.20*balance,0,(j?1:-1)*(.10+.28*balance));pose(elbow,-.19-.10*balance,0,0);
   }
   maker.root.updateMatrixWorld(true);
   VisitRig.supportFeet(maker,feet,yaw,1);
   if(t<first+.22){
    maker.root.position.y=mix(.623,maker.root.position.y,E(t,first,first+.22));maker.root.updateMatrixWorld(true);
    feet.forEach((f,j)=>VisitRig.placeShoe(maker,j,V(f.x,f.y,f.z),yaw,1));maker.root.updateMatrixWorld(true);
   }
   if(t>=finish){
    const leave=track([0,3.50,-.085,-90],[finish,3.50,-.085,-90],[9.48,3.54,-.37,-162],[10.26,3.43,-1.00,-154],[11.31,2.93,-1.59,-143],[12.35,2.93,-1.59,64],[25,2.93,-1.59,64]);
    walk(maker,t,leave,{look:.12});
   }
  }
  guest.root.position.set(A?2.13:2.04,-.525,A?1.18:1.04);guest.root.rotation.y=A?-.87:-.80;
  guest.root.updateMatrixWorld(true);
  const shoe=point(guest.legs[0][2],0,-.035,A?.132:.187);
  // Tess approaches from the right side of the room in all three stories.
  // On the return stroke, the near caster at the handle end passes the toe.
  const endX=shoe.x-.31,endZ=shoe.z-.20;
  const enter=[[0,2.72,.665,-90],[8.4,2.72,.665,-90],[11.55,1.73,.665,-90]];
  const finishCart=[[impact,endX,endZ,-90],[impact+.30,endX+.09,endZ+.015,-90],[impact+.81,endX+.12,endZ-.09,-90],[impact+1.4,endX+.09,endZ-.20,-90],[25,endX+.09,endZ-.20,-90]];
  const route=A?track(...enter,[14.6,.57,1.05,-108],[15.93,.67,1.05,-170],[16.62,.70,.96,-172],[17.45,.738,.593,-172],[17.76,.74,.4365,-172],[18.13,.74,.465,-172],[18.78,.74,.49,-172],[25,.74,.49,-172]):
   B?track(...enter,[13.60,.61,.55,-90],[14.38,.60,.52,-90],[14.91,.68,.59,-98],[15.25,endX-.15,endZ-.096,-96],...finishCart):
   track(...enter,[12.87,.55,.55,-90],[15.64,.55,.55,-90],[16.60,.73,.64,-98],[17.74,endX-.19,endZ-.07,-92],...finishCart);
  const routeAt=VisitRig.path(t,route);
  let i=1;while(i<route.length-1&&t>route[i][0])i++;
  const yaw=rad(mix(route[i-1][3],route[i][3],E(t,route[i-1][0],route[i][0])));
  const walker=route.map(([time,x,z,h])=>{
   const distance=A?.55:.51-.105*span(time,impact-.57,impact-.07,impact+.31,impact+.88);
   return [time,x-distance*Math.sin(rad(h)),z-distance*Math.cos(rad(h)),h];
  });
  const notice=B?span(t,13.53,14.16,15.49,16.25):0,dodge=B?span(t,14.38,14.91,15.64,16.39):0;
  walk(actor,t,walker,{headTurn:-.88*notice,look:.055-.73*notice,lean:-.09*dodge,lift:-.085*dodge,crouch:.25*dodge});
  cart.scale.setScalar(1);cart.rotation.set(0,yaw-pi/2,0);
  keypos(cart,routeAt.x,.006,routeAt.z);
  grasp(actor,cart,[[-.39,.88,-.15],[-.39,.88,.15]]);
  const books=cart.children.filter(o=>o.name.startsWith('Library_book'));
  books.forEach((o,j)=>o.visible=A||B||j===0&&t<13.8);
  p.lastBook.visible=!A&&!B&&t>=13.8;
  if(p.lastBook.visible){
   const k=E(t,13.8,15.34),here=point(cart,-.21,.77,0),there=V(.77,1.30,-.025);
   p.lastBook.position.copy(here.lerp(there,k));p.lastBook.rotation.set(0,0,0);
   hand(actor,0,p.lastBook.position.clone(),span(t,13.63,14.04,15.34,15.72));
  }
  const hit=17.76;
  if(A){
   const dt=t-hit;
   shelf.rotation.x=dt>=0?-.028*Math.sin(13*dt)*Math.exp(-5*dt):0;
  }
  if(t>9){
   const origin=box.position.clone(),start=A?hit:B?13.59:10.68;
   const release=A?18.00:B?15.08:11.53,land=A?impact:release+.58;
   const tip=E(t,start,release),fall=Math.max(0,Math.min(1,(t-release)/(land-release)));
   // The outer lid first rotates into the space beside Tess's head. Only
   // after she steps back does the parcel rotate down into the open bin.
   const angle=(A?.37:.70)*tip;
   const dest=A?shoe.clone().add(V(-.015,.317,-.028)):p.bin.position.clone().add(V(0,.385,0));
   const startFall=origin.clone().add(V(.17*Math.sin(angle),.17*Math.sin(angle)-.17*(1-Math.cos(angle)),(A?.26:.17)*tip));
   box.position.copy(startFall).lerp(dest,fall);box.position.y=mix(startFall.y,dest.y,fall*fall);
   box.rotation.set((A?.50:.36)*tip*(1-fall),0,mix(-angle,-pi/2,fall),'ZXY');
   if(A){
    const settle=E(t,impact,impact+.46);box.position.lerp(V(shoe.x-.25,.349,shoe.z+.08),settle);
   }
  }
  // A quick whole-body recoil is followed by drawing the hurt foot up
  // and reaching for the shin. The other hand keeps supporting his book.
  const flinch=span(t,impact,impact+.18,impact+.35,impact+.73),hold=E(t,impact+.14,impact+1.05);
  const book=node('Ben’s picture book');
  guest.body.rotation.x+=-.28*flinch+.20*hold;guest.body.rotation.z+=.12*flinch;
  guest.head.rotation.x+=-.28*flinch+.30*hold;guest.head.rotation.z-=.12*flinch;
  guest.legs[0][0].rotation.x-=.50*hold;guest.legs[0][1].rotation.x+=1.19*hold;
  guest.legs[0][2].rotation.x-=.51*hold;
  book.position.x+=.13*hold;book.position.y-=.14*hold;book.rotation.z-=.18*hold;
  guest.root.updateMatrixWorld(true);
  if(!A&&t>impact-1.1&&t<impact+1.5){
   liftCaster(cart,guest.legs[0][2]);grasp(actor,cart,[[-.39,.88,-.15],[-.39,.88,.15]]);
  }
  hand(guest,1,point(book,.179,.043,-.025),hold);
  hand(guest,0,point(guest.legs[0][1],-.025,-.077,.044),hold);
  for(let j=0;j<guest.eyes.length;j++)guest.eyes[j].scale.y*=1-.70*flinch;
  return [box.position.clone(),shoe,cart.position.clone()];
 }
 let kneeTouch;
 function picnic(t,c,mode){
  const A=c==='A',B=c==='B',basket=node("Ava's wicker picnic basket"),book=node('Zoe’s picture book');
  // Use the authored lift over the far edge. Zoe begins in the original seated
  // reading pose, with both hands around the pages and a knee beside the table.
  const knee=point(guest.legs[1][1],.015,.013,.056);
  const walkIn=track([0,2.94,-.97,-62],[7,2.94,-.97,-62],[12.75,1.35,-.84,-68],[14.4,.83,-.77,-36],[15.4,.79,-.72,-21],[18.93,.79,-.72,-21],[19.75,.72,-1.08,12],[20.40,.68,-1.26,28],[25,.68,-1.26,28]);
  const bringCup=track(...walkIn.slice(0,3),[14.42,.79,-.74,-22],[15.12,1.24,-.92,97],[15.90,1.84,-.57,55],[16.26,1.89,-.28,-32],[17.85,1.89,-.28,-32],[18.92,1.99,-.78,-35],[20.33,2.13,-1.14,-49],[25,2.13,-1.14,-49]);
  const catchIt=B?span(t,14.40,15.58,17.64,18.85):0,serve=!A&&!B?span(t,15.65,16.28,17.59,18.32):0;
  const catchRoute=B?track(...walkIn.slice(0,3),[14.45,1.09,-.67,-27],[15.41,1.04,-.55,-15],[18.93,1.04,-.55,-15],...walkIn.slice(-3)):walkIn;
  walk(actor,t,A||B?catchRoute:bringCup,{yaw:mode==='hello1'?rad(42):undefined,lean:.07+.29*catchIt+.10*serve,look:.12+.36*(catchIt+serve),headTurn:-.23*catchIt});
  const origin=basket.position.clone(),tabletop=.764,edge=.52;
  const start=A?15.12:B?14.57:10.58;
  const rotate=A?.97*E(t,start,16.05):B?.48*E(t,start,15.55)*(1-E(t,16.92,17.38)):.91*E(t,start,11.29);
  if(t>9){
   const dx=origin.x-edge,dy=origin.y-tabletop;
   basket.position.set(edge+dx*Math.cos(rotate)+dy*Math.sin(rotate),tabletop-dx*Math.sin(rotate)+dy*Math.cos(rotate),origin.z);
   basket.rotation.set(0,0,-rotate);
   if(B){
    // A slanted basket stays braced against the table until the free palm
    // guides it a few centimetres back onto the solid wood.
    // Rock it upright about the lip first. Slide it back after the whole
    // base is supported so the low wicker corner cannot cut through wood.
    basket.position.x=mix(basket.position.x,.28,E(t,17.38,17.77));
   }else{
    const release=A?16.05:11.29,contact=A?16.69:11.96,settled=A?17.35:12.27;
    const f=Math.max(0,Math.min(1,(t-release)/(contact-release))),g=E(t,contact,settled);
    if(A&&!kneeTouch){
     basket.updateWorldMatrix(true,true);
     const rotation=new THREE.Matrix4().makeRotationZ(-1.5);
     const basketSpace=rotation.multiply(basket.matrixWorld.clone().invert());
     const low=supportPatch(basket,basketSpace,false);
     kneeTouch=supportPatch(guest.legs[1][1],new THREE.Matrix4(),true).sub(low);
    }
    const dest=A?kneeTouch:V(.83,.28,-.27);
    const land=A?V(.90,.273,-.39):V(.89,.273,-.24);
    basket.position.x=mix(basket.position.x,dest.x,f);basket.position.z=mix(basket.position.z,dest.z,f);
    basket.position.y=mix(basket.position.y,dest.y,f*f);basket.rotation.z-=.53*f;
    basket.position.lerp(land,g);basket.rotation.z=mix(basket.rotation.z,-1.57,g);
    if(A&&t>=contact){
     const u=Math.min(1,(t-contact)/(settled-contact));
     basket.position.y=mix(dest.y,land.y,u)+.51*4*u*(1-u)*.20;
    }
   }
  }
  const shore=V(.35,.766,-.535);
  p.cup.position.copy(shore);p.cup.rotation.set(0,0,0);
  // Finn's left hand is free. His right hand carries the pitcher by the
  // outside of its loop from the first greeting through the approach and spill.
  const singleGrip=local(actor,.30-.12*serve,.91+.16*serve,.17+.13*serve);
  const tip=B?span(t,15.54,16.08,16.88,17.52):serve;
  singleGrip.add(V(-.055*serve,.09*serve,-.018*serve));
  hand(actor,1,singleGrip);
  const anchor=VisitRig.palm(actor,1),yaw=actor.root.rotation.y;
  p.jug.rotation.set(0,yaw+pi*(1-serve),0,'YXZ');
  p.jug.rotateZ(1.06*tip);
  p.jug.position.copy(anchor).sub(V(.214,.158,0).applyQuaternion(p.jug.quaternion));
  p.jug.updateWorldMatrix(true,false);
  const lip=point(p.jug,-.166,.258,0);
  if(A){
   const brush=span(t,14.51,15.12,15.24,15.76);
   hand(actor,0,point(basket,.12,.12,-.12),brush);
  }else if(B){
   hand(actor,0,point(basket,.255,.124,.147),span(t,14.63,15.5,17.73,18.42));
  }else{
   // Finn lifts the little cup from the back corner and tips the pitcher.
   // A slight overshoot sends juice past the cup and onto the paving.
   const pick=E(t,13.95,14.52);
   const cupGrip=local(actor,-.22,.84,.24);
   cupGrip.lerp(lip.clone().add(V(-.048,-.167,-.032)),serve);
   hand(actor,0,point(p.cup,-.044,.059,.01).lerp(cupGrip,pick),E(t,13.41,13.91));
   const palm=VisitRig.palm(actor,0);
   p.cup.position.lerp(palm.sub(V(-.044,.059,.01)),pick);
  }
  const dst=V(1.59,.027,.30),time=B?15.79:16.25,end=B?17.05:17.64;
  const spilled=A?0:E(t,time,end),flow=A?0:span(t,time,time+.20,end-.25,end);
  p.wet.position.copy(dst);p.wet.visible=spilled>.001;p.wet.scale.set(.02+.56*spilled,1,.02+.60*spilled);
  p.stream.visible=false;
  let last=lip;
  p.rivulet.forEach((piece,i)=>{
   const u=(i+1)/p.rivulet.length,end=lip.clone().lerp(dst,u);
   end.y=mix(lip.y,dst.y,u*u);
   stream(piece,last,end,flow);last=end;
  });
  p.liquid.position.y=.13-.06*spilled;p.liquid.scale.y=1-.60*spilled;
  if(A){
   const hit=E(t,16.68,16.96),rub=E(t,16.93,17.62);
   guest.body.rotateZ(-.11*hit+.07*rub);
   guest.head.rotateX(-.24*hit);
   // Lower the pages with her left hand; her face and right hand turn
   // together toward the knee beside the basket.
   const glance=E(t,16.79,17.55);
   book.position.x-=.19*glance;book.position.y-=.12*glance;
   book.rotation.x+=.55*glance;book.rotation.z+=.15*glance;
   guest.head.rotateY(.77*glance);guest.head.rotateX(.70*glance);
   hand(guest,0,point(book,-.17,.034,-.023),glance);
   hand(guest,1,knee.clone().add(V(.02,.07,.015)),rub);
  }else if(t>17.96){
   const route=track([0,.99,.40,66],[20.13,.99,.40,66],[21.12,1.41,.26,100],[21.79,1.68,.23,93],[25,1.68,.23,93]);
   standReader(guest,t,route,walk);
   // The book is parented to her torso, so the standing movement already
   // lifts it. Pivot it down toward the left hip as the right hand lets go.
   const lower=E(t,17.96,18.62);
   book.position.x-=.175*lower;book.position.y-=.083*lower;book.position.z-=.022*lower;
   book.rotation.x+=.50*lower;book.rotation.z+=.10*lower;
   hand(guest,0,point(book,-.17,.034,-.023),lower);
   hand(guest,1,point(guest.legs[1][1],0,.056,.054),span(t,18.08,18.66,19.34,19.85));
   hand(guest,1,point(guest.legs[1][1],0,.065,.06),E(t,21.53,22.08));
  }
  return [basket.position.clone(),dst];
 }
 function hallway(t,c){
  const A=c==='A',B=c==='B',wet=node('Wet floor'),bottle=node('Uncapped blue bottle');
  // Turn the held performance toward the clear tile in front of Omar. The
  // opening pose, including his flat supporting palm, shares this transform.
  const originalFoot=V(-.28,0,-.40),foot=V(-.263,0,-.781),up=V(0,1,0),yaw=rad(-67);
  const mouthward=V(Math.cos(yaw),0,-Math.sin(yaw));
  if(t<=5.05){
   maker.root.position.x=foot.x;maker.root.position.z=foot.z;
   maker.root.rotateOnWorldAxis(up,yaw*(1-E(t,4.52,5.05)));maker.root.updateMatrixWorld(true);
  }else walk(maker,t,track([0,foot.x,foot.z,11],[5.05,foot.x,foot.z,11],[5.57,-.17,-.86,163],[6.28,.16,-1.25,112],[7.97,1.65,-1.37,91],[8.80,2.25,-1.35,85],[9.54,2.25,-1.35,-34],[25,2.25,-1.35,-34]));
  node('Spilled water').visible=false;
  // The Blender hand release is at 1.18s on the original .90x clock.
  const releaseAt=1.18/.90,landAt=releaseAt+.46;
  if(t<=releaseAt){
   bottle.position.sub(originalFoot).applyAxisAngle(up,yaw).add(foot);bottle.rotateOnWorldAxis(up,yaw);
  }else{
   const air=Math.min(1,(t-releaseAt)/.46),settle=E(t,landAt,landAt+.28);
   const release=V(.258,1.053,-.175).sub(originalFoot).applyAxisAngle(up,yaw).add(foot);
   bottle.position.copy(release).addScaledVector(mouthward,.105*air+.023*settle);
   const tip=mix(.297,1.69,E(t,releaseAt,landAt))+.11*settle;
   bottle.rotation.set(0,yaw,-tip,'YXZ');
   bottle.position.y=0;
   const restingY=.006-new THREE.Box3().setFromObject(bottle,true).min.y;
   bottle.position.y=mix(release.y,restingY,air*air)+.022*Math.sin(pi*settle);
  }
  const lip=point(bottle,0,.158,.012);
  const drain=E(t,landAt+.05,4.45),flow=span(t,landAt,landAt+.21,3.88,4.44);
  const outlet=lip.clone().addScaledVector(mouthward,.032+.063*flow);outlet.y=.019;
  let previous=lip;
  p.bottleFlow.forEach((section,i)=>{
   const u=(i+1)/p.bottleFlow.length,end=lip.clone().lerp(outlet,u);
   end.y=mix(lip.y,outlet.y,u*u);stream(section,previous,end,flow*(1-.43*drain));previous=end;
  });
  const initial=[-1.53,.54,84];
  const mopWalk=track([0,...initial],[8.5,...initial],[10.65,-.95,.72,125],[12.18,-.48,.81,120],[12.97,-.27,.80,119],[14.44,.04,.87,113],[15.19,.29,.85,117],[16.68,.58,.86,119],[17.90,.46,1.07,120],[19.35,.19,1.04,104],[25,.19,1.04,104]);
  const goForTowel=track([0,...initial],[8.7,...initial],[9.65,-1.42,-.085,112],[10.77,-.85,-.13,104],[11.59,-.62,-.54,124],[13.3,.11,-.69,70],[15.1,.34,-.02,102],[16.42,.34,-.02,108],[17.03,.15,-.52,-135],[17.74,-.22,-.64,-83],[18.26,-.56,-.48,-51],[18.83,-.51,-.20,2],[25,-.51,-.20,2]);
  const gym=track([0,...initial],[7.7,...initial],[9.4,-.98,.82,114],[11.4,-.85,.87,118],[13,-1.48,.49,-78],[14.1,-1.40,-.085,111],[14.77,-.84,-.13,102],[15.23,-.61,-.52,124],[15.77,.08,-.65,88],[16.52,.33,-.01,102],[17.83,.34,-.02,106],[18.56,.13,-.55,-131],[19.09,-.26,-.65,-89],[19.77,-.67,-.45,-65],[20.77,-.91,-.26,-110],[25,-.91,-.26,-110]);
  const reach=B?15.1:16.55,release=reach+.65,land=release+.55;
  const kneel=B?E(t,18.03,18.82):0;
  const packLean=c==='C'?.17*span(t,20.32,21.28,22.12,22.62):0;
  walk(actor,t,A?mopWalk:B?goForTowel:gym,{look:A?.30:.26+.25*kneel,lean:.13*(A?1:span(t,reach-.50,reach+.2,reach+1.5,reach+2.4))+.52*kneel+packLean,fall:.91*kneel});
  const m=p.mop,sweeping=A?span(t,9.6,11.2,16.2,17.0):B?0:span(t,8.8,9.7,11.4,12.0);
  const head=local(actor,.07,0,.39+.11*Math.sin(4.7*t)*sweeping);
  if(A){
   const sweep=VisitRig.path(t,track([0,-1.13,.57],[8.5,-1.13,.57],[10.65,-.58,.315],[12.18,.04,.395],[12.97,-.16,.408],[14.44,.62,.51],[15.19,.36,.446],[16.68,1.15,.56],[17.9,.68,.71],[19.35,.40,.77],[25,.40,.77]));
   head.set(sweep.x,.005,sweep.z);
  }else head.y=.024;
  const upright=local(actor,-.06,1.20,.19);
  const parked=B?E(t,8.95,9.74):A?0:E(t,13.22,14.03);
  head.lerp(V(-1.67,.025,-.29),parked);
  upright.lerp(V(-1.67,1.20,-.405),parked);
  m.position.copy(head);m.quaternion.setFromUnitVectors(V(0,1,0),upright.sub(head).normalize());
  if(A)p.cottonHead.quaternion.copy(m.quaternion).invert();else p.cottonHead.quaternion.identity();
  grasp(actor,m,[[0,1.0,0],[0,.83,0]],1-parked);
  const absorbed=A?(.30*E(t,10.5,12.18)+.38*E(t,13.0,14.44)+.32*E(t,15.19,16.68)):0;
  const clean=c==='C'?E(t,9.36,11.98):0,blot=B?E(t,19.1,20.08):0;
  const k=Math.sqrt(drain)*(1-clean);
  wet.visible=k>.001;
  wet.scale.set(k*.54*(1-.70*absorbed-.22*blot),k*(1-.65*absorbed-.55*blot),k*.55*(1-.63*absorbed-.23*blot));
  wet.position.copy(outlet).lerp(V(-.26,.012,.25),k);wet.position.y=.012-.008*blot;
  const lastPass=t>=16.68?1.15:t>=14.44?.62:t>=12.18?.04:-.61;
  p.mopFilm(A&&t>=10.48,Math.max(lastPass,head.x));
  const fresh=V(.72,.846,-.195),extra=V(.89,.867,-.112),dryTile=V(1.04,.020,.33);
  p.linen.position.copy(fresh);p.loose.position.copy(extra);p.linen.rotation.set(0,0,0);p.loose.rotation.set(0,0,0);
  const unfold=A?0:E(t,release+.12,release+.53);
  const thickness=mix(.23,1,unfold);
  p.loose.scale.set(1,thickness,1);p.linen.scale.set(1,thickness,1);
  const fold=c==='C'?E(t,18.62,19.42)*2:0;
  for(const cloth of p.linen.children){
   cloth.morphTargetInfluences[0]=1-Math.abs(fold-1);
   cloth.morphTargetInfluences[1]=Math.max(0,fold-1);
  }
  if(!A){
   const draw=E(t,reach,release),take=E(t,release,release+.66);
   // Pull the gold towel out from under the violet one. The displaced
   // outer fold comes past the shelf lip before it drops under gravity.
   const slip=B?E(t,release-.10,release+.14):E(t,release-.25,release+.035),f=Math.max(0,Math.min(1,(t-release-.08)/.47));
   const crumple=E(t,land-.13,land+.21);
   const edge=extra.clone().add(V(.22*slip,0,(B?.23:.33)*slip));
   p.loose.position.copy(edge).lerp(dryTile,f);p.loose.position.y=mix(edge.y,dryTile.y,f*f);
   p.loose.scale.set(1+.24*crumple,thickness+1.32*crumple,1+.32*crumple);
   p.loose.rotation.set(.49*Math.sin(pi*f),-.34*f,-.18*Math.sin(pi*f));
   const held=local(actor,.17,.83,.29);
   p.linen.position.lerp(V(.59,.872,.069),draw).lerp(held,take);
   p.linen.rotation.x=.90*take;p.linen.rotation.z=-.14*take;
   if(B){
    // Pinch the near hem while kneeling on the dry side of the spill. After
    // release the lower fold contacts the tile first and the towel settles.
    const lower=E(t,17.82,18.93),fall=Math.max(0,Math.min(1,(t-18.99)/.36));
    const flatten=E(t,19.08,19.49);
    p.linen.rotation.x=mix(p.linen.rotation.x,1.10,lower)*(1-flatten);
    p.linen.rotation.z*=1-flatten;
    p.linen.scale.set(1+.20*flatten,thickness-.56*flatten,1+.25*flatten);
    const pinch=V(-.12,.030,.091);
    const grip=p.linen.localToWorld(pinch.clone());
    grip.lerp(V(-.31,.35,.105),lower);
    const offset=pinch.clone().multiply(p.linen.scale).applyQuaternion(p.linen.quaternion);
    p.linen.position.copy(grip.sub(offset)).lerp(V(-.31,.016,.34),fall);
    p.linen.position.y=mix(grip.y,.016,fall*fall);
    const low=new THREE.Box3().setFromObject(p.linen,true).min.y;
    p.linen.position.y+=Math.max(0,.017-low);
    const hem=point(p.linen,pinch.x,pinch.y,pinch.z);
    hand(actor,1,hem,span(t,reach-.49,reach+.06,18.99,19.13));
    // While she carries the towel its pinched corner follows her actual
    // fingertips, including where her moving shoulder reaches full extension.
    const carry=span(t,release,release+.30,18.86,18.99);
    p.linen.position.addScaledVector(VisitRig.palm(actor,1).sub(hem),carry);
   }else{
    // Draw the near hem forward into the aisle with the near hand. Keep
    // the cloth ahead of her shirt as it folds down and she turns away.
    const lift=E(t,release-.07,release+.34),pull=E(t,reach+.12,release+.29);
    p.linen.position.copy(fresh).add(V(-.086*pull,.078*lift,.43*pull));
    p.linen.quaternion.identity();
    const hang=E(t,release+.25,release+.97);
    const hem=V(-.14,.040,.075),pin=point(p.linen,hem.x,hem.y,hem.z);
    const carried=local(actor,-.23,.88,.325);
    const yaw=actor.root.rotation.y;
    p.linen.rotation.set(-1.19*hang,(yaw-pi/2)*hang,.11*hang,'YXZ');
    const offset=hem.clone().multiply(p.linen.scale).applyQuaternion(p.linen.quaternion);
    p.linen.position.copy(pin.lerp(carried,hang).sub(offset));
    // Lift above both handles, center the folded bundle over the opening,
    // then lower it straight down between the two walls of the gym bag.
    const orient=E(t,18.76,19.40),over=E(t,20.26,21.28),lower=E(t,21.37,22.15);
    p.linen.position.y+=.21*orient;
    const vertical=new THREE.Quaternion().setFromEuler(new THREE.Euler(-pi/2,pi,0,'YXZ'));
    p.linen.quaternion.slerp(vertical,orient);
    p.linen.scale.y*=1-.46*orient;
    const parcel=new THREE.Box3().setFromObject(p.linen,true),center=parcel.getCenter(V());
    const above=p.gymBag.position.clone().add(V(0,.505,0));
    above.y=mix(above.y,p.gymBag.position.y+.082+center.y-parcel.min.y,lower);
    p.linen.position.addScaledVector(above.sub(center),over);
    if(t>=18.5&&t<21.37){
     const edge=new THREE.Box3().setFromObject(p.linen,true),bag=p.gymBag.position;
     const dx=Math.max(0,bag.x-.225-edge.max.x,edge.min.x-bag.x-.225);
     const dz=Math.max(0,bag.z-.13-edge.max.z,edge.min.z-bag.z-.13);
     p.linen.position.y+=Math.max(0,bag.y+.343-edge.min.y)*(1-E(Math.hypot(dx,dz),0,.20));
    }
    const clearance=new THREE.Box3().setFromObject(p.linen,true);
    if(clearance.max.x>.434&&clearance.min.x<1.136&&clearance.max.z>-.596&&clearance.min.z<-.043){
     p.linen.position.y+=Math.max(0,.779-clearance.min.y);
    }
    hand(actor,0,point(p.linen,hem.x,hem.y,hem.z),span(t,reach-.49,reach+.06,22.12,22.49));
   }
   if(t>=reach&&t<release+.21){
    const gold=new THREE.Box3().setFromObject(p.linen,true),violet=new THREE.Box3().setFromObject(p.loose,true);
    if(gold.max.x>violet.min.x&&gold.min.x<violet.max.x&&gold.max.z>violet.min.z&&gold.min.z<violet.max.z){
     p.loose.position.y+=Math.max(0,gold.max.y+.001-violet.min.y);
    }
   }
  }
  p.striker.rotation.z=c==='C'?Math.sin(t*25)*span(t,13.1,13.23,13.87,14.18)*.69:0;
  const impact=20.45;
  const victim=track([0,2.64,.45,-78],[16.65,2.64,.45,-78],[19.15,1.78,.46,-87],[impact,A?.99:1.20,A?.56:.35,-84],[impact+.66,A?.85:1.02,.56,-56],[25,A?.85:1.02,.56,-56]);
  settle(guest,t,victim,impact,'knee');
  return [wet.position.clone(),A?m.position.clone():p.loose.position.clone()];
 }
 function garden(t,c){
  const A=c==='A',B=c==='B',impact=20.16;
  const creator=track([0,-.84,1.09,21],[3.9,-.84,1.09,21],[4.76,-.97,1.20,-60],[7.22,-2.62,1.66,-75],[8.4,-2.84,1.61,72],[25,-2.84,1.61,72]);
  walk(maker,t,creator,{look:.31*span(t,1.2,2.1,4.8,5.7)});
  const pour=span(t,.94,1.91,3.50,4.08);
  const grip=local(maker,mix(-.36,-.20,pour),mix(.84,1.03,pour),mix(.10,.30,pour));
  // Suspend the pouch from the apex of the cord. Its fabric hangs away from
  // Lina's left forearm. Her free hand lifts the base as the mouth turns over.
  p.sack.rotation.set(.05+.50*pour,maker.root.rotation.y,-1.72*pour,'YXZ');
  p.sack.position.copy(grip).sub(V(0,.358,0).applyQuaternion(p.sack.quaternion));
  hand(maker,0,grip);hand(maker,1,point(p.sack,.07,.025,.040),span(t,1.03,1.90,3.47,4.10));
  p.bagContents.scale.setScalar(1-E(t,1.84,2.48));p.bagContents.visible=t<2.47;
  const pass=track([0,-2.18,.78,86],[10,-2.18,.78,86],[14.9,-1.44,.76,86],[15.71,-1.26,.75,82],[16.34,-1.12,.73,76],[17.20,-1.06,.67,132],[18.2,-1.10,.64,103],[25,-1.10,.64,103]);
  const tidy=track([0,-2.18,.78,86],[9.2,-2.18,.78,86],[10.70,-1.37,1.61,49],[12.12,-.40,1.82,84],[13.4,.69,1.60,111],[14.60,1.02,.78,158],[15.52,1.04,1.07,164],[16.43,1.04,1.28,170],[17.51,.90,1.36,-64],[19.20,.48,1.54,-36],[21.00,.13,1.78,-129],[22,.10,1.77,-148],[25,.10,1.77,-148]);
  const play=track([0,-2.18,.78,86],[11.40,-2.18,.78,86],[13.35,-.28,.53,108],[14.55,.107,.35,80],[16.32,.107,.35,83],[17.30,.117,.28,100],[18.28,.117,.28,100],[19.63,-.08,.40,-27],[21,-.25,.90,-26],[25,-.25,.90,-26]);
  const crouch=B?.54*E(t,20.40,21.50):0;
  walk(actor,t,A?pass:B?tidy:play,{look:A?.10:.28,lean:(A?0:.11*span(t,13.9,14.6,17.8,18.3))+.13*crouch,crouch});
  const victim=track([0,3.01,1.04,-83],[16.25,3.01,1.04,-83],[19.07,2.10,1.04,-89],[impact,A?1.55:1.67,1.05,-84],[impact+.70,A?1.38:1.48,1.16,-52],[25,A?1.38:1.48,1.16,-52]);
  settle(guest,t,victim,impact,'knee');
  // An irregular fan spans the paving. Leave a channel for the single blue
  // runner and keep the small marbles out of both children's A footfalls.
  const spots=[[-.94,.78],[-.57,.55],[-.22,.68],[.12,.55],[.42,.68],[-.70,1.04],[-.36,1.16],[-.03,1.06],[.33,1.20],[.59,1.36],[-.64,1.38],[-.29,1.45],[.03,1.34],[.26,1.46]];
  const outlet=point(p.sack,0,.237,0);
  p.balls.forEach((o,i)=>{
   const start=1.82+(i%5)*.075+.018*Math.floor(i/5),r=i?.034+.004*(i%2):.062;
   const air=Math.min(1,Math.max(0,(t-start)/.43)),roll=E(t,start+.39,3.55+(i%4)*.14);
   const [x,z]=spots[i],u=.20*air+.80*roll;
   o.visible=t>=start;
   o.position.set(mix(outlet.x,x,u),mix(outlet.y,.007+r,air*air)+.068*Math.abs(Math.sin(pi*roll*2))*(1-roll),mix(outlet.z,z,u));
   if(c==='C'){
    const clear=E(t,9.6+(i%4)*.12,12.4+(i%4)*.12);o.position.x+=.10*clear;o.position.z+=clear*(1.91+.09*(i%3)-z);
   }else if(A&&!i){
    const u=Math.min(1,Math.max(0,(t-15.87)/(impact-15.87))),move=u*(1.40-.40*u);
    o.position.x+=2.32*move;o.position.z+=.27*move;o.rotation.z=-2.32*move/r;
    const after=E(t,impact,impact+.61);o.position.x-=.28*after;o.position.z+=.19*after;
   }
  });
  // The toy box's front corner (B) or Theo's palm (C) pushes the handle.
  // It slips over the edge first. The bristles slide free before falling;
  // the handle reaches the pavement first and the head settles after it.
  const push=A?0:E(t,14.89,15.68),release=A?0:E(t,15.68,15.96);
  const air=A?0:Math.max(0,Math.min(1,(t-15.94)/.39));
  const head=V(.40+.053*push+.19*release+.030*air,mix(.738,.061,air*air),.395+.143*push+.167*release+.009*air);
  const drop=.029+(A?0:.52*E(t,15.64,16.21));
  const vertical=-Math.min(drop,(head.y-.030)/1.09),yaw=mix(.004,.361,push);
  const flat=Math.sqrt(1-vertical*vertical),axis=V(Math.cos(yaw)*flat,vertical,Math.sin(yaw)*flat);
  // Keep the broad head flat across the top, with its narrow depth vertical.
  const across=V(-Math.sin(yaw),0,Math.cos(yaw)),normal=across.clone().cross(axis);
  p.broom.position.copy(head);p.broom.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(across,axis,normal));
  p.toyBox.position.set(1.14,.684,.20);
  p.ball.position.set(.643,.841,.13);
  if(B){
   const reach=E(t,14.12,14.80),pull=E(t,14.89,15.68);
   p.toyBox.position.z+=.026*reach+.28*pull;
   p.toyBox.position.y+=.14*E(t,15.25,15.88);
   const carry=E(t,15.62,16.50);
   p.toyBox.position.lerp(local(actor,0,.76,.31),carry);
   p.toyBox.rotation.y=mix(0,actor.root.rotation.y-pi,carry);
   grasp(actor,p.toyBox,[[.135,.181,.145],[-.135,.181,.145]],reach);
  }else{
   p.toyBox.rotation.set(0,0,0);
   if(!A){
    hand(actor,1,point(p.broom,0,.09,.046),span(t,14.15,14.88,15.43,15.83));
    const take=E(t,16.70,17.82);p.ball.position.lerp(local(actor,0,.94,.285),take);
    for(let side=0;side<2;side++){
     const offset=V(side?.111:-.111,-.016,-.047).applyAxisAngle(V(0,1,0),actor.root.rotation.y);
     hand(actor,side,p.ball.position.clone().add(offset),E(t,16.35,17.0));
    }
   }
  }
  return [A?p.balls[0].position.clone():point(p.broom,0,.87,0),A?p.balls[9].position.clone():p.toyBox.position.clone()];
 }
 const runs={wagon,blocks,shelf,picnic,puddle:hallway,steps:garden};
 return runs[id];
}
