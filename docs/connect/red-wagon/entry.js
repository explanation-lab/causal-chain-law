'use strict';
// Family rehearsal. Never parse, persist, forward, or redeem provider parameters.
(async()=>{
 const gate=document.getElementById('gate');
 const expected='https://explanation-lab.github.io/causal-chain-law/connect/red-wagon';
 const allowed=()=>window===top&&location.href===expected+'/';
 if(!allowed()){
   if(window===top&&location.origin===new URL(expected).origin)history.replaceState(null,'','/causal-chain-law/connect/red-wagon/closed');
   gate.textContent='This study is closed to participants. No recording has started. Please return to Connect.';
   return;
 }
 Object.defineProperty(window,'wagonPreviewAllowed',{value:allowed});
 gate.textContent='Opening The Red Wagon…';
 try{
   for(const file of ['jspsych','task','vault','capture','family']){
     if(!allowed())throw Error('Closed');
     await new Promise((ok,fail)=>{
       const s=document.createElement('script');
       s.src='/causal-chain-law/connect/red-wagon/'+file+'.js';s.onload=ok;s.onerror=fail;document.head.appendChild(s);
     });
   }
 }catch{gate.textContent='The practice game could not load. Check your connection and reload this page.'}
})();
