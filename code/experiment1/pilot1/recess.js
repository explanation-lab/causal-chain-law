// Slide tickets are visible objects. A move is committed only at a destination.
const RecessSquare=(()=>{
  const initial=4, practiceCast=['Kit','Jo','Pip'];
  const practiceOrders={donors:practiceCast.slice(0,2),destinations:['Pip','unused']};
  const lines={
    given:'Pip gets to use that ticket.', skipped:'Jo skipped one turn. Nobody gained a ticket.',
    'give-demo':'Watch Kit give Pip a ticket. Pip gets another turn down the slide.',
    'give-try':'Now you try. Drag one of Kit’s tickets to Pip.',
    'skip-demo':'Watch Jo skip a turn. Nobody gets that trip down the slide.',
    'skip-try':'Now you try. Drag one of Jo’s tickets to the empty slide to skip that turn.',
    'keep-try':'You can leave every ticket where it is. Try tapping Done.',
    later:'Later, everyone is ready to play on the slide.',
    decide:'You can move tickets or leave them where they are. It’s up to you.',
    all:'You’ve moved all eight tickets. You can undo a move or tap Done.',
    confirm:'Keep the tickets this way?',keep:'Everyone keeps their tickets. Finish this choice?'
  };
  function explanation([a,b,v]){
    return [
      [lines.later,[]],
      ['You can leave everyone’s tickets where they are.',[]],
      ['If you want to move a ticket from '+a+' or '+b+',',[a,b]],
      ['you can give it to '+v+' so '+({Sam:'he',June:'she',Ben:'he'}[v]||'they')+' gets another turn.',[v]],
      ['Or you can skip that turn, so no one gets it.',['unused']],
      ['It’s up to you.',[]]
    ];
  }
  const title=name=>name==='unused'?'Skip this turn':name;
  function open(host,step,orders,cast,finish,saved,onEdit){
    const practice=!!step.practice;
    if(practice){cast=practiceCast;orders=practiceOrders;}
    const [builder,trigger,victim]=cast,sources=orders.donors,destinations=orders.destinations;
    const demo=step.id.endsWith('-demo'),tryMove=step.id.endsWith('-try');
    const lessonSource=step.id.startsWith('give-')?'Kit':'Jo';
    const lessonDest=step.id.startsWith('give-')?victim:'unused';
    const started=performance.now(),entered=new Date().toISOString();
    let phase=step.id==='bars'?'intro':practice?'practice':'move';
    let moves=[],events=[],drag=null,inFlight=null,stopped=false,donePractice=false;
    if(phase==='move'&&saved){moves=(saved.moves||[]).map(m=>({...m}));events=[...(saved.events||[])];if(saved.phase==='confirm')phase='confirm';}
    // Carry the warm-up balances forward, including Jo’s first ride. Opening
    // a warm-up screen directly in the reviewer reproduces the same starting row.
    if(practice){
      const order=['give-demo','give-try','skip-demo','skip-try','keep-try'];
      const index=order.indexOf(step.id);
      moves.push({from:'Jo',to:'spent',slot:3});
      for(let j=0;j<Math.min(2,index);j++)moves.push({from:'Kit',to:victim,slot:3-j});
      for(let j=2;j<index;j++)moves.push({from:'Jo',to:'unused',slot:4-j});
    }
    const timers=new Set();
    function later(fn,ms){const timer=setTimeout(()=>{timers.delete(timer);if(!stopped)fn();},ms);timers.add(timer);}
    host.className='screen recess-world';
    host.innerHTML='<img class="world-photo" alt=""><img class="world-plate" alt=""><div class="world-objects"></div><footer class="world-footer"><h1 tabindex="-1"></h1><div class="world-actions"></div></footer><span class="sr" role="status" aria-live="polite"></span>';
    const objects=host.querySelector('.world-objects'),heading=host.querySelector('h1');
    const controls=host.querySelector('.world-actions'),status=host.querySelector('[role=status]');
    const buttons=new Map();
    for(const name of [...sources,...destinations]){
      const b=document.createElement('button');b.type='button';b.className='world-spot';
      const source=sources.includes(name);b.dataset.person=name;b.dataset.kind=source?'source':'destination';
      b.dataset[source?'source':'to']=name;
      b.innerHTML='<span class="turn-label"><strong></strong><span class="turn-bar"></span></span>';
      b.querySelector('strong').textContent=title(name);
      if(name==='unused')b.querySelector('.turn-bar').classList.add('empty-slide');
      objects.append(b);buttons.set(name,b);
    }
    const world=Playground3D.mount(host,practice?'practice':step.context,cast,orders);
    // Finish the return journey at the same camera position as the ticket scene.
    let arrival=null;
    if(step.id==='bars'){
      arrival=document.createElement('video');arrival.className='square-arrival';
      arrival.muted=true;arrival.playsInline=true;arrival.setAttribute('aria-hidden','true');
      arrival.src='media/visits/'+world.layout+'/square-arrive.mp4';host.prepend(arrival);
      const clear=()=>{arrival?.remove();arrival=null;};
      arrival.ontimeupdate=()=>{if(arrival&&arrival.currentTime>1.75)arrival.classList.add('arrived');};
      arrival.onended=arrival.onerror=clear;arrival.play().catch(clear);
    }
    function totals(){
      const result={[builder]:initial,[trigger]:initial,[victim]:initial,unused:0};
      for(const {from,to} of moves){result[from]--;if(to!=='spent')result[to]++;}
      return result;
    }
    function record(action,from=null,to=null,method=null){
      if(practice)return;
      events.push({action,from,to,method,entry:entered,ms_since_entry:Math.round(performance.now()-started)});
      onEdit({phase,moves:[...moves],events:[...events]});
    }
    function btn(text,attr,fn,disabled=false){
      const b=document.createElement('button');b.type='button';b.className='pill'+(attr==='undo'||attr==='revise'?' quiet':'');
      b.textContent=text;b.dataset[attr]='';b.disabled=disabled;b.onclick=fn;controls.append(b);return b;
    }
    const slot=(name,index)=>buttons.get(name).querySelector('[data-slot="'+index+'"]');
    function lastFull(name){return [...buttons.get(name).querySelectorAll('i:not(.empty-turn)')].at(-1);}
    function renderRows(){
      const counts=totals();
      for(const [name,b] of buttons){
        const source=sources.includes(name),skip=name==='unused',count=counts[name],bar=b.querySelector('.turn-bar');
        b.disabled=!source||!count||!(phase==='move'||(tryMove&&name===lessonSource&&step.id!=='keep-try'&&!donePractice));
        b.classList.toggle('available',!b.disabled);bar.dataset.count=skip?0:count;
        b.setAttribute('aria-label',skip?'Skip this turn. Nobody receives the ticket.':name+', '+count+' slide tickets.');
        if(source)b.setAttribute('aria-describedby','recess-keyboard-help');
        if(skip)continue;
        bar.replaceChildren();
        const removed=new Set(moves.filter(m=>m.from===name).map(m=>m.slot));
        for(let i=0;i<(source?initial:count);i++){
          const tile=document.createElement('i');tile.dataset.slot=i;
          if(removed.has(i))tile.className='empty-turn';
          bar.append(tile);
        }
      }
    }
    function cues(names){for(const [name,b] of buttons)b.classList.toggle('named-ticket',names.includes(name));}
    function draw(){
      host.dataset.phase=phase;renderRows();controls.replaceChildren();
      if(phase==='intro'){
        const script=explanation(cast);let pos=0;
        function line(){
          const [words,names]=script[pos];heading.textContent=words;cues(names);
          if(++pos===script.length)btn('Make a choice','next',()=>finish({prompt:script.map(s=>s[0]).join(' ')}));
          else later(line,Math.max(1850,words.split(' ').length*300));
        }
        line();
      }else if(phase==='practice'){
        heading.textContent=donePractice?(lessonDest==='unused'?lines.skipped:lines.given) :lines[step.id];
        if(step.id==='keep-try')btn('Done','next',()=>finish({practice:true}));
        else if(donePractice)btn('Continue','next',()=>finish({practice:true}));
      }else if(phase==='move'){
        heading.textContent=moves.length===8?lines.all:lines.decide;
        btn('Undo','undo',undo,!moves.length);btn('Done','check',()=>{cancelDrag();settle();phase='confirm';record('review');draw();heading.focus();});
      }else{
        heading.textContent=moves.length?lines.confirm:lines.keep;
        btn('Change','revise',()=>{phase='move';record('revise');draw();});btn('Finish choice','finish',submit);
      }
    }
    const center=el=>{const r=el.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2};};
    function point(name){const b=buttons.get(name);return center(name==='unused'?b:b.querySelector('.turn-bar'));}
    const trans=(p,flip=0)=>'translate('+p.x+'px,'+p.y+'px) translate(-50%,-50%) rotateY('+flip+'deg)';
    function floating(p){const el=document.createElement('i');el.className='moving-turn';el.style.transform=trans(p);host.append(el);return el;}
    function settle(){if(inFlight){const finish=inFlight;inFlight=null;finish();}}
    function fly(tile,from,to,landing,{skip=false,duration=320,after}={}){
      settle();if(landing)landing.classList.add('in-flight');
      const anim=tile.animate([{transform:trans(from),opacity:1},{transform:trans(to),opacity:1,offset:skip?.62:1},...(skip?[{transform:trans(to,175),opacity:0}]:[])],
        {duration:matchMedia('(prefers-reduced-motion: reduce)').matches?100:duration,easing:'ease-in-out',fill:'forwards'});
      const finish=()=>{anim.onfinish=null;anim.cancel();tile.remove();if(landing){landing.classList.remove('in-flight');landing.classList.add('just-landed');}if(after&&!stopped)after();};
      inFlight=finish;anim.onfinish=()=>{if(inFlight===finish){inFlight=null;finish();}};
    }
    function submit(){
      const final=totals(),given=Object.fromEntries([builder,trigger].map(name=>[name,{
        removed:initial-final[name],to_victim:moves.filter(m=>m.from===name&&m.to===victim).length,unused:moves.filter(m=>m.from===name&&m.to==='unused').length
      }]));
      const donors=[builder,trigger].filter(n=>given[n].removed);
      finish({prompt:'Give a slide ticket to '+victim+' or skip the turn.',allocation_ui:'slide-ticket-drag-v4',
        donor:donors.length===2?'both':donors[0]||'neither',donors,source_role:donors.length===2?'both':donors[0]===builder?'hazard_creator':donors[0]===trigger?'triggering_actor':'neither',
        hazard_creator:builder,triggering_actor:trigger,victim,by_donor:given,initial:{[builder]:4,[trigger]:4,[victim]:4,unused:0},final,
        turns_removed:moves.length,turns_to_victim:final[victim]-initial,turns_unused:final.unused,transfers:moves.map(m=>m.to),
        turn_moves:moves.map(({from,to})=>({from,to})),edits:events,donor_order:sources,destination_order:destinations});
    }
    function allowed(name){return !practice||name===lessonDest;}
    function highlight(to){for(const dest of destinations)buttons.get(dest).classList.toggle('drop-here',dest===to);}
    function pick(name,el,p){
      settle();const bar=el.parentNode;el.classList.add('empty-turn');bar.dataset.count=totals()[name]-1;
      host.classList.add('dragging');cues([]);
      drag={name,slot:Number(el.dataset.slot),tile:floating(p),p,el};
    }
    function detach(){const d=drag;drag=null;host.classList.remove('dragging');highlight(null);return d;}
    function cancelDrag(){
      if(!drag)return;const d=detach();renderRows();const dest=slot(d.name,d.slot);fly(d.tile,d.p,center(dest),dest);
    }
    function deposit(to,method){
      const d=detach();moves.push({from:d.name,to,slot:d.slot});record('move',d.name,to,method);
      if(practice)donePractice=true;
      draw();const skip=to==='unused',landing=skip?null:lastFull(to);
      if(practice){controls.replaceChildren();heading.textContent=lines[step.id];}
      fly(d.tile,d.p,skip?point(to):center(landing),landing,{skip,duration:demo?1200:skip?550:310,after:practice?()=>{if(demo)later(draw,850);else draw();}:null});
      status.textContent=d.name+' has '+totals()[d.name]+' tickets. '+(skip?'That turn is skipped.':to+' has '+totals()[to]+'.');
    }
    function undo(){
      cancelDrag();settle();const m=moves.at(-1);if(!m)return;
      const start=m.to==='unused'?point('unused'):center(lastFull(m.to));moves.pop();record('undo',m.from,m.to);draw();
      const dest=slot(m.from,m.slot);fly(floating(start),start,center(dest),dest);status.textContent='One ticket returned to '+m.from+'.';
    }
    function under(x,y){
      for(const name of destinations){
        for(const el of [buttons.get(name),buttons.get(name).querySelector('.turn-label')]){
          const r=el.getBoundingClientRect();if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return name;
        }
      }
      return null;
    }
    for(const name of sources){
      const b=buttons.get(name);
      b.onpointerdown=e=>{
        if(b.disabled||drag||e.button!==0)return;
        const pressed=e.target.closest('[data-slot]');if(pressed?.classList.contains('empty-turn'))return;
        pick(name,pressed||lastFull(name),{x:e.clientX,y:e.clientY-32});
        drag.id=e.pointerId;b.setPointerCapture(e.pointerId);e.preventDefault();
      };
      b.onpointermove=e=>{
        if(!drag||drag.id!==e.pointerId)return;
        drag.p={x:e.clientX,y:e.clientY-32};drag.tile.style.transform=trans(drag.p);
        const dest=under(e.clientX,e.clientY);highlight(allowed(dest)?dest:null);
      };
      b.onpointerup=e=>{if(drag?.id!==e.pointerId)return;const to=under(e.clientX,e.clientY);if(to&&allowed(to))deposit(to,'drag');else cancelDrag();};
      b.onpointercancel=b.onlostpointercapture=e=>{if(drag?.id===e.pointerId)cancelDrag();};
      b.onkeydown=e=>{
        if(e.repeat)return;const grab=e.key===' '||e.key==='Enter';
        if(!drag&&grab&&!b.disabled){e.preventDefault();const el=lastFull(name);pick(name,el,center(el));drag.keyboard=true;return;}
        if(!drag?.keyboard||drag.name!==name)return;
        if(['Escape','Tab'].includes(e.key)){cancelDrag();return;}
        if(e.key.startsWith('Arrow')){e.preventDefault();drag.to=destinations[e.key==='ArrowLeft'?0:e.key==='ArrowRight'?1:Number(drag.to===destinations[0])];drag.p=point(drag.to);drag.tile.style.transform=trans(drag.p);highlight(drag.to);}
        if(grab&&drag.to){e.preventDefault();if(allowed(drag.to))deposit(drag.to,'keyboard_drag');else cancelDrag();}
      };
      b.onblur=()=>{if(drag?.keyboard)cancelDrag();};
    }
    const help=document.createElement('span');help.id='recess-keyboard-help';help.className='sr';
    help.textContent='Press Space to pick up a ticket, use an arrow to choose a place, then press Space to drop. Escape returns the ticket.';host.append(help);
    draw();heading.focus({preventScroll:true});
    if(demo){
      cues([lessonSource]);later(()=>{const el=lastFull(lessonSource);pick(lessonSource,el,center(el));highlight(lessonDest);later(()=>deposit(lessonDest,'demo'),650);},1350);
    }else if(tryMove&&step.id!=='keep-try'){cues([lessonSource,lessonDest]);later(()=>cues([]),1600);}
    window.addEventListener('resize',cancelDrag);
    return {world,stop(){stopped=true;if(arrival){arrival.pause();arrival.remove();arrival=null;}for(const timer of timers)clearTimeout(timer);if(drag)detach().tile.remove();settle();window.removeEventListener('resize',cancelDrag);world.stop();}};
  }
  return {open,lines,explanation,practiceCast,practiceOrders};
})();
