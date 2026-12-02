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
   metrics.grips=[2.25,3.27,4.47,5.22,5.84].flatMap(t=>{
    sample(t,'A');const top=t>4,obj=props.blocks[top?3:2];
    return [0,1].map(i=>palm(owner,i).distanceTo(obj.position.clone().add(V(top?.138:.162,top?-.072:-.064,(i?1:-1)*(top?.182:.215)))));
   });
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
  if(id==='bicycle'){
   // Measure the shoe mesh, including its toe, against the pedal in the
   // pedal's local coordinates. The bike must start falling at contact.
   let min=Infinity,best=0;const pedal=props.pedal,v=V(0,0,0);
   for(let i=0;i<=24;i++){const t=15.75+i/40;sample(t,'A');const inverse=pedal.matrixWorld.clone().invert();
    for(const leg of visitor.legs)leg[2].traverse(o=>{if(!o.isMesh)return;
     const pos=o.geometry.getAttribute('position');for(let j=0;j<pos.count;j++){
      v.fromBufferAttribute(pos,j).applyMatrix4(o.matrixWorld).applyMatrix4(inverse);
      const dx=Math.max(0,Math.abs(v.x)-.5)*pedal.scale.x,dy=Math.max(0,Math.abs(v.y)-.5)*pedal.scale.y,dz=Math.max(0,Math.abs(v.z)-.5)*pedal.scale.z;
      const d=Math.hypot(dx,dy,dz);if(d<min){min=d;best=t;}
     }});
   }
   metrics.shoeToPedal=min;metrics.closestAt=best;
  }
  return metrics;
 },id);
}
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader','--use-angle=metal']});
 try{for(const id of ['marbles','rope','bicycle','blocks','lunch','cart']){
  const p=await browser.newPage({viewport:{width:384,height:288}});const m=await inspect(p,id);
  if(m.B){for(const c of ['B','C'])assert(m[c].visibleAtContact&&m[c].secondsFromReveal<1.05,id+' '+c+' corner');}
  if(m.grips)assert(Math.max(...m.grips)<.025,id+' grip '+Math.max(...m.grips).toFixed(3));
  if(m.handles){assert(Math.max(...m.handles)<.006);assert(m.cordRange[0]>-.006&&m.cordRange[1]>1.88);}
  if(id==='bicycle')assert(m.shoeToPedal<.018,'Toe-to-pedal gap '+m.shoeToPedal.toFixed(3));
  console.log(id,JSON.stringify({...m,...m.grips&&{grips:Math.max(...m.grips)},...m.handles&&{handles:Math.max(...m.handles)}}));
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
