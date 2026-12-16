'use strict';
window.makeWagonCapture=function(vault,onFailure,engine,onSaved){
  let stream=null,cleanup=null,active=null,stopping=null;
  const stopTracks=()=>{stream?.getTracks().forEach(t=>t.stop());cleanup?.();stream=cleanup=null};
  async function open(simulated){
    stopTracks();
    if(!window.MediaRecorder)throw Error('Recording is unavailable in this browser.');
    if(simulated){
      const canvas=document.createElement('canvas');
      canvas.width=640;canvas.height=360;
      const g=canvas.getContext('2d'),start=Date.now();
      const ac=new AudioContext(),osc=ac.createOscillator(),gain=ac.createGain(),sink=ac.createMediaStreamDestination();
      osc.frequency.value=330;gain.gain.value=.035;
      osc.connect(gain).connect(sink);osc.start();await ac.resume();
      function draw(){
        const s=(Date.now()-start)/1000;
        g.fillStyle='#c4eafa';g.fillRect(0,0,640,360);
        g.fillStyle='#ecb24b';g.beginPath();g.arc(320+152*Math.sin(s*2),109,38,0,Math.PI*2);g.fill();
        g.textAlign='center';g.fillStyle='#173f54';g.font='800 29px Nunito,sans-serif';
        g.fillText('Simulated camera',320,216);
        g.font='700 20px Nunito,sans-serif';g.fillText('Test tone  ·  '+s.toFixed(1)+' s',320,259);
      }
      draw();const tick=setInterval(draw,100);
      cleanup=()=>{clearInterval(tick);osc.stop();ac.close()};
      stream=canvas.captureStream(10);stream.addTrack(sink.stream.getAudioTracks()[0]);
    }else{throw Error('Use a generated camera only')}
    for(const t of stream.getTracks())t.onended=()=>{if(stream?.getTracks().includes(t))onFailure(Error('A device disconnected.'))};
    return stream;
  }
  function ready(){
    return !!(stream&&stream.getAudioTracks().length&&stream.getVideoTracks().length&&
      stream.getTracks().every(t=>t.readyState==='live'&&t.enabled));
  }
  function begin(kind,attempt){
    if(!ready()||active||stopping)throw Error('Unable to begin recording');
    const mimeType=['video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(t=>MediaRecorder.isTypeSupported(t));
    if(!mimeType)throw Error('Recording format unavailable');
    // Use jsPsych's built-in camera recorder. Its output goes only to the
    // separate local video store, never to the research trial data.
    engine.pluginAPI.initializeCameraRecorder(stream,{mimeType,videoBitsPerSecond:420000,audioBitsPerSecond:48000});
    const recorder=engine.pluginAPI.getCameraRecorder();
    const clip={kind,attempt,type:recorder.mimeType||mimeType,id:crypto.randomUUID(),started:Date.now(),closed:false};
    let index=0;
    recorder.ondataavailable=e=>{
      if(!e.data.size)return;
      const seq=index++;
      vault.chunk(clip.id,seq,e.data).then(()=>onSaved?.(clip,seq+1)).catch(onFailure);
    };
    recorder.onerror=()=>onFailure(Error('Recording interrupted'));
    recorder.onstop=()=>{if(active?.clip===clip)onFailure(Error('Recording stopped unexpectedly'))};
    recorder.start(1500);
    active={recorder,clip,parts:()=>index};
    return clip;
  }
  function stop(){
    if(stopping)return stopping;
    if(!active)return Promise.resolve(null);
    const {recorder,clip,parts}=active;active=null;
    stopping=(async()=>{
      if(recorder.state!=='inactive')await new Promise((ok,fail)=>{
        recorder.onstop=ok;recorder.onerror=()=>fail(Error('Video did not close'));
        recorder.stop();
      });
      await vault.flush();
      // Earlier groups may already have been confirmed and removed locally.
      clip.parts=parts();
      clip.ended=Date.now();clip.closed=clip.parts>0;
      return clip;
    })().finally(()=>{stopping=null});
    return stopping;
  }
  return {open,ready,begin,stop,stopTracks,get stream(){return stream},get recording(){return active?.clip}};
};
