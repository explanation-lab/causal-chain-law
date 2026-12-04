// Every pose is rendered against the same stairs, trough and guardrails.
// The little frame centers retain the rigs' actual three-dimensional paths.
const SlideYard=(()=>{
  const catalogs=new Map(),loads=new Map(),root='../../../intervening_causes/experiment1/pilot1/media/playground/rides/';
  let currentPool=null;
  function register(id,info,frames){catalogs.set(id,{info,frames});}
  function catalog(id){
    if(catalogs.has(id))return Promise.resolve(catalogs.get(id));
    if(!loads.has(id))loads.set(id,new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src=mapleAssetURL(root+id+'.js');
      script.onload=()=>resolve(catalogs.get(id));script.onerror=()=>{loads.delete(id);reject(Error('Playground poses could not load'));};document.head.append(script);
    }));
    return loads.get(id);
  }
  async function prepare(names,context,{outcomes=false,greetings=false,ordinary=false}={}){
    const rigs={Jo:['practice','Jo'],Pip:['practice','Pip'],Leo:['wagon','Leo'],Sam:['wagon','Sam'],Nina:['shelf','Tess'],John:['puddle','Max'],Maya:['wagon','Maya'],Ben:['shelf','Ben'],Nora:['blocks','Nora'],June:['blocks','June'],Ava:['picnic','Ava'],Zoe:['picnic','Zoe'],Lina:['steps','Lina'],Milo:['steps','Milo']};
    const sheets=await Promise.all(names.map(n=>catalog(rigs[n][0])));
    const info=sheets[0].info,frames=Object.fromEntries(names.map((n,i)=>[n,sheets[i].frames[rigs[n][1]]]));
    if(currentPool?.context!==context)currentPool={context,images:new Map(),loading:new Map(),outlines:new Map()};
    const pool=currentPool;
    function load(file){
      if(pool.images.has(file))return Promise.resolve();
      if(!pool.loading.has(file)){
        const img=new Image();img.src=mapleAssetURL(root+file);
        pool.loading.set(file,img.decode().then(()=>{pool.images.set(file,img);}).finally(()=>pool.loading.delete(file)));
      }
      return pool.loading.get(file);
    }
    const personFile=(name,clip,part)=>rigs[name][1]+'-'+clip+'-'+part+'.webp';
    await Promise.all([load('equipment.png'),load('equipment-dim.png'),load('equipment-cue.png'),...names.map((n,i)=>load(personFile(n,i===names.length-1?'ground':'deck',0)))]);
    if(outcomes||greetings||ordinary){
      const per=info.tile.cols*info.tile.rows,requests=[];
      for(const [i,name] of names.entries()){
        const clips=outcomes?(i===names.length-1?['approach','ride']:['back','wait']):[];
        if(greetings)clips.push('hello');
        if(ordinary&&i===0)clips.push('ride');
        for(const clip of clips)for(let part=0;part<Math.ceil(frames[name][clip].length/per);part++){
          requests.push(load(personFile(name,clip,part)));
        }
      }
      await Promise.all(requests);
    }
    return {pool,info,frames,personFile};
  }
  function outlined(sprite,id,cache,silhouette=sprite.img){
    if(cache.has(id))return cache.get(id);
    const {img,sx,sy,w,h}=sprite,make=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
    const mask=make(),m=mask.getContext('2d'),dest=make(),d=dest.getContext('2d');
    m.drawImage(silhouette,sx,sy,w,h,0,0,w,h);m.globalCompositeOperation='source-in';
    for(const [r,color] of [[8,'#fff'],[5,'#7623d4']]){
      m.fillStyle=color;m.fillRect(0,0,w,h);
      for(let i=0;i<12;i++)d.drawImage(mask,r*Math.cos(i*Math.PI/6),r*Math.sin(i*Math.PI/6));
    }
    d.drawImage(img,sx,sy,w,h,0,0,w,h);const framed={img:dest,sx:0,sy:0,w,h};cache.set(id,framed);return framed;
  }
  function mount(host,assets,names,onPick,onOutcome){
    const {pool,info,frames,personFile}=assets,{stage,tile,length:L}=info,per=tile.cols*tile.rows;
    const ground=host.querySelector('.ride-ground'),c=host.querySelector('.yard-art'),ctx=c.getContext('2d'),layer=host.querySelector('.ride-names');
    const labels=new Map(),spots=new Map(),guest=names.at(-1),donors=names.slice(0,-1),solo=donors.length===1;
    const gap=-info.home[0],lanes=donors.map((name,i)=>({name,x:solo?.69:(i?gap:-gap),side:solo||i?1:-1}));
    let state=null,hover=null,pressed=null,lastLayout='',running=true,cameraFrame=0,view=0,zoom=0,cameraTime=0;
    function target(id,label,click){
      const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',label);b.onclick=click;
      b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!b.disabled){hover=id;draw();}};
      b.onpointerdown=()=>{if(!b.disabled){pressed=id;draw();}};
      b.onpointerup=b.onpointercancel=()=>{pressed=null;draw();};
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
    function donorPose(anim){
      if(anim.outcome==='self')return pose('ride',anim.time);
      const t=anim.time;
      return t<.98?pose('back',L.back*t/.98):pose('wait',(t-.98)%L.wait);
    }
    function draw(){
      if(!state||!running)return;
      const w=host.clientWidth,h=host.clientHeight,portrait=w/h<.97;if(!w||!h)return;
      const layout=portrait?'portrait':w/h<1.55?'tablet':'wide';
      if(layout!==lastLayout){lastLayout=layout;ground.src=mapleAssetURL('../../../intervening_causes/experiment1/pilot1/media/playground/'+layout+'/lawn.jpg');}
      const d=Math.min(devicePixelRatio||1,1.65);
      if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d);}
      ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
      const memory=host.classList.contains('with-memory');
      const base=Math.min(w/(solo?6.75:10.30),h/(portrait?6.40:5.90)),anim=state.animation;
      const look=state.selected||(anim&&!anim.both?anim.name:null),focused=lanes.find(l=>l.name===look);
      const want=focused?focused.x*.18:0,wantZoom=focused?1:0,now=performance.now(),dt=Math.min(80,now-cameraTime);
      cameraTime=now;const ease=1-Math.exp(-dt/120);view+=ease*(want-view);zoom+=ease*(wantZoom-zoom);
      if(Math.abs(want-view)+Math.abs(wantZoom-zoom)>.002&&!cameraFrame)cameraFrame=requestAnimationFrame(()=>{cameraFrame=0;draw();});
      const transfer=anim?.outcome==='other'&&focused;
      // Retain the lane's screen direction across a cut on the first stair.
      // The close shot fits the waiting child, the deck and the whole runout.
      // Ease back onto the wide composition only after both shoes have landed.
      const cut=L.approach,returning=transfer?Math.max(0,Math.min(1,(anim.time-2.73)/.25)):0;
      const close=transfer&&anim.time>=cut?1-returning*returning*(3-2*returning):0;
      const wideK=base*(1+.045*zoom),closeK=Math.min(w/4.92,h/(portrait?6.85:5.85));
      // In test trials the reminder and its caption have their own space.
      // Reserve room above the landing for the overhead badge, including the
      // slight rise when the rider steps back. Keep the exit inside the stage.
      const safeTop=memory?Math.min(59,h*.12):0;
      const badgeHeight=memory?Math.max(58,labels.get(donors[0]).querySelector('.yard-badge').offsetHeight):0;
      const headroom=info.height+Math.max(-info.entry[1],-info.bay[1])+.16;
      const runout=1.60;
      const scale=wideK+(closeK-wideK)*close;
      const k=memory?Math.min(scale,(h-safeTop-badgeHeight-12)/(headroom+runout)):scale;
      const center=view+((focused?.x??0)-view)*close;
      const floor=memory?(safeTop+badgeHeight+headroom*k+h-12-runout*k)/2:
        h*((portrait?.548:.59)+.020*close);
      const project=(l,u,v)=>[w/2+(l.x+l.side*u-center)*k,floor+v*k];
      ground.style.transformOrigin='50% '+floor+'px';
      ground.style.transform='translateX('+(-center*k*.19)+'px) scale('+(1+.034*zoom+.22*close)+')';
      // The poured-rubber surface and the photographed support shadows anchor
      // both structures on one ground plane in front of the town streetscape.
      const mx=w*.5-center*k,my=floor+.77*k;
      const pad=ctx.createLinearGradient(0,my-.90*k,0,my+.94*k);pad.addColorStop(0,'#7cb6a1');pad.addColorStop(1,'#90c6ac');
      ctx.beginPath();ctx.ellipse(mx,my,(solo?3.02:4.47)*k,1.14*k,0,0,2*Math.PI);ctx.fillStyle=pad;ctx.fill();
      ctx.lineWidth=3;ctx.strokeStyle='#558e7c';ctx.stroke();
      const validHover=state.pickable.includes(hover)||(state.coachFirstTap&&hover===guest)||state.canAct&&(hover===guest||hover==='spot-'+state.selected);
      const focus=pressed||state.cue||(anim?null:(validHover?hover:null)||state.selected);
      const destinations=state.canAct&&!state.cue;
      const glowing=n=>focus===n||destinations&&(n===guest||n==='spot-'+state.selected);
      function stamp(sp,l,u,v,ox,oy){
        const [x,y]=project(l,u,v);ctx.save();ctx.translate(x,y);ctx.scale(l.side*k/info.unit,k/info.unit);
        ctx.drawImage(sp.img,sp.sx,sp.sy,sp.w,sp.h,-ox,-oy,sp.w,sp.h);ctx.restore();
      }
      const eq={img:pool.images.get('equipment.png'),sx:0,sy:0,w:stage.width,h:stage.height};
      for(const l of lanes){
        const equipment=look&&look!==l.name?{...eq,img:pool.images.get('equipment-dim.png')}:eq;
        stamp(equipment,l,0,0,stage.ox,stage.oy);
        const [px,py]=project(l,...info.bay),spot=spots.get(l.name);
        spot.disabled=!state.canAct||l.name!==state.selected;
        Object.assign(spot.style,{left:px+'px',top:py+'px',width:Math.max(62,k*.98)+'px',height:Math.max(60,k*.64)+'px'});
        if(glowing('spot-'+l.name)){
          const pulse=state.cue==='spot-'+l.name;
          ctx.save();ctx.beginPath();ctx.rect(px-k*.70,py-k*.42,k*1.4,k*.84);ctx.clip();
          ctx.globalAlpha=pulse?.74+.26*Math.sin(now*Math.PI/760):1;
          stamp({...eq,img:pool.images.get('equipment-cue.png')},l,0,0,stage.ox,stage.oy);
          ctx.restore();
          if(pulse&&!cameraFrame)cameraFrame=requestAnimationFrame(()=>{cameraFrame=0;draw();});
        }
      }
      function actor(n,l,p,isGuest,opacity=1,badge=true){
        if(opacity<=0)return;
        const idx=Math.min(frames[n][p.clip].length-1,Math.round(p.t*info.fps)),offset=frames[n][p.clip][idx],part=Math.floor(idx/per),cell=idx%per;
        const img=pool.images.get(personFile(n,p.clip,part));
        if(!img)return;
        const sp={img,sx:(cell%tile.cols)*tile.width,sy:Math.floor(cell/tile.cols)*tile.height,w:tile.width,h:tile.height};
        if(state.greeting?.name===n){
          const [x,y]=project(l,offset[0]/1000,offset[1]/1000-1.04);
          const light=ctx.createRadialGradient(x,y,0,x,y,k*.94);
          light.addColorStop(0,'rgba(255,248,201,.75)');light.addColorStop(1,'rgba(255,248,201,0)');
          ctx.fillStyle=light;ctx.fillRect(x-k,y-k,2*k,2*k);
        }
        ctx.globalAlpha=opacity;stamp(glowing(n)?outlined(sp,n+':'+p.clip+idx,pool.outlines):sp,l,offset[0]/1000,offset[1]/1000,tile.ox,tile.oy);ctx.globalAlpha=1;
        if(!badge)return;
        const b=labels.get(n),anchor=isGuest?info.home:info.entry;
        let [x,feet]=project(l,...anchor);const bodyH=k*info.height;
        // Keep the name and the spent mark with the child who steps aside.
        // Otherwise the replacement rider sits under the first child's name.
        if(!isGuest&&p.clip!=='deck'&&p.clip!=='hello'){
          const rest=frames[n].deck[0];
          x+=l.side*k*(offset[0]-rest[0])/1000;feet+=k*(offset[1]-rest[1])/1000;
        }
        let badgeTop=feet-bodyH;
        const riding=isGuest&&anim?.outcome==='other';
        const landed=riding&&p.clip!=='ground'&&anim.time>=2.47;
        if(landed){
          const center=project(l,offset[0]/1000,offset[1]/1000);
          // Keep the nearest edge of even a three-row panel clear of the
          // landed child's face. Mirror the panel toward the open lawn.
          const halfPanel=b.querySelector('.yard-badge').offsetWidth/2;
          x=center[0]-l.side*(k*.49+halfPanel);badgeTop=center[1]-bodyH*.69;
        }
        Object.assign(b.style,{left:x+'px',top:badgeTop+'px',width:Math.max(56,k*1.00)+'px',height:(bodyH+k*.16)+'px'});
        b.classList.toggle('performing',riding&&p.clip!=='ground'&&!landed);
        b.classList.toggle('emphasis',glowing(n));b.disabled=isGuest?!(state.canAct||state.coachFirstTap):!state.pickable.includes(n);
        if(!isGuest)b.setAttribute('aria-pressed',String(state.selected===n));
        const marks=b.querySelector('.ride-marks'),count=state.counts[n]??4;
        const slots=isGuest?state.guestSlots:4;
        if(marks.dataset.count!==String(count)||marks.dataset.slots!==String(slots)){
          const oldSlots=Number(marks.dataset.slots),before=Number(marks.dataset.count);
          marks.dataset.count=count;marks.dataset.slots=slots;marks.replaceChildren();
          for(let i=0;i<slots;i++){
            const dot=document.createElement('i');
            const available=isGuest?(i<4||(i===slots-1&&count>4)):i<count;
            if(!available)dot.className='spent';
            const changed=isGuest?oldSlots>0&&i===slots-1&&(slots!==oldSlots||before!==count):count===before-1&&i===count;
            if(changed)dot.classList.add('changed-dot');
            marks.append(dot);
          }
        }
        b.setAttribute('aria-label',n+', '+count+(isGuest?' turns'+(state.canAct?'. Tap to give '+n+' this turn.':''):' turns left'));
      }
      const homeLane=solo?lanes[0]:lanes[1],guestLane=anim?.outcome==='other'?focused:homeLane;
      // Finish on the next decision's tableau without snapping a landed child
      // across the playground. The dissolve belongs to the three-second shot.
      const reset=anim?.backToDeck??(anim?.reset?Math.min(1,Math.max(0,(anim.time-2.80)/.20)):0);
      for(const l of lanes){
        const acting=anim&&(anim.name===l.name||anim.both);
        const rest=state.greeting?.name===l.name?pose('hello',state.greeting.time):pose('deck');
        actor(l.name,l,acting?donorPose(anim):rest,false,acting?1-reset:1,reset<.5||!acting);
        if(acting&&reset)actor(l.name,l,pose('deck'),false,reset,reset>=.5);
      }
      let guestPose=state.greeting?.name===guest?pose('hello',state.greeting.time):pose('ground');
      if(anim?.outcome==='other'){
        if(anim.time<cut)guestPose=pose('approach',anim.time);
        else guestPose=pose('ride',Math.min(3.83,.78+(anim.time-cut)*1.86));
      }
      actor(guest,anim?.outcome==='other'?guestLane:homeLane,guestPose,true,1-reset,reset<.5);
      if(reset)actor(guest,homeLane,pose('ground'),true,reset,reset>=.5);
    }
    const footer=host.querySelector('.ride-footer');
    const observer=new ResizeObserver(()=>{
      if(host.classList.contains('with-memory'))host.style.setProperty('--footer-height',footer.offsetHeight+'px');
      draw();
    });
    observer.observe(host);observer.observe(footer);
    return {update(next){state=next;draw();},
      stop(){running=false;cancelAnimationFrame(cameraFrame);observer.disconnect();}};
  }
  return {prepare,mount,register};
})();
