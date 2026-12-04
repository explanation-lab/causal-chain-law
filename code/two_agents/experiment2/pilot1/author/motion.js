// Deterministic studio clock. The first, second and terminal contacts are
// shared with the recording captions, reviewer chapters, and replay clock.
window.sceneReady=(async()=>{
 const {T,scene,camera,renderer,ctx,id,V}=stage,p=buildProps(stage);
 const {pose,support}=VisitRig;
 const bindings={Maya:['orchard','Maya'],Ben:['shelf','Ben'],Leo:['orchard','Leo'],Sam:['orchard','Sam'],Nina:['shelf','Tess'],John:['puddle','Max'],Nora:['blocks','Nora'],June:['blocks','June'],Ava:['picnic','Ava'],Zoe:['picnic','Zoe'],Lina:['steps','Lina'],Milo:['steps','Milo']};
 const loader=new SchoolGLTFLoader(),models=new Map();
 async function actor(name){
  const [file,rig]=bindings[name];if(!models.has(file))models.set(file,loader.loadAsync('../../../../intervening_causes/experiment1/pilot2/author/'+file+'.glb'));
  const model=await models.get(file),root=model.scene.getObjectByName(rig);root.scale.setScalar(1);scene.add(root);root.updateMatrixWorld(true);
  root.traverse(o=>{if(o.isMesh)o.castShadow=o.receiveShadow=true;if(/phone|book|scraped.knee|reacting.mouth/i.test(o.name))o.visible=false;});
  const person=VisitRig.character(rig,root);person.name=name;return person;
 }
 const [a,b]=await Promise.all(ctx.cast.map(actor)),plate=portraitPlate(renderer,scene);
 const clamp=x=>Math.max(0,Math.min(1,x)),mix=(a,b,k)=>a+(b-a)*k,raw=(t,l,h)=>clamp((t-l)/(h-l));
 const e=(t,l,h)=>{const u=raw(t,l,h);return u*u*(3-2*u);};
 const seq=(t,keys)=>{let i=1;while(i<keys.length-1&&t>keys[i][0])i++;return mix(keys[i-1][1],keys[i][1],e(t,keys[i-1][0],keys[i][0]));};
 const at=(x,z)=>({x,z}),plans=new Map();
 function path(t,points,facing,end=22.5){
  const loc=VisitRig.path(t,points);
  loc.route=points;loc.facing=facing;loc.end=end;
  return loc;
 }
 function aim(w,loc,opt={}){
  const heading=t=>Array.isArray(loc.facing)?seq(t,loc.facing):loc.facing??opt.yaw??0;
  const yaw=heading(clock);
  pose(w,loc,clock,{...opt,yaw});
  if(!loc.route||opt.sitting)return;
  const weight=1-e(opt.fall||0,0,.64);
  if(!weight)return;
  const key=JSON.stringify([loc.route,loc.facing??yaw,loc.end]);
  if(!plans.has(key))plans.set(key,MapleWalk.plan(t=>({loc:VisitRig.path(t,loc.route),opt:{yaw:heading(t)}}),0,loc.end));
  const feet=plans.get(key)(clock);
  const floor=(x)=>id==='wagon'&&w===a?slope(x):opt.surface||0;
  feet.forEach((f,j)=>{f.y=floor(f.x)+w.soles[j].offset+f.lift;});
  VisitRig.supportFeet(w,feet,yaw,weight,!!opt.crouch);
  const stride=(feet[1].x-feet[0].x)*Math.sin(yaw)+(feet[1].z-feet[0].z)*Math.cos(yaw);
  for(let j=0;j<2;j++)w.arms[j][0].rotation.x+=(j?1:-1)*.49*stride*weight;
  w.root.updateMatrixWorld(true);
 }
 let clock=0,referenceWidth=renderer.domElement.width;
 function stream(i,from,to,strength,r=.027){
  const o=p.streams[i];o.visible=strength>.005;if(!o.visible)return;
  const lip=from.clone().lerp(to,.53);lip.y=from.y-.07*(from.y-to.y);
  const curve=new T.QuadraticBezierCurve3(from,lip,to);
  o.geometry.dispose();o.geometry=new T.TubeGeometry(curve,9,r*Math.sqrt(strength),7,false);
 }
 function world(o,x,y,z){return o.localToWorld(V(x,y,z));}
 function held(w,side,o,x,y,z,weight){support(w,side,world(o,x,y,z),weight,true);}
 function limp(w,k){
  if(k<=0)return;
  const knee=w.legs[1][1].localToWorld(V(.025,.012,.061));
  support(w,1,knee,k,true);
 }
 function fallen(w,loc,baseYaw,ground,amount,slip=0){
  aim(w,loc,{yaw:baseYaw,fall:amount,slip,look:.40*amount+.12,lean:.13*amount,surface:ground});
  limp(w,e(amount,.70,1));
 }
 const tipping=['cart','bridge','lunch'].includes(id)?tippingContact(id,{cart:.52,bridge:.58,lunch:.334}[id]):null;
 const slope=x=>.12+Math.max(0,1.4-x)*.30/5.4;
 function roll(t,k,long,different){
  const wagon=id==='wagon',z=wagon?(different?-.48:.23):(different?-.24:.67);
  const track=OrchardStory.orchardTrack,xs=wagon?track.starts:[-2.16,-.65,.73];

  const arrive=different?k.terminal:k.fall;
  const finish=wagon?(different?track.deck:track.shin):(different?1.55:1.394);
  const gapSize=wagon?track.gap:.825, speed=wagon?k.firstSpeed:.85;
  // A push accelerates the first cart. At each bumper contact the next cart
  // inherits rolling speed immediately; the cart behind it comes to rest.
  function leading(start,from,to){
   const dt=Math.max(0,t-start),ramp=wagon?track.ramp:.32;
   const distance=(dt<ramp?dt*dt/(2*ramp):dt-ramp/2)*speed;
   return Math.min(to,from+distance);
  }
  const travel=long?[
   leading(k.release,xs[0],xs[1]-gapSize),
   mix(xs[1],xs[2]-gapSize,raw(t,k.first,k.second)),
   mix(xs[2],finish,raw(t,k.second,arrive))]:
   [leading(k.release,xs[0],finish),xs[1],xs[2]];
  if(wagon&&different&&t>k.terminal){
   // The load rolls onto the level board before the board gives way.
   const dt=Math.min(t,k.fall)-k.terminal,span=k.fall-k.terminal;
   travel[long?2:0]=track.deck+k.lastSpeed*dt+(.21-k.lastSpeed)*dt*dt/(2*span);
  }
  const breakAmt=wagon&&different?e(t,k.fall,k.fall+.28):0;
  if(wagon)p.planks.forEach((board,i)=>{board.rotation.x=(i===0?.30:-.26)*breakAmt;});
  p.row.forEach((o,i)=>{
   const active=long||i===0,x=travel[i],zz=active?z:-1.42;
   const left=slope(x-.25),right=slope(x+.25);
   const angle=wagon?Math.atan2(right-left,.5):0;
   o.rotation.set(0,0,angle);
   const floor=wagon?(left+right)/2+.185*(1/Math.cos(angle)-1):.004;
   o.position.set(x,floor,zz);
   if(wagon&&active&&i===(long?2:0)&&breakAmt){
    const board=p.planks[0];
    o.position.copy(world(board,x-board.position.x,0,z-board.position.z));
    o.rotation.x=board.rotation.x;
   }
   o.userData.wheels.forEach(w=>w.rotation.z=-(x-xs[i])/(wagon?.185:.135));
  });
  const clearSide=wagon?Math.min(.23,z+.28):z-.64;
  const x0=xs[0];
  const ownerLocation=path(t,[[0,x0-.81,z+.05],[2.1,x0-.81,z+.05],[4.50,x0-.59,z+.045],[k.release-.3,x0-.59,z+.045],[k.release+.38,x0-.47,z+.045],[k.release+.66,x0-.47,z+.045],[k.release+2.35,x0-1.21,clearSide],[25,x0-1.21,clearSide]],[[0,1.49],[k.release+.45,1.49],[k.release+1.0,-1.30],[k.release+2.36,-1.30],[k.release+2.92,.99]]);
  aim(a,ownerLocation,{yaw:mix(1.50,.66,e(t,k.release+2,k.release+4)),lean:.16*(1-e(t,k.release+.2,k.release+.7)),crouch:.52*e(t,2.55,4.9)*(1-e(t,k.release+.2,k.release+.8)),surface:wagon?slope(ownerLocation.x):.003,headTurn:.09});
  const grip=e(t,2.55,4.9)*(1-e(t,k.release+.17,k.release+.66));
  for(let j=0;j<2;j++)held(a,j,p.row[0],-.38,wagon?.655:.51,(j?-.12:.12),grip);
  const contact=raw(t,k.fall,k.fall+.58);
  const fall=wagon?1-(1-contact)**2:e(t,k.fall,k.fall+.80);
  if(wagon){
   const bx=different?2.23:2.04,bz=different?.66:.23;
   const ground=different?.12-Math.tan(p.planks[1].rotation.x)*(bz-p.planks[1].position.z):.12;
   fallen(b,at(bx+(different?.14:.30)*fall,bz+.20*fall),mix(-.95,-.14,fall),ground,fall);
   if(!different){
    const wince=Math.sin(Math.PI*raw(t,k.fall,k.fall+.42));
    b.body.rotation.x-=wince*.23;b.head.rotation.x+=wince*.28;
    limp(b,1-(1-raw(t,k.fall,k.fall+.24))**2);
   }
  }else{
   p.drip.position.y=mix(.95,.1,(t*2.5)%1);
   // Follow the moving bumper as it catches the raised hem.
   const bumper=travel[long?2:0]+.40;
   const fold=different?clamp((bumper-1.33)/.62):0;
   const attr=p.mat.geometry.attributes.position,src=p.matCoords;
   for(let i=0;i<attr.count;i++){
    const x=src[i*3],z0=src[i*3+2],front=-.56+.61*fold;
    const d=Math.max(0,front-x),u=Math.min(d/.16,Math.PI),advance=d>0?front+.16*Math.sin(u)+Math.max(0,d-.16*Math.PI):x;
    attr.setXYZ(i,advance,src[i*3+1]+(d>0?.115*(1-Math.cos(u)):0)+.064*Math.max(0,1-(x+.56)/.12)*(1-fold),z0);
   }
   attr.needsUpdate=true;p.mat.geometry.computeVertexNormals();
   // Original lane is on the front, different lane catches the back side of the runner.
   const points=different?
    [[0,2.56,1.19],[11.24,2.56,1.19],[13.12,1.85,1.13],[15.0,1.85,1.13],[k.fall,1.69,.33],[k.fall+.80,1.90,.74],[23,1.90,.74]]:
    [[0,2.00,.65],[k.fall,2.00,.65],[k.fall+.30,2.14,.71],[k.fall+.88,2.37,.88],[23,2.37,.88]];
   // June is planted before contact. Only the moving bin closes the gap.
   const yaw=different?[[0,-1.67],[13.0,-1.67],[14.95,-2.89],[k.fall,-2.89],[k.fall+.80,-1.25]]:[[0,-.33],[k.fall,-.33],[k.fall+.82,-.14]];
   const pos=path(t,points,yaw,k.fall);
   fallen(b,pos,seq(t,yaw),.018,fall,different?.65*Math.sin(Math.PI*fall):0);
  }
 }
 function seatedJohn(x,z,amount,standPose,ground=.018,yaw=0,planted=null){
  // The pelvis rests on the seat and both shins are entirely forward of its lip.
  const level=mix(.345,ground,amount),baseY=level+.127-.715;
  const loc=at(x,z);
  pose(b,loc,clock,{sitting:1,yaw,look:.16+.22*amount,lean:-.06+.09*amount});
  b.root.position.y=mix(baseY,-.044,standPose);
  b.root.updateMatrixWorld(true);
  for(let j=0;j<2;j++){
   const distance=mix(.295+.025*j+.18*amount,0,standPose);
   const side=(j?1:-1)*.107;
   const target=V(x+side*Math.cos(yaw)+distance*Math.sin(yaw),ground+b.soles[j].offset,z-side*Math.sin(yaw)+distance*Math.cos(yaw));
   if(planted){
    const progress=j?e(1-standPose,0,.76):e(1-standPose,.25,1);
    target.lerp(planted[j],1-progress);target.y+=.035*Math.sin(Math.PI*progress);
   }
   VisitRig.placeShoe(b,j,target,yaw,1,0,V(x+.08*Math.sin(yaw),level+.58,z+.51*Math.cos(yaw)));
  }
  b.root.updateMatrixWorld(true);
 }
 // Place bent knees above the floor and support the pelvis on its seat.
 function groundSeated(w,ground){
  let low=Infinity;
  w.root.traverseVisible(o=>{
   if(!o.isMesh)return;
   if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
   const b=o.geometry.boundingBox,m=o.matrixWorld.elements;
   const localMin=m[13]+m[1]*(m[1]>0?b.min.x:b.max.x)+m[5]*(m[5]>0?b.min.y:b.max.y)+m[9]*(m[9]>0?b.min.z:b.max.z);
   low=Math.min(low,localMin);
  });
  if(low<ground){w.root.position.y+=ground-low;w.root.updateMatrixWorld(true);}
 }
 function scooters(t,k,long,different){
  const lastX=different?.39:.59,spacing=.58,base=long?lastX-spacing*2:lastX;
  const lane=different?-.20:.235,seat=.345,ground=.016;
  const rest=different?Math.acos((seat+.103-ground-.105)/.905):Math.PI/2;
  const angles=tipping.angles(t,k,long,rest,k.terminal);
  angles[0]-=.38*(1-e(t,2.70,4.70));
  p.row.forEach((o,i)=>{
   o.visible=true;
   const active=long||i===0,angle=angles[i],offset=tipping.offset(angle);
   o.position.set((active?base+spacing*i:-1.75+i*.43)+offset[0],ground+offset[1],active?lane:-1.21);
   o.rotation.set(0,0,-angle);
  });
  const walk=path(t,[[0,base-.35,lane-.27],[k.release+.15,base-.35,lane-.27],[k.release+1.36,base-.77,lane-.36],[24,base-.77,lane-.36]],1.13);
  aim(a,walk,{look:.13});held(a,1,p.row[0],0,.97,0,1-e(t,k.release-.08,k.release+.14));
  if(!different){
   const forward=e(t,k.fall,k.fall+.34),down=raw(t,k.fall+.13,k.fall+.62);
   seatedJohn(1.59+.21*forward,-.033+.54*forward,down*down*(3-2*down),0);
   b.body.rotation.x=-.22*Math.sin(Math.PI*forward);
  }else{
   const notice=long?k.second-.12:k.release+.06;
   const rise=e(t,notice,notice+.62);
   if(rise<1){
    seatedJohn(1.72+.13*rise,-.033+.34*rise,0,rise);
    b.head.rotation.y=-.63*e(t,notice-.18,notice+.11);b.body.rotation.x=.19*Math.sin(Math.PI*rise);
   }else{
    const points=[[0,1.85,.307],[notice+.62,1.85,.307],[k.fall,2.34,.64],[k.fall+.58,2.57,.94],[24,2.57,.94]];
    const turns=[[0,0],[notice+.62,.05],[k.fall-.25,.91],[k.fall,.91]];
    const loc=path(t,points,turns,k.fall);
    if(t<k.fall)aim(b,loc,{surface:mix(.016,-.005,e(loc.x,1.90,2.16)),look:.10,headTurn:-.31*(1-e(t,notice+.62,k.fall))});
    else{
     aim(b,path(k.fall,points,turns,k.fall),{surface:-.005,look:.10});
     const feet=b.legs.map(leg=>leg[2].getWorldPosition(V()));
     const slip=e(t,k.fall,k.fall+.59);
     seatedJohn(loc.x,loc.z,1,1-slip,-.005,mix(.91,.32,slip),feet);
     b.body.rotation.x=-.21*Math.sin(Math.PI*slip)+.12*slip;
     for(let j=0;j<2;j++)b.arms[j][0].rotation.z+=(j?1:-1)*.51*Math.sin(Math.PI*slip);
    }
   }
  }
  b.root.updateMatrixWorld(true);groundSeated(b,different&&b.root.position.x>2.19?-.005:ground);
 }
 function picnic(t,k,long,different){
  const fall=e(t,k.fall-.02,k.fall+.90),pour=e(t,k.terminal-.25,k.terminal+.68);
  const start=k.release-3.25,rise=e(t,start,start+.73),place=e(t,k.release-.90,k.release-.02);
  const carry=e(t,start+.60,k.release-.85),x=mix(-.34,.045,carry),z=mix(-.34,-.145,carry);
  p.tray.position.set(x,.758+.099*rise*(1-place),z);
  p.tray.rotation.z=-.045*Math.sin(Math.PI*place);
  const xs=long?[-.407,-.073,.261]:[.261,-.407,-.073];
  const angles=tipping.angles(t,k,long,1.52,k.terminal);
  p.row.forEach((g,i)=>{
   const angle=angles[i],offset=tipping.offset(angle);
   const zz=long?.06:(i===0?.10:-.112);
   g.position.set(xs[i]+offset[0],.03+offset[1],zz);g.rotation.z=-angle;
   g.userData.juice.scale.y=.013*(1-.95*e(angle,.50,1.40));
  });
  p.caught.forEach((o,i)=>{o.visible=long;o.position.x=xs[i]+.19;o.scale.x=.12*e(t,i?k.second:k.first,(i?k.second:k.first)+.8);});
  const final=p.row[long?2:0],lip=world(final,.088,.317,0),strength=e(t,k.terminal-.30,k.terminal+.15)*(1-e(t,k.terminal+1,k.terminal+1.42));
  stream(0,lip,V(.68,.048,.10),strength,.030);p.spill.scale.setScalar(Math.max(.001,pour));
  p.drain.rotation.x=different?.76*e(t,k.fall-.04,k.fall+.42):0;
  const points=[[0,-1.36,-.87],[.93,-1.36,-.87],[2.52,-.34,-.875],[start+.60,-.34,-.875],[k.release-.85,.045,-.68],[k.release+.72,.045,-.68],[k.release+2.0,-.46,-.93],[24,-.46,-.93]];
  aim(a,path(t,points,0),{lean:.09,look:.23,crouch:.20*(1-rise+place)*(1-e(t,k.release+.22,k.release+.66))});
  const grip=e(t,start-.40,start+.07)*(1-e(t,k.release+.08,k.release+.54));
  for(let j=0;j<2;j++)held(a,j,p.tray,j?.27:-.27,.022,-.222,grip);
  const sidestep=different?1:0,bx=different?1.20:.96,bz=different?.61:.19;
  const pos=path(t,[[0,2.84,.21],[11.52,2.84,.21],[k.terminal-.40,1.81,.21],[k.terminal+.75,1.53,.21],[k.fall,bx,bz],[k.fall+.82,bx-.12,bz+(different?.30:.08)],[23,bx-.12,bz+(different?.30:.08)]],-1.25,k.fall);
  fallen(b,pos,-1.25,.043-.05*sidestep*fall,fall,different?0:.74*Math.sin(Math.PI*fall));
  if(different){
   const contact=e(t,k.fall-.24,k.fall+.08)*(1-e(t,k.fall+.61,k.fall+1.16));
   const ankle=world(p.drain,.019,.018,.33);ankle.y+=b.soles[1].offset;
   VisitRig.placeShoe(b,1,ankle,-1.25,contact,.06);
  }
 }
 const marbleContacts=new Map();
 function marbles(t,k,long,different){
  // Pull from the handle side and park near the front. Walk around the
  // outside of the parked basket, then around the head of the slide.
  const points=[[0,1.86,.06],[1.68,1.86,.06],[2.48,2.26,.06],[3.82,2.11,1.00],
   [4.19,2.11,1.00],[4.94,2.17,1.79],[5.38,1.79,1.97],[7.84,-1.68,1.92],
   [8.48,-1.95,1.40],[9.49,-1.97,.08],[9.98,-1.64,-.35],
   [k.release+.36,-1.64,-.35],[k.release+1.24,-1.93,-.49],[24,-1.93,-.49]];
  const handler=VisitRig.path(Math.min(t,3.82),points);
  p.catch.position.set(handler.x-.625,.042,handler.z-.025);
  p.gate.position.set(-1.11,1.170+.205*e(t,k.release-.30,k.release-.05),0);
  const yaw=[[0,-1.57],[3.82,-1.57],[4.45,.02],[4.98,-.38],[5.43,-1.57],
   [7.71,-1.57],[8.52,-2.96],[9.42,-3.16],[9.97,-4.98],[k.release+.40,-5.39],[k.release+1.21,-5.12]];
  const bend=e(t,.56,1.49)*(1-e(t,3.82,4.21));
  aim(a,path(t,points,yaw),{look:.12,crouch:.53*bend});
  const grip=e(t,.61,1.58)*(1-e(t,3.82,4.10));
  for(let j=0;j<2;j++)held(a,j,p.catch,.212,.67,j?-.108:.108,grip);
  held(a,0,p.gate,0,.085,-.26,e(t,9.77,10.22)*(1-e(t,k.release+.12,k.release+.29)));
  const press=e(t,k.release-.51,k.release-.10)*(1-e(t,k.release+.13,k.release+.34));
  const nudge=V(-1.29+.095*raw(t,k.release-.08,k.release+.16),1.19,.018);
  support(a,1,nudge,press,true);
  const slopeY=x=>{
   const profile=p.profile;
   for(let j=1;j<profile.length;j++)if(x<=profile[j][0]){
    const [ax,ay]=profile[j-1],[bx,by]=profile[j];
    return mix(ay,by,raw(x,ax,bx));
   }
   return .30;
  };
  const fall=e(t,k.fall,k.fall+.61);
  const turn=different?[[0,-1.58],[k.terminal+.4,-1.58],[k.fall,-1.58],[k.fall+.6,-.78]]:[[0,-2.39],[k.fall,-2.39],[k.fall+.6,-1.04]];
  const walk=different?[[0,2.69,.86],[10.10,2.69,.86],[k.terminal-.32,1.64,.14],[k.terminal+.18,1.64,.14],
    [k.fall,2.22,.14],[k.fall+.73,2.38,.35],[24,2.38,.35]]:
    [[0,3.07,1.62],[k.release-.70,3.07,1.62],[k.fall+.64,1.44,-.03],[24,1.44,-.03]];
  const walkingEnd=k.fall+.64;
  const shoeKey=long?'long':'short';
  if(!different&&!marbleContacts.has(shoeKey)){
   const saved=clock;clock=k.fall;
   aim(b,path(k.fall,walk,turn,walkingEnd),{surface:.006});clock=saved;
   const boxes=b.legs.map(leg=>new T.Box3().setFromObject(leg[2],true));
   const lead=boxes[0].min.y<boxes[1].min.y-.015?0:boxes[1].min.y<boxes[0].min.y-.015?1:(boxes[0].min.x<boxes[1].min.x?0:1);
   const boot=boxes[lead],center=boot.getCenter(V());
   marbleContacts.set(shoeKey,at(boot.min.x-.045,center.z));
  }
  const contact=different?at(1.54,.12):marbleContacts.get(shoeKey);
  let pos=path(t,walk,turn,different?k.fall:walkingEnd);
  if(!different&&t>k.fall){
   const struck=VisitRig.path(k.fall,walk);
   const settle=e(t,k.fall,k.fall+.32);
   pos.x=mix(pos.x,struck.x+.09*fall,settle);pos.z=mix(pos.z,struck.z+.31*fall,settle);
  }
  fallen(b,pos,seq(t,turn),.006,fall,.57*Math.sin(Math.PI*fall));
  p.balls.forEach((o,i)=>{
   const g=Math.floor(i/3),lane=i%3-1,last=g===(long?2:0);
   o.visible=long||g===0;if(!o.visible)return;
   const start=[-1.218,-.477,.174][g],launch=long?[k.release,k.first,k.second][g]:k.release;
   const end=last?k.terminal-.24:[k.first,k.second][g];
   const hit=last?.98:[-.477-.122,.174-.122][g];
   const u=raw(t,launch,end);
   let x=mix(start,hit,.64*u+.36*u*u),y=slopeY(x),z=lane*.144;
   if(last&&t>end){
    const d=raw(t,end,k.terminal);
    x=mix(.98,1.18,d);y=.30*(1-d*d);
    const floorTime=different?k.terminal+.69:k.fall;
    const run=raw(t,k.terminal,floorTime);
    const destX=contact.x+(lane-1)*.055,destZ=contact.z+(lane-1)*.135;
    x+=(destX-1.18)*run;z=mix(z,destZ,run);y+=.015*Math.sin(Math.PI*run);
    const coast=1-(1-raw(t,floorTime,floorTime+.48))**2;
    x+=(different?.055:.17)*coast;
   }
   o.position.set(x,y+.064,z);o.rotation.z=-(x-start)/.061;
  });
  p.drip.position.y=mix(.82,.025,(t*1.55)%1);
 }
 function garden(t,k,long,different){
  const step=.52,lastX=.455,base=long?lastX-2*step:lastX;
  const angles=tipping.angles(t,k,long,1.39,k.terminal);
  p.cans.forEach((can,i)=>{
   can.visible=long||i===0;
   const offset=tipping.offset(angles[i]);
   can.position.set(base+i*step+offset[0],.576+offset[1],-.155);can.rotation.z=-angles[i];
   const used=e(angles[i],.48,1.32);
   can.userData.water.scale.y=.012*(1-used);can.userData.water.visible=used<.95;
   if(!can.visible)return;
   const isLast=i===(long?2:0),time=isLast?k.terminal:i?k.second:k.first;
   const strength=e(t,time-.22,time+.10)*(1-e(t,time+1.12,time+1.54));
   const lip=can.userData.spout.getWorldPosition(V());
   const floor=isLast?V(1.50,.054,.53):V(lip.x+.055,.397,.43);
   stream(i,lip,floor,strength,.038);
  });
  p.caught.forEach((o,i)=>{
   o.visible=long;o.position.x=base+step*i+.22;
   o.scale.x=.20*e(t,i?k.second:k.first,(i?k.second:k.first)+.65);
  });
  p.water.scale.setScalar(Math.max(.001,e(t,k.terminal-.22,k.terminal+.56)));
  const walk=[[0,base-.64,-.69],[2.40,base-.64,-.69],[3.75,base-.37,-.56],
   [k.release+.42,base-.37,-.56],[k.release+1.77,base-.89,-.63],[24,base-.89,-.63]];
  aim(a,path(t,walk,-.24),{look:.22,lean:.10});
  held(a,1,p.cans[0],-.14,.603,-.02,e(t,2.86,3.85)*(1-e(t,k.release+.28,k.release+.68)));
  const dx=1.55,dz=different?1.17:.58;
  const points=[[0,3.24,.57],[11.12,3.24,.57],[k.terminal-.31,2.06,.57],[k.terminal+.22,1.99,.57],
   [k.fall,dx,dz],[k.fall+.78,dx+.23,dz+.30],[24,dx+.23,dz+.30]];
  const yaw=different?[[0,-1.55],[k.terminal,-1.55],[k.terminal+.91,-.63],[k.fall,-.65]]:-1.54;
  const fall=e(t,k.fall,k.fall+.95);
  fallen(b,path(t,points,yaw,k.fall),-.86,.043-(different?.07*fall:0),fall,different?0:.72*Math.sin(Math.PI*fall));
  if(different){
   const weight=e(t,k.fall-.24,k.fall+.12)*(1-e(t,k.fall+.56,k.fall+.91));
   if(weight)VisitRig.placeShoe(b,1,V(1.55,.087-.091*weight,1.17),-.65,weight,.10);
  }
 }
 function poseGreetingArm(w,j,t,wave){
  const [upper,lower]=w.arms[j];
  upper.rotation.z=(j?1:-1)*(.10+2.15*wave);
  lower.rotation.set(-.19-.48*wave,0,(j?1:-1)*wave*(.34+.25*Math.sin(8*t)));
  w.root.updateMatrixWorld(true);
 }
 const shot=new T.OrthographicCamera(-3,3,3,-3,.03,60);
 function draw(mode,time,condition){
  const greet=mode.startsWith('hello'),memory=mode==='memory',vista=mode==='vista';
  const t=greet||vista?0:time;clock=t;
  const {chain_length,realized_danger}=OrchardStory.factors(condition);
  const long=chain_length==='long',different=realized_danger==='different',k=OrchardStory.timing(id,condition);
  for(const stream of p.streams)stream.visible=false;
  a.root.visible=b.root.visible=true;
  if(id==='wagon'||id==='blocks')roll(t,k,long,different);
  else if(id==='bridge')scooters(t,k,long,different);
  else if(id==='lunch')picnic(t,k,long,different);
  else if(id==='marbles')marbles(t,k,long,different);
  else garden(t,k,long,different);
  const focus=V(-.04,.72,-.08),dir=V(.55,.91,3.2);
  let width=7.05;
  if(id==='marbles')dir.set(1.25,1.72,3.05);
  if(id==='bridge')dir.set(-2.02,1.27,2.58);
  if(id==='lunch')dir.set(1.82,1.52,3.03);
  if(id==='cart')dir.set(-.83,1.37,3.13);
  if(id==='blocks')dir.set(.40,1.25,3.18);
  if(!greet&&!vista&&!memory){
   const follow=e(t,4.2,7.5),near=e(t,k.second+.1,k.terminal+1.15),reaction=e(t,k.fall-.24,k.fall+1.44);
   const pour=['cart','marbles','lunch'].includes(id);
   const middle=id==='lunch'?-.1:id==='bridge'?.18:-.11;
   focus.x=mix(-.04,middle,follow);width=mix(7.05,pour?4.08:5.7,follow);
   focus.x=mix(focus.x,id==='marbles'?1.12:id==='lunch'?.65:1.50,near);
   width=mix(width,id==='marbles'&&different?4.8:id==='wagon'?4.25:3.85,near);
   focus.z=mix(focus.z,b.root.position.z*.73,near);
   focus.y=mix(focus.y,.54,near);
   if(id==='marbles'){
    const opener=1-e(t,3.45,5.85);
    dir.set(mix(-1.65,-2.55,opener),2.32+.35*near,3.40);
    focus.x=mix(mix(focus.x,different?1.65:1.29,near*.77),1.04,opener);
    width=mix(width,mix(6.0,4.60,e(t,.65,1.83)),opener);
    const exitView=e(t,3.65,4.18)*(1-e(t,8.22,9.83));
    width=mix(width,6.44,exitView);focus.x=mix(focus.x,.10,exitView);
    focus.z=mix(focus.z,.72,exitView);dir.y+=.38*exitView;
    const releaseView=e(t,8.35,9.87)*(1-e(t,k.release+.34,k.release+1.0));
    focus.x=mix(focus.x,.54,releaseView);width=mix(width,different?5.30:6.52,releaseView);
    dir.x=mix(dir.x,-.60,releaseView);dir.y+=.24*releaseView;
   }
   if(id==='bridge'){dir.set(-.81,1.59,3.28);focus.y=mix(focus.y,.53,near);}
   if(id==='cart'||id==='lunch'||id==='wagon'&&different)dir.y+=.89*near;
   if(different&&['wagon','blocks'].includes(id)){
    const side=e(t,k.second,k.terminal-.15);dir.x=mix(dir.x,-2.15,side);dir.y=mix(dir.y,2.22,side);
   }

   if(id==='lunch'&&t>5.7&&t<k.terminal){const closer=e(t,5.7,7.4)*(1-e(t,k.terminal-1.2,k.terminal));width=mix(width,3.57,closer);focus.y=mix(focus.y,.91,closer);}
   if(id==='lunch'&&different){dir.x+=.64*near;dir.y+=.66*near;}
   focus.x=mix(focus.x,b.root.position.x-.28,.45*reaction);
  }
  if(id==='wagon'&&!greet&&!vista&&!memory){
   const follow=e(t,k.release+.40,k.terminal+.58),close=e(t,k.release+1,k.fall+.05);
   focus.set(mix(-1.03,1.71,follow),mix(.94,.58,close),mix(-.10,b.root.position.z*.54,follow));
   dir.set(different?-1.05:.30,different?1.50+.74*close:1.17,3.45);
   width=mix(8.66,different?4.23:4.12,close);
  }
  if(greet){
   const who=mode==='hello0'?a:b,loc=who.root.position.clone(),wave=e(time,.08,.72)*(1-e(time,2.08,2.94));
   const bench=id==='bridge'&&who===b;
   if(bench){
    seatedJohn(1.69,-.033,0,0);poseGreetingArm(who,1,time,wave);
   }else{
    const yaw=id==='lunch'&&who===a?-.30:dir.x/dir.z;
    pose(who,at(loc.x,loc.z),time,{yaw,wave,waveSide:who===a?0:1,look:.01,surface:id==='wagon'?(who===a?slope(loc.x):.12):0});
   }
   // Protect the name above the waving hand in the central 4:3 crop.
   focus.set(loc.x,who.root.position.y+1.03,loc.z);width=3.86;
   if(id==='lunch'&&who===a){focus.x+=.34;width=4.15;}
   if(bench)dir.set(-2.18,1.07,2.65);
  }
  if(memory){
   focus.copy(a.root.position).lerp(b.root.position,.50);focus.y=.86;
   width=Math.max(4.62,Math.abs(a.root.position.x-b.root.position.x)+2.05);
  }
  if(vista){a.root.visible=b.root.visible=false;width=7.7;}
  const canvas=renderer.domElement,aspect=canvas.width/canvas.height;
  if(mode==='story')window.departureView={aim:focus.clone().add(V(0,-.11,0)),dir:dir.clone().normalize(),width};
  width*=canvas.width/referenceWidth;
  shot.left=-width/2;shot.right=width/2;shot.top=width/aspect/2;shot.bottom=-shot.top;
  // Central action remains above the captions on both landscape and portrait.
  focus.y-=greet?.04:memory?0:.11;
  stage.backWall.visible=dir.z>0;
  shot.position.copy(focus).addScaledVector(dir.normalize(),15);shot.lookAt(focus);shot.updateProjectionMatrix();shot.updateMatrixWorld();
  renderer.render(scene,shot);
  if(greet){const who=mode==='hello0'?a:b;return plate(shot,[who],who,referenceWidth);}
  return memory?plate(shot,[a,b]):canvas;
 }
 window.visitCast=[a,b];
 window.welcomePose=(marks,turns,t)=>{
  if(id==='bridge')for(const scooter of p.row)scooter.visible=false;
  for(const [i,w] of [a,b].entries()){
   const [x,z,surface=0]=marks[i],r=turns[i];
   if(id==='bridge'&&i===1){
    seatedJohn(x,z,0,0);w.body.rotation.y=r.yaw*.35;w.head.rotation.y=r.yaw*.65+r.head;w.head.rotation.x=r.look;
   }else pose(w,at(x,z),t,{yaw:r.yaw,headTurn:r.head,look:r.look,surface});
   w.root.updateMatrixWorld(true);
  }
 };
 window.drawStudy=draw;window.setStudioSize=(w,h,core=w)=>{renderer.setSize(w,h);referenceWidth=core;};
})();
