const study = initJsPsych({display_element: document.querySelector('#study')});
const conditions = ['careless','accidental','intentional'];
const activeKey = 'causal-chain-law.exp1.pilot1.active.v1';
const version = 'orchard-hill-draft-1';
let memory = null;
function writeRun() {
  memory = JSON.stringify(run);
  try { sessionStorage.setItem(activeKey, memory); } catch { /* Export remains available. */ }
}
function readRun() {
  try { return JSON.parse(sessionStorage.getItem(activeKey) || memory || 'null'); } catch { return null; }
}
const session = readRun();
const run = session && session.version === version && conditions.includes(session.condition) && session.stage !== 'complete'
  ? session : {version, session_id:study.randomization.randomID(16), condition:study.randomization.sampleWithoutReplacement(conditions,1)[0], stage:'intro', rows:[]};
writeRun();
study.data.addProperties({study_version:version, session_id:run.session_id, condition:run.condition});
function advance(trialData, next) {
  run.rows.push({session_id:run.session_id,study_version:version,condition:run.condition,...trialData});
  run.stage=next;writeRun();
  study.finishTrial(trialData);
}
function download() {
  const url=URL.createObjectURL(new Blob([JSON.stringify(run,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='orchard-hill-'+run.session_id+'.json';
  a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
class OrchardScreen {
  constructor(jsPsych){this.jsPsych=jsPsych;}
  trial(display,trial) {
    const shown=performance.now();
    if(trial.stage==='intro'){
      const figures=['Leo','Maya','Sam'].map(name=>`<figure><img src="media/${name.toLowerCase()}.jpg" alt=""><figcaption>${name}</figcaption></figure>`).join('');
      display.innerHTML=`<section class="intro"><h1>The wagon on the hill</h1><p>You’ll watch a short, silent film with these three people. Afterward, you can describe what happened.</p><div class="cast">${figures}</div><button>Watch the film</button></section>`;
      display.querySelector('button').onclick=()=>advance({phase:'intro',rt:Math.round(performance.now()-shown)},'film');
    } else if(trial.stage==='film'){
      display.innerHTML=`<section class="screening"><h2>The wagon on the hill</h2><video playsinline muted preload="auto" aria-label="The wagon on the hill" src="media/${run.condition}.mp4"></video><div class="controls"><button class="secondary play">Play</button><progress aria-label="Film progress" max="18" value="0"></progress><button class="advance" disabled>Continue</button></div><p class="media-error" role="status"></p></section>`;
      const video=display.querySelector('video'),play=display.querySelector('.play'),next=display.querySelector('.advance');
      let viewings=0;
      const start=()=>video.play().catch(()=>{play.textContent='Play';});
      play.onclick=()=>{if(video.paused)start();else video.pause();};
      video.onplay=()=>{play.textContent='Pause';};
      video.onpause=()=>{play.textContent=video.ended?'Replay':'Play';};
      video.ontimeupdate=()=>{display.querySelector('progress').value=video.currentTime;};
      video.onended=()=>{viewings++;next.disabled=false;play.textContent='Replay';};
      video.onerror=()=>{display.querySelector('[role=status]').textContent='The film could not load. Reopen this page with the media folder present.';};
      next.onclick=()=>{video.pause();advance({phase:'film',media:run.condition+'.mp4',viewings,rt:Math.round(performance.now()-shown)},'recall');};
      start();
    } else if(trial.stage==='recall'){
      display.innerHTML='<section class="response"><h1>What happened in the film?</h1><form><label for="recall">Your description (optional)</label><textarea id="recall"></textarea><div class="controls"><button>Finish</button></div></form></section>';
      display.querySelector('form').onsubmit=e=>{e.preventDefault();advance({phase:'recall',prompt:'What happened in the film?',response:display.querySelector('textarea').value.trim()||null,rt:Math.round(performance.now()-shown)},'complete');};
    }
  }
}
OrchardScreen.info={name:'orchard-screen',version:'1.0.0',parameters:{stage:{type:jsPsychModule.ParameterType.STRING}},data:{}};
const stages=['intro','film','recall'];
study.run(stages.slice(stages.indexOf(run.stage)).map(stage=>({type:OrchardScreen,stage}))).then(()=>{
  document.querySelector('#study').innerHTML='<section class="response"><h1>Thank you.</h1><p>You’ve finished the story. You can save a copy of this session’s responses.</p><button>Download responses</button></section>';
  document.querySelector('#study button').onclick=download;
});
