(() => {
  const $=selector=>document.querySelector(selector);
  const params=new URLSearchParams(location.search);
  const review=params.get('review')==='1';
  const engine=initJsPsych({display_element:$('#study')});
  const adult=globalThis.MapleAdult;
  const {conditions,contexts,itinerary,makePlan}=OrchardStory, version=adult?.version||'maplewood-exp1-pilot2-v2', key=version+'.active';
  const ids=Object.keys(contexts);
  function read(){try{return JSON.parse(sessionStorage.getItem(key));}catch{return null;}}
  function save(){if(!review&&(!adult||run.consented))try{sessionStorage.setItem(key,JSON.stringify(run));}catch{/* Export remains available in this tab. */}}
  function shuffled(list){return engine.randomization.shuffle(list);}
  function slideOrders(plan){
    const firstSide=shuffled([0,1])[0];
    const sides=shuffled(plan.map((_,i)=>(firstSide+i)%2));
    return Object.fromEntries(plan.map(({context},i)=>{
      const donors=contexts[context].cast.slice(0,2);
      return [context,{donors:sides[i]?donors.reverse():donors}];
    }));
  }
  const prior=review?null:read();
  const run=prior?.version===version&&prior.plan?.length===6?prior:{
    version,session_id:engine.randomization.randomID(16),
    plan:review?ids.map(context=>({context,condition:conditions[0]})):makePlan(ids,shuffled),
    index:0,rows:[],draft:null
  };
  run.orders||=review?Object.fromEntries(ids.map(id=>[id,{donors:contexts[id].cast.slice(0,2)}])):slideOrders(run.plan);
  run.story_responses||=Object.fromEntries(run.plan.map(({context,condition},i)=>[context,{
    event_id:context,condition,visit_position:i+1,status:'not_started',confirmed:false
  }]));
  adult?.init(run,shuffled);
  const visits=itinerary(run.plan);
  const steps=adult?adult.arrange(visits,run.question_order):visits;
  let cleanup=()=>{},activeMedia=null,reviewTransport=null,reviewHome=()=>{};
  let reviewerOpen=false,pauseAt=0,reviewTime=0,suspendScreen=()=>{};
  const studyTime=()=>(reviewerOpen?pauseAt:performance.now())-reviewTime;
  const toggle=$('#review-toggle'),space=$('#review-space');
  const nested=review&&window!==window.top;
  toggle.hidden=nested;
  if(review&&!nested){
    toggle.textContent='Hide reviewer';toggle.setAttribute('aria-expanded','true');
    toggle.onclick=()=>location.assign(new URL('index.html',location.href));
  }else if(!review){
    toggle.onclick=()=>{
      reviewerOpen=!reviewerOpen;
      toggle.textContent=reviewerOpen?'Hide reviewer':'Show reviewer';
      toggle.setAttribute('aria-expanded',String(reviewerOpen));
      $('#study').inert=reviewerOpen;$('#display-mode').inert=reviewerOpen;
      if(reviewerOpen){
        pauseAt=performance.now();suspendScreen(true);
        // The reviewer runs its own jsPsych instance and in-memory answers.
        // Keeping the participant mounted also preserves their exact film frame.
        const frame=document.createElement('iframe');frame.title='Maplewood study reviewer';
        frame.src=new URL('index.html?review=1'+(adult?'&step=consent':''),location.href).href;space.replaceChildren(frame);space.hidden=false;
      }else{
        reviewTime+=performance.now()-pauseAt;space.hidden=true;space.replaceChildren();suspendScreen(false);toggle.focus();
      }
    };
  }
  save();
  const full=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
  function syncDisplay(){$('#fullscreen').hidden=full();$('#review-fs').hidden=full();$('#display-mode p').hidden=true;$('#review-fs-help').hidden=true;}
  function enter(){
    if(full())return;
    const root=document.documentElement;
    function help(){const p=$(review?'#review-fs-help':'#display-mode p');p.textContent='Use your browser’s full-screen command to expand the study.';p.hidden=false;}
    try{
      if(root.requestFullscreen)root.requestFullscreen({navigationUI:'hide'}).catch(help);
      else if(root.webkitRequestFullscreen)root.webkitRequestFullscreen();
      else help();
    }catch{help();}
  }
  $('#fullscreen').onclick=enter;
  for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,syncDisplay);
  syncDisplay();
  function layout(){
    const ratio=innerWidth/innerHeight;
    if(ratio<.97)return 'portrait';
    return ratio<1.55?'tablet':'wide';
  }
  function updateFit(ensemble){
    const ratio=innerWidth/innerHeight, native={wide:16/9,tablet:4/3,portrait:3/4}[layout()];
    $('#landscape').classList.toggle('fit',ensemble?Math.abs(ratio/native-1)>.02:ratio/native>1.22||ratio/native<.76);
  }
  function stop(){
    cleanup();cleanup=()=>{};suspendScreen=()=>{};activeMedia=null;reviewTransport=null;
  }
  function present(step,display,ready){
    const img=$('#scenery'),video=$('#film'),land=$('#landscape');
    let disposed=false,selected='',epoch=0,watched=false,canPlay=false;
    let resumeAt=step.reviewAt||0,visStop=false,userPaused=!!step.reviewPaused,objectURL=null,fetchController=null;
    let ambient=null;
    if(step.ambient&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
      ambient=document.createElement('video');ambient.muted=true;ambient.loop=true;ambient.playsInline=true;
      ambient.hidden=true;ambient.onplaying=()=>{ambient.hidden=false;};ambient.onerror=()=>{ambient.hidden=true;};
      land.append(ambient);
    }
    function releaseURL(){
      fetchController?.abort();fetchController=null;
      if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null;}
    }
    function error(retry){
      if(disposed)return;
      display.querySelector('.problem')?.remove();
      const box=document.createElement('div');box.className='problem';box.setAttribute('role','status');
      box.innerHTML='<p>The scene could not play.</p><button type="button" class="pill">Try again</button>';
      box.querySelector('button').onclick=()=>{box.remove();retry();};display.append(box);
    }
    function caption(){
      if(!step.cues||disposed)return;
      const cue=step.cues.filter(c=>c.at<=video.currentTime+.002).at(-1)||step.cues[0];
      const h=display.querySelector('h1');
      if(h&&h.textContent!==cue.text)h.textContent=cue.text;
    }
    function play(){
      if(disposed||reviewerOpen||document.hidden||!canPlay||watched||userPaused)return;
      const ticket=epoch;
      video.play().catch(e=>{if(ticket===epoch&&!disposed&&e.name!=='AbortError')error(play);});
    }
    function source(force=false){
      const next=layout();updateFit(step.id==='story'||step.id.startsWith('meet-'));
      if(!force&&selected===next)return;
      if(canPlay&&Number.isFinite(video.currentTime))resumeAt=video.currentTime;
      const ticket=++epoch;selected=next;canPlay=false;video.pause();releaseURL();
      const local=step.condition==='accidental'&&(step.id==='story'||step.context==='puddle'&&
        (step.id==='travel'||step.id==='return'||step.id.startsWith('meet-')));
      const stem=(local?'':'../pilot1/')+'media/visits/'+next+'/'+(step.file||step.id);
      activeMedia=stem+(step.movie?'.mp4':'.jpg');
      land.style.setProperty('--backdrop','url("'+stem+'.jpg")');
      img.hidden=false;video.hidden=true;
      img.onerror=()=>{if(ticket===epoch)error(()=>source(true));};
      img.src=stem+'.jpg';
      if(!step.movie){
        if(ambient){ambient.hidden=true;ambient.src=stem+'.mp4';if(!reviewerOpen)ambient.play().catch(()=>{});}
        img.decode().then(()=>{if(!disposed&&ticket===epoch)ready();}).catch(()=>{if(!disposed&&ticket===epoch)error(()=>source(true));});
        return;
      }
      video.onloadeddata=async()=>{
        if(disposed||ticket!==epoch)return;
        // A basic static host may omit media ranges. A local blob gives the
        // reviewer a real seekable timeline there, including on tablet rotation.
        if((review||resumeAt>0)&&!objectURL&&location.protocol!=='file:'&&
           (!video.seekable.length||video.seekable.end(video.seekable.length-1)<video.duration-.12)){
          try{
            fetchController=new AbortController();
            const response=await fetch(stem+'.mp4',{signal:fetchController.signal});
            if(!response.ok)throw Error('Film request failed');
            const data=await response.blob();
            if(disposed||ticket!==epoch)return;
            objectURL=URL.createObjectURL(data);video.src=objectURL;video.load();return;
          }catch(e){if(ticket!==epoch||disposed||e.name==='AbortError')return;error(()=>source(true));return;}
        }
        canPlay=true;
        if(watched){video.currentTime=Math.max(0,video.duration-.04);video.hidden=false;img.hidden=true;return;}
        if(resumeAt>.001)video.currentTime=Math.min(resumeAt,Math.max(0,video.duration-.07));
        video.hidden=false;img.hidden=true;play();
      };
      video.ontimeupdate=video.onseeked=caption;
      video.onended=()=>{caption();if(!disposed&&ticket===epoch){watched=true;ready();}};
      video.onerror=()=>{if(!disposed&&ticket===epoch)error(()=>source(true));};
      video.src=stem+'.mp4';video.load();
    }
    function visibility(){
      if(ambient){if(document.hidden||reviewerOpen)ambient.pause();else ambient.play().catch(()=>{});return;}
      if(document.hidden){visStop=!video.paused;video.pause();}
      else if(visStop||canPlay){visStop=false;play();}
    }
    suspendScreen=paused=>{
      if(paused){video.pause();ambient?.pause();}
      else if(ambient)ambient.play().catch(()=>{});else play();
    };
    function resize(){source();}
    addEventListener('resize',resize);document.addEventListener('visibilitychange',visibility);
    cleanup=()=>{
      disposed=true;epoch++;if(ambient){ambient.pause();ambient.remove();}releaseURL();video.onloadeddata=video.onended=video.onerror=video.ontimeupdate=video.onseeked=null;img.onerror=null;video.pause();
      removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibility);
    };
    if(review&&step.movie)reviewTransport={
      seek(seconds,pause){
        resumeAt=Math.max(0,seconds);if(pause){userPaused=true;video.pause();}
        if(!canPlay)return;
        watched=false;video.currentTime=Math.min(resumeAt,Math.max(0,video.duration-.025));
        caption();if(!userPaused)play();
      },
      toggle(){
        if(!canPlay)return;
        if(!video.paused&&!watched){userPaused=true;video.pause();return;}
        if(watched||video.ended){watched=false;video.currentTime=0;}
        userPaused=false;play();
      },
      get ready(){return canPlay;}
    };
    source();
  }
  function download(session=run){
    const blob=new Blob([JSON.stringify(session,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download=(adult?adult.version+'-':'maplewood-')+session.session_id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  function render(display,step,finish){
    stop();
    if(step.context&&!review&&run.story_responses[step.context].status==='not_started'){
      Object.assign(run.story_responses[step.context],RecessSquare.summary(contexts[step.context].cast,run.orders[step.context].donors,[],false));
      save();
    }
    const onset=studyTime();let closed=false,available=null;
    function complete(extra={}){
      if(closed)return;closed=true;
      const row={phase:step.id,...(step.practice?{practice:true}:{}),event_id:step.context||null,condition:step.condition||null,visit_position:step.position||null,prompt:step.text||null,source_slide:step.slide||null,...(step.cues?{caption_cues:step.cues}:{}),
        media:activeMedia,rt_from_onset_ms:Math.round(studyTime()-onset),
        rt:available===null?null:Math.round(studyTime()-available),...extra};
      stop();finish(row);
    }
    function ready(){if(available===null)available=studyTime();}
    if(adult?.own(step.id)){
      ready();
      const session=adult.open(display,step,run,save,complete);
      cleanup=()=>session.stop();suspendScreen=value=>session.suspend(value);return;
    }
    if(step.text){
      display.innerHTML='<section class="screen"><footer class="caption"><h1 tabindex="-1"></h1><button class="pill next" disabled></button></footer></section>';
      const b=display.querySelector('.next'),h=display.querySelector('h1');
      h.textContent=step.text;h.focus({preventScroll:true});
      if(step.autoAdvance)b.remove();else b.textContent=step.button;
      b.onclick=()=>{if(step.id==='town')enter();complete();};
      present(step,display,()=>{ready();if(step.autoAdvance)complete();else b.disabled=false;});
    }else{
      display.innerHTML='<section class="screen square-screen"></section>';
      const panel=display.querySelector('.square-screen');
      if(step.practice||step.id==='bars'||step.id==='decision'){
        const session=RecessSquare.open(panel,step,run.orders[step.context],contexts[step.context]?.cast,
          result=>{
            if(step.id==='decision'){Object.assign(run.story_responses[step.context],result);run.draft=null;}
            complete(result);
          },step.practice?null:run.draft,state=>{
            run.draft=state;
            Object.assign(run.story_responses[step.context],state.confirmation||RecessSquare.summary(contexts[step.context].cast,run.orders[step.context].donors,state.moves,false));
            save();
          });
        activeMedia='media/playground/rides';
        cleanup=()=>session.stop();suspendScreen=session.suspend;ready();return;
      }
      present({id:'town'},display,ready);
      panel.innerHTML='<section class="square-panel"><h1>Thank you for visiting Maplewood.</h1><div class="actions"><button class="pill">'+(review?'Back to the beginning':'Save answers')+'</button></div></section>';
      panel.querySelector('button').onclick=review?reviewHome:()=>download();
    }
  }
  if(review){
    $('#display-mode').hidden=true;
    if(nested){
      $('#review-fs').style.display='none';
      $('.review-links a[href="index.html"]').remove();
      $('.review-links a[href="script.html"]').target='_blank';
    }
    if(adult&&!nested)$('.review-links a[href="index.html"]').href=new URL('index.html',location.href).href;
    try{
      const saved=Object.keys(sessionStorage).filter(k=>adult?k===key:/^maplewood-exp1-pilot2-v[0-9]+\.active$/.test(k));
      for(const oldKey of saved){
        const old=JSON.parse(sessionStorage.getItem(oldKey));
        if(!old?.session_id||(!old.rows?.length&&!old.draft))continue;
        const b=document.createElement('button');b.type='button';b.textContent=oldKey===key?'Save current participant answers':'Save earlier answers ('+old.version.split('-').at(-1)+')';
        b.onclick=()=>download(old);$('#review-tools').append(b);
      }
    }catch{/* Historical downloads remain available independently of tab storage. */}
    reviewHome=MapleReview.open({
      extendEntries:adult?list=>adult.reviewer(list,run.question_order):undefined,
      show(step,done){run.draft=null;if(adult)run.adult_draft=null;render($('#study'),step,done);},
      getTransport:()=>reviewTransport,enterFullScreen:enter
    });
    return;
  }
  class VisitScreen{
    constructor(jsPsych){this.engine=jsPsych;}
    trial(display,trial){
      const step=steps[trial.position];
      render(display,step,row=>{
        run.rows.push({...row,session_id:run.session_id,version});
        run.index=trial.position+1;run.completed=run.index===steps.length-1;
        save();this.engine.finishTrial(row);
      });
    }
  }
  VisitScreen.info={name:'maplewood-visit',version:'3.0.0',parameters:{position:{type:jsPsychModule.ParameterType.INT}},data:{}};
  engine.data.addProperties({visit_plan:run.plan,session_id:run.session_id,version});
  if(run.completed){render($('#study'),steps.at(-1),()=>{});return;}
  const timeline=steps.slice(run.index,-1).map((_,i)=>({type:VisitScreen,position:run.index+i}));
  engine.run(timeline).then(()=>render($('#study'),steps.at(-1),()=>{}));
})();
