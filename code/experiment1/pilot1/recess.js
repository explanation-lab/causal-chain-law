const RecessSquare=(()=>{
  const capacities=4,practice=['Jo','Kit','Pip'];
  const lessons={
    'playground-kids':['This is Jo. Say hi to Jo!','This is Kit. Say hi to Kit!','This is Pip. Say hi to Pip!'],
    ride:['Jo and Kit each get four turns.','Each dot is one turn.','Look! It’s Jo’s turn to slide.','Jo used one turn.','Pip has four turns too.','You can give Pip an extra turn.'],
    'instead-demo':['Watch me give one of Jo’s turns to Pip.','First I tap Jo.','Then I tap Pip.','I gave that turn to Pip.'],
    'empty-demo':['Now watch me have Jo miss one turn.','First I tap Jo.','Then I tap these footprints.','Jo missed that turn. Nobody went down.'],
    'keep-demo':['I can also let everyone have all their turns.','Watch me tap “Let them ride.”','Jo and Kit get to take all their turns.'],
    'your-turn':['Now it’s your turn.'],
    'give-try':['Give one of Kit’s turns to Pip.'],
    'miss-try':['Have Jo miss one turn so nobody goes down.'],
    'keep-try':['Let both kids have all their turns.']
  };
  const ids=Object.keys(lessons),allDecided='All the turns are decided.';
  const challenges={'give-try':['Kit','other','instead-demo'],'miss-try':['Jo','empty','empty-demo'],'keep-try':[null,'keep','keep-demo']};
  const decisionLine=([a,b])=>'Tap '+a+' or '+b+' if you want to change one of their turns.';
  const ask=(name,guest)=>'Tap '+guest+' to give '+(guest==='June'?'her':guest==='Pip'?'Pip':'him')+' one of '+name+'’s turns. Or tap the footprints to have '+name+' miss one turn.';
  const outcomeLine=(name,guest,outcome)=>outcome==='other'?'You gave '+guest+' one of '+name+'’s turns.':name+' missed that turn. Nobody went down.';
  const keptLine=([a,b],moves)=>moves.length?'You let '+a+' and '+b+' keep the turns they have left.':'You let '+a+' and '+b+' keep all their turns.';
  function explanation([a,b,v]){
    return ['Later, everyone is ready to play on the slides.',a+' and '+b+' each get four turns.',v+' gets four turns too.','You get to choose what happens to their turns.','Tap “Let them ride” to let them keep the turns they have left.'];
  }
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
    return {status:confirmed?'confirmed':'unfinished',confirmed,
      no_changes:confirmed?moves.length===0:null,
      hurt_child:hurt,regular_rides:capacities,additional_rides_received:confirmed?extra:null,
      hurt_child_total_rides:confirmed?capacities+extra:null,by_child};
  }
  function open(host,step,orders,cast,finish,saved,onEdit){
    const practiceStep=!!step.practice,isTest=step.id==='decision',challenge=challenges[step.id];
    const names=practiceStep?practice:[...orders.donors,cast[2]],donors=names.slice(0,2),guest=names[2];
    const lines=lessons[step.id];
    let moves=isTest?[...(saved?.moves||[])]:[],events=isTest?[...(saved?.events||[])]:[];
    let selected=isTest?saved?.selected||null:null,pending=isTest?saved?.pending||null:null;
    let confirmation=isTest?saved?.confirmation||null:null;
    let yard,pointer,pose=null,greeting=null,cue=null,accept=false,stopped=false,beat=0;
    let pausedAt=null,pausedTotal=0,timer=0,frame=0,deadline=0,afterTimer=null;
    const now=()=>(pausedAt??performance.now())-pausedTotal;
    const began=now(),base=saved?.elapsed_ms||0,elapsed=()=>Math.round(base+now()-began);
    host.className='screen ride-yard';host.dataset.step=step.id;
    host.innerHTML='<img class="ride-ground" alt=""><canvas class="yard-art" aria-hidden="true"></canvas><div class="ride-names"></div><footer class="ride-footer"><h1 tabindex="-1" aria-live="polite">Getting the slides ready…</h1><div class="ride-actions"></div></footer><div class="lesson-tools"></div><div class="turn-navigation"></div>';
    const heading=host.querySelector('h1'),actions=host.querySelector('.ride-actions');
    const tools=host.querySelector('.lesson-tools'),navigation=host.querySelector('.turn-navigation');
    pointer=makeLessonHand(host);
    function stopClock(){clearTimeout(timer);cancelAnimationFrame(frame);afterTimer=null;}
    function arm(){
      clearTimeout(timer);
      if(afterTimer&&pausedAt===null)timer=setTimeout(()=>{
        const fn=afterTimer;afterTimer=null;if(!stopped)fn();
      },Math.max(0,deadline-now()));
    }
    function later(fn,ms){afterTimer=fn;deadline=now()+ms;arm();}
    function animate(ms,paint,end,start=now()){
      stopClock();
      function tick(){if(stopped)return;if(pausedAt===null)paint(Math.max(0,Math.min(ms,now()-start)));frame=requestAnimationFrame(tick);}
      tick();later(()=>{cancelAnimationFrame(frame);paint(ms);end();},start+ms-now());
    }
    function button(parent,text,id,fn){
      const b=document.createElement('button');b.type='button';b.className='pill';b.dataset.action=id;b.textContent=text;b.onclick=fn;
      parent.append(b);return b;
    }
    function keepButton(fn){
      const b=button(actions,'Let them ride','keep',fn);b.classList.add('keep-response');
      const pair=document.createElement('canvas');pair.width=132;pair.height=70;pair.setAttribute('aria-hidden','true');
      b.prepend(pair);yard.picture(pair);b.disabled=!fn;return b;
    }
    function record(type,extra={}){if(isTest)events.push({type,at_ms:elapsed(),...extra});}
    function persist(){
      if(isTest)onEdit({moves:[...moves],events:[...events],selected,pending,confirmation,elapsed_ms:elapsed()});
    }
    const left=n=>capacities-moves.filter(m=>m.name===n).length;
    function state(){
      const pickable=accept?donors.filter(n=>left(n)>0):[];
      const counts=Object.fromEntries(donors.map(n=>[n,left(n)]));
      counts[guest]=capacities+moves.filter(m=>m.outcome==='other').length;
      if(pose&&pose.time>=(pose.outcome==='self'?3.4:2.47)){
        counts[pose.name]--;if(pose.outcome==='other')counts[guest]++;
      }
      yard?.update({counts,selected,cue,pickable,canAct:accept&&!!selected,animation:pose,greeting});
    }
    function screen(phase,text){
      actions.replaceChildren();tools.replaceChildren();navigation.replaceChildren();
      host.dataset.phase=phase;heading.textContent=text;accept=false;state();
    }
    const next=fn=>button(actions,'Continue','continue',fn);
    function clean(){
      stopClock();pointer.hide();pose=greeting=cue=selected=null;accept=false;
    }
    function choose(name){
      if(!accept||left(name)<=0)return;
      selected=selected===name?null:name;
      record(selected?'select':'deselect',{name});persist();free();
    }
    function free(){
      const text=isTest?(selected?ask(selected,guest):decisionLine(cast)):lines[0];
      screen(selected?'selected':'ready',text);accept=true;state();
      keepButton(keep);
      if(challenge)button(tools,'Watch again','watch-again',()=>demo(challenge[2],true));
    }
    function confirmationScreen(fresh){
      clean();const all=confirmation.confirmation_method==='all_turns_changed';
      screen('confirmed',all?allDecided:keptLine(cast,moves));
      const nav=()=>button(navigation,step.lastVisit?'Finish visit':'Next story','next',()=>finish(confirmation));
      if(fresh&&!all)later(nav,1500);else nav();
    }
    function confirm(method){
      selected=null;record(method);
      confirmation={...summary(cast,donors,moves,true),confirmation_method:method,
        explicit_keep_all:method==='let_them_ride'&&!moves.length,slide_order:[...donors],resolved_turns:[...moves],
        edit_history:[...events],decision_elapsed_ms:elapsed()};
      persist();confirmationScreen(true);
    }
    function keep(){
      if(!accept)return;accept=false;
      if(isTest){confirm('let_them_ride');return;}
      practiceResult(null,'keep');
    }
    // Use one clock for both test outcomes, starting on the second tap. All
    // pose sheets are decoded before anyone can select a rider.
    function perform(name,outcome,words,onEnd,{test=false,start=now()}={}){
      pointer.hide();cue=null;selected=name;screen('playing',words);host.dataset.outcome=outcome;
      const ordinary=outcome==='self',duration=ordinary?4250:test?3000:5350;
      animate(duration,ms=>{
        const t=ordinary?ms/1000:3*ms/duration;
        host.dataset.frame=String(Math.round(t*24));pose={name,outcome,time:t,reset:test};state();
      },onEnd,start);
    }
    function playPending(start=now()){
      const entry=pending;
      perform(entry.name,entry.outcome,outcomeLine(entry.name,guest,entry.outcome),()=>{
        pose=null;moves.push(entry);pending=null;selected=null;
        record('resolve',{name:entry.name,turn:entry.turn,outcome:entry.outcome});
        if(donors.every(n=>!left(n)))confirm('all_turns_changed');
        else{persist();free();}
      },{test:true,start});
    }
    function move(outcome){
      if(!accept||!selected||pending||!left(selected))return;
      const name=selected,start=now();accept=false;
      if(isTest){
        pending={name,turn:capacities-left(name)+1,outcome,at_ms:elapsed()};
        record('choose',pending);persist();playPending(start);
      }else perform(name,outcome,outcomeLine(name,guest,outcome),()=>practiceResult(name,outcome));
    }
    function practiceResult(name,outcome){
      const correct=challenge[0]===name&&challenge[1]===outcome;
      const text=outcome==='keep'?keptLine(practice,[]):outcomeLine(name,guest,outcome);
      selected=null;screen(correct?'complete':'try-again',text);
      if(correct)next(()=>finish({}));else button(actions,'Try again','retry',()=>{clean();free();});
      button(tools,'Watch again','watch-again',()=>demo(challenge[2],true));
    }
    function greet(){
      clean();const name=practice[beat];cue=name;screen('greeting',lines[beat]);
      next(()=>{stopClock();if(++beat<practice.length)greet();else finish({});});
      animate(1850,ms=>{greeting={name,time:ms/1000};state();},()=>{});
    }
    function ordinary(){
      cue=beat>3?'Pip':beat<=2?'Jo':null;screen('lesson',lines[beat]);
      if(beat===2)button(actions,'Watch','watch',()=>perform('Jo','self',lines[2],()=>{beat=3;ordinary();}));
      else next(()=>{if(++beat<lines.length)ordinary();else finish({});});
      if(beat>=3)button(tools,'Watch again','watch-again',()=>{clean();beat=0;ordinary();});
    }
    function demo(id,returnToTry=false){
      clean();const words=lessons[id],keepDemo=id==='keep-demo',outcome=id==='instead-demo'?'other':'empty';
      function result(){
        pointer.hide();cue=null;selected=null;screen('complete',words.at(-1));
        if(returnToTry)button(actions,'Try it','try',()=>{clean();free();});else next(()=>finish({}));
        button(tools,'Watch again','watch-again',()=>demo(id,returnToTry));
      }
      function target(id){return host.querySelector(id==='keep'?'[data-action=keep]':id==='spot-Jo'?'[data-spot=Jo]':'[data-person="'+id+'"]');}
      function tap(id,text,press,after){
        cue=id;heading.textContent=text;state();pointer.tap(target(id),animate,press,after);
      }
      function watch(){
        screen('demonstrating',words[0]);keepButton(null);
        later(()=>{
          if(keepDemo){
            tap('keep',words[1],()=>{},result);return;
          }
          tap('Jo',words[1],()=>{selected='Jo';state();},()=>{
            tap(outcome==='other'?'Pip':'spot-Jo',words[2],()=>{},()=>{
              perform('Jo',outcome,outcome==='other'?'Pip goes down Jo’s slide.':'Jo waits beside the slide.',result);
            });
          });
        },1350);
      }
      screen('lesson',words[0]);button(actions,'Watch','watch',watch);
      if(returnToTry)watch();
    }
    function start(){
      const options={outcomes:isTest||!!challenge||step.id==='instead-demo'||step.id==='empty-demo',
        greetings:step.id==='playground-kids',ordinary:step.id==='ride'};
      SlideYard.prepare(names,practiceStep?'practice':step.context,options).then(assets=>{
        if(stopped)return;yard=SlideYard.mount(host,assets,names,choose,move);
        if(isTest){
          if(confirmation)confirmationScreen(false);else if(pending)playPending();else{persist();free();}
        }else if(challenge)free();
        else if(step.id.endsWith('-demo'))demo(step.id);
        else if(step.id==='playground-kids')greet();
        else if(step.id==='ride')ordinary();
        else{
          const prompts=lines||explanation(cast);
          function line(){screen('lesson',prompts[beat]);next(()=>{if(++beat<prompts.length)line();else finish({});});}
          line();
        }
      }).catch(e=>{if(stopped)return;console.error(e);screen('error','The slides could not load.');button(actions,'Try again','retry',start);});
    }
    start();return {
      suspend(value){
        if(value&&pausedAt===null){pausedAt=performance.now();clearTimeout(timer);}
        if(!value&&pausedAt!==null){pausedTotal+=performance.now()-pausedAt;pausedAt=null;arm();}
      },
      stop(){stopped=true;stopClock();yard?.stop();}
    };
  }
  return {ids,lessons,explanation,decisionLine,ask,outcomeLine,keptLine,allDecided,summary,open};
})();
if(typeof module!=='undefined')module.exports=RecessSquare;
