// Deterministic studio clock. The first, second and terminal contacts are
// shared with the recording captions, reviewer chapters, and replay clock.
window.sceneReady=(async()=>{
 const {T,scene,camera,renderer,ctx,id,V}=stage,p=buildProps(stage);
 const {pose,path,support,palm}=VisitRig;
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
 const at=(x,z)=>({x,z}),aim=(w,pos,opts={})=>pose(w,pos,clock,opts);
 let clock=0;
 function stream(i,from,to,strength,r=.027){
  const o=p.streams[i];o.visible=strength>.005;if(!o.visible)return;
  const vec=to.clone().sub(from);o.position.copy(from).lerp(to,.5);o.scale.set(r*Math.sqrt(strength),vec.length(),r*Math.sqrt(strength));
  o.quaternion.setFromUnitVectors(V(0,1,0),vec.normalize());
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
  const end=wagon?(different?1.72:1.52):(different?1.52:1.53);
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
   if(!wagon&&different&&active&&i===(long?2:0)){
    const start=long?k.second:k.release;
    x=seq(t,[[start,long?xs[2]:xs[0]],[k.terminal-.16,.94],[k.terminal+1.11,1.54]]);
   }
   o.position.set(x,wagon?slope(x):.004,zz);o.rotation.set(0,0,wagon&&x<1.45?-.055:0);
   if(wagon&&active&&i===(long?2:0)){o.position.y-=.20*breakAmt;o.rotation.x=.13*breakAmt;}
   o.userData.wheels.forEach(w=>w.rotation.z=-(x-xs[i])/(wagon?.185:.135));
  });
  const ownerLocation=path(t,[[0,-2.97,z+.05],[2.1,-2.97,z+.05],[4.50,-2.75,z+.045],[k.release-.3,-2.75,z+.045],[k.release+.45,-2.65,z+.045],[k.release+1,-2.65,z+.045],[k.release+3.3,-2.75,z-1],[25,-2.75,z-1]]);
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
   const pos=different?
    path(t,[[0,2.64,1.43],[8,2.64,1.43],[14.0,1.84,1.19],[15.44,1.74,.94],[k.fall,1.72,.36],[k.fall+.82,1.77,.47],[23,1.77,.47]]):
    path(t,[[0,3.08,.72],[8,3.08,.72],[k.fall-.95,2.29,.72],[k.fall,1.98,.72],[k.fall+.78,2.34,.91],[23,2.34,.91]]);
   fallen(b,pos,mix(different?-2.61:-1.24,different?-.76:-.16,fall),.034,fall,different?.65*Math.sin(Math.PI*fall):0);
  }
 }
 function scooters(t,k,long,different){
  const lastX=.64,spacing=.58,base=long?lastX-spacing*2:lastX;
  const lane=different?-.64:.65,fall=e(t,k.fall-.14,k.fall+.92),drop=different?e(t,k.fall-.33,k.fall+.43):0;
  const angles=long?[
   seq(t,[[k.release-.65,-.10],[k.release,.02],[k.first,.59],[k.first+.86,1.15],[k.second+.82,1.54]]),
   seq(t,[[k.first,0],[k.second,.59],[k.second+.82,1.31],[k.terminal+.66,1.55]]),
   seq(t,[[k.second,0],[k.terminal,.77],[different?k.terminal+.50:k.fall-.08,different?1.09:1.14],[k.fall+.78,different?1.42:1.54]])]:
   [seq(t,[[k.release-.65,-.10],[k.release,.02],[k.terminal,.77],[different?k.terminal+.50:k.fall-.08,different?1.09:1.14],[k.fall+.78,different?1.42:1.54]]),0,0];
  p.row.forEach((o,i)=>{
   if(i===0&&t<k.release-.65){angles[0]=mix(-.54,-.10,e(t,1.5,4.32));}
   const active=long||i===0;o.position.set(active?base+spacing*i:-1.60+.46*i,.025+.105*(1-Math.cos(angles[i])),active?lane:-1.14);
   o.rotation.set(0,0,-angles[i]);
  });
  p.seat.position.y=.51-.32*drop;p.seat.rotation.x=-.08*drop;
  p.legs.forEach((leg,i)=>{leg.rotation.z=(i%2?1:-1)*1.14*drop;leg.scale.y=1-.25*drop;});
  const pos=path(t,[[0,base-.31,lane-.30],[k.release+.45,base-.31,lane-.30],[k.release+2.3,base-.69,lane-.55],[24,base-.69,lane-.55]]);
  aim(a,pos,{yaw:.70,look:.20});held(a,1,p.row[0],-.06,.94,0,1-e(t,k.release-.08,k.release+.25));
  const stand=at(1.58+fall*(different?.18:.30),.56+fall*(different?.34:.64));
  aim(b,stand,{yaw:-.46,sitting:1,lift:-.16-.385*fall,slip:.34*Math.sin(Math.PI*fall),look:.25*fall,lean:fall*.19});
 }
 function picnic(t,k,long,different){
  const fall=e(t,k.fall-.02,k.fall+.90),pour=e(t,k.terminal-.25,k.terminal+.68);
  const approachStart=k.release-4.0,advance=e(t,approachStart,k.release-1.6),put=e(t,k.release-1.6,k.release-.08);
  p.tray.position.set(-.20,1.03-.265*put,-.82+.58*advance);
  const xs=long?[-.29,.015,.32]:[.33,-.30,.012],angles=long?[
   seq(t,[[k.release,0],[k.first,.68],[k.first+.85,1.48]]),
   seq(t,[[k.first,0],[k.second,.68],[k.second+.85,1.48]]),
   seq(t,[[k.second,0],[k.terminal,.94],[k.terminal+.78,1.43]])]:
   [seq(t,[[k.release,0],[k.terminal,.94],[k.terminal+.78,1.43]]),0,0];
  p.row.forEach((g,i)=>{
   g.position.set(xs[i],.035,!long&&i>0?-.168:.18);g.rotation.z=-angles[i];
   g.userData.juice.scale.y=.013*(1-.95*e(angles[i],.5,1.40));
  });
  p.caught.forEach((o,i)=>{o.visible=long;o.scale.x=.15*e(t,i?k.second:k.first,(i?k.second:k.first)+.8);});
  const final=p.row[long?2:0],lip=world(final,.094,.33,0),strength=e(t,k.terminal-.30,k.terminal+.15)*(1-e(t,k.terminal+1,k.terminal+1.42));
  const landing=V(.62,.048,.15);stream(0,lip,landing,strength,.030);p.spill.scale.setScalar(Math.max(.001,pour));
  p.drain.rotation.x=different?.62*e(t,k.fall-.02,k.fall+.40):0;
  const aLoc=path(t,[[0,-.26,-1.24],[approachStart,-.26,-1.24],[k.release-1.6,-.26,-.70],[k.release+.40,-.26,-.70],[k.release+2.15,-.88,-.62],[24,-.88,-.62]]);
  aim(a,aLoc,{yaw:.05,lean:.10*(1-e(t,k.release-.12,k.release+.5)),look:.24});
  const grip=1-e(t,k.release-.07,k.release+.53);
  for(let j=0;j<2;j++)held(a,j,p.tray,(j?.35:-.35),.018,-.18,grip);
  const sidestep=different?1:0,bx=different?1.20:.96,bz=different?.61:.19;
  const pos=path(t,[[0,2.84,.21],[7.8,2.84,.21],[k.terminal-.40,1.81,.21],[k.terminal+.75,1.53,.21],[k.fall,bx,bz],[k.fall+.70,bx-.12,bz+.08],[23,bx-.12,bz+.08]]);
  fallen(b,pos,-1.25,.043-.05*sidestep*fall,fall,different?0:.74*Math.sin(Math.PI*fall));
 }
 function beadPosition(i,t,k,long){
  const delay=(i%8)*.080+Math.floor(i/8)*.024;
  const jitter=Math.sin(i*2.31),z=Math.cos(i*2.64),span=k.terminal;
  const positions=long?[
   [k.release+delay,-1.28,1.53,0],[k.first-.68+delay,-.72,1.16,.04*z],[k.first+delay,-.64,1.11,.055*z],
   [k.first+.90+delay,-.33,.94,.055*z],[k.second-.48+delay,-.02,.75,.05*z],[k.second+delay,.01,.74,.06*z],
   [k.second+.84+delay,.25,.58,.055*z],[span-.50+delay,.76,.41,.07*z]]:
   [[k.release+delay,-1.28,1.5,0],[k.release+.7+delay,-1.10,1.25,.065*z],[span-.48+delay,.76,.41,.065*z]];
  positions.push([span+.02+delay,.88,.08,z*.13],[span+.32+delay,.98+jitter*.05,.055,z*.25],[span+.78+delay,1.08+jitter*.30,.015,z*.52]);
  let j=1;while(j<positions.length-1&&t>positions[j][0])j++;
  const pre=positions[j-1],next=positions[j],u=raw(t,pre[0],next[0]);
  return V(mix(pre[1],next[1],u),mix(pre[2],next[2],u),mix(pre[3],next[3],u));
 }
 function trough(t,k,long,different){
  const garden=id==='cart',release=k.release,fall=e(t,k.fall,k.fall+1.00);
  p.shortRamp.visible=!long;p.inlet.visible=p.outlet.visible=long;
  const tilt=[e(t,k.first-.08,k.first+.67),e(t,k.second-.09,k.second+.72)];
  p.buckets.forEach((o,i)=>{
   o.position.z=long?0:-.77;p.stands[i].position.z=o.position.z;
   o.rotation.z=long?-1.10*tilt[i]:0;
  });
  if(garden){
   p.catch.position.set(-.59,.015,-.83);p.tap.rotation.z=1.4*e(t,release-.82,release);
   p.fill.forEach((o,i)=>{
    const fill=e(t,i?k.first+.5:release+.4,i?k.second-.20:k.first-.20)*(1-tilt[i]);
    o.visible=long&&fill>.01;o.scale.set(.218*fill,.012,.218*fill);o.position.y=-.036+.15*fill;
   });
   const flow=e(t,release,release+.45);
   stream(0,V(-1.2,1.39,0),V(-1.18,1.31,0),flow);
   if(long){
    stream(1,V(-1.18,1.35,0),V(-.83,1.27,0),flow);
    stream(2,V(-.83,1.26,0),V(-.65,1.1,0),flow);
    stream(3,world(p.buckets[0],.254,.12,0),V(-.005,.77,0),e(t,k.first+.26,k.first+.72));
    stream(4,world(p.buckets[1],.25,.12,0),V(.76,.408,0),e(t,k.second+.32,k.terminal-.15));
   }else{
    const u=e(t,release+.3,k.terminal-.22);
    stream(1,V(-1.17,1.31,0),V(mix(-1.17,.78,u),mix(1.31,.406,u),0),flow);
   }
   const splash=e(t,k.terminal-.22,k.terminal+.41);
   stream(5,V(.77,.405,0),V(1.14,.049,.08),splash);
   p.water.scale.setScalar(Math.max(.001,splash));
   const own=path(t,[[0,-1.85,-.50],[2,-1.85,-.50],[release-.85,-1.64,-.48],[release+.84,-1.64,-.48],[release+2.52,-1.87,-.82],[25,-1.87,-.82]]);
   aim(a,own,{yaw:.50,look:.13});held(a,1,p.tap,0,.02,0,e(t,release-1.6,release-.72)*(1-e(t,release+.27,release+.77)));
  }else{
   const carry=e(t,2.35,4.52);
   p.catch.position.set(mix(.93,.56,carry),.04+.42*Math.sin(Math.PI*carry),mix(.01,.76,carry));
   const ax=path(t,[[0,.85,.43],[2.35,.85,.43],[4.52,.46,.99],[release-.45,-1.43,.32],[release+.88,-1.43,.32],[release+2.1,-1.71,.54],[25,-1.71,.54]]);
   aim(a,ax,{yaw:mix(-2.72,2.77,e(t,3.5,release-.8)),look:.30,crouch:.64*Math.sin(Math.PI*e(t,1.1,4.9))});
   held(a,0,p.catch,-.17,.29,.12,e(t,1.65,2.34)*(1-e(t,4.49,4.81)));
   held(a,1,p.hopper,0,.12,.08,e(t,release-.92,release-.24)*(1-e(t,release+.49,release+.88)));
   p.hopper.rotation.z=-1.03*e(t,release-.12,release+.64);
   p.balls.forEach((o,i)=>{o.position.copy(beadPosition(i,t,k,long));o.rotation.z=-7*(o.position.x+1.3);});
   p.drip.position.y=mix(1.05,.05,(t*1.5)%1);
  }
  const side=different&&(garden||t>=k.terminal-.3);
  const destX=garden?1.22:(different?.98:1.13),destZ=garden?(different?.79:.105):(different?-1.22:.075);
  const points=[[0,3.04,.092],[6.5,3.04,.092],[k.terminal-.40,garden?1.85:1.95,.09]];
  if(side&&!garden)points.push([k.terminal+.48,1.95,.09],[k.terminal+1.55,2.01,-.52],[k.terminal+2.46,1.88,-1.22]);
  else points.push([k.terminal+.51,1.61,.09]);
  points.push([k.fall,destX,destZ],[k.fall+.85,destX-.11,destZ+.11],[24,destX-.11,destZ+.11]);
  const pos=path(t,points);
  fallen(b,pos,pos.walk?.75*pos.yaw-.27:-1.27,(garden?.044:.013)-(garden&&different?.07*fall:0),fall,!garden||!different?.69*Math.sin(Math.PI*fall):0);
  if(garden&&different){
   const weight=e(t,k.fall-.26,k.fall+.14)*(1-e(t,k.fall+.52,k.fall+.89));
   if(weight){VisitRig.placeShoe(b,1,V(1.22,.06-.105*weight,.79),-1.28,weight,.12);}
  }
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
  else trough(t,k,long,different);
  const focus=V(-.04,.72,-.08),dir=V(.55,.91,3.2);
  let width=7.05;
  if(id==='marbles')dir.set(1.25,1.72,3.05);
  if(id==='bridge')dir.set(-1.40,1.27,2.83);
  if(id==='lunch')dir.set(1.02,1.48,3.12);
  if(id==='cart')dir.set(.53,1.52,3.04);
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
   if(id==='marbles'&&different){
    if(t>k.terminal+1.54){dir.set(1.98,2.13,-2.88);focus.set(1.28,.50,-1.06);width=3.95;}
    else dir.y+=.72*near;
   }
   if(id==='cart'||id==='lunch'||id==='wagon'&&different)dir.y+=.89*near;
   if(different&&['wagon','blocks','bridge'].includes(id)){
    const side=e(t,k.second,k.terminal-.15);dir.x=mix(dir.x,-2.15,side);dir.y=mix(dir.y,2.22,side);
   }

   if(id==='lunch'&&t>5.7&&t<k.terminal){const closer=e(t,5.7,7.4)*(1-e(t,k.terminal-1.2,k.terminal));width=mix(width,2.75,closer);focus.y=mix(focus.y,.91,closer);}
   focus.x=mix(focus.x,b.root.position.x-.28,.45*reaction);
  }
  if(greet){
   const who=mode==='hello0'?a:b,loc=who.root.position.clone(),wave=e(time,.08,.72)*(1-e(time,2.08,2.94));
   const bench=id==='bridge'&&who===b;
   pose(who,at(loc.x,loc.z),time,{yaw:dir.x/dir.z,wave,waveSide:who===a?0:1,look:.01,sitting:bench?1:0,lift:bench?-.16:0,surface:id==='wagon'?(who===a?slope(loc.x):.12):0});
   focus.set(loc.x,.91,loc.z);width=3.18;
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
