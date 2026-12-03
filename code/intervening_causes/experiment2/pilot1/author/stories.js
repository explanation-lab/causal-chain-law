// Each take starts with the same Blender performance from the hazard creator.
// The other two children and all causal contacts are staged on the same clock as the captions.
function makeVisit({id,cast,props:p,node,V,ease:E,mix,rad,floor,walk,local,hand,grasp,keypos,stream}){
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
 function wagon(t,c){
  const A=c==='A',B=c==='B',cart=node('Red wagon'),home=cart.position.clone();
  const depart=A?14.1:B?10.3:9.6,arrive=A?19.72:B?17.35:12.85;
  const roll=E(t,depart,arrive),grass=A?0:E(t,B?15.6:10.05,arrive);
  if(t>8.2){
   const x=mix(home.x,A?3.34:B?4.06:-1.06,roll),z=mix(0,B?-1.58:-1.92,grass);
   keypos(cart,x,(floor(x-.56,z)+floor(x+.56,z))/2,z);
   cart.rotation.set(0,grass*.23,Math.atan2(floor(x+.56,z)-floor(x-.56,z),1.12));
   cart.children.filter(o=>o.name.startsWith('Wheel')).forEach(o=>o.rotation.z-=(x-home.x)/.272);
  }
  // All three takes begin with Maya on the lower path. She stays put in B
  // until the oncoming wagon reaches the last part of the hill.
  const bottom=[3.75,.04,-72];
  const approach=track([0,...bottom],[1.7,...bottom],[9,-2.2,.65,-82],[12.2,-3.78,.69,-79],[13.03,-4.30,.23,-98],[13.57,-4.28,-.03,63],[14.1,-3.94,-.055,96],[15.15,-3.67,.37,73],[18,-2.65,.74,76],[25,-2.65,.74,76]);
  const dodge=track([0,...bottom],[13.92,...bottom],[14.27,3.79,.07,27],[14.85,4.01,.44,35],[15.57,4.52,1.09,44],[16.45,5.32,1.44,65],[17.13,5.64,1.49,80],[18.2,5.65,1.49,-64],[25,5.65,1.49,-64]);
  const waterFlowers=track([0,...bottom],[12.95,...bottom],[14.82,4.06,-.04,126],[16.23,4.04,-.03,124],[19.08,4.04,-.03,124],[20.26,3.60,-.43,62],[25,3.60,-.43,62]);
  const route=A?approach:B?dodge:waterFlowers;
  walk(actor,t,route,{lean:B?.19*span(t,14.1,14.7,16.45,17.15):0,look:B?-.07*span(t,10.65,11.5,14.1,14.65):.10,headTurn:B?-.20*span(t,12.15,13,14.8,15.5):0});
  const tilt=B?(.39+.16*Math.sin(15*t))*span(t,14.65,15.01,16.25,16.7):.98*span(t,15.3,16.38,17.7,18.6);
  drink(actor,A?0:tilt);
  if(A){
   p.jug.position.copy(local(actor,.20,.45,.20));p.jug.rotation.set(0,0,0);
   // Carry the pail by its bail. The pail's side grazes the tow bar.
   hand(actor,1,point(p.jug,0,.49,0));hand(actor,0,local(actor,-.24,.73,.02));
  }
  const spill=V(4.58,floor(4.58,.75)+.024,.75);
  liquid(t,A?29:B?15.13:16.12,A?31:B?16.63:18.05,spill,1.42);
  if(B)p.stream.visible=false;
  p.spray.forEach((drop,i)=>{
   const start=14.70+i*.060,age=t-start,duration=.43+.055*(i%3);drop.visible=B&&age>=0&&age<duration;
   if(!drop.visible)return;
   const source=VisitRig.path(start,dodge),v=age/duration,dx=.28+.20*Math.sin(2.13*i),dz=-.30+.29*Math.cos(2.72*i);
   drop.position.set(source.x+.20+v*dx,mix(floor(source.x,source.z)+1.02,floor(source.x+dx,source.z+dz)+.034,v*v)+.18*Math.sin(pi*v),source.z+.29+v*dz);
  });
  // Two short sloshes leave the moving rim as her feet change direction.
  const burst=B?span(t,14.78,14.98,15.19,15.46)+span(t,15.48,15.68,15.92,16.20):0;
  const rim=point(p.jug,.155,.30,.035),splash=V(rim.x+.24,floor(rim.x+.24,rim.z-.36)+.024,rim.z-.36);
  function arc(u){const pt=rim.clone().lerp(splash,u);pt.y=mix(rim.y,splash.y,u*u)+.07*Math.sin(pi*u);return pt;}
  for(let i=0;i<p.slosh.length;i++)stream(p.slosh[i],arc(i/5),arc((i+1)/5),burst);
  const at=A?19.72:21.05;
  const victim=track([0,6.30,.72,-85],[A?14.4:17.63,6.30,.72,-85],[at-.55,A?4.50:4.95,.73,-84],[at,A?4.26:4.63,.74,-78],[at+.76,A?4.49:4.77,.96,-49],[25,A?4.49:4.77,.96,-49]);
  settle(guest,t,victim,at,'knee');
  return [cart.position.clone(),spill];
 }
 function blocks(t,c){
  const A=c==='A',B=c==='B',table=node('Activity table assembly');
  const tray=track([0,-2.65,.71,84],[7.5,-2.65,.71,84],[11.5,-1.10,.61,82],[13.2,-.27,.49,85],[15,-.10,.47,107],[25,-.10,.47,107]);
  const steady=track([0,-2.65,.71,84],[7.5,-2.65,.71,84],[11.3,-1.14,.42,95],[13.2,-.43,.22,83],[14.6,-.29,.195,85],[25,-.29,.195,85]);
  const carry=track([0,-2.65,.71,84],[8.3,-2.65,.71,84],[12,-1.54,.64,89],[16.6,.03,.53,92],[17.25,.14,.52,89],[18.56,.23,.40,106],[25,.23,.40,106]);
  walk(actor,t,A?tray:B?steady:carry,{look:B?-.23*span(t,11.8,12.7,19,22):.12,lean:B?.07*E(t,12.7,14.4):0});
  const v=track([0,3.39,1.12,-87],[13.8,3.39,1.12,-87],[17.4,A?1.28:2.34,.62,-84],[19.78,A?.82:1.63,.56,-83],[20.45,A?.85:1.50,.70,-50],[25,A?.85:1.50,.70,-50]);
  settle(guest,t,v,A?18.45:19.78,A?'stand':'knee');
  const shake=A?span(t,13.18,13.42,13.42,14.14):0;
  table.position.x+=.065*shake;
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
  }else{
   const air=Math.min(1,(t-start)/.43),q=Math.max(0,Math.min(1,(t-land)/(19.62-land)));
   const run=.11*air+.89*q*(1.64-.64*q);
   mat.position.set(origin.x+dx*run,mix(origin.y,.149,air*air),origin.z+dz*run);
   mat.rotation.set((run*length)/.138,axisYaw,0,'YXZ');
  }
  const grip=A?1:1-E(t,start-.1,start+.05);
  grasp(actor,mat,[[-.18,0,.03],[.18,0,.03]],grip);
  const fallStart=A?15.25:B?11.78:10.8;
  for(let j=0;j<8;j++){
   const o=node('Tower block '+(j+1));if(t<9)continue;
   const orig=o.position.clone(),tilt=E(t,fallStart,fallStart+1.5),height=j/7;
   if(B){
    const pivot=V(.10,1.00,-.10),angle=.36*tilt*E(j,1,4);
    const x=orig.x-pivot.x,y=orig.y-pivot.y;
    o.position.set(pivot.x+x*Math.cos(angle)-y*Math.sin(angle),pivot.y+x*Math.sin(angle)+y*Math.cos(angle),orig.z+.09*tilt*height);
    o.rotation.z+=angle;continue;
   }
   if(j<3)continue;
   const onset=(A?16.78:10.9)+(7-j)*.065,tip=E(t,onset,onset+.53),flight=E(t,onset+.42,A?18.46:12.35);
   const hit=point(guest.legs[0][1],-.055,0,.06);
   const dest=A&&j===7?hit:V(A?.38+.12*j:.80+.04*(j%2),A?.10:.16+(j-3)*.047,A?.60-.13*(j%3):-.64);
   const position=orig.clone().lerp(dest,flight);position.y=mix(orig.y,dest.y,flight*flight);
   o.position.copy(position);o.position.x+=tilt*height*.09+Math.sin(pi*flight)*.08;
   o.rotation.z-=height*(tip*.50+flight*(1.22+.19*(j%3)));
   if(A&&j===7){const land=E(t,18.47,19.05);o.position.lerp(V(1.10,.087,.73),land);}
  }
  if(B){for(const [j,idx] of [[0,4],[1,3]]){
   const o=node('Tower block '+idx);hand(actor,j,point(o,-.075,j?.025:-.02,.09),E(t,j?13.92:13.28,j?14.5:14.0));
  }}
  return [node('Tower block 7').position.clone(),mat.position.clone()];
 }
 function shelf(t,c){
  const A=c==='A',B=c==='B',cart=node('Rolling book cart'),box=node('Overhanging box'),shelf=node('Freestanding shelf');
  const impact=A?18.59:18.86;
  guest.root.position.set(1.98,-.525,.94);guest.root.rotation.y=-.87;
  guest.head.rotation.x+=.23*span(t,impact-.08,impact+.26,impact+.8,impact+1.65)+.12*E(t,impact,impact+1);
  guest.root.updateMatrixWorld(true);
  const shoe=point(guest.legs[0][2],0,-.035,.132);
  // Angle the cart away from the falling parcel, then straighten it on the
  // rug. The near front caster, rather than the middle of the cart, meets the toe.
  const endX=shoe.x-.31,endZ=shoe.z-.20;
  const route=A?track([0,-3.38,.18,90],[10.5,-3.38,.18,90],[14.4,-2.59,.17,90],[17.75,-1.25,.15,90],[18.08,-1.32,.15,90],[18.82,-1.39,.16,90],[25,-1.39,.16,90]):
   B?track([0,-3.38,.18,90],[8.8,-3.38,.18,90],[12.0,-.25,.28,90],[13.77,.42,.265,90],[14.25,.48,.28,79],[15.35,.55,.51,41],[16.35,.63,endZ-.11,62],[17.65,.74,endZ-.013,83],[impact,endX,endZ,90],[impact+.67,endX+.22,endZ,90],[25,endX+.22,endZ,90]):
   track([0,-3.38,.18,90],[8.8,-3.38,.18,90],[13,-.21,.28,90],[14.55,-.19,.28,90],[15.65,-.19,.28,90],[16.65,.32,.45,63],[17.65,.74,endZ-.013,83],[impact,endX,endZ,90],[impact+.67,endX+.22,endZ,90],[25,endX+.22,endZ,90]);
  const routeAt=VisitRig.path(t,route);
  let i=1;while(i<route.length-1&&t>route[i][0])i++;
  const yaw=rad(mix(route[i-1][3],route[i][3],E(t,route[i-1][0],route[i][0])));
  // Follow the moving handle while walking and steering, including the pivot.
  const walker=route.map(([time,x,z,h])=>[time,x-.64*Math.sin(rad(h)),z-.64*Math.cos(rad(h)),h]);
  walk(actor,t,walker,{headTurn:B?-.43*span(t,12.8,13.6,14.9,16.3):0,look:B?-.36*span(t,12.7,13.6,14.7,15.8):.06});
  cart.scale.setScalar(1);cart.rotation.set(0,yaw-pi/2,0);
  const overToe=!A?span(t,impact-.25,impact+.05,impact+.34,impact+.62):0;
  keypos(cart,routeAt.x,.012+.052*overToe,routeAt.z);cart.rotateZ(.037*overToe);
  grasp(actor,cart,[[-.39,.88,-.15],[-.39,.88,.15]]);
  const books=cart.children.filter(o=>o.name.startsWith('Library_book'));
  books.forEach((o,j)=>o.visible=A||B||j===0&&t<14.4);
  p.lastBook.visible=!A&&!B&&t>=14.4;
  if(p.lastBook.visible){
   const k=E(t,14.4,15.58),here=point(cart,-.21,.77,0),there=V(-.24,1.30,-.05);
   p.lastBook.position.copy(here.lerp(there,k));p.lastBook.rotation.set(0,0,0);
   hand(actor,0,p.lastBook.position.clone(),span(t,14.25,14.7,15.58,15.98));
  }
  const hit=17.75;
  if(A){
   // A single impact at the left upright, with a small damped rebound.
   const dt=t-hit;
   shelf.rotation.z=dt>=0?-.030*Math.sin(11*dt)*Math.exp(-5*dt):0;
  }
  if(t>9){
   const origin=box.position.clone(),start=A?hit:B?13.0:10.68;
   const release=A?18.00:B?15.10:11.57,land=A?impact:release+.56;
   const tip=E(t,start,release),fall=Math.max(0,Math.min(1,(t-release)/(land-release)));
   const dest=A?shoe.clone().add(V(.015,.442,0)):V(1.28,.448,.055);
   // Rotate around the outboard bottom edge until there is no support.
   const angle=(A?.42:.51)*tip;
   box.position.x=origin.x+.17*(1-Math.cos(angle))+.17*Math.sin(angle);
   box.position.y=origin.y+.17*Math.sin(angle)-.17*(1-Math.cos(angle));
   box.position.lerp(dest,fall);box.position.y=mix(origin.y+.17*Math.sin(angle)-.17*(1-Math.cos(angle)),dest.y,fall*fall);
   box.rotation.z=-angle-.79*fall;
   if(A){
    const settle=E(t,impact,impact+.47);box.position.lerp(V(shoe.x-.23,.344,shoe.z+.15),settle);box.rotation.z=mix(box.rotation.z,-pi/2,settle);
   }
  }
  const withdrawal=E(t,impact+.57,impact+1.24);
  guest.legs[0][0].rotation.y+=.10*withdrawal;guest.legs[0][1].rotation.x+=.10*withdrawal;
  guest.root.updateMatrixWorld(true);
  return [box.position.clone(),shoe,cart.position.clone()];
 }
 function picnic(t,c){
  const A=c==='A',B=c==='B',basket=node("Ava's wicker picnic basket"),table=node('Picnic table assembly');
  // Ava sets the basket at the near end of the bare table. Translate her
  // authored carry with it so the handle stays in her original grip.
  maker.root.position.z+=.43;maker.root.updateMatrixWorld(true);basket.position.z+=.43;
  const route=track([0,-2.73,.79,85],[7,-2.73,.79,85],[11.7,-1.03,.67,87],[14.6,.04,.54,90],[15.65,.23,.48,100],[17.0,.29,.46,107],[18.25,.47,.39,131],[19.4,.50,.50,84],[25,.50,.50,84]);
  walk(actor,t,route,{look:.22*E(t,12.7,14.3),lean:(B?.22:.10)*span(t,14.65,15.56,18.33,19.4),crouch:B?.32*span(t,15.08,15.8,18.33,19.4):0});
  const path=track([0,2.92,.16,-82],[7.25,2.92,.16,-82],[13.9,1.17,.15,-86],[16.48,1.11,.145,-86],[18.30,1.055,.16,A?-75:0],[18.79,A?1.04:1.12,A?.19:.65,A?-66:-14],[19.35,A?1.07:.91,A?.23:.99,A?-49:-67],[20.12,A?1.06:.46,A?.25:1.04,A?-49:-80],[20.87,A?1.29:.30,A?.39:1.12,A?-25:-52],[25,A?1.29:.30,A?.39:1.12,A?-25:-52]);
  const impact=A?18.62:20.12;settle(guest,t,path,impact,'seat');
  const single=E(t,13.05,14.55);
  p.jug.position.copy(local(actor,0,.82,.33)).lerp(actor.root.position.clone().add(V(-.085,.84,.275)),single);
  const tipping=A?0:(B?.88:1.0)*span(t,B?15.82:15.52,B?16.23:16.31,17.54,18.29);
  p.jug.rotation.set(.11,0,-tipping);
  if(A)p.jug.position.lerp(V(.20,.768,.22),E(t,14.61,16.25));
  if(!A&&!B){
   const pour=span(t,14.65,15.65,17.71,18.55);
   p.jug.position.lerp(V(.12,.982,.32),pour);
  }
  // Grip the pitcher by the handle on the camera side. The other palm
  // remains free to meet the wicker rim over Zoe's approaching knee.
  p.jug.rotation.y=1.68;
  if(!A)p.jug.rotation.z=tipping;
  grasp(actor,p.jug,[[.20,.18,.015],[-.13,.19,.02]],A?1-E(t,16.15,16.45):1);
  const jolt=A?span(t,17.57,17.67,17.68,18.03):0;
  table.position.x+=.045*jolt;
  if(A)hand(actor,1,V(.45,.78,.31),span(t,17.02,17.58,17.80,18.25));
  if(t>9){
   const origin=basket.position.clone(),start=A?17.59:B?14.57:10.68;
   const tip=E(t,start,start+(A?.46:B?1.04:.73));
   const edge=origin.clone().add(V(.12*tip,-.044*tip,.028*tip));
   basket.position.copy(edge);basket.rotation.set(0,0,-.51*tip);
   const bench=V(.735,.539,-.066);
   if(B){
    const drop=E(t,15.61,15.96),set=E(t,16.38,18.10);
    const caught=V(.715,.765,.112);
    basket.position.lerp(caught,drop).lerp(bench,set);
    basket.rotation.z=mix(-.51*tip,-.58,drop)*(1-set);
    // Finn brings his palm under the wicker rim before its short fall
    // finishes and supports it continuously down onto the bench.
    hand(actor,1,point(basket,-.145,.14,.140),span(t,14.85,15.72,18.13,18.70));
   }else{
    const startFall=A?18.05:11.41,end=A?impact:11.83;
    const f=Math.max(0,Math.min(1,(t-startFall)/(end-startFall)));
    const knee=point(guest.legs[0][1],0,.045,-.04);
    const dest=A?knee:bench;
    basket.position.lerp(dest,f);basket.position.y=mix(edge.y,dest.y,f*f);
    basket.rotation.z-=.37*f;
    if(A){const after=E(t,impact,impact+.64);basket.position.lerp(V(.68,.17,.16),after);basket.rotation.z*=1-after;}
    else basket.rotation.z*=1-E(t,end,end+.19);
   }
  }
  const dst=V(.36,.034,.93);
  liquid(t,A?30:B?16.04:16.16,A?32:17.80,dst,.96);p.wet.scale.z*=.77;
  return [basket.position.clone(),dst];
 }
 function hallway(t,c){
  const A=c==='A',B=c==='B',wet=node('Wet floor');
  // Omar turns toward the lockers before passing behind the towel shelf.
  // His path also stays in front of the bottle resting along the far wall.
  if(t>5.05)walk(maker,t,track([0,-.28,-.40,-12],[5.05,-.28,-.40,-12],[5.57,-.24,-.78,163],[6.28,.16,-1.25,112],[7.97,1.65,-1.37,91],[8.80,2.25,-1.35,85],[9.54,2.25,-1.35,-34],[25,2.25,-1.35,-34]));
  const initial=[-1.53,.54,84];
  const mopWalk=track([0,...initial],[8.5,...initial],[11.25,-.98,.82,103],[14.25,-.61,.98,117],[16.8,-.31,1.09,114],[25,-.31,1.09,114]);
  const goForTowel=track([0,...initial],[8.7,...initial],[9.65,-1.42,-.085,112],[10.77,-.85,-.13,104],[11.59,-.62,-.44,124],[13.3,.11,-.69,70],[15.1,.34,-.02,102],[16.42,.34,-.02,108],[17.63,.19,-.14,-56],[18.8,-.27,-.11,-12],[19.95,-.41,.13,0],[25,-.41,.13,0]);
  const gym=track([0,...initial],[7.7,...initial],[9.4,-.98,.82,114],[11.4,-.85,.87,118],[13,-1.48,.49,-78],[14.1,-1.40,-.085,111],[14.77,-.84,-.13,102],[15.23,-.61,-.42,124],[16.4,.33,-.01,102],[17.83,.34,-.02,106],[19.54,-.40,-.25,-96],[20.95,-1.055,-.12,-149],[25,-1.055,-.12,-149]);
  const reach=B?15.1:16.55,release=reach+.65,land=release+.55;
  walk(actor,t,A?mopWalk:B?goForTowel:gym,{look:A?.30:.26,lean:.13*(A?1:span(t,reach-.50,reach+.2,reach+1.5,reach+2.4)),crouch:B?.38*span(t,17.75,18.45,19.12,19.77):0});
  const m=p.mop,sweeping=A?span(t,9.6,11.2,16.2,17.0):B?0:span(t,8.8,9.7,11.4,12.0);
  const head=local(actor,.07,0,.39+.11*Math.sin(4.7*t)*sweeping);
  head.y=.024;
  const upright=local(actor,-.06,1.20,.19);
  const parked=B?E(t,8.95,9.74):A?0:E(t,13.22,14.03);
  head.lerp(V(-1.67,.025,-.29),parked);
  upright.lerp(V(-1.67,1.20,-.405),parked);
  m.position.copy(head);m.quaternion.setFromUnitVectors(V(0,1,0),upright.sub(head).normalize());
  grasp(actor,m,[[0,1.0,0],[0,.83,0]],1-parked);
  const spread=A?E(t,11.4,16.35):0,clean=c==='C'?E(t,9.36,11.98):0;
  const k=(.008+.992*E(t,1.2,3.35))*(1-clean);
  wet.visible=k>.008;wet.scale.set(k*(.54+.51*spread),k,k*(.55+.25*spread));
  wet.position.set(-.26+.83*spread,.012,.25+.22*spread);
  const fresh=V(.74,.838,-.185),extra=V(.89,.872,-.112),dryTile=V(1.04,.020,.33);
  p.linen.position.copy(fresh);p.loose.position.copy(extra);p.linen.rotation.set(0,0,0);p.loose.rotation.set(0,0,0);
  p.loose.scale.set(1,1,1);p.linen.scale.set(1,1,1);
  if(!A){
   const draw=E(t,reach,release),take=E(t,release,release+.66);
   // Pull the gold towel out from under the violet one. The displaced
   // outer fold comes past the shelf lip before it drops under gravity.
   const slip=E(t,release-.10,release+.14),f=Math.max(0,Math.min(1,(t-release-.08)/.47));
   const crumple=E(t,land-.13,land+.21);
   const edge=extra.clone().add(V(.058*slip,0,.21*slip));
   p.loose.position.copy(edge).lerp(dryTile,f);p.loose.position.y=mix(edge.y,dryTile.y,f*f);
   p.loose.scale.set(1+.24*crumple,1+1.32*crumple,1+.32*crumple);
   p.loose.rotation.set(.49*Math.sin(pi*f),-.34*f,-.18*Math.sin(pi*f));
   const held=local(actor,.17,.83,.29);
   p.linen.position.lerp(V(.59,.872,.069),draw).lerp(held,take);
   p.linen.rotation.x=.90*take;p.linen.rotation.z=-.14*take;
   const laying=B?E(t,18.12,19.18):0;
   p.linen.position.lerp(V(-.36,.021,.32),laying*laying);p.linen.rotation.x*=1-laying;
   p.linen.scale.set(1+.37*laying,1,1+.41*laying);
   const pack=c==='C'?E(t,20.9,22.16):0;
   p.linen.position.lerp(V(-1.22,.58,-.52),pack);p.linen.rotation.x*=1-.60*pack;p.linen.scale.x*=1-.37*pack;
   hand(actor,1,point(p.linen,-.10,.03,.02),span(t,reach-.49,reach+.06,B?18.54:21.90,B?19.02:22.36));
  }
  p.striker.rotation.z=c==='C'?Math.sin(t*25)*span(t,13.1,13.23,13.87,14.18)*.69:0;
  const impact=20.45;
  const victim=track([0,2.64,.45,-78],[16.65,2.64,.45,-78],[19.15,1.78,.46,-87],[impact,A?.99:1.20,A?.56:.35,-84],[impact+.66,A?.85:1.02,.56,-56],[25,A?.85:1.02,.56,-56]);
  settle(guest,t,victim,impact,'knee');
  return [wet.position.clone(),A?m.position.clone():p.loose.position.clone()];
 }
 function garden(t,c){
  const A=c==='A',B=c==='B';
  const creator=track([0,-.84,1.09,21],[3.9,-.84,1.09,21],[4.76,-.97,1.20,-60],[7.22,-2.62,1.66,-75],[8.4,-2.84,1.61,72],[25,-2.84,1.61,72]);
  walk(maker,t,creator,{look:.31*span(t,1.7,2.4,4.8,5.7)});
  p.sack.position.copy(local(maker,.18,.84,.29));p.sack.rotation.set(.15,0,1.75*span(t,1.24,2.4,3.18,3.95));
  hand(maker,1,point(p.sack,.05,.095,0));
  const meet=15.71,impact=20.16;
  const pass=track([0,-2.18,.78,86],[10,-2.18,.78,86],[14.9,-1.44,.76,86],[meet,-1.26,.75,82],[16.34,-1.12,.73,76],[17.20,-1.06,.67,132],[18.2,-1.10,.64,103],[25,-1.10,.64,103]);
  const work=track([0,-2.18,.78,86],[9.4,-2.18,.78,86],[12.8,-.26,.79,88],[14.2,.78,.72,154],[15.4,.89,.64,141],[16.85,.86,.68,164],[18.04,.80,.71,165],[19.2,.70,.77,B?-57:4],[20.55,B?-.04:.70,B?.91:.77,B?-40:7],[25,B?-.04:.70,B?.91:.77,B?-40:7]);
  const bend=B?.69*E(t,19.2,20.58):0;
  walk(actor,t,A?pass:work,{look:A?.09:.24,lean:.12*bend,crouch:bend});
  const victim=track([0,3.01,1.04,-83],[16.25,3.01,1.04,-83],[19.07,2.10,1.04,-89],[impact,A?1.55:1.67,1.05,-84],[impact+.70,A?1.38:1.48,1.16,-52],[25,A?1.38:1.48,1.16,-52]);
  settle(guest,t,victim,impact,'knee');
  const outlet=point(p.sack,0,.23,0);
  for(const [i,o] of p.balls.entries()){
   const start=1.77+(i%5)*.067,fall=E(t,start,start+.46),drift=E(t,start+.36,3.93+(i%4)*.11);
   // The single outlier lies on the outside of the cluster. Both children's
   // stride lines stay clear of every other marble throughout the visit.
   const x=i?-.55+.077*(i%4):-.94,z=i?1.16+.071*Math.floor((i-1)/4):.78,r=i?.037:.062;
   o.visible=t>=start;o.position.set(mix(outlet.x,x,drift),mix(outlet.y,r,fall*fall)+.041*Math.abs(Math.sin(2*pi*drift))*(1-drift),mix(outlet.z,z,drift));
   if(c==='C'){const clear=E(t,9.6+(i%4)*.12,12.4+(i%4)*.12);o.position.x+=.10*clear;o.position.z+=clear*(2.12-z+.05*Math.sin(i));}
   if(A&&!i){
    const toeContact=15.87,u=Math.min(1,Math.max(0,(t-toeContact)/(impact-toeContact))),roll=u*(1.40-.40*u);
    o.position.x+=2.32*roll;o.position.z+=.27*roll;o.rotation.z=-2.32*roll/r;
    const after=E(t,impact,impact+.61);o.position.x-=.28*after;o.position.z+=.19*after;
   }
  }
  // A broom lies across the front of the bench. The two goals behind it
  // stay in view, and the child reaches for just one of them.
  const broom=p.broom,head=V(.24,.744,.36),axis=V(1,0,0);
  const lift=!A?E(t,13.42,15.37):0,tip=!A?Math.min(1,Math.max(0,(t-16.21)/.77)):0;
  head.lerp(V(1.16,.055,.49),lift);
  head.y+=.19*Math.sin(pi*lift);
  const incline=lift*1.48,down=tip*tip*1.599;
  axis.set(Math.cos(incline)*(1-tip)+.43*Math.sin(down),Math.sin(incline)*Math.cos(down),Math.sin(down)).normalize();
  broom.position.copy(head);broom.quaternion.setFromUnitVectors(V(0,1,0),axis);
  if(!A){
   const weight=span(t,13.04,13.72,15.75,16.10);
   grasp(actor,broom,[[0,.51,0],[0,.75,0]],weight);
  }
  p.pan.position.set(.52,.699,.15);p.ball.position.set(.98,.879,.07);
  if(!A){
   const goal=B?p.pan:p.ball,take=E(t,17.20,18.38);
   goal.position.lerp(local(actor,.12,.90,.28),take);
   if(B)goal.position.lerp(V(-.25,.048,1.18),E(t,19.54,20.85));
   hand(actor,1,point(goal,0,B?.15:0,.04),E(t,16.9,17.66));
  }
  return [A?p.balls[0].position.clone():point(broom,0,.78,0),A?p.balls[6].position.clone():p.pan.position.clone()];
 }
 const runs={wagon,blocks,shelf,picnic,puddle:hallway,steps:garden};
 return runs[id];
}
