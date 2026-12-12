const EXPERIMENT_VERSION = "maplewood-ta2-adult-1.0.0";
const CONDITION_ASSIGNMENT = "counterbalanced_within_participant";
const AVAILABLE_CONDITIONS = ["list_01","list_02","list_03","list_04","list_05","list_06","list_07","list_08"];
const INTERNAL_FACTORS = ["context","story_condition","chain_length","realized_danger"];
const CONDITION_CELLS = {
  short_original: "short-original",
  short_different: "short-different",
  long_original: "long-original",
  long_different: "long-different"
};
const ASSIGNMENTS = {
  "list_01": [
    "short-original",
    "short-different",
    "long-original",
    "long-different",
    "short-original",
    "long-different"
  ],
  "list_02": [
    "short-different",
    "short-original",
    "long-different",
    "long-original",
    "short-different",
    "long-original"
  ],
  "list_03": [
    "long-original",
    "long-different",
    "short-original",
    "short-different",
    "long-original",
    "short-different"
  ],
  "list_04": [
    "long-different",
    "long-original",
    "short-different",
    "short-original",
    "long-different",
    "short-original"
  ],
  "list_05": [
    "short-different",
    "long-original",
    "short-original",
    "short-different",
    "long-different",
    "long-original"
  ],
  "list_06": [
    "short-original",
    "long-different",
    "short-different",
    "short-original",
    "long-original",
    "long-different"
  ],
  "list_07": [
    "long-different",
    "short-original",
    "long-original",
    "long-different",
    "short-different",
    "short-original"
  ],
  "list_08": [
    "long-original",
    "short-different",
    "long-different",
    "long-original",
    "short-original",
    "short-different"
  ]
};
// The Console assigns one complete list. Only the order of its six visits is randomized here.
(async () => {
  const screen=document.querySelector('#study');
  const status=(message,retry)=>{
    screen.replaceChildren();
    const panel=document.createElement('div');
    panel.className='collection-status';
    const p=document.createElement('p');p.textContent=message;panel.append(p);
    if(retry){
      const b=document.createElement('button');b.className='pill';b.textContent='Try again';
      b.onclick=()=>{b.disabled=true;retry();};panel.append(b);
    }
    screen.append(panel);
  };
  status('Getting Maplewood ready…');
  try {
    const {createExplanationLabClient}=await import('./explanation-lab-client.js');
    const params=new URLSearchParams(location.search);
    if(params.get('mode')!=='sandbox' && (params.has('condition')||params.has('order'))){
      throw Error('Please open the original study link from Prolific.');
    }
    const lab=await createExplanationLabClient({experimentVersion:EXPERIMENT_VERSION});
    const {launch}=lab;
    if(launch.preflightToken){status('Sandbox check complete.');return;}
    const list=ASSIGNMENTS[launch.condition];
    if(!Array.isArray(list)||lab.study.experimentVersion!==EXPERIMENT_VERSION ||
       (launch.mode==='production' && launch.assignmentSource==='deterministic')){
      throw Error('The study setup has changed. Please return to the study link.');
    }
    const version=EXPERIMENT_VERSION;
    const key=[version,launch.studyKey,launch.mode,launch.condition,launch.participant.sessionId].join('.')+'.active';
    const {contexts,itinerary}=OrchardStory;
    const ids=Object.keys(contexts);
    const planForList=()=>shuffled(list.map((condition,i)=>({context:ids[i],condition})));
    screen.replaceChildren();
      const review=false;
  const $=selector=>document.querySelector(selector);
  const engine=initJsPsych({display_element:$('#study')});
  const adult=globalThis.MapleAdult;
  function read(){try{return JSON.parse(sessionStorage.getItem(key));}catch{return null;}}
  function save(){if(!review&&(!adult||run.consented))try{sessionStorage.setItem(key,JSON.stringify(run));}catch{/* Continue with in-memory answers. */}}
  function shuffled(list){return engine.randomization.shuffle(list);}
  function slideOrders(plan){
    return Object.fromEntries(plan.map(({context})=>[context,{donors:[contexts[context].cast[0]]}]));
  }
  const prior=review?null:read();
  const run=prior?.version===version&&prior.plan?.length===6?prior:{
    version,session_id:engine.randomization.randomID(16),
    plan:planForList(),started:Date.now(),
    index:0,rows:[],draft:null
  };
  run.orders||=slideOrders(run.plan);
  run.story_responses||=Object.fromEntries(run.plan.map(({context,condition},i)=>[context,{
    event_id:context,context,condition,...OrchardStory.factors(condition),visit_position:i+1,status:'not_started',confirmed:false
  }]));
  adult?.init(run,shuffled);
  const visits=itinerary(run.plan);
  const steps=adult?adult.arrange(visits,run.question_order):visits;
  let cleanup=()=>{},activeMedia=null,reviewTransport=null,reviewHome=()=>{};
  let reviewerOpen=false,pauseAt=0,reviewTime=0,suspendScreen=()=>{};
  const studyTime=()=>(reviewerOpen?pauseAt:performance.now())-reviewTime;
  const full=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
  function syncDisplay(){$('#fullscreen').hidden=full();$('#display-mode p').hidden=true;}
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
    const format=OrchardStory.filmLayout(innerWidth/innerHeight);
    return format==='landscape'?'tablet':format;
  }
  function updateFit(ensemble){
    const ratio=innerWidth/innerHeight,native={wide:16/9,tablet:4/3,portrait:3/4}[layout()];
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
      const next=step.context?OrchardStory.filmLayout(innerWidth/innerHeight):layout();updateFit(!!step.context);
      if(!force&&selected===next)return;
      if(canPlay&&Number.isFinite(video.currentTime))resumeAt=video.currentTime;
      const ticket=++epoch;selected=next;canPlay=false;video.pause();releaseURL();
      const stem='media/visits/'+next+'/'+(step.file||step.id);
      activeMedia=stem+(step.movie?'.mp4':'.jpg');
      land.style.setProperty('--backdrop','url("'+mapleAssetURL(stem+'.jpg')+'")');
      img.hidden=false;video.hidden=true;
      img.onerror=()=>{if(ticket===epoch)error(()=>source(true));};
      img.src=mapleAssetURL(stem+'.jpg');
      if(!step.movie){
        if(ambient){ambient.hidden=true;ambient.src=mapleAssetURL(stem+'.mp4');if(!reviewerOpen)ambient.play().catch(()=>{});}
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
            const response=await fetch(mapleAssetURL(stem+'.mp4'),{signal:fetchController.signal});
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
      video.src=mapleAssetURL(stem+'.mp4');video.load();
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
  function render(display,step,finish){
    stop();
    if(step.context&&!review&&run.story_responses[step.context].status==='not_started'){
      Object.assign(run.story_responses[step.context],RecessSquare.summary(contexts[step.context].cast,run.orders[step.context].donors,[],false));
      save();
    }
    const onset=studyTime();let closed=false,available=null;
    function complete(extra={}){
      if(closed)return;closed=true;
      const row={phase:step.id,...(step.practice?{practice:true}:{}),event_id:step.context||null,context:step.context||null,condition:step.condition||null,...(step.condition?OrchardStory.factors(step.condition):{}),visit_position:step.position||null,prompt:step.text||null,source_slide:step.slide||null,...(step.cues?{caption_cues:step.cues}:{}),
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
    }
  }

    function encodeTrial(row,position){
      const {condition,demographics,...fields}=row;
      const decision=row.phase==='decision';
      const trial_role=row.practice?'practice':row.question_id||decision?'response':
        ({feedback:'debrief',consent:'consent',demographics:'demographic'}[row.phase]||'instruction');
      const actors={};
      if(decision)for(const a of Object.values(row.by_child)){
        for(const [k,v] of Object.entries(a))actors[a.role+'_'+k]=v;
      }
      const actual=run.plan.find(p=>p.context===row.event_id);
      if(condition && actual?.condition!==condition)throw Error('Assignment changed');
      return {...fields,...demographics,...actors,trial_role,trial_index:position,
        condition:launch.condition,story_condition:actual?.condition||null,
        context:row.event_id,measure:row.question_id||(decision?'slide_allocation':row.phase),
        item_id:actual?actual.context+'_'+actual.condition:row.phase,
        question_order:run.question_order.join('|'),task:MapleAdult.study,
        session_id:run.session_id,experiment_version:version};
    }
    class VisitScreen {
      constructor(jsPsych){this.engine=jsPsych;}
      trial(display,trial){
        render(display,steps[trial.position],raw=>{
          const row=encodeTrial(raw,trial.position);
          run.index=trial.position+1;
          this.engine.finishTrial(row);
        });
      }
    }
    VisitScreen.info={name:'maplewood-visit',version:'3.1.0',parameters:{position:{type:jsPsychModule.ParameterType.INT}},data:{}};
    const priorRows=run.rows.slice();
    const offset=run.index;
    const timeline=steps.slice(offset,-1).map((_,i)=>({type:VisitScreen,position:offset+i,
      on_finish:row=>{
        row.trial_index=offset+i;
        run.rows.push({...row});
        run.completed=run.index===steps.length-1;
        save();
      }}));
    if(timeline.length)await engine.run(timeline);
    const trials=priorRows.concat(engine.data.get().values());
    const decisions=trials.filter(row=>row.phase==='decision');
    if(decisions.length!==6 || trials.length!==steps.length-1 || !decisions.every((d,i)=>
       d.confirmed && d.story_condition===list[ids.indexOf(d.context)] && d.context===run.plan[i].context &&
       run.question_order.every((q,j)=>trials.some(t=>t.context===d.context && t.question_id===q && t.question_position===j+1 && Number.isFinite(t.raw))))){
      throw Error('Some answers are incomplete. Please reload this page.');
    }
    document.querySelector('#display-mode').hidden=true;
    const submit=async()=>{
      status('Saving your answers…');
      try{
        const receipt=await lab.submitAndRedirect(trials,{durationMs:Date.now()-run.started,
          showRetryScreen:false,metadata:{experimentVersion:version,questionOrder:run.question_order,task:MapleAdult.study}});
        try{sessionStorage.removeItem(key);}catch{}
        if(launch.mode==='sandbox'){
          status('Thank you for visiting Maplewood. Your sandbox responses have been saved.');
          screen.dataset.receipt=receipt.id;
        }
      }catch(e){console.error(e);status('Your answers could not be saved. Please check your connection and try again.',submit);}
    };
    await submit();
  }catch(e){
    console.error(e);
    status('Maplewood could not open. Please use your original study link. '+(e?.message||''),()=>location.reload());
  }
})();
