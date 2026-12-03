const RecessSquare=(()=>{
  const capacities=4,practice=['Jo','Kit','Pip'];
  const resetLine='Let’s try again. Everyone has four turns.';
  const repeatReturn='Everyone has four turns again. You get to choose what happens to their turns.';
  const signReminder='When you’re all done choosing turns, tap the town sign.';
  const question='Are you all done?',allDecided='All the turns are decided.';
  const lessons={
    'playground-kids':['This is Jo. Say hi to Jo!','This is Kit. Say hi to Kit!','This is Pip. Say hi to Pip!'],
    ride:['Jo and Kit each get four turns.','Each green dot is one turn down the slide.','Kit has four turns, too.','Look! It’s Jo’s turn.','Jo used one turn.','See? Jo has three turns left.','Pip has four turns, too.'],
    'instead-demo':['Watch me give one of Jo’s turns to Pip.','First I tap Jo.','Then I tap Pip.','Pip goes down Jo’s slide.','Jo missed that turn. I gave Jo’s turn to Pip.','Pip used that extra turn. See the empty dot?'],
    'empty-demo':[resetLine,'Watch me have Jo miss one turn.','First I tap Jo.','Then I tap Jo’s footprints.','Jo waits beside the slide.','Jo missed one turn. Nobody else got that turn.'],
    'range-demo':['When it’s your turn, you can leave everyone’s turns the way they are.','Or you can change as many turns as you like for either kid.','Watch. I’ll give two of Jo’s turns to Pip.','Now I’ll have Jo miss two turns. Nobody goes down.','Jo has no turns left. Kit still has all four.','You can give all four turns to Pip. You can have a kid miss all four. You choose.'],
    'range-try':[resetLine,'Try it your way. You can change none, some, or all four turns for either kid.'],
    'your-turn':['Now it’s your turn.'],
    'give-try':[resetLine,'Give one of Kit’s turns to Pip.'],
    'miss-try':[resetLine,'Have Jo miss one turn so nobody goes down.'],
    'keep-demo':[resetLine,signReminder,question,'I want to choose some more, so I tap thumbs-down.'],
    'keep-try':['Now you try. Let’s leave everyone’s turns just like this. Tap the town sign.',question,'If you’re all done, tap thumbs-up. If you want to keep choosing, tap thumbs-down.']
  };
  const ids=Object.keys(lessons);
  const challenges={'give-try':['Kit','other','instead-demo'],'miss-try':['Jo','empty','empty-demo'],'keep-try':[null,'sign','keep-demo']};
  const decisionLine=([a,b])=>'Tap '+a+' or '+b+' if you want to change one of their turns.';
  const ask=(name,guest)=>'Tap '+guest+' to give '+(['June','Zoe'].includes(guest)?'her':guest==='Pip'?'Pip':'him')+' one of '+name+'’s turns. Or tap the footprints to have '+name+' miss one turn.';
  const outcomeLine=(name,guest,outcome)=>outcome==='other'?'You gave '+guest+' one of '+name+'’s turns.':name+' missed that turn. Nobody went down.';
  const coachLines={
    'give-try':{rider:'This time, give one of Kit’s turns to Pip. Tap Kit.',destination:'Those footprints are where Kit waits. This time, give the turn to Pip. Tap Pip.',hint:'Tap Pip.'},
    'miss-try':{rider:'This time, have Jo miss a turn. Tap Jo.',destination:'Tapping Pip gives Pip the turn. This time, have Jo wait. Tap Jo’s footprints.',hint:'Tap Jo’s footprints.'}
  };
  const handoff='Now you decide. It’s up to you.';
  function firstVisitGuide([left,right,guest]){
    const beats=[
      {text:'You saw what happened. Now you get to decide what happens on the slides.'},
      {text:'Each kid has four turns. Each green dot is one turn.'},
      {target:'picture',text:'This picture is here to help you remember what happened.'},
      {target:'replay',text:'If you want to watch what happened again, tap this sign. Watch.'},
      {target:'town',text:'If you want everyone to keep all their turns, tap the Maplewood sign. Then tap thumbs-up.'}
    ];
    for(const rider of [left,right]){
      beats.push(
        {target:'rider',rider,text:'To change one of '+rider+'’s turns, first tap '+rider+'.'},
        {target:'feet',rider,text:'Tap these footprints to have '+rider+' miss a turn. Nobody slides.'},
        {target:'guest',rider,text:'Or tap '+guest+'. Then '+guest+' gets that turn instead.'}
      );
    }
    return [...beats,
      {text:'You can have either kid miss as many turns as you like, even all four.'},
      {text:'You can give '+guest+' as many of either kid’s turns as you like. You can also leave everyone’s turns just as they are.'}
    ];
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
    const practiceStep=!!step.practice,isTest=step.id==='decision',firstGuide=step.id==='bars',challenge=challenges[step.id];
    const names=practiceStep?practice:[...orders.donors,cast[2]],donors=names.slice(0,2),guest=names[2];
    const lines=lessons[step.id];
    let moves=isTest?[...(saved?.moves||[])]:[],events=isTest?[...(saved?.events||[])]:[];
    let selected=isTest?saved?.selected||null:null,pending=isTest?saved?.pending||null:null;
    let confirmation=isTest?saved?.confirmation||null:null,asking=isTest&&!!saved?.asking;
    let joUsed=0,practiceChoosing=false;
    let yard,pointer,pose=null,greeting=null,cue=null,accept=false,stopped=false,beat=0;
    let pausedAt=null,pausedTotal=0,timer=0,frame=0,deadline=0,afterTimer=null;
    const now=()=>(pausedAt??performance.now())-pausedTotal;
    const began=now(),base=saved?.elapsed_ms||0,elapsed=()=>Math.round(base+now()-began);
    host.className='screen ride-yard';host.dataset.step=step.id;
    host.innerHTML='<img class="ride-ground" alt=""><canvas class="yard-art" aria-hidden="true"></canvas><div class="ride-names"></div><footer class="ride-footer"><h1 tabindex="-1" aria-live="polite">Getting the slides ready…</h1><div class="ride-actions"></div></footer><div class="lesson-tools"></div><div class="turn-navigation"></div>';
    const heading=host.querySelector('h1'),actions=host.querySelector('.ride-actions');
    const tools=host.querySelector('.lesson-tools'),navigation=host.querySelector('.turn-navigation');
    const sign=document.createElement('button');sign.type='button';sign.className='town-sign';sign.dataset.action='sign';
    sign.setAttribute('aria-label','Town sign');sign.innerHTML='<img src="../../experiment1/pilot1/media/playground/rides/town-sign.png" alt="">';sign.hidden=true;host.append(sign);
    const memory=isTest||firstGuide?PlaygroundMemory.mount(host,step,
      ()=>{record('open_recap');persist();},
      ()=>{if(firstGuide)guideBeat();else{record('close_recap');persist();}}):null;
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
      const pickable=accept&&(step.id!=='keep-try'||practiceChoosing)?donors.filter(n=>left(n)>0):[];
      const counts=Object.fromEntries(donors.map(n=>[n,left(n)]));
      if(practiceStep)counts.Jo-=joUsed;
      const awarded=moves.filter(m=>m.outcome==='other').length;
      const giving=pose?.outcome==='other'&&!pose.accounted;
      const guestSlots=capacities+awarded+(giving?1:0);
      counts[guest]=capacities+(giving&&pose.time<2.47?1:0);
      if(pose&&!pose.accounted&&pose.time>=(pose.outcome==='self'?3.4:2.47)){
        counts[pose.name]--;
      }
      if(giving&&pose.time<2.47)counts[pose.name]--;
      yard?.update({counts,guestSlots,selected,cue,pickable,canAct:accept&&!!selected,coachFirstTap:accept&&challenge&&step.id!=='keep-try',animation:pose,greeting});
    }
    function screen(phase,text){
      memory?.show(isTest||firstGuide,false);sign.hidden=true;sign.onclick=null;host.querySelector('.thumb-caption')?.remove();actions.replaceChildren();tools.replaceChildren();navigation.replaceChildren();
      host.dataset.phase=phase;heading.textContent=text;accept=false;state();
    }
    const next=fn=>button(actions,'Continue','continue',fn);
    function clean(){
      stopClock();pointer.hide();pose=greeting=cue=selected=null;accept=false;
    }
    const person=n=>host.querySelector('[data-person="'+n+'"]');
    const footprints=n=>host.querySelector('[data-spot="'+n+'"]');
    function resetExample(fn){
      clean();joUsed=0;moves=[];screen('reset',resetLine);next(fn);
    }
    function showSign(fn){sign.hidden=false;sign.disabled=!fn;sign.onclick=fn;}
    function hint(message){
      if(!accept||!challenge)return;
      let aim;
      if(step.id==='keep-try'){aim=sign;}
      else if(!selected){cue=challenge[0];aim=person(cue);}
      else if(challenge[1]==='other'){cue=guest;aim=person(guest);}
      else{cue='spot-'+selected;aim=footprints(selected);}
      heading.textContent=message||(selected?coachLines[step.id].hint:step.id==='keep-try'?lines[0]:'Tap '+challenge[0]+'.');
      state();pointer.point(aim,animate);
    }
    function choose(name){
      if(!accept||!left(name))return;
      if(challenge&&!practiceChoosing&&name!==challenge[0]){hint(selected?coachLines[step.id].hint:coachLines[step.id].rider);return;}
      selected=selected===name?null:name;record(selected?'select':'deselect',{name});persist();free();
    }
    function free(){
      stopClock();pointer.hide();cue=null;
      const spent=donors.every(n=>!left(n));
      let text;
      if(isTest&&!selected&&!events.length&&!moves.length)text=step.position===1?handoff:repeatReturn;
      else if(isTest||practiceChoosing){
        text=selected?ask(selected,guest):(spent?allDecided:decisionLine(isTest?cast:practice))+' '+signReminder;
      }else text=step.id==='keep-try'?lines[0]:lines[1];
      screen(selected?'selected':'ready',text);accept=true;state();
      if(isTest||step.id==='keep-try')showSign(openSign);
      if(isTest){memory.show(true);state();}
      if(step.id==='range-try'){
        heading.textContent=selected?ask(selected,guest):spent?allDecided:lines[1];
        next(()=>finish({}));
      }
      if(challenge){
        button(tools,'Watch again','watch-again',()=>demo(challenge[2],true));
        if(!practiceChoosing)later(()=>hint(),6000);
      }
    }
    function signChoices(back,go){
      const pair=document.createElement('div');pair.className='sign-choices';actions.append(pair);
      for(const [id,label,fn] of [['back','Thumbs-down. Keep choosing.',back],['finish','Thumbs-up. All done.',go]]){
        const b=button(pair,'',id,fn);b.disabled=true;b.setAttribute('aria-label',label);
        b.append(makeThumbPicture(id==='finish'));
      }
      return [...pair.children];
    }
    function thumbCaption(text){
      const caption=document.createElement('p');caption.className='thumb-caption';caption.textContent=text;
      actions.before(caption);
    }
    function openSign(){
      if(!isTest&&step.id!=='keep-try')return;
      stopClock();pointer.hide();cue=null;
      if(!asking){asking=true;record('open_town_sign');persist();}
      screen('sign-confirm',question);
      if(!isTest)thumbCaption(lessons['keep-try'][2]);
      const buttons=signChoices(()=>{
        asking=false;if(!isTest)practiceChoosing=true;
        record('keep_choosing');persist();free();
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
      later(()=>{for(const b of buttons)b.disabled=false;},600);
    }
    // Use one clock for both test outcomes, starting on the second tap. All
    // pose sheets are decoded before anyone can select a rider.
    function perform(name,outcome,words,onEnd,{test=false,start=now()}={}){
      pointer.hide();cue=null;selected=name;screen('playing',words);host.dataset.outcome=outcome;
      const ordinary=outcome==='self',teachingExtra=step.practice&&!test&&outcome==='other';
      const duration=ordinary?4250:test?3000:teachingExtra?7000:5350;
      animate(duration,ms=>{
        // Hold on the new green dot before leaving for the demonstration ride.
        const t=ordinary?ms/1000:teachingExtra?3*Math.max(0,ms-1650)/5350:3*ms/duration;
        if(teachingExtra)heading.textContent=ms<1650?'Pip got one extra turn. See the new green dot?':words;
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
      if(challenge&&!practiceChoosing&&!selected){hint(coachLines[step.id].rider);return;}
      if(!selected||!left(selected))return;
      if(challenge&&!practiceChoosing&&challenge[1]!==outcome){hint(coachLines[step.id].destination);return;}
      const name=selected,start=now();accept=false;
      if(isTest){
        pending={name,turn:capacities-left(name)+1,outcome,at_ms:elapsed()};
        record('choose',pending);persist();playPending(start);
      }else if(practiceChoosing){
        perform(name,outcome,outcomeLine(name,guest,outcome),()=>{
          moves.push({name,outcome});pose=null;selected=null;free();
        },{test:true,start});
      }else perform(name,outcome,outcomeLine(name,guest,outcome),()=>{
        selected=null;screen('complete',outcomeLine(name,guest,outcome));next(()=>finish({}));
        button(tools,'Watch again','watch-again',()=>demo(challenge[2],true));
      });
    }
    const guide=firstGuide?firstVisitGuide(names):[];
    function guideBeat(){
      if(stopped)return;
      const item=guide[beat++];
      host.querySelector('.guide-target')?.classList.remove('guide-target');
      if(!item){pointer.hide();finish({});return;}
      const {target,rider,text}=item;
      // Selection here moves the teaching camera only. The decision opens
      // its own fresh playground after this sequence ends.
      if(target!=='feet'&&target!=='guest')selected=null;
      cue=null;screen('first-visit-guide',text);
      memory.show(true);memory.sign.disabled=true;showSign(null);
      const hold=Math.max(2850,650+text.split(/\s+/).length*285);
      if(!target){pointer.hide();later(guideBeat,hold);return;}
      if(target==='replay'){
        memory.sign.classList.add('guide-target');
        later(()=>pointer.tap(memory.sign,animate,()=>{},()=>{
          pointer.hide();memory.play();
        }),Math.max(0,hold-2450));
        return;
      }
      if(target==='rider'){
        cue=rider;state();
        pointer.tap(person(rider),animate,()=>{selected=rider;state();},()=>later(guideBeat,Math.max(350,hold-2450)));
        return;
      }
      const el=target==='picture'?memory.picture:target==='town'?sign:target==='feet'?footprints(rider):person(guest);
      if(target==='feet')cue='spot-'+rider;
      else if(target==='guest')cue=guest;
      else el.classList.add('guide-target');
      state();pointer.point(el,animate,guideBeat,hold);
    }
    function rangeDemo(){
      clean();moves=[];joUsed=0;const words=lines;
      screen('lesson',words[0]);
      next(()=>{screen('lesson',words[1]);next(()=>{screen('lesson',words[5]);button(actions,'Watch','watch',()=>example(0));});});
      function example(i){
        if(i===4){screen('complete',words[4]);next(()=>finish({}));button(tools,'Watch again','watch-again',rangeDemo);return;}
        const giving=i<2,target=giving?person(guest):footprints('Jo'),line=words[giving?2:3];
        screen('demonstrating',line);cue='Jo';state();
        pointer.tap(person('Jo'),animate,()=>{selected='Jo';state();},()=>{
          cue=giving?guest:'spot-Jo';state();
          pointer.tap(target,animate,()=>{},()=>perform('Jo',giving?'other':'empty',line,()=>{
            moves.push({name:'Jo',outcome:giving?'other':'empty'});selected=pose=null;state();
            later(()=>example(i+1),620);
          },{test:true}));
        });
      }
    }
    function greet(){
      clean();const name=practice[beat];cue=name;screen('greeting',lines[beat]);
      next(()=>{stopClock();if(++beat<practice.length)greet();else finish({});});
      animate(1850,ms=>{greeting={name,time:ms/1000};state();},()=>{});
    }
    function dots(name,first,last){
      return [...person(name).querySelectorAll('.ride-marks i')].slice(first,last+1);
    }
    function pointDots(name,first,last,text,done){
      heading.textContent=text;cue=null;state();
      pointer.point(dots(name,first,last),animate,done);
    }
    function ordinary(){
      clean();joUsed=0;screen('lesson',lines[0]);
      button(actions,'Watch','watch',()=>{
        screen('counting',lines[0]);
        pointDots('Jo',0,3,lines[0],()=>pointDots('Jo',0,0,lines[1],()=>pointDots('Kit',0,3,lines[2],()=>{
          perform('Jo','self',lines[3],()=>{
            pointDots('Jo',3,3,lines[4],()=>pointDots('Jo',0,2,lines[5],()=>pointDots('Pip',0,3,lines[6],()=>{
              pointer.hide();screen('complete',lines[6]);next(()=>finish({}));
              button(tools,'Watch again','watch-again',ordinary);
            })));
          });
        })));
      });
    }
    function signDemo(returnToTry){
      const words=lessons['keep-demo'],previousRider=selected;
      clean();joUsed=0;
      function teach(){
        screen('demonstrating',signReminder);showSign(null);
        later(()=>pointer.tap(sign,animate,()=>{},()=>{
          pointer.hide();screen('sign-demo-confirm',question);
          const [down]=signChoices(null,null);
          later(()=>{
            thumbCaption(words[3]);
            later(()=>pointer.tap(down,animate,()=>{},()=>{
              pointer.hide();screen('back-at-slides','');showSign(null);
              later(()=>{if(returnToTry){selected=previousRider;free();}else finish({});},550);
            }),850);
          },1700);
        }),1800);
      }
      if(returnToTry)teach();else{screen('reset',resetLine);later(teach,1500);}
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
              pointDots('Jo',giving?2:3,giving?2:3,words[offset+4],()=>{
                if(giving){
                  pointer.hide();later(()=>pointDots('Pip',4,4,words[5],complete),450);
                }else complete();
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
      // Continue the preceding example with the three dots already visible.
      // Bring Jo from the exit back to the deck for the next turn.
      screen('returning-rider',words[0]);
      animate(650,ms=>{pose={name:'Jo',outcome:'self',time:4.25,accounted:true,backToDeck:ms/650};state();},()=>{pose=null;enter();});
    }
    function start(){
      const options={outcomes:isTest||firstGuide||step.id.startsWith('range-')||!!challenge||step.id==='instead-demo'||step.id==='empty-demo',
        greetings:step.id==='playground-kids',ordinary:step.id==='ride'||step.id==='instead-demo'};
      SlideYard.prepare(names,practiceStep?'practice':step.context,options).then(assets=>{
        if(stopped)return;yard=SlideYard.mount(host,assets,names,choose,move);
        if(firstGuide)guideBeat();
        else if(isTest){
          if(confirmation)finish(confirmation);else if(pending)playPending();else if(asking)openSign();else{persist();free();}
        }else if(step.id==='range-demo')rangeDemo();
        else if(step.id==='range-try'){practiceChoosing=true;resetExample(free);}
        else if(step.id==='keep-try')free();
        else if(challenge)resetExample(free);
        else if(step.id.endsWith('-demo'))demo(step.id);
        else if(step.id==='playground-kids')greet();
        else if(step.id==='ride')ordinary();
        else{
          const prompts=lines;
          function line(){
            screen('lesson',prompts[beat]);
            next(()=>{if(++beat<prompts.length)line();else finish({});});
          }
          line();
        }
      }).catch(e=>{if(stopped)return;console.error(e);screen('error','The slides could not load.');button(actions,'Try again','retry',start);});
    }
    start();return {
      suspend(value){
        memory?.suspend(value);
        if(value&&pausedAt===null){pausedAt=performance.now();clearTimeout(timer);}
        if(!value&&pausedAt!==null){pausedTotal+=performance.now()-pausedAt;pausedAt=null;arm();}
      },
      stop(){stopped=true;stopClock();memory?.stop();yard?.stop();}
    };
  }
  return {ids,lessons,firstVisitGuide,handoff,decisionLine,ask,outcomeLine,coachLines,resetLine,repeatReturn,signReminder,question,allDecided,summary,open};
})();
if(typeof module!=='undefined')module.exports=RecessSquare;
