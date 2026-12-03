// Water poses are sampled at story time, so a reviewer seek gives the same
// splashes and wet floor as playing the film through from the beginning.
function runningBucket(p,route,trajectory,floor){
 const T=THREE, vec=(x,y,z)=>new T.Vector3(x,y,z);
 const flights=[];
 const strides=[14.79,15.26,15.72,16.14];
 function pose(time){
  const path=trajectory(route,time),phase=path.distance*2*Math.PI/.89;
  const stride=path.walk*Math.sin(phase),yaw=path.yaw;
  // The pail hangs from the bail. The free arm keeps its running swing.
  const side=-.36,forward=.135+.046*stride;
  const position=vec(path.x+side*Math.cos(yaw)+forward*Math.sin(yaw),
   floor(path.x,path.z)+.385+.026*path.walk*Math.cos(2*phase),
   path.z-side*Math.sin(yaw)+forward*Math.cos(yaw));
  const rotation=new T.Quaternion().setFromEuler(new T.Euler(.037*stride,yaw,.021*stride,'YXZ'));
  return {position,rotation};
 }
 // Each group separates from a different part of the rim on a footfall.
 // After release the drops continue in world space while Maya keeps running.
 for(const [group,time] of strides.entries()){
  for(let j=0;j<8;j++){
   const start=time+.017*j,pail=pose(start),angle=(group%2?2.38:3.56)+(j-3.5)*.22;
   const lip=vec(.154*Math.cos(angle),.309,.154*Math.sin(angle)).applyQuaternion(pail.rotation).add(pail.position);
   const next=pose(start+.03).position.sub(pail.position).multiplyScalar(1/.03);
   const outward=vec(Math.cos(angle),0,Math.sin(angle)).applyQuaternion(pail.rotation);
   const speed=.61+.10*(j%4);
   const vx=.49*next.x+speed*outward.x,vz=.30*next.z+speed*outward.z,vy=.82+.20*(j%3);
   // The projection is on the tiled surface. Recheck its height at the
   // ballistic landing since the first tile still follows the hill.
   let duration=.45;
   for(let i=0;i<3;i++){
    const ground=floor(lip.x+vx*duration,lip.z+vz*duration)+.012;
    duration=(vy+Math.sqrt(vy*vy+19.62*Math.max(.02,lip.y-ground)))/9.81;
   }
   flights.push({group,start,lip,vx,vz,vy,duration});
  }
 }
 const landings=strides.map((_,i)=>{
  const group=flights.filter(d=>d.group===i),center=vec(0,0,0);
  for(const d of group)center.add(vec(d.lip.x+d.vx*d.duration,0,d.lip.z+d.vz*d.duration));
  center.multiplyScalar(1/group.length);center.y=floor(center.x,center.z)+.013+.002*i;
  return {center,start:Math.min(...group.map(d=>d.start+d.duration))};
 });
 const smooth=T.MathUtils.smoothstep;
 return function(t){
  const held=pose(t);p.jug.position.copy(held.position);p.jug.quaternion.copy(held.rotation);
  const lost=flights.reduce((n,f)=>n+smooth(t,f.start,f.start+.06),0)/flights.length;
  const top=.299-.074*lost;
  p.liquid.scale.y=(top-.082)/.235;p.liquid.position.y=(top+.082)/2;
  const wobble=strides.reduce((n,beat)=>{const dt=t-beat+.13;return n+(dt>0&&dt<.70?.10*Math.exp(-5*dt)*Math.sin(dt*18):0);},0);
  p.waterTop.visible=true;p.waterTop.position.y=top+.003;p.waterTop.rotation.z=wobble;
  flights.forEach((d,i)=>{
   const drop=p.spray[i],age=t-d.start;
   drop.visible=age>=0&&age<d.duration;
   if(drop.visible){
    drop.position.set(d.lip.x+d.vx*age,d.lip.y+d.vy*age-4.905*age*age,d.lip.z+d.vz*age);
    const velocity=vec(d.vx,d.vy-9.81*age,d.vz),r=drop.userData.radius;
    drop.scale.set(r*.84,r*(1.12+.23*velocity.length()),r*.84);
    drop.quaternion.setFromUnitVectors(vec(0,1,0),velocity.normalize());
   }
  });
  landings.forEach(({center,start},i)=>{
   const patch=p.splashMarks[i],k=smooth(t,start,start+.37);
   patch.visible=k>.002;patch.position.copy(center);
   patch.rotation.z=Math.atan2(floor(center.x+.12,center.z)-floor(center.x-.12,center.z),.24);
   const halfWidth=Math.min(.44,Math.max(.09,center.x-3.36));
   const halfDepth=Math.min(.24,Math.max(.09,1.49-center.z));
   patch.scale.set(halfWidth/.69*k,1,halfDepth/.40*k);
  });
 };
}

// The mop wets one continuous strip along its forward passes. The draw range
// stops at the cotton head. Grout and tile remain visible through the residue.
function mopFilm(scene){
 const T=THREE,n=64,pos=[],indices=[];
 for(let i=0;i<=n;i++){
  const u=i/n,x=-.61+1.76*u,z=.315+.245*u+.033*Math.sin(2.4*Math.PI*u);
  const taper=Math.min(1,Math.sqrt(Math.max(0,u*(1-u)))*3.35);
  const width=(.144+.031*Math.cos(10*u)+.016*Math.sin(22*u))*taper;
  pos.push(x,.008,z-width,x,.008,z+width);
  if(i){const j=2*i;indices.push(j-2,j-1,j,j,j-1,j+1);}
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setIndex(indices);geo.computeVertexNormals();
 const mat=new T.MeshPhysicalMaterial({color:0x76a7ac,roughness:.18,metalness:0,clearcoat:.76,
  transparent:true,opacity:.46,depthWrite:false,side:T.DoubleSide});
 const film=new T.Mesh(geo,mat);film.renderOrder=2;film.visible=false;scene.add(film);
 const glints=[];
 for(const [x,z,w] of [[-.05,.39,.09],[.48,.50,.14],[.95,.54,.09]]){
  const mark=new T.Mesh(new T.CircleGeometry(1,24),new T.MeshBasicMaterial({color:0xfff9df,opacity:.42,transparent:true,depthWrite:false}));
  mark.rotation.x=-Math.PI/2;mark.position.set(x,.010,z);mark.scale.set(w,.009,1);mark.renderOrder=3;mark.visible=false;scene.add(mark);glints.push(mark);
 }
 return function(show,front){
  film.visible=show;geo.setDrawRange(0,6*Math.floor(n*T.MathUtils.clamp((front+.61)/1.76,0,1)));
  glints.forEach(m=>{m.visible=show&&front>m.position.x+m.scale.x;});
 };
}
