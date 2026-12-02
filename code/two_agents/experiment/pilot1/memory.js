// Replay the assigned film at normal speed. Each cut joins a hazard, trigger or outcome.
const PlaygroundMemory=(()=>{
  const media=mapleAssetURL;
  function mount(host,step,onOpen,onClose){
    const {context,condition}=step;
    const key=context+'-'+condition;
    const picture=document.createElement('figure');picture.className='memory-frame';picture.hidden=true;
    picture.dataset.context=context;
    const still=document.createElement('img');still.className='story-memory';
    still.src=media('media/reminders/'+key+'.jpg');
    still.alt=OrchardStory.contexts[context].cast.join(', ')+' at '+OrchardStory.contexts[context].name+'.';
    picture.append(still);
    for(const layout of ['wide','tablet','portrait']){
      const lawn=media('../../../intervening_causes/experiment1/pilot1/media/playground/'+layout+'/lawn.jpg');
      host.style.setProperty('--lawn-'+layout,'url("'+lawn+'")');
    }
    const sign=document.createElement('button');sign.type='button';sign.className='replay-sign';sign.hidden=true;
    sign.dataset.action='story-recap';sign.setAttribute('aria-label','Watch this story again');
    sign.innerHTML='<svg viewBox="0 0 116 98" aria-hidden="true"><path d="M53 57h12v37H53z" fill="#95623b" stroke="#593e2a" stroke-width="3"/><rect x="4" y="4" width="108" height="66" rx="12" fill="#fff4cf" stroke="#664a35" stroke-width="5"/><rect x="15" y="14" width="86" height="45" rx="6" fill="#275968"/><path d="M49 21v28l24-14z" fill="white"/><path d="M35 28a14 14 0 1 0 2 19M35 20v11H24" fill="none" stroke="#f5d67c" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const dialog=document.createElement('dialog');dialog.className='recap-player';dialog.setAttribute('aria-label','Story replay');
    dialog.innerHTML='<video muted playsinline preload="auto"></video><button type="button" aria-label="Back to the slides">↩ &nbsp; Back to the slides</button>';
    host.append(picture,sign,dialog);
    const video=dialog.querySelector('video'),back=dialog.querySelector('button');let index=0,spansForFilm=[],raf=0,disposed=false,open=false,paused=false;
    function close(){
      if(!open)return;open=false;cancelAnimationFrame(raf);video.pause();dialog.close();onClose();
      if(!sign.hidden)sign.focus({preventScroll:true});
    }
    function tick(){
      if(!open||disposed)return;
      if(!video.seeking&&video.currentTime>=spansForFilm[index][1]-.025){
        if(++index===spansForFilm.length){close();return;}
        video.currentTime=spansForFilm[index][0];
      }
      raf=requestAnimationFrame(tick);
    }
    function play(){
      if(open||disposed)return;open=true;onOpen();index=0;
      const aspect=innerWidth/innerHeight,layout=aspect<.97?'portrait':aspect<1.55?'tablet':'wide';
      const src='media/visits/'+(layout==='portrait'?'portrait':'landscape')+'/'+OrchardStory.storyFile(context,condition)+'.mp4';
      spansForFilm=context==='cart'?[[.7,2.1],[5.57,8.32],[11.18,14.05],[17.03,20.60]]:
        context==='wagon'?[[.70,2.05],[5.90,9.90],condition==='A'?[10.10,12.40]:[12.92,14.88],condition==='A'?[13.32,14.42]:[17.70,20.58]]:
        context==='bridge'?[[.82,2.13],[6.17,9.37],condition==='A'?[9.55,11.20]:[10.15,12.45],condition==='A'?[12.28,13.42]:[17.60,20.55]]:
        context==='lunch'&&condition!=='A'?[[.72,2.20],[4.03,6.30],[9.30,11.09],[16.22,20.72]]:
        context==='blocks'?[[1.94,4.14],[6.08,8.94],[10.74,12.72],[15.20,20.36]]:
        [[.65,2.18],[4.27,6.83],[10.7,12.61],[15.0,20.45]];
      video.onloadedmetadata=()=>{
        if(!open||disposed)return;
        video.currentTime=spansForFilm[0][0];
        if(!paused)video.play().catch(()=>{video.controls=true;});
        tick();
      };
      video.onended=close;video.onerror=()=>{back.textContent='Replay unavailable · Back to the slides';};
      video.src=media(src);dialog.showModal();back.focus({preventScroll:true});video.load();
    }
    sign.onclick=play;back.onclick=close;dialog.oncancel=e=>{e.preventDefault();close();};
    return {sign,picture,play,show(on,canReplay=on){picture.hidden=!on;sign.hidden=!canReplay;host.classList.toggle('with-memory',on);},
      suspend(value){paused=value;if(open){if(value)video.pause();else video.play().catch(()=>{});}},
      stop(){disposed=true;cancelAnimationFrame(raf);video.pause();if(dialog.open)dialog.close();video.removeAttribute('src');video.load();}};
  }
  return {mount};
})();
