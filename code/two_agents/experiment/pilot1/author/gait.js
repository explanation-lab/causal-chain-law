// Bake alternating footholds on the authored path. A contact has a world
// position and heading, so turning the body cannot drag the planted shoe.
const MapleWalk=(()=>{
 const bound=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
 const smooth=x=>x*x*(3-2*x),mix=(a,b,s)=>a+(b-a)*s;
 const turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
 function footprint(p,j){
  const side=(j?1:-1)*.107;
  return {x:p.x+side*Math.cos(p.yaw),z:p.z-side*Math.sin(p.yaw),yaw:p.yaw};
 }
 function plan(route,start,end){
  const samples=[];
  for(let i=0;i<=Math.ceil((end-start)*48);i++){
   const t=Math.min(end,start+i/48),{loc,opt}=route(t);
   const s={t,x:loc.x,z:loc.z,yaw:opt.yaw??loc.yaw??0,d:0},last=samples.at(-1);
   if(last)s.d=last.d+Math.hypot(s.x-last.x,s.z-last.z)+.13*Math.abs(turn(last.yaw,s.yaw));
   samples.push(s);
  }
  const steps=[[],[]],first=samples[0];
  function interval(lo,hi){
   const begin=samples[lo],last=samples[hi],length=last.d-begin.d;
   if(length<.004)return;
   function at(distance){
    const d=begin.d+bound(distance,0,length);
    let l=lo,r=hi;
    while(r-l>1){const m=(l+r)>>1;if(samples[m].d<=d)l=m;else r=m;}
    const a=samples[l],b=samples[r],u=b.d>a.d?bound((d-a.d)/(b.d-a.d),0,1):0;
    return {t:mix(a.t,b.t,u),x:mix(a.x,b.x,u),z:mix(a.z,b.z,u),yaw:a.yaw+u*turn(a.yaw,b.yaw)};
   }
   const count=Math.max(2,Math.ceil(length/.275)+1),unit=length/(count-1);
   for(let i=0;i<count;i++){
    const j=i%2,touch=footprint(at((i+1)*unit),j);
    const previous=steps[j].at(-1)?.to??footprint(begin,j);
    const from=at((i-.44)*unit).t,to=at((i+.44)*unit).t;
    // A slow approach includes a short swing and a longer stance.
    const mid=(from+to)/2,half=Math.min(.27,(to-from)/2);
    steps[j].push({start:mid-half,end:mid+half,from:previous,to:touch});
   }
  }
  let lo=0,rest=0;
  for(let i=1;i<samples.length;i++){
   if(samples[i].d-samples[i-1].d<.00004){rest++;continue;}
   if(rest>=12){interval(lo,i-rest-1);lo=i-1;}
   rest=0;
  }
  interval(lo,samples.length-1-rest);
  return t=>steps.map((events,j)=>{
   let last=footprint(first,j);
   for(const e of events){
    if(t<e.start)break;
    if(t>=e.end){last=e.to;continue;}
    const u=bound((t-e.start)/Math.max(.001,e.end-e.start),0,1),s=smooth(u);
    const dist=Math.hypot(e.from.x-e.to.x,e.from.z-e.to.z),lift=Math.min(.116,.036+.20*dist)*Math.sin(Math.PI*u);
    return {x:mix(e.from.x,e.to.x,s),z:mix(e.from.z,e.to.z,s),yaw:e.from.yaw+turn(e.from.yaw,e.to.yaw)*s,lift};
   }
   return {...last,lift:0};
  });
 }
 return {plan};
})();
