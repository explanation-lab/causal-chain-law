// Distances are in the same units as the Blender rigs. Stair contacts, seat
// positions, handrails and playground photography all use these landmarks.
const SlideMotion=(()=>{
  const T=THREE,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const height=1.245,home=[-2.62,0,.79,0],entry=[0,height,.025,.19],bay=[1.01,height,-.34,-.13];
  const steps=Array.from({length:5},(_,i)=>({x:-1.98+.30*i,y:(i+1)*height/6,z:-.16}));
  const path=new T.CatmullRomCurve3([[0,height,.025],[.035,1.23,.37],[.12,1.12,.79],[.31,.81,1.28],[.49,.51,1.73],[.66,.28,2.16],[.79,.175,2.58],[.83,.16,2.81]].map(v=>V(...v)));
  const exit=[.86,0,3.07,.19];
  const smooth=t=>(t=T.MathUtils.clamp(t,0,1),t*t*(3-2*t));
  const lerp=T.MathUtils.lerp,angle=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t;
  const foot=(stance,side)=>{const [x,y,z,yaw]=stance;return {x:x+.104*side*Math.cos(yaw),y,z:z-.104*side*Math.sin(yaw),yaw};};
  // Each interval moves a single foot to a known tread or patch of ground.
  // The other shoe's location and bearing remain fixed over its support phase.
  function sequence(start,targets){
    let feet=[foot(start,-1),foot(start,1)],time=0;const beats=[];
    for(const [dt,side,stance] of targets){
      const j=(side+1)/2,next=feet.slice();next[j]=foot(stance,side);
      beats.push({at:time,end:time+dt,side,j,a:feet,b:next});feet=next;time+=dt;
    }
    return {duration:time,start,end:feet,beats};
  }
  // Both lanes share this ground mark at the foot of their stairs. The
  // front shoe lands on the first tread on the last exposure before the cut.
  const toStair=[
    [.20,1,[-2.57,0,.74,.70]],
    [.29,-1,[-2.44,0,.43,2.48]],
    [.29,1,[-2.29,0,.10,2.57]],
    [.30,-1,[steps[0].x,steps[0].y,steps[0].z,1.93]]
  ];
  const approach=sequence(home,toStair);
  const climber=sequence(home,[
    ...toStair,
    ...steps.slice(1).map((s,i)=>[.46,i%2?-1:1,[s.x,s.y,s.z,Math.PI/2]]),
    [.47,1,[-.47,height,-.16,1.55]],[.37,-1,[-.18,height,-.15,1.27]],
    [.36,1,[-.03,height,-.04,.55]],[.36,-1,entry],[.28,1,entry]
  ]);
  const aside=sequence(entry,[
    [.26,1,[.08,height,.015,.50]],[.30,-1,[.20,height,-.025,.85]],
    [.39,1,[.57,height,-.16,1.26]],[.41,-1,[.86,height,-.28,.83]],
    [.34,1,[1.01,height,-.34,.25]],[.32,-1,bay],[.28,1,bay]
  ]);
  const homeward=sequence(exit,[
    [.29,-1,[.84,0,3.08,-.10]],[.33,1,[.77,0,3.13,-.66]],
    [.39,-1,[.49,0,3.22,-1.18]],[.43,1,[.06,0,3.25,-1.57]],
    [.43,-1,[-.40,0,2.89,-2.03]],[.43,1,[-.86,0,2.62,-2.12]],
    [.43,-1,[-1.31,0,2.28,-2.21]],[.42,1,[-1.72,0,1.90,-2.29]],
    [.39,-1,[-2.10,0,1.52,-2.34]],[.37,1,[-2.43,0,1.10,-2.35]],
    [.32,-1,[-2.59,0,.87,-2.23]],[.27,1,[-2.64,0,.78,-1.02]],
    [.33,-1,home],[.28,1,home]
  ]);
  const length={deck:0,ground:0,hello:1.85,back:aside.duration,wait:1.6,approach:approach.duration,climb:climber.duration,ride:4.25,return:homeward.duration};
  const instances=new WeakMap();
  function prepare(model){
    if(instances.has(model))return instances.get(model);
    const {joints:j,group:g}=model;g.position.set(0,0,0);g.rotation.set(0,0,0);g.updateMatrixWorld(true);
    const hip=j['hip -1'].getWorldPosition(V()),ankle=j['ankle -1'].getWorldPosition(V());
    const dims={hip:hip.y,sole:ankle.y,thigh:j['knee -1'].position.length()*g.scale.x,shin:j['ankle -1'].position.length()*g.scale.x};
    // Store the actual vertices of the modeled seat in its neutral pose.
    dims.seat=[];
    for(const mesh of g.children[0].children.filter(o=>o.isMesh)){
      const a=mesh.geometry.attributes.position;
      for(let i=0;i<a.count;i++)dims.seat.push(V().fromBufferAttribute(a,i).applyMatrix4(mesh.matrixWorld));
    }
    instances.set(model,dims);return dims;
  }
  function solve(upper,lower,endLocal,targetWorld,pole){
    upper.quaternion.identity();lower.quaternion.identity();upper.parent.updateWorldMatrix(true,false);
    const target=upper.parent.worldToLocal(targetWorld.clone()).sub(upper.position);
    const len=target.length(),dir=target.normalize(),l1=lower.position.length(),l2=endLocal.length();
    const d=T.MathUtils.clamp(len,Math.abs(l1-l2)+.0001,l1+l2-.0001);
    const along=(l1*l1+d*d-l2*l2)/(2*d);
    const bend=pole.clone().addScaledVector(dir,-pole.dot(dir)).normalize();
    const hinge=dir.clone().multiplyScalar(along).addScaledVector(bend,Math.sqrt(Math.max(.00001,l1*l1-along*along)));
    upper.quaternion.setFromUnitVectors(lower.position.clone().normalize(),hinge.clone().normalize());
    const aim=new T.Quaternion().setFromUnitVectors(endLocal.clone().normalize(),dir.multiplyScalar(d).sub(hinge).normalize());
    lower.quaternion.copy(upper.quaternion).invert().multiply(aim);
  }
  function feetAt(seq,t){
    const beat=seq.beats.find(b=>t<b.end)||seq.beats.at(-1);
    const f=T.MathUtils.clamp((t-beat.at)/(beat.end-beat.at),0,1),u=smooth(f);
    const feet=beat.a.map((a,i)=>{
      const b=beat.b[i],moving=i===beat.j;
      const lift=moving?Math.sin(Math.PI*f)**1.35*(.083+Math.max(0,b.y-a.y)*.39):0;
      return {x:lerp(a.x,b.x,u),y:lerp(a.y,b.y,u)+lift,z:lerp(a.z,b.z,u),yaw:angle(a.yaw,b.yaw,u),support:!moving||lift<.012};
    });
    return {feet,bob:Math.sin(Math.PI*f),swing:beat.side*Math.sin(Math.PI*f)};
  }
  function standPose(model,feet,bob=0,swing=0){
    const {group:g,joints:j}=model,d=prepare(model),[a,b]=feet;
    const yaw=angle(a.yaw,b.yaw,.5);g.rotation.set(0,yaw,0);
    const x=(a.x+b.x)/2+.019*swing*Math.cos(yaw),z=(a.z+b.z)/2-.019*swing*Math.sin(yaw);
    let hip=(a.y+b.y)/2+d.hip-.024-.015*bob;
    for(let i=0;i<2;i++){
      const f=feet[i],s=i*2-1,dx=x+s*.105*Math.cos(yaw)-f.x,dz=z-s*.105*Math.sin(yaw)-f.z;
      hip=Math.min(hip,f.y+d.sole+Math.sqrt(Math.max(.015,(d.thigh+d.shin-.005)**2-dx*dx-dz*dz)));
    }
    g.position.set(x,hip-d.hip,z);g.updateMatrixWorld(true);
    for(let i=0;i<2;i++){
      const f=feet[i],s=i*2-1,upper=j['hip '+s],lower=j['knee '+s],ankle=j['ankle '+s];
      solve(upper,lower,ankle.position,V(f.x,f.y+d.sole,f.z),V(0,0,1));
      lower.updateWorldMatrix(true,false);
      ankle.quaternion.copy(lower.getWorldQuaternion(new T.Quaternion())).invert().multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),f.yaw));
      j['shoulder '+s].rotation.set(s*swing*.25,0,s*.085);j['elbow '+s].rotation.set(-.23,0,0);
    }
    j.torso.rotation.set(.036*bob,0,-.025*swing);j.head.rotation.set(.013*bob,0,.012*swing);
    return feet;
  }
  const stanceFeet=s=>[foot(s,-1),foot(s,1)];
  function sitting(model,t){
    const {group:g,joints:j}=model,d=prepare(model);
    const set=smooth((t-.10)/.96),release=smooth((t-2.86)/.88);
    const slideT=T.MathUtils.clamp((t-1.04)/1.82,0,1);
    const u=slideT*slideT*(3-2*slideT),p=path.getPointAt(u),dir=path.getTangentAt(u);
    const yaw=lerp(entry[3],Math.atan2(dir.x,dir.z),set*(1-release));
    const settle=set*(1-release),ground=smooth((t-2.69)/.65);
    const centerX=lerp(p.x,exit[0],ground),centerZ=lerp(p.z,exit[2],ground);
    const standing=(1-ground)*entry[1]+ground*exit[1];
    // The underside of the modeled shorts bears weight just below the hips.
    const slope=dir.y/Math.max(.001,dir.x*dir.x+dir.z*dir.z),sn=Math.sin(yaw),cs=Math.cos(yaw);
    let support=-Infinity;
    for(const vertex of d.seat){
      const rx=vertex.x*cs+vertex.z*sn,rz=-vertex.x*sn+vertex.z*cs;
      support=Math.max(support,slope*(dir.x*rx+dir.z*rz)-vertex.y);
    }
    const hipY=lerp(standing+d.hip-.024,p.y+support+d.hip+.006,settle);
    g.rotation.set(0,yaw,0);g.position.set(centerX,hipY-d.hip,centerZ);g.updateMatrixWorld(true);
    const feet=[];
    for(const s of [-1,1]){
      const start=foot(entry,s),end=foot(exit,s);
      const ahead=.47+.022*s,pt=path.getPointAt(Math.min(1,u+ahead/path.getLength()));
      const f={x:lerp(lerp(start.x,pt.x+s*.099*Math.cos(yaw),set),end.x,ground),
        z:lerp(lerp(start.z,pt.z-s*.099*Math.sin(yaw),set),end.z,ground),
        y:lerp(lerp(start.y,pt.y+.04,set),end.y,ground),yaw,support:t<.26||t>3.36};
      const upper=j['hip '+s],lower=j['knee '+s],ankle=j['ankle '+s];
      solve(upper,lower,ankle.position,V(f.x,f.y+d.sole,f.z),V(0,.18,1));lower.updateWorldMatrix(true,false);
      ankle.quaternion.copy(lower.getWorldQuaternion(new T.Quaternion())).invert().multiply(new T.Quaternion().setFromAxisAngle(V(0,1,0),yaw));
      j['shoulder '+s].rotation.set(-.29*settle+.28*Math.sin(Math.PI*set)*(1-ground),0,s*(.085+.11*settle));
      j['elbow '+s].rotation.set(-.23-.28*settle,0,0);feet.push(f);
    }
    j.torso.rotation.set(.24*Math.sin(Math.PI*set)*(1-ground)+.18*Math.sin(Math.PI*release)-.065*settle,0,0);
    j.head.rotation.set(.13*Math.sin(Math.PI*set)*(1-ground),0,0);return feet;
  }
  function apply(model,clip,t){
    const j=model.joints;let feet;
    if(clip==='ride')feet=sitting(model,t);
    else if(['back','approach','climb','return'].includes(clip)){
      const seq={back:aside,approach,climb:climber,return:homeward}[clip],p=feetAt(seq,t);
      feet=standPose(model,p.feet,p.bob,p.swing);
      const envelope=Math.sin(Math.PI*Math.min(1,t/seq.duration));
      j.head.rotation.y=(clip==='back'?.44:clip==='approach'?.36:clip==='climb'?-.20:-.14)*envelope;
      j.head.rotation.x=(clip==='climb'?.105:.045)*envelope;
      if(clip==='climb'){
        const x=model.group.position.x;
        const grip=smooth((t-.83)/.35)*(1-smooth((t-2.95)/.52));
        if(grip>0){
          const arm=j['shoulder -1'],elbow=j['elbow -1'],old=arm.quaternion.clone(),old2=elbow.quaternion.clone();
          const handX=Math.min(-.50,x+.17),railY=.85+(handX+2.28)*(height/1.82);
          solve(arm,elbow,V(0,-.185,0),V(handX,railY,.175),V(-.60,-.77,-.13));
          arm.quaternion.slerp(old,1-grip);elbow.quaternion.slerp(old2,1-grip);
        }
      }
    }else{
      feet=standPose(model,stanceFeet(clip==='ground'||clip==='hello'&&model.name==='Pip'?home:clip==='wait'?bay:entry));
      if(clip==='hello'){
        const turn=smooth(t/.36)*(1-smooth((t-1.42)/.43));
        j.head.rotation.y=.24*turn;j.head.rotation.x=.13*Math.sin(t*4.1)*turn;
        j['shoulder 1'].rotation.z=.075+1.35*turn;
        j['elbow 1'].rotation.z=(.70+.30*Math.sin(t*9))*turn;
      }
      if(clip==='wait'){j.torso.rotation.x=.014*Math.sin(t/1.6*Math.PI*2);j.head.rotation.y=.022*Math.sin(t/1.6*Math.PI*2);}
    }
    model.group.updateMatrixWorld(true);return feet;
  }
  return {height,steps,path,entry,home,exit,bay,length,apply};
})();
