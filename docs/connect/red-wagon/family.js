'use strict';
(()=>{
 const $=s=>document.querySelector(s),sheet=$('#sheet'),family=$('#family'),leave=$('#leave');
 const brand=`<div class="wordmark"><span class="badge"><svg aria-hidden="true" viewBox="0 0 40 36"><path d="M24 20L34 4h4" fill="none" stroke="#163e52" stroke-linecap="round" stroke-width="3.6"/><path d="M2 11h28l-3 14H5Z" fill="#e2423b" stroke="#163e52" stroke-linejoin="round" stroke-width="2.5"/><g fill="#fff" stroke="#173e52" stroke-width="4"><circle cx="9" cy="27" r="4.5"/><circle cx="24" cy="27" r="4.5"/></g></svg>Maplewood Adventures</span><span class="local">Family preview</span></div>`;
 const pbtn=(id,label,cls='primary')=>`<button type="button" id="${id}" class="${cls}">${label}</button>`;
 const link=(id,label)=>pbtn(id,label,'link');
 // No transport is registered by the standalone server. The test runner supplies
 // this function in a disposable profile with camera and microphone access denied.
 const isolated=false;
 let media=null;
 const note=isolated?'<p class="muted">Synthetic recording test on this Mac. No payment.</p>':`<p class="muted">Preview for adults. Please use a pretend child. The stories have sound. Nothing you enter is submitted.</p>`;
 const blank=()=>({version:'red-wagon-connect-local-v1',valid_participant_data:false,preview:true,synthetic_assignment:true,local_only:true,source:'connect_rehearsal',attempts:0,clips:[],run:null});
 let state,vault,camera,url=null,stopGame=null,playing=false,havingIssue=false,busy=false,timer=null,cutoff=null,working=false;
 const short=()=>state.profile.mode==='sample';
 const sessionLabel=()=>short()?'one short clip during the game':'the full game';
 function free(){
   clearInterval(timer);
   if(url){URL.revokeObjectURL(url);url=null}
 }
 function show(content,layout='narrow',bottom=''){
   free();family.hidden=false;leave.hidden=true;
   sheet.innerHTML=`<div class="${layout}">${brand}<section class="card">${content}</section>${bottom?'<div class="foot">'+bottom+'</div>':''}</div>`;
   sheet.focus({preventScroll:true});window.scrollTo(0,0);
 }
 const card=(title,copy,foot='',layout='narrow',className='')=>show(`<div class="inside ${className}"><h1>${title}</h1>${copy}</div>`,layout,foot);
 function click(id,fn){
   const b=document.getElementById(id);
   b.onclick=async e=>{
     if(b.disabled||b.dataset.busy)return;
     b.dataset.busy='true';
     try{await fn(e)}catch(err){await trouble(err)}
     finally{delete b.dataset.busy}
   };
 }
// Included inside the preview only. The offline worker enforces its own lifetime.
 const testLifetime=24*60*60*1000;
 let expiryTimer,expiring=false;
 function setDeadline(){
   if(isolated||state.review||state.phase==='expired')return;
   const starts=state.clips.map(c=>c.started).filter(Number.isFinite);
   if(starts.length){
     const earliest=Math.min(...starts,Date.now())+testLifetime;
     state.localExpiry=Math.min(state.localExpiry||earliest,earliest);
   }else if(state.clips.length)state.localExpiry=Date.now();
 }
 function expiredPage(){
   card('This practice recording has expired','<p>The test recordings were removed from this browser. Clear the preview to remove saved choices and try again.</p>'+
    pbtn('clear','Clear this rehearsal'));

   click('clear',erase);
 }
 function armExpiry(){
   clearTimeout(expiryTimer);
   if(!state?.localExpiry||state.review||isolated||expiring||state.phase==='expired')return;
   const delay=state.localExpiry-Date.now();
   if(delay<=0)return expireLocal().catch(trouble);
   expiryTimer=setTimeout(armExpiry,Math.min(delay,testLifetime));
 }
 async function expireLocal(){
   if(isolated||expiring||state.review)return;
   expiring=true;busy=true;clearTimeout(expiryTimer);
   stopAll();
   try{await camera?.stop()}catch{}
   camera?.stopTracks();free();sound.pause();
   $('#psy')?.replaceChildren();
   state.clips=[];state.phase='expired';state.mediaReceipt='expired';delete state.localExpiry;
   await vault.save(state,true);
   expiredPage();
 }
 async function save(){
   if(expiring)return;
   setDeadline();
   if(!isolated&&state.localExpiry&&state.localExpiry<=Date.now())return expireLocal();
   await vault.save(state);
   armExpiry();
 }
 async function restoreLocal(){
   if(isolated)return false;
   if(state.phase==='expired'){expiredPage();return true}
   const prior=state.localExpiry;
   setDeadline();
   if(state.localExpiry&&state.localExpiry<=Date.now()){await expireLocal();return true}
   if(state.localExpiry!==prior)await vault.save(state);
   armExpiry();
   document.addEventListener('visibilitychange',armExpiry);
   window.addEventListener('focus',armExpiry);
   window.addEventListener('pageshow',armExpiry);
   return false;
 }

 function exitFull(){
   if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
 }
 function stopAll(){
   clearTimeout(cutoff);clearInterval(timer);playing=false;leave.hidden=true;
   try{stopGame?.()}catch{}stopGame=null;
   $('#maple-task')?.remove();document.documentElement.classList.remove('two-slides');
   exitFull();
 }
 async function trouble(err){
   if(havingIssue)return;
   havingIssue=true;stopAll();
   try{await camera?.stop()}catch{}
   camera?.stopTracks();
   if(document.querySelector('#psy'))$('#psy').replaceChildren();
   card('Let’s pause here',`<p>Recording or saving was interrupted. Your camera is off. Try again in this browser to check for a saved place.</p><p class="note">If the problem continues, check your camera permissions and free space. Use a regular Chrome window.</p><div class="buttons">${pbtn('again','Try again')}${vault?link('erase','Delete local rehearsal'):''}</div>`);
   click('again',()=>location.reload());
   if(vault)click('erase',()=>erase());
   console.error('Local rehearsal paused',err?.name||'error');
 }
 async function erase(){
   clearTimeout(expiryTimer);stopAll();working=true;
   if(media)media.cancel();
   try{await camera?.stop()}catch{}
   camera?.stopTracks();free();
   if(media){
     state={...blank(),phase:'withdrawing'};
     await vault.save(state,true);
     try{await media.withdraw()}
     catch{
       card('Finishing deletion','<p>The local recordings have been cleared. Try again to confirm removal from test storage.</p>'+pbtn('retryErase','Try again'));
       click('retryErase',erase);return;
     }
   }
   await vault.clear();
   location.reload();
 }
 function confirmDelete(back){
   card('Delete this rehearsal?',`<p>This removes every saved recording, game choice and note from this rehearsal in this browser. You won’t be able to resume it.</p><div class="buttons">${pbtn('erase','Delete everything','record')}${link('cancel','Go back')}</div>`);
   click('erase',erase);click('cancel',back);
 }
 function welcome(){
   if(state.phase==='feedback')return feedback();
   if(state.run?.completed)return feedback();
   const prior=!!state.profile;
   const pendingConsent=prior&&!state.run&&!state.clips.some(c=>c.accepted);
   const profile=prior?`<div class="note copy"><strong>Saved rehearsal · age ${state.profile.age}</strong><span>${pendingConsent?'The last permission recording wasn’t accepted. Please make a new one to begin.':(state.run?.test_trials_completed||0)+' of 6 decisions confirmed. You’ll record permission again before continuing.'}</span></div>`:
    `<fieldset><legend>Choose a pretend child’s age</legend>${[4,5,6,7].map(a=>`<span class="age"><input type="radio" name="age" value="${a}" id="age${a}" ${a===5?'checked':''}><label for="age${a}">${a}</label></span>`).join('')}</fieldset>`;
   show(`<div class="split card" style="border:0;border-radius:0;box-shadow:none"><div class="art"><img src="wagon.jpg" alt="A red wagon with a black handle"></div>
     <div class="inside"><div class="copy"><p class="eyebrow">A game for ages 4–7</p><h1>The Red Wagon</h1></div>
     <div class="facts"><span>About 15 minutes</span><span>Unpaid preview</span></div>
     <p>A red wagon rolls down a hill. What happens next? Watch short cartoons together, then let your child choose who gets turns on the slides.</p>
     <div class="note copy"><strong>Simulated recording</strong><span>This preview uses a moving picture and a test tone. Your camera and microphone stay off.</span></div>
     ${profile}

     ${pbtn('info',pendingConsent?'Return to consent':prior?'Continue where you left off':'Read about the study','primary broad')}
     </div></div>`,'',note+(prior?link('clear','Delete preview')+(pendingConsent?'':link('endhere','End the game early')) : ''));
   click('info',async()=>{
     if(!state.profile){
       const age=Number($('input[name="age"]:checked').value),rnd=crypto.getRandomValues(new Uint32Array(2));

       const list='list_0'+((age%2?4:1)+rnd[0]%3);
       if(![4,5,6,7].includes(age)||![1,2,3].map(n=>'list_0'+(n+(age%2?3:0))).includes(list))throw Error('Invalid synthetic assignment');
       state.profile={age,list,mode:'full',route:'self'};

       state.created=Date.now();
     }
     permission();
   });
   if(prior){click('clear',()=>confirmDelete(welcome));if(!pendingConsent)click('endhere',endEarly)}
 }
 // Adapted from children_shared/chs/consent.json. The practice payment and
 // media lifetime here describe the local host only.
 const consentVersion='cornell-wagon-connect-rehearsal-2';
 function permission(){
   card('Consent to participate in research',`
     <div class="copy"><p><strong>The Red Wagon</strong> · Cornell University Explanation Lab</p>
       <p>Researchers led by Shaun Nichols invite your child to take part. We are studying how children think about fairness and responsibility when someone gets hurt. We are interested in how what happened affects decisions about taking turns and helping someone who got hurt.</p></div>
     <div class="copy"><h2>What will my child do?</h2>
       <p>The activity takes about 10–15 minutes. Your child will try a playground game, watch short narrated cartoons about children in a town, and make choices about turns on a slide after each cartoon. A character may slip, fall or get a small bump. Everyone feels better by playtime. Your child can leave the turns alone, give a turn to the child who got hurt, or have someone miss a turn.</p></div>
     <div class="note copy"><h2>Video permission and recording</h2>
       <p><strong>You and your child should both be visible</strong> while you give permission on camera. You do not need to say your child’s name. Your child does not need to speak.</p>
       <p>We’ll use the webcam and microphone to record your permission and ${sessionLabel()}. ${short()?'The camera stays on during play. We’ll save up to 15 seconds at one randomly chosen slide decision.':'The game recording starts when you press Start and ends when the game ends or you press Stop.'} We use these recordings to check permission and confirm that your child is playing.</p></div>
     <div class="copy"><h2>Taking part is voluntary</h2>
       <p>You may decide not to allow your child to participate, may stop your child's participation at any time, and your child may skip any question or activity without penalty. Please stay nearby to help with the computer and let your child make the choices. Stop if your child says no, seems upset or no longer wants to play.</p></div>
     <div class="consent-info">
       <details><summary>Possible risks and benefits</summary>
         <p>There is no guaranteed direct benefit to your child. This research may help us understand how children reason about causes and responsibility. Your child may get bored, frustrated or tired. A cartoon about someone getting hurt may be upsetting.</p>
         <p>A recording can identify you or anyone else in view or within earshot. Please keep others and personal details out of the recording. There is a small risk that someone could access stored information without permission.</p></details>
       <details><summary>Privacy, withdrawal and payment</summary>
         <p>${isolated?'Only a generated test picture and tone are used. This test transfers encrypted recordings to a private test store on this computer.':'This rehearsal saves recordings, age, game choices and optional feedback in this browser. The recordings are encrypted and stored separately from the answers. Someone using this browser profile can replay them. No recordings or answers are uploaded.'}</p>
         <p>Finishing this preview clears your practice choices and deletes the simulated recordings. If you leave early, the test recordings expire 24 hours after the first recording. If the browser is closed, it removes them the next time this rehearsal opens. Choose Delete preview to remove the answers and any remaining recordings. If you return after a break in this browser, we’ll ask for permission again and resume from the last saved step.</p>
         <p>The proposed family payment is $8. This preview does not enroll you or issue a payment.</p></details>
       <details><summary>Questions and research participant rights</summary>
         <p>If you have questions about the study, contact the Cornell Explanation Lab at cornell.explanation.lab@gmail.com. If you have concerns or complaints about the research or your child's rights as a participant, contact the Cornell Institutional Review Board for Human Participants at irbhp@cornell.edu or 607-255-6182. You may also report concerns anonymously through EthicsPoint at www.hotline.cornell.edu or by calling 1-866-293-3077.</p></details>
     </div>
     <p class="note warm"><strong>Family preview only.</strong> This shows the consent form a family would see. Your camera and microphone stay off. No child or spoken permission is needed.</p>
     <label class="check"><input type="checkbox" id="agree"><span>I have read and understand this form and agree to try the recording steps.</span></label>
     <div class="buttons">${pbtn('setup','Set up camera')}${link('decline','I don’t want to take part')}</div>`,'','mid','compact');
   $('#setup').disabled=true;
   $('#agree').onchange=()=>$('#setup').disabled=!$('#agree').checked;
   click('setup',()=>setup());click('decline',decline);
 }
 async function decline(){
   if(state.clips.length||state.run)return confirmDelete(welcome);
   await vault.clear();state=blank();
   card('You’ve stopped',`<p>No recording or answers were saved.</p>${pbtn('home','Back to rehearsal') }`);
   click('home',welcome);
 }
 function setup(message=''){
   card('Let’s check the camera',`<div class="copy"><p>For the permission recording, sit next to your child so the camera shows both of your faces at the same time. Keep both faces in view while you speak.</p><p><strong>No names are needed.</strong> Only the parent or legal guardian needs to speak.</p></div>
     <p class="note warm"><strong>For this preview</strong>, the simulated camera shows a moving picture and plays a soft tone. Your devices stay off.</p>
     ${message?'<div class="note warning">'+message+'</div>':''}
     <div class="note copy"><strong>Please turn up the sound</strong><span>You’ll hear the stories during the game. You can also test sound before you start.</span></div>
     <div class="buttons">${pbtn('demo','Use simulated camera')}</div>
     <p class="muted" id="device">The camera is off. Nothing is recording.</p>`,link('back','Back to permission'));
   const begin=async sim=>{
     if(sim!==true)throw Error('Test camera required');
     if(busy)return;
     busy=true;$('#demo').disabled=$('#back').disabled=true;
     $('#device').textContent=sim?'Preparing the test picture…':'Allow camera and microphone access in the browser prompt.';
     try{
       await camera.open(sim);
       state.simulated=sim;
       state.attempts++;
       state.phase='permission';
       await save();
       promptConsent();
     }catch(e){
       camera.stopTracks();
       if(e.name==='NotAllowedError'||e.name==='NotFoundError'||e.name==='NotReadableError'||e.name==='OverconstrainedError'){
         setup('We couldn’t open both devices. Check the permissions beside your browser’s address bar, close other camera apps or try the simulated camera.');
       }else throw e;
     }finally{busy=false}
   };
   click('demo',()=>begin(true));click('back',permission);

 }
 const liveVideo=`<div class="monitor"><video id="live" muted autoplay playsinline class="camera"></video><span id="badge" class="notice">Preview only</span></div>`;
 function promptConsent(message=''){
   card('Practice recording permission',`${message?'<p class="note warning" role="alert">'+message+'</p>':''}
    <div class="two"><div>${liveVideo}
      <p><strong>Keep both faces in view.</strong> Sit beside your child throughout the recording. Only you need to speak. Please leave out names.</p>
      <p class="muted">${state.simulated?'This practice recording uses a test picture and tone.':'For this preview, use a stand-in for the child.'}</p>
    </div>
    <div><strong id="record-help">Press Record permission to test the recording. You can stay silent.</strong>
    <blockquote>“I have read and understand the consent form. I am the parent or legal guardian of the child here with me. My child wants to play. I give permission for my child to take part in The Red Wagon and for us to be recorded as described.”</blockquote>
    <div class="buttons">${pbtn('record','Record permission','record')}${link('devices','Back to camera setup')}</div></div></div>`,link('cancel','Stop and exit'),'','compact');
   $('#live').srcObject=camera.stream;
   click('devices',()=>{camera.stopTracks();setup()});
   click('cancel',stopAndReturn);
   click('record',async()=>{
     if(!camera.recording){
       const clip=camera.begin('permission',state.attempts);state.clips.push(clip);
       clip.simulated=state.simulated;
       $('#record').textContent='Stop recording';$('#devices').hidden=true;
       $('#record-help').textContent='When you’re ready, press Stop recording. You can stay silent for this preview.';
       const badge=$('#badge');badge.classList.add('blink');
       const tick=()=>badge.textContent='Recording · '+Math.floor((Date.now()-clip.started)/1000)+'s';
       tick();timer=setInterval(tick,250);await save();return;
     }
     clearInterval(timer);$('#record').disabled=true;$('#cancel').disabled=true;
     $('#record').textContent='Saving recording…';$('#badge').textContent='Saving…';$('#badge').classList.remove('blink');
     const clip=await camera.stop();await save();
     if(!clip?.closed){
       if(clip)await dropClip(clip);
       promptConsent('No recording was saved. Please record your permission again.');return;
     }
     await checkConsent(clip);
   });
 }
 async function dropClip(clip){
   await vault.discard(clip.id);
   state.clips=state.clips.filter(c=>c.id!==clip.id);await save();
 }
 async function checkConsent(clip){
   // Assemble the saved clip before showing the choices. Decoding or playing
   // the preview is never the signal that the parent has accepted a recording.
   let saved;
   try{saved=await vault.playback(clip)}
   catch{await dropClip(clip);promptConsent('We couldn’t open the saved recording. Please try again.');return}
   card('Recording saved',`<div class="two"><div>
     <video id="play" class="camera" controls playsinline preload="auto" controlslist="nodownload"></video>
     ${pbtn('listen','Play recording','playback')}
     <p class="muted" id="play-help">Playback is optional. You can continue right away.</p></div>
     <div><div id="clip-status" class="copy" role="status"><h2>Ready to continue?</h2>
       <p>${clip.simulated?'This test uses a moving picture and tone. Choose Use this recording to continue.':'Choose Use this recording to continue. You can play it first to check that both faces are visible and your permission is easy to hear.'}</p></div>
     ${pbtn('accept','Use this recording','primary broad')}${pbtn('redo','Record again','')}
     <p class="muted">Recording has stopped. The simulated picture is ready for the game.</p></div></div>`,link('cancel','Stop and exit'),'','compact');
   url=saved;
   const player=$('#play'),accept=$('#accept'),listen=$('#listen'),hint=$('#play-help'),status=$('#clip-status');
   let leaving=false,failed=false;
   function invalid(){
     if(leaving||!player.isConnected)return;
     failed=true;player.pause();accept.hidden=listen.hidden=hint.hidden=true;
     status.className='note warning';
     status.textContent='This recording could not be played. Choose Record again to make a new one.';
     $('#redo').className='primary broad';
   }
   player.onerror=invalid;
   player.onplaying=()=>{listen.textContent='Pause recording';listen.classList.add('playing')};
   player.onpause=()=>{listen.textContent=player.ended?'Play again':'Play recording';listen.classList.remove('playing')};
   player.onended=()=>{listen.textContent='Play again'};
   player.src=saved;
   click('listen',async()=>{
     if(!player.paused){player.pause();return}
     try{await player.play()}
     catch(e){
       if(leaving||failed)return;
       if(e.name==='NotSupportedError'||player.error)return invalid();
       hint.textContent='You can also press Play on the video itself, or continue without playback.';
     }
   });
   const close=()=>{leaving=true;player.pause();player.removeAttribute('src');player.load()};
   click('redo',async()=>{if(leaving)return;close();await dropClip(clip);promptConsent()});
   click('accept',async()=>{
     if(leaving||failed||!clip.closed||!clip.parts)return;
     close();clip.accepted=true;clip.accepted_at=Date.now();clip.form_version=consentVersion;
     state.phase='ready';await save();
     if(media)await transfer(ready);else ready();
   });
   click('cancel',async()=>{if(leaving)return;close();await dropClip(clip);await stopAndReturn()});
 }
 let engine=null;
 const sound=new Audio();sound.preload='none';sound.src='https://explanation-lab.github.io/maplewood-intervening-causes/v-0d771c5f013e5e2b/maplewood-voice/v1/MW-001.mp3';
 function ready(){
   card('Instructions for parents',`<div class="note copy"><div class="buttons center"><strong>Please turn up the sound</strong>${pbtn('sound','Test sound (optional)','')}</div>
     <p>Make sure you can hear the story. The test picture and tone will run during play.</p></div>
     <p>Stay nearby and let your child decide what happens to the slide turns. You can help with the mouse. Please don’t suggest answers.</p>
     <div class="note warm copy"><strong>If you lose your connection</strong><p>Try “Try again” first. To continue later, reopen this page on the same device in the same browser profile. Avoid private windows. We’ll pick up from the last saved step.</p></div>
     <p class="muted">Press Start to open the game in full screen. ${short()?'The recording indicator will appear during the short clip.':'Recording will begin immediately.'} To pause or leave, use Stop in the top corner.</p>
     ${pbtn('start',state.run?'Start and continue':'Start','primary broad')}`,link('cancel','Stop and exit'),'narrow','middle');
   click('sound',async()=>{
     if(!sound.paused){sound.pause();sound.currentTime=0;$('#sound').textContent='Test sound (optional)';return}
     await sound.play();$('#sound').textContent='Stop test';
     sound.onended=()=>{if($('#sound'))$('#sound').textContent='Test sound (optional)'};
   });
   click('start',start);click('cancel',stopAndReturn);
 }
 function updateStop(){
   leave.hidden=false;leave.classList.toggle('on',!!camera.recording);
   leave.textContent='Stop';
   leave.title=camera.recording?'Recording · Stop the study':'Stop the study';
   leave.setAttribute('aria-label',leave.title);
 }
 function beginGameRecording(){
   const clip=camera.begin(short()?'decision':'game',state.attempts);
   clip.simulated=state.simulated;
   if(short())clip.position=state.profile.sample_position;
   state.clips.push(clip);updateStop();
 }
 async function stopSample(){
   clearTimeout(cutoff);
   if(!camera.recording||!short())return;
   await camera.stop();
   if(playing){updateStop();await save()}
 }
 function start(){
   sound.pause();
   if(!camera.ready()||!state.clips.some(c=>c.attempt===state.attempts&&c.accepted&&c.closed))throw Error('Permission required');
   const el=document.documentElement;
   if(el.requestFullscreen)el.requestFullscreen({navigationUI:'hide'}).catch(()=>{});
   else if(el.webkitRequestFullscreen)try{el.webkitRequestFullscreen()}catch{}
   state.phase='game';playing=true;
   if(!short())beginGameRecording();
   family.hidden=true;sheet.replaceChildren();updateStop();leave.onclick=()=>stopAndReturn().catch(trouble);
   save().catch(trouble);
   stopGame=window.playMaplewood({
     engine,profile:state.profile,prior:state.run,flush:vault.flush,
     step(id,n){
       if(!playing||!short())return;
       if(id==='decision'&&n===state.profile.sample_position&&!state.clips.some(c=>c.kind==='decision'&&c.closed)){
         beginGameRecording();save().catch(trouble);
         cutoff=setTimeout(()=>stopSample().catch(trouble),15000);
       }else if(camera.recording)stopSample().catch(trouble);
     },
     save(run){
       if(!playing)return;
       state.run=run;
       const result=save();result.catch(trouble);return result;
     },
     error:trouble,
     finish:run=>finished(run).catch(trouble)
   });
 }
 async function closeCapture(){
   const last=await camera.stop();camera.stopTracks();
   if(last?.kind==='permission'&&!last.accepted)await dropClip(last);
   await vault.flush();
 }
 async function finished(run){
   if(!playing)return;
   playing=false;clearTimeout(cutoff);leave.hidden=true;exitFull();
   state.run=run;state.phase='feedback';state.finished_at=Date.now();
   await closeCapture();await save();await submitRecording();
 }
 async function stopAndReturn(){
   if(working)return;
   working=true;const wasPlaying=playing;
   stopAll();sound.pause();
   try{
     await closeCapture();
     state.phase='paused';await save();
     if(wasPlaying){location.reload();return}
     working=false;welcome();
   }catch(e){working=false;throw e}
 }
 async function endEarly(){
   state.phase='feedback';state.stopped_early=true;await save();await submitRecording();
 }
 async function transfer(next){
   card('Saving the recording','<p>Please keep this page open while we finish saving.</p>');
   try{await media.sync(state)}
   catch{
     card('Your place is saved','<p>The recording has not finished saving. You can try again without repeating any stories.</p>'+pbtn('retryMedia','Try again'),link('cancelTransfer','Withdraw and delete'));
     click('retryMedia',()=>transfer(next));
     click('cancelTransfer',()=>confirmDelete(()=>transfer(next)));
     return;
   }
   return next();
 }
 async function submitRecording(){
   if(!media||state.mediaReceipt)return feedback();
   await transfer(async()=>{
     state.mediaReceipt=state.clips.some(c=>c.interrupted)?'interrupted':'saved';
     state.clips=[];
     await vault.save(state,true);
     feedback();
   });
 }
 function feedback(){
   card('Thank you for playing!',`<p>The camera and microphone are off. ${isolated?'Your choices are saved.':'Your practice recordings will be deleted when you finish this preview.'}</p>
     <div class="copy"><label for="feedback"><strong>Was anything confusing or difficult?</strong> (optional)</label>
     <textarea id="feedback" rows="4" maxlength="1200" placeholder="Please leave out names. This preview discards your feedback."></textarea></div>
     <div class="buttons">${pbtn('next','Continue')}${link('withdraw','Withdraw and delete')}</div>`);
   $('#feedback').value=state.feedback||'';
   click('next',async()=>{state.feedback="";state.phase='debrief';await save();debrief()});
   click('withdraw',()=>confirmDelete(feedback));
 }
 function debrief(){
   card('What were we studying?',`<p>Imagine Leo leaves a wagon at the top of a hill. Maya sets it rolling and Sam gets hurt. Does it matter if Maya ran into the wagon while escaping a dog, was looking at her phone, or pushed the wagon on purpose?</p>
    <p>We’re interested in whether children take turns away from Leo or Maya, and whether they give those turns to Sam or let them go unused. That helps us learn how children think about responsibility and making things better for someone who was hurt.</p>
    <div class="note copy"><strong>That’s the end of the family visit.</strong><span>In this rehearsal, the return to Connect is simulated. Finishing deletes your practice answers and simulated recordings. Nothing is submitted or paid.</span></div>
    <p class="muted">Questions about the study? Contact the Cornell Explanation Lab at cornell.explanation.lab@gmail.com.</p>
    ${pbtn('return','Finish preview')}`,link('withdraw','Withdraw and delete'));
   click('return',async()=>{
     if(working)return;working=true;clearTimeout(expiryTimer);
     free();camera?.stopTracks();await vault.clear();state=blank();
     card('Thank you for playing!', '<p>That’s the end of the preview. A family would now return to Connect.</p><p>The practice recordings and answers have been cleared from this browser.</p>'+pbtn('again','Try again'));
     click('again',()=>location.reload());
   });
   click('withdraw',()=>confirmDelete(debrief));
 }
 async function boot(){
   vault=await openWagonVault();state=await vault.load()||blank();
   if(state.version!==blank().version||state.preview!==true||state.valid_participant_data!==false||state.synthetic_assignment!==true||state.local_only!==true||state.source!=='connect_rehearsal'||state.clips.some(c=>c.simulated!==true)||(state.profile&&(state.profile.route!=='self'||state.profile.mode!=='full'||!state.simulated)))throw Error('Unexpected rehearsal data');
   if(await restoreLocal())return;
   engine=initJsPsych({display_element:$('#psy'),show_progress_bar:false});
   camera=makeWagonCapture(vault,trouble,engine,media?.saved);
   // A tab closed before the parent accepted a clip. Never reuse that take.
   for(const clip of state.clips.slice())if(clip.kind==='permission'&&!clip.accepted)await dropClip(clip);
   if(state.phase==='debrief')return debrief();

   return welcome();
 }
 if(!window.wagonPreviewAllowed())return;
 if(!navigator.locks){card('Open in Chrome','<p>Please open this rehearsal in a regular, current Chrome window on this computer.</p>');return}
 navigator.locks.request('maplewood-ic1-family-preview',{ifAvailable:true},async lock=>{
   if(!lock){
     card('Already open','<p>Close the other Red Wagon rehearsal tab to use this one. We keep one tab open at a time so your progress is saved.</p>'+pbtn('retry','Try again'));
     click('retry',()=>location.reload());return;
   }
   try{await boot()}catch(e){await trouble(e)}
   await new Promise(resolve=>window.addEventListener('pagehide',resolve,{once:true}));
 }).catch(trouble);
 window.addEventListener('pagehide',()=>{playing=false;camera?.stop().catch(()=>{});camera?.stopTracks();free()});
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
})();
