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
 let clock=0;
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
 const slope=x=>.12+Math.max(0,1.4-x)*.30/5.4;
 function roll(t,k,long,different){
  const wagon=id==='wagon',z=wagon?(different?-.48:.23):(different?-.24:.67);
  const xs=[-2.16,-.65,.73],gap=.79;
  const end=wagon?(different?1.72:1.52):(different?1.52:1.394);
  const hit=k.fall-.08,arrive=different?k.terminal+.70:hit;
  const travel=long?[
   seq(t,[[k.release,xs[0]],[k.first,xs[1]-gap],[k.first+.45,xs[1]-gap+.035]]),
   seq(t,[[k.first,xs[1]],[k.second,xs[2]-gap],[k.second+.41,xs[2]-gap+.025]]),
   seq(t,[[k.second,xs[2]],[arrive,end],[hit+.16,end+.018]])]:
   [mix(xs[0],end,e(t,k.release,arrive)),xs[1],xs[2]];
  const breakAmt=different?e(t,k.fall-.22,k.fall+.42):0;
  p.row.forEach((o,i)=>{
   const active=long||i===0;
   let x=travel[i];const zz=active?z:-1.42;
   if(!wagon&&!different&&active&&i===(long?2:0)){
    const start=long?k.second:k.release,from=long?xs[2]:xs[0],u=raw(t,start,k.fall);
    // Retain rolling speed all the way to the outside of the planted shin.
    const d=u<.18?u*u/.3276:(u-.09)/.91;
    x=mix(from,end,d)-.028*e(t,k.fall+.05,k.fall+.40);
   }
   if(!wagon&&different&&active&&i===(long?2:0)){
    const start=long?k.second:k.release;
    x=seq(t,[[start,long?xs[2]:xs[0]],[k.terminal-.16,.94],[k.terminal+1.11,1.54]]);
   }
   o.position.set(x,wagon?slope(x):.004,zz);o.rotation.set(0,0,wagon&&x<1.45?-.055:0);
   if(wagon&&active&&i===(long?2:0)){o.position.y-=.20*breakAmt;o.rotation.x=.13*breakAmt;}
   o.userData.wheels.forEach(w=>w.rotation.z=-(x-xs[i])/(wagon?.185:.135));
  });
  const ownerLocation=path(t,[[0,-2.97,z+.05],[2.1,-2.97,z+.05],[4.50,-2.75,z+.045],[k.release-.3,-2.75,z+.045],[k.release+.45,-2.65,z+.045],[k.release+1,-2.65,z+.045],[k.release+3.3,-2.75,z-1],[25,-2.75,z-1]],[[0,1.49],[k.release+.64,1.49],[k.release+1.25,3.18],[k.release+3.25,3.26],[k.release+4.2,1.20]]);
  aim(a,ownerLocation,{yaw:mix(1.50,.66,e(t,k.release+2,k.release+4)),lean:.16*(1-e(t,k.release+.2,k.release+.7)),crouch:.52*e(t,2.55,4.9)*(1-e(t,k.release+.2,k.release+.8)),surface:wagon?slope(ownerLocation.x):.003,headTurn:.09});
  const grip=e(t,2.55,4.9)*(1-e(t,k.release+.17,k.release+.66));
  for(let j=0;j<2;j++)held(a,j,p.row[0],-.38,wagon?.655:.51,(j?-.12:.12),grip);
  const fall=e(t,k.fall-.04,k.fall+.93);
  if(wagon){
   p.planks.forEach((o,i)=>{o.rotation.x=(i===0?.54:-.53)*breakAmt;
    o.position.z=(i===0?-.87:.91)+(i===0?-.045:.045)*breakAmt;});
   const bx=different?2.23:2.02,bz=different?.66:.23;
   fallen(b,at(bx+(different?.14:.42)*fall,bz+.26*fall),mix(-.95,-.14,fall),.12-.085*breakAmt,fall);
  }else{
   p.drip.position.y=mix(.95,.1,(t*2.5)%1);
   const fold=different?e(t,k.terminal-.16,k.terminal+1.11):0;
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
  const level=mix(.345,ground,amount),baseY=level+.072-.715;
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
   VisitRig.placeShoe(b,j,target,yaw,1,0);
  }
  b.root.updateMatrixWorld(true);
 }
 // After first contact the striking object stays against the one ahead.
 // Its leading edge can move farther only as the next object tips away.
 function relay(t,k,long,contact,rest,last){
  if(!long)return [last,0,0];
  const angles=[0,0,last];
  for(let i=1;i>=0;i--){
   const from=i?k.first:k.release,hit=i?k.second:k.first;
   const u=raw(t,from,hit);
   angles[i]=contact*(.27*u+.73*u*u)+(rest-contact)*angles[i+1]/rest;
  }
  return angles;
 }
 function scooters(t,k,long,different){
  const lastX=.59,spacing=.58,base=long?lastX-spacing*2:lastX;
  const endLean=seq(t,[[long?k.second:k.release,0],[k.terminal,.68],[16.29,1.18],[17.03,1.53]]);
  const angles=relay(t,k,long,.58,1.53,endLean);
  angles[0]+=mix(-.38,0,e(t,2.70,4.70))-.05*(1-e(t,k.release-.13,k.release+.10));
  p.row.forEach((o,i)=>{
   const active=long||i===0,angle=angles[i];
   o.position.set(active?base+spacing*i:-1.75+i*.43,.02+.105*(1-Math.cos(angle)),active?.27+(i-(long?2:0))*.076:-1.21);
   o.rotation.set(0,0,-angle);
  });
  const az=long?.118:.27;
  const walk=path(t,[[0,base-.37,az-.29],[k.release+.44,base-.37,az-.29],[k.release+1.58,base-.80,az-.39],[24,base-.80,az-.39]],1.13);
  aim(a,walk,{look:.13});held(a,1,p.row[0],-.01,.97,.012,1-e(t,k.release-.06,k.release+.23));
  const fall=e(t,k.fall,k.fall+.90);
  if(!different){
   const forward=e(t,k.fall,k.fall+.56),drop=e(t,k.fall+.18,k.fall+.91);
   seatedJohn(1.69+.17*forward,-.033+.50*forward,drop,0);
   b.body.rotation.z=.13*Math.sin(Math.PI*forward);b.root.updateMatrixWorld(true);
  }else{
   const rise=e(t,k.terminal-.10,k.terminal+.90);
   if(rise<1){
    seatedJohn(1.69+.06*rise,-.033+.29*rise,0,rise);
    b.body.rotation.x=.23*Math.sin(Math.PI*rise);b.root.updateMatrixWorld(true);
   }else{
    const points=[[0,1.75,.257],[k.terminal+.90,1.75,.257],[k.fall,2.23,.61],[k.fall+.77,2.43,.88],[24,2.43,.88]];
    const turns=[[0,0],[k.terminal+.96,0],[k.terminal+1.35,.87],[k.fall,.92]];
    const loc=path(t,points,turns,k.fall);
    const floor=x=>mix(.018,-.005,e(x,1.88,2.15));
    if(t<=k.fall)aim(b,loc,{surface:floor(loc.x),look:.21});
    else{
     const contact=path(k.fall,points,turns,k.fall);
     aim(b,contact,{surface:floor(contact.x),look:.21});
     const feet=b.legs.map(leg=>leg[2].getWorldPosition(V()));
     seatedJohn(loc.x,loc.z,1,1-fall,-.005,mix(.92,.34,fall),feet);
     b.body.rotation.x=-.18*Math.sin(Math.PI*fall)+.10*fall;
     for(let j=0;j<2;j++)b.arms[j][0].rotation.z+=(j?1:-1)*.56*Math.sin(Math.PI*fall);
     b.root.updateMatrixWorld(true);
    }
   }
  }
 }
 function picnic(t,k,long,different){
  const fall=e(t,k.fall-.02,k.fall+.90),pour=e(t,k.terminal-.25,k.terminal+.68);
  const start=k.release-3.25,rise=e(t,start,start+.73),place=e(t,k.release-.90,k.release-.02);
  const carry=e(t,start+.60,k.release-.85),x=mix(-.34,.045,carry),z=mix(-.34,-.145,carry);
  p.tray.position.set(x,.758+.099*rise*(1-place),z);
  p.tray.rotation.z=-.045*Math.sin(Math.PI*place);
  const xs=long?[-.407,-.073,.261]:[.261,-.407,-.073];
  const tip=seq(t,[[long?k.second:k.release,0],[k.terminal,.90],[k.terminal+.78,1.52]]);
  const angles=relay(t,k,long,.55,1.52,tip);
  p.row.forEach((g,i)=>{
   const angle=angles[i],d=Math.sin(angle);
   // Roll around the lower edge and then around the flared rim. Both
   // contacts stay above the tray as the next cup moves out of the way.
   const lift=Math.max(.064*d,.09*d-.32*Math.cos(angle));
   const zz=long?.005+i*.048:(i===0?.10:-.112);
   g.position.set(xs[i]+.045*d,.032+lift,zz);g.rotation.z=-angle;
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
 function marbles(t,k,long,different){
  const pull=e(t,1.82,3.27);
  p.catch.position.set(1.043-.37*pull,.047,.94*pull);
  p.gate.position.set(-1.11,1.169+.205*e(t,k.release-.21,k.release+.18),0);
  const points=[[0,1.04,.416],[1.82,1.04,.416],[3.27,.67,1.356],[3.6,.64,1.356],
   [5.48,-.90,.64],[6.10,-1.12,.39],[k.release+.49,-1.12,.39],[k.release+1.56,-1.52,.67],[24,-1.52,.67]];
  const yaw=[[0,3.14],[3.18,3.14],[3.77,4.13],[5.43,4.17],[6.06,3.13],[k.release+.62,3.13],[k.release+1.61,1.70]];
  const bend=e(t,.66,1.60)*(1-e(t,3.29,3.81));
  aim(a,path(t,points,yaw),{look:.24,crouch:.58*bend});
  const grip=e(t,.84,1.70)*(1-e(t,3.28,3.56));
  for(let j=0;j<2;j++)held(a,j,p.catch,j?-.117:.117,.67,.17,grip);
  held(a,0,p.gate,.00,.090,.28,e(t,5.76,6.13)*(1-e(t,k.release+.32,k.release+.59)));
  const slopeY=x=>{
   const profile=p.profile;
   for(let j=1;j<profile.length;j++)if(x<=profile[j][0]){
    const [ax,ay]=profile[j-1],[bx,by]=profile[j];
    return mix(ay,by,raw(x,ax,bx));
   }
   return .30;
  };
  const fall=e(t,k.fall,k.fall+.96);
  p.balls.forEach((o,i)=>{
   const g=Math.floor(i/3),lane=i%3-1;
   o.visible=long||g===0;if(!o.visible)return;
   const start=[-1.191,-.477,.174][g],last=g===(long?2:0);
   const launch=long?[k.release,k.first,k.second][g]:k.release;
   const end=last?k.terminal-.44:[k.first,k.second][g];
   const hit=last?.98:[-.477-.122,.174-.122][g];
   const u=raw(t,launch,end);
   let x=mix(start,hit,(.24*u+.76*u*u)),y=slopeY(x),z=lane*.144;
   if(last&&t>end){
    const d=raw(t,end,k.terminal+.04);
    x=mix(.98,1.19,d);y=.30*(1-d*d);
    const run=e(t,k.terminal+.04,k.terminal+.79+lane*.06);
    x+=(.26+.026*lane)*run;z+=lane*.064*run;
    if(!different&&lane===1)x+=.115*e(t,k.fall-.60,k.fall)+.215*e(t,k.fall,k.fall+.45);
    y+=.036*Math.abs(Math.sin(run*2*Math.PI))*(1-run);
   }
   o.position.set(x,y+.064,z);o.rotation.z=-(x-start)/.061;
  });
  p.drip.position.y=mix(.82,.025,(t*1.55)%1);
  const turn=[ [0,-1.58],[k.terminal+.4,-1.58],[k.fall,-1.58],[k.fall+.84,-.78] ];
  const dest=different?2.22:1.55;
  const walk=[[0,2.69,.86],[10.80,2.69,.86],[13.58,1.63,.14],[k.terminal+.34,1.63,.14],
   [k.fall,dest,.14],[k.fall+.83,dest+(different?.16:-.10),.35],[24,dest+(different?.16:-.10),.35]];
  fallen(b,path(t,walk,turn,k.fall),seq(t,turn),.006,fall,.65*Math.sin(Math.PI*fall));
  if(!different){
   const foot=e(t,k.fall-.54,k.fall-.02)*(1-e(t,k.fall+.26,k.fall+.72));
   const rolled=p.balls[(long?6:0)+2].position;
   VisitRig.placeShoe(b,1,V(rolled.x+.030,rolled.y+.061+b.soles[1].offset,rolled.z),-1.58,foot,.025);
  }
 }
 function garden(t,k,long,different){
  const step=.52,lastX=.455,base=long?lastX-2*step:lastX;
  const terminal=seq(t,[[long?k.second:k.release,0],[k.terminal-.22,.60],[k.terminal+.72,1.39]]);
  const angles=relay(t,k,long,.59,1.39,terminal);
  p.cans.forEach((can,i)=>{
   can.visible=long||i===0;
   can.position.set(base+i*step,.581,-.155);can.rotation.z=-angles[i];
   const used=e(angles[i],.48,1.32);
   can.userData.water.scale.y=.012*(1-used);can.userData.water.visible=used<.95;
   if(!can.visible)return;
   const isLast=i===(long?2:0),time=isLast?k.terminal:i?k.second:k.first;
   const strength=e(t,time-.22,time+.10)*(1-e(t,time+1.12,time+1.54));
   const lip=can.userData.spout.getWorldPosition(V());
   const floor=isLast?V(1.16,.054,.19):V(lip.x+.055,.397,.43);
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
  const dx=1.22,dz=different?.79:.10;
  const points=[[0,2.95,.105],[11.12,2.95,.105],[k.terminal-.31,1.71,.105],[k.terminal+.22,1.68,.105],
   [k.fall,dx,dz],[k.fall+.90,dx-.13,dz+.10],[24,dx-.13,dz+.10]];
  const yaw=different?[[0,-1.55],[k.terminal,-1.55],[k.terminal+.91,-.63],[k.fall,-.65]]:-1.54;
  const fall=e(t,k.fall,k.fall+.95);
  fallen(b,path(t,points,yaw,k.fall),-.86,.043-(different?.07*fall:0),fall,different?0:.72*Math.sin(Math.PI*fall));
  if(different){
   const weight=e(t,k.fall-.24,k.fall+.12)*(1-e(t,k.fall+.56,k.fall+.91));
   if(weight)VisitRig.placeShoe(b,1,V(1.22,.087-.091*weight,.79),-.65,weight,.10);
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
    dir.set(mix(.85,-3.06,opener),1.49+.28*near,2.89);
    focus.x=mix(mix(focus.x,different?1.65:1.29,near*.77),.60,opener);
    width=mix(width,mix(6.0,4.48,e(t,.65,1.83)),opener);
   }
   if(id==='bridge'){dir.set(-2.05,1.14,2.79);focus.y=mix(focus.y,.53,near);}
   if(id==='cart'||id==='lunch'||id==='wagon'&&different)dir.y+=.89*near;
   if(different&&['wagon','blocks'].includes(id)){
    const side=e(t,k.second,k.terminal-.15);dir.x=mix(dir.x,-2.15,side);dir.y=mix(dir.y,2.22,side);
   }

   if(id==='lunch'&&t>5.7&&t<k.terminal){const closer=e(t,5.7,7.4)*(1-e(t,k.terminal-1.2,k.terminal));width=mix(width,3.57,closer);focus.y=mix(focus.y,.91,closer);}
   if(id==='lunch'&&different){dir.x+=.64*near;dir.y+=.66*near;}
   focus.x=mix(focus.x,b.root.position.x-.28,.45*reaction);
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
  shot.left=-width/2;shot.right=width/2;shot.top=width/aspect/2;shot.bottom=-shot.top;
  // Central action remains above the captions on both landscape and portrait.
  focus.y-=greet?.04:memory?0:.11;
  stage.backWall.visible=dir.z>0;
  shot.position.copy(focus).addScaledVector(dir.normalize(),15);shot.lookAt(focus);shot.updateProjectionMatrix();shot.updateMatrixWorld();
  renderer.render(scene,shot);
  if(greet){const who=mode==='hello0'?a:b;return plate(shot,[who],who);}
  return memory?plate(shot,[a,b]):canvas;
 }
 window.drawStudy=draw;window.setStudioSize=(w,h)=>renderer.setSize(w,h);
})();
