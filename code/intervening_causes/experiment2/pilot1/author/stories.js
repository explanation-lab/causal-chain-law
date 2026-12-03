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
  const A=c==='A',B=c==='B',cart=node('Red wagon'),home=cart.position.clone(),gx=4.24;
  const depart=A?14.15:B?11.3:10.6;
  const roll=E(t,depart,A?19.74:B?16.95:12.8),grass=A?0:E(t,B?14.0:10.8,B?17.2:12.8);
  if(t>8.2){
   const x=mix(home.x,A?gx-.98:B?2.62:-1.06,roll),z=mix(0,-1.92,grass);
   keypos(cart,x,(floor(x-.56,z)+floor(x+.56,z))/2,z);cart.rotation.set(0,grass*.18,Math.atan2(floor(x+.56,z)-floor(x-.56,z),1.12));
   cart.children.filter(o=>o.name.startsWith('Wheel')).forEach(o=>o.rotation.z-=roll*(A?7:4)/.272);
  }
  const optA=track([0,-6.95,1.42,84],[8,-6.95,1.42,84],[13.98,-4.15,.53,78],[15.2,-3.78,.63,60],[18.5,-2.53,.66,82],[25,-2.53,.66,82]);
  const optB=track([0,-6.95,1.42,84],[3.4,-6.95,1.42,84],[9,.42,1.35,82],[12.9,2.42,.80,85],[14.1,2.92,.92,60],[15.55,3.31,1.00,50],[17.8,3.28,1.17,63],[19.4,3.13,1.27,75],[25,3.13,1.27,75]);
  const optC=track([0,-6.95,1.42,84],[3.4,-6.95,1.42,84],[9,.42,1.35,82],[13.5,3.45,.60,79],[14.9,3.92,.04,110],[16,4.10,-.01,110],[18.20,4.10,-.01,110],[20.00,3.62,-.53,65],[25,3.62,-.53,65]);
  walk(actor,t,A?optA:B?optB:optC,{look:.20*E(t,12,14),lean:B?.21*span(t,13.9,15,16.3,17.8):0});
  drink(actor,A?0:.99*span(t,B?14.4:15.2,B?15.55:16.5,17.5,18.65));
  const spill=V(4.05,floor(4.05,.70)+.028,.70);
  liquid(t,A?30:B?15.1:16.2,A?32:17.6,spill,1.03);
  const victim=track([0,6.20,.68,-82],[13.4,6.20,.68,-82],[18.2,4.82,.70,-86],[19.85,A?4.28:4.17,.72,-68],[20.58,A?4.55:4.33,.99,-40],[25,A?4.55:4.33,.99,-40]);
  settle(guest,t,victim,19.75,'knee');
  return [cart.position.clone(),...(A?[]:[spill])];
 }
 function blocks(t,c){
  const A=c==='A',B=c==='B',table=node('Activity table assembly');
  const tray=track([0,-2.65,.71,84],[7.5,-2.65,.71,84],[11.5,-1.10,.61,82],[13.2,-.27,.49,85],[15,-.10,.47,107],[25,-.10,.47,107]);
  const steady=track([0,-2.65,.71,84],[7.5,-2.65,.71,84],[11.5,-.77,.69,84],[13.45,.11,.47,139],[15,.19,.43,162],[25,.19,.43,162]);
  const carry=track([0,-2.65,.76,87],[9,-2.65,.76,87],[12,-.84,1.13,80],[15.9,1.42,1.54,78],[16.95,1.69,1.47,105],[25,1.69,1.47,105]);
  walk(actor,t,A?tray:B?steady:carry,{look:.15+.18*E(t,14,16),lean:B?.13*E(t,12.7,14.4):0});
  const v=track([0,3.39,1.12,-87],[11.8,3.39,1.12,-87],[16.25,A?1.22:1.34,.60,-84],[18.65,A?.84:.96,.51,-82],[20.2,A?.86:.69,.65,-46],[25,A?.86:.69,.65,-46]);
  settle(guest,t,v,A?18.45:19.75,A?'stand':'knee');
  const shake=A?span(t,13.18,13.42,13.42,14.14):0;
  table.position.x+=.065*shake;
  const start=B?14.10:17.23,end=B?18.94:19.42,drop=E(t,start,start+.53),roll=E(t,start+.30,end);
  const mat=p.mat;
  const home=local(actor,0,.90,.33);
  const target=A?home:V(.95,.143,.54);
  const launch=B?V(.27,.98,.49):V(1.98,.91,1.40);
  mat.position.copy(A?home:t<start?home:launch.clone().lerp(target,roll));
  if(!A&&t>=start)mat.position.y=mix(launch.y,.144,drop*drop);
  mat.rotation.set(0,actor.root.rotation.y*(1-drop),drop*3.0);mat.rotateX(roll*5.5);
  const hold=A?1:1-E(t,start-.36,start+.21);
  grasp(actor,mat,[[-.21,0,.015],[.21,0,.015]],hold);
  const fallStart=A?15.25:B?11.78:10.8;
  for(let j=0;j<8;j++){
   const o=node('Tower block '+(j+1));if(t<9)continue;
   const orig=o.position.clone(),tilt=E(t,fallStart,fallStart+1.5),height=j/7;
   if(B){o.position.x-=.14*tilt*height*height;o.rotation.z+=.20*tilt*height;continue;}
   if(j<3)continue;
   const onset=(A?16.78:10.9)+(7-j)*.065,tip=E(t,onset,onset+.53),flight=E(t,onset+.42,A?18.46:12.35);
   const hit=point(guest.legs[0][1],-.055,0,.06);
   const dest=A&&j===7?hit:V(A?.38+.12*j:.80+.04*(j%2),A?.10:.16+(j-3)*.047,A?.60-.13*(j%3):-.64);
   const position=orig.clone().lerp(dest,flight);position.y=mix(orig.y,dest.y,flight*flight);
   o.position.copy(position);o.position.x+=tilt*height*.09+Math.sin(pi*flight)*.08;
   o.rotation.z-=height*(tip*.50+flight*(1.22+.19*(j%3)));
   if(A&&j===7){const land=E(t,18.47,19.05);o.position.lerp(V(1.10,.087,.73),land);}
  }
  if(B){for(const [j,idx] of [[0,6],[1,7]]){const o=node('Tower block '+idx);hand(actor,j,point(o,j?.09:-.10,-.03,.07),E(t,13.5,14.64));}}
  return [node('Tower block 7').position.clone(),mat.position.clone()];
 }
 function shelf(t,c){
  p.lastBook.visible=false;
  const A=c==='A',B=c==='B',cart=node('Rolling book cart'),box=node('Overhanging box'),shelf=node('Freestanding shelf');
  const boxAt=A?17.42:B?11.55:10.58,impact=A?19.48:20.05;
  // Keep Ben's original supported seated reading pose. His shoe stays put.
  const read=guest.root;read.position.set(1.55,-.525,.79);read.rotation.y=-.87;
  const flinch=span(t,impact-.10,impact+.25,impact+.75,impact+1.66);
  guest.head.rotation.x+=.22*flinch+.11*E(t,impact,impact+1);read.updateMatrixWorld(true);
  const shoe=point(guest.legs[0][2],-.01,-.035,.105);
  const at=A?track([0,-2.35,.43,89],[9,-2.35,.43,89],[13,-1.48,.33,102],[14.9,-1.57,.49,102],[15.3,-1.67,.55,95],[25,-1.67,.55,95]):
   B?track([0,-2.50,.48,88],[8.7,-2.50,.48,88],[12.85,-.26,.45,88],[14.55,.16,.50,53],[17.7,.37,.86,40],[20,.60,1.05,67],[25,.60,1.05,67]):
   track([0,-2.5,.52,92],[8.7,-2.5,.52,92],[13.4,-.65,.48,131],[15.45,-.51,.46,145],[17.10,-.39,.53,81],[20.15,.59,1.04,65],[25,.59,1.04,65]);
  const loc=walk(actor,t,at,{look:.18*E(t,11,12),headTurn:B?-.32*span(t,11.4,12.4,14,15.6):0});
  const heading=loc.yaw;
  cart.scale.setScalar(1);keypos(cart,loc.x+.61*Math.sin(heading),.014,loc.z+.61*Math.cos(heading));cart.rotation.set(0,heading-pi/2,0);
  const firstBook=cart.children.find(o=>o.name.startsWith('Library_book'));
  const books=cart.children.filter(o=>o.name.startsWith('Library_book'));
  if(!A&&!B){books.forEach((o,i)=>{o.visible=i===0&&t<15.78;});}
  else books.forEach(o=>o.visible=true);
  grasp(actor,cart,[[-.39,.88,.16],[-.39,.88,-.16]]);
  if(!A&&!B&&firstBook){
   const k=E(t,14.05,15.78);const book=p.lastBook;
   if(book){book.visible=t>=14.05;firstBook.visible=t<14.05;
    const here=point(cart,.05,.78,0),there=V(-.36,1.28,-.13);book.position.copy(here.lerp(there,k));book.rotation.set(0,0,0);
    hand(actor,0,book.position.clone(),span(t,13.8,14.3,15.75,16.2));}
  }
  const rock=A?Math.sin((t-14.8)*10)*span(t,14.8,15.03,17.1,18.26)*.052:0;shelf.rotation.z=rock;
  if(t>9){
   const origin=box.position.clone(),u=E(t,boxAt,boxAt+1.28),f=E(t,boxAt+1.23,A?impact:boxAt+2.21);
   const end=A?shoe.clone().add(V(0,.15,0)):V(1.13,.49,.36);
   box.position.lerp(end,f);box.position.y=mix(origin.y,end.y,f*f);
   box.position.x+=Math.sin(pi*f)*.20+u*(1-f)*.10;
   box.rotation.z=-u*.58-f*(A?.60:.92);
   if(A){const rest=E(t,impact,impact+.64);box.position.lerp(shoe.clone().add(V(.32,.078,.15)),rest);box.rotation.z=mix(box.rotation.z,-pi/2,rest);}
  }
  return [box.position.clone(),shoe];
 }
 function picnic(t,c){
  const A=c==='A',B=c==='B',basket=node("Ava's wicker picnic basket"),table=node('Picnic table assembly');
  const route=track([0,-2.74,.76,87],[7.5,-2.74,.76,87],[10.8,-1.57,.59,90],[12.6,-.59,.49,91],[14.1,.19,.63,137],[15.5,.30,.59,151],[18.65,.30,.59,151],[20.4,-.06,.73,91],[25,-.06,.73,91]);
  walk(actor,t,route,{look:.26*E(t,12,14),lean:.12*span(t,13.1,14.4,18.3,19.3)});
  const path=track([0,2.89,.65,-81],[12.9,2.89,.65,-81],[17.40,1.70,.50,-85],[19.78,A?.92:1.04,A?.21:.62,-67],[20.65,1.29,.82,-34],[25,1.29,.82,-34]);
  settle(guest,t,path,19.75,'seat');
  const tilt=A?0:(B?-.98:1.17)*span(t,B?14.93:15.21,B?16.23:16.45,17.45,18.52);
  if(!A||t<12.65)drink(actor,tilt);
  if(A){const set=E(t,10.9,12.65);p.jug.position.lerp(V(-.92,.774,.14),set);p.jug.rotation.set(0,0,0);
   grasp(actor,p.jug,[[-.13,.20,.015],[.15,.19,.03]],1-E(t,12.26,12.77));}
  // The maker's original hand remains on the wicker handle until the basket rests.
  if(t>9){
   const start=A?15.2:B?11.38:10.71,angle=E(t,start,start+1.45),caught=B?E(t,13.15,14.72):0;
   const drop=B?0:E(t,start+1.14,A?19.72:13.24);
   const air=span(t,start+.48,start+1.2,start+1.4,A?19.75:13.35);
   const startPt=basket.position.clone(),end=A?point(guest.legs[0][1],-.05,0,.035):V(.78,.54,-.31);
   basket.position.lerp(end,drop);basket.position.y=mix(startPt.y,end.y,drop*drop);
   basket.position.x+=air*.10-.24*caught;basket.rotation.z=-angle*.85*(1-caught)-drop*.25;
   if(A){const rest=E(t,19.77,20.47);basket.position.lerp(V(1.15,.160,.29),rest);basket.rotation.z*=1-rest;}
   if(B)hand(actor,0,point(basket,-.195,.10,.08),span(t,12.95,14.16,16.15,17.10));
  }
  table.position.x+=A?.07*span(t,13.88,14.17,14.17,14.69):0;
  const dst=V(.89,.033,.58);liquid(t,A?30:B?15.25:16.15,A?32:17.88,dst,.93);
  return [basket.position.clone(),dst];
 }
 function doorway(t,c){
  const A=c==='A',B=c==='B',garden=id==='steps',spill=V(-.30,.024,.85);
  const start=garden?14.38:B?14.65:16.32,hit=garden?19.76:20.1;
  // There is a neutral hold with the hazard visibly at rest before the approach.
  const open=A?0:E(t,start+.68,hit-.05);
  p.hinge.rotation.y=1.48*open;
  const angle=p.hinge.rotation.y,knob=point(p.hinge,-.94,.93,.11);
  const dest=V(1.51,0,.58);
  const visitor= A?track([0,2.72,.93,-87],[10.7,2.72,.93,-87],[16.1,1.84,.81,-86],[19.6,garden?.72:1.05,.85,-72],[20.5,garden?.58:.92,1.03,-46],[25,garden?.58:.92,1.03,-46]):
   track([0,2.72,.53,-87],[12.5,2.72,.53,-87],[17,2.15,.57,-89],[hit,1.63,.46,-80],[hit+.7,1.90,.82,-44],[25,1.90,.82,-44]);
  settle(guest,t,visitor,hit,'knee');
  const approach=garden?track([0,-1.85,1.07,92],[8.1,-1.85,1.07,92],[13.01,-1.06,.96,91],[16.76,-.74,.96,84],[17.25,-.55,.99,87],[19.2,-.67,.79,81],[25,-.67,.79,81]):
    track([0,-1.93,.82,87],[8.2,-1.93,.82,87],[11.8,-1.08,.83,78],[14.95,-.55,.82,81],[17,.03,.85,85],[25,.03,.85,85]);
  let approachDoor;
  if(garden||B)approachDoor=track([0,-1.85,1.05,80],[8.7,-1.85,1.05,80],[12.0,-.67,.89,93],[start,.28,.12,140],[start+1,.33,-.20,147],[hit-.13,1.06,.63,118],[21.0,1.05,.63,140],[21.85,.73,-.10,165],[22.6,.72,-.09,140],[23.65,.37,.32,30],[25,.37,.32,30]);
  else approachDoor=track([0,-1.78,.86,83],[7.5,-1.78,.86,83],[10.5,-.87,.67,65],[12.6,-.52,.73,94],[14.14,-.52,.73,94],[start,.28,.12,140],[start+1,.33,-.20,147],[hit-.13,1.06,.63,118],[21.0,1.05,.63,140],[21.85,.73,-.10,165],[22.6,.72,-.09,140],[23.65,.37,.32,30],[25,.37,.32,30]);
  walk(actor,t,A?approach:approachDoor,{look:.2*span(t,9,10,14,16),headTurn:!A?-.16*E(t,17.4,18.6):0,lean:!garden&&(A||!B)?.13*span(t,10,11,14.8,16.4):0});
  if(!A)hand(actor,1,knob,span(t,start-.58,start+.33,hit-.06,hit+.55));
  const picked=E(t,21.64,22.72);
  const first=V(.80,garden?.16:.99,-.86),second=V(1.27,garden?.333:1.00,-.89);
  for(const [item,pos,chosen] of [[p.first,first,B],[p.second,second,!A&&!B]]){
   item.position.copy(pos);item.rotation.set(0,0,0);
   if(chosen){
    const held=local(actor,.20,garden&&B?.26:.91,.35);
    item.position.lerp(held,picked);item.rotation.z=(garden&&B?.16:-.12)*picked;
    hand(actor,1,point(item,0,garden&&B?.68:0,.035),E(t,21.23,22.10));
   }
  }
  if(garden){
   const creator=track([0,-.78,.95,27],[3.55,-.78,.95,27],[4.62,-.84,.92,-70],[7.15,-2.94,1.08,-83],[8.3,-3.05,1.03,62],[25,-3.05,1.03,62]);
   walk(maker,t,creator,{look:.32*span(t,1.7,2.4,5.0,5.7)});
   const pour=span(t,1.24,2.4,3.18,3.95);
   p.sack.position.copy(local(maker,.18,.84,.29));p.sack.rotation.set(.15,0,1.75*pour);
   hand(maker,1,point(p.sack,.05,.095,0));
   const landing=point(p.sack,0,.24,0);
   p.balls.forEach((o,i)=>{
    const offset=(i%5)*.087+(i%3)*.017,start=1.82+offset;
    o.visible=t>=start;
    const fall=E(t,start,start+.53),travel=E(t,start+.4,4.83+offset);
    const x=-.66+.094*i,z=.96+Math.sin(i*1.9)*.21;
    const source=t<3.4?landing:V(-.65,.78,1.16);
    o.position.set(mix(source.x,x,travel),mix(source.y,i===0?.055:.040,fall*fall)+.055*Math.abs(Math.sin(travel*pi*2))*(1-travel),mix(source.z,z,travel));
    if(!A&&!B){const clear=E(t,10.55+offset,13.22+offset);o.position.x+=.22*clear;o.position.z+=clear*(.92+.10*Math.sin(i));}
    if(A&&i===0){
     const move=E(t,16.98,19.64);
     o.position.lerp(V(.64,.047,.91),move);o.rotation.z=-25*move;
    }
   });
  }else{
   const wet=node('Wet floor');const clean=!A&&!B?E(t,9.95,12.72):0;
   const grow=A?E(t,13.05,16.68):B?.44*E(t,9.95,14.15):0;
   const size=(.02+.98*E(t,.95,3.75))*(1-clean);
   wet.scale.set(size*(.78+.56*grow),size,size*(.70+.07*grow));wet.position.set(-.24+.66*grow,.014,.67+.11*grow);wet.visible=size>.01;
   const sweep=span(t,10.15,11.3,A?15.95:12.30,A?16.42:12.85);
   const shaft=p.mop;
   shaft.position.copy(local(actor,.16,.012,.44));shaft.position.y=.022;shaft.rotation.set(-.37,0,.30*Math.sin((t-10)*4)*sweep-.18);
   if(!A&&t>(B?8.0:12.9)){keypos(shaft,-.96,.022,.31);shaft.rotation.set(-.31,0,-.12);}
   else grasp(actor,shaft,[[0,.90,0],[0,.65,0]]);
   p.striker.rotation.z=!A&&!B?Math.sin(t*25)*span(t,14.18,14.33,15.2,15.6)*.59:0;
  }
  return [A?spill:knob];
 }
 const runs={wagon,blocks,shelf,picnic,puddle:doorway,steps:doorway};
 return runs[id];
}
