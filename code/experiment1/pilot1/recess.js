const RecessSquare=(()=>{
  const capacities=4;
  const lessons=[
    ['ride','Jo is ready for a turn. Watch Jo ride down the slide.','Jo takes the scheduled ride.','self'],
    ['instead-demo','Pip is waiting. Watch how to give Pip a ride on Jo’s slide.','Pip rides instead of Jo.','other'],
    ['instead-try','Now you try. Tap Jo to look at this turn.','Pip rides instead of Jo.','other'],
    ['empty-demo','Watch how Jo can wait beside the slide.','Jo waits. Nobody rides this time.','empty'],
    ['empty-try','Now you try. Tap Jo to look at this turn.','Jo waits. Nobody rides this time.','empty'],
    ['two-slides','Here’s Kit on a second slide. Tap Jo and Kit to look at their turns.','Looking at a turn leaves everyone’s rides in place.'],
    ['miss-try','Can you have Jo miss a turn so nobody rides?','Jo waits. Nobody rides this time.','empty','Jo'],
    ['second-try','Can you give one of Kit’s turns to Pip?','Pip takes one of Kit’s turns.','other','Kit'],
    ['keep-try','Let’s start fresh. Tap Done to let Jo and Kit take all their rides.','Jo and Kit get to take all their rides.']
  ];
  const ids=lessons.map(l=>l[0]),practice=['Jo','Kit','Pip'];
  function explanation([a,b,v]){
    return [a+' and '+b+' each get four rides. You can let them take all their rides, or you can change a turn.',
      v+' keeps four regular rides. If '+v+' takes another child’s turn, '+v+' gets one more ride.'];
  }
  const decisionLine='Tap a child to look at a turn. Or tap Done to let everyone take their remaining rides.';
  const ask=(name,guest)=>'It’s '+name+'’s turn. Tap '+guest+' to ride instead, or tap the footprints for '+name+' to wait.';
  const allDecided='All the turns are decided.';
  const practiceTap={other:'Tap Pip to take Jo’s ride.',empty:'Tap here for Jo to wait. Nobody goes down this time.'};
  function summary(cast,order,moves,confirmed){
    const [creator,trigger,hurt]=cast;
    const by_child={};
    for(const name of [creator,trigger]){
      const list=moves.filter(m=>m.name===name);
      const received=list.filter(m=>m.outcome==='other').length,skipped=list.filter(m=>m.outcome==='empty').length;
      by_child[name]={name,role:name===creator?'hazard_creator':'triggering_actor',side:order.indexOf(name)===0?'left':'right',
        scheduled:capacities,kept:confirmed?capacities-received-skipped:null,to_hurt_child:confirmed?received:null,
        nobody_rode:confirmed?skipped:null,rides_lost:confirmed?received+skipped:null,
        explicitly_resolved:list.length};
    }
    const extra=moves.filter(m=>m.outcome==='other').length;
    return {status:confirmed?'confirmed':'unfinished',confirmed_done:confirmed,
      done_with_no_changes:confirmed?moves.every(m=>m.outcome==='self'):null,done_without_resolved_turns:confirmed?moves.length===0:null,
      hurt_child:hurt,regular_rides:capacities,additional_rides_received:confirmed?extra:null,
      hurt_child_total_rides:confirmed?capacities+extra:null,by_child};
  }
  function open(host,step,orders,cast,finish,saved,onEdit){
    const isPractice=Boolean(step.practice),lesson=lessons.find(l=>l[0]===step.id);
    const solo=lesson&&ids.indexOf(step.id)<ids.indexOf('two-slides');
    const demo=step.id==='ride'||step.id.endsWith('-demo');
    const shown=isPractice?(solo?['Jo','Pip']:practice):[...orders.donors,cast[2]];
    const donors=shown.slice(0,-1),guest=shown.at(-1),first=donors[0];
    const isTest=step.id==='decision',isIntro=step.id==='bars';
    let moves=isTest?(saved?.moves||[]).map(m=>({...m})):[];
    let events=isTest?[...(saved?.events||[])]:[];
    let selected=isTest&&donors.includes(saved?.selected)?saved.selected:null;
    let pending=isTest?saved?.pending||null:null,cue=null;
    let yard,stopped=false,heldPose=null,animation=null,frame=0,timer=0,deadline=0,onTimer=null,busy=false,done=false,intro=0,feedback='';
    const inspected=new Set();
    let pausedAt=null,pausedTotal=0;
    const now=()=>(pausedAt??performance.now())-pausedTotal;
    const began=now(),base=saved?.elapsed_ms||0;
    const elapsed=()=>Math.round(base+now()-began);
    function armTimer(){
      clearTimeout(timer);
      if(onTimer&&pausedAt===null)timer=setTimeout(()=>{
        const run=onTimer;onTimer=null;if(!stopped)run();
      },Math.max(0,deadline-now()));
    }
    function later(fn,ms){onTimer=fn;deadline=now()+ms;armTimer();}
    host.className='screen ride-yard';host.dataset.step=step.id;
    host.innerHTML='<img class="ride-ground" alt=""><canvas class="yard-art" aria-hidden="true"></canvas><div class="ride-names"></div><footer class="ride-footer"><h1 tabindex="-1" aria-live="polite"></h1><div class="ride-actions"></div></footer>';
    const heading=host.querySelector('h1'),actions=host.querySelector('.ride-actions');
    heading.textContent='Getting the slides ready…';
    function record(type,extra={}){if(isTest)events.push({type,at_ms:elapsed(),...extra});}
    function persist(){
      if(isTest)onEdit({moves:moves.map(m=>({...m})),events:[...events],selected,pending,elapsed_ms:elapsed()});
    }
    function remaining(name){return capacities-moves.filter(m=>m.name===name).length;}
    function clearFocus(){if(document.activeElement?.matches('.yard-person,.wait-hit'))document.activeElement.blur();}
    function button(parent,text,action,fn){
      const b=document.createElement('button');b.type='button';b.className='pill';b.dataset.action=action;b.textContent=text;b.onclick=fn;
      parent.append(b);return b;
    }
    function state(){
      const inspect=step.id==='two-slides'||step.id.endsWith('-try')&&step.id!=='keep-try';
      const pickable=busy||done?[]:isTest?donors.filter(n=>remaining(n)>0):inspect?donors:[];
      const counts=Object.fromEntries(donors.map(n=>[n,remaining(n)]));
      counts[guest]=4+moves.filter(m=>m.outcome==='other').length;
      const show=animation||heldPose;
      if(show){
        const settled=show.time>=yard.markedAt(show.outcome,show.test);
        const targets=show.both?donors:[show.name];
        for(const n of targets)counts[n]=Math.max(0,(show.preview?show.count+1:counts[n])-(settled?1:0));
        if(settled&&show.outcome==='other')counts[guest]++;
      }
      const canAct=!!selected&&!busy&&!done&&(isTest||step.id.endsWith('-try')&&step.id!=='keep-try');
      yard?.update({counts,selected,cue,pickable,canAct,animation:show});
    }
    function choose(name){
      if(busy||done||isTest&&remaining(name)<=0)return;
      selected=selected===name?null:name;cue=null;feedback='';
      if(selected)inspected.add(name);record(selected?'select':'deselect',{name});persist();draw();
    }
    function perform(name,outcome,callback,{preview=false,last=false,started=now()}={}){
      busy=true;cue=null;clearFocus();actions.replaceChildren();
      const words=outcome==='self'?name+' takes this ride.':outcome==='other'?guest+' rides instead of '+name+'.':name+' steps aside. Nobody rides this time.';
      heading.textContent=words;host.dataset.phase='playing';host.dataset.outcome=outcome;
      const end=isTest?3:yard.duration(outcome,last);
      function show(t){
        host.dataset.frame=String(Math.round(t*24));
        animation={name,outcome,time:t,preview,last,count:3,test:isTest};state();
      }
      function finishShot(){
        cancelAnimationFrame(frame);
        if(preview)heldPose=animation;animation=null;busy=false;callback();
      }
      function begin(){
        if(stopped)return;
        if(!isTest)started=now();
        show(0);
        later(finishShot,started+1000*end-now());
        function tick(){
          if(stopped||!busy)return;
          if(pausedAt===null)show(Math.min(end,(now()-started)/1000));
          frame=requestAnimationFrame(tick);
        }
        frame=requestAnimationFrame(tick);
      }
      if(isTest){begin();return;}
      function load(){yard.buffer(name,outcome,false).then(begin).catch(()=>{
        if(stopped)return;heading.textContent='The slide could not play.';actions.replaceChildren();
        button(actions,'Try again','retry',()=>{actions.replaceChildren();heading.textContent=words;load();});
      });}
      load();
    }
    function replay(){cue=null;heldPose=null;moves=[];selected=null;done=false;feedback='';inspected.clear();draw();}
    function playPending(started=now()){
      const entry=pending;
      selected=entry.name;
      perform(entry.name,entry.outcome,()=>{
        // A refresh during the film replays the pending turn. It only enters
        // the effective list once the replacement lands or the empty turn ends.
        moves.push(entry);record('resolve',{name:entry.name,turn:entry.turn,outcome:entry.outcome});
        pending=null;selected=null;persist();draw();
      },{started});
    }
    function move(outcome){
      if(busy||done||!selected||!['other','empty'].includes(outcome))return;
      const name=selected,started=now();
      if(isTest){
        const left=remaining(name);if(left<1||pending)return;
        pending={name,turn:capacities-left+1,outcome,at_ms:elapsed()};record('choose',pending);persist();playPending(started);return;
      }
      perform(name,outcome,()=>{
        if(outcome===lesson[3]&&(!lesson[4]||name===lesson[4])){
          done=true;feedback=lesson[2];
        }else{feedback=lesson[1];heldPose=null;}
        selected=null;draw();
      },{preview:true});
    }
    function watch(){
      if(busy)return;busy=true;actions.replaceChildren();
      const outcome=lesson[3];
      const play=()=>perform('Jo',outcome,()=>{done=true;selected=null;feedback=lesson[2];draw();},{preview:true,last:outcome==='self'});
      if(outcome==='self'){play();return;}
      selected='Jo';cue='Jo';heading.textContent='Tap Jo to look at this turn.';state();
      later(()=>{
        cue=outcome==='other'?guest:'spot-Jo';heading.textContent=practiceTap[outcome];state();
        later(play,1650);
      },1450);
    }
    function keep(){
      if(busy)return;
      busy=true;heading.textContent=lesson[2];actions.replaceChildren();state();
      host.dataset.phase='keeping';
      later(()=>finish({}),1800);
    }
    function undo(){
      if(busy||!moves.length)return;
      const old=moves.pop();selected=old.name;record('undo',{name:old.name,turn:old.turn,outcome:old.outcome});persist();draw();
    }
    function confirm(){
      if(busy||done)return;done=true;record('done');
      finish({...summary(cast,donors,moves,true),slide_order:[...donors],resolved_turns:moves.map(m=>({...m})),edit_history:events,
        decision_elapsed_ms:elapsed()});
    }
    function draw(){
      if(!yard||stopped)return;
      actions.replaceChildren();host.dataset.phase=done?'complete':selected?'selected':'ready';
      let text='';
      const next=()=>button(actions,'Continue','continue',()=>finish({}));
      if(isIntro){
        const introLines=explanation(cast);text=introLines[intro];
        button(actions,intro?'Look at the slides':'Continue','continue',()=>{if(intro)finish({prompt:introLines.join(' ')});else{intro++;draw();}});
      }else if(isTest){
        text=selected?ask(selected,guest):donors.every(n=>remaining(n)===0)?allDecided:decisionLine;
        if(moves.length)button(actions,'Undo','undo',undo);
        button(actions,'Done','done',confirm);
      }else if(done){
        text=feedback;button(actions,'Replay','replay',replay);next();
      }else if(demo){
        text=lesson[1];button(actions,'Watch','watch',watch);
      }else if(solo){
        text=selected?practiceTap[lesson[3]]:feedback||lesson[1];
        cue=selected?(lesson[3]==='other'?guest:'spot-Jo'):null;
      }else if(step.id==='two-slides'){
        text=inspected.size===2?lesson[2]:selected?'This is '+selected+'’s turn. Tap the other child to look.':lesson[1];
        if(inspected.size===2)next();
      }else if(lesson[4]){
        text=feedback||lesson[1];
      }else{
        text=lesson[1];button(actions,'Done','done',()=>keep());
      }
      heading.textContent=text;state();
    }
    function start(){
      SlideYard.prepare(shown,isPractice?'practice':step.context,isTest).then(assets=>{
        if(stopped)return;yard=SlideYard.mount(host,assets,shown,choose,move);if(isTest)persist();if(pending)playPending();else draw();
      }).catch(()=>{if(stopped)return;heading.textContent='The slides could not load.';actions.replaceChildren();button(actions,'Try again','retry',start);});
    }
    start();return {
      suspend(value){
        if(value&&pausedAt===null){pausedAt=performance.now();clearTimeout(timer);}
        if(!value&&pausedAt!==null){pausedTotal+=performance.now()-pausedAt;pausedAt=null;armTimer();}
      },
      stop(){stopped=true;clearTimeout(timer);cancelAnimationFrame(frame);yard?.stop();}
    };
  }
  return {ids,lessons,explanation,decisionLine,allDecided,ask,practiceTap,summary,open};
})();
if(typeof module!=='undefined')module.exports=RecessSquare;
