// Each profile is measured in the tipping plane. Parts that occupy different
// depth lanes (a watering rose and a handle, for example) pass one another.
function tippingContact(kind,space){
 const circle=(x,y,r)=>Array.from({length:20},(_,i)=>[x+r*Math.cos(i*Math.PI/10),y+r*Math.sin(i*Math.PI/10)]);
 const rect=(l,b,r,t)=>[[l,b],[r,b],[r,t],[l,t]];
 const poly=(points,z,r)=>({points,z,r});
 const scooter=kind==='bridge',cup=kind==='lunch';
 const parts=scooter?[
  poly(circle(0,.105,.103),0,.05),poly(circle(0,1.01,.103),0,.05),
  poly(rect(-.088,.145,-.022,.955),0,.08),poly(rect(-.105,.275,-.085,.865),0,.062),
  poly(rect(.006,.161,.085,.239),0,.19)
 ]:cup?[poly([[-.064,.01],[.064,.01],[.09,.32],[-.09,.32]],0,.09)]:[
  poly([[-.291,0],[-.001,0],[.029,.32],[-.003,.42],[-.289,.42],[-.321,.32]],0,.15),
  poly([[-.294,.38],[-.25,.36],[.005,.38],[.008,.54],[-.146,.636],[-.301,.54]],-.02,.026),
  poly([[-.14,.10],[-.03,.10],[-.005,.46],[-.114,.46]],.30,.075)
 ];
 const hull=parts.flatMap(s=>s.points),pivot=cup?.064:0;
 function offset(angle){
  const c=Math.cos(angle),s=Math.sin(angle);
  return scooter?[-.105*s,.105*(1-c)]:[pivot*(1-c),-Math.min(...hull.map(([x,y])=>y*c-x*s))];
 }
 function shape(angle,base){
  const [ox,oy]=offset(angle),c=Math.cos(angle),s=Math.sin(angle);
  return parts.map(p=>({...p,points:p.points.map(([x,y])=>[base+ox+x*c+y*s,oy+y*c-x*s])}));
 }
 function overlaps(a,b){
  for(const polygon of [a,b])for(let i=0;i<polygon.length;i++){
   const [x,y]=polygon[i],[u,v]=polygon[(i+1)%polygon.length],nx=y-v,ny=u-x;
   let lo=Infinity,hi=-Infinity,lo2=Infinity,hi2=-Infinity;
   for(const [px,py] of a){const d=nx*px+ny*py;lo=Math.min(lo,d);hi=Math.max(hi,d);}
   for(const [px,py] of b){const d=nx*px+ny*py;lo2=Math.min(lo2,d);hi2=Math.max(hi2,d);}
   if(hi<=lo2 || hi2<=lo)return false;
  }
  return true;
 }
 const table=[],step=.0125;
 function sample(i){
  if(table[i]!==undefined)return table[i];
  const next=shape(i*step,space);
  function hits(angle){return shape(angle,0).some(a=>next.some(b=>Math.abs(a.z-b.z)<=a.r+b.r&&overlaps(a.points,b.points)));}
  let hi=.035;
  for(;hi<=1.62&&!hits(hi);hi+=.035){}
  let lo=hi-.035;
  if(hi<=1.62)for(let j=0;j<11;j++){const m=(lo+hi)/2;if(hits(m))hi=m;else lo=m;}
  return table[i]=lo;
 }
 function limit(next){const n=next/step,i=Math.floor(n);return sample(i)+(sample(i+1)-sample(i))*(n-i);}
 const atContact=limit(0);
 function angles(t,k,long,rest,end){
  const advance=(from,to)=>Math.max(0,Math.min(1,(t-from)/(to-from)));
  const accelerate=u=>u*(.30+.70*u);
  const final=rest*accelerate(advance(long?k.second:k.release,end));
  if(!long)return [final,0,0];
  const a=[0,0,final];
  for(let i=1;i>=0;i--){
   const start=i?k.first:k.release,hit=i?k.second:k.first;
   if(t<=hit)a[i]=atContact*accelerate(advance(start,hit));
   else a[i]=Math.min(rest,limit(a[i+1]));
  }
  return a;
 }
 return {offset,angles};
}
