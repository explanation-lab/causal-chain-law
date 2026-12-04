// With the authoring server running, check the animated rigs themselves.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.STUDIO_URL||'http://127.0.0.1:8361/code/two_agents/experiment/pilot1/author/studio.html';

async function inspect(page,id){
 await page.goto(base+'?context='+id);await page.evaluate(()=>sceneReady);
 return page.evaluate(async id=>{
  const {T,V,props,blindWalls,blindTurn,failX,altZ}=stage;
  const {visitor,owner,palm,poseStory}=storyRig,metrics={};
  const sample=(t,c)=>{poseStory(t,c);stage.scene.updateMatrixWorld(true);};
  // At least one shoe should stay planted as the other one advances.
  const window=id==='wagon'?[15.35,17.95]:id==='lunch'?[11,15.75]:[15.65,17.81];
  let previousFeet=null,stableFrames=0,movingFrames=0;
  const range=[{min:Infinity,max:-Infinity},{min:Infinity,max:-Infinity}];
  for(let t=window[0];t<=window[1];t+=1/24){
   sample(t,'C');const feet=visitor.legs.map(leg=>leg[2].getWorldPosition(V()));
   feet.forEach((f,j)=>{range[j].min=Math.min(range[j].min,f.y);range[j].max=Math.max(range[j].max,f.y);});
   if(previousFeet){
    movingFrames++;
    if(feet.some((f,j)=>f.distanceTo(previousFeet[j])<.004))stableFrames++;
   }
   previousFeet=feet;
  }
  metrics.stanceFraction=stableFrames/movingFrames;
  if(metrics.stanceFraction<.90||range.some(r=>r.max-r.min<.05))throw Error('Missing planted or swinging step in '+id);
  if(blindTurn){
   const hit=id==='cart'?19:18.2;
   for(const c of ['B','C']){
    let lastBlocked=0,lastClear=false;
    // Sample the sight line from between the eyes to the point of contact.
    for(let i=0;i<=Math.round(hit*24);i++){
     const t=i/24;sample(t,c);
     const eye=visitor.head.localToWorld(V(0,.18,.17)),target=V(failX,.04,altZ);
     const dir=target.sub(eye),distance=dir.length();
     const ray=new T.Raycaster(eye,dir.normalize(),0,distance);
     lastClear=!ray.intersectObjects(blindWalls,false).length;
     if(!lastClear)lastBlocked=t;
    }
    metrics[c]={secondsFromReveal:hit-lastBlocked,visibleAtContact:lastClear};
   }
  }
  if(id==='blocks'){
   metrics.grips=[2.23,3.2,3.91,6.25,7.5,8.17].flatMap(t=>{
    sample(t,'A');const i=t<5?1:2,block=props.blocks[i];
    return [0,1].map(j=>palm(owner,j).distanceTo(block.localToWorld(V(i===1?.235:.263,0,(j?1:-1)*(i===1?.241:.231)))));
   });
   sample(8.45,'B');const [base,middle,top]=props.blocks;
   metrics.forwardOverhang=base.position.x-top.position.x;
   if(!(base.position.x>middle.position.x&&middle.position.x>top.position.x&&metrics.forwardOverhang>.30))throw Error('Tower must project into June’s approach');
  }
  if(id==='bridge'){
   metrics.grips=[5.10,6.90,7.40,7.90,8.22].flatMap(t=>{
    sample(t,'A');return [0,1].map(j=>palm(owner,j).distanceTo(props.panel.localToWorld(V((j?1:-1)*.216,.64,-.68))));
   });
   sample(6.90,'A');const initial=props.panel.position.z;
   sample(7.59,'A');const leading=visitor.legs[1][2].getWorldPosition(V());
   sample(8.22,'A');const dropped=visitor.legs[1][2].getWorldPosition(V());
   if(!(initial-props.panel.position.z>1.1&&Math.abs(dropped.x-stage.gateX)<.49&&leading.y-dropped.y>.36))
    throw Error('John’s leading shoe must drop inside the exposed opening');
   sample(9.05,'B');if(visitor.root.position.x>stage.gateX-.72)throw Error('John must stop on the near bank');
  }
  if(id==='lunch'){
   metrics.grips=[];for(const c of ['A','B','C'])for(let frame=0;frame<540;frame++){
    sample(frame/24,c);
    for(const j of [0,1])metrics.grips.push(palm(visitor,j).distanceTo(props.tray.localToWorld(V(j?.316:-.316,.010,-.092))));
   }
  }
  if(id==='lunch'){
   const drift=[];let previous=null;
   for(let i=0;i<=138;i++){
    sample(9.80+i/24,'B');const soles=visitor.legs.map(leg=>leg[2].getWorldPosition(V()));
    if(previous)soles.forEach((sole,j)=>{if(sole.y<visitor.soles[j].offset+.019&&previous[j].y<visitor.soles[j].offset+.019)drift.push(sole.distanceTo(previous[j]));});
    previous=soles;
   }
   drift.sort((a,b)=>a-b);metrics.plantedFrames=drift.length;metrics.plantedDrift95=drift[Math.floor(.95*drift.length)];
   if(drift.length<80||metrics.plantedDrift95>.009)throw Error('Zoe’s planted foot drifts '+JSON.stringify(metrics.plantedDrift95));
   for(const c of ['B','C']){
    const edge=altZ+.67;
    for(const t of [16.32,16.93,17.30,17.65,18.15,18.50,19.12]){
     sample(t,c);if(visitor.legs.some(leg=>leg[2].getWorldPosition(V()).z<edge+.11))
      throw Error('Zoe walks through the bench');
    }
    const seat=visitor.root.getObjectByName('Seat_of_trousers002');
    const bottom=()=>new T.Box3().setFromObject(seat,true).min.y;
    if(Math.abs(bottom()-.452)>.006||Math.abs(props.seatHalves[0].rotation.z)>.001)
     throw Error('Zoe’s trousers must rest on the intact bench');
    for(let f=390;f<510;f++){
     sample(f/24,c);
     for(const leg of visitor.legs)if(new T.Box3().setFromObject(leg[0],true).min.y<-.001)
      throw Error('A leg goes below the ground at '+f/24);
    }
    if(Math.abs(bottom()-.004)>.008||Math.abs(props.seatHalves[0].rotation.z)<.55)
     throw Error('Zoe must land on her bottom after the seat splits');

   }
  }
  if(id==='cart'){
   metrics.grips=[5.2,5.7,6.7,7.55,7.84].flatMap(t=>{
    sample(t,'B');return [0,1].map(j=>palm(owner,j).distanceTo(props.cart.localToWorld(V(.90,.95,j?.135:-.135))));
   });
   sample(7.84,'B');const release=props.cart.position.x;
   sample(12.98,'B');const away=visitor.root.position.z-stage.mainZ;
   if(!(release-props.cart.position.x>1.50&&away>.75))throw Error('Milo must clear the moving cart on the detour');
  }
  if(id==='wagon'){
   // Exercise the actual shoe vertices on the new side entry, through the
   // board break, and on the intact board on which Ben catches himself.
   const vertices=[];
   for(const leg of visitor.legs){
    leg[0].traverseVisible(mesh=>{
     if(!mesh.isMesh)return;
     const attr=mesh.geometry.attributes.position;
     const points=Array.from({length:attr.count},(_,i)=>V().fromBufferAttribute(attr,i));
     vertices.push({mesh,points});
    });
   }
   const tread=new T.Box3().setFromObject(props.entryTread);
   // Both halves start level. Their bounds also give the deck elevation and edges.
   sample(0,'B');
   const intact=new T.Box3().setFromObject(props.board[0]).union(new T.Box3().setFromObject(props.board[1]));
   let intrusion=0;
   const inside=V(),wood=props.board.map(hinge=>hinge.children[0]);
   for(const c of ['B','C'])for(let frame=c==='B'?240:420;frame<540;frame++){
    sample(frame/24,c);
    const local=wood.map(half=>half.matrixWorld.clone().invert());
    for(const {mesh,points} of vertices)for(const point of points){
     const v=point.clone().applyMatrix4(mesh.matrixWorld);
     let surface=.002;
     if(v.x>=tread.min.x&&v.x<=tread.max.x&&v.z>=tread.min.z&&v.z<=tread.max.z)surface=tread.max.y;
     if(v.z>=intact.min.z&&v.z<=intact.max.z){
      surface=intact.max.y;
      if(v.x>=intact.min.x&&v.x<=intact.max.x){
       // Transform into each actual finite plank. A tilted upper plane
       // extended across the opening would reject a shoe in clear air.
       surface=Math.abs(v.x-1)<.10?.085:.004;
       for(let i=0;i<wood.length;i++){
        inside.copy(v).applyMatrix4(local[i]);
        const depth=Math.min(...['x','y','z'].map(k=>(.5-Math.abs(inside[k]))*wood[i].scale[k]));
        intrusion=Math.max(intrusion,depth);
       }
      }
     }
     intrusion=Math.max(intrusion,surface-v.y);
    }
   }
   metrics.boardwalkPenetration=intrusion;
   if(intrusion>.006)throw Error('Shoe crosses a board by '+intrusion+' metres');
   for(const condition of ['B','C']){
    sample(18.52,condition);const before=visitor.legs[1][2].getWorldPosition(V()).y;
    sample(19.46,condition);const after=visitor.legs[1][2].getWorldPosition(V());
    if(before-after.y<.17||Math.abs(after.x-1)>.12)throw Error('Ben’s foot must drop into the opening');
    let gap=Infinity;
    for(const {mesh,points} of vertices)for(const point of points){
     const v=point.clone().applyMatrix4(mesh.matrixWorld);
     if(v.x>.594&&v.x<.75&&v.z>altZ+.01&&v.z<altZ+.22)gap=Math.min(gap,v.y-intact.max.y);
    }
    if(gap<-.003||gap>.008)throw Error('The near knee misses the intact board by '+gap);
   }
   // Compare the moving shoe mesh and wagon back at the instant of the kick.
   sample(6.96,'A');
   const shoe=owner.legs[1][2],rear=new T.Box3(V(-.325,.295,-.708),V(.325,.549,-.640));
   let kickClearance=Infinity;
   shoe.traverse(mesh=>{
    if(!mesh.isMesh||!mesh.visible)return;
    const vertices=mesh.geometry.getAttribute('position');
    for(let i=0;i<vertices.count;i++){
     const vertex=props.wagon.worldToLocal(mesh.localToWorld(V().fromBufferAttribute(vertices,i)));
     kickClearance=Math.min(kickClearance,rear.distanceToPoint(vertex));
    }
   });
   metrics.kickClearance=kickClearance;
   if(kickClearance>.025)throw Error('Maya’s shoe misses the wagon by '+kickClearance);
   const body=new T.Box3(V(-.37,.29,-.70),V(.37,.55,.70)),distances={};
   for(const c of ['A','B']){
    let nearest=Infinity;
    for(let frame=0;frame<=58;frame++){
     sample(7.18+frame/24,c);
     for(const leg of visitor.legs)nearest=Math.min(nearest,body.distanceToPoint(props.wagon.worldToLocal(leg[1].getWorldPosition(V()))));
    }
    distances[c]=nearest;
   }
   metrics.shinToWagon=distances;
   if(!(distances.A<.075&&distances.B>.17))throw Error('Bump and dodge '+JSON.stringify(distances));
  }
  if(['wagon','bridge','cart'].includes(id)){
   const draw=await createVisitCamera();
   for(const [i,child] of [owner,visitor].entries()){
    draw('hello'+i,1.75,'A',4.125);
    const shoes=child.legs.map(leg=>new T.Box3().setFromObject(leg[2],true));
    for(const shoe of shoes){
     if(id==='wagon'){
      if(shoe.min.y<.2725||shoe.min.y>.295||shoe.min.z<altZ-.90||shoe.max.z>altZ+.90)
       throw Error(child.name+' must be standing on the boardwalk');
     }else if(shoe.min.z<2.64+.13||shoe.min.y<-.031||shoe.min.y>-.005)
      throw Error(child.name+' must be on the grass clear of the stone border');
    }
   }
  }
  return metrics;
 },id);
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--allow-file-access-from-files','--enable-unsafe-swiftshader','--use-angle=metal']});
 try{for(const id of ['marbles','bridge','wagon','blocks','lunch','cart']){
  const p=await browser.newPage({viewport:{width:384,height:288}});const m=await inspect(p,id);
  if(m.B){for(const c of ['B','C'])assert(m[c].visibleAtContact&&m[c].secondsFromReveal<1.05,id+' '+c+' corner '+JSON.stringify(m[c]));}
  if(m.grips)assert(Math.max(...m.grips)<.025,id+' grip '+Math.max(...m.grips).toFixed(3));
  console.log(id,JSON.stringify({...m,...m.grips&&{grips:Math.max(...m.grips)}}));
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
