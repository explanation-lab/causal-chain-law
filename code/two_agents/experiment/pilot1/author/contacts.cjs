// With the authoring server running, check the animated rigs themselves.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=process.env.STUDIO_URL||'http://127.0.0.1:8361/code/two_agents/experiment/pilot1/author/studio.html';

async function inspect(page,id){
 await page.goto(base+'?context='+id);await page.evaluate(()=>sceneReady);
 return page.evaluate(id=>{
  const {T,V,props,blindWalls,blindTurn,failX,altZ}=stage;
  const {visitor,owner,palm,poseStory}=storyRig,metrics={};
  const sample=(t,c)=>{poseStory(t,c);stage.scene.updateMatrixWorld(true);};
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
    return [0,1].map(j=>palm(owner,j).distanceTo(block.localToWorld(V(i===1?.235:.221,0,(j?1:-1)*(i===1?.241:.231)))));
   });
   sample(8.45,'B');const [base,middle,top]=props.blocks;
   metrics.forwardOverhang=base.position.x-top.position.x;
   if(!(base.position.x>middle.position.x&&middle.position.x>top.position.x&&metrics.forwardOverhang>.30))throw Error('Tower must project into June’s approach');
  }
  if(id==='rope'){
   metrics.handles=[];let lowest=Infinity,highest=-Infinity;
   for(let i=0;i<30;i++){drawStudy('story',i/24,'A');
    for(const j of [0,1])metrics.handles.push(palm(owner,j).distanceTo(props.handles[j].position));
    const pos=props.cord.geometry.getAttribute('position');for(let n=0;n<pos.count;n++){lowest=Math.min(lowest,pos.getY(n));highest=Math.max(highest,pos.getY(n));}}
   metrics.cordRange=[lowest,highest];
  }
  if(id==='lunch'){
   metrics.grips=[];for(const c of ['A','B','C'])for(let frame=0;frame<540;frame++){
    sample(frame/24,c);
    for(const j of [0,1])metrics.grips.push(palm(visitor,j).distanceTo(props.tray.localToWorld(V(j?.242:-.242,-.025,.034))));
   }
  }
  if(id==='lunch'){
   const drift=[];let previous=null;
   for(let i=0;i<=138;i++){
    sample(9.80+i/24,'B');const soles=visitor.legs.map(leg=>leg[2].getWorldPosition(V()));
    if(previous)soles.forEach((sole,j)=>{if(sole.y<.088&&previous[j].y<.088)drift.push(sole.distanceTo(previous[j]));});
    previous=soles;
   }
   drift.sort((a,b)=>a-b);metrics.plantedFrames=drift.length;metrics.plantedDrift95=drift[Math.floor(.95*drift.length)];
   if(drift.length<80||metrics.plantedDrift95>.009)throw Error('Zoe’s planted foot drifts '+JSON.stringify(metrics.plantedDrift95));
  }
  if(id==='cart'){
   metrics.grips=[5.2,5.7,6.7,7.55,7.84].flatMap(t=>{
    sample(t,'B');return [0,1].map(j=>palm(owner,j).distanceTo(props.cart.localToWorld(V(.90,.95,j?.135:-.135))));
   });
   sample(7.84,'B');const release=props.cart.position.x;
   sample(12.98,'B');const away=visitor.root.position.z-stage.mainZ;
   if(!(release-props.cart.position.x>1.50&&away>.75))throw Error('Milo must clear the moving cart on the detour');
  }
  if(id==='orchard_gate'){
   metrics.grips=[2.25,3.5,5.25,7.93].map(t=>{sample(t,'A');return palm(owner,0).distanceTo(props.gate.localToWorld(props.gateGrip.clone()));});
   let near=Infinity,clear=Infinity;
   // Only the moving end of the leaf can reach Ben at the fork.
   for(const c of ['A','B'])for(let i=0;i<=40;i++){
    sample(8.90+i/40,c);
    for(const leg of visitor.legs){
     const v=props.gate.worldToLocal(leg[1].getWorldPosition(V()));
     const distance=Math.hypot(Math.max(0,-1.68-v.x,v.x),Math.max(0,Math.abs(v.z)-.05));
     if(c==='A')near=Math.min(distance,near);else clear=Math.min(distance,clear);
    }
   }
   metrics.shinToGate={A:near,B:clear};
   if(!(near<.10&&clear>.105))throw Error('Gate contact and evasion '+JSON.stringify(metrics.shinToGate));
  }
  return metrics;
 },id);
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--use-angle=metal']});
 try{for(const id of ['marbles','rope','orchard_gate','blocks','lunch','cart']){
  const p=await browser.newPage({viewport:{width:384,height:288}});const m=await inspect(p,id);
  if(m.B){for(const c of ['B','C'])assert(m[c].visibleAtContact&&m[c].secondsFromReveal<1.05,id+' '+c+' corner');}
  if(m.grips)assert(Math.max(...m.grips)<.025,id+' grip '+Math.max(...m.grips).toFixed(3));
  if(m.handles){assert(Math.max(...m.handles)<.006);assert(m.cordRange[0]>-.006&&m.cordRange[1]>1.88);}
  console.log(id,JSON.stringify({...m,...m.grips&&{grips:Math.max(...m.grips)},...m.handles&&{handles:Math.max(...m.handles)}}));
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
