const RecessSquare=(()=>{
  const capacities=4,practice=['Jo','Kit','Pip'];
  const resetLine='Let’s try again. Everyone has four turns.';
  const signReminder='When you’re all done choosing, tap the town sign.';
  const question='Are you all done choosing?',allDecided='All the turns are decided.';
  const lessons={
    'playground-kids':['This is Jo. Say hi to Jo!','This is Kit. Say hi to Kit!','This is Pip. Say hi to Pip!'],
    ride:['Jo and Kit each get four turns.','See these green lights? Each green light is one turn down the slide.','Kit has four turns, too.','Look! It’s Jo’s turn.','Jo used one turn.','See? Jo has three turns left.','Pip has four turns, too.'],
    'instead-demo':['Watch me give one of Jo’s turns to Pip.','First I tap Jo.','Then I tap Pip.','Pip goes down Jo’s slide.','Jo missed that turn. I gave Jo’s turn to Pip.','See? Pip got an extra turn.'],
    'empty-demo':[resetLine,'Watch me have Jo miss one turn.','First I tap Jo.','Then I tap Jo’s footprints.','Jo waits beside the slide.','Jo missed one turn. Nobody else got that turn.'],
    'your-turn':['Now it’s your turn.'],
    'give-try':[resetLine,'Give one of Kit’s turns to Pip.'],
    'miss-try':[resetLine,'Have Jo miss one turn so nobody goes down.'],
    'keep-demo':[resetLine,'You can leave everyone’s turns the way they are.',signReminder,question,'To go back to the slides, I tap “Keep choosing.”','Here are the slides again. I’ll tap the town sign.',question,'To go on to the town, I tap “Finish.”','Now we’re back in the town square.'],
    'keep-try':[resetLine,'Let’s leave the turns just like this. Now you try. Tap the town sign.',question]
  };
  const ids=Object.keys(lessons);
  const challenges={'give-try':['Kit','other','instead-demo'],'miss-try':['Jo','empty','empty-demo'],'keep-try':[null,'sign','keep-demo']};
  const decisionLine=([a,b])=>'Tap '+a+' or '+b+' if you want to change one of their turns.';
  const ask=(name,guest)=>'Tap '+guest+' to give '+(guest==='June'?'her':guest==='Pip'?'Pip':'him')+' one of '+name+'’s turns. Or tap the footprints to have '+name+' miss one turn.';
  const outcomeLine=(name,guest,outcome)=>outcome==='other'?'You gave '+guest+' one of '+name+'’s turns.':name+' missed that turn. Nobody went down.';
  const coachLines={
    'give-try':{rider:'This time, give one of Kit’s turns to Pip. Tap Kit.',destination:'Those footprints are where Kit waits. This time, give the turn to Pip. Tap Pip.',hint:'Tap Pip.'},
    'miss-try':{rider:'This time, have Jo miss a turn. Tap Jo.',destination:'Tapping Pip gives Pip the turn. This time, have Jo wait. Tap Jo’s footprints.',hint:'Tap Jo’s footprints.'}
  };
  function explanation([a,b,v]){
    return ['Later, everyone is ready to play on the slides.',a+' and '+b+' each get four turns.',v+' gets four turns too.','You get to choose what happens to their turns.',signReminder];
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
    let confirmation=isTest?saved?.confirmation||null:null,asking=isTest&&!!saved?.asking;
    let joUsed=0,townMovie=null;
    let yard,pointer,pose=null,greeting=null,cue=null,accept=false,stopped=false,beat=0;
    let pausedAt=null,pausedTotal=0,timer=0,frame=0,deadline=0,afterTimer=null;
    const now=()=>(pausedAt??performance.now())-pausedTotal;
    const began=now(),base=saved?.elapsed_ms||0,elapsed=()=>Math.round(base+now()-began);
    host.className='screen ride-yard';host.dataset.step=step.id;
    host.innerHTML='<img class="ride-ground" alt=""><canvas class="yard-art" aria-hidden="true"></canvas><div class="ride-names"></div><footer class="ride-footer"><h1 tabindex="-1" aria-live="polite">Getting the slides ready…</h1><div class="ride-actions"></div></footer><div class="lesson-tools"></div><div class="turn-navigation"></div>';
    const heading=host.querySelector('h1'),actions=host.querySelector('.ride-actions');
    const tools=host.querySelector('.lesson-tools'),navigation=host.querySelector('.turn-navigation');
    const sign=document.createElement('button');sign.type='button';sign.className='town-sign';sign.dataset.action='sign';
    sign.setAttribute('aria-label','Town sign');sign.innerHTML='<img src="media/playground/rides/town-sign.png" alt="">';sign.hidden=true;host.append(sign);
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
    function record(type,extra={}){if(isTest)events.push({type,at_ms:elapsed(),...extra});}
    function persist(){
      if(isTest)onEdit({moves:[...moves],events:[...events],selected,pending,asking,confirmation,elapsed_ms:elapsed()});
    }
    const left=n=>capacities-moves.filter(m=>m.name===n).length;
    function state(){
      const pickable=accept&&step.id!=='keep-try'?donors.filter(n=>left(n)>0):[];
      const counts=Object.fromEntries(donors.map(n=>[n,left(n)]));
      if(practiceStep)counts.Jo-=joUsed;
      counts[guest]=capacities+moves.filter(m=>m.outcome==='other').length;
      if(pose&&!pose.accounted&&pose.time>=(pose.outcome==='self'?3.4:2.47)){
        counts[pose.name]--;if(pose.outcome==='other')counts[guest]++;
      }
      yard?.update({counts,selected,cue,pickable,canAct:accept&&!!selected,coachFirstTap:accept&&challenge&&step.id!=='keep-try',animation:pose,greeting});
    }
    function screen(phase,text){
      sign.hidden=true;sign.onclick=null;actions.replaceChildren();tools.replaceChildren();navigation.replaceChildren();
      host.dataset.phase=phase;heading.textContent=text;accept=false;state();
    }
    const next=fn=>button(actions,'Continue','continue',fn);
    function clean(){
      stopClock();pointer.hide();pose=greeting=cue=selected=null;accept=false;
    }
    const person=n=>host.querySelector('[data-person="'+n+'"]');
    const footprints=n=>host.querySelector('[data-spot="'+n+'"]');
    function resetExample(fn){
      clean();joUsed=0;screen('reset',resetLine);next(fn);
    }
    function showSign(fn){sign.hidden=false;sign.disabled=!fn;sign.onclick=fn;}
    function hint(message){
      if(!accept||!challenge)return;
      let aim;
      if(step.id==='keep-try'){aim=sign;}
      else if(!selected){cue=challenge[0];aim=person(cue);}
      else if(challenge[1]==='other'){cue=guest;aim=person(guest);}
      else{cue='spot-'+selected;aim=footprints(selected);}
      heading.textContent=message||(selected?coachLines[step.id].hint:step.id==='keep-try'?lines[1]:'Tap '+challenge[0]+'.');
      state();pointer.point(aim,animate);
    }
    function choose(name){
      if(!accept||!left(name))return;
      if(challenge&&name!==challenge[0]){hint(selected?coachLines[step.id].hint:coachLines[step.id].rider);return;}
      selected=selected===name?null:name;record(selected?'select':'deselect',{name});persist();free();
    }
    function free(){
      stopClock();pointer.hide();cue=null;
      const spent=donors.every(n=>!left(n));
      const text=isTest?(selected?ask(selected,guest):(spent?allDecided:decisionLine(cast))+' '+signReminder):lines[1];
      screen(selected?'selected':'ready',text);accept=true;state();
      if(isTest||step.id==='keep-try')showSign(openSign);
      if(challenge){
        button(tools,'Watch again','watch-again',()=>demo(challenge[2],true));
        later(()=>hint(),6000);
      }
    }
    function signChoices(back,go){
      const pair=document.createElement('div');pair.className='sign-choices';actions.append(pair);
      for(const [text,id,pic,fn] of [['Keep choosing','back','equipment',back],['Finish','finish','town-sign',go]]){
        const b=button(pair,text,id,fn);b.disabled=true;
        const img=new Image();img.src='media/playground/rides/'+pic+'.png';img.alt='';b.prepend(img);
      }
      return [...pair.children];
    }
    function openSign(){
      if(!isTest&&step.id!=='keep-try')return;
      stopClock();pointer.hide();cue=null;
      if(!asking){asking=true;record('open_town_sign');persist();}
      screen('sign-confirm',question);
      const buttons=signChoices(()=>{
        asking=false;record('keep_choosing');persist();free();
      },()=>{
        if(!asking)return;asking=false;
        if(!isTest){finish({});return;}
        record('finish_at_town_sign');
        confirmation={...summary(cast,donors,moves,true),confirmation_method:'town_sign',
          explicit_keep_all:!moves.length,slide_order:[...donors],resolved_turns:[...moves],
          edit_history:[...events],decision_elapsed_ms:elapsed()};
        persist();finish(confirmation);
      });
      // The sign is away from both actions; a second tap requires a fresh press.
      later(()=>{for(const b of buttons)b.disabled=false;
        if(!isTest)later(()=>pointer.point(buttons[1],animate),6000);
      },600);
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
        persist();free();
      },{test:true,start});
    }
    function move(outcome){
      if(!accept||pending)return;
      if(challenge&&!selected){hint(coachLines[step.id].rider);return;}
      if(!selected||!left(selected))return;
      if(challenge&&challenge[1]!==outcome){hint(coachLines[step.id].destination);return;}
      const name=selected,start=now();accept=false;
      if(isTest){
        pending={name,turn:capacities-left(name)+1,outcome,at_ms:elapsed()};
        record('choose',pending);persist();playPending(start);
      }else perform(name,outcome,outcomeLine(name,guest,outcome),()=>{
        selected=null;screen('complete',outcomeLine(name,guest,outcome));next(()=>finish({}));
        button(tools,'Watch again','watch-again',()=>demo(challenge[2],true));
      });
    }
    function greet(){
      clean();const name=practice[beat];cue=name;screen('greeting',lines[beat]);
      next(()=>{stopClock();if(++beat<practice.length)greet();else finish({});});
      animate(1850,ms=>{greeting={name,time:ms/1000};state();},()=>{});
    }
    function lamps(name,first,last){
      return [...person(name).querySelectorAll('.ride-marks i')].slice(first,last+1);
    }
    function pointLights(name,first,last,text,done){
      heading.textContent=text;cue=null;state();
      pointer.point(lamps(name,first,last),animate,done);
    }
    function ordinary(){
      clean();joUsed=0;screen('lesson',lines[0]);
      button(actions,'Watch','watch',()=>{
        screen('counting',lines[0]);
        pointLights('Jo',0,3,lines[0],()=>pointLights('Jo',0,0,lines[1],()=>pointLights('Kit',0,3,lines[2],()=>{
          perform('Jo','self',lines[3],()=>{
            pointLights('Jo',3,3,lines[4],()=>pointLights('Jo',0,2,lines[5],()=>pointLights('Pip',0,3,lines[6],()=>{
              pointer.hide();screen('complete',lines[6]);next(()=>finish({}));
              button(tools,'Watch again','watch-again',ordinary);
            })));
          });
        })));
      });
    }
    function backToTown(fn){
      clean();screen('town-preview',lessons['keep-demo'][8]);
      townMovie=document.createElement('video');townMovie.className='town-preview';townMovie.muted=true;townMovie.playsInline=true;
      const ratio=host.clientWidth/host.clientHeight,layout=ratio<.97?'portrait':ratio<1.55?'tablet':'wide';
      townMovie.poster='media/visits/'+layout+'/square-explore.jpg';townMovie.src='media/visits/'+layout+'/square-explore.mp4';
      host.prepend(townMovie);
      function ready(){actions.replaceChildren();next(()=>{townMovie.remove();townMovie=null;fn();});}
      townMovie.onended=ready;townMovie.onerror=ready;townMovie.play().catch(ready);
    }
    function signDemo(returnToTry){
      const words=lessons['keep-demo'];
      function enter(){
        clean();screen('lesson',words[1]);
        const watch=()=>{
          screen('demonstrating',words[1]);showSign(null);
          const touch=(el,text,after)=>{heading.textContent=text;pointer.tap(el,animate,()=>{},after);};
          function confirmDemo(second){
            pointer.hide();screen('sign-demo-confirm',question);
            const [back,go]=signChoices(null,null);
            later(()=>touch(second?go:back,words[second?7:4],()=>{
              if(second){backToTown(()=>returnToTry?resetExample(free):finish({}));return;}
              pointer.hide();screen('demonstrating',words[5]);showSign(null);
              later(()=>touch(sign,words[5],()=>confirmDemo(true)),1400);
            }),1800);
          }
          later(()=>touch(sign,signReminder,()=>confirmDemo(false)),1800);
        };
        button(actions,'Watch','watch',watch);
        if(returnToTry)watch();
      }
      resetExample(enter);
    }
    function demo(id,returnToTry=false){
      if(id==='keep-demo'){signDemo(returnToTry);return;}
      clean();const words=lessons[id],giving=id==='instead-demo',offset=giving?0:1;
      joUsed=giving?1:0;
      const complete=()=>{
        pointer.hide();cue=null;selected=null;screen('complete',words.at(-1));
        next(()=>returnToTry?resetExample(free):finish({}));
        button(tools,'Watch again','watch-again',()=>demo(id,returnToTry));
      };
      function watch(){
        screen('demonstrating',words[offset]);
        const tap=(el,id,line,press,after)=>{cue=id;heading.textContent=line;state();pointer.tap(el,animate,press,after);};
        later(()=>tap(person('Jo'),'Jo',words[offset+1],()=>{selected='Jo';state();},()=>{
          tap(giving?person('Pip'):footprints('Jo'),giving?'Pip':'spot-Jo',words[offset+2],()=>{},()=>{
            perform('Jo',giving?'other':'empty',words[offset+3],()=>{
              pointLights('Jo',giving?2:3,giving?2:3,words[offset+4],()=>{
                if(giving)pointLights('Pip',4,4,words[5],complete);else complete();
              });
            });
          });
        }),1500);
      }
      function enter(){
        screen('lesson',words[offset]);button(actions,'Watch','watch',watch);
        if(returnToTry)watch();
      }
      if(!giving){resetExample(enter);return;}
      if(returnToTry){enter();return;}
      // Continue the preceding example with the three lights already visible.
      // Bring Jo from the exit back to the deck for the next turn.
      screen('returning-rider',words[0]);
      animate(650,ms=>{pose={name:'Jo',outcome:'self',time:4.25,accounted:true,backToDeck:ms/650};state();},()=>{pose=null;enter();});
    }
    function start(){
      const options={outcomes:isTest||!!challenge||step.id==='instead-demo'||step.id==='empty-demo',
        greetings:step.id==='playground-kids',ordinary:step.id==='ride'||step.id==='instead-demo'};
      SlideYard.prepare(names,practiceStep?'practice':step.context,options).then(assets=>{
        if(stopped)return;yard=SlideYard.mount(host,assets,names,choose,move);
        if(isTest){
          if(confirmation)finish(confirmation);else if(pending)playPending();else if(asking)openSign();else{persist();free();}
        }else if(challenge)resetExample(free);
        else if(step.id.endsWith('-demo'))demo(step.id);
        else if(step.id==='playground-kids')greet();
        else if(step.id==='ride')ordinary();
        else{
          const prompts=lines||explanation(cast);
          function line(){
            screen('lesson',prompts[beat]);
            if(prompts[beat]===signReminder)showSign(null);
            next(()=>{if(++beat<prompts.length)line();else finish({});});
          }
          line();
        }
      }).catch(e=>{if(stopped)return;console.error(e);screen('error','The slides could not load.');button(actions,'Try again','retry',start);});
    }
    start();return {
      suspend(value){
        if(value&&pausedAt===null){townMovie?.pause();pausedAt=performance.now();clearTimeout(timer);}
        if(!value&&pausedAt!==null){pausedTotal+=performance.now()-pausedAt;pausedAt=null;if(townMovie&&!townMovie.ended)townMovie.play().catch(()=>{});arm();}
      },
      stop(){stopped=true;stopClock();if(townMovie){townMovie.onended=townMovie.onerror=null;townMovie.pause();}yard?.stop();}
    };
  }
  return {ids,lessons,explanation,decisionLine,ask,outcomeLine,coachLines,resetLine,signReminder,question,allDecided,summary,open};
})();
if(typeof module!=='undefined')module.exports=RecessSquare;
