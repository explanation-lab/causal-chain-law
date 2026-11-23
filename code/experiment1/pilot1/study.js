(() => {
  const $=selector=>document.querySelector(selector);
  const params=new URLSearchParams(location.search);
  const review=params.get('review')==='1';
  const engine=initJsPsych({display_element:$('#study')});
  const {conditions,contexts,itinerary,makePlan}=OrchardStory, version='maplewood-exp1-pilot1-v3', key=version+'.active';
  const ids=Object.keys(contexts);
  function read(){try{return JSON.parse(sessionStorage.getItem(key));}catch{return null;}}
  function save(){if(!review)try{sessionStorage.setItem(key,JSON.stringify(run));}catch{/* Export remains available in this tab. */}}
  function shuffled(list){return engine.randomization.shuffle(list);}
  const prior=review?null:read();
  const reviewContext=ids.includes(params.get('context'))?params.get('context'):'wagon';
  const initialCondition=conditions.includes(params.get('condition'))?params.get('condition'):'careless';
  const run=prior?.version===version&&prior.plan?.length===ids.length?prior:{
    version,session_id:engine.randomization.randomID(16),
    plan:review?[{context:reviewContext,condition:initialCondition}]:makePlan(ids,shuffled),
    orders:Object.fromEntries(ids.map(id=>[id,{donors:shuffled(contexts[id].cast.slice(0,2)),destinations:shuffled([contexts[id].cast[2],'unused'])}])),
    index:0,rows:[],draft:null
  };
  let steps=itinerary(run.plan),index=run.index,cleanup=()=>{},activeMedia=null;
  function findStep(request){return Math.max(0,steps.findIndex(s=>s.key===request||s.id===request));}
  if(review)index=findStep(params.get('step'));
  save();
  const full=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
  function syncDisplay(){$('#fullscreen').hidden=full();$('#display-mode p').hidden=true;}
  function enter(){
    if(full())return;
    const root=document.documentElement;
    function help(){const p=$('#display-mode p');p.textContent='Use your browser’s full-screen command to expand the study.';p.hidden=false;}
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
  function updateFit(){
    const ratio=innerWidth/innerHeight, native={wide:16/9,tablet:4/3,portrait:9/16}[layout()];
    $('#landscape').classList.toggle('fit',ratio/native>1.22||ratio/native<.76);
  }
  function stop(){
    cleanup();cleanup=()=>{};activeMedia=null;
  }
  function present(step,display,ready){
    const img=$('#scenery'),video=$('#film'),land=$('#landscape');
    let disposed=false,selected='',epoch=0,watched=false,canPlay=false;
    let resumeAt=0,visStop=false;
    function error(retry){
      if(disposed)return;
      display.querySelector('.problem')?.remove();
      const box=document.createElement('div');box.className='problem';box.setAttribute('role','status');
      box.innerHTML='<p>The scene could not play.</p><button type="button" class="pill">Try again</button>';
      box.querySelector('button').onclick=()=>{box.remove();retry();};display.append(box);
    }
    function play(){
      if(disposed||document.hidden||!canPlay||watched)return;
      const ticket=epoch;
      video.play().catch(e=>{if(ticket===epoch&&!disposed&&e.name!=='AbortError')error(play);});
    }
    function source(force=false){
      const next=layout();updateFit();
      if(!force&&selected===next)return;
      if(canPlay&&Number.isFinite(video.currentTime))resumeAt=video.currentTime;
      const ticket=++epoch;selected=next;canPlay=false;video.pause();
      const stem='media/visits/'+next+'/'+(step.file||step.id);
      activeMedia=stem+(step.movie?'.mp4':'.jpg');
      land.style.setProperty('--backdrop','url("'+stem+'.jpg")');
      img.hidden=false;video.hidden=true;
      img.onerror=()=>{if(ticket===epoch)error(()=>source(true));};
      img.src=stem+'.jpg';
      if(!step.movie){
        img.decode().then(()=>{if(!disposed&&ticket===epoch)ready();}).catch(()=>{if(!disposed&&ticket===epoch)error(()=>source(true));});
        return;
      }
      video.onloadeddata=()=>{
        if(disposed||ticket!==epoch)return;
        canPlay=true;
        if(watched){video.currentTime=Math.max(0,video.duration-.04);video.hidden=false;img.hidden=true;return;}
        if(resumeAt>.001)video.currentTime=Math.min(resumeAt,Math.max(0,video.duration-.07));
        video.hidden=false;img.hidden=true;play();
      };
      video.onended=()=>{if(!disposed&&ticket===epoch){watched=true;ready();}};
      video.onerror=()=>{if(!disposed&&ticket===epoch)error(()=>source(true));};
      video.src=stem+'.mp4';video.load();
    }
    function visibility(){
      if(document.hidden){visStop=!video.paused;video.pause();}
      else if(visStop||canPlay){visStop=false;play();}
    }
    function resize(){source();}
    addEventListener('resize',resize);document.addEventListener('visibilitychange',visibility);
    cleanup=()=>{
      disposed=true;epoch++;video.onloadeddata=video.onended=video.onerror=null;img.onerror=null;video.pause();
      removeEventListener('resize',resize);document.removeEventListener('visibilitychange',visibility);
    };
    source();
  }
  function download(){
    const blob=new Blob([JSON.stringify(run,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='maplewood-'+run.session_id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
  function render(display,step,finish){
    stop();
    const onset=performance.now();let closed=false,available=null;
    function complete(extra={}){
      if(closed)return;closed=true;
      const row={phase:step.id,event_id:step.context||null,condition:step.condition||null,visit_position:step.position||null,prompt:step.text||null,source_slide:step.slide||null,
        media:activeMedia,rt_from_onset_ms:Math.round(performance.now()-onset),
        rt:available===null?null:Math.round(performance.now()-available),...extra};
      stop();finish(row);
    }
    function ready(){if(available===null)available=performance.now();}
    if(step.text){
      display.innerHTML='<section class="screen"><footer class="caption"><h1 tabindex="-1"></h1><button class="pill next" disabled></button></footer></section>';
      const b=display.querySelector('.next'),h=display.querySelector('h1');
      h.textContent=step.text;h.focus({preventScroll:true});b.textContent=step.button;
      b.onclick=()=>{if(step.id==='town')enter();complete();};
      present(step,display,()=>{ready();b.disabled=false;});
    }else{
      display.innerHTML='<section class="screen square-screen"></section>';
      const panel=display.querySelector('.square-screen');
      present({id:'town'},display,ready);
      const location=contexts[step.context],orders=run.orders[step.context];
      if(step.id==='bars'){
        RecessSquare.intro(panel,()=>complete({prompt:'Each block is a turn to play. More blocks mean more recess.'}),orders.donors,location.cast[2]);
      }else if(step.id==='decision'){
        RecessSquare.choice(panel,orders,location.cast,result=>{run.draft=null;complete({prompt:'Who, if anyone, should give up recess?',...result});},run.draft,state=>{run.draft=state;save();});
      }else if(step.id==='recall'){
        const question='What happened '+(step.context==='wagon'?'on Orchard Hill':'at '+location.name)+'?';
        panel.innerHTML='<form class="square-panel"><h1>'+question+'</h1><label for="description">Your description (optional)</label><textarea id="description"></textarea><div class="actions"><button class="pill">'+(step.position===run.plan.length?'Finish visit':'Visit the next place')+'</button></div></form>';
        panel.querySelector('form').onsubmit=e=>{e.preventDefault();complete({prompt:question,response:panel.querySelector('textarea').value.trim()||null});};
      }else{
        panel.innerHTML='<section class="square-panel"><h1>Thank you for visiting Maplewood.</h1><div class="actions"><button class="pill">'+(review?'Back to the beginning':'Save answers')+'</button></div></section>';
        panel.querySelector('button').onclick=review?()=>jump(0):download;
      }
    }
  }
  function nav(){
    $('#review-tools').hidden=false;
    $('#venue').replaceChildren(...ids.map(id=>new Option(contexts[id].name,id)));
    $('#venue').value=run.plan[0].context;
    $('#condition').replaceChildren(...conditions.map(c=>new Option(c[0].toUpperCase()+c.slice(1),c)));
    $('#condition').value=run.plan[0].condition;
    $('#step').replaceChildren(...steps.map((s,i)=>new Option(s.slide?'Slide '+s.slide+' · '+s.id:s.text||({bars:'Introduce recess bars',decision:'Decide about recess',recall:'Describe the event',end:'End of visit'}[s.id]),i)));
    $('#step').value=index;$('#previous').disabled=index===0;$('#forward').disabled=index===steps.length-1;
    const link=new URL(location.href);link.searchParams.set('context',run.plan[0].context);link.searchParams.set('condition',run.plan[0].condition);link.searchParams.set('step',steps[index].id);
    history.replaceState(null,'',link);
  }
  function jump(i){
    index=Math.max(0,Math.min(steps.length-1,i));run.draft=null;nav();
    render($('#study'),steps[index],()=>jump(index+1));
  }
  if(review){
    $('#show-review').onclick=()=>{const n=$('#review-tools nav');n.hidden=!n.hidden;$('#show-review').textContent=n.hidden?'Show reviewer':'Hide reviewer';$('#show-review').setAttribute('aria-expanded',String(!n.hidden));};
    $('#venue').onchange=e=>{run.plan[0].context=e.target.value;steps=itinerary(run.plan);jump(1);};
    $('#condition').onchange=e=>{run.plan[0].condition=e.target.value;steps=itinerary(run.plan);jump(index);};
    $('#step').onchange=e=>jump(Number(e.target.value));
    $('#previous').onclick=()=>jump(index-1);$('#replay').onclick=()=>jump(index);$('#forward').onclick=()=>jump(index+1);
    jump(index);return;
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
  VisitScreen.info={name:'maplewood-visit',version:'2.0.0',parameters:{position:{type:jsPsychModule.ParameterType.INT}},data:{}};
  engine.data.addProperties({visit_plan:run.plan,session_id:run.session_id,version});
  if(run.completed){render($('#study'),steps.at(-1),()=>{});return;}
  const timeline=steps.slice(run.index,-1).map((_,i)=>({type:VisitScreen,position:run.index+i}));
  engine.run(timeline).then(()=>render($('#study'),steps.at(-1),()=>{}));
})();
