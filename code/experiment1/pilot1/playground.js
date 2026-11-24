// Every pose is rendered against the same stairs, trough and guardrails.
// The little frame centers retain the rigs' actual three-dimensional paths.
const SlideYard=(()=>{
  const catalogs=new Map(),loads=new Map(),root='media/playground/rides/';
  let currentPool=null;
  function register(id,info,frames){catalogs.set(id,{info,frames});}
  function catalog(id){
    if(catalogs.has(id))return Promise.resolve(catalogs.get(id));
    if(!loads.has(id))loads.set(id,new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src=root+id+'.js';
      script.onload=()=>resolve(catalogs.get(id));script.onerror=()=>{loads.delete(id);reject(Error('Playground poses could not load'));};document.head.append(script);
    }));
    return loads.get(id);
  }
  async function prepare(names,context,test=false){
    const {info,frames}=await catalog(context);
    if(currentPool?.context!==context)currentPool={context,images:new Map(),loading:new Map(),outlines:new Map()};
    const pool=currentPool;
    function load(file){
      if(pool.images.has(file))return Promise.resolve();
      if(!pool.loading.has(file)){
        const img=new Image();img.src=root+file;
        pool.loading.set(file,img.decode().then(()=>{pool.images.set(file,img);}).finally(()=>pool.loading.delete(file)));
      }
      return pool.loading.get(file);
    }
    const personFile=(name,clip,part)=>name+'-'+clip+'-'+part+'.webp';
    await Promise.all([load('equipment.png'),load('equipment-dim.png'),load('equipment-mask.png'),...names.map((n,i)=>load(personFile(n,i===names.length-1?'ground':'deck',0)))]);
    if(test){
      const per=info.tile.cols*info.tile.rows,requests=[];
      for(const [i,name] of names.entries()){
        const clips=i===names.length-1?['ride']:['back','wait'];
        for(const clip of clips)for(let part=0;part<Math.ceil(frames[name][clip].length/per);part++){
          requests.push(load(personFile(name,clip,part)));
        }
      }
      await Promise.all(requests);
    }
    return {pool,info,frames,load,personFile};
  }
  function outlined(sprite,id,cache,silhouette=sprite.img){
    if(cache.has(id))return cache.get(id);
    const {img,sx,sy,w,h}=sprite,make=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
    const mask=make(),m=mask.getContext('2d'),dest=make(),d=dest.getContext('2d');
    m.drawImage(silhouette,sx,sy,w,h,0,0,w,h);m.globalCompositeOperation='source-in';
    for(const [r,color] of [[7,'#fff'],[4,'#123c66']]){
      m.fillStyle=color;m.fillRect(0,0,w,h);
      for(let i=0;i<12;i++)d.drawImage(mask,r*Math.cos(i*Math.PI/6),r*Math.sin(i*Math.PI/6));
    }
    d.drawImage(img,sx,sy,w,h,0,0,w,h);const framed={img:dest,sx:0,sy:0,w,h};cache.set(id,framed);return framed;
  }
  function mount(host,assets,names,onPick,onOutcome){
    const {pool,info,frames,load,personFile}=assets,{stage,tile,length:L}=info,per=tile.cols*tile.rows;
    const ground=host.querySelector('.ride-ground'),c=host.querySelector('.yard-art'),ctx=c.getContext('2d'),layer=host.querySelector('.ride-names');
    const labels=new Map(),spots=new Map(),guest=names.at(-1),donors=names.slice(0,-1),solo=donors.length===1;
    const gap=-info.home[0],lanes=donors.map((name,i)=>({name,x:solo?.69:(i?gap:-gap),side:solo||i?1:-1}));
    let state=null,hover=null,lastLayout='',running=true,cameraFrame=0,view=0,zoom=0,cameraTime=0;
    function target(id,label,click){
      const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',label);b.onclick=click;
      b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!b.disabled){hover=id;draw();}};
      b.onpointerleave=()=>{if(hover===id){hover=null;draw();}};
      b.onfocus=()=>{if(b.matches(':focus-visible')){hover=id;draw();}};
      b.onblur=()=>{if(hover===id){hover=null;draw();}};
      layer.append(b);return b;
    }
    for(const name of names){
      const b=target(name,name,()=>name===guest?onOutcome('other'):onPick(name));
      b.className='yard-person';b.dataset.person=name;b.innerHTML='<span class="yard-badge"><strong></strong><span class="ride-marks"></span></span>';
      b.querySelector('strong').textContent=name;labels.set(name,b);
      if(name!==guest){
        const spot=target('spot-'+name,'Footprints on '+name+'’s landing',()=>onOutcome('empty'));
        spot.className='wait-hit';spot.dataset.spot=name;spots.set(name,spot);
      }
    }
    const pose=(clip,t=0)=>({clip,t});
    function duration(outcome,last=false){
      if(outcome==='empty')return L.back*2+1.85;
      if(outcome==='other')return L.climb+L.ride+L.return;
      return L.ride+(last?0:L.return+L.climb);
    }
    function markedAt(outcome,test=false){if(test)return 2.47;return outcome==='other'?L.climb+3.40:outcome==='empty'?L.back+.65:3.40;}
    function sets(name,outcome,both){
      const rides=both?donors:[name];
      if(outcome==='empty')return [[name,['back','wait']]];
      if(outcome==='other')return [[name,['back','wait']],[guest,['climb','ride','return']]];
      return rides.map(n=>[n,['ride','return','climb']]);
    }
    function buffer(name,outcome,both){
      const requests=[];
      for(const [n,clips] of sets(name,outcome,both))for(const clip of clips){
        const parts=Math.ceil(frames[n][clip].length/per);
        for(let i=0;i<parts;i++)requests.push(load(personFile(n,clip,i)));
      }
      return Promise.all(requests);
    }
    function sequence(clips,t){
      for(const id of clips){if(t<=L[id])return pose(id,t);t-=L[id];}
      const id=clips.at(-1);return pose(id,L[id]);
    }
    function donorPose(anim){
      const {time:t,outcome}=anim;
      if(anim.test){
        // Both lanes use the identical weight shift and empty-platform hold.
        const step=Math.min(1,t/.98);
        return step<1?pose('back',L.back*step):pose('wait',(t-.98)%L.wait);
      }
      if(outcome==='self')return sequence(anim.last?['ride']:['ride','return','climb'],t);
      if(t<L.back)return pose('back',t);
      const returnAt=outcome==='empty'?L.back+1.85:L.climb+L.ride;
      if(t<returnAt)return pose('wait',(t-L.back)%L.wait);
      return pose('back',Math.max(0,L.back-(t-returnAt)));
    }
    function draw(){
      if(!state||!running)return;
      const w=host.clientWidth,h=host.clientHeight,portrait=w/h<.97;if(!w||!h)return;
      const layout=portrait?'portrait':w/h<1.55?'tablet':'wide';
      if(layout!==lastLayout){lastLayout=layout;ground.src='media/playground/'+layout+'/lawn.jpg';}
      const d=Math.min(devicePixelRatio||1,1.65);
      if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d);}
      ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
      const base=Math.min(w/(solo?6.75:10.30),h/(portrait?6.40:5.90)),anim=state.animation;
      const look=state.selected||(anim&&!anim.both?anim.name:null),focused=lanes.find(l=>l.name===look);
      const want=focused?focused.x*.18:0,wantZoom=focused?1:0,now=performance.now(),dt=Math.min(80,now-cameraTime);
      cameraTime=now;const ease=1-Math.exp(-dt/120);view+=ease*(want-view);zoom+=ease*(wantZoom-zoom);
      if(Math.abs(want-view)+Math.abs(wantZoom-zoom)>.002&&!cameraFrame)cameraFrame=requestAnimationFrame(()=>{cameraFrame=0;draw();});
      const k=base*(1+.045*zoom),floor=h*(portrait?.548:.59),project=(l,u,v)=>[w/2+(l.x+l.side*u-view)*k,floor+v*k];
      ground.style.transformOrigin='50% '+floor+'px';ground.style.transform='translateX('+(-view*k*.19)+'px) scale('+(1+.034*zoom)+')';
      // The poured-rubber surface and the photographed support shadows anchor
      // both structures on one ground plane in front of the town streetscape.
      const mx=w*.5-view*k,my=floor+.77*k;
      const pad=ctx.createLinearGradient(0,my-.90*k,0,my+.94*k);pad.addColorStop(0,'#7cb6a1');pad.addColorStop(1,'#90c6ac');
      ctx.beginPath();ctx.ellipse(mx,my,(solo?3.02:4.47)*k,1.14*k,0,0,2*Math.PI);ctx.fillStyle=pad;ctx.fill();
      ctx.lineWidth=3;ctx.strokeStyle='#558e7c';ctx.stroke();
      const validHover=state.pickable.includes(hover)||state.canAct&&(hover===guest||hover==='spot-'+state.selected);
      const focus=anim?null:state.cue||(validHover?hover:null)||state.selected;
      const destinations=state.canAct&&!state.cue;
      const glowing=n=>focus===n||destinations&&(n===guest||n==='spot-'+state.selected);
      function stamp(sp,l,u,v,ox,oy){
        const [x,y]=project(l,u,v);ctx.save();ctx.translate(x,y);ctx.scale(l.side*k/info.unit,k/info.unit);
        ctx.drawImage(sp.img,sp.sx,sp.sy,sp.w,sp.h,-ox,-oy,sp.w,sp.h);ctx.restore();
      }
      const eq={img:pool.images.get('equipment.png'),sx:0,sy:0,w:stage.width,h:stage.height};
      for(const l of lanes){
        const equipment=look&&look!==l.name?{...eq,img:pool.images.get('equipment-dim.png')}:eq;
        stamp(l.name===look||l.name===focus?outlined(eq,'equipment',pool.outlines,pool.images.get('equipment-mask.png')):equipment,l,0,0,stage.ox,stage.oy);
        const [px,py]=project(l,...info.bay),spot=spots.get(l.name);
        spot.disabled=!state.canAct||l.name!==state.selected;
        Object.assign(spot.style,{left:px+'px',top:py+'px',width:Math.max(68,k*.96)+'px',height:Math.max(60,k*.58)+'px'});
        if(glowing('spot-'+l.name)){
          ctx.beginPath();ctx.ellipse(px,py,k*.48,k*.25,-l.side*.045,0,2*Math.PI);ctx.lineWidth=7;ctx.strokeStyle='#fff';ctx.stroke();ctx.lineWidth=3;ctx.strokeStyle='#143e64';ctx.stroke();
        }
      }
      function actor(n,l,p,isGuest,opacity=1,badge=true){
        if(opacity<=0)return;
        const idx=Math.min(frames[n][p.clip].length-1,Math.round(p.t*info.fps)),offset=frames[n][p.clip][idx],part=Math.floor(idx/per),cell=idx%per;
        const img=pool.images.get(personFile(n,p.clip,part));
        if(!img)return;
        const sp={img,sx:(cell%tile.cols)*tile.width,sy:Math.floor(cell/tile.cols)*tile.height,w:tile.width,h:tile.height};
        ctx.globalAlpha=opacity;stamp(glowing(n)?outlined(sp,n+':'+p.clip+idx,pool.outlines):sp,l,offset[0]/1000,offset[1]/1000,tile.ox,tile.oy);ctx.globalAlpha=1;
        if(!badge)return;
        const b=labels.get(n),anchor=isGuest?info.home:info.entry;
        let [x,feet]=project(l,...anchor);const bodyH=k*info.height;
        // Keep the name and the spent mark with the child who steps aside.
        // Otherwise the replacement rider sits under the first child's name.
        if(!isGuest&&(p.clip==='back'||p.clip==='wait')){
          const rest=frames[n].deck[0];
          x+=l.side*k*(offset[0]-rest[0])/1000;feet+=k*(offset[1]-rest[1])/1000;
        }
        let badgeTop=feet-bodyH;
        const riding=isGuest&&anim?.outcome==='other';
        const landed=riding&&p.clip!=='ground'&&anim.time>=markedAt('other',anim.test);
        if(landed){
          const center=project(l,offset[0]/1000,offset[1]/1000);
          const side=anim.test?1:Math.min(1,Math.max(0,(duration('other')-anim.time)/.85));
          x=center[0]-l.side*k*.66*side;badgeTop=center[1]-bodyH*(1-.31*side);
        }
        Object.assign(b.style,{left:x+'px',top:badgeTop+'px',width:(k*.83)+'px',height:bodyH+'px'});
        b.classList.toggle('performing',riding&&p.clip!=='ground'&&!landed);
        b.classList.toggle('emphasis',glowing(n));b.disabled=isGuest?!state.canAct:!state.pickable.includes(n);
        if(!isGuest)b.setAttribute('aria-pressed',String(state.selected===n));
        const marks=b.querySelector('.ride-marks'),count=state.counts[n]??4;
        if(marks.dataset.count!==String(count)){marks.dataset.count=count;marks.replaceChildren();
          for(let i=0;i<(isGuest?count:4);i++){const m=document.createElement('i');if(i>=count)m.className='spent';if(i>=4)m.className='extra';marks.append(m);}
        }
        b.setAttribute('aria-label',n+', '+count+(isGuest?' rides'+(state.canAct?'. Tap to take this ride.':''):' rides remaining'));
      }
      const homeLane=solo?lanes[0]:lanes[1],guestLane=anim?.outcome==='other'?focused:homeLane;
      // Finish on the next decision's tableau without snapping a landed child
      // across the playground. The dissolve belongs to the three-second shot.
      const reset=anim?.test?Math.min(1,Math.max(0,(anim.time-2.80)/.20)):0;
      for(const l of lanes){
        const acting=anim&&(anim.name===l.name||anim.both);
        actor(l.name,l,acting?donorPose(anim):pose('deck'),false,acting?1-reset:1,reset<.5||!acting);
        if(acting&&reset)actor(l.name,l,pose('deck'),false,reset,reset>=.5);
      }
      let guestPose=pose('ground');
      if(anim?.outcome==='other'){
        if(!anim.test)guestPose=sequence(['climb','ride','return'],anim.time);
        else if(anim.time>=.88)guestPose=pose('ride',Math.min(3.83,1.04+Math.max(0,anim.time-1.02)*1.63));
      }
      actor(guest,guestPose.clip==='ground'?homeLane:guestLane,guestPose,true,1-reset,reset<.5);
      if(reset)actor(guest,homeLane,pose('ground'),true,reset,reset>=.5);
    }
    const observer=new ResizeObserver(draw);observer.observe(host);
    return {update(next){state=next;draw();},buffer,duration,markedAt,
      stop(){running=false;cancelAnimationFrame(cameraFrame);observer.disconnect();}};
  }
  return {prepare,mount,register};
})();
