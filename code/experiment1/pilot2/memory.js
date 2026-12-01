// Replay the assigned film at normal speed. Each cut joins a hazard, trigger or outcome.
const PlaygroundMemory=(()=>{
  const spans={
    wagon:[[4.12,5.8],[12.0,16.27],[17.55,19.25]],
    blocks:[[2.48,3.62],[6.8,10.99]],
    shelf:[[2.28,3.66],[7.08,11.46]],
    picnic:[[6.9,8.68],[14.46,20.33]],
    puddle:[[3.86,5.23],[12.12,14.57],[15.68,20.11]],
    steps:[[3.40,4.94],[12.57,14.38],[15.44,20.62]]
  };
  const accidentSpans={
    wagon:[[4.12,5.60],[12.65,16.60],[17.55,19.25]],
    blocks:[[2.48,3.62],[7.00,10.99]],
    puddle:[[3.86,5.23],[12.58,15.18],[16.17,19.98]],
    steps:[[3.40,4.94],[12.30,14.55],[15.28,20.34]]
  };
  const media=path=>window.MapleBundle?window.MapleBundle.url(path):path;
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
      const lawn=media('../pilot1/media/playground/'+layout+'/lawn.jpg');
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
      const src=(condition==='accidental'?'':'../pilot1/')+'media/visits/'+layout+'/'+OrchardStory.storyFile(context,condition)+'.mp4';
      const cuts=condition==='accidental'&&accidentSpans[context]||spans[context];
      spansForFilm=cuts.map(pair=>pair.map(t=>OrchardStory.filmTime(context,condition,t)));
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
