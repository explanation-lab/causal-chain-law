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
    // PARTICIPANT_ENGINE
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
