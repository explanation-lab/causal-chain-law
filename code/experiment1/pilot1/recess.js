// One turn is one movable block. The two source bars are independent.
const RecessSquare=(()=>{
  const initial=4;
  const title=name=>name==='unused'?'Time-out box':name;
  const modes={bars:'intro',decision:'move'};

  const lines={
    intro:'Each block is one turn to play. In the time-out box, no one gets the turn.',
    move:'Pick a child’s bar. Tap a place beside it, or drag a turn.',
    selected:'Choose where this turn goes.',
    all:'You’ve moved all eight turns. You can undo a move or finish.',
    confirm:'Keep the turns this way?',
    keep:'Everyone keeps their turns. Finish this choice?'
  };
  function open(host,step,orders,cast,finish,saved,onEdit) {
    const [builder,trigger,victim]=cast;
    const sources=cast.slice(0,2),destinations=[victim,'unused'];
    const started=performance.now(),entered=new Date().toISOString();
    let phase=modes[step.id],selected=null,drag=null;
    let moves=[],events=[];
    if(phase==='move'&&saved){
      selected=saved.selected||saved.donor||null;
      moves=(saved.moves||[]).map(m=>typeof m==='string'?{from:saved.donor,to:m}:m);
      events=[...(saved.events||[])];
      if(saved.phase==='confirm')phase='confirm';
    }
    const positions=[...orders.donors,...orders.destinations];
    host.className='screen recess-world';
    host.innerHTML='<img class="world-photo" alt=""><img class="world-plate" alt=""><div class="world-objects"></div><footer class="world-footer"><h1 tabindex="-1"></h1><div class="world-actions"></div></footer><span class="sr" role="status" aria-live="polite"></span>';
    const objects=host.querySelector('.world-objects'),heading=host.querySelector('h1');
    const controls=host.querySelector('.world-actions'),status=host.querySelector('[role=status]');
    const buttons=new Map();
    for(const name of positions){
      const b=document.createElement('button');b.type='button';b.className='world-spot';
      b.dataset.person=name;b.dataset.kind=sources.includes(name)?'source':'destination';
      if(sources.includes(name))b.dataset.source=name;else b.dataset.to=name;
      b.innerHTML='<span class="ground-ring"></span><span class="turn-label"><strong></strong><span class="turn-bar"></span></span>';
      b.querySelector('strong').textContent=title(name);
      objects.append(b);buttons.set(name,b);
    }
    const near=document.createElement('div');
    near.className='nearby-turns';near.hidden=true;near.setAttribute('role','group');
    near.setAttribute('aria-label','Nearby places for a turn');host.append(near);
    for(const dest of orders.destinations){
      const b=document.createElement('button');b.type='button';b.dataset.near=dest;
      b.textContent=title(dest);b.setAttribute('aria-label','Move one turn to '+title(dest));
      b.onclick=()=>{if(selected)transfer(selected,dest,'nearby_tap');};near.append(b);
    }
    function nearby(name,x,y){
      near.hidden=!name||phase!=='move';
      if(near.hidden)return;
      const bar=buttons.get(name).querySelector('.turn-label').getBoundingClientRect();
      const cx=x??(bar.left+bar.width/2),cy=y??bar.bottom;
      const half=near.offsetWidth/2+6;
      near.style.left=Math.max(half,Math.min(innerWidth-half,cx))+'px';
      near.style.top=Math.max(6,Math.min(innerHeight-near.offsetHeight-8,cy+9))+'px';
    }
    function localTarget(x,y){
      if(near.hidden)return null;
      for(const b of near.children){
        const r=b.getBoundingClientRect();
        if(x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)return b.dataset.near;
      }
      return null;
    }
    const world=Playground3D.mount(host,step.context,cast,orders);
    function totals(){
      const counts={[builder]:initial,[trigger]:initial,[victim]:initial,unused:0};
      for(const {from,to} of moves){counts[from]--;counts[to]++;}
      return counts;
    }
    function record(action,from=null,to=null,method=null){
      events.push({action,from,to,method,entry:entered,ms_since_entry:Math.round(performance.now()-started)});
      onEdit({phase,selected,moves:[...moves],events:[...events]});
    }
    function point(name){
      const b=buttons.get(name),label=b.querySelector('.turn-bar').getBoundingClientRect();
      if(name==='unused'){const r=b.getBoundingClientRect();return {x:r.left+r.width*.5,y:r.top+r.height*.38};}
      return {x:label.x+label.width*.55,y:label.y+label.height*.5};
    }
    function token(){
      const tile=document.createElement('i');tile.className='moving-turn';tile.setAttribute('aria-hidden','true');
      host.append(tile);return tile;
    }
    function flight(a,b,tile=token()){
      if(matchMedia('(prefers-reduced-motion: reduce)').matches||!tile.animate){tile.remove();return;}
      const style=(x,y)=>'translate('+x+'px,'+y+'px) translate(-50%,-50%)';
      const anim=tile.animate([{transform:style(a.x,a.y)},{transform:style((a.x+b.x)/2,(a.y+b.y)/2-32),offset:.44},
        {transform:style(b.x,b.y)}],{duration:330,easing:'ease-in-out',fill:'forwards'});
      anim.onfinish=anim.oncancel=()=>tile.remove();
    }
    function actions(items){
      controls.replaceChildren();
      for(const [text,attr,action,disabled,quiet] of items){
        const button=document.createElement('button');button.type='button';button.className='pill'+(quiet?' quiet':'');
        button.textContent=text;button.dataset[attr]='';button.disabled=!!disabled;button.onclick=action;controls.append(button);
      }
    }
    function draw(){
      const counts=totals();host.dataset.phase=phase;
      for(const [name,b] of buttons){
        const source=sources.includes(name),count=counts[name];
        b.disabled=phase!=='move'||(source?count===0:!selected);
        b.classList.toggle('picked',name===selected&&phase==='move');
        b.classList.toggle('available',!b.disabled);
        if(source)b.setAttribute('aria-pressed',String(name===selected));else b.removeAttribute('aria-pressed');
        const units=count===1?'turn':'turns';
        const action=source?'Take a turn from '+name:name===victim?'Give a turn to '+name:'Put a turn in the time-out box. No one gets it';
        b.setAttribute('aria-label',title(name)+', '+count+' '+units+'. '+action+'.');
        const bar=b.querySelector('.turn-bar');
        bar.setAttribute('aria-hidden','true');
        bar.dataset.count=count;
        bar.replaceChildren();
        // Empty positions show how many turns a child has given up.
        const slots=source?initial:Math.max(1,count);
        for(let i=0;i<slots;i++){
          const tile=document.createElement('i');if(i>=count)tile.className='empty-turn';
          bar.append(tile);
        }
      }
      if(phase==='intro'){
        heading.textContent=lines.intro;
        actions([['Make a choice','next',()=>finish({prompt:heading.textContent})]]);
      }else if(phase==='move'){
        heading.textContent=moves.length===2*initial?lines.all:selected?lines.selected:lines.move;
        actions([['Undo','undo',undo,!moves.length,true],['Done','check',()=>{
          phase='confirm';record('review');draw();heading.focus({preventScroll:true});
        }]]);
      }else{
        heading.textContent=moves.length?lines.confirm:lines.keep;
        actions([['Change','revise',()=>{phase='move';record('revise');draw();},false,true],['Finish choice','finish',submit]]);
      }
      world.update(selected,counts.unused);nearby(selected);
    }
    function select(name){
      if(phase!=='move'||!sources.includes(name)||totals()[name]<=0)return;
      selected=name;record('select_source',name);draw();
      status.textContent='A turn from '+name+' is ready to move.';
    }
    function transfer(from,to,method,startPoint,tile){
      if(phase!=='move'||!sources.includes(from)||!destinations.includes(to)||totals()[from]===0)return false;
      const start=startPoint||point(from);
      moves.push({from,to});
      selected=totals()[from]>0?from:null;
      record('move',from,to,method);draw();flight(start,point(to),tile);
      status.textContent=from+' has '+totals()[from]+' turns. '+title(to)+' has '+totals()[to]+'.';
      return true;
    }
    function undo(){
      const move=moves.pop();if(!move)return;
      const start=point(move.to);selected=move.from;
      record('undo',move.from,move.to);draw();flight(start,point(move.from));
      status.textContent='One turn returned to '+move.from+'.';
    }
    function submit(){
      const final=totals();
      const given=Object.fromEntries(sources.map(name=>[name,{
        removed:initial-final[name],to_victim:moves.filter(m=>m.from===name&&m.to===victim).length,
        unused:moves.filter(m=>m.from===name&&m.to==='unused').length
      }]));
      const donors=sources.filter(name=>given[name].removed);
      finish({prompt:'Move recess turns to the injured child or the time-out box.',allocation_ui:'slide-deck-v2',
        donor:donors.length===2?'both':donors[0]||'neither',donors,
        source_role:donors.length===2?'both':donors[0]===builder?'hazard_creator':donors[0]===trigger?'triggering_actor':'neither',
        hazard_creator:builder,triggering_actor:trigger,victim,by_donor:given,
        initial:{[builder]:initial,[trigger]:initial,[victim]:initial,unused:0},final,
        turns_removed:moves.length,turns_to_victim:final[victim]-initial,turns_unused:final.unused,
        transfers:moves.map(m=>m.to),turn_moves:[...moves],edits:events,donor_order:orders.donors,destination_order:orders.destinations});
    }
    function endDrag(){
      if(!drag)return;
      if(drag.tile)drag.tile.remove();
      host.classList.remove('dragging');
      for(const b of buttons.values())b.classList.remove('drop-here');
      drag=null;nearby(selected);
    }
    function under(x,y){
      // Disabled native buttons do not receive clicks before a source is picked.
      // Geometry hit-testing also accepts those targets on the very first drag.
      for(const name of destinations){
        const b=buttons.get(name),r=b.getBoundingClientRect(),l=b.querySelector('.turn-label').getBoundingClientRect();
        if((x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom)||
          (x>=l.left&&x<=l.right&&y>=l.top&&y<=l.bottom))return name;
      }
      return null;
    }
    let swallow=null;
    for(const [name,b] of buttons){
      b.onclick=e=>{
        if(swallow===name&&e.detail!==0){swallow=null;return;}
        if(sources.includes(name))select(name);else if(selected)transfer(selected,name,'tap');
      };
      if(!sources.includes(name))continue;
      b.onpointerdown=e=>{
        if(b.disabled||drag||e.button!==0)return;
        swallow=null;
        drag={name,id:e.pointerId,x:e.clientX,y:e.clientY,tile:null};b.setPointerCapture(e.pointerId);
        nearby(name,e.clientX,e.clientY);
      };
      b.onpointermove=e=>{
        if(!drag||drag.id!==e.pointerId)return;
        if(!drag.tile&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
        if(!drag.tile){drag.tile=token();host.classList.add('dragging');}
        drag.tile.style.transform='translate('+e.clientX+'px,'+e.clientY+'px) translate(-50%,-50%)';
        const target=localTarget(e.clientX,e.clientY)||under(e.clientX,e.clientY);
        for(const dest of destinations)buttons.get(dest).classList.toggle('drop-here',dest===target);
      };
      b.onpointerup=e=>{
        if(!drag||drag.id!==e.pointerId)return;
        const tile=drag.tile;
        if(tile){
          swallow=name;
          const nearTo=localTarget(e.clientX,e.clientY),to=nearTo||under(e.clientX,e.clientY);
          if(to&&transfer(name,to,nearTo?'nearby_drag':'drag',{x:e.clientX,y:e.clientY},tile))drag.tile=null;
        }
        endDrag();
      };
      b.onpointercancel=endDrag;b.onlostpointercapture=endDrag;
    }
    const reposition=()=>nearby(selected);
    window.addEventListener('resize',reposition);
    draw();heading.focus({preventScroll:true});
    return {stop(){endDrag();window.removeEventListener('resize',reposition);world.stop();},world};
  }
  return {open,lines};
})();
