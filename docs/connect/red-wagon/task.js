'use strict';
window.playMaplewood=function(api){
  const jsPsych=api.engine;
  let started=false,done=false,container,stylesheet;
  const protectVisit=error=>{if(!done){done=true;host.halt?.();api.error(error);}};
  const advance=async initial=>{await api.flush();if(!done)host.next(initial);};
    const meta={"slug":"intervening-causes-1","name":"The Red Wagon — A Maplewood Adventure","hook":"A little red wagon starts rolling down a hill. What happens next?","purpose":"Help us learn whether children think differently about a mishap when someone acts by accident, carelessly, or on purpose.","debrief":"One child left something in a risky place. A second child set it in motion. For example, the same wagon rolled into Sam whether Maya ran into it while fleeing a dog, bumped it while looking at her phone, or pushed it on purpose. We compare how children distribute turns between the two children and Sam.","base":"https://explanation-lab.github.io/maplewood-intervening-causes/v-0d771c5f013e5e2b/","layout":"two-slides"};
async function receiveMapleFile(res,progress){
  if(res?.status!==200)throw Error('Unavailable media');
  if(!res.body?.getReader)return res.blob();
  const reader=res.body.getReader(),parts=[];
  while(true){
    const {done,value}=await reader.read();
    if(done)break;
    parts.push(value);progress();
  }
  return new Blob(parts,{type:res.headers.get('Content-Type')||''});
}
  async function mount(){
    window.MapleHost=host;
    stylesheet=document.createElement('style');stylesheet.textContent="@font-face{font-family:Nunito;src:url(\"https://explanation-lab.github.io/maplewood-intervening-causes/v-0d771c5f013e5e2b/shared/nunito.woff2\") format(\"woff2\");font-weight:200 1000;font-display:swap}\n:root{color-scheme:light;--navy:#123f55;--edge:#b4c5ca;--pad:clamp(14px,3vw,52px)}\n*{box-sizing:border-box}html,body{width:100%;height:100%;margin:0;background:white;color:#193f50;font:650 18px/1.42 Nunito,ui-rounded,system-ui,sans-serif}body{height:100dvh;overflow:hidden}\nbutton,select,textarea{font:inherit;color:var(--navy)}button{appearance:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}button:focus-visible,a:focus-visible,select:focus-visible,textarea:focus-visible{outline:4px solid #2375a2;outline-offset:4px}button:disabled{cursor:default}[hidden]{display:none!important}\n#study,.jspsych-content-wrapper,.jspsych-content,.screen{position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;max-width:none;outline:0}\n#landscape{position:fixed;inset:0;overflow:hidden;background:#daece5 center/cover no-repeat}#landscape :is(img,video){position:absolute;inset:0;width:100%;height:100%;object-fit:cover}\n#landscape.fit{background-image:var(--backdrop)}#landscape.fit::before{content:\"\";position:absolute;inset:-30px;background:inherit;filter:blur(24px)}#landscape.fit :is(img,video){object-fit:contain}\nh1,p{margin:0}h1:focus{outline:0}\n.caption{position:absolute;inset:auto 0 0;display:flex;align-items:center;justify-content:space-between;gap:clamp(10px,2vw,36px);padding:clamp(10px,1.8vh,22px) max(var(--pad),env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(var(--pad),env(safe-area-inset-left));min-height:76px}\n.caption h1{border-radius:17px;padding:9px 17px;box-shadow:0 2px 8px #102c401a;background:#fff;font-size:clamp(19px,2.05vw,31px);line-height:1.24;font-weight:760;letter-spacing:-.026em;text-wrap:pretty;max-width:1090px}\n.pill{flex:none;border:3px solid #164b66;border-radius:999px;background:#fff;box-shadow:0 3px 0 #123f55;padding:8px clamp(17px,2vw,29px);min-height:48px;color:var(--navy);font-size:clamp(17px,1.7vw,25px);font-weight:850;line-height:1.22}\n.pill:active:enabled{translate:0 2px;box-shadow:0 1px 0 #123f55}.caption .next:disabled{visibility:hidden}.actions button:disabled{opacity:.42}\n@media(hover:hover){.pill:hover:enabled{border-color:#628fa3;background:#f0f7fa}}\n#display-mode{position:fixed;z-index:4;top:max(12px,env(safe-area-inset-top))}#display-mode{right:max(14px,env(safe-area-inset-right));text-align:right}\n#display-mode button{background:white;border:1px solid #b4c5ca;border-radius:10px;padding:7px 14px;font-size:16px;font-weight:760;box-shadow:0 2px 8px #102c401a}\n#display-mode p,.problem{background:#fff;border-radius:12px;padding:12px;margin-top:5px;box-shadow:0 3px 14px #193c5126}#display-mode p{font-size:15px;max-width:300px}\n.toolbar,.actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:center}\n.problem{position:absolute;top:42%;left:50%;transform:translate(-50%,-50%);text-align:center}.problem p{margin-bottom:8px}\n.square-screen{display:flex;align-items:flex-end;justify-content:center;padding:0 max(12px,3vw) max(12px,env(safe-area-inset-bottom))}\n.square-panel{width:min(1080px,100%);max-height:calc(100dvh - 66px);overflow:auto;background:white;border-radius:24px;box-shadow:0 4px 24px #123f5524;padding:clamp(16px,2.6vh,34px) clamp(13px,2.5vw,38px);text-align:center}\n.square-panel h1{font-size:clamp(21px,2.5vw,36px);line-height:1.2;letter-spacing:-.025em;margin:0 auto 20px;max-width:900px}.quiet{font-size:17px;border-color:#8aa1aa;box-shadow:0 2px 0 #8aa1aa}.instruction{font-weight:620;font-size:clamp(15px,1.35vw,20px);margin:12px 0}.actions{margin-top:16px}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}\n@media(max-width:680px){.caption{flex-wrap:wrap;justify-content:center;gap:9px}.caption h1{flex-basis:100%;text-align:center;font-size:19px}.square-panel{border-radius:18px}.square-panel h1{margin-bottom:10px}.actions{gap:8px}.quiet{font-size:16px}.square-panel .pill{font-size:17px;padding:7px 12px}}\n@media(max-height:490px) and (orientation:landscape){.caption{flex-wrap:nowrap;min-height:52px;padding:6px 15px}.caption h1{text-align:left;font-size:17px}.pill{min-height:38px;font-size:16px;padding:5px 14px}.square-panel{max-height:calc(100dvh - 49px);padding:10px}.square-panel h1,.actions{margin:6px auto}.square-panel h1{font-size:20px}}\n\n.ride-yard{isolation:isolate;overflow:clip;overflow-anchor:none;user-select:none;background:#bedda7}\n.ride-ground,.yard-art,.ride-names{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}\n.ride-ground{object-fit:cover;z-index:-2;filter:blur(2px) saturate(.76) brightness(1.04)}.yard-art{z-index:-1}.ride-names{z-index:0}\n.yard-person{position:absolute;transform:translateX(-50%);pointer-events:auto;background:transparent;border:0;padding:0;outline:none!important;touch-action:manipulation}\ndiv.yard-person,.yard-person:disabled{pointer-events:none}\n.yard-badge{position:absolute;bottom:calc(100% + 3px);left:50%;transform:translateX(-50%);display:grid;justify-items:center;gap:4px;padding:4px 7px 6px;background:#fffcf5;border:2.5px solid #343635;border-radius:13px;color:#000;font-size:clamp(17px,1.55vw,24px);line-height:1.1;white-space:nowrap}\n.emphasis .yard-badge,.yard-person:focus-visible .yard-badge,.yard-person.demo-touch .yard-badge{outline:2px solid white;box-shadow:0 0 0 5px #7623d4}\n.ride-marks{display:grid;grid-template-columns:repeat(4,auto);gap:5px;pointer-events:none}\n.ride-marks i{width:clamp(17px,1.9vw,24px);height:clamp(17px,1.9vw,24px);border-radius:50%;background:#008455}\n.ride-marks i.spent{background:transparent;border:2px solid #525853}\n.ride-marks i.changed-dot{animation:dot-change .48s ease-in-out}\n@keyframes dot-change{50%{transform:scale(1.16)}}\n@media(prefers-reduced-motion:reduce){.ride-marks i.changed-dot{animation:none}}\n.yard-person.performing .yard-badge{opacity:0}\n.ride-footer{position:absolute;left:50%;bottom:max(13px,env(safe-area-inset-bottom));transform:translateX(-50%);width:max-content;max-width:95%;display:flex;flex-direction:column;align-items:center;gap:clamp(6px,1vh,14px);z-index:1}\n.ride-footer h1{padding:8px 16px;border-radius:14px;background:#fff;color:#152f3b;text-align:center;font-weight:790;font-size:clamp(18px,1.8vw,27px);line-height:1.22;box-shadow:0 2px 9px #20383426;text-wrap:balance}\n.ride-actions{display:flex;align-items:center;justify-content:center;gap:12px}\n.ride-actions:empty{display:none}\n.wait-hit{position:absolute;transform:translate(-50%,-50%);padding:0;background:transparent;border:0;border-radius:40%;pointer-events:auto;touch-action:manipulation;outline:none!important}\n.wait-hit:disabled{pointer-events:none}\n@media(orientation:portrait){.ride-footer{bottom:max(3.5vh,env(safe-area-inset-bottom));width:94%;gap:12px}.yard-badge strong{font-size:20px}}\n.lesson-hand{position:absolute;z-index:4;pointer-events:none;width:clamp(80px,8vw,110px);height:auto;transform-origin:22% 7%;filter:drop-shadow(1px 3px 3px #14334975)}\n.lesson-tools,.turn-navigation{position:absolute;z-index:2;bottom:max(14px,env(safe-area-inset-bottom))}\n.lesson-tools{left:16px}.turn-navigation{right:16px}\n.lesson-tools .pill,.turn-navigation .pill{font-size:17px;min-height:44px}\n.ride-yard:has(.lesson-tools button) .ride-footer,.ride-yard:has(.turn-navigation button) .ride-footer{max-width:calc(100% - 300px)}\n.town-sign{position:absolute;left:2.8%;bottom:18%;width:clamp(112px,12vw,167px);padding:0;background:transparent;border:0;z-index:1;touch-action:manipulation}\n.town-sign img{width:100%;display:block;filter:drop-shadow(1px 3px 2px #22423770)}\n.town-sign::before{content:\"\";position:absolute;bottom:4%;left:9%;width:81%;height:8%;border-radius:50%;background:#36503050;filter:blur(3px)}\n.town-sign:is(:hover:enabled,:focus-visible,.demo-target,.demo-touch) img{filter:drop-shadow(2px 0 0 white) drop-shadow(-2px 0 0 white) drop-shadow(0 2px 3px #7623d4)}\n.sign-choices{display:flex;gap:clamp(18px,4vw,48px);justify-content:center}\n.ride-yard .sign-choices button{--thumb-size:clamp(88px,min(14vw,12.5vh),118px);width:var(--thumb-size);height:var(--thumb-size);display:flex;align-items:center;justify-content:center;padding:4px;border-radius:19px;background:#fffcf5;border:3px solid #343635;box-shadow:0 3px 0 #343635}\n.sign-choices canvas{width:100%;height:100%;min-width:0;min-height:0;display:block;pointer-events:none}\n.sign-choices button:is(.demo-touch,:hover:enabled,:focus-visible){outline:3px solid white;box-shadow:0 0 0 6px #7623d4}\n.thumb-caption{margin:0;padding:6px 12px;border-radius:11px;background:#fffcf5;color:#152f3b;font-weight:750;font-size:clamp(17px,1.7vw,24px);line-height:1.2;text-align:center}\n.ride-footer h1:empty{display:none}\n.ride-yard[data-phase=sign-confirm] .ride-footer,.ride-yard[data-phase=sign-demo-confirm] .ride-footer{bottom:4.5%}\n@media(orientation:portrait){.town-sign{bottom:23%;width:clamp(108px,16vw,145px)}}\n@media(orientation:portrait){.ride-yard .ride-footer,.ride-yard:has(.lesson-tools button) .ride-footer,.ride-yard:has(.turn-navigation button) .ride-footer{max-width:92%;bottom:max(7.5vh,env(safe-area-inset-bottom))}}\n.replay-sign{position:absolute;right:2.8%;bottom:17%;width:clamp(90px,10vw,144px);border:0;background:transparent;padding:0;z-index:1}\n.replay-sign svg{display:block;width:100%;filter:drop-shadow(0 3px 2px #29473455)}\n.memory-frame.guide-target{outline:4px solid #702dc6;outline-offset:2px}\n.replay-sign.guide-target svg,.town-sign.guide-target img{filter:drop-shadow(2px 0 0 white) drop-shadow(-2px 0 0 white) drop-shadow(0 0 4px #702dc6)}\n.recap-player{border:0;border-radius:14px;background:#102b33;color:white;max-width:94vw;padding:8px;text-align:center}\n.recap-player::backdrop{background:#173b40aa}.recap-player video{display:block;max-width:89vw;max-height:76vh;margin:auto}\n.recap-player button{border:0;border-radius:20px;background:white;color:#193f50;padding:8px 18px;margin:7px auto 0}\n.ride-yard[data-outcome=other] .yard-person.performing .yard-badge{opacity:1}\n@media(orientation:portrait){.replay-sign{bottom:23%;width:clamp(90px,15vw,138px)}}\n\n/* The slide equipment and its hit targets share one stage. The photograph,\n   narration and signs stay anchored to the viewport as the camera moves. */\n.screen.ride-yard.with-memory {\n  --picture-width: min(48vw, 54dvh, 660px);\n  --picture-height: calc(var(--picture-width) / 2.15);\n  --picture-margin: max(clamp(9px, 1.5dvh, 18px), env(safe-area-inset-bottom));\n  --caption-room: clamp(42px, 6dvh, 62px);\n  --play-space: calc(100dvh - var(--picture-height) - 2 * var(--picture-margin) - var(--caption-room));\n  --stage-width: min(100vw, 2 * var(--play-space));\n  --lawn: var(--lawn-tablet);\n  width: var(--stage-width);\n  height: calc(.75 * var(--stage-width));\n  inset: auto;\n  top: calc((var(--play-space) - .52 * var(--stage-width)) / 2 - .027 * var(--stage-width));\n  left: calc((100vw - var(--stage-width)) / 2);\n  overflow: visible;\n  background: transparent;\n}\n.with-memory::before, .with-memory::after {\n  content: \"\";\n  position: fixed;\n  inset: 0;\n  z-index: -3;\n  background: #bedda7 var(--lawn) center / cover no-repeat;\n  pointer-events: none;\n}\n.with-memory::after {\n  z-index: -2;\n  transform: translateY(calc(-.46 * var(--picture-height)));\n  mask-image: linear-gradient(black 82%, transparent);\n  filter: blur(2px) saturate(.76) brightness(1.04);\n}\n.with-memory .ride-ground { display: none; }\n.with-memory :is(.town-sign, .replay-sign) {\n  position: fixed;\n  bottom: calc(var(--picture-margin) + var(--picture-height) / 2);\n  transform: translateY(50%);\n}\n.screen.ride-yard.with-memory .ride-footer {\n  position: fixed;\n  bottom: calc(var(--picture-margin) + var(--picture-height) + 6px);\n  width: max-content;\n  max-width: min(94vw, 980px);\n  gap: 6px;\n}\n.with-memory .ride-footer h1 {\n  padding: 5px 14px;\n  font-size: clamp(16px, 1.55vw, 21px);\n}\n.memory-frame {\n  position: fixed;\n  left: 50%;\n  bottom: var(--picture-margin);\n  transform: translateX(-50%);\n  width: var(--picture-width);\n  height: var(--picture-height);\n  margin: 0;\n  overflow: hidden;\n  pointer-events: none;\n  border: 3px solid #fffaf0;\n  border-radius: 13px;\n  box-shadow: 0 2px 9px #243a3b70;\n  background: #fffaf0;\n}\n.story-memory {\n  display: block;\n  width: 100%;\n  height: 100%;\n  object-fit: cover;\n  object-position: center top;\n}\n/* The library plate includes extra wall and floor around the three readers. */\n.memory-frame[data-context=shelf] .story-memory {\n  position: absolute;\n  width: 116.6%;\n  height: auto;\n  top: -3.9%;\n  left: -8.4%;\n}\n@media(min-aspect-ratio: 31/20) {\n  .screen.ride-yard.with-memory { --lawn: var(--lawn-wide); }\n}\n@media(orientation: portrait) {\n  .screen.ride-yard.with-memory {\n    --picture-width: min(57vw, 54dvh);\n    --stage-width: min(108vw, 2 * var(--play-space));\n    --lawn: var(--lawn-portrait);\n  }\n}\n#review-panel .compare { border-top:1px solid #cbd9dd;padding-top:8px; }\n#review-panel .compare a {font-weight:650}\n#review-panel .compare a:hover {color:#6323ab}\n#review-panel .review-links {flex-wrap:wrap}\n#review-panel header {gap:6px}\n#review-panel header strong {font-size:14px}\n.square-panel.finish {width:fit-content;max-width:90%;padding:23px 36px;}\n.finish h1 {margin:0}\n.finish details {font-size:16px;margin-top:1em}\n.finish summary {cursor:pointer;font-weight:650;color:#254459}\n.finish p {font-variant-numeric:tabular-nums;margin:12px 0}\n.finish .actions {display:flex; gap:14px; justify-content:center; flex-wrap:wrap}\n.finish button {font-size:17px}\n\n/* Dock the open reviewer above the playground so the right-hand rider is\n   still selectable. The normal participant canvas keeps Pilot 2's layout. */\n@media (min-width:720px) {\n  body:has(#review-tools:not([hidden])):has(#review-panel:not([hidden])):has(.ride-yard) {\n    --dock:108px;\n  }\n  body:has(.ride-yard) #review-panel:has(#review-tools:not([hidden])) {\n    top:0;left:0;right:0;width:100%;max-width:none;border-radius:0;\n    padding:6px 10px 6px 158px; height:var(--dock);\n  }\n  body:has(.ride-yard) #review-panel:has(#review-tools:not([hidden])) header {\n    position:absolute;left:12px;bottom:5px;padding:0;width:132px;\n  }\n  body:has(.ride-yard) #review-panel:has(#review-tools:not([hidden])) header :is(strong,#review-fs){display:none}\n  body:has(.ride-yard) #show-review {width:100%}\n  body:has(.ride-yard) #review-tools {\n    padding:0;grid-template-columns:1.12fr 1fr 1.32fr;border-top:none;\n    gap:6px 12px;align-items:center;grid-template-rows:44px 44px;\n  }\n  body:has(.ride-yard) #review-tools label {grid-template-columns:auto minmax(0,1fr)}\n  body:has(.ride-yard) #review-tools select {max-width:none}\n  body:has(.ride-yard) #review-tools .review-links {justify-content:center}\n  body:has(.ride-yard) #review-tools .compare {padding:0;border:0}\n  body:has(.ride-yard) #review-tools .review-actions {gap:5px}\n  body:has(.ride-yard) #review-tools button {flex:1;padding-inline:4px}\n  .ride-yard:not(.with-memory) {top:var(--dock,0px);height:calc(100% - var(--dock,0px))}\n  .screen.ride-yard.with-memory {\n    --play-space:calc(100dvh - var(--picture-height) - 2 * var(--picture-margin) - var(--caption-room) - var(--dock,0px));\n    top:calc(var(--dock,0px) + (var(--play-space) - .52 * var(--stage-width)) / 2 - .027 * var(--stage-width));\n  }\n}\n@media(min-width:720px) and (max-width:960px) {\n  body:has(.ride-yard) #review-tools {font-size:13px;gap:4px;grid-template-columns:1.18fr 1fr 1.18fr}\n  body:has(.ride-yard) #review-tools .review-links {gap:5px;line-height:1.1;text-align:center}\n  body:has(.ride-yard) #review-tools label {gap:3px}\n}\nbody:has(.ride-yard) #review-panel:has(#review-tools[hidden]) header strong{display:none}\n.ride-yard[data-phase=\"sign-demo-confirm\"] .lesson-hand {\n  /* Approach thumbs-down from the side, clear of both lines of narration. */\n  top:calc(95.5% - clamp(44px,min(7vw,6.25vh),59px))!important;\n  transform:translate(-22%,-7%) rotate(74deg) scale(var(--press,1))!important;\n}\n.ride-yard:has(.demo-touch[data-action=\"back\"]) .lesson-hand {--press:.80}\n.ride-yard[data-step=\"keep-try\"][data-phase=\"sign-confirm\"] .lesson-hand {\n  top:calc(95.5% - clamp(44px,min(7vw,6.25vh),59px))!important;\n  transform:translate(-22%,-7%) scaleX(-1) rotate(74deg) scale(var(--press,1))!important;\n}\n.ride-yard:has(.demo-touch[data-action=\"finish\"]) .lesson-hand {--press:.80}\n.story-invite .caption {justify-content:center;gap:clamp(18px,2vw,34px);padding-bottom:max(5.5vh,32px)}\n.story-invite h1 {text-align:center;text-wrap:balance;max-width:62vw;line-height:1.25}\n.story-invite .lesson-hand {transform:translate(-22%,-7%) rotate(178deg)!important}\n.play-hint-anchor {position:absolute;left:50%;top:-13px;pointer-events:none}\n.story-play {\n  position:relative;\n  display:grid;place-items:center;flex:none;width:clamp(86px,10vmin,116px);aspect-ratio:1;\n  padding:0;color:white;background:#7623d4;border:5px solid white;border-radius:50%;\n  box-shadow:0 4px 0 #411681,0 7px 15px #2121374d;touch-action:manipulation;\n}\n.story-play:disabled {visibility:hidden}\n.story-play svg {width:62%;pointer-events:none}\n.story-play:is(:hover,:focus-visible) {outline:4px solid #7623d4;outline-offset:3px;background:#5c13b5}\n.story-play:active {transform:translateY(3px);box-shadow:0 1px 0 #411681}\n@media (orientation:portrait) {\n  .ride-yard.with-memory:has(.replay-sign.guide-target) .lesson-hand {\n    transform:translate(-22%,-7%) rotate(165deg)!important;\n  }\n}\n/* Leave room for the violet focus ring in short, wide windows. */\n@media (min-aspect-ratio: 31/20) and (max-height: 800px) {\n  body:has(#review-tools:not([hidden])):has(#review-panel:not([hidden])) .ride-yard.with-memory {\n    --dock:128px;\n  }\n}\n/* In a choice screen the second row makes room for the first/later visit selector. */\n@media(min-width:720px) {\n  body:has(.ride-yard) #return-setting:not([hidden]) {grid-row:2;grid-column:1}\n  body:has(.ride-yard) #review-tools:has(#return-setting:not([hidden])) .compare {display:none}\n  body:has(.ride-yard) #review-tools:has(#return-setting:not([hidden])) {grid-template-columns:minmax(0,1.1fr) minmax(202px,1.15fr) minmax(0,1.15fr)}\n  body:has(.ride-yard) #review-tools label {min-width:0}\n}\n.one-slide .screen.ride-yard.with-memory {\n  top:var(--dock,0px);left:0;width:100%;\n  height:calc(100dvh - var(--dock,0px) - var(--picture-height) - var(--picture-margin) - max(var(--caption-room),var(--footer-height,0px)) - 12px);\n}\n.narration-start{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:10000;white-space:nowrap;background:#fff;color:#0e1726;box-shadow:0 5px 0 #192236,0 14px 35px #13243440;border:3px solid #192236;padding:.65em 1.15em;font-size:clamp(20px,3vw,34px);font-weight:800;border-radius:2em;cursor:pointer}\n.narration-start:hover,.narration-start:focus-visible{outline:5px solid #753ad5;outline-offset:3px}\n\nbody:has(#review-space:not([hidden])) .narration-start{display:none}\n.maple-loading{position:absolute;z-index:6;top:45%;left:50%;transform:translate(-50%,-50%);padding:.65em 1em;border-radius:1em;box-shadow:0 4px 15px #17283744;background:white;color:#142d41;pointer-events:none;animation:maple-wait .15s .42s both}\n.maple-loading::before{content:\"\";display:inline-block;vertical-align:middle;width:.82em;height:.82em;margin-right:.6em;border:3px solid #ccd8e6;border-top-color:#6033ae;border-radius:50%;animation:maple-spin .9s linear infinite}\n@keyframes maple-wait{from{opacity:0}to{opacity:1}}\n@keyframes maple-spin{to{transform:rotate(1turn)}}\n/* Keep the whole landing in view after the camera moves. On short windows\n   reserve room for the name, the selection ring and the two thumb choices. */\n@media (orientation:portrait) {\n  .two-slides .screen.ride-yard.with-memory {--stage-width:min(100vw,2 * var(--play-space))}\n}\n@media (max-height:690px) {\n  .two-slides .screen.ride-yard.with-memory {--stage-width:min(100vw,1.82 * var(--play-space))}\n  .ride-yard.with-memory .yard-badge {gap:3px;padding:3px 5px 4px;font-size:16px}\n  .ride-yard.with-memory .ride-marks {gap:4px}\n  .ride-yard.with-memory .ride-marks i {width:16px;height:16px}\n  .one-slide .ride-yard.with-memory[data-phase=\"sign-confirm\"] {--picture-width:min(48vw,46dvh)}\n}\n@media (max-height:575px) {\n  .one-slide .ride-yard.with-memory[data-phase=\"sign-confirm\"] .yard-badge {padding-inline:4px}\n  .one-slide .ride-yard.with-memory[data-phase=\"sign-confirm\"] .ride-marks {gap:3px}\n  .one-slide .ride-yard.with-memory[data-phase=\"sign-confirm\"] .ride-marks i {width:14px;height:14px}\n}\n\n/* The last warm-up instruction stays visible for as long as the child needs. */\n.ride-yard[data-step=\"keep-try\"] .thumb-caption + .ride-actions {padding-top:8px}\n.ride-yard[data-step=\"keep-try\"] .sign-choices button.guide-target {\n  position:relative;overflow:visible;\n  border-color:#7623d4;outline:3px solid white;outline-offset:0;\n  box-shadow:0 0 0 8px #7623d4,0 4px 12px 6px #32135a42;\n}\n.ride-yard[data-step=\"keep-try\"][data-phase=\"sign-confirm\"] .guide-target .lesson-hand {\n  top:50%!important;left:91%;width:clamp(80px,8vw,110px);height:auto;\n  transform:translate(-22%,-7%) scaleX(-1) rotate(102deg)!important;\n}\n#review-toggle,#review-space,#display-mode{display:none!important}";document.head.append(stylesheet);
    container=document.createElement('div');container.id='maple-task';
    container.style.cssText='position:fixed;inset:0;background:white;z-index:10';
    document.documentElement.classList.add(meta.layout);
    container.innerHTML="<div id=\"landscape\" aria-hidden=\"true\"><img id=\"scenery\" alt=\"\"><video id=\"film\" muted playsinline hidden preload=\"auto\"></video></div><main id=\"study\" aria-label=\"Maplewood\"></main>\n<div id=\"display-mode\"><button id=\"fullscreen\" type=\"button\">Full screen</button><p role=\"status\" hidden></p></div>\n<button type=\"button\" id=\"review-toggle\" aria-controls=\"review-space\" aria-expanded=\"false\">Show reviewer</button>\n<div id=\"review-space\" hidden></div>\n<div hidden><button id=\"review-fs\"></button><p id=\"review-fs-help\"></p></div>";document.body.append(container);
    // Source slide numbers identify the visible story caption in each condition.
const OrchardStory = (() => {
  const conditions = ['careless','accidental','intentional'];
  // Beat positions refer to the Blender takes. The render clock below adds
  // room for narration during the approach, gesture and loaded contact.
  const beats=[
    {id:'pull',at:0,slides:[3,11,19],text:'Leo pulls his wagon up the hill.'},
    {id:'leave',at:3.56,slides:[4,12,20],text:'Leo leaves the wagon at the edge.'},
    {id:'risk',at:5.84,slides:[5,13,21],text:'Nothing is holding it in place.'},
    {id:'sam',at:8.1,slides:[6,14,22],text:'Sam is down the hill, looking at the clouds.'},
    {id:'approach',at:10.98,slides:[6,14,22],texts:['Maya walks along, looking at her phone.','A dog starts chasing Maya.','Maya walks toward the wagon.']},
    {id:'chase',at:13.15,slides:[null,15,null],texts:[null,'Maya runs away from the dog.',null]},
    {id:'contact',at:[12.84,15.03,12.84],slides:[7,15,23],texts:['Maya isn’t looking. She bumps into the wagon.','She runs into the wagon.','Maya pushes the wagon on purpose.']},
    {id:'roll',at:16.21,slides:[8,16,24],text:'The wagon rolls downhill.'},
    {id:'impact',at:18.10,slides:[9,17,25],text:'The wagon hits Sam. He falls and scrapes his knee.'}
  ];
  const cast=['Leo','Maya','Sam'];
  const contexts={
    wagon:{name:'Orchard Hill',cast,beats,out:'to-hill',back:'to-square'},
    blocks:{name:'Maplewood School',cast:['Nora','Eli','June'],out:'to-blocks',back:'from-blocks',beats:[
      {id:'build',at:0,slides:[2,6,10],text:'Nora picks up the green block.'},
      {id:'place',at:1.47,slides:[2,6,10],text:'She puts it on top of her tall tower.'},
      {id:'risk',at:3.10,slides:[2,6,10],text:'The tower wobbles.'},
      {id:'approach',at:4.48,slides:[3,7,11],texts:['Eli walks by, playing a game on his iPad.','Eli walks up to the table.','Eli walks up to the table.']},
      {id:'storm',at:6.88,slides:[null,8,null],texts:[null,'Lightning flashes outside.',null]},
      {id:'contact',at:[8.07,8.08,8.16],slides:[4,8,12],texts:['Eli walks past. His hip bumps the table.','Thunder makes Eli jump. He bumps the table.','Eli pushes the table on purpose.']},
      {id:'fall',at:9.66,slides:[null,null,null],text:'The table shakes. Blocks fall.'},
      {id:'outcome',at:10.67,slides:[null,null,null],text:'A block bumps June’s shoulder. Her shoulder hurts.'}]},
    shelf:{name:'Maplewood Library',cast:['Ravi','Tess','Ben'],out:'to-shelf',back:'from-shelf',beats:[
      {id:'place',at:0,slides:[2,7,12],text:'Ravi lifts his box up high.'},
      {id:'lower',at:1.33,slides:[2,7,12],text:'He sets it on top.'},
      {id:'risk',at:2.69,slides:[2,7,12],text:'The box hangs over the edge.'},
      {id:'approach',at:4.5,slides:[3,8,13],text:'Ben is sitting on the floor, reading his book.'},
      {id:'book',at:7.36,slides:[4,null,null],texts:['Tess walks by, reading her book.',null,null]},
      {id:'cart',at:6.06,texts:[null,'A book cart rolls down the aisle toward Tess.',null],slides:[null,null,null]},
      {id:'contact',at:[8.93,8.33,8.30],slides:[4,9,14],texts:['As she walks, her shoulder brushes the shelf.','The cart bumps Tess. She falls against the shelf.','Tess pushes the shelf on purpose.']},
      {id:'outcome',at:10.59,slides:[5,10,15],text:'The box falls and bumps Ben on the head.'},
      {id:'notice',at:12.38,slides:[null,null,null],text:'Tess stops and looks at Ben.'}]}
  };
  // The three town visits share one 24-second sequence from placing the
  // hazard to the injury. Conditional lines change only the second child's act.
  const townVisits={
    picnic:{name:'Picnic Green',cast:['Ava','Finn','Zoe'],beats:[
      [0,'Ava puts her picnic basket at the edge of the picnic table.'],
      [3.9,'Ava leaves the basket there and walks away.'],
      [7.1,'The basket hangs over the edge.'],
      [10.2,'Zoe sits on the grass, reading her book.'],
      [13.2,['Finn walks by, looking up at a kite.','The wind blows leaves toward Finn.','Finn looks at the picnic table.']],
      [15.83,['He bumps the table as he walks past.','Leaves blow into his face. He stumbles into the table.','Finn pushes the table on purpose.']],
      [17.94,'The table moves. The basket tips.'],
      [19.72,'The basket falls and bumps Zoe’s knee.']]},
    puddle:{name:'Maplewood School Hallway',cast:['Omar','Ivy','Max'],beats:[
      [0,'Omar drops his water bottle. Water spills out.'],
      [4.15,'Omar sees the puddle. He walks away.'],
      [8.25,'The floor is still wet. Max is waiting nearby.'],
      [[12.25,13.51,12.25],['Ivy runs out, looking back at a picture.','Ivy walks out through the door.','Ivy comes around the corner and looks at the puddle.']],
      [15.66,[null,'The door bumps Ivy.',null]],
      [[15.8,16.78,15.8],['She runs through the water and slips.','Her shoe slips.','Ivy slides across the puddle on purpose.']],
      [[19.0,17.74,19.0],'Ivy bumps Max. He falls and hurts his knee.']]},
    steps:{name:'Garden Steps',cast:['Lina','Theo','Milo'],beats:[
      [0,'Lina puts a big ball at the edge of the top step.'],
      [4.2,'Lina leaves the ball there and walks away.'],
      [8.6,'Milo is tying his shoe at the bottom of the steps.'],
      [[12.5,11.85,12.5],['Theo walks out, looking at a pinwheel.','Inside the shed, a bee buzzes around Theo’s head.','Theo walks up to the ball and looks down.']],
      [[16.05,15.14,16.05],['His back foot bumps the ball as he walks by.','The bee chases him. Theo runs outside.','Theo nudges the ball with his foot on purpose.']],
      [17.56,[null,'His foot bumps the ball.',null]],
      [19.25,'The ball bounces down the steps and bumps Milo’s leg.']]}
  };
  for(const [id,place] of Object.entries(townVisits)){
    contexts[id]={...place,out:'to-'+id,back:'from-'+id,beats:place.beats.map(([at,line],i)=>({
      id:'beat-'+i,at,...(Array.isArray(line)?{texts:line}:{text:line})
    }))};
  }
  const takeLengths={wagon:24,blocks:16,shelf:16,picnic:24,puddle:24,steps:24};
  // [first pose, last pose, seconds added]. Changes in pace ease in and
  // out. After release, the moving objects and falls run at the rig's speed.
  const timing={
    wagon:{all:[[4.20,8.10,1.30],[8.95,14.8,1.6],[14.3,16,.6]]},
    blocks:{all:[[.05,1.4,.85],[2.10,4.10,1.25],[4.5,7,.75],[9.55,10.62,.84]],
      careless:[[4.75,8.98,1.8],[8.98,9.63,.2]],accidental:[[6.7,8.62,1.55],[9.10,9.65,.45]],intentional:[[6.4,9.14,1.7],[9.13,9.64,.3]]},
    shelf:{all:[[.04,1.23,.70],[2.48,4.55,1.25],[4.75,7.83,1.25]],
      careless:[[7.65,8.83,.75],[8.55,9.14,1.1],[9.19,9.9,.65]],accidental:[[4.85,8.36,1.25],[6.65,8.8,.95],[8.8,9.4,.30]],intentional:[[5.1,8.15,1.15],[7.55,9.06,1.10],[8.7,9.4,.25]]}
  };
  function filmTime(id,condition,pose){
    if(!timing[id])return pose;
    let time=pose;
    for(const intervals of [timing[id].all,timing[id][condition]||[]])for(const [a,b,extra] of intervals){
      const u=Math.min(1,Math.max(0,(pose-a)/(b-a)));
      time+=extra*u*u*(3-2*u);
    }
    return time;
  }
  const lengths=Object.fromEntries(Object.entries(takeLengths).map(([id,n])=>[id,Math.round(filmTime(id,'accidental',n)*24)/24]));
  function poseTime(id,condition,film){
    if(!timing[id])return Math.min(takeLengths[id],Math.max(0,film));
    let lo=0,hi=takeLengths[id];
    for(let i=0;i<22;i++){
      const mid=(lo+hi)/2;
      if(filmTime(id,condition,mid)<film)lo=mid;else hi=mid;
    }
    return (lo+hi)/2;
  }
  const storyFile=(id,c)=>id+'-story-'+c;
  function greetingFile(id,name,c){
    const separateTake=!townVisits[id]||(id==='puddle'&&c==='accidental');
    return id+'-hello-'+name.toLowerCase()+(separateTake?'-'+c:'');
  }
  function journeyFile(id,condition){
    if(id==='to-puddle'&&condition==='accidental')return id+'-'+condition;
    if(/^from-(picnic|puddle|steps)$/.test(id))return id+'-'+condition;
    // The original indoor journey filenames now hold the intentional take.
    // The other visits show their own cast, props and final poses in the doorway.
    return /blocks|shelf/.test(id)&&condition!=='intentional'?id+'-'+condition:id;
  }
  function captions(id,condition){
    const i=conditions.indexOf(condition);
    return contexts[id].beats.flatMap(b=>{
      const text=b.text||b.texts[i],pose=Array.isArray(b.at)?b.at[i]:b.at;
      return text?[{at:Math.round(filmTime(id,condition,pose)*24)/24,text,slide:b.slides?.[i]??null}]:[];
    });
  }
  function makePlan(ids,shuffle){
    if(new Set(ids).size!==ids.length||ids.length<6)throw Error('Six distinct contexts are required.');
    const sample=ids.length===6?ids.slice():shuffle(ids.slice()).slice(0,6);
    const assigned=shuffle(conditions.flatMap(c=>[c,c]));
    return shuffle(sample.map((context,i)=>({context,condition:assigned[i]})));
  }
  function visit(id,condition,position=1){
    const ctx=contexts[id],i=conditions.indexOf(condition);
    if(!ctx||i<0)throw Error('Unknown visit');
    const names=ctx.cast,cues=captions(id,condition);
    const seq=[
      {id:'travel',file:journeyFile(ctx.out,condition),text:'Let’s visit '+ctx.name+(id==='wagon'?' in Orchard Park':'')+'.',button:'Meet '+names[0],movie:true},
      ...names.map((name,j)=>({id:'meet-'+name.toLowerCase(),file:greetingFile(id,name,condition),
        text:'“Hi, I’m '+name+'!” Say hi to '+name+'!',button:j===2?'Watch the story':'Meet '+names[j+1],movie:true})),
      {id:'story',file:storyFile(id,condition),text:cues[0].text,cues,movie:true,button:'Back to the square'},
      {id:'return',file:journeyFile(ctx.back,condition),text:'Let’s go back to the playground.',button:'Visit the slides',movie:true,autoAdvance:position>1},
      ...(position===1?[{id:'bars'}]:[]),{id:'decision'}
    ];
    return seq.map(s=>({...s,context:id,condition,position,key:id+'-'+s.id}));
  }
  function itinerary(plan){
    return [{id:'town',key:'town',file:'square-arrive',movie:true,text:'Welcome to Maplewood! First, let’s meet some kids at the playground. We’ll see how the slides work. Then we’ll visit some other places in town.',button:'Meet the kids'},
      ...['playground-kids','ride','instead-demo','empty-demo','range-demo','your-turn','give-try','miss-try','range-try','keep-demo','keep-try'].map(id=>({id,key:id,practice:true})),
      {id:'explore',key:'explore',file:'square-explore',movie:true,text:'Thanks! Let’s go meet some more kids.',autoAdvance:true},
      ...plan.flatMap((p,i)=>visit(p.context,p.condition,i+1).map(s=>({...s,lastVisit:i===plan.length-1}))),{id:'end',key:'end'}];
  }
  return {conditions,takeLengths,beats,cast,contexts,lengths,filmTime,poseTime,storyFile,greetingFile,journeyFile,captions,makePlan,visit,itinerary};
})();
if(typeof module!=='undefined')module.exports=OrchardStory;

// Every pose is rendered against the same stairs, trough and guardrails.
// The little frame centers retain the rigs' actual three-dimensional paths.
const SlideYard=(()=>{
  const catalogs=new Map(),loads=new Map(),root='https://explanation-lab.github.io/maplewood-intervening-causes/v-0d771c5f013e5e2b/shared/playground/rides/';
  let currentPool=null;
  function register(id,info,frames){catalogs.set(id,{info,frames});}
  function catalog(id){
    if(catalogs.has(id))return Promise.resolve(catalogs.get(id));
    if(!loads.has(id))loads.set(id,new Promise((resolve,reject)=>{
      const script=document.createElement('script');script.src='/causal-chain-law/connect/red-wagon/pose-'+id+'.js';
      script.onload=()=>resolve(catalogs.get(id));script.onerror=()=>{loads.delete(id);reject(Error('Playground poses could not load'));};document.head.append(script);
    }));
    return loads.get(id);
  }
  async function prepare(names,context,{outcomes=false,greetings=false,ordinary=false}={}){
    const {info,frames}=await catalog(context);
    if(currentPool?.context!==context)currentPool={context,images:new Map(),loading:new Map(),outlines:new Map()};
    const pool=currentPool;
    function load(file){
      if(pool.images.has(file))return Promise.resolve();
      if(!pool.loading.has(file)){
        const img=VisitMedia.art(file);pool.loading.set(file,VisitMedia.decode(img,file,root+file).then(()=>{pool.images.set(file,img);}).finally(()=>pool.loading.delete(file)));
      }
      return pool.loading.get(file);
    }
    const personFile=(name,clip,part)=>name+'-'+clip+'-'+part+'.webp';
    await Promise.all([load('equipment.png'),load('equipment-dim.png'),load('equipment-cue.png'),...names.map((n,i)=>load(personFile(n,i===names.length-1?'ground':'deck',0)))]);
    if(outcomes||greetings||ordinary){
      const per=info.tile.cols*info.tile.rows,requests=[];
      for(const [i,name] of names.entries()){
        const clips=outcomes?(i===names.length-1?['approach','ride']:['back','wait']):[];
        if(greetings)clips.push('hello');
        if(ordinary&&i===0)clips.push('ride');
        for(const clip of clips)for(let part=0;part<Math.ceil(frames[name][clip].length/per);part++){
          requests.push(load(personFile(name,clip,part)));
        }
      }
      await Promise.all(requests);
    }
    return {pool,info,frames,personFile};
  }
  function outlined(sprite,id,cache,silhouette=sprite.img){
    if(cache.has(id))return cache.get(id);
    const {img,sx,sy,w,h}=sprite,make=()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c;};
    const mask=make(),m=mask.getContext('2d'),dest=make(),d=dest.getContext('2d');
    m.drawImage(silhouette,sx,sy,w,h,0,0,w,h);m.globalCompositeOperation='source-in';
    for(const [r,color] of [[8,'#fff'],[5,'#7623d4']]){
      m.fillStyle=color;m.fillRect(0,0,w,h);
      for(let i=0;i<12;i++)d.drawImage(mask,r*Math.cos(i*Math.PI/6),r*Math.sin(i*Math.PI/6));
    }
    d.drawImage(img,sx,sy,w,h,0,0,w,h);const framed={img:dest,sx:0,sy:0,w,h};cache.set(id,framed);return framed;
  }
  function mount(host,assets,names,onPick,onOutcome){
    const {pool,info,frames,personFile}=assets,{stage,tile,length:L}=info,per=tile.cols*tile.rows;
    const ground=host.querySelector('.ride-ground'),c=host.querySelector('.yard-art'),ctx=c.getContext('2d'),layer=host.querySelector('.ride-names');
    const labels=new Map(),spots=new Map(),guest=names.at(-1),donors=names.slice(0,-1),solo=donors.length===1;
    const gap=-info.home[0],lanes=donors.map((name,i)=>({name,x:solo?.69:(i?gap:-gap),side:solo||i?1:-1}));
    let state=null,hover=null,pressed=null,lastLayout='',running=true,cameraFrame=0,view=0,zoom=0,cameraTime=0;
    function target(id,label,click){
      const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',label);b.onclick=click;
      b.onpointerenter=e=>{if(e.pointerType==='mouse'&&!b.disabled){hover=id;draw();}};
      b.onpointerdown=()=>{if(!b.disabled){pressed=id;draw();}};
      b.onpointerup=b.onpointercancel=()=>{pressed=null;draw();};
      b.onpointerleave=()=>{if(hover===id){hover=null;draw();}};
      b.onfocus=()=>{if(b.matches(':focus-visible')){hover=id;draw();}};
      b.onblur=()=>{if(hover===id){hover=null;draw();}};
      layer.append(b);return b;
    }
    for(const name of names){
      const b=target(name,name,()=>name===guest?onOutcome('other'):onPick(name));
      b.className='yard-person';b.dataset.person=name;b.innerHTML='<span class="yard-badge"><strong></strong><span class="ride-marks"></span></span>';
      b.querySelector('strong').textContent=name;labels.set(name,b);
      if(name!==guest){
        const spot=target('spot-'+name,'Footprints on '+name+'’s landing',()=>onOutcome('empty'));
        spot.className='wait-hit';spot.dataset.spot=name;spots.set(name,spot);
      }
    }
    const pose=(clip,t=0)=>({clip,t});
    function donorPose(anim){
      if(anim.outcome==='self')return pose('ride',anim.time);
      const t=anim.time;
      return t<.98?pose('back',L.back*t/.98):pose('wait',(t-.98)%L.wait);
    }
    function draw(){
      if(!state||!running)return;
      const w=host.clientWidth,h=host.clientHeight,portrait=w/h<.97;if(!w||!h)return;
      const layout=portrait?'portrait':w/h<1.55?'tablet':'wide';
      if(layout!==lastLayout){lastLayout=layout;if(!host.querySelector('.memory-frame'))ground.src=VisitMedia.local('https://explanation-lab.github.io/maplewood-intervening-causes/v-0d771c5f013e5e2b/shared/playground/'+layout+'/lawn.jpg');}
      const d=Math.min(devicePixelRatio||1,1.65);
      if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d);}
      ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
      const base=Math.min(w/(solo?6.75:10.30),h/(portrait?6.40:5.90)),anim=state.animation;
      const look=state.selected||(anim&&!anim.both?anim.name:null),focused=lanes.find(l=>l.name===look);
      const want=focused?focused.x*.18:0,wantZoom=focused?1:0,now=performance.now(),dt=Math.min(80,now-cameraTime);
      cameraTime=now;const ease=1-Math.exp(-dt/120);view+=ease*(want-view);zoom+=ease*(wantZoom-zoom);
      if(Math.abs(want-view)+Math.abs(wantZoom-zoom)>.002&&!cameraFrame)cameraFrame=requestAnimationFrame(()=>{cameraFrame=0;draw();});
      const transfer=anim?.outcome==='other'&&focused;
      // Retain the lane's screen direction across a cut on the first stair.
      // The close shot fits the waiting child, the deck and the whole runout.
      // Ease back onto the wide composition only after both shoes have landed.
      const cut=L.approach,returning=transfer?Math.max(0,Math.min(1,(anim.time-2.73)/.25)):0;
      const close=transfer&&anim.time>=cut?1-returning*returning*(3-2*returning):0;
      const wideK=base*(1+.045*zoom),closeK=Math.min(w/4.92,h/(portrait?6.85:5.85));
      const k=wideK+(closeK-wideK)*close;
      const center=view+((focused?.x??0)-view)*close;
      const floor=h*((host.classList.contains('with-memory')?(portrait?.475:.52):portrait?.548:.59)+.020*close);
      const project=(l,u,v)=>[w/2+(l.x+l.side*u-center)*k,floor+v*k];
      ground.style.transformOrigin='50% '+floor+'px';
      ground.style.transform='translateX('+(-center*k*.19)+'px) scale('+(1+.034*zoom+.22*close)+')';
      // The poured-rubber surface and the photographed support shadows anchor
      // both structures on one ground plane in front of the town streetscape.
      const mx=w*.5-center*k,my=floor+.77*k;
      const pad=ctx.createLinearGradient(0,my-.90*k,0,my+.94*k);pad.addColorStop(0,'#7cb6a1');pad.addColorStop(1,'#90c6ac');
      ctx.beginPath();ctx.ellipse(mx,my,(solo?3.02:4.47)*k,1.14*k,0,0,2*Math.PI);ctx.fillStyle=pad;ctx.fill();
      ctx.lineWidth=3;ctx.strokeStyle='#558e7c';ctx.stroke();
      const validHover=state.pickable.includes(hover)||(state.coachFirstTap&&hover===guest)||state.canAct&&(hover===guest||hover==='spot-'+state.selected);
      const focus=pressed||state.cue||(anim?null:(validHover?hover:null)||state.selected);
      const destinations=state.canAct&&!state.cue;
      const glowing=n=>focus===n||(Array.isArray(focus)&&focus.includes(n))||destinations&&(n===guest||n==='spot-'+state.selected);
      function stamp(sp,l,u,v,ox,oy){
        const [x,y]=project(l,u,v);ctx.save();ctx.translate(x,y);ctx.scale(l.side*k/info.unit,k/info.unit);
        ctx.drawImage(sp.img,sp.sx,sp.sy,sp.w,sp.h,-ox,-oy,sp.w,sp.h);ctx.restore();
      }
      const eq={img:pool.images.get('equipment.png'),sx:0,sy:0,w:stage.width,h:stage.height};
      for(const l of lanes){
        const equipment=look&&look!==l.name?{...eq,img:pool.images.get('equipment-dim.png')}:eq;
        stamp(equipment,l,0,0,stage.ox,stage.oy);
        const [px,py]=project(l,...info.bay),spot=spots.get(l.name);
        spot.disabled=!state.canAct||l.name!==state.selected;
        Object.assign(spot.style,{left:px+'px',top:py+'px',width:Math.max(62,k*.98)+'px',height:Math.max(60,k*.64)+'px'});
        if(glowing('spot-'+l.name)){
          const pulse=state.cue==='spot-'+l.name;
          ctx.save();ctx.beginPath();ctx.rect(px-k*.70,py-k*.42,k*1.4,k*.84);ctx.clip();
          ctx.globalAlpha=pulse?.74+.26*Math.sin(now*Math.PI/760):1;
          stamp({...eq,img:pool.images.get('equipment-cue.png')},l,0,0,stage.ox,stage.oy);
          ctx.restore();
          if(pulse&&!cameraFrame)cameraFrame=requestAnimationFrame(()=>{cameraFrame=0;draw();});
        }
      }
      function actor(n,l,p,isGuest,opacity=1,badge=true){
        if(opacity<=0)return;
        const idx=Math.min(frames[n][p.clip].length-1,Math.round(p.t*info.fps)),offset=frames[n][p.clip][idx],part=Math.floor(idx/per),cell=idx%per;
        const img=pool.images.get(personFile(n,p.clip,part));
        if(!img)return;
        const sp={img,sx:(cell%tile.cols)*tile.width,sy:Math.floor(cell/tile.cols)*tile.height,w:tile.width,h:tile.height};
        if(state.greeting?.name===n){
          const [x,y]=project(l,offset[0]/1000,offset[1]/1000-1.04);
          const light=ctx.createRadialGradient(x,y,0,x,y,k*.94);
          light.addColorStop(0,'rgba(255,248,201,.75)');light.addColorStop(1,'rgba(255,248,201,0)');
          ctx.fillStyle=light;ctx.fillRect(x-k,y-k,2*k,2*k);
        }
        ctx.globalAlpha=opacity;stamp(glowing(n)?outlined(sp,n+':'+p.clip+idx,pool.outlines):sp,l,offset[0]/1000,offset[1]/1000,tile.ox,tile.oy);ctx.globalAlpha=1;
        if(!badge)return;
        const b=labels.get(n),anchor=isGuest?info.home:info.entry;
        let [x,feet]=project(l,...anchor);const bodyH=k*info.height;
        // Keep the name and the spent mark with the child who steps aside.
        // Otherwise the replacement rider sits under the first child's name.
        if(!isGuest&&p.clip!=='deck'&&p.clip!=='hello'){
          const rest=frames[n].deck[0];
          x+=l.side*k*(offset[0]-rest[0])/1000;feet+=k*(offset[1]-rest[1])/1000;
        }
        let badgeTop=feet-bodyH;
        const riding=isGuest&&anim?.outcome==='other';
        const landed=riding&&p.clip!=='ground'&&anim.time>=2.47;
        if(landed){
          const center=project(l,offset[0]/1000,offset[1]/1000);
          // Keep the nearest edge of even a three-row panel clear of the
          // landed child's face. Mirror the panel toward the open lawn.
          const halfPanel=b.querySelector('.yard-badge').offsetWidth/2;
          x=center[0]-l.side*(k*.49+halfPanel);badgeTop=center[1]-bodyH*.69;
        }
        Object.assign(b.style,{left:x+'px',top:badgeTop+'px',width:Math.max(56,k*1.00)+'px',height:(bodyH+k*.16)+'px'});
        b.classList.toggle('performing',riding&&p.clip!=='ground'&&!landed);
        b.classList.toggle('emphasis',glowing(n));b.disabled=isGuest?!(state.canAct||state.coachFirstTap):!state.pickable.includes(n);
        if(!isGuest)b.setAttribute('aria-pressed',String(state.selected===n));
        const marks=b.querySelector('.ride-marks'),count=state.counts[n]??4;
        const slots=isGuest?state.guestSlots:4;
        if(marks.dataset.count!==String(count)||marks.dataset.slots!==String(slots)){
          const oldSlots=Number(marks.dataset.slots),before=Number(marks.dataset.count);
          marks.dataset.count=count;marks.dataset.slots=slots;marks.replaceChildren();
          for(let i=0;i<slots;i++){
            const dot=document.createElement('i');
            const available=isGuest?(i<4||(i===slots-1&&count>4)):i<count;
            if(!available)dot.className='spent';
            const changed=isGuest?oldSlots>0&&i===slots-1&&(slots!==oldSlots||before!==count):count===before-1&&i===count;
            if(changed)dot.classList.add('changed-dot');
            marks.append(dot);
          }
        }
        b.setAttribute('aria-label',n+', '+count+(isGuest?' turns'+(state.canAct?'. Tap to give '+n+' this turn.':''):' turns left'));
      }
      const homeLane=solo?lanes[0]:lanes[1],guestLane=anim?.outcome==='other'?focused:homeLane;
      // Finish on the next decision's tableau without snapping a landed child
      // across the playground. The dissolve belongs to the three-second shot.
      const reset=anim?.backToDeck??(anim?.reset?Math.min(1,Math.max(0,(anim.time-2.80)/.20)):0);
      for(const l of lanes){
        const acting=anim&&(anim.name===l.name||anim.both);
        const rest=state.greeting?.name===l.name?pose('hello',state.greeting.time):pose('deck');
        actor(l.name,l,acting?donorPose(anim):rest,false,acting?1-reset:1,reset<.5||!acting);
        if(acting&&reset)actor(l.name,l,pose('deck'),false,reset,reset>=.5);
      }
      let guestPose=state.greeting?.name===guest?pose('hello',state.greeting.time):pose('ground');
      if(anim?.outcome==='other'){
        if(anim.time<cut)guestPose=pose('approach',anim.time);
        else guestPose=pose('ride',Math.min(3.83,.78+(anim.time-cut)*1.86));
      }
      actor(guest,anim?.outcome==='other'?guestLane:homeLane,guestPose,true,1-reset,reset<.5);
      if(reset)actor(guest,homeLane,pose('ground'),true,reset,reset>=.5);
    }
    const observer=new ResizeObserver(draw);observer.observe(host);
    return {update(next){state=next;draw();},
      stop(){running=false;cancelAnimationFrame(cameraFrame);observer.disconnect();}};
  }
  return {prepare,mount,register};
})();

// Coordinates are measured at the index fingertip, in the same viewport as the
// real controls. Each tap has a travel, a hover, a press, and a visible lift.
function makeLessonHand(host){
  const hand=document.createElement('canvas');hand.className='lesson-hand';hand.hidden=true;
  hand.width=192;hand.height=224;hand.setAttribute('aria-hidden','true');host.append(hand);
  const g=hand.getContext('2d');g.scale(2,2);
  g.beginPath();g.moveTo(24,60);g.lineTo(15,16);g.bezierCurveTo(12,3,26,0,30,12);
  g.lineTo(39,42);g.bezierCurveTo(37,29,49,26,54,38);g.lineTo(56,43);
  g.bezierCurveTo(55,30,68,32,71,44);g.bezierCurveTo(75,36,84,40,86,52);
  g.lineTo(89,70);g.bezierCurveTo(93,82,85,91,81,98);g.lineTo(57,106);
  g.bezierCurveTo(47,103,37,94,29,88);g.lineTo(5,68);g.bezierCurveTo(-3,60,5,51,14,54);
  g.closePath();g.fillStyle='#fff5dc';g.lineWidth=3.5;g.lineJoin='round';g.strokeStyle='#173a54';g.fill();g.stroke();
  g.beginPath();g.moveTo(52,100);g.lineTo(82,88);g.lineTo(89,101);g.lineTo(59,111);g.closePath();
  g.fillStyle='#4686ab';g.fill();g.stroke();
  let last=null;
  function hide(){hand.hidden=true;last=null;delete hand.dataset.gesture;host.querySelector('.demo-touch')?.classList.remove('demo-touch');}
  function tap(target,animate,press,lift){
    const box=host.getBoundingClientRect(),start=last||{x:box.width*.47,y:box.height*.72};
    hand.dataset.gesture='tap';
    const picture=target.querySelector('img,canvas,svg');
    const aim=picture||target;
    // Approach pictures near the footer from above to keep their labels clear.
    const angle=picture&&target.getBoundingClientRect().top>box.height*.73?150:0;
    let didPress=false;hand.hidden=false;
    if(picture)target.classList.add('demo-target');
    animate(2450,ms=>{
      const rect=aim.getBoundingClientRect(),x=rect.left-box.left+rect.width*.50,y=rect.top-box.top+rect.height*.48;
      const u=Math.min(1,ms/1080),ease=u*u*(3-2*u);
      const px=start.x+(x-start.x)*ease,py=start.y+(y-start.y)*ease;
      const down=Math.max(0,Math.min(1,(ms-1470)/190,(2160-ms)/240));
      hand.style.left=px+'px';hand.style.top=py+'px';
      hand.style.transform='translate(-22%,-7%) rotate('+angle+'deg) scale('+(1-.20*down)+')';
      if(ms>=1630&&!didPress){didPress=true;target.classList.add('demo-touch');press();}
      if(ms>=2120)target.classList.remove('demo-touch');
      last={x:px,y:py};
    },()=>{target.classList.remove('demo-touch','demo-target');lift();});
  }
  function point(target,animate,done=()=>{},duration=3000){
    const nodes=Array.isArray(target)?target:[target];
    const box=host.getBoundingClientRect(),start=last||{x:box.width*.46,y:box.height*.62};
    hand.dataset.gesture='point';hand.hidden=false;
    animate(duration,ms=>{
      const boxes=nodes.map(el=>el.getBoundingClientRect());
      const left=Math.min(...boxes.map(b=>b.left))-box.left,right=Math.max(...boxes.map(b=>b.right))-box.left;
      let mirror=right>box.width*.80,angle=-40,above=false;
      const first=nodes[0],row=first.parentElement;
      if(row.classList.contains('ride-marks')){
        const index=[...row.children].indexOf(first),col=index%4;
        if(nodes.length===1){
          const last=first===row.lastElementChild||col===3;
          mirror=col===0&&!last;
          // An interior dot has neighbours on both sides. Point just
          // above it so the hand leaves the other dots visible.
          above=col>0&&!last;
          if(above)angle=-110;
        }else if(nodes.length<4){mirror=col===0;}
      }else if(first.dataset.spot){mirror=(left+right)/2<box.width/2;}
      // Leave the fingertip just outside a dot, including the lone fifth
      // dot at the beginning of the second row.
      const gap=row.classList.contains('ride-marks')?10:4;
      // The invisible touch target extends beyond the painted footprints.
      // Aim inside it so the fingertip clears the guardrail.
      const inset=first.dataset.spot?(right-left)*.27:-gap;
      const x=above?(left+right)/2:mirror?left+inset:right-inset;
      const y=above?boxes[0].top-box.top-3:(boxes[0].top+boxes[0].bottom)/2-box.top;
      const u=Math.min(1,ms/780),mix=u*u*(3-2*u);
      const px=start.x+(x-start.x)*mix,py=start.y+(y-start.y)*mix;
      hand.style.left=px+'px';hand.style.top=py+'px';
      hand.style.transform='translate(-22%,-7%) scaleX('+(mirror?-1:1)+') rotate('+angle+'deg)';
      last={x:px,y:py};
    },done);
  }
  return {tap,point,hide};
}

// Both buttons use the same hand, cuff, and scale. Flip the drawing to
// reverse the gesture without changing the prominence of either choice.
function makeThumbPicture(up){
  const picture=document.createElement('canvas');picture.width=216;picture.height=216;
  picture.setAttribute('aria-hidden','true');
  const g=picture.getContext('2d');g.scale(2,2);
  if(!up){g.translate(0,108);g.scale(1,-1);}
  g.strokeStyle='#253d4c';g.lineWidth=3.2;g.lineJoin='round';g.lineCap='round';
  function paint(shape,fill){const path=new Path2D(shape);g.fillStyle=fill;g.fill(path);g.stroke(path);}
  paint('M25 54 C34 54 38 48 43 42 C50 34 53 27 54 16 C55 7 63 7 68 14 C73 21 69 32 65 41 L85 41 C95 41 98 50 92 56 C97 60 95 67 90 70 C93 75 90 81 85 83 C86 90 82 94 75 94 L55 94 C44 94 37 89 26 88 Z','#f4c792');
  g.lineWidth=2.1;g.strokeStyle='#925f43';
  g.stroke(new Path2D('M92 56 L76 56 M90 70 L75 70 M85 83 L72 83'));
  g.strokeStyle='#253d4c';g.lineWidth=3.2;
  paint('M12 51 L26 51 Q30 51 30 55 L30 90 Q30 94 26 94 L12 94 Q8 94 8 90 L8 55 Q8 51 12 51 Z','#528eaf');
  return picture;
}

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
    puddle:[[3.86,5.23],[15.56,19.28]],
    steps:[[3.40,4.94],[12.30,14.55],[15.28,20.34]]
  };
  const media=path=>window.MapleBundle?window.MapleBundle.url(path):path;
  function mount(host,step,onOpen,onClose){
    const {context,condition}=step;
    const key=context+'-'+condition;
    const picture=document.createElement('figure');picture.className='memory-frame';picture.hidden=true;
    picture.dataset.context=context;
    const still=document.createElement('img');still.className='story-memory';
    still.dataset.source=media('https://explanation-lab.github.io/maplewood-intervening-causes/v-0d771c5f013e5e2b/intervening-causes-1/media/reminders/'+key+'.jpg');
    still.alt=OrchardStory.contexts[context].cast.join(', ')+' at '+OrchardStory.contexts[context].name+'.';
    picture.append(still);
    for(const layout of ['wide','tablet','portrait']){
      const lawn=media('https://explanation-lab.github.io/maplewood-intervening-causes/v-0d771c5f013e5e2b/shared/playground/'+layout+'/lawn.jpg');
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
      const src='https://explanation-lab.github.io/maplewood-intervening-causes/v-0d771c5f013e5e2b/intervening-causes-1/media/visits/'+layout+'/'+OrchardStory.storyFile(context,condition)+'.mp4';
      const cuts=condition==='accidental'&&accidentSpans[context]||spans[context];
      spansForFilm=cuts.map(pair=>pair.map(t=>OrchardStory.filmTime(context,condition,t)));
      spansForFilm=MapleTiming.replay(context,condition,spansForFilm);
      video.playbackRate=Math.max(1,Math.min(2,spansForFilm.reduce((a,[s,t])=>a+t-s,0)/10.5));
      video.onloadedmetadata=()=>{
        if(!open||disposed)return;
        video.currentTime=spansForFilm[0][0];
        if(!paused)video.play().catch(()=>{video.controls=true;});
        tick();
      };
      video.onended=close;video.onerror=()=>{back.textContent='Replay unavailable · Back to the slides';};
      dialog.showModal();back.focus({preventScroll:true});VisitMedia.startReplay(video,media(src),()=>open&&!disposed);
    }
    sign.onclick=play;back.onclick=close;dialog.oncancel=e=>{e.preventDefault();close();};
    return {sign,picture,play,show(on,canReplay=on){picture.hidden=!on;sign.hidden=!canReplay;host.classList.toggle('with-memory',on);},
      suspend(value){paused=value;if(open){if(value)video.pause();else video.play().catch(()=>{});}},
      stop(){disposed=true;cancelAnimationFrame(raf);video.pause();if(dialog.open)dialog.close();video.removeAttribute('src');video.load();}};
  }
  return {mount};
})();

window.SlideYard=SlideYard;
// Checked against docs/intervening-causes-1/allocation.json by check-lists.cjs.
const ChildStudy={
  "id": "ic1",
  "title": "Intervening Causes 1",
  "sharedRoot": "",
  "adultDesign": {
    "version": "maplewood-ic1-adult-1.0.0",
    "contexts": [
      "wagon",
      "blocks",
      "shelf",
      "picnic",
      "puddle",
      "steps"
    ],
    "lists": {
      "list_01": [
        "careless",
        "accidental",
        "intentional",
        "careless",
        "intentional",
        "accidental"
      ],
      "list_02": [
        "accidental",
        "intentional",
        "careless",
        "accidental",
        "careless",
        "intentional"
      ],
      "list_03": [
        "intentional",
        "careless",
        "accidental",
        "intentional",
        "accidental",
        "careless"
      ],
      "list_04": [
        "careless",
        "accidental",
        "careless",
        "intentional",
        "accidental",
        "intentional"
      ],
      "list_05": [
        "accidental",
        "intentional",
        "accidental",
        "careless",
        "intentional",
        "careless"
      ],
      "list_06": [
        "intentional",
        "careless",
        "intentional",
        "accidental",
        "careless",
        "accidental"
      ]
    }
  }
};

// Study-side only. No network, reservations or cross-family counters.
// A future shared allocator must reserve one stable (age, slot) per child,
// reuse it on a retry and accept completion only once after six decisions.
ChildStudy.assignment=(()=>{
  const {version,contexts,lists}=ChildStudy.adultDesign;
  const keys=Object.keys(lists).sort();
  const designId=ChildStudy.id+'-child-lists-v1';
  if(![6,8].includes(keys.length)||contexts.length!==6)throw Error('Unexpected adult list design');
  function orderForAge(age){
    if(!Number.isInteger(age)||age<4||age>7)throw Error('Expected an age from 4 to 7');
    // With six templates each list is used five times at every age.
    if(keys.length===6)return Array.from({length:30},(_,i)=>keys[(i+age-4)%6]);
    // Three complete rounds of all eight lists and a final six. Each adjacent
    // pair has complementary extra cells and no identical story version.
    const order=[];
    for(let round=0;round<4;round++){
      for(let offset=1;offset<=4;offset++){
        if(round===3&&offset===4)continue;
        const pair=(age-4+offset)%4;
        for(const side of [0,1])order.push(keys[2*pair+((side+age+round)%2)]);
      }
    }
    return order;
  }
  function assigned(age,slot){
    if(!Number.isInteger(slot)||slot<1||slot>30)throw Error('Expected a slot from 1 to 30');
    return {design:designId,age_years:age,slot,list_id:orderForAge(age)[slot-1]};
  }
  function planFor(id,shuffle){
    if(!keys.includes(id))throw Error('Unknown study list');
    return shuffle(contexts.map((context,i)=>({context,condition:lists[id][i]})));
  }
  function start(shuffle,reservation=null){
    // An unreserved local or CHS research preview can inspect any complete list.
    const assignment=reservation?assigned(reservation.age_years,reservation.slot):
      {design:designId,age_years:null,slot:null,list_id:shuffle(keys.slice())[0]};
    if(reservation?.list_id!==undefined && assignment.list_id!==reservation.list_id)
      throw Error('List and age slot disagree');
    return {assignment,plan:planFor(assignment.list_id,shuffle)};
  }
  function matches(run,reservation=null){
    const a=run?.assignment;
    if(a?.design!==designId||!keys.includes(a.list_id)||run.plan?.length!==6)return false;
    if(reservation&&(reservation.age_years!==a.age_years||reservation.slot!==a.slot))return false;
    if(a.age_years===null||a.slot===null){
      if(a.age_years!==null||a.slot!==null)return false;
    }else{
      try{if(assigned(a.age_years,a.slot).list_id!==a.list_id)return false;}catch{return false;}
    }
    return contexts.every((id,i)=>run.plan.some(p=>p.context===id&&p.condition===lists[a.list_id][i]));
  }
  function completion(run){
    if(!matches(run)||run.assignment.slot===null||!run.completed||run.test_trials_completed!==6||
      !run.completed_test_trials||!run.plan.every(({context,condition},i)=>{
        const r=run.story_responses?.[context];
        return r?.context===context&&r.condition===condition&&r.visit_position===i+1&&
          r.confirmed===true&&r.confirmation_method==='town_sign';
      }))return null;
    const a=run.assignment;
    return {...a,key:[designId,a.age_years,a.slot].join('/')};
  }
  return {designId,version,keys,orderForAge,assigned,planFor,start,matches,completion};
})();

// A common route for the four child pilots. Story variants and randomization
// are defined by the original study loaded before this file.
const ChildVisit=(()=>{
  const {contexts,conditions}=OrchardStory;
  const {id,title,sharedRoot}=ChildStudy;
  const solo=Object.values(contexts)[0].cast.length===2;
  const recovery='Later, everyone feels better and is ready to play on the '+(solo?'slide.':'slides.');
  const thanks='Thank you for visiting Maplewood!';
  const labels=OrchardStory.labels||OrchardStory.conditionLabels||
    Object.fromEntries(conditions.map(c=>[c,c[0].toUpperCase()+c.slice(1)]));
  function factors(c){
    if(!c)return {};
    if(id==='ta1')return {factual_contribution:c!=='C',original_risk_realized:c==='A'};
    return OrchardStory.factors?.(c)||{};
  }
  function visit(context,condition,position=1){
    return OrchardStory.visit(context,condition,position).flatMap(step=>{
      if(!step.movie)return [step];
      const {button,...film}=step;
      film.autoAdvance=true;
      if(step.id==='return')film.text=recovery;
      if(step.id!=='story')return [film];
      MapleTiming.prepare(id,film);
      return [{id:'play-story',key:context+'-play-story',context,condition,position,
        file:step.file,text:'Let’s see what happens! Tap here to watch.',button:'Play the story'},film];
    });
  }
  function itinerary(plan){
    const original=OrchardStory.itinerary([]);
    return [{...original[0],text:'Welcome to Maplewood! Let’s meet some kids at the playground.'},
      ...RecessSquare.ids.map(id=>({id,key:id,practice:true})),
      original.find(s=>s.id==='explore'),...plan.flatMap((p,i)=>visit(p.context,p.condition,i+1)),
      original.at(-1)];
  }
  function mediaStem(step,format){
    let prefix=step.context?'':sharedRoot;
    if(id==='ic1'&&step.context){
      const updated=step.condition==='accidental'&&(['story','play-story'].includes(step.id)||step.context==='puddle');
      prefix=updated?'':sharedRoot;
    }
    const size=solo&&step.context&&format==='tablet'?'landscape':format;
    return 'https://explanation-lab.github.io/maplewood-intervening-causes/v-0d771c5f013e5e2b/intervening-causes-1/media/visits/'+size+'/'+(step.file||step.id);
  }
  function timing(rows){
    const ms=ids=>rows.filter(r=>ids.includes(r.phase)).reduce((sum,r)=>sum+r.rt_from_onset_ms,0);
    const lesson=ms(['town',...RecessSquare.ids,'explore']),guide=ms(['bars']);
    return {welcome_practice_ms:lesson,first_guide_ms:guide,combined_ms:lesson+guide,
      return_movie_ms:ms(['return']),decision_ms:ms(['decision']),total_ms:rows.reduce((s,r)=>s+r.rt_from_onset_ms,0)};
  }
  const assignment=ChildStudy.assignment;
  const makePlan=(_ids,shuffle)=>assignment.start(shuffle).plan;
  return {...OrchardStory,id,title,sharedRoot,solo,factors,labels,visit,itinerary,mediaStem,timing,recovery,thanks,assignment,makePlan};
})();

// One continuous example, two linked attempts and an explicit keep-all choice.
// The recording sheet reads the same lines as the on-screen narration.
// Local to one screen. A guide paints the existing hand over real controls.
// Only the child can dispatch a click, spend a turn or confirm an answer.
function makeTapGuide(host,clock,paused){
  const first=host.querySelector('.lesson-hand');
  let token=0,deadline=0,activeTimer=null,waiter=null,frame=0,voice=false,targets=[],onClear=null;
  const hands=[first];
  function handAt(i){
    if(!hands[i]){
      const copy=first.cloneNode(false);
      copy.getContext('2d').drawImage(first,0,0);
      host.append(copy);hands.push(copy);
    }
    return hands[i];
  }
  function clearArt(){
    cancelAnimationFrame(frame);
    for(const node of targets)node.classList.remove('guide-target','demo-touch','tap-here');
    targets=[];
    for(const hand of hands){
      if(!hand.dataset.hint)continue;
      hand.hidden=true;hand.removeAttribute('style');
      delete hand.dataset.gesture;delete hand.dataset.hint;
    }
    const reset=onClear;onClear=null;reset?.();
  }
  function cancel(){
    ++token;clearTimeout(activeTimer);waiter=null;
    if(voice)Narrator.stop();
    voice=false;clearArt();
  }
  function resume(){
    clearTimeout(activeTimer);
    if(!waiter||paused())return;
    activeTimer=setTimeout(()=>{
      if(!waiter||paused())return;
      if(clock()+1<deadline){resume();return;}
      const next=waiter;waiter=null;next();
    },Math.max(0,deadline-clock()));
  }
  // Count actual foreground silence, including when a recording was blocked,
  // the tab was hidden or a reviewer paused the session.
  function wait(fn,from=clock()){
    const mine=token;
    const arm=()=>{
      if(mine!==token||!host.isConnected)return;
      deadline=from+6000;
      waiter=()=>{if(mine===token&&host.isConnected)fn();};
      resume();
    };
    if(Narrator.active)Narrator.afterSpeech(()=>{from=clock();arm()});
    else arm();
  }
  function draw(list,seconds){
    const next=list.filter(el=>el?.isConnected&&!el.disabled&&!el.hidden);
    if(next.length!==targets.length||next.some((e,i)=>e!==targets[i])){
      for(const el of targets)el.classList.remove('guide-target','demo-touch','tap-here');
      targets=next;
      for(const el of targets)el.classList.add('guide-target','tap-here');
    }
    const stage=host.getBoundingClientRect();
    for(let i=0;i<Math.max(hands.length,targets.length);i++){
      const h=handAt(i),target=targets[i];
      if(!target){h.hidden=true;continue;}
      const r=target.getBoundingClientRect(),cx=r.left+r.width*.5;
      const thumb=target.closest('.sign-choices'),play=target.classList.contains('story-play'),sign=target.classList.contains('town-sign');
      const right=thumb?target.dataset.action==='finish':cx>stage.left+stage.width*.5;
      const person=target.dataset.person,spot=target.dataset.spot;
      // Keep faces, dots and both choices clear. The fingertip lands on a
      // shirt, the shoe prints or the picture inside the actual button.
      const x=(thumb?(right?.79:.21):sign?.57:.5)*r.width+r.left-stage.left;
      const y=r.top-stage.top+(person?.64:sign?.32:play?.29:.5)*r.height;
      // Approach a pair from the outside so the hands never cover one
      // another or the other child, even on a short or mirrored layout.
      const opposite=targets.length===2&&targets[1-i].getBoundingClientRect();
      const direction=opposite?(cx<opposite.left+opposite.width*.5?-1:1):thumb?(right?1:-1):right?-1:1;
      const angle=thumb?-79:play?-164:sign?-113:spot?-22:-46;
      const reach=Math.max(0,1-seconds/.37)**2;
      const press=Math.max(0,Math.min(1,(seconds-.46)/.14,(.91-seconds)/.18));
      h.hidden=false;h.dataset.gesture='tap';h.dataset.hint='on';
      h.style.setProperty('left',(x+direction*(play?0:38)*reach)+'px','important');
      h.style.setProperty('top',(y+(play||sign?-22:12)*reach)+'px','important');
      h.style.setProperty('transform','translate(-22%,-7%) scaleX('+direction+') rotate('+angle+'deg) scale('+(1-.18*press)*(targets.length>1?.79:.91)+')','important');
      target.classList.toggle('demo-touch',press>.45);
    }
  }
  function say(text,{at,begin,reset,ended}){
    cancel();
    const mine=token;
    voice=true;onClear=reset;
    Narrator.say(text,()=>{
      if(token!==mine)return;
      voice=false;clearArt();
      ended?.();
    },0,()=>{
      if(token!==mine)return;
      begin?.();
      function paint(){
        if(token!==mine||!voice||!host.isConnected)return;
        if(!paused()){
          const [els,offset=0]=at(Narrator.currentTime);
          draw(els,Narrator.currentTime-offset);
        }
        frame=requestAnimationFrame(paint);
      }
      paint();
    });
  }
  return {say,cancel,wait,resume};
}

const RecessSquare=(()=>{
  const {solo,sharedRoot}=ChildVisit;
  const capacities=4,practice=solo?['Jo','Pip']:['Jo','Kit','Pip'];
  const learner=solo?'Jo':'Kit',comparison=solo?'Pip':'Kit';
  const resetLine='Let’s try again. Everyone has four turns.';
  const signReminder='When you’re all done, tap the town sign.';
  const idlePhrases=['You can leave the turns just like this, or you can change them.',
    'If you want to change a turn, tap a kid at the top of a slide.',signReminder];
  const idleLine=idlePhrases.join(' ');
  const question='Are you all done?',allDecided='All the turns are decided.';
  const labels={
    'playground-kids':solo?'Meet Jo and Pip':'Meet Jo, Kit and Pip',ride:'One dot, one ride',
    'range-demo':'Watch Jo’s four turns change','give-try':'Try giving a turn',
    'miss-try':'Try changing another turn','keep-demo':'Watch the town sign',
    'keep-try':'Try leaving every turn in place'
  };
  const ids=Object.keys(labels);
  const lessons={
    'playground-kids':practice.map(n=>'This is '+n+'. Say hi to '+n+'!'),
    ride:['Everyone gets four turns.','Each green dot is one turn down the slide.','Look! It’s Jo’s turn.','Jo used one turn. Now she has three left.'],
    'range-demo':[resetLine,'Sometimes you get to decide what happens to someone’s turns. Watch!',
      'First I tap Jo.','Then I tap Pip.','I gave one of Jo’s turns to Pip.',
      'Watch! I can give Pip another one.','Pip gets to go again.',
      'I can also have Jo miss a turn.','I tap Jo.','Then I tap these footprints.','Nobody goes down this time.',
      'And I can do it again!','Jo misses another turn.',
      'Look! Jo has no turns left. '+comparison+' still has all four.',
      'You can change as many turns as you like.','You can change some, all four, or none at all.'],
    'give-try':['Now it’s your turn! Give one of '+learner+'’s turns to Pip.'],
    'miss-try':['Now have '+learner+' miss another turn so nobody goes down.'],
    'keep-demo':[resetLine,'You can also leave everyone’s turns just like this.',signReminder,question,'I want to choose some more, so I tap thumbs-down.'],
    'keep-try':['Now you try! Let’s leave everyone’s turns just like this. Tap the town sign.',question,
      'Watch me tap thumbs-up.','Now you tap thumbs-up to finish and go back to town.']
  };
  const challenges={'give-try':[learner,'other'],'miss-try':[learner,'empty'],'keep-try':[null,'sign']};
  const decisionLine=([a,b])=>solo?'Tap '+a+' if you want to change one of '+a+'’s turns.':'Tap '+a+' or '+b+' if you want to change one of their turns.';
  const ask=(name,guest)=>'Tap '+guest+' to give '+(guest==='Pip'?'Pip':['June','Zoe'].includes(guest)?'her':'him')+' one of '+name+'’s turns. Or tap the footprints to have '+name+' miss one turn.';
  const outcomeLine=(name,guest,outcome)=>outcome==='other'?'You gave '+guest+' one of '+name+'’s turns.':name+' missed that turn. Nobody went down.';
  const coachLines={
    'give-try':{rider:'This time, give one of '+learner+'’s turns to Pip. Tap '+learner+'.',destination:'Those footprints are where '+learner+' waits. This time, give the turn to Pip. Tap Pip.',hint:'Tap Pip.'},
    'miss-try':{rider:'This time, have '+learner+' miss a turn. Tap '+learner+'.',destination:'Tapping Pip gives Pip the turn. This time, have '+learner+' wait. Tap '+learner+'’s footprints.',hint:'Tap '+learner+'’s footprints.'}
  };
  const handoff='Now you decide. '+signReminder;
  const repeatReturn='Everyone has four turns again. You get to choose what happens to their turns.';
  const firstVisitGuide=([a,b])=>[
    {text:'Now you get to decide what happens to their turns.',ms:4000},
    {target:'picture',text:'This picture helps you remember what happened.',ms:3500},
    {target:'replay',text:'You can tap this sign to watch it again.',ms:3800},
    {text:'You can change as many of '+a+'’s'+(solo?'':' or '+b+'’s')+' turns as you like, or leave them just as they are.',
      ms:7300,riderWindow:solo?[1.2,2.62]:[1.5,4.3]}
  ];
  function summary(cast,order,moves,confirmed){
    const creator=cast[0],hurt=cast.at(-1);
    const by_child={};
    for(const name of cast.slice(0,-1)){
      const list=moves.filter(m=>m.name===name);
      const received=list.filter(m=>m.outcome==='other').length,skipped=list.filter(m=>m.outcome==='empty').length;
      by_child[name]={name,role:name===creator?'hazard_creator':'triggering_actor',side:solo?'only':order.indexOf(name)===0?'left':'right',
        scheduled:capacities,kept:confirmed?capacities-received-skipped:null,to_hurt_child:confirmed?received:null,
        nobody_rode:confirmed?skipped:null,rides_lost:confirmed?received+skipped:null,
        explicitly_resolved:list.length};
    }
    const extra=moves.filter(m=>m.outcome==='other').length;
    return {status:confirmed?'confirmed':'unfinished',confirmed,
      no_changes:confirmed?moves.length===0:null,
      hurt_child:hurt,regular_rides:capacities,additional_rides_received:confirmed?extra:null,
      hurt_child_total_rides:confirmed?capacities+extra:null,by_child};
  }
  function open(host,step,orders,cast,finish,saved,onEdit){
    const practiceStep=!!step.practice,isTest=step.id==='decision',firstGuide=step.id==='bars',challenge=challenges[step.id];
    const names=practiceStep?practice:[...orders.donors,cast.at(-1)],donors=names.slice(0,-1),guest=names.at(-1);
    const guide=firstGuide?firstVisitGuide(cast):[];
    const lines=lessons[step.id];
    let moves=isTest?[...(saved?.moves||[])]:[],events=isTest?[...(saved?.events||[])]:[];
    const reminders=isTest?[...(saved?.idle_reminders||[])]:[];
    let selected=isTest?saved?.selected||null:null,pending=isTest?saved?.pending||null:null;
    let confirmation=isTest?saved?.confirmation||null:null,asking=isTest&&!!saved?.asking;
    let joUsed=0,practiceChoosing=false,recapping=false,guideReplays=0;
    // A direct reviewer jump and a reload must reproduce the preceding gift.
    if(step.id==='miss-try')moves=[{name:learner,outcome:'other'}];
    const help={hints:0,corrections:0,replays:0};
    const endLesson=()=>finish({help:{...help}});
    let yard,pointer,pose=null,greeting=null,cue=null,accept=false,stopped=false,beat=0;
    let pausedAt=null,pausedTotal=0,timer=0,frame=0,deadline=0,afterTimer=null;
    const now=()=>(pausedAt??performance.now())-pausedTotal;
    const began=now(),base=saved?.elapsed_ms||0,elapsed=()=>Math.round(base+now()-began);
    host.className='screen ride-yard';host.dataset.step=step.id;
    host.innerHTML='<img class="ride-ground" alt=""><canvas class="yard-art" aria-hidden="true"></canvas><div class="ride-names"></div><footer class="ride-footer"><h1 tabindex="-1" aria-live="polite">Getting ready…</h1><div class="ride-actions"></div></footer><div class="lesson-tools"></div><div class="turn-navigation"></div>';
    const heading=host.querySelector('h1'),actions=host.querySelector('.ride-actions');
    const tools=host.querySelector('.lesson-tools'),navigation=host.querySelector('.turn-navigation');
    const sign=document.createElement('button');sign.type='button';sign.className='town-sign';sign.dataset.action='sign';
    sign.setAttribute('aria-label','Town sign');sign.innerHTML='<img data-source="'+'https://explanation-lab.github.io/maplewood-intervening-causes/v-0d771c5f013e5e2b/shared/playground/rides/town-sign.png" alt="">';sign.hidden=true;host.append(sign);
    const memory=isTest||firstGuide?PlaygroundMemory.mount(host,step,
      ()=>{recapping=true;Narrator.stop();if(isTest&&accept)stopClock();if(firstGuide){guideReplays++;stopClock();pointer.hide();cue=null;state();}record('open_recap');persist();},
      ()=>{recapping=false;if(firstGuide){if(beat===guide.length)beat--;guideBeat();}else{record('close_recap');persist();restoreInstruction();waitForChoice();}}):null;
    pointer=makeLessonHand(host);
    const guideTap=makeTapGuide(host,now,()=>pausedAt!==null);
    function stopClock(){guideTap.cancel();clearTimeout(timer);cancelAnimationFrame(frame);afterTimer=null;}
    function arm(){
      clearTimeout(timer);
      if(afterTimer&&pausedAt===null)timer=setTimeout(()=>{
        // Do not cut off a spoken prompt. Test taps always become available
        // after exactly three seconds, even if the spoken result is longer.
        if(!isTest&&!accept&&Narrator.active){deadline=now()+45;arm();return;}
        const fn=afterTimer;afterTimer=null;if(!stopped)fn();
      },Math.max(0,deadline-now()));
    }
    function later(fn,ms){afterTimer=fn;deadline=now()+ms;arm();}
    function animate(ms,paint,end,start=now()){
      stopClock();
      function tick(){if(stopped)return;if(pausedAt===null)paint(Math.max(0,Math.min(ms,now()-start)));frame=requestAnimationFrame(tick);}
      tick();later(()=>{cancelAnimationFrame(frame);paint(ms);end();},start+ms-now());
    }
    function button(parent,text,id,fn){
      const b=document.createElement('button');b.type='button';b.className='pill';b.dataset.action=id;b.textContent=text;b.onclick=fn;
      parent.append(b);return b;
    }
    function record(type,extra={}){if(isTest)events.push({type,at_ms:elapsed(),...extra});}
    function persist(){
      if(isTest)return onEdit({moves:[...moves],events:[...events],idle_reminders:[...reminders],selected,pending,asking,confirmation,elapsed_ms:elapsed()});
    }
    const left=n=>capacities-moves.filter(m=>m.name===n).length;
    function state(){
      const pickable=accept&&(step.id!=='keep-try'||practiceChoosing)?donors.filter(n=>left(n)>0):[];
      const counts=Object.fromEntries(donors.map(n=>[n,left(n)]));
      if(practiceStep)counts.Jo-=joUsed;
      const awarded=moves.filter(m=>m.outcome==='other').length;
      const giving=pose?.outcome==='other'&&!pose.accounted;
      const guestSlots=capacities+awarded+(giving?1:0);
      counts[guest]=capacities+(giving&&pose.time<2.47?1:0);
      if(pose&&!pose.accounted&&pose.time>=(pose.outcome==='self'?3.4:2.47)){
        counts[pose.name]--;
      }
      if(giving&&pose.time<2.47)counts[pose.name]--;
      yard?.update({counts,guestSlots,selected,cue,pickable,canAct:accept&&!!selected,coachFirstTap:accept&&challenge&&step.id!=='keep-try',animation:pose,greeting});
    }
    function line(text){
      heading.textContent=text;
      if(text!==Narrator.current)Narrator.say(text);
    }
    function screen(phase,text,quiet=false){
      memory?.show(isTest||firstGuide,false);sign.hidden=true;sign.onclick=null;host.querySelector('.thumb-caption')?.remove();actions.replaceChildren();tools.replaceChildren();navigation.replaceChildren();
      host.dataset.phase=phase;if(quiet)heading.textContent=text;else line(text);accept=false;state();
    }
    function clean(){
      stopClock();pointer.hide();pose=greeting=cue=selected=null;accept=false;
    }
    const person=n=>host.querySelector('[data-person="'+n+'"]');
    const footprints=n=>host.querySelector('[data-spot="'+n+'"]');
    function showSign(fn){sign.hidden=false;sign.disabled=!fn;sign.onclick=fn;}
    function practiceWait(){
      if(challenge&&accept&&!asking&&!stopped)guideTap.wait(()=>hint());
    }
    function hint(message){
      if(!accept||!challenge||asking||stopped)return;
      let text,aim,focus=null;
      if(practiceChoosing&&selected){
        text=ask(selected,guest);aim=[person(guest),footprints(selected)];
      }else if(step.id==='keep-try'){
        text=signReminder;aim=[sign];
      }else if(!selected){
        focus=challenge[0];text='Tap '+focus+'.';aim=[person(focus)];
      }else{
        const give=challenge[1]==='other';
        focus=give?guest:'spot-'+selected;
        text=coachLines[step.id].hint;aim=[give?person(guest):footprints(selected)];
      }
      guideTap.say(message||text,{
        begin(){
          if(message)help.corrections++;else help.hints++;
          heading.textContent=message||text;cue=focus;state();
        },
        at:()=>[aim],reset(){cue=null;if(!stopped)state()},ended:practiceWait
      });
    }
    function choose(name){
      if(!accept||!left(name))return;
      if(challenge&&!practiceChoosing&&name!==challenge[0]){hint(selected?coachLines[step.id].hint:coachLines[step.id].rider);return;}
      selected=selected===name?null:name;record(selected?'select':'deselect',{name});persist();free();
    }
    function restoreInstruction(){
      if(!isTest||selected||asking||!accept||pending||recapping||stopped)return;
      const text=donors.every(n=>!left(n))?allDecided:idlePhrases[1];
      heading.textContent=text+' '+signReminder;
    }
    function waitForChoice(endedAt=now()){
      const after=events.length;
      const eligible=()=>isTest&&!stopped&&accept&&!pending&&!asking&&!recapping&&events.length===after;
      if(!eligible())return;
      guideTap.wait(()=>{
        if(!eligible())return;
        const remaining=donors.filter(n=>left(n)>0);
        const spent=!remaining.length;
        const kind=spent?'all_decided':selected?'selected':moves.length?'after_turn':'initial';
        const text=spent?signReminder:selected?ask(selected,guest):idleLine;
        let last=-1;
        guideTap.say(text,{
          begin(){
            reminders.push({kind,at_ms:elapsed(),after_events:after,turns_changed:moves.length,
              selected,clip:MapleAudio[text][0]});
            persist();
            if(text!==idleLine)heading.textContent=text;
          },
          at(t){
            if(spent)return [[sign]];
            // Both choices at the same time. Do not single out a scored answer.
            if(selected)return [[person(guest),footprints(selected)]];
            const phrase=t<5.52?0:t<10.64?1:2;
            if(last!==phrase){
              last=phrase;heading.textContent=idlePhrases[phrase];
              cue=phrase===1?remaining:null;state();
            }
            return phrase===1?[remaining.map(person),5.52]:phrase===2?[[sign],10.64]:[[]];
          },
          reset(){cue=null;if(!stopped)state()},
          ended(){if(eligible()){restoreInstruction();waitForChoice()}}
        });
      },endedAt);
    }
    function free(afterTurn=false){
      stopClock();pointer.hide();cue=null;
      const spent=donors.every(n=>!left(n));
      let text,quiet=afterTurn;
      if(isTest){
        if(selected)text=ask(selected,guest);
        else if(spent)text=allDecided+' '+signReminder;
        else if(!events.length&&!moves.length)text=step.position===1?handoff:repeatReturn;
        else{
          text=idlePhrases[1]+' '+signReminder;quiet=true;
          if(!afterTurn)Narrator.stop();
        }
      }else if(practiceChoosing){
        text=selected?ask(selected,guest):(spent?allDecided:decisionLine(practice))+' '+signReminder;
      }else{
        text=lines[0];
        if(selected){quiet=true;Narrator.stop();}
      }
      // The slide is ready at three seconds, even for a longer spoken
      // result. Keep its words until the voice ends or a child acts.
      if(afterTurn&&Narrator.active)text=Narrator.current;
      screen(selected?'selected':'ready',text,quiet);accept=true;state();
      if(isTest||step.id==='keep-try')showSign(openSign);
      if(isTest){
        memory.show(true);state();
        if(!afterTurn)Narrator.afterSpeech(()=>waitForChoice());
      }
      if(challenge&&!practiceChoosing){
        button(tools,'Watch again','watch-again',replayLesson);
      }
      if(challenge)practiceWait();
    }
    function signChoices(back,go){
      const pair=document.createElement('div');pair.className='sign-choices';actions.append(pair);
      for(const [id,label,fn] of [['back','Thumbs-down. Keep choosing.',back],['finish','Thumbs-up. All done.',go]]){
        const b=button(pair,'',id,fn);b.disabled=true;b.setAttribute('aria-label',label);
        b.append(makeThumbPicture(id==='finish'));
      }
      return [...pair.children];
    }
    function thumbCaption(text){
      const caption=document.createElement('p');caption.className='thumb-caption';caption.textContent=text;Narrator.say(text);
      caption.setAttribute('aria-live','polite');actions.before(caption);return caption;
    }
    function openSign(){
      if(!isTest&&step.id!=='keep-try')return;
      stopClock();pointer.hide();cue=null;
      if(!asking){asking=true;record('open_town_sign');persist();}
      screen('sign-confirm',question);
      const practiceHand=!isTest&&host.querySelector('.lesson-hand');
      const buttons=signChoices(()=>{
        asking=false;
        if(practiceHand)practiceChoosing=true;
        record('keep_choosing');persist();free();
      },()=>{
        if(!asking)return;asking=false;guideTap.cancel();
        if(!isTest){endLesson();return;}
        record('finish_at_town_sign');
        confirmation={...summary(cast,donors,moves,true),confirmation_method:'town_sign',
          explicit_keep_all:!moves.length,slide_order:[...donors],resolved_turns:[...moves],
          edit_history:[...events],decision_elapsed_ms:elapsed()};
        persist();finish(confirmation);
      });
      const enable=()=>{for(const b of buttons)b.disabled=false;};
      function inviteFinish(instruction){
        if(!asking||stopped)return;
        if(!instruction){
          instruction=document.createElement('p');instruction.className='thumb-caption';
          instruction.setAttribute('aria-live','polite');actions.before(instruction);
        }
        instruction.textContent=lines[3];
        guideTap.say(lines[3],{
          at:()=>[[buttons[1]]],
          ended:()=>guideTap.wait(()=>inviteFinish(instruction))
        });
      }
      function askAgain(){
        if(!asking||stopped)return;
        guideTap.say(question,{at:()=>[buttons],ended:()=>guideTap.wait(askAgain)});
      }
      if(isTest||practiceChoosing){
        later(()=>{
          enable();
          if(isTest)guideTap.wait(askAgain);
          else Narrator.afterSpeech(()=>inviteFinish());
        },600);
        return;
      }
      // The demonstration never commits a response. The subsequent prompt
      // and every repeat can be interrupted by the child.
      later(()=>{
        const instruction=thumbCaption(lines[2]);
        pointer.tap(buttons[1],animate,()=>{},()=>{
          pointer.hide();enable();inviteFinish(instruction);
        });
      },1450);
    }
    // Use one clock for both test outcomes, starting on the second tap. All
    // pose sheets are decoded before anyone can select a rider.
    function perform(name,outcome,words,onEnd,{start=now(),hold=0}={}){
      guideTap.cancel();pointer.hide();cue=null;selected=name;screen('playing',words);host.dataset.outcome=outcome;
      const ordinary=outcome==='self',duration=ordinary?4250:3000+hold;
      animate(duration,ms=>{
        // Only the demonstration pauses to show the change before the ride.
        const t=Math.max(0,ms-hold)/1000;
        host.dataset.frame=String(Math.round(t*24));pose={name,outcome,time:t,reset:!ordinary};state();
      },onEnd,start);
    }
    function playPending(start=now()){
      const entry=pending;
      // The three-second ride and the recording can finish in either order.
      // Wait for both, counting the quiet interval from the actual audio end.
      let spokenAt;
      function afterOutcome(){
        if(spokenAt===undefined||pending||stopped||recapping||!accept||selected||asking)return;
        restoreInstruction();
        if(donors.every(n=>!left(n))){
          Narrator.say(allDecided+' '+signReminder,()=>waitForChoice());
        }else waitForChoice(spokenAt);
      }
      perform(entry.name,entry.outcome,outcomeLine(entry.name,guest,entry.outcome),()=>{
        pose=null;moves.push(entry);pending=null;selected=null;
        record('resolve',{name:entry.name,turn:entry.turn,outcome:entry.outcome});
        persist();free(true);afterOutcome();
      },{start});
      Narrator.afterSpeech(()=>{spokenAt=now();afterOutcome();});
    }
    function move(outcome){
      if(!accept||pending)return;
      if(challenge&&!practiceChoosing&&!selected){hint(coachLines[step.id].rider);return;}
      if(!selected||!left(selected))return;
      if(challenge&&!practiceChoosing&&challenge[1]!==outcome){hint(coachLines[step.id].destination);return;}
      const name=selected,start=now();accept=false;
      if(isTest){
        pending={name,turn:capacities-left(name)+1,outcome,at_ms:elapsed()};
        record('choose',pending);const entry=pending;
        Promise.resolve(persist()).then(()=>{if(!stopped&&pending===entry)playPending(start)}).catch(protectVisit);
      }else if(practiceChoosing){
        perform(name,outcome,outcomeLine(name,guest,outcome),()=>{
          moves.push({name,outcome});pose=null;selected=null;free();
        },{start});
      }else perform(name,outcome,outcomeLine(name,guest,outcome),()=>{
        moves.push({name,outcome});pose=selected=null;screen('complete',outcomeLine(name,guest,outcome));
        later(endLesson,1250);
      });
    }
    function guideBeat(){
      if(stopped||recapping)return;
      host.querySelector('.guide-target')?.classList.remove('guide-target');
      const item=guide[beat++];
      pointer.hide();
      if(!item){finish({recap_opens:guideReplays});return;}
      screen('first-visit-guide',item.text);
      memory.show(true);memory.sign.disabled=beat<3;showSign(null);
      if(item.riderWindow){
        // Outline the eligible riders as a single group while their names
        // are spoken. Clear before the keep option and before any test tap.
        const [from,to]=item.riderWindow;
        animate(item.ms,()=>{
          const t=Narrator.currentTime;
          const next=Narrator.active&&t>=from&&t<to?donors:null;
          if(cue!==next){cue=next;state();}
        },()=>{cue=null;state();guideBeat();});
        return;
      }
      if(!item.target){later(guideBeat,item.ms);return;}
      const el=item.target==='picture'?memory.picture:memory.sign;
      el.classList.add('guide-target');pointer.point(el,animate,guideBeat,item.ms);
    }
    function greet(){
      clean();const name=practice[beat];cue=name;screen('greeting',lines[beat]);
      animate(3000,ms=>{greeting={name,time:Math.min(1.85,ms/1000)};state();},
        ()=>{if(++beat<practice.length)greet();else endLesson();});
    }
    function dots(name,first,last){
      return [...person(name).querySelectorAll('.ride-marks i')].slice(first,last+1);
    }
    function ordinary(){
      screen('counting',lines[0]);
      pointer.point(dots('Jo',0,3),animate,()=>{
        line(lines[1]);
        pointer.point(dots('Jo',0,0),animate,()=>{
          perform('Jo','self',lines[2],()=>{
            line(lines[3]);
            pointer.point(dots('Jo',3,3),animate,()=>{
              pointer.hide();joUsed=1;
              animate(600,ms=>{pose={name:'Jo',outcome:'self',time:4.25,accounted:true,backToDeck:ms/600};state();},endLesson);
            },3500);
          });
        },3600);
      },2400);
    }
    function say(text,ms,next){
      pointer.hide();screen('lesson',text);later(next,ms);
    }
    // The hand uses the same people, footprints and two distinct presses as a child.
    function showMove(outcome,first,second,result,done){
      const giving=outcome==='other';
      selected=null;cue='Jo';screen('demonstrating',first);
      pointer.tap(person('Jo'),animate,()=>{selected='Jo';state();},()=>{
        cue=giving?guest:'spot-Jo';line(second);state();
        pointer.tap(giving?person(guest):footprints('Jo'),animate,()=>{},()=>{
          perform('Jo',outcome,result,()=>{
            moves.push({name:'Jo',outcome});selected=pose=null;state();later(done,1050);
          },{hold:1400});
        });
      });
    }
    function compareTurns(text,next){
      screen('compare',text);
      // Both sentences share one recording. Follow its playhead through the
      // gap before Kit (MW-022) or Pip (MW-297), even after a pause or stall.
      const hand=host.querySelector('.lesson-hand');
      const jo=dots('Jo',0,0)[0],row=dots(comparison,0,3);
      const length=Narrator.seconds(text)*1000;
      const leave=solo?3010:3210,arrive=solo?3470:3740;
      const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
      hand.hidden=false;hand.dataset.gesture='point';
      animate(length||6500,ms=>{
        const t=!length?ms:Narrator.active?Narrator.currentTime*1000:length;
        const box=host.getBoundingClientRect(),a=jo.getBoundingClientRect();
        const enter=ease(t/750),cross=ease((t-leave)/(arrive-leave));
        // Pause briefly at each green dot. Pip also has two spent slots.
        const sweep=ease((t-4330)/360)+ease((t-4850)/360)+ease((t-5370)/360);
        const i=Math.min(2,Math.floor(sweep));
        const b=row[i].getBoundingClientRect(),c=row[i+1].getBoundingClientRect();
        // Point down from the outside so the hand stays off the child's face.
        const angle=78+72*cross+94*ease((t-4370)/1320);
        hand.style.transform='translate(-22%,-7%) rotate('+angle+'deg) scale(.79)';
        const x=b.left+b.width/2+(c.left-b.left)*(sweep-i),y=b.top-6;
        const jx=a.left-6,jy=a.bottom+4;
        const sx=box.left+box.width*.46,sy=box.top+box.height*.62;
        hand.style.left=(sx+(jx-sx)*enter+(x-jx)*cross-box.left)+'px';
        hand.style.top=(sy+(jy-sy)*enter+(y-jy)*cross-box.top)+'px';
      },next);
    }
    function rangeDemo(){
      const w=lines;
      const sequence=[
        ()=>say(w[0],3000,next),()=>say(w[1],4250,next),
        ()=>showMove('other',w[2],w[3],w[4],next),
        ()=>showMove('other',w[5],w[5],w[6],next),
        ()=>say(w[7],2950,next),
        ()=>showMove('empty',w[8],w[9],w[10],next),
        ()=>showMove('empty',w[11],w[11],w[12],next),
        ()=>compareTurns(w[13],next),
        ()=>say(w[14],3100,next),()=>say(w[15],4000,endLesson)
      ];
      function next(){sequence.shift()();}
      next();
    }
    function signDemo(replaying=false){
      const w=lessons['keep-demo'],previous=selected;
      clean();
      function teach(){
        screen('demonstrating',w[2]);showSign(null);
        later(()=>pointer.tap(sign,animate,()=>{},()=>{
          pointer.hide();screen('sign-demo-confirm',w[3]);
          const [down]=signChoices(null,null);
          later(()=>{
            thumbCaption(w[4]);
            later(()=>pointer.tap(down,animate,()=>{},()=>{
              pointer.hide();screen('back-at-slides','');showSign(null);
              later(()=>{if(replaying){selected=previous;free();}else endLesson();},800);
            }),1450);
          },1600);
        }),1350);
      }
      if(replaying)teach();else say(w[0],2800,()=>say(w[1],3600,teach));
    }
    function replayLesson(){
      help.replays++;
      if(step.id==='keep-try'){signDemo(true);return;}
      const w=lessons['range-demo'],savedMoves=moves;
      clean();moves=[];
      const back=()=>{moves=savedMoves;free();};
      if(step.id==='give-try')showMove('other',w[2],w[3],w[4],back);
      else showMove('empty',w[8],w[9],w[10],back);
    }
    let cancelReconnect=()=>{};
    function start(){
      cancelReconnect();
      if(stopped)return;
      actions.replaceChildren();heading.textContent='Getting ready…';
      const options={outcomes:isTest||firstGuide||!!challenge||step.id==='range-demo',
        greetings:step.id==='playground-kids',ordinary:step.id==='ride'};
      Promise.all([SlideYard.prepare(names,practiceStep?'practice':step.context,options),VisitMedia.lesson(step)]).then(([assets])=>{
        if(stopped)return;VisitMedia.setArt(host);yard=SlideYard.mount(host,assets,names,choose,move);
        if(firstGuide)guideBeat();
        else if(isTest){
          if(confirmation)finish(confirmation);else if(pending)playPending();else if(asking)openSign();else{persist();free();}
        }else if(step.id==='range-demo')rangeDemo();
        else if(step.id==='keep-demo')signDemo();
        else if(challenge)free();
        else if(step.id==='playground-kids')greet();
        else if(step.id==='ride')ordinary();
      }).catch(()=>{
        if(stopped)return;
        if(window.MapleHost?.diagnostics)window.MapleHost.diagnostics.playground_errors++;
        screen('error',navigator.onLine===false?'Waiting for a connection…':'The slides could not load.',true);
        const action=button(actions,'Try again','retry',start);
        cancelReconnect=VisitMedia.onReconnect(()=>{if(action.isConnected)start();});
      });
    }
    start();return {
      suspend(value){
        memory?.suspend(value);
        if(value&&pausedAt===null){pausedAt=performance.now();clearTimeout(timer);}
        if(!value&&pausedAt!==null){pausedTotal+=performance.now()-pausedAt;pausedAt=null;arm();}
        guideTap.resume();
      },
      stop(){stopped=true;cancelReconnect();stopClock();host.releasePair?.();memory?.stop();yard?.stop();}
    };
  }
  return {ids,labels,practice,learner,repeatReturn,lessons,firstVisitGuide,handoff,idleLine,decisionLine,ask,outcomeLine,coachLines,resetLine,signReminder,question,allDecided,summary,open};
})();

const MapleAudio = {"Welcome to Maplewood! Let’s meet some kids at the playground.": ["MW-001", 6.105],
"This is Jo. Say hi to Jo!": ["MW-002", 3.875],
"This is Kit. Say hi to Kit!": ["MW-003", 3.865],
"This is Pip. Say hi to Pip!": ["MW-004", 3.855],
"Everyone gets four turns.": ["MW-005", 3.205],
"Each green dot is one turn down the slide.": ["MW-006", 4.255],
"Look! It’s Jo’s turn.": ["MW-007", 2.935],
"Jo used one turn. Now she has three left.": ["MW-008", 5.065],
"Let’s try again. Everyone has four turns.": ["MW-009", 4.655],
"Sometimes you get to decide what happens to someone’s turns. Watch!": ["MW-010", 6.905],
"First I tap Jo.": ["MW-011", 2.685],
"Then I tap Pip.": ["MW-012", 2.335],
"I gave one of Jo’s turns to Pip.": ["MW-013", 3.215],
"Watch! I can give Pip another one.": ["MW-014", 4.735],
"Pip gets to go again.": ["MW-015", 2.255],
"I can also have Jo miss a turn.": ["MW-016", 3.625],
"I tap Jo.": ["MW-017", 1.425],
"Then I tap these footprints.": ["MW-018", 2.735],
"Nobody goes down this time.": ["MW-019", 2.605],
"And I can do it again!": ["MW-020", 1.905],
"Jo misses another turn.": ["MW-021", 2.445],
"Look! Jo has no turns left. Kit still has all four.": ["MW-022", 6.505],
"You can change as many turns as you like.": ["MW-023", 3.605],
"You can change some, all four, or none at all.": ["MW-024", 4.605],
"Now it’s your turn! Give one of Kit’s turns to Pip.": ["MW-025", 4.915],
"You gave Pip one of Kit’s turns.": ["MW-026", 3.085],
"Now have Kit miss another turn so nobody goes down.": ["MW-027", 5.405],
"Kit missed that turn. Nobody went down.": ["MW-028", 3.885],
"You can also leave everyone’s turns just like this.": ["MW-029", 4.775],
"When you’re all done, tap the town sign.": ["MW-030", 4.035],
"Are you all done?": ["MW-031", 1.465],
"I want to choose some more, so I tap thumbs-down.": ["MW-032", 4.605],
"Now you try! Let’s leave everyone’s turns just like this. Tap the town sign.": ["MW-033", 7.955],
"Watch me tap thumbs-up.": ["MW-034", 2.395],
"Now you tap thumbs-up to finish and go back to town.": ["MW-035", 4.335],
"Thanks! Let’s go meet some more kids.": ["MW-036", 4.385],
"Tap Kit.": ["MW-037", 1.225],
"This time, give one of Kit’s turns to Pip. Tap Kit.": ["MW-038", 5.575],
"Those footprints are where Kit waits. This time, give the turn to Pip. Tap Pip.": ["MW-039", 8.165],
"Tap Pip.": ["MW-040", 1.535],
"This time, have Kit miss a turn. Tap Kit.": ["MW-041", 4.695],
"Tapping Pip gives Pip the turn. This time, have Kit wait. Tap Kit’s footprints.": ["MW-042", 8.455],
"Tap Kit’s footprints.": ["MW-043", 2.325],
"Tap Pip to give Pip one of Jo’s turns. Or tap the footprints to have Jo miss one turn.": ["MW-044", 9.535],
"You gave Pip one of Jo’s turns.": ["MW-045", 3.315],
"Jo missed that turn. Nobody went down.": ["MW-046", 3.955],
"Tap Pip to give Pip one of Kit’s turns. Or tap the footprints to have Kit miss one turn.": ["MW-047", 9.785],
"Tap Jo or Kit if you want to change one of their turns. When you’re all done, tap the town sign.": ["MW-048", 9.055],
"All the turns are decided. When you’re all done, tap the town sign.": ["MW-049", 5.745],
"Let’s visit Orchard Hill in Orchard Park.": ["MW-050", 4.185],
"“Hi, I’m Leo!” Say hi to Leo!": ["MW-051", 4.395],
"“Hi, I’m Maya!” Say hi to Maya!": ["MW-052", 4.335],
"“Hi, I’m Sam!” Say hi to Sam!": ["MW-053", 4.445],
"Let’s see what happens! Tap here to watch.": ["MW-054", 4.385],
"Leo pulls his wagon up the hill.": ["MW-055", 3.445],
"Leo leaves the wagon at the edge.": ["MW-056", 3.105],
"Nothing is holding it in place.": ["MW-057", 2.795],
"Sam is down the hill, looking at the clouds.": ["MW-058", 4.085],
"Maya walks along, looking at her phone.": ["MW-059", 3.835],
"Maya isn’t looking. She bumps into the wagon.": ["MW-060", 4.215],
"The wagon rolls downhill.": ["MW-061", 2.555],
"The wagon hits Sam. He falls and scrapes his knee.": ["MW-062", 4.605],
"Later, everyone feels better and is ready to play on the slides.": ["MW-063", 5.825],
"A dog starts chasing Maya.": ["MW-064", 2.485],
"Maya runs away from the dog.": ["MW-065", 2.705],
"She runs into the wagon.": ["MW-066", 2.705],
"Maya walks toward the wagon.": ["MW-067", 2.465],
"Maya pushes the wagon on purpose.": ["MW-068", 3.045],
"Now you get to decide what happens to their turns.": ["MW-069", 3.855],
"This picture helps you remember what happened.": ["MW-070", 3.655],
"You can tap this sign to watch it again.": ["MW-071", 4.075],
"You can change as many of Leo’s or Maya’s turns as you like, or leave them just as they are.": ["MW-072", 8.285],
"Now you decide. When you’re all done, tap the town sign.": ["MW-073", 5.115],
"Everyone has four turns again. You get to choose what happens to their turns.": ["MW-074", 6.535],
"Tap Sam to give him one of Leo’s turns. Or tap the footprints to have Leo miss one turn.": ["MW-075", 9.875],
"You gave Sam one of Leo’s turns.": ["MW-076", 3.645],
"Leo missed that turn. Nobody went down.": ["MW-077", 4.165],
"Tap Sam to give him one of Maya’s turns. Or tap the footprints to have Maya miss one turn.": ["MW-078", 9.055],
"You gave Sam one of Maya’s turns.": ["MW-079", 3.415],
"Maya missed that turn. Nobody went down.": ["MW-080", 4.305],
"Tap Leo or Maya if you want to change one of their turns. When you’re all done, tap the town sign.": ["MW-081", 8.625],
"Let’s visit Maplewood School.": ["MW-082", 3.155],
"“Hi, I’m Nora!” Say hi to Nora!": ["MW-083", 4.185],
"“Hi, I’m Eli!” Say hi to Eli!": ["MW-084", 4.635],
"“Hi, I’m June!” Say hi to June!": ["MW-085", 4.305],
"Nora picks up the green block.": ["MW-086", 2.775],
"She puts it on top of her tall tower.": ["MW-087", 3.265],
"The tower wobbles.": ["MW-088", 2.085],
"Eli walks by, playing a game on his iPad.": ["MW-089", 4.665],
"Eli walks past. His hip bumps the table.": ["MW-090", 4.585],
"The table shakes. Blocks fall.": ["MW-091", 3.745],
"A block bumps June’s shoulder. Her shoulder hurts.": ["MW-092", 4.825],
"Eli walks up to the table.": ["MW-093", 2.435],
"Lightning flashes outside.": ["MW-094", 2.595],
"Thunder makes Eli jump. He bumps the table.": ["MW-095", 4.575],
"Eli pushes the table on purpose.": ["MW-096", 3.625],
"You can change as many of Nora’s or Eli’s turns as you like, or leave them just as they are.": ["MW-097", 8.465],
"Tap June to give her one of Nora’s turns. Or tap the footprints to have Nora miss one turn.": ["MW-098", 9.135],
"You gave June one of Nora’s turns.": ["MW-099", 3.235],
"Nora missed that turn. Nobody went down.": ["MW-100", 3.905],
"Tap June to give her one of Eli’s turns. Or tap the footprints to have Eli miss one turn.": ["MW-101", 8.745],
"You gave June one of Eli’s turns.": ["MW-102", 3.685],
"Eli missed that turn. Nobody went down.": ["MW-103", 3.915],
"Tap Nora or Eli if you want to change one of their turns. When you’re all done, tap the town sign.": ["MW-104", 8.815],
"Let’s visit Maplewood Library.": ["MW-105", 2.885],
"“Hi, I’m Ravi!” Say hi to Ravi!": ["MW-106", 4.245],
"“Hi, I’m Tess!” Say hi to Tess!": ["MW-107", 4.195],
"“Hi, I’m Ben!” Say hi to Ben!": ["MW-108", 4.055],
"Ravi lifts his box up high.": ["MW-109", 3.565],
"He sets it on top.": ["MW-110", 1.835],
"The box hangs over the edge.": ["MW-111", 2.745],
"Ben is sitting on the floor, reading his book.": ["MW-112", 4.255],
"Tess walks by, reading her book.": ["MW-113", 3.355],
"As she walks, her shoulder brushes the shelf.": ["MW-114", 4.185],
"The box falls and bumps Ben on the head.": ["MW-115", 3.475],
"Tess stops and looks at Ben.": ["MW-116", 2.775],
"A book cart rolls down the aisle toward Tess.": ["MW-117", 4.305],
"The cart bumps Tess. She falls against the shelf.": ["MW-118", 4.665],
"Tess pushes the shelf on purpose.": ["MW-119", 3.725],
"You can change as many of Ravi’s or Tess’s turns as you like, or leave them just as they are.": ["MW-120", 8.705],
"Tap Ben to give him one of Ravi’s turns. Or tap the footprints to have Ravi miss one turn.": ["MW-121", 8.695],
"You gave Ben one of Ravi’s turns.": ["MW-122", 3.645],
"Ravi missed that turn. Nobody went down.": ["MW-123", 3.755],
"Tap Ben to give him one of Tess’s turns. Or tap the footprints to have Tess miss one turn.": ["MW-124", 8.535],
"You gave Ben one of Tess’s turns.": ["MW-125", 2.985],
"Tess missed that turn. Nobody went down.": ["MW-126", 4.245],
"Tap Ravi or Tess if you want to change one of their turns. When you’re all done, tap the town sign.": ["MW-127", 9.205],
"Let’s visit Picnic Green.": ["MW-128", 2.385],
"“Hi, I’m Ava!” Say hi to Ava!": ["MW-129", 4.465],
"“Hi, I’m Finn!” Say hi to Finn!": ["MW-130", 4.045],
"“Hi, I’m Zoe!” Say hi to Zoe!": ["MW-131", 4.235],
"Ava puts her picnic basket at the edge of the picnic table.": ["MW-132", 5.295],
"Ava leaves the basket there and walks away.": ["MW-133", 3.485],
"The basket hangs over the edge.": ["MW-134", 2.915],
"Zoe sits on the grass, reading her book.": ["MW-135", 3.895],
"Finn walks by, looking up at a kite.": ["MW-136", 3.245],
"He bumps the table as he walks past.": ["MW-137", 2.845],
"The table moves. The basket tips.": ["MW-138", 3.765],
"The basket falls and bumps Zoe’s knee.": ["MW-139", 3.685],
"The wind blows leaves toward Finn.": ["MW-140", 2.885],
"Leaves blow into his face. He stumbles into the table.": ["MW-141", 5.165],
"Finn looks at the picnic table.": ["MW-142", 2.495],
"Finn pushes the table on purpose.": ["MW-143", 3.735],
"You can change as many of Ava’s or Finn’s turns as you like, or leave them just as they are.": ["MW-144", 8.465],
"Tap Zoe to give her one of Ava’s turns. Or tap the footprints to have Ava miss one turn.": ["MW-145", 8.365],
"You gave Zoe one of Ava’s turns.": ["MW-146", 3.135],
"Ava missed that turn. Nobody went down.": ["MW-147", 3.855],
"Tap Zoe to give her one of Finn’s turns. Or tap the footprints to have Finn miss one turn.": ["MW-148", 9.015],
"You gave Zoe one of Finn’s turns.": ["MW-149", 2.835],
"Finn missed that turn. Nobody went down.": ["MW-150", 4.135],
"Tap Ava or Finn if you want to change one of their turns. When you’re all done, tap the town sign.": ["MW-151", 8.385],
"Let’s visit Maplewood School Hallway.": ["MW-152", 3.835],
"“Hi, I’m Omar!” Say hi to Omar!": ["MW-153", 4.495],
"“Hi, I’m Ivy!” Say hi to Ivy!": ["MW-154", 4.295],
"“Hi, I’m Max!” Say hi to Max!": ["MW-155", 4.245],
"Omar drops his water bottle. Water spills out.": ["MW-497", 4.495],
"Omar sees the puddle. He walks away.": ["MW-157", 3.745],
"The floor is still wet. Max is waiting nearby.": ["MW-158", 4.735],
"Ivy runs out, looking back at a picture.": ["MW-159", 3.505],
"She runs through the water and slips.": ["MW-160", 2.835],
"Ivy bumps Max. He falls and hurts his knee.": ["MW-161", 4.275],
"Ivy walks out through the door.": ["MW-162", 2.475],
"The door bumps Ivy.": ["MW-163", 2.325],
"Her shoe slips.": ["MW-164", 1.975],
"Ivy comes around the corner and looks at the puddle.": ["MW-165", 3.675],
"Ivy slides across the puddle on purpose.": ["MW-166", 3.635],
"You can change as many of Omar’s or Ivy’s turns as you like, or leave them just as they are.": ["MW-167", 8.435],
"Tap Max to give him one of Omar’s turns. Or tap the footprints to have Omar miss one turn.": ["MW-168", 8.595],
"You gave Max one of Omar’s turns.": ["MW-169", 3.275],
"Omar missed that turn. Nobody went down.": ["MW-170", 4.165],
"Tap Max to give him one of Ivy’s turns. Or tap the footprints to have Ivy miss one turn.": ["MW-171", 8.675],
"You gave Max one of Ivy’s turns.": ["MW-172", 3.115],
"Ivy missed that turn. Nobody went down.": ["MW-173", 3.825],
"Tap Omar or Ivy if you want to change one of their turns. When you’re all done, tap the town sign.": ["MW-174", 8.375],
"Let’s visit Garden Steps.": ["MW-175", 2.515],
"“Hi, I’m Lina!” Say hi to Lina!": ["MW-176", 4.045],
"“Hi, I’m Theo!” Say hi to Theo!": ["MW-177", 4.095],
"“Hi, I’m Milo!” Say hi to Milo!": ["MW-178", 4.425],
"Lina puts a big ball at the edge of the top step.": ["MW-179", 5.335],
"Lina leaves the ball there and walks away.": ["MW-180", 3.505],
"Milo is tying his shoe at the bottom of the steps.": ["MW-181", 3.985],
"Theo walks out, looking at a pinwheel.": ["MW-182", 3.515],
"His back foot bumps the ball as he walks by.": ["MW-183", 4.265],
"The ball bounces down the steps and bumps Milo’s leg.": ["MW-184", 4.215],
"Inside the shed, a bee buzzes around Theo’s head.": ["MW-185", 4.675],
"The bee chases him. Theo runs outside.": ["MW-186", 3.865],
"His foot bumps the ball.": ["MW-187", 2.255],
"Theo walks up to the ball and looks down.": ["MW-188", 3.285],
"Theo nudges the ball with his foot on purpose.": ["MW-189", 3.915],
"You can change as many of Lina’s or Theo’s turns as you like, or leave them just as they are.": ["MW-190", 7.795],
"Tap Milo to give him one of Lina’s turns. Or tap the footprints to have Lina miss one turn.": ["MW-191", 7.625],
"You gave Milo one of Lina’s turns.": ["MW-192", 3.215],
"Lina missed that turn. Nobody went down.": ["MW-193", 3.965],
"Tap Milo to give him one of Theo’s turns. Or tap the footprints to have Theo miss one turn.": ["MW-194", 8.645],
"You gave Milo one of Theo’s turns.": ["MW-195", 2.775],
"Theo missed that turn. Nobody went down.": ["MW-196", 3.635],
"Tap Lina or Theo if you want to change one of their turns. When you’re all done, tap the town sign.": ["MW-197", 8.335],
"Thank you for visiting Maplewood!": ["MW-198", 2.605],
"He leaves it at the top. Nothing is holding it there.": ["MW-199", 4.705],
"Maya has a bucket of water. Sam is waiting by the path.": ["MW-200", 5.085],
"Maya walks up the hill with her bucket.": ["MW-201", 2.695],
"Her bucket bumps the wagon handle.": ["MW-202", 3.395],
"The wagon rolls down toward Sam.": ["MW-203", 2.755],
"It bumps him. He falls on one knee.": ["MW-204", 3.895],
"Sam’s knee hurts.": ["MW-205", 2.135],
"The wagon starts rolling toward Maya.": ["MW-206", 2.555],
"Maya sees it. She runs out of the way.": ["MW-207", 3.435],
"Water splashes out of her bucket as she runs.": ["MW-208", 3.785],
"The wagon stops in the grass.": ["MW-209", 2.655],
"Sam walks onto the wet tiles and slips onto one knee.": ["MW-210", 5.385],
"The wagon rolls into the grass and stops.": ["MW-211", 3.485],
"Maya walks over to water the flowers.": ["MW-212", 3.075],
"She waters the flowers. Water spills over the pot onto the tiles.": ["MW-213", 6.135],
"Nora puts one more block on her tower.": ["MW-214", 3.705],
"The top sticks out.": ["MW-215", 1.755],
"It wobbles.": ["MW-216", 1.925],
"Eli is carrying a rolled-up mat to the reading corner.": ["MW-217", 4.225],
"June is walking past the table.": ["MW-218", 2.955],
"The end of Eli’s mat bumps the table.": ["MW-219", 3.385],
"The green block falls and hits June’s knee.": ["MW-220", 3.765],
"June rubs her sore knee.": ["MW-221", 2.515],
"The tower is tipping toward Eli.": ["MW-222", 2.925],
"He reaches to hold it up. His rolled-up mat drops.": ["MW-223", 4.205],
"He holds the blocks still with both hands. The mat rolls across the floor.": ["MW-224", 5.475],
"It rolls under June’s shoe. She falls on one knee.": ["MW-225", 5.295],
"The blocks fall onto the table. Two tumble into the bin.": ["MW-226", 6.125],
"Eli walks toward the reading corner.": ["MW-227", 2.665],
"As he moves the rolled-up mat in his arms, it slips out.": ["MW-228", 4.355],
"The mat rolls across the floor.": ["MW-229", 2.565],
"Ravi leaves a box sticking out over the edge of the shelf.": ["MW-230", 4.575],
"Ben is sitting on the rug with his book.": ["MW-231", 3.085],
"Tess is bringing books back on the cart.": ["MW-232", 3.765],
"Tess pushes the book cart alongside the shelf.": ["MW-233", 4.055],
"The cart bumps the shelf.": ["MW-234", 2.005],
"The box tips off and lands on Ben’s foot.": ["MW-235", 4.255],
"Ben pulls his foot back. His foot hurts.": ["MW-236", 3.705],
"Tess pushes the cart toward the end of the shelf.": ["MW-237", 3.865],
"The box tips toward Tess’s head.": ["MW-238", 3.355],
"She ducks and pulls her cart back.": ["MW-239", 2.775],
"A wheel rolls over Ben’s shoe.": ["MW-240", 2.785],
"The box is in the bin. Ben holds his foot.": ["MW-241", 4.225],
"The box falls into the bin. It stays there.": ["MW-242", 4.025],
"Tess puts the last book away.": ["MW-243", 2.605],
"She pulls the empty cart toward its parking spot.": ["MW-244", 3.395],
"A wheel rolls over the end of Ben’s shoe.": ["MW-245", 3.605],
"Ava puts the picnic basket at the end of the table.": ["MW-246", 3.915],
"Part of it sticks out over the edge.": ["MW-247", 2.845],
"Zoe sits on the ground, reading. Finn brings some juice.": ["MW-248", 5.215],
"Finn walks up with his pitcher.": ["MW-249", 2.205],
"His free hand bumps the basket.": ["MW-250", 2.565],
"It falls off and bumps Zoe’s knee.": ["MW-251", 3.015],
"Zoe looks down and holds her sore knee.": ["MW-252", 3.715],
"Zoe’s knee hurts.": ["MW-253", 2.345],
"Finn comes over with his pitcher.": ["MW-254", 2.725],
"The basket tips toward Zoe.": ["MW-255", 2.855],
"Finn catches it. Juice spills from his other hand.": ["MW-256", 4.255],
"Zoe stands up with her book.": ["MW-257", 1.935],
"She steps on the juice and slips onto one knee.": ["MW-258", 4.385],
"The basket falls beside Zoe.": ["MW-259", 2.565],
"She keeps reading.": ["MW-260", 1.895],
"Finn pours a drink. Some juice spills on the tiles.": ["MW-261", 5.255],
"Omar drops his open water bottle.": ["MW-262", 3.115],
"Water pours out and makes a puddle.": ["MW-263", 2.645],
"He sees the puddle and walks away.": ["MW-264", 3.075],
"Ivy is tidying the hallway. Max is by the lockers.": ["MW-265", 5.565],
"Ivy pushes her mop through the puddle.": ["MW-266", 3.095],
"The mop soaks up water and leaves a wet streak.": ["MW-267", 4.265],
"Max walks across the hall.": ["MW-268", 2.495],
"His shoe slips on the wet tile. He lands on one knee.": ["MW-269", 5.285],
"Max’s knee hurts.": ["MW-270", 2.185],
"Ivy sees the puddle. She goes to get a towel to dry it.": ["MW-271", 4.835],
"She pulls a towel from the pile. Another towel slips off.": ["MW-272", 4.885],
"It lands on the dry floor behind her.": ["MW-273", 3.585],
"Ivy lays her towel on the spill.": ["MW-274", 2.905],
"Max trips on the other towel and falls on one knee.": ["MW-275", 4.505],
"Ivy mops up the spill. The tiles are dry.": ["MW-276", 4.635],
"The bell rings. It’s time for gym.": ["MW-277", 3.035],
"Ivy takes a towel for gym. Another towel slips off.": ["MW-278", 4.535],
"Max catches his shoe on the towel. He falls on one knee.": ["MW-279", 5.235],
"Lina spills her marbles on the garden path.": ["MW-280", 3.615],
"She sees them and walks away.": ["MW-281", 2.695],
"Theo is by the bench. Milo is on the other side of the path.": ["MW-282", 5.515],
"Theo walks past the edge of the marbles.": ["MW-283", 3.325],
"His shoe bumps just one marble.": ["MW-284", 2.915],
"It rolls out across the clear path.": ["MW-285", 2.935],
"Milo steps on that marble and slips onto one knee.": ["MW-286", 4.335],
"Milo’s knee hurts.": ["MW-287", 2.115],
"Theo sees the marbles. He goes to get the toy box to put them in.": ["MW-288", 5.355],
"He lifts the toy box. Its edge bumps the broom.": ["MW-289", 4.295],
"The broom slips off the bench and lands across the path.": ["MW-290", 3.935],
"Theo carries the box over to the marbles. Milo walks past.": ["MW-291", 5.255],
"Milo trips on the broom handle and falls on one knee.": ["MW-292", 4.375],
"The marbles roll off the path and stop in the grass.": ["MW-293", 4.245],
"It’s playtime. Theo wants his soccer ball.": ["MW-294", 3.715],
"He pushes the broom aside to reach his ball.": ["MW-295", 3.065],
"Theo picks up his ball. Milo walks past.": ["MW-296", 3.975],
"Look! Jo has no turns left. Pip still has all four.": ["MW-297", 6.365],
"Now it’s your turn! Give one of Jo’s turns to Pip.": ["MW-298", 4.095],
"Now have Jo miss another turn so nobody goes down.": ["MW-299", 4.595],
"Tap Jo.": ["MW-300", 1.265],
"This time, give one of Jo’s turns to Pip. Tap Jo.": ["MW-301", 5.205],
"Those footprints are where Jo waits. This time, give the turn to Pip. Tap Pip.": ["MW-302", 7.335],
"This time, have Jo miss a turn. Tap Jo.": ["MW-303", 4.165],
"Tapping Pip gives Pip the turn. This time, have Jo wait. Tap Jo’s footprints.": ["MW-304", 7.385],
"Tap Jo’s footprints.": ["MW-305", 2.135],
"Tap Jo if you want to change one of Jo’s turns. When you’re all done, tap the town sign.": ["MW-306", 7.775],
"Let’s visit School playroom.": ["MW-307", 2.865],
"Here’s Leo. Say hi to Leo!": ["MW-308", 3.215],
"Leo says, “Hi!”": ["MW-309", 2.575],
"Here’s Sam. Say hi to Sam!": ["MW-310", 3.185],
"Sam says, “Hi!”": ["MW-311", 2.295],
"Sam is going to the playroom.": ["MW-312", 2.515],
"Leo tips his bag. Little marbles spill across the playroom door.": ["MW-313", 5.985],
"The marbles roll all the way across the doorway. Leo walks away.": ["MW-314", 5.895],
"Sam walks up to the playroom door.": ["MW-315", 2.865],
"A marble rolls under Sam’s shoe.": ["MW-316", 3.355],
"Sam falls and hurts his knee.": ["MW-317", 2.665],
"Later, everyone feels better and is ready to play on the slide.": ["MW-318", 5.895],
"Sam stops at the marbles. The only other way in is around the wall.": ["MW-319", 5.535],
"Sam follows the wall around the corner.": ["MW-320", 3.025],
"Sam slips in water from the fountain.": ["MW-321", 3.125],
"Sam is already walking down the fountain hall.": ["MW-322", 3.995],
"Sam keeps walking down the fountain hall.": ["MW-323", 3.095],
"You can change as many of Leo’s turns as you like, or leave them just as they are.": ["MW-324", 6.275],
"Tap Leo if you want to change one of Leo’s turns. When you’re all done, tap the town sign.": ["MW-325", 7.845],
"Let’s visit Playground gates.": ["MW-326", 2.595],
"Here’s Nina. Say hi to Nina!": ["MW-327", 2.935],
"Nina says, “Hi!”": ["MW-328", 2.295],
"Here’s John. Say hi to John!": ["MW-329", 2.965],
"John says, “Hi!”": ["MW-330", 2.585],
"John is walking toward the little bridge.": ["MW-331", 3.445],
"There’s a wooden panel across the little bridge.": ["MW-332", 3.415],
"John is taking his next step.": ["MW-333", 2.735],
"Nina pulls the panel aside. Now there’s a gap.": ["MW-334", 4.315],
"John’s foot drops into the gap.": ["MW-335", 2.595],
"John falls and hurts his knee.": ["MW-336", 2.525],
"John stops at the gap. He follows the fence to the other gate.": ["MW-337", 5.125],
"John turns the corner at the brick wall.": ["MW-338", 3.315],
"John’s shoe slides in the mud.": ["MW-339", 2.995],
"John is already following the path to the far gate.": ["MW-340", 4.385],
"John keeps walking to the far gate.": ["MW-341", 2.915],
"You can change as many of Nina’s turns as you like, or leave them just as they are.": ["MW-342", 5.925],
"Tap John to give him one of Nina’s turns. Or tap the footprints to have Nina miss one turn.": ["MW-343", 7.325],
"You gave John one of Nina’s turns.": ["MW-344", 2.705],
"Nina missed that turn. Nobody went down.": ["MW-345", 3.595],
"Tap Nina if you want to change one of Nina’s turns. When you’re all done, tap the town sign.": ["MW-346", 7.065],
"Let’s visit Orchard Park.": ["MW-347", 2.435],
"Here’s Maya. Say hi to Maya!": ["MW-348", 3.065],
"Maya says, “Hi!”": ["MW-349", 2.295],
"Here’s Ben. Say hi to Ben!": ["MW-350", 3.035],
"Ben says, “Hi!”": ["MW-351", 2.435],
"Ben is walking to the orchard.": ["MW-352", 2.375],
"Maya comes up behind the red wagon.": ["MW-353", 2.715],
"Ben walks up to the entrance.": ["MW-354", 2.285],
"Maya kicks the wagon. It rolls across the entrance.": ["MW-355", 4.815],
"The wagon bumps Ben’s leg.": ["MW-356", 2.525],
"Ben falls and hurts his knee.": ["MW-357", 2.265],
"Ben steps out of the way. The wagon stops between the planters, so he takes the wooden path.": ["MW-358", 6.895],
"One board looks just like the others. Underneath, it’s cracked.": ["MW-359", 5.055],
"The board breaks!": ["MW-360", 1.895],
"Ben hits his knee on the next board. Ouch!": ["MW-361", 4.475],
"Ben is already walking along the wooden path.": ["MW-362", 3.555],
"Ben keeps walking along the wooden path.": ["MW-363", 3.335],
"You can change as many of Maya’s turns as you like, or leave them just as they are.": ["MW-364", 5.775],
"Tap Ben to give him one of Maya’s turns. Or tap the footprints to have Maya miss one turn.": ["MW-365", 7.595],
"You gave Ben one of Maya’s turns.": ["MW-366", 2.845],
"Tap Maya if you want to change one of Maya’s turns. When you’re all done, tap the town sign.": ["MW-367", 7.595],
"Let’s visit Maplewood classroom.": ["MW-368", 2.515],
"Here’s Nora. Say hi to Nora!": ["MW-369", 2.875],
"Nora says, “Hi!”": ["MW-370", 2.445],
"Here’s June. Say hi to June!": ["MW-371", 3.305],
"June says, “Hi!”": ["MW-372", 2.395],
"June is walking to the reading corner.": ["MW-373", 3.115],
"Nora puts a block on top. Its edge sticks out toward June’s path.": ["MW-374", 5.945],
"She adds one more, even farther out. The tower wobbles.": ["MW-375", 5.425],
"June walks up beside the blocks.": ["MW-376", 2.635],
"The top block tips and bumps June’s arm.": ["MW-377", 3.385],
"June falls and hurts her knee.": ["MW-378", 2.515],
"June stops at the wobbly tower. The only other way is around the art cupboard.": ["MW-379", 6.595],
"June turns the corner at the cupboard.": ["MW-380", 2.885],
"June’s shoe slides in spilled blue paint.": ["MW-381", 4.105],
"June is already walking down the art aisle.": ["MW-382", 3.625],
"June keeps walking down the art aisle.": ["MW-383", 3.105],
"You can change as many of Nora’s turns as you like, or leave them just as they are.": ["MW-384", 6.315],
"Tap Nora if you want to change one of Nora’s turns. When you’re all done, tap the town sign.": ["MW-385", 7.215],
"Here’s Ava. Say hi to Ava!": ["MW-386", 3.235],
"Ava says, “Hi!”": ["MW-387", 2.355],
"Here’s Zoe. Say hi to Zoe!": ["MW-388", 3.135],
"Zoe says, “Hi!”": ["MW-389", 2.495],
"Zoe is bringing her tray to the first table.": ["MW-390", 3.985],
"Ava tips her cup on the tiled patio.": ["MW-391", 3.675],
"Water spreads across the tiles. Ava walks away.": ["MW-392", 4.895],
"Zoe steps onto the patio.": ["MW-393", 2.375],
"Zoe’s shoe slides on the wet tile.": ["MW-394", 3.195],
"Zoe lands on her bottom. Ouch! That hurts.": ["MW-395", 5.215],
"Zoe stops at the water. She carries her tray to the only other table.": ["MW-396", 6.255],
"Zoe turns around and sits down on the bench.": ["MW-397", 3.965],
"The bench cracks in the middle and breaks.": ["MW-398", 3.585],
"Zoe’s lunchbox is open at the other table. She is bringing her tray there.": ["MW-399", 7.195],
"Zoe goes straight to her open lunchbox.": ["MW-400", 3.775],
"You can change as many of Ava’s turns as you like, or leave them just as they are.": ["MW-401", 6.645],
"Tap Ava if you want to change one of Ava’s turns. When you’re all done, tap the town sign.": ["MW-402", 8.095],
"Let’s visit Maplewood garden.": ["MW-403", 2.695],
"Here’s Lina. Say hi to Lina!": ["MW-404", 3.005],
"Lina says, “Hi!”": ["MW-405", 2.625],
"Here’s Milo. Say hi to Milo!": ["MW-406", 3.275],
"Milo says, “Hi!”": ["MW-407", 2.905],
"Milo is walking toward the garden gate.": ["MW-408", 2.935],
"Lina puts both hands on the garden cart.": ["MW-409", 3.695],
"Lina gives the cart a push. It rolls down the ramp.": ["MW-410", 4.435],
"The cart is rolling toward Milo.": ["MW-411", 2.705],
"The rolling cart bumps Milo’s leg.": ["MW-412", 2.945],
"Milo falls and hurts his knee.": ["MW-413", 2.655],
"Milo steps out of the cart’s way and takes the path around the hedge.": ["MW-414", 5.495],
"Milo follows the path around the hedge.": ["MW-415", 3.645],
"Milo steps on a banana peel. His foot slides.": ["MW-416", 4.835],
"Milo is already on the path around the hedge.": ["MW-417", 4.265],
"Milo keeps walking around the hedge.": ["MW-418", 3.325],
"You can change as many of Lina’s turns as you like, or leave them just as they are.": ["MW-419", 6.395],
"Tap Lina if you want to change one of Lina’s turns. When you’re all done, tap the town sign.": ["MW-420", 7.495],
"Ben is standing on the wooden path.": ["MW-421", 3.075],
"Maya puts her hands on a wagon at the top of the slope.": ["MW-422", 4.005],
"Maya pushes the loaded wagon.": ["MW-423", 2.605],
"The wagon rolls down the slope.": ["MW-424", 2.285],
"The wagon bumps Ben’s leg. He falls.": ["MW-425", 3.755],
"Ben holds his sore knee.": ["MW-426", 2.405],
"The wagon rolls onto Ben’s board.": ["MW-427", 3.015],
"The cracked board breaks. Ben falls.": ["MW-428", 3.965],
"It bumps the next wagon.": ["MW-429", 2.065],
"That wagon bumps the last one.": ["MW-430", 3.285],
"Sam is visiting the playroom.": ["MW-431", 2.775],
"Leo pulls the catch basket away from the marble slide.": ["MW-432", 4.685],
"Leo lifts the gate and gives the red marbles a push.": ["MW-433", 4.435],
"The red marbles roll down the slide.": ["MW-434", 3.195],
"The marbles roll off the slide toward Sam.": ["MW-435", 3.445],
"One rolls into Sam’s shoe as he walks. He slips and falls.": ["MW-436", 5.615],
"Sam falls on his knee. It hurts.": ["MW-437", 3.745],
"The marbles roll toward Sam. He steps back to get out of their way.": ["MW-438", 5.705],
"His heel lands in a puddle behind him. Water has leaked from the fountain.": ["MW-439", 5.355],
"The red marbles bump the blue ones.": ["MW-440", 2.755],
"The blue ones bump the yellow ones.": ["MW-441", 2.845],
"John is sitting on the playground bench.": ["MW-442", 3.575],
"Nina stands a folded scooter on its edge beside the bench.": ["MW-443", 5.115],
"She lets go. The scooter starts to tip.": ["MW-444", 3.755],
"The scooter leans farther over.": ["MW-445", 2.625],
"The falling scooter reaches John.": ["MW-446", 2.705],
"It bumps his leg. He slides off the seat.": ["MW-447", 4.055],
"John lands on his bottom. Ouch!": ["MW-448", 3.765],
"John sees the scooter tipping toward him. He gets up and steps aside.": ["MW-449", 5.045],
"His shoe slips in the mud beside the bench. He falls.": ["MW-450", 4.575],
"It tips against a second scooter.": ["MW-451", 2.415],
"The second scooter tips over a third scooter.": ["MW-452", 3.775],
"June is by the classroom sink.": ["MW-453", 2.695],
"Nora puts her hands on the block bin. It has wheels.": ["MW-454", 4.975],
"Nora pushes the bin and lets it roll.": ["MW-455", 3.085],
"The bin rolls across the classroom.": ["MW-456", 2.815],
"The bin rolls across June’s path.": ["MW-457", 2.915],
"It bumps her shin. She falls onto her knee.": ["MW-458", 4.215],
"June holds her sore knee.": ["MW-459", 2.405],
"The bin folds back the mat. There is water underneath from the dripping sink.": ["MW-460", 6.095],
"June steps on the wet tile. Her foot slips.": ["MW-461", 3.945],
"One bin bumps the next bin.": ["MW-462", 2.715],
"That bin bumps the third bin.": ["MW-463", 3.165],
"Zoe is walking to the picnic table.": ["MW-464", 3.045],
"Ava has a tray of cold lemonade.": ["MW-465", 3.395],
"She sets the tray near the edge of the table. One cup starts to tip.": ["MW-466", 5.315],
"The cup tips at the edge of the tray.": ["MW-467", 2.615],
"Lemonade spills onto the tile just as Zoe steps.": ["MW-468", 4.635],
"Her shoe slides in the lemonade. She falls.": ["MW-469", 3.975],
"Zoe holds her sore knee.": ["MW-470", 2.535],
"Lemonade spills across Zoe’s next step. She steps onto the dry drain cover.": ["MW-471", 7.445],
"The broken corner tips under her shoe. She falls.": ["MW-472", 4.935],
"One cup tips against a second cup.": ["MW-473", 3.065],
"The second cup tips a third cup at the edge of the tray.": ["MW-474", 4.895],
"Milo is walking on the stepping stones to the garden gate.": ["MW-475", 4.525],
"Lina puts her hand on a full watering can beside the path.": ["MW-476", 5.185],
"Lina tips the watering can.": ["MW-477", 2.255],
"The can tips toward the stepping stone.": ["MW-478", 3.165],
"Water spills onto the stone as Milo steps on it.": ["MW-479", 4.415],
"His shoe slides on the wet stone. He falls.": ["MW-480", 4.135],
"Milo holds his sore knee.": ["MW-481", 2.595],
"Water splashes across the next stone. Milo steps onto the dry grass beside it.": ["MW-482", 6.515],
"His foot goes into a little hole in the grass. He falls.": ["MW-483", 4.475],
"One can tips the next can.": ["MW-484", 2.675],
"That can tips the third can.": ["MW-485", 2.715],
"You can leave the turns just like this, or you can change them. If you want to change a turn, tap a kid at the top of a slide. When you’re all done, tap the town sign.": ["MW-486", 14.355]};

// One persistent media element for iOS. A new scene cancels all old promises.
const Narrator=(()=>{
  const audio=window.MapleHost?.audio||new Audio();
  audio.preload='auto';
  const root=window.MapleHost?.voiceRoot||new URL('../../docs/maplewood-voice/v1/',document.currentScript.src).href;
  let token=0,active=false,held=false,prompt=null,done=()=>{},current='';
  const cache=new Map();
  function file(text){const id=MapleAudio[text]?.[0];return id?root+id+'.mp3':null;}
  function preload(text){
    const name=MapleAudio[text]?.[0];
    if(!name)return;
    const path=VisitMedia.local(file(text));
    if(path.startsWith('blob:')||cache.has(name)||audio.src===path)return;
    // Keep only the next few files warm, including after a reviewer jump.
    const next=document.createElement('audio');next.preload='auto';next.src=root+name+'.mp3';
    cache.set(name,next);
    if(cache.size>4)cache.delete(cache.keys().next().value);
  }
  function clear(){prompt?.remove();prompt=null;}
  function stop(){
    token++;active=false;current='';clear();
    audio.onended=audio.onerror=audio.onplaying=null;audio.pause();done=()=>{};
  }
  function retry(label,fn){
    if(prompt)return;
    prompt=document.createElement('button');prompt.className='pill narration-start';prompt.textContent=label;
    prompt.onclick=()=>{clear();fn();};document.body.append(prompt);
  }
  function play(){
    if(held||!active)return;
    const id=token;
    audio.play().catch(e=>{
      if(id!==token||held||e.name==='AbortError')return;
      if(e.name==='NotAllowedError'){
        // Pause the film and the practice clock only after an actual refusal.
        retry('▶ Play',()=>{if(blocked){blocked=false;notify(false);}else play();});
        if(notify){blocked=true;notify(true);}
      }else retry('Try sound again',()=>{audio.load();play();});
    });
  }
  function say(text,finish=()=>{},offset=0,onStart=null){
    stop();
    const track=MapleAudio[text];
    if(!track){
      if(text)console.warn('Unrecorded line',text);
      finish();return;
    }
    active=true;current=text;done=finish;
    const id=token;
    // Count a reminder only when playback actually starts. A retry, a stall
    // or a return from a background tab can fire "playing" more than once.
    if(onStart)audio.onplaying=()=>{
      if(id!==token||!active||held||audio.paused||audio.readyState<2)return;
      audio.onplaying=null;onStart();
    };
    audio.onended=()=>{if(id!==token)return;active=false;const f=done;done=()=>{};f();};
    let retried=false;
    audio.onerror=()=>{
      if(id!==token)return;
      const diag=window.MapleHost?.diagnostics;
      if(diag)diag.audio_errors++;
      const again=()=>{if(id===token){audio.load();play();}};
      if(!retried&&audio.error?.code===2&&navigator.onLine!==false){
        retried=true;
        if(diag)diag.auto_retries++;
        setTimeout(again,750);
      }else retry('Try sound again',again);
    };
    const url=VisitMedia.local(file(text));
    if(audio.src===url&&audio.readyState>0&&!audio.error)audio.currentTime=0;
    else audio.src=url;
    if(offset>0)audio.currentTime=offset;
    play();
  }
  function suspend(on){
    held=on;
    if(on)audio.pause();else if(active&&!prompt)play();
  }
  // A replacement line or stop() discards callbacks for the old recording.
  function afterSpeech(fn){
    if(!active){fn();return;}
    const previous=done;
    done=()=>{previous();fn();};
  }
  let blocked=false,notify=null;
  function begin(fn){fn();}
  return {say,stop,suspend,begin,preload,file,afterSpeech,onBlock(fn){notify=fn;},get active(){return active;},get current(){return current;},
    get advancing(){return active&&!held&&!audio.paused&&audio.readyState>=3&&!audio.seeking;},
    get currentTime(){return audio.currentTime;},
    seconds:text=>MapleAudio[text]?.[1]||0};
})();

// Memory only. Never fetch another condition, age list, or family record.
// Retain the current visit for replays and up to two assigned visits ahead.
// One preloaded image per assigned visit, with the two rider silhouettes
// below the photo. Names identify riders even when the sides swap.
function pairedPicture(host,img,src){
  const frame=img.parentNode,cast=OrchardStory.contexts[frame.dataset.context].cast;
  const local=()=>img.dataset.source.replace('/reminders/','/reminders/v2/').replace(/\.jpg$/,'.webp');
  const url=window.MapleHost?src:local();
  const signal=new AbortController(),opts={signal:signal.signal};
  let observer,waiting=null,candidate=null,hover=null,drawn='';
  const layers=new Map();
  const button=t=>t?.closest?.('button.yard-person[aria-pressed]')||null;
  const out=()=>{clearTimeout(waiting);candidate=hover=null;};
  const selectable=()=>host.dataset.step==='decision'&&host.dataset.phase==='ready'&&!host.querySelector('dialog[open]');
  function sync(){
    const phase=host.dataset.phase,choose=phase==='selected';
    if(!selectable())out();
    const focus=button(document.activeElement);
    const target=choose?host.querySelector('.yard-person[aria-pressed="true"]'):
      selectable()?(hover||(focus?.matches(':focus-visible')?focus:null)):null;
    const name=target&&(!target.disabled||choose)&&!host.querySelector('dialog[open]')?target.dataset.person:'';
    if(drawn===name)return;
    drawn=name;
    for(const [person,pic] of layers)pic.style.visibility=person===name?'visible':'hidden';
    if(name)frame.dataset.match=name;else delete frame.dataset.match;
  }
  host.releasePair=()=>{signal.abort();observer?.disconnect();out();img.onload=img.onerror=null;};
  img.onerror=()=>{
    img.onerror=img.onload=null;
    if(!window.MapleHost)img.src=src;
  };
  img.onload=()=>{
    if(signal.signal.aborted||img.naturalWidth!==1075||![500,1500].includes(img.naturalHeight))return;
    img.onload=img.onerror=null;
    const rows=img.naturalHeight/500;
    const place=(pic,n)=>{
      pic.draggable=false;
      pic.style.cssText='display:block;pointer-events:none;position:absolute;left:0;top:'+(-100*n)+'%;width:100%;max-width:none;height:'+(100*rows)+'%;object-fit:fill;user-select:none';
    };
    img.className='memory-photo';place(img,0);
    frame.classList.add('art-ready');
    if(rows!==3||cast.length!==3||host.dataset.step!=='decision')return;
    for(const [index,n] of cast.slice(0,-1).entries()){
      const pic=new Image();place(pic,index+1);pic.alt='';pic.setAttribute('aria-hidden','true');pic.dataset.outline=n;pic.style.visibility='hidden';pic.src=img.src;
      layers.set(n,pic);frame.append(pic);
    }
    const leave=()=>{out();sync();};
    const track=e=>{
      const hit=button(e.target);
      if(e.pointerType!=='mouse'||!hit||hit.disabled||!selectable()){if(candidate)leave();return;}
      if(hit===candidate)return;
      leave();candidate=hit;
      waiting=setTimeout(()=>{
        if(candidate===hit&&hit.isConnected&&!hit.disabled&&selectable()){hover=hit;sync();}
      },300);
    };
    host.addEventListener('pointerenter',track,{signal:signal.signal,capture:true});
    host.addEventListener('pointermove',track,opts);
    host.addEventListener('pointerout',e=>{if(candidate&&!candidate.contains(e.relatedTarget))leave();},opts);
    for(const evt of ['pointerdown','pointercancel','focusin','focusout','keydown'])host.addEventListener(evt,leave,opts);
    window.addEventListener('blur',leave,opts);
    observer=new MutationObserver(sync);
    observer.observe(host,{subtree:true,attributes:true,attributeFilter:['aria-pressed','open','data-phase']});
    sync();
  };
  img.src=url;
}

const VisitMedia=(()=>{
  let key='',files=new Map(),generation=0;
  const common=new Map(); // Shared lines and playground art, released at the thank-you.
  const lawn=layout=>new URL('../../shared/playground/'+layout+'/lawn.jpg',window.MapleHost.voiceRoot).href;
  const sign=()=>new URL('../../shared/playground/rides/town-sign.png',window.MapleHost.voiceRoot).href;
  const tile=(s,size)=>ChildVisit.mediaStem(s,size).split('/visits/')[0]+'/reminders/'+s.context+'-'+s.condition+'.jpg';
  function lawnLayout(){return innerWidth<innerHeight?'portrait':innerWidth/innerHeight>=1.55?'wide':'tablet';}
  function url(path){
    // The square poster and the playground background are byte-for-byte
    // the same picture. Use just one Blob on the host (checked at build).
    const square=window.MapleHost&&path.match(/\/visits\/(wide|tablet|portrait)\/square-explore\.jpg$/);
    return square?lawn(square[1]):new URL(path,document.baseURI).href;
  }
  const ahead=new Map(),journeys=new Set(),stories=new Set();
  let smallerUnavailable=false;
  const constrained=()=>slow||window.MapleHost?.compactStart||navigator.connection?.saveData===true||
    (navigator.connection?.downlink>0&&navigator.connection.downlink<2);
  async function decode(img,file,original){
    const base=window.MapleHost?.poseRoot;
    const equipment=window.MapleHost?.equipmentRoot;
    const lossless=equipment&&/^equipment(?:-dim|-cue)?\.png$/.test(file);
    const light=base&&(img.src?img.src.startsWith(base):!smallerUnavailable&&constrained()&&/-(ride|back|wait|approach|hello)-\d+\.webp$/.test(file));
    if(!img.src){img.referrerPolicy='no-referrer';img.src=lossless?equipment+file+'.webp':light?base+file:original;}
    try{await img.decode();}
    catch(e){
      if((!light&&!lossless)||navigator.onLine===false)throw e;
      if(lossless)window.MapleHost.equipmentRoot=null;
      else smallerUnavailable=true;
      img.src=original;
      await img.decode();
    }
  }
  function reminderPhoto(src){
    const host=window.MapleHost,filename=src.split('/media/reminders/')[1];
    return host&&filename?meta.base+'maplewood-memory/v2/'+meta.slug+'/'+filename.replace(/\.jpg$/,'.webp'):null;
  }
  function townAsset(src){
    const root=window.MapleHost?.townRoot;
    if(!root||smallerUnavailable)return null;
    const lawn=src.match(/\/playground\/(wide|tablet|portrait)\/lawn\.jpg$/);
    if(lawn)return root+lawn[1]+'/lawn.webp';
    const film=src.match(/\/visits\/((wide|tablet|portrait)\/square-(?:arrive|explore)\.mp4)$/);
    return film&&constrained()?root+film[1]:null;
  }
  function lightRoute(src){
    // Only hosts that supply a verified alternate can select it. For
    // especially slow links the wagon has matching 24 fps, frame-identical
    // timelines in a smaller rendition. All narration remains original.
    const host=window.MapleHost;
    const hint=navigator.connection?.downlink;
    const limited=host?.narrowRoot&&(host.limitedStart||(hint>0&&hint<.65));
    const root=limited?host.narrowRoot:host?.journeyRoot;
    if(!root||smallerUnavailable||(!journeys.has(src)&&!(limited&&stories.has(src)))||(!limited&&!constrained()))return null;
    const suffix=src.split('/media/visits/')[1];
    if(!suffix||!/^(?:tablet|wide|landscape|portrait)\/[a-z0-9-]+\.mp4$/i.test(suffix))return null;
    return root+suffix;
  }
  let warmTag='',deck=null,running=null,slow=false;
  function emptyQueue(){for(const cache of ahead.values())discard(cache);ahead.clear();}
  function discard(map){
    for(const item of map.values()){
      item.controller?.abort();
      if(item.href)URL.revokeObjectURL(item.href);
    }
    map.clear();
  }
  function releaseOpening(){
    const warm=window.MapleHost?.openingFetch;
    if(warm){for(const item of warm.values())item.controller.abort();warm.clear();}
  }
  function release(){
    releaseOpening();
    ++generation;
    discard(files);discard(common);emptyQueue();
    running=null;key='';warmTag='';deck=null;slow=false;journeys.clear();stories.clear();smallerUnavailable=false;
  }
  function select(tag){
    if(tag===key)return;
    ++generation;discard(files);
    if(ahead.has(tag)){files=ahead.get(tag);ahead.delete(tag);}
    else emptyQueue();
    key=tag;running=null;warmTag='';
  }
  function art(name){
    const pack=window.MapleHost?.openingArt;
    const img=pack?.get(name);
    pack?.delete(name);
    return img&&(!img.complete||img.naturalWidth)?img:new Image();
  }
  function prepared(cache,src,allowReplay=false){
    if(cache.has(src))return cache.get(src);
    // A tablet can rotate during a fetch. Never discard a complete scene
    // or an in-flight request on a constrained connection. A matching name
    // in the same visit always refers to the same take and condition.
    if((allowReplay||slow||navigator.onLine===false)&&/\/visits\/[^/]+\/[^/]+\.(?:mp4|jpg)$/.test(src)){
      const base=src.slice(src.lastIndexOf('/'));
      for(const [other,item] of cache)if(other.endsWith(base))return item;
    }
  }
  function local(path){
    if(!path||!online)return path;
    const src=url(path);
    return (common.get(src)||prepared(files,src,true))?.href||path;
  }
  function invalidate(path){
    if(!path||!online)return;
    const src=url(path);
    for(const map of [files,common]){
      for(const [name,item] of map)if(name===src||item.href===src){
        item.controller?.abort();if(item.href)URL.revokeObjectURL(item.href);
        map.delete(name);return;
      }
    }
  }
  function fetchOnce(path,cache){
    const src=url(path);
    if(/\.mp3$|\/(?:town-sign\.png|lawn\.jpg)$/.test(src))cache=common;
    const previous=prepared(cache,src);
    if(previous)return previous.promise;
    const item={src};
    cache.set(src,item);
    const diag=window.MapleHost?.diagnostics;
    item.promise=(async()=>{
      for(let attempt=0;attempt<2;attempt++){
        const warm=window.MapleHost?.openingFetch;
        const early=warm?.get(src);
        if(early)warm.delete(src);
        const ctrl=item.controller=early?.controller||new AbortController();
        const picture=reminderPhoto(src);
        const file=src.split('/media/visits/')[1];
        const movie=file&&["shelf-hello-ravi-careless.mp4","shelf-hello-tess-careless.mp4","shelf-hello-ben-careless.mp4","to-shelf-careless.mp4","from-shelf-careless.mp4","shelf-hello-ravi-accidental.mp4","shelf-hello-tess-accidental.mp4","shelf-hello-ben-accidental.mp4","to-shelf-accidental.mp4","from-shelf-accidental.mp4","shelf-hello-ravi-intentional.mp4","shelf-hello-tess-intentional.mp4","shelf-hello-ben-intentional.mp4","to-shelf.mp4","from-shelf.mp4","wagon-story-careless.mp4","wagon-story-accidental.mp4","wagon-story-intentional.mp4","blocks-story-careless.mp4","blocks-story-accidental.mp4","blocks-story-intentional.mp4","shelf-story-careless.mp4","shelf-story-accidental.mp4","shelf-story-intentional.mp4","picnic-story-careless.mp4","picnic-story-accidental.mp4","picnic-story-intentional.mp4","puddle-story-careless.mp4","puddle-story-accidental.mp4","puddle-story-intentional.mp4","steps-story-careless.mp4","steps-story-accidental.mp4","steps-story-intentional.mp4"].includes(file.split('/').pop());
        const smaller=constrained()||window.MapleHost?.limitedStart;
        const versioned=movie?(!attempt&&smaller?meta.base+'maplewood-motion/v2/'+meta.slug+'/lite/'+file:src):null;
        const candidate=versioned||(picture?(attempt?src.replace('/reminders/','/reminders/v2/').replace(/\.jpg$/,'.webp'):picture):!attempt&&!early?(townAsset(src)||lightRoute(src)):null);
        // A slow but progressing transfer must never start over at 30 seconds.
        let timer;
        const progress=()=>{clearTimeout(timer);timer=setTimeout(()=>ctrl.abort(),30000);};
        progress();
        try{
          const started=performance.now();
          if(early)early.progress=progress;
          const blob=early?await early.response:await receiveMapleFile(await fetch(candidate||src,{
            credentials:'omit',signal:ctrl.signal,referrerPolicy:'no-referrer',...(attempt?{cache:'reload'}:{})
          }),progress);
          if(!blob)throw Error('Unavailable media');
          if(cache.get(src)!==item)throw Error('Changed visit');
          if(!blob.size||/^(text\/|application\/(?:json|xml))/.test(blob.type))throw Error('Missing media');
          if(/\.mp4$/.test(src)){
            const signature=await blob.slice(4,8).text();
            if(signature!=='ftyp')throw Error('Incomplete film');
          }
          if(cache.get(src)!==item)throw Error('Changed visit');
          // No telemetry. If the connection needs more than a few seconds
          // for a movie, spend spare practice time on a second assigned stop.
          if(window.MapleHost?.compactStart||src.endsWith('.mp4')&&performance.now()-started>1800)slow=true;
          item.href=URL.createObjectURL(blob);
          item.controller=null;
          return item.href;
        }catch(err){
          if(cache.get(src)!==item)throw err;
          if(candidate&&!picture&&navigator.onLine!==false)smallerUnavailable=true;
          if(diag)diag[src.endsWith('.mp3')?'audio_errors':'film_errors']++;
          if(attempt||navigator.onLine===false){cache.delete(src);throw err;}
          if(diag)diag.auto_retries++;
        }finally{if(early)early.progress=null;clearTimeout(timer);}
      }
    })();
    return item.promise;
  }
  function resources(step,layout){
    const stem=ChildVisit.mediaStem(step,layout);
    if(step.id==='travel'||step.id==='return')journeys.add(url(stem+'.mp4'));
    if(step.id==='story')stories.add(url(stem+'.mp4'));
    const speech=(step.cues||[step]).map(c=>Narrator.file(c.text)).filter(Boolean);
    // Only the actual play prompt and the return from practice use a poster.
    return [...(!step.movie||step.id==='explore'?[stem+'.jpg']:[]),...speech,...(step.movie?[stem+'.mp4']:[])];
  }
  async function batch(assets,id,cache=files){
    const pending=[...new Set(assets)];
    // At most three simultaneous transfers per batch, sharing in-flight work.
    const next=async()=>{
      while(pending.length&&id===generation)await fetchOnce(pending.shift(),cache);
    };
    await Promise.all(Array.from({length:Math.min(3,pending.length)},next));
  }
  const online=location.protocol!=='file:';
  const tag=s=>s.context?s.context+'/'+s.condition:'lesson';
  const visit=s=>ChildVisit.visit(s.context,s.condition,s.position);
  function audio(lines){return lines.map(Narrator.file).filter(Boolean);}
  function prompts(cast,first){
    const R=RecessSquare;
    return audio([R.question,first?R.handoff:R.repeatReturn,
      ...(first?R.firstVisitGuide(cast).map(q=>q.text):[]),
      R.allDecided+' '+R.signReminder,R.signReminder,R.idleLine,
      ...cast.slice(0,-1).flatMap(name=>[R.ask(name,cast.at(-1)),
        R.outcomeLine(name,cast.at(-1),'other'),R.outcomeLine(name,cast.at(-1),'empty')])]);
  }
  // Prepared poses share the playground's actual image/decode pool. Never
  // replace that pool with the next group while a choice is still visible.
  function playground(s,practice=false){
    const here=tag(s);
    if(deck?.here===here)return deck.ready;
    const names=practice?RecessSquare.practice:ChildVisit.contexts[s.context].cast;
    const options=practice?{greetings:true}:{outcomes:true};
    const ready=SlideYard.prepare(names,practice?'practice':s.context,options);
    deck={here,ready};
    ready.catch(()=>{if(deck?.ready===ready)deck=null;});
    return ready;
  }
  function lookAhead(visits,layout){
    if(!online||!visits.length||running===layout)return;
    const id=generation;
    running=layout;
    (async()=>{
      for(const [i,step] of visits.slice(0,2).entries()){
        if(generation!==id||i&&(!slow||navigator.connection?.saveData))break;
        const k=tag(step);
        if(!ahead.has(k))ahead.set(k,new Map());
        const cache=ahead.get(k);
        // Finish travel first. Simultaneous requests for a large film must
        // not starve the trip into town on the slowest connections.
        const [arrival,...rest]=visit(step);
        await batch(resources(arrival,layout),id,cache);
        await batch(rest.filter(s=>s.movie||s.id==='play-story').flatMap(s=>resources(s,layout)),id,cache);
      }
    })().catch(()=>{if(id===generation)running=null;});
  }
  async function ordinary(id){
    await Promise.all([batch(audio(RecessSquare.lessons.ride),id),
      SlideYard.prepare(RecessSquare.practice,'practice',{ordinary:true})]);
  }
  function schedule(step,steps,index,layout){
    if(!online)return;
    const R=RecessSquare;
    select(tag(step));
    if(step.id!=='town')releaseOpening();
    if(step.context)window.MapleHost?.openingArt?.clear();
    const id=generation;
    if(step.id==='travel'||step.id==='story'){
      // Start the next visit as soon as this one is safe, even if this
      // family is still watching introductions. Only assigned stories are eligible.
      const scenes=visit(step),next=steps.slice(index+1).filter(s=>s.id==='travel');
      const ready=scenes.slice(scenes.findIndex(s=>s.id===step.id))
        .filter(s=>s.movie||s.id==='play-story').flatMap(s=>resources(s,layout));
      const cast=ChildVisit.contexts[step.context].cast;
      batch(ready,id).then(()=>{
        if(id!==generation)return;
        return Promise.all([playground(step),batch([...prompts(cast,step.position===1),...setting(step)],id)]).then(()=>{
          if(id===generation)lookAhead(next,layout);
        });
      }).catch(()=>{});
    }
    if(step.practice){
      if(step.id==='playground-kids'||step.id==='ride'){
        // Finish every sentence for Jo's first ride before queuing the large
        // pose sheets for the next demonstration. On slow links the last line
        // otherwise sits behind a dozen images and blocks the first lesson.
        ordinary(id).then(()=>{
          if(id!==generation)return;
          return Promise.all([SlideYard.prepare(R.practice,'practice',{outcomes:true}),
            batch(audio(R.lessons['range-demo']),id)]);
        }).catch(()=>{});
      }
      if(step.id==='range-demo'){
        const explore=steps.find(s=>s.id==='explore');
        const later=R.ids.slice(R.ids.indexOf(step.id)+1).flatMap(x=>R.lessons[x]);
        later.push(...Object.values(R.coachLines).flatMap(v=>Object.values(v)),'Tap '+R.learner+'.');
        batch([...audio(later),...resources(explore,layout),...prompts(R.practice,false)],id).then(()=>{
          if(id===generation)lookAhead(steps.filter(s=>s.id==='travel'),layout);
        }).catch(()=>{});
      }
    }
    if(['give-try','miss-try','keep-demo','keep-try','explore','return','bars','decision'].includes(step.id)){
      lookAhead(steps.slice(index+1).filter(s=>s.id==='travel'),layout);
    }
  }
  function setting(step){
    if(!window.MapleHost)return [];
    const size=lawnLayout();
    return [sign(),lawn(size),...(step.context?[tile(step,size)]:[])];
  }
  function lesson(step){
    if(!online)return Promise.resolve();
    if(!step.practice){
      select(tag(step));
      const cast=ChildVisit.contexts[step.context].cast;
      return batch([...prompts(cast,step.position===1),...audio([ChildVisit.thanks]),...setting(step)],generation);
    }
    select('lesson');
    const R=RecessSquare,extras=[];
    if(R.coachLines[step.id])extras.push(...Object.values(R.coachLines[step.id]),'Tap '+R.learner+'.');
    if(step.id==='keep-try')extras.push(R.signReminder,R.decisionLine(R.practice)+' '+R.signReminder,
      ...R.practice.slice(0,-1).flatMap(n=>[R.ask(n,'Pip'),R.outcomeLine(n,'Pip','other'),R.outcomeLine(n,'Pip','empty')]),R.allDecided+' '+R.signReminder);
    return batch([...audio([...R.lessons[step.id],...extras]),...setting(step)],generation);
  }
  function prepare(step,layout,review){
    if(!online||(!step.movie&&step.id!=='play-story'))return null;
    select(tag(step));
    const id=generation,scenes=step.context?visit(step):[step];
    const current=scenes.findIndex(s=>s.id===step.id);
    const required=resources(step,layout);
    if(step.id==='play-story')required.push(...resources(scenes.find(s=>s.id==='story'),layout));
    const ready=required.every(p=>prepared(files,url(p))?.href||common.get(url(p))?.href);
    const warm=()=>{
      if(review||generation!==id||current<0)return;
      if(step.id==='town'){
        ordinary(id).catch(()=>{});
        batch(audio(RecessSquare.lessons['range-demo']),id).catch(()=>{});
      }
      if(!step.context)return;
      const k=key+'/'+layout;
      if(warmTag!==k){
        warmTag=k;
        const upcoming=scenes.slice(current+1).filter(s=>s.movie||s.id==='play-story');
        batch(upcoming.flatMap(s=>resources(s,layout)),id).catch(()=>{if(warmTag===k)warmTag='';});
      }
      if(step.id==='play-story'||step.id==='story'||step.id==='return'){
        playground(step);
        const cast=ChildVisit.contexts[step.context].cast;
        batch([...prompts(cast,step.position===1),...audio([ChildVisit.thanks]),...setting(step)],id).catch(()=>{});
      }
    };
    if(!review&&step.id==='town'){
      // Start the narrated welcome with its first playground already ready.
      // A slow connection can delay the start without splitting the greeting.
      const began=performance.now();
      return Promise.all([batch([...required,...setting(step),...audio([...RecessSquare.lessons['playground-kids'],...RecessSquare.lessons.ride])],id),
        playground(step,true)]).then(()=>{
          // Fallback for a direct preview or an immediate click. Time only
          // actual media preparation, never time spent reading instructions.
          if(window.MapleHost?.narrowRoot&&performance.now()-began>25500)window.MapleHost.limitedStart=true;
          warm();
        });
    }
    if(ready){warm();return null;}
    return batch(required,id).then(warm);
  }
  function setArt(host){
    for(const img of host.querySelectorAll('img[data-source]')){
      const src=local(img.dataset.source);
      if(img.classList.contains('story-memory'))pairedPicture(host,img,src);else img.src=src;
    }
    if(window.MapleHost&&host.querySelector('.memory-frame')){
      // Keep one lawn during rotation rather than fetching a background
      // for the hidden practice image or leaving a blank offline canvas.
      const src=local(lawn(lawnLayout()));
      for(const size of ['portrait','tablet','wide'])host.style.setProperty('--lawn-'+size,'url("'+src+'")');
    }
  }
  function startReplay(video,path,active){
    const src=local(path);
    const play=addr=>{if(active()){video.src=addr;video.load();}};
    const request=Symbol();video.replayRequest=request;
    if(!online||src.startsWith('blob:')){play(src);return;}
    // On a cold return directly to a choice, load a replay only on request.
    // Guard against late completion after the family closes the replay.
    const note=document.createElement('div');
    note.className='maple-loading';note.setAttribute('role','status');note.textContent='Getting ready…';
    video.after(note);
    fetchOnce(path,files).then(addr=>{if(video.replayRequest===request)play(addr);})
      .catch(()=>{if(active()&&video.replayRequest===request)video.onerror?.();})
      .finally(()=>note.remove());
  }
  // One foreground retry on reconnection. Do not retry in the background,
  // accumulate listeners or move to another question on an old callback.
  function onReconnect(fn){
    let armed=true;
    const disarm=()=>{armed=false;window.removeEventListener('online',resume);};
    function resume(){if(armed){disarm();fn();}}
    window.addEventListener('online',resume);
    return disarm;
  }
  return {prepare,schedule,lesson,release,local,art,decode,setArt,startReplay,invalidate,onReconnect};
})();

// Child films have their own edit. Each row begins at a source-film second.
// Remaining pairs are (second in this recording, second in the silent film).
// Never stretch the voice. Use the original MP3 clock across the short contacts,
// then leave the last reaction when its narration finishes, before padded stills.
const MapleTiming=(()=>{
  const mounts={"wagon-careless":{"lines":[[55,0],[56,3.445],[57,6.55],[58,9.345],[59,13.43],[60,17.265],[61,21.48],[62,24.035]],"frames":[0,0.1114,0.2212,0.3298,0.4374,0.5441,0.6502,0.7558,0.861,0.9661,1.0713,1.1765,1.2821,1.3882,1.495,1.6026,1.7113,1.8212,1.9327,2.0459,2.1612,2.279,2.3997,2.5238,2.6519,2.785,2.9245,3.0848,3.2639,3.4384,3.603,3.7667,3.9248,4.0739,4.2128,4.3437,4.4691,4.5905,4.7092,4.8262,4.9424,5.0585,5.1755,5.2941,5.4153,5.5403,5.6708,5.8098,5.961,6.1203,6.2799,6.4319,6.5715,6.7036,6.8321,6.9575,7.0803,7.201,7.3198,7.437,7.553,7.6679,7.782,7.8955,8.0086,8.1215,8.2343,8.3472,8.4605,8.5743,8.6889,8.8044,8.921,9.0391,9.1589,9.2807,9.4045,9.5277,9.6501,9.7722,9.8944,10.0171,10.1407,10.2656,10.3923,10.5213,10.6534,10.7894,10.9301,11.0771,11.2322,11.398,11.5762,11.7667,11.9681,12.1774,12.3899,12.6004,12.8039,12.9972,13.1783,13.347,13.5031,13.6448,13.7764,13.9009,14.0204,14.1364,14.2499,14.3619,14.4731,14.5843,14.6963,14.8097,14.9256,15.0449,15.1693,15.3005,15.4418,15.5962,15.7647,15.9464,16.1382,16.3341,16.5268,16.7102,16.8806,17.037,17.18,17.3095,17.4181,17.5134,17.6008,17.6833,17.7626,17.8397,17.9158,17.9917,18.068,18.1458,18.226,18.31,18.3998,18.4989,18.6134,18.7369,18.8658,19.0008,19.1422,19.2906,19.4467,19.611,19.7841,19.9664,20.1601,20.3772,20.6182,20.8727,21.1229,21.3537,21.5574,21.7305,21.8906,22.0492,22.2166,22.4111,22.6508,22.924,23.2234,23.5275,23.8116,24.063,24.2652,24.4509,24.6562,24.947,25.2959,25.5534,25.726,25.863,25.9844,26.0977,26.2068,26.3144,26.423,26.5352,26.6547,26.7828,26.9126,27.0436,27.1756,27.3086,27.4423,27.5767,27.7116,27.8468,27.9822,28.1176,28.2528,28.3878,28.5222,28.64]},"wagon-accidental":{"lines":[[55,0],[56,3.445],[57,6.55],[58,9.345],[64,13.43],[65,15.915],[66,18.62],[61,21.325],[62,23.88]],"frames":[0,0.1114,0.2212,0.3298,0.4374,0.5441,0.6502,0.7558,0.861,0.9661,1.0713,1.1765,1.2821,1.3882,1.495,1.6026,1.7113,1.8212,1.9327,2.0459,2.1612,2.279,2.3997,2.5238,2.6519,2.785,2.9245,3.0848,3.2639,3.4384,3.603,3.7667,3.9248,4.0739,4.2128,4.3437,4.4691,4.5905,4.7092,4.8262,4.9424,5.0585,5.1755,5.294,5.4153,5.5403,5.6708,5.8098,5.961,6.1203,6.2799,6.4319,6.5715,6.7036,6.8321,6.9575,7.0803,7.201,7.3198,7.437,7.553,7.6679,7.782,7.8955,8.0086,8.1215,8.2343,8.3472,8.4605,8.5743,8.6889,8.8044,8.921,9.0391,9.1589,9.2807,9.4046,9.5286,9.6526,9.7768,9.9013,10.0266,10.1527,10.2799,10.4087,10.5391,10.6718,10.8069,10.9451,11.0869,11.2331,11.3863,11.5493,11.7216,11.9019,12.0878,12.2757,12.4619,12.643,12.8163,12.9803,13.1346,13.2791,13.4144,13.5357,13.6416,13.7385,13.8296,13.917,14.0021,14.0859,14.1694,14.2535,14.3386,14.4195,14.4963,14.5706,14.6436,14.7161,14.789,14.8633,14.9401,15.021,15.1083,15.2064,15.3229,15.461,15.6164,15.7718,15.9099,16.029,16.1381,16.2429,16.3472,16.4546,16.5701,16.6957,16.8198,16.9432,17.0674,17.194,17.3251,17.4634,17.6132,17.7827,17.9932,18.3591,18.6929,18.8909,19.0555,19.2074,19.3558,19.508,19.6734,19.8722,20.1098,20.3777,20.6625,20.9397,21.1902,21.406,21.5819,21.7415,21.8982,22.0633,22.2561,22.4958,22.769,23.0684,23.3725,23.6566,23.908,24.1102,24.2959,24.5012,24.792,25.1409,25.3984,25.571,25.708,25.8294,25.9427,26.0518,26.1594,26.268,26.3802,26.4997,26.6278,26.7576,26.8886,27.0206,27.1536,27.2873,27.4217,27.5566,27.6918,27.8272,27.9626,28.0978,28.2328,28.3672,28.485]},"wagon-intentional":{"lines":[[55,0],[56,3.445],[57,6.55],[58,9.345],[67,13.43],[68,15.895],[61,18.94],[62,21.495]],"frames":[0,0.1114,0.2212,0.3298,0.4374,0.5441,0.6502,0.7558,0.861,0.9661,1.0713,1.1765,1.2822,1.3882,1.495,1.6026,1.7113,1.8212,1.9327,2.0459,2.1612,2.279,2.3997,2.5238,2.6519,2.785,2.9245,3.0848,3.2639,3.4384,3.603,3.7667,3.9248,4.0739,4.2128,4.3437,4.4691,4.5905,4.7092,4.8262,4.9424,5.0585,5.1755,5.2941,5.4153,5.5403,5.6708,5.8098,5.961,6.1203,6.2799,6.4319,6.5715,6.7036,6.8321,6.9575,7.0803,7.201,7.3198,7.437,7.553,7.6679,7.782,7.8955,8.0086,8.1215,8.2343,8.3472,8.4605,8.5743,8.6889,8.8044,8.921,9.0391,9.1589,9.2807,9.4051,9.5327,9.6635,9.7969,9.9323,10.069,10.2062,10.343,10.4788,10.6126,10.744,10.8723,10.9972,11.1184,11.2358,11.35,11.4622,11.5726,11.6812,11.7882,11.8936,11.9976,12.1003,12.2017,12.3019,12.401,12.499,12.596,12.6921,12.7872,12.8815,12.975,13.0678,13.1597,13.251,13.3416,13.4316,13.52,13.6061,13.6904,13.773,13.8543,13.9345,14.0137,14.0921,14.1699,14.2472,14.3242,14.401,14.4777,14.5545,14.6314,14.7086,14.7863,14.8646,14.9436,15.0235,15.1038,15.183,15.2614,15.3396,15.418,15.4972,15.5778,15.6603,15.7457,15.835,15.9293,16.0232,16.1159,16.2081,16.301,16.3953,16.4922,16.5931,16.7001,16.8162,16.9477,17.1097,17.3385,17.6376,18.0223,18.4349,18.7755,19.0309,19.2127,19.3703,19.5226,19.6823,19.8711,20.1108,20.384,20.6834,20.9875,21.2716,21.523,21.7252,21.9109,22.1162,22.407,22.7559,23.0134,23.186,23.323,23.4444,23.5577,23.6668,23.7744,23.883,23.9952,24.1147,24.2428,24.3726,24.5036,24.6356,24.7686,24.9023,25.0367,25.1716,25.3068,25.4422,25.5776,25.7128,25.8478,25.9822,26.1]},"blocks-careless":{"lines":[[86,0],[87,2.775],[88,6.04],[89,8.125],[90,12.79],[91,17.375],[92,21.12]],"frames":[0,0.0775,0.1521,0.2252,0.2982,0.3723,0.449,0.5303,0.6194,0.723,0.837,0.957,1.0846,1.2218,1.3719,1.5401,1.7375,1.9839,2.2783,2.5693,2.8098,3.0044,3.1779,3.343,3.5037,3.6515,3.792,3.9301,4.07,4.2167,4.3775,4.5676,4.7861,5.0307,5.2985,5.5904,5.9284,6.1864,6.4025,6.5905,6.7566,6.9042,7.0333,7.1504,7.2597,7.3636,7.4637,7.5612,7.657,7.752,7.8467,7.9419,8.0384,8.1369,8.2357,8.3333,8.4298,8.5255,8.6205,8.7148,8.8085,8.9019,8.9949,9.0878,9.1804,9.2731,9.3658,9.4586,9.5517,9.6452,9.739,9.8335,9.9285,10.0244,10.1211,10.2189,10.316,10.4111,10.5048,10.5978,10.6902,10.7827,10.8757,10.9696,11.0649,11.1621,11.2621,11.3656,11.4739,11.5885,11.7122,11.8491,12.0098,12.2031,12.419,12.6263,12.8029,12.9525,13.0873,13.2136,13.335,13.454,13.5726,13.6926,13.8164,13.947,14.089,14.2521,14.451,14.6729,14.9182,15.1887,15.4834,15.7958,16.1275,16.4956,16.8875,17.2779,17.6621,18.0674,18.4631,18.8229,19.1382,19.3901,19.6053,19.808,20.0113,20.2285,20.4868,20.8129,21.1008,21.3177,21.5017,21.6664,21.818,21.9593,22.0848,22.1991,22.3067,22.4103,22.5116,22.612,22.7131,22.8162,22.9231,23.0363,23.1562,23.2778,23.4009,23.5256,23.6516,23.779,23.9077,24.0374,24.1682,24.3,24.4325,24.5656,24.6992,24.8332,24.9673,25.1015,25.2355,25.3692,25.5024,25.6351,25.767,25.8981,25.945]},"blocks-accidental":{"frames":[0,0.0775,0.1521,0.2252,0.2982,0.3723,0.449,0.5303,0.6194,0.723,0.837,0.957,1.0846,1.2218,1.3719,1.5401,1.7375,1.9839,2.2783,2.5693,2.8098,3.0044,3.1779,3.343,3.5037,3.6515,3.792,3.9301,4.07,4.2167,4.3775,4.5676,4.7861,5.0307,5.2985,5.5904,5.9284,6.1865,6.4028,6.5908,6.7568,6.9041,7.0328,7.1495,7.2584,7.3618,7.4615,7.5584,7.6537,7.7479,7.8419,7.9362,8.0316,8.1289,8.2262,8.3218,8.4158,8.5087,8.6006,8.6918,8.7826,8.873,8.9633,9.0536,9.1443,9.2354,9.3272,9.4199,9.5137,9.609,9.7059,9.8052,9.9151,10.0372,10.1628,10.2809,10.3852,10.4756,10.5542,10.6143,10.6598,10.6991,10.7351,10.7691,10.802,10.8344,10.8667,10.8995,10.9333,10.9691,11.0079,11.0525,11.1088,11.1724,11.2395,11.3105,11.3856,11.4651,11.549,11.6375,11.73,11.826,11.9244,12.0238,12.1296,12.2582,12.4176,12.5878,12.7447,12.8447,12.9277,13.0264,13.1733,13.3584,13.5967,13.8698,14.2557,15.0244,15.5359,15.941,16.2954,16.6186,16.9194,17.1645,17.3753,17.5747,17.775,17.9897,18.2463,18.5723,18.8608,19.0777,19.2617,19.4264,19.578,19.7193,19.8448,19.9591,20.0667,20.1703,20.2716,20.372,20.4731,20.5762,20.6831,20.7963,20.9162,21.0378,21.1609,21.2856,21.4116,21.539,21.6676,21.7974,21.9282,22.06,22.1925,22.3256,22.4592,22.5932,22.7273,22.8615,22.9955,23.1292,23.2624,23.3951,23.527,23.6581,23.705],"lines":[[86,0],[87,2.775],[88,6.04],[93,8.125],[95,10.56],[91,15.135],[92,18.88]]},"blocks-intentional":{"lines":[[86,0],[87,2.775],[88,6.04],[93,8.125],[96,10.56],[91,14.185],[92,17.93]],"frames":[0,0.0775,0.1521,0.2252,0.2982,0.3723,0.449,0.5303,0.6194,0.723,0.837,0.957,1.0846,1.2218,1.3719,1.5401,1.7375,1.9839,2.2783,2.5693,2.8098,3.0044,3.1779,3.343,3.5037,3.6515,3.792,3.9301,4.07,4.2167,4.3775,4.5676,4.7861,5.0307,5.2985,5.5989,5.9472,6.1377,6.2545,6.3504,6.4366,6.5179,6.5968,6.6754,6.7556,6.8397,6.9249,7.0085,7.0908,7.1718,7.252,7.3313,7.41,7.4883,7.5662,7.6439,7.7215,7.7991,7.877,7.9551,8.0337,8.1128,8.1924,8.2721,8.3517,8.4313,8.5109,8.5905,8.6702,8.7498,8.8294,8.909,8.9886,9.0682,9.1479,9.2275,9.3071,9.3867,9.4663,9.5459,9.6256,9.7052,9.7848,9.8644,9.944,10.0237,10.1033,10.1829,10.2625,10.3421,10.4217,10.5014,10.5808,10.6571,10.73,10.8005,10.8693,10.937,11.004,11.0708,11.1378,11.2055,11.2744,11.3449,11.4179,11.4942,11.5753,11.6633,11.7622,11.8809,12.0478,12.2541,12.4889,12.7589,13.0698,13.4193,13.7878,14.143,14.4994,14.902,15.3097,15.6759,15.9849,16.2251,16.4328,16.6296,16.8277,17.0405,17.2959,17.6219,17.9108,18.1277,18.3117,18.4764,18.628,18.7693,18.8948,19.0091,19.1167,19.2203,19.3216,19.422,19.5231,19.6262,19.7331,19.8463,19.9662,20.0878,20.2109,20.3356,20.4616,20.589,20.7177,20.8474,20.9782,21.11,21.2425,21.3756,21.5092,21.6432,21.7773,21.9115,22.0455,22.1792,22.3124,22.4451,22.577,22.7081,22.755]},"shelf-careless":{"lines":[[109,0],[110,3.565],[111,5.4],[112,8.145],[113,12.4],[114,15.755],[115,19.94],[116,23.415]],"frames":[0,0.0998,0.1964,0.2926,0.3909,0.4947,0.6096,0.7392,0.8721,1.0085,1.1494,1.2959,1.4497,1.613,1.7895,1.9852,2.2126,2.4915,2.8191,3.1485,3.4308,3.6532,3.8157,3.9638,4.1211,4.2988,4.4846,4.6831,4.9089,5.1595,5.384,5.5696,5.7354,5.8909,6.0411,6.1896,6.3325,6.4691,6.6013,6.7305,6.8576,6.9838,7.1099,7.2367,7.3653,7.4965,7.6318,7.7729,7.9221,8.083,8.2605,8.4538,8.6631,8.8872,9.1224,9.3626,9.6,9.8278,10.0416,10.2395,10.4221,10.5966,10.7652,10.9282,11.0857,11.2382,11.3858,11.5287,11.6673,11.8016,11.9321,12.0588,12.182,12.3018,12.4182,12.5226,12.6157,12.702,12.7836,12.8621,12.9386,13.0139,13.0886,13.1636,13.2394,13.3169,13.3969,13.4808,13.5703,13.6688,13.7824,13.9258,14.0932,14.2818,14.4943,14.7298,14.9809,15.2326,15.4696,15.6838,15.8768,16.0603,16.2373,16.4096,16.5784,16.7447,16.9096,17.0739,17.2384,17.404,17.5715,17.7339,17.8887,18.0465,18.2203,18.4426,18.7551,19.0728,19.2999,19.4353,19.5382,19.6316,19.7239,19.8221,19.94,20.084,20.239,20.4087,20.5996,20.824,21.0939,21.3992,21.6989,21.9558,22.1674,22.3735,22.617,22.9613,23.3617,23.7605,24.0116,24.1977,24.3576,24.503,24.6392,24.7694,24.896,25.0205,25.1422,25.2539,25.3581,25.4571,25.5527,25.6459,25.7376,25.8287,25.9199,26.0119,26.1055,26.19]},"shelf-accidental":{"lines":[[109,0],[110,3.565],[111,5.4],[112,8.145],[117,12.4],[118,16.705],[115,21.37],[116,24.845]],"frames":[0,0.0998,0.1964,0.2926,0.3909,0.4947,0.6096,0.7392,0.8721,1.0085,1.1494,1.2959,1.4497,1.613,1.7895,1.9852,2.2126,2.4915,2.8191,3.1485,3.4308,3.6532,3.8157,3.9638,4.1211,4.2988,4.4846,4.6831,4.9089,5.1595,5.384,5.5696,5.7354,5.8909,6.0411,6.1896,6.3325,6.4691,6.6013,6.7305,6.8576,6.9838,7.1099,7.2367,7.3653,7.4965,7.6318,7.7729,7.9221,8.083,8.2602,8.4513,8.6563,8.8744,9.1031,9.3381,9.5736,9.8039,10.0242,10.2317,10.4258,10.6108,10.7897,10.9636,11.1334,11.3001,11.4642,11.6264,11.7872,11.9471,12.1065,12.2658,12.4257,12.5904,12.7595,12.9291,13.095,13.2538,13.4035,13.5433,13.6733,13.7939,13.9001,13.9939,14.0798,14.1601,14.2364,14.3097,14.3806,14.4498,14.5177,14.5847,14.6511,14.7172,14.7833,14.8497,14.9167,14.9846,15.0539,15.1248,15.1981,15.2745,15.3549,15.4409,15.5348,15.6411,15.7702,15.9629,16.3561,16.7265,16.9082,17.0468,17.1726,17.2965,17.4276,17.5827,17.824,18.1483,18.5472,18.977,19.3626,19.7357,20.1104,20.5061,20.8969,21.249,21.5417,21.7794,22.0104,22.2687,22.5549,22.8499,23.1325,23.3858,23.5974,23.8035,24.047,24.3913,24.7917,25.1905,25.4416,25.6277,25.7876,25.933,26.0692,26.1994,26.326,26.4505,26.5722,26.6839,26.7881,26.8872,26.9827,27.0759,27.1676,27.2587,27.3499,27.4419,27.5355,27.62]},"shelf-intentional":{"lines":[[109,0],[110,3.565],[111,5.4],[112,8.145],[119,12.4],[115,16.125],[116,19.6]],"frames":[0,0.0998,0.1964,0.2926,0.3909,0.4947,0.6096,0.7392,0.8721,1.0085,1.1494,1.2959,1.4497,1.613,1.7895,1.9852,2.2126,2.4915,2.8191,3.1485,3.4308,3.6532,3.8157,3.9638,4.1211,4.2988,4.4846,4.6831,4.9089,5.1595,5.384,5.5696,5.7354,5.8909,6.0411,6.1896,6.3345,6.4749,6.6119,6.7464,6.8791,7.0107,7.1416,7.2726,7.404,7.5366,7.6708,7.8075,7.9475,8.0918,8.2422,8.4019,8.5703,8.7463,8.9275,9.1106,9.2923,9.4692,9.6389,9.7999,9.9515,10.0939,10.2274,10.3526,10.468,10.5731,10.6707,10.7628,10.8506,10.9349,11.0165,11.0958,11.1732,11.2491,11.3238,11.3974,11.4703,11.5425,11.6144,11.686,11.7575,11.8291,11.901,11.9732,12.0461,12.1198,12.1944,12.2703,12.3477,12.4268,12.5047,12.581,12.656,12.7299,12.8031,12.8757,12.9479,13.0199,13.092,13.1642,13.2369,13.3103,13.3845,13.4598,13.5365,13.615,13.6956,13.7789,13.8657,13.9566,14.0532,14.1573,14.2716,14.3936,14.5227,14.659,14.8029,14.9544,15.1129,15.2776,15.4468,15.6186,15.7905,15.96,16.125,16.2842,16.4423,16.6065,16.7877,17.009,17.2789,17.5842,17.8839,18.1408,18.3524,18.5585,18.8021,19.1463,19.5467,19.9455,20.1966,20.3827,20.5426,20.688,20.8242,20.9544,21.081,21.2055,21.3272,21.4389,21.5431,21.6422,21.7377,21.8309,21.9226,22.0137,22.1049,22.1969,22.2905,22.375]},"picnic-careless":{"lines":[[132,0],[133,5.295],[134,8.78],[135,11.695],[136,15.59],[137,18.835],[138,21.68],[139,23.555]],"frames":[0,0.1133,0.2256,0.3376,0.4499,0.5633,0.6785,0.7964,0.9167,1.037,1.1571,1.2773,1.3977,1.5185,1.6399,1.7619,1.8849,2.009,2.1344,2.2615,2.3903,2.5214,2.6549,2.7914,2.9313,3.0752,3.2235,3.3752,3.5311,3.6923,3.8607,4.0384,4.2289,4.4393,4.6922,4.9709,5.224,5.4392,5.6463,5.847,6.0411,6.2285,6.4093,6.5837,6.7518,6.9138,7.0701,7.221,7.3667,7.5074,7.6375,7.7513,7.8554,7.9536,8.0481,8.1404,8.2317,8.3234,8.4164,8.5121,8.6124,8.7199,8.8374,8.9584,9.0811,9.2055,9.3317,9.4597,9.5895,9.721,9.8544,9.9895,10.1264,10.2651,10.4054,10.5475,10.6912,10.8365,10.9834,11.1317,11.2814,11.4325,11.5847,11.7382,11.8966,12.0612,12.232,12.4086,12.5906,12.7772,12.9675,13.1602,13.3539,13.5471,13.7384,13.9265,14.1103,14.289,14.4619,14.6287,14.7894,14.9439,15.0923,15.2348,15.3718,15.5034,15.6288,15.736,15.83,15.916,15.9965,16.0733,16.1474,16.2197,16.2908,16.3612,16.4314,16.502,16.5735,16.6464,16.7215,16.7996,16.882,16.9707,17.0691,17.1827,17.3052,17.4336,17.5685,17.7101,17.859,18.0151,18.1786,18.3492,18.5263,18.7087,18.8951,19.0878,19.2915,19.5128,19.7648,20.0678,20.4168,20.806,21.213,21.6036,21.9793,22.3652,22.7213,23.0287,23.2481,23.4376,23.6881,24.0095,24.3735,24.7218,25.014,25.2447,25.4229,25.5803,25.7293,25.8771,26.0242,26.1656,26.3027,26.4367,26.5686,26.6992,26.8293,26.9596,27.0909,27.2239,27.24]},"picnic-accidental":{"lines":[[132,0],[133,5.295],[134,8.78],[135,11.695],[140,15.59],[141,18.475],[138,23.64],[139,25.515]],"frames":[0,0.1133,0.2256,0.3376,0.4499,0.5633,0.6785,0.7964,0.9167,1.037,1.1571,1.2773,1.3977,1.5185,1.6399,1.7619,1.8849,2.009,2.1344,2.2615,2.3903,2.5214,2.6549,2.7914,2.9313,3.0752,3.2235,3.3752,3.5311,3.6923,3.8607,4.0384,4.2289,4.4393,4.6922,4.9709,5.224,5.4392,5.6463,5.847,6.0411,6.2285,6.4093,6.5837,6.7518,6.9138,7.0702,7.221,7.3667,7.5074,7.6375,7.7513,7.8554,7.9536,8.0481,8.1404,8.2317,8.3234,8.4164,8.5121,8.6124,8.7199,8.8375,8.9587,9.0819,9.207,9.3341,9.4632,9.5942,9.7271,9.8618,9.9984,10.1366,10.2765,10.4179,10.5608,10.7049,10.8502,10.9965,11.1436,11.2913,11.4395,11.588,11.7368,11.8889,12.0456,12.2067,12.3718,12.5407,12.7128,12.8874,13.0639,13.2413,13.4188,13.5955,13.7706,13.9432,14.1128,14.2788,14.4407,14.5983,14.7514,14.9,15.0439,15.1832,15.3181,15.4487,15.5751,15.6845,15.7736,15.8544,15.9321,16.01,16.0915,16.1821,16.2941,16.4176,16.544,16.6741,16.8089,16.9499,17.0989,17.259,17.4348,17.6352,17.8829,18.259,18.6508,19.0389,19.4225,19.7772,20.0932,20.3635,20.6,20.8189,21.0284,21.234,21.4403,21.6519,21.8749,22.119,22.4042,22.7474,23.1323,23.5051,23.8341,24.1491,24.4485,24.7291,24.99,25.2019,25.3957,25.6481,25.9695,26.3335,26.6818,26.974,27.2047,27.3829,27.5403,27.6893,27.8371,27.9842,28.1256,28.2627,28.3967,28.5286,28.6592,28.7893,28.9196,29.0509,29.1839,29.2]},"picnic-intentional":{"lines":[[132,0],[133,5.295],[134,8.78],[135,11.695],[142,15.59],[143,18.085],[138,21.82],[139,23.695]],"frames":[0,0.1133,0.2256,0.3376,0.4499,0.5633,0.6785,0.7964,0.9167,1.037,1.1571,1.2773,1.3977,1.5185,1.6399,1.7619,1.8849,2.009,2.1344,2.2615,2.3903,2.5214,2.6549,2.7914,2.9313,3.0752,3.2235,3.3752,3.5311,3.6923,3.8607,4.0384,4.2289,4.4393,4.6922,4.9709,5.224,5.4392,5.6463,5.847,6.0411,6.2285,6.4093,6.5837,6.7518,6.9138,7.0702,7.221,7.3666,7.5074,7.6375,7.7513,7.8554,7.9536,8.0481,8.1404,8.2317,8.3234,8.4164,8.5121,8.6124,8.7199,8.8375,8.9592,9.0832,9.2095,9.3382,9.4692,9.6024,9.7376,9.8748,10.0138,10.1544,10.2964,10.4395,10.5835,10.7282,10.8732,11.0183,11.1631,11.3074,11.4509,11.5933,11.7345,11.8775,12.0232,12.1714,12.3219,12.4744,12.6286,12.7841,12.9405,13.0973,13.2542,13.4106,13.5662,13.7205,13.8733,14.024,14.1725,14.3185,14.4618,14.6022,14.7398,14.8743,15.0057,15.1341,15.2594,15.3818,15.5012,15.6171,15.7196,15.811,15.8958,15.9763,16.0542,16.1306,16.2065,16.2826,16.3601,16.4398,16.5233,16.6127,16.7118,16.8285,16.9721,17.1354,17.3202,17.5244,17.7379,17.9458,18.1365,18.3127,18.4815,18.6468,18.8118,18.9799,19.1547,19.3421,19.5522,19.8092,20.1178,20.4727,20.8711,21.2904,21.6938,22.0767,22.4784,22.8513,23.1685,23.3891,23.5779,23.8281,24.1495,24.5135,24.8618,25.154,25.3847,25.5629,25.7203,25.8693,26.0171,26.1642,26.3056,26.4427,26.5767,26.7086,26.8392,26.9693,27.0996,27.2309,27.3639,27.38]},"puddle-careless":{"frames":[0,0.0922,0.1805,0.2667,0.3524,0.4391,0.5283,0.6223,0.7243,0.8414,0.9858,1.1566,1.3542,1.5683,1.776,1.9598,2.1212,2.2717,2.4155,2.5555,2.6937,2.8322,2.9727,3.1167,3.262,3.408,3.5542,3.7004,3.8461,3.9909,4.1346,4.2768,4.4172,4.5561,4.6957,4.8347,4.9713,5.1037,5.2309,5.3522,5.467,5.5758,5.68,5.7809,5.8793,5.9759,6.0714,6.1661,6.2606,6.3553,6.4508,6.5476,6.6462,6.7475,6.8521,6.9615,7.0756,7.1929,7.3133,7.4364,7.5621,7.69,7.8196,7.9505,8.0821,8.2137,8.3458,8.4797,8.6154,8.7527,8.8915,9.0313,9.1722,9.3136,9.4555,9.5974,9.7391,9.8804,10.0208,10.1603,10.2985,10.4352,10.5702,10.7034,10.8346,10.9637,11.0909,11.218,11.345,11.4714,11.597,11.7214,11.8443,11.9654,12.0846,12.2016,12.3164,12.4287,12.5385,12.6459,12.7507,12.853,12.9528,13.047,13.1321,13.2116,13.2881,13.363,13.4378,13.5136,13.5919,13.6746,13.7565,13.8359,13.9136,13.9906,14.0676,14.1452,14.2242,14.3055,14.3905,14.4808,14.5792,14.6913,14.8315,15.0177,15.2446,15.5212,15.8328,16.1292,16.3777,16.5766,16.7339,16.8759,17.0144,17.1586,17.3206,17.5016,17.6927,17.8799,18.0519,18.2043,18.3319,18.4407,18.5403,18.6352,18.7281,18.8215,18.9177,19.0198,19.1337,19.2732,19.4782,19.7647,20.0642,20.3993,20.6927,20.9122,21.0737,21.2118,21.3393,21.4623,21.585,21.7102,21.8331,21.9533,22.0711,22.1869,22.3008,22.4131,22.5241,22.6339,22.7427,22.8506,22.9579,23.0631,23.1647,23.2639,23.3619,23.4596,23.5582,23.59],"lines":[[497,0],[157,4.495],[158,8.24],[159,12.975],[160,16.48],[161,19.315]]},"puddle-accidental":{"frames":[0,0.0922,0.1805,0.2667,0.3524,0.4391,0.5283,0.6223,0.7243,0.8414,0.9858,1.1566,1.3542,1.5683,1.776,1.9598,2.1212,2.2717,2.4155,2.5555,2.6937,2.8322,2.9727,3.1167,3.262,3.408,3.5542,3.7004,3.8461,3.9909,4.1346,4.2768,4.4172,4.5561,4.6957,4.8347,4.9713,5.1037,5.2309,5.3522,5.467,5.5758,5.68,5.7809,5.8793,5.976,6.0714,6.1661,6.2606,6.3553,6.4508,6.5476,6.6462,6.7475,6.8521,6.9615,7.0756,7.1929,7.3133,7.4364,7.5621,7.69,7.8196,7.9505,8.082,8.2137,8.3464,8.4831,8.6234,8.7671,8.9136,9.0623,9.2124,9.363,9.5133,9.6624,9.8095,9.954,10.0953,10.2329,10.3666,10.4962,10.6216,10.7427,10.8598,10.9728,11.0814,11.1833,11.2797,11.3716,11.46,11.5455,11.6287,11.7098,11.7894,11.8675,11.9446,12.0208,12.0963,12.1712,12.2458,12.3202,12.3946,12.469,12.5437,12.6189,12.6946,12.771,12.8484,12.927,13.0066,13.0832,13.1575,13.2309,13.3044,13.3794,13.4573,13.5402,13.6318,13.737,13.8466,13.9593,14.077,14.2025,14.3404,14.5002,14.7108,15.0532,15.4628,15.7763,16.0743,16.3993,16.7591,17.1376,17.5219,17.8984,18.2715,18.6446,19.0178,19.3909,19.764,20.1372,20.5242,20.9218,21.1995,21.3982,21.5676,21.7234,21.8731,22.0217,22.1728,22.323,22.4704,22.6141,22.7533,22.8876,23.0168,23.1407,23.2596,23.3733,23.4761,23.5693,23.6572,23.7422,23.8261,23.9103,23.9966,24.025],"lines":[[497,0],[157,4.495],[158,8.24],[162,12.975],[163,15.45],[164,17.775],[161,19.75]]},"puddle-intentional":{"frames":[0,0.0922,0.1805,0.2667,0.3524,0.4391,0.5283,0.6223,0.7243,0.8414,0.9858,1.1566,1.3542,1.5683,1.776,1.9598,2.1212,2.2717,2.4155,2.5555,2.6937,2.8322,2.9727,3.1167,3.262,3.408,3.5542,3.7004,3.8461,3.9909,4.1346,4.2768,4.4172,4.5561,4.6957,4.8347,4.9713,5.1037,5.2309,5.3522,5.467,5.5758,5.68,5.7809,5.8793,5.9759,6.0714,6.1661,6.2606,6.3553,6.4508,6.5476,6.6462,6.7475,6.8522,6.9615,7.0756,7.1929,7.3133,7.4364,7.5621,7.69,7.8196,7.9505,8.0821,8.2137,8.3455,8.4784,8.6125,8.7475,8.8835,9.0203,9.1578,9.296,9.4346,9.5737,9.713,9.8525,9.9921,10.1315,10.2707,10.4096,10.548,10.6859,10.823,10.9594,11.0955,11.2349,11.3776,11.5225,11.6684,11.8141,11.9583,12.0999,12.238,12.3718,12.5008,12.625,12.7441,12.8582,12.9675,13.0664,13.1529,13.2322,13.307,13.3788,13.4488,13.518,13.5871,13.6568,13.7281,13.802,13.8799,13.9642,14.0592,14.1745,14.3082,14.4567,14.6213,14.8009,14.9911,15.1831,15.3675,15.5381,15.6929,15.8363,15.9728,16.1054,16.2359,16.3662,16.4981,16.6334,16.7715,16.9092,17.0478,17.1889,17.3343,17.4862,17.6418,17.7973,17.9538,18.112,18.2731,18.4383,18.6092,18.7878,18.977,19.1814,19.4103,19.6682,19.9454,20.2214,20.4822,20.7442,21.0342,21.3693,21.6627,21.8822,22.0437,22.1818,22.3093,22.4323,22.555,22.6802,22.8031,22.9233,23.0411,23.1569,23.2708,23.3831,23.4941,23.6039,23.7127,23.8206,23.9279,24.0331,24.1347,24.2339,24.3319,24.4296,24.5282,24.56],"lines":[[497,0],[157,4.495],[158,8.24],[165,12.975],[166,16.65],[161,20.285]]},"steps-careless":{"lines":[[179,0],[180,5.335],[181,8.84],[182,12.825],[183,16.34],[184,20.605]],"frames":[0,0.1067,0.2123,0.3172,0.4219,0.5269,0.6325,0.7393,0.8477,0.9584,1.0722,1.1882,1.3032,1.4176,1.5315,1.6454,1.7595,1.8741,1.9897,2.1066,2.2251,2.3458,2.4693,2.5961,2.7271,2.8635,3.0066,3.1585,3.3224,3.5054,3.7155,3.9502,4.1951,4.4288,4.6473,4.8678,5.0785,5.2708,5.4459,5.6156,5.781,5.9422,6.0991,6.2518,6.4005,6.5453,6.6862,6.8235,6.9572,7.0875,7.2145,7.3384,7.4592,7.5772,7.6919,7.7952,7.8887,7.976,8.0593,8.1401,8.2193,8.2979,8.3766,8.4565,8.5383,8.6233,8.7132,8.8107,8.9183,9.0328,9.1539,9.2809,9.4129,9.5481,9.6842,9.8188,9.9497,10.0755,10.195,10.3086,10.4204,10.5309,10.6403,10.7486,10.8557,10.9618,11.0669,11.1709,11.274,11.3761,11.4773,11.5776,11.677,11.7755,11.8733,11.9702,12.0662,12.1616,12.2561,12.3499,12.443,12.5354,12.6271,12.7181,12.8085,12.8971,12.9826,13.0655,13.1464,13.2256,13.3037,13.3808,13.4573,13.5334,13.6094,13.6854,13.7619,13.839,13.917,13.9962,14.0769,14.1597,14.2448,14.3272,14.4063,14.4837,14.5606,14.6383,14.7179,14.8013,14.891,14.9917,15.115,15.3143,15.6459,16.1007,16.4516,16.7376,17.0016,17.2548,17.5049,17.7582,18.0223,18.3082,18.6152,18.9361,19.2694,19.6128,19.9669,20.3623,20.6949,20.9836,21.2513,21.5009,21.7346,21.9545,22.1622,22.3583,22.5331,22.6917,22.8402,22.9822,23.12,23.2555,23.3903,23.5258,23.662,23.7947,23.9246,24.0522,24.1782,24.3033,24.428,24.5528,24.6781,24.8047,24.82]},"steps-accidental":{"lines":[[179,0],[180,5.335],[181,8.84],[185,12.825],[186,17.5],[187,21.365],[184,23.62]],"frames":[0,0.1067,0.2123,0.3172,0.4219,0.5269,0.6325,0.7393,0.8477,0.9584,1.0722,1.1882,1.3032,1.4176,1.5315,1.6454,1.7595,1.8741,1.9897,2.1066,2.2251,2.3458,2.4693,2.5961,2.7271,2.8635,3.0066,3.1585,3.3224,3.5054,3.7155,3.9502,4.1951,4.4288,4.6473,4.8678,5.0785,5.2708,5.4459,5.6156,5.781,5.9422,6.0991,6.2518,6.4005,6.5453,6.6862,6.8235,6.9572,7.0875,7.2145,7.3384,7.4592,7.5772,7.6919,7.7952,7.8887,7.976,8.0593,8.1401,8.2193,8.2979,8.3766,8.4565,8.5383,8.6233,8.7132,8.8107,8.9175,9.0279,9.1418,9.2593,9.3803,9.505,9.6334,9.7653,9.9007,10.0394,10.1811,10.3254,10.4724,10.6222,10.7746,10.9297,11.0874,11.2475,11.41,11.5747,11.7413,11.9098,12.0798,12.251,12.4233,12.5962,12.7695,12.9451,13.1286,13.3176,13.5079,13.695,13.8754,14.0472,14.2134,14.3756,14.5349,14.6922,14.8484,15.0043,15.1604,15.3177,15.4769,15.639,15.8017,15.9588,16.1135,16.2686,16.4274,16.5938,16.7739,16.9795,17.2817,17.5537,17.6922,17.8041,17.9089,18.0161,18.1378,18.3126,18.5397,18.8084,19.1113,19.4159,19.688,19.9162,20.0989,20.2634,20.4243,20.5933,20.7902,21.0969,21.4679,21.7528,22.0257,22.324,22.7027,23.128,23.4836,23.7507,23.9602,24.1422,24.3088,24.4658,24.617,24.7649,24.9116,25.059,25.209,25.3637,25.5185,25.6712,25.8217,25.97,26.116,26.2597,26.4012,26.5404,26.677,26.8097,26.9396,27.0672,27.1932,27.3183,27.443,27.5678,27.6931,27.8197,27.835]},"steps-intentional":{"lines":[[179,0],[180,5.335],[181,8.84],[188,12.825],[189,16.11],[184,20.025]],"frames":[0,0.1067,0.2123,0.3172,0.4219,0.5269,0.6325,0.7393,0.8477,0.9584,1.0722,1.1882,1.3032,1.4176,1.5315,1.6454,1.7595,1.8741,1.9897,2.1066,2.2251,2.3458,2.4693,2.5961,2.7271,2.8635,3.0066,3.1585,3.3224,3.5054,3.7155,3.9502,4.1951,4.4288,4.6473,4.8678,5.0785,5.2708,5.4459,5.6156,5.781,5.9422,6.0991,6.2518,6.4005,6.5453,6.6862,6.8235,6.9572,7.0875,7.2145,7.3384,7.4592,7.5772,7.6919,7.7952,7.8887,7.976,8.0593,8.1401,8.2193,8.2979,8.3766,8.4565,8.5383,8.6233,8.7132,8.8107,8.9185,9.0338,9.1563,9.2854,9.4196,9.5568,9.694,9.8285,9.9581,10.0812,10.197,10.3061,10.4122,10.5161,10.6178,10.7178,10.8161,10.9129,11.0084,11.1026,11.1958,11.2879,11.3791,11.4695,11.5591,11.6481,11.7364,11.8243,11.9116,11.9985,12.085,12.1713,12.2573,12.343,12.4286,12.5141,12.5996,12.685,12.7704,12.8557,12.9389,13.0198,13.099,13.1769,13.2539,13.3303,13.4063,13.4823,13.5586,13.6354,13.7131,13.792,13.8726,13.9552,14.0406,14.1293,14.217,14.3022,14.3863,14.4705,14.5561,14.6445,14.7378,14.8393,14.9551,15.1032,15.3582,15.7935,16.1489,16.3716,16.5558,16.726,16.8932,17.0665,17.2592,17.507,17.8218,18.1886,18.5932,18.9942,19.38,19.7693,20.0986,20.3903,20.6613,20.9138,21.1501,21.3721,21.5814,21.7785,21.9538,22.1125,22.2609,22.4027,22.5403,22.6757,22.8103,22.9458,23.082,23.2147,23.3446,23.4722,23.5982,23.7233,23.848,23.9728,24.0981,24.2247,24.24]}},changes={"138":"The basket tips."};
  Object.assign(MapleAudio,{"The basket tips.":["MW-494",1.875]});

  function seconds(context,condition,t){
    const grid=mounts[context+'-'+condition].frames;
    const v=Math.max(0,t*8),i=Math.floor(v);
    return i>=grid.length-1?grid.at(-1):grid[i]+(grid[i+1]-grid[i])*(v-i);
  }
  function replay(context,condition,cuts){
    const g=mounts[context+'-'+condition].frames;
    const spans=[];
    for(const [a,b] of cuts){
      const low=seconds(context,condition,a),high=Math.min(g.at(-1)-.10,seconds(context,condition,b));
      if(high-low<.16)continue;
      const previous=spans.at(-1);
      if(previous&&previous[1]+.12>=low)previous[1]=Math.max(previous[1],high);
      else spans.push([low,high]);
    }
    return spans.length?spans:[[0,g.at(-1)-.1]];
  }
  function prepare(study,step){
    const list=mounts[step.context+'-'+step.condition].lines;
    const old=step.cues;
    step.cues=list.map(([n,at,replacement])=>{
      const cue=old.find(c=>+MapleAudio[c.text][0].slice(3)===n);
      return {...cue,at,text:replacement||((n===444&&!step.condition.startsWith('long'))?cue.text:(changes[n]||cue.text))};
    });
    step.clock=step.cues.map(({text,at})=>{
      const duration=MapleAudio[text][1];
      return [[0,at],[duration,at+duration]];
    });
  }
  function map(points,time,key=0){
    let j=1;
    while(j<points.length-1&&time>=points[j][key])j++;
    const a=points[j-1],b=points[j],slope=(b[1-key]-a[1-key])/(b[key]-a[key]);
    return {at:a[1-key]+Math.max(0,Math.min(time,b[key])-a[key])*slope,slope};
  }
  return {prepare,map,seconds,replay};
})();

// Recovery never relies on the end screen or number of visits alone.
const MapleProgress=(()=>{
  function valid(r,C,version){
    try{
      if(!r||r.version!==version||!r.session_id||r.plan?.length!==6||
        new Set(r.plan.map(p=>p.context)).size!==6||!Array.isArray(r.rows))return false;
      if(C.assignment&&!C.assignment.matches(r))return false;
      const route=C.itinerary(r.plan);
      if(!Number.isInteger(r.index)||r.index<0||r.index>=route.length)return false;
      const counts=C.conditions.map(c=>r.plan.filter(p=>p.condition===c).length);
      if(Math.max(...counts)-Math.min(...counts)>1)return false;
      const confirmed=new Set(route.slice(0,r.index).filter(s=>s.id==='decision').map(s=>s.context));
      for(const [n,{context:id,condition}] of r.plan.entries()){
        const cast=C.contexts[id].cast,donors=cast.slice(0,-1),order=r.orders[id].donors;
        const a=r.story_responses[id];
        if(!C.conditions.includes(condition)||order.length!==donors.length||!donors.every(k=>order.includes(k))||
           a.condition!==condition||a.context!==id||a.visit_position!==n+1||!!a.confirmed!==confirmed.has(id))return false;
        if(!a.confirmed)continue;
        if(a.confirmation_method!=='town_sign'||!Array.isArray(a.resolved_turns))return false;
        const v=RecessSquare.summary(cast,order,a.resolved_turns,true);
        for(const k of donors){
          const b=a.by_child[k];
          for(const f of ['rides_lost','kept','to_hurt_child','nobody_rode','role','side'])
            if(b[f]!==v.by_child[k][f])return false;
          if(b.kept<0)return false;
        }
        if(v.no_changes!==a.explicit_keep_all||v.additional_rides_received!==a.additional_rides_received)return false;
      }
      if(r.draft){
        const s=route[r.index],d=r.draft;
        if(s.id!=='decision'||!Array.isArray(d.moves)||!Array.isArray(d.events))return false;
        const names=r.orders[s.context].donors;
        if(d.selected&&!names.includes(d.selected))return false;
        const seen={};
        for(const m of [...d.moves,...(d.pending?[d.pending]:[])]){
          if(!names.includes(m.name)||!['other','empty'].includes(m.outcome))return false;
          seen[m.name]=(seen[m.name]||0)+1;
          if(seen[m.name]>4||seen[m.name]!==m.turn)return false;
        }
      }
      return !r.completed||confirmed.size===6;
    }catch{return false;}
  }
  function count(run){return run.plan.filter(({context:k})=>run.story_responses[k].confirmed).length;}
  return {valid,count};
})();

host.halt=()=>{Narrator.stop();VisitMedia.release();container.querySelectorAll("video,audio").forEach(m=>m.pause());};
const a=ChildVisit.assignment,age=api.profile.age,id=api.profile.list;
host.reservation=a.assigned(age,a.orderForAge(age).indexOf(id)+1);
(() => {
  const $=selector=>document.querySelector(selector);
  const params=new URLSearchParams(location.search);
  const host=window.MapleHost;
  const review=false;
  const engine=host?.engine||initJsPsych({display_element:$('#study')});
  const {contexts,itinerary,makePlan}=ChildVisit, version='maplewood-'+ChildVisit.id+'-children-pilot1-v1', key=version+'.active';
  const ids=Object.keys(contexts);
  function read(){if(host)return host.read(r=>MapleProgress.valid(r,ChildVisit,version));try{return JSON.parse(sessionStorage.getItem(key));}catch{return null;}}
  function save(){
    if(review)return;
    run.test_trials_completed=MapleProgress.count(run);
    run.completed_test_trials=run.test_trials_completed===6;
    if(assignment&&run.completed){
      // Evaluate the final assignment against the updated count, not the prior visit.
      run.list_completion=assignment.completion(run);
      if(reservation&&!run.list_completion)throw Error('Incomplete assignment.');
    }
    if(host)return host.save(run);
    try{sessionStorage.setItem(key,JSON.stringify(run));}catch{/* Export remains available in this tab. */}}
  function shuffled(list){return engine.randomization.shuffle(list);}
  function slideOrders(plan){
    const firstSide=shuffled([0,1])[0];
    const sides=shuffled(plan.map((_,i)=>(firstSide+i)%2));
    return Object.fromEntries(plan.map(({context},i)=>{
      const donors=contexts[context].cast.slice(0,-1);
      return [context,{donors:sides[i]?donors.reverse():donors}];
    }));
  }
  const prior=review?null:read();
  const assignment=ChildVisit.assignment;
  const reservation=host?.reservation||null;
  if(assignment&&prior&&!assignment.matches(prior,reservation))throw Error('Cannot resume a different assignment.');
  const run=MapleProgress.valid(prior,ChildVisit,version)?prior:{
    version,session_id:engine.randomization.randomID(16),
    ...(assignment?assignment.start(shuffled,reservation):{plan:makePlan(ids,shuffled)}),
    index:0,rows:[],draft:null
  };
  run.orders||=review?Object.fromEntries(ids.map(id=>[id,{donors:contexts[id].cast.slice(0,-1)}])):slideOrders(run.plan);
  run.story_responses||=Object.fromEntries(run.plan.map(({context,condition},i)=>[context,{
    event_id:context,context,condition,...ChildVisit.factors(condition),visit_position:i+1,status:'not_started',confirmed:false
  }]));
  const steps=itinerary(run.plan);
  let cleanup=()=>{},activeMedia=null,reviewTransport=null,reviewHome=()=>{};
  let reviewerOpen=false,frozen=false,pauseAt=0,reviewTime=0,suspendScreen=()=>{};
  const studyTime=()=>(frozen?pauseAt:performance.now())-reviewTime;
  let soundBlocked=false,pageAway=false;
  Narrator.onBlock(value=>{soundBlocked=value;syncPause();});
  function syncPause(){
    const paused=reviewerOpen||document.hidden||pageAway||soundBlocked;
    if(frozen===paused)return;
    if(paused&&host?.diagnostics)host.diagnostics.hidden_count++;
    frozen=paused;
    if(paused)pauseAt=performance.now();else reviewTime+=performance.now()-pauseAt;
    Narrator.suspend(paused);suspendScreen(paused);
  }
  function leftPage(){pageAway=true;syncPause();}
  function returned(){pageAway=false;syncPause();}
  function detach(){
    document.removeEventListener('visibilitychange',syncPause);
    window.removeEventListener('pagehide',leftPage);
    window.removeEventListener('pageshow',returned);
  }
  document.addEventListener('visibilitychange',syncPause);
  window.addEventListener('pagehide',leftPage);
  window.addEventListener('pageshow',returned);
  syncPause();
  const toggle=$('#review-toggle'),space=$('#review-space');
  const nested=review&&window!==window.top;
  toggle.hidden=nested||!!host;
  if(host)$('#display-mode').hidden=true;
  save();
  const full=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
  function syncDisplay(){if(!container.isConnected)return;$('#fullscreen').hidden=full();$('#review-fs').hidden=full();$('#display-mode p').hidden=true;$('#review-fs-help').hidden=true;}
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
    Narrator.stop();Narrator.suspend(frozen);cleanup();cleanup=()=>{};suspendScreen=()=>{};activeMedia=null;reviewTransport=null;
  }
  function present(step,display,ready){
    const img=$('#scenery'),video=$('#film'),land=$('#landscape');
    let disposed=false,selected='',epoch=0,watched=false,canPlay=false;
    let resumeAt=step.reviewAt||(!review&&run.cursor?.index===run.index&&step.id==='story'?run.cursor.at:0),userPaused=!!step.reviewPaused,objectURL=null,fetchController=null;
    let ambient=null,networkRetried=false,loader=null,cancelRetry=()=>{},pendingWake=false;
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
      cancelRetry();
      const box=document.createElement('div');box.className='problem';box.setAttribute('role','status');
      box.innerHTML='<p></p><button type="button" class="pill">Try again</button>';
      box.querySelector('p').textContent=navigator.onLine===false?'We’ll keep your place. Waiting for a connection…':'This part didn’t load. Please try again.';
      const resume=()=>{if(disposed||!box.isConnected)return;cancelRetry();retry();};
      const cancel=VisitMedia.onReconnect(resume);
      cancelRetry=()=>{cancel();box.remove();};
      box.querySelector('button').onclick=resume;display.append(box);
    }
    const cues=step.cues?.length?step.cues:[{at:0,text:step.text}];
    const clock=step.clock;
    let spoken=-1,waiting=false,frame=0,buffering=false;
    // The MP3 drives the story. A slower transfer stays at the contact
    // until the words catch up. No frame loop writes to the audio clock.
    function follow(){
      if(!Narrator.advancing||buffering||Narrator.currentTime<=.001){if(!video.paused)video.pause();return;}
      const {at,slope}=MapleTiming.map(clock[spoken],Narrator.currentTime);
      const errorSeconds=at-video.currentTime;
      if(video.seeking)return;
      if(Math.abs(errorSeconds)>.33){
        video.currentTime=Math.min(at,video.duration-.05);return;
      }
      const next=Math.abs(errorSeconds)<.03?1:Math.max(.85,Math.min(1.15,1+errorSeconds*1.95));
      if(Math.abs(video.playbackRate-next)>.015)video.playbackRate=next;
      if(video.paused&&!video.ended)startVideo();
    }
    function startVideo(){
      const ticket=epoch;
      video.play().catch(e=>{if(ticket===epoch&&!disposed&&e.name!=='AbortError')error(play);});
    }
    function line(i,offset=0){
      spoken=i;
      if(!review&&step.id==='story'){run.cursor={index:run.index,at:cues[i].at};save();}
      const text=cues[i].text;
      Narrator.preload(cues[i+1]?.text);
      const h=display.querySelector('h1');
      if(h)h.textContent=text;
      Narrator.suspend(frozen||userPaused||buffering);Narrator.say(text,wake,offset);
    }
    function wake(){
      if(disposed)return;
      if(userPaused||frozen){pendingWake=true;return;}
      pendingWake=false;
      if(clock){
        if(spoken+1<cues.length){line(spoken+1);return;}
        watched=true;video.pause();
      }
      if(watched){ready();return;}
      if(waiting){waiting=false;caption();play();}
    }
    function caption(){
      if(!step.movie||disposed||!canPlay)return;
      const t=video.currentTime;
      if(clock&&spoken>=0)return;
      let i=0;
      while(i+1<cues.length&&t+.002>=cues[i+1].at)i++;
      if(clock){
        // Ordinary recovery restarts a sentence. Scrubbing keeps its exact frame.
        const offset=review?Math.min(clock[i].at(-1)[0]-.08,MapleTiming.map(clock[i],t,1).at):0;
        line(i,offset);return;
      }
      if(i!==spoken){
        if(spoken>=0&&Narrator.active){
          waiting=true;video.pause();return;
        }
        const span=(cues[i+1]?.at??video.duration)-t;
        video.playbackRate=Math.min(1,Math.max(step.id==='story' ? .48 : .64,span/(Narrator.seconds(cues[i].text)+.025)));
        line(i);
      }
    }
    function watch(){
      cancelAnimationFrame(frame);
      if(disposed||watched||userPaused||frozen||waiting||!canPlay)return;
      caption();if(clock)follow();frame=requestAnimationFrame(watch);
    }
    function play(){
      if(disposed||frozen||document.hidden||userPaused)return;
      if(pendingWake){wake();if(disposed)return;}
      if(!canPlay||watched)return;
      Narrator.suspend(buffering);
      if(waiting&&Narrator.active)return;
      waiting=false;watch();
      if(!clock)startVideo();
    }
    async function source(force=false){
      const storyFrame=step.id==='story'||step.id==='play-story';
      const next=layout();updateFit((ChildVisit.solo&&!!step.context)||storyFrame||step.id.startsWith('meet-'));
      if(!force&&selected===next){
        // A different orientation may already have been cached for this
        // visit. Repeated resizes must still fit the actual file on screen.
        const native=step.movie?video.videoWidth/video.videoHeight:img.naturalWidth/img.naturalHeight;
        if(native&&Math.abs(innerWidth/innerHeight/native-1)>.025)land.classList.add('fit');
        return;
      }
      // Preserve the current movie and its audio across a resize, even
      // during the first download. Reframe rather than reloading mid-line.
      if(step.movie&&!force&&selected&&selected!==next&&location.protocol!=='file:'){
        land.classList.add('fit');return;
      }
      cancelRetry();
      if(canPlay&&Number.isFinite(video.currentTime))resumeAt=video.currentTime;
      if(step.movie){buffering=true;if(spoken>=0)Narrator.suspend(true);}
      const ticket=++epoch;selected=next;canPlay=false;video.pause();releaseURL();
      const stem=ChildVisit.mediaStem(step,next);
      activeMedia=stem+(step.movie?'.mp4':'.jpg');
      const pending=VisitMedia.prepare(step,next,review);
      if(pending){
        loader?.remove();
        const hint=loader=document.createElement('div');
        const caption=display.querySelector('.caption');
        if(caption)caption.style.visibility='hidden';
        hint.className='maple-loading';hint.setAttribute('role','status');
        hint.textContent=step.id==='town'?'Getting the playground ready…':'Getting ready…';display.append(hint);
        try{await pending;}
        catch(e){if(!disposed&&ticket===epoch)error(()=>source(true));return;}
        finally{hint.remove();if(caption&&ticket===epoch)caption.style.visibility='';}
        if(disposed||ticket!==epoch)return;
      }
      if(step.movie)Narrator.preload((cues.filter(c=>c.at<=resumeAt).at(-1)||cues[0])?.text);
      const still=VisitMedia.local(stem+'.jpg'),movie=VisitMedia.local(stem+'.mp4');
      // Keep the previous frame in place while the complete new file loads.
      // Only the play prompt needs a separate high-resolution still.
      const useFrame=step.movie&&movie.startsWith('blob:');
      if(!useFrame){
        land.style.setProperty('--backdrop','url("'+still+'")');
        img.hidden=false;video.hidden=true;
        img.onerror=()=>{if(ticket===epoch){VisitMedia.invalidate(still);error(()=>source(true));}};
        img.src=still;
      }
      if(!step.movie){
        if(ambient){ambient.hidden=true;ambient.src=movie;if(!reviewerOpen)ambient.play().catch(()=>{});}
        img.decode().then(()=>{
          if(disposed||ticket!==epoch)return;
          if(Math.abs(innerWidth/innerHeight/(img.naturalWidth/img.naturalHeight)-1)>.025)land.classList.add('fit');
          ready();
        }).catch(()=>{if(!disposed&&ticket===epoch){VisitMedia.invalidate(still);error(()=>source(true));}});
        return;
      }
      video.onloadeddata=async()=>{
        if(disposed||ticket!==epoch)return;
        // A basic static host may omit media ranges. A local blob gives the
        // reviewer a real seekable timeline there, including on tablet rotation.
        if((review||resumeAt>0)&&!objectURL&&!movie.startsWith('blob:')&&location.protocol!=='file:'&&
           (!video.seekable.length||video.seekable.end(video.seekable.length-1)<(review?video.duration-.12:resumeAt))){
          try{
            fetchController=new AbortController();
            const response=await fetch(stem+'.mp4',{signal:fetchController.signal});
            if(!response.ok)throw Error('Film request failed');
            const data=await response.blob();
            if(disposed||ticket!==epoch)return;
            objectURL=URL.createObjectURL(data);video.src=objectURL;video.load();return;
          }catch(e){if(ticket!==epoch||disposed||e.name==='AbortError')return;error(()=>source(true));return;}
        }
        if(video.videoHeight&&Math.abs(innerWidth/innerHeight/(video.videoWidth/video.videoHeight)-1)>.025)land.classList.add('fit');
        if(useFrame&&land.classList.contains('fit')&&!ChildVisit.solo){
          const frame=document.createElement('canvas');
          frame.width=120;frame.height=Math.max(1,Math.round(120*video.videoHeight/video.videoWidth));
          frame.getContext('2d').drawImage(video,0,0,frame.width,frame.height);
          land.style.setProperty('--backdrop','url("'+frame.toDataURL('image/jpeg',.72)+'")');
        }
        canPlay=true;buffering=false;
        if(watched){video.currentTime=Math.max(0,video.duration-.04);video.hidden=false;img.hidden=true;return;}
        if(resumeAt>.001)video.currentTime=Math.min(resumeAt,Math.max(0,video.duration-.07));
        video.hidden=false;img.hidden=true;play();
      };
      video.ontimeupdate=video.onseeked=caption;
      if(clock){
        video.onwaiting=()=>{
          if(ticket!==epoch||disposed||!canPlay||video.readyState>=3)return;
          buffering=true;Narrator.suspend(true);
        };
        video.oncanplay=()=>{
          if(ticket!==epoch||disposed||!canPlay||!buffering)return;
          buffering=false;if(!userPaused&&!frozen)play();
        };
      }
      video.onended=()=>{caption();if(!disposed&&ticket===epoch){watched=true;if(!Narrator.active)ready();}};
      video.onerror=()=>{
        if(disposed||ticket!==epoch)return;
        buffering=true;Narrator.suspend(true);
        VisitMedia.invalidate(movie);
        const diag=host?.diagnostics;
        if(diag)diag.film_errors++;
        if(!networkRetried&&video.error?.code===2&&navigator.onLine!==false){
          networkRetried=true;
          if(diag)diag.auto_retries++;
          setTimeout(()=>{if(!disposed&&ticket===epoch)source(true);},750);
        }else error(()=>source(true));
      };
      video.src=movie;video.load();
    }
    suspendScreen=paused=>{
      if(paused){video.pause();ambient?.pause();}
      else if(userPaused||buffering)Narrator.suspend(true);
      else if(ambient)ambient.play().catch(()=>{});else play();
    };
    function resize(){source();}
    addEventListener('resize',resize);
    cleanup=()=>{
      disposed=true;cancelRetry();loader?.remove();cancelAnimationFrame(frame);epoch++;if(ambient){ambient.pause();ambient.remove();}releaseURL();video.onwaiting=video.oncanplay=video.onloadeddata=video.onended=video.onerror=video.ontimeupdate=video.onseeked=null;img.onerror=null;video.pause();
      removeEventListener('resize',resize);
    };
    if(review&&step.movie)reviewTransport={
      seek(seconds,pause){
        Narrator.stop();spoken=-1;waiting=false;resumeAt=Math.max(0,seconds);if(pause){userPaused=true;video.pause();}
        if(!canPlay)return;
        watched=false;video.currentTime=Math.min(resumeAt,Math.max(0,video.duration-.025));
        caption();if(!userPaused)play();
      },
      toggle(){
        if(!canPlay)return;
        if(!userPaused&&(!video.paused||Narrator.active)){userPaused=true;Narrator.suspend(true);video.pause();return;}
        if(userPaused&&watched&&Narrator.active){userPaused=false;Narrator.suspend(false);return;}
        if(watched||video.ended){Narrator.stop();spoken=-1;waiting=false;watched=false;video.currentTime=0;}
        userPaused=false;play();
      },
      get paused(){return userPaused;},
      get ready(){return canPlay;}
    };
    source();
  }
  function invitePlay(display,step,ready,complete){
    const host=display.querySelector('.screen'),button=host.querySelector('button');
    host.classList.add('story-invite');
    button.className='story-play';button.setAttribute('aria-label',step.button);
    button.innerHTML='<span class="play-hint-anchor" aria-hidden="true"></span><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 9 Q14 5 18 7 L42 21 Q46 24 42 27 L18 41 Q14 43 14 39Z" fill="currentColor"/></svg>';
    makeLessonHand(host);
    const hint=makeTapGuide(host,studyTime,()=>frozen);
    let started=false,reminded=false;
    function invite(repeat=false){
      if(!button.isConnected||button.disabled)return;
      // MW-054 says “Tap here” at 2.42 s. Point from the first word,
      // then bring the fingertip down on Play as “Tap” starts.
      hint.say(step.text,{
        begin(){if(repeat)reminded=true},
        at:time=>[[button],Math.min(time,1.94)],
        ended:()=>hint.wait(()=>invite(true))
      });
    }
    // Keep the existing flag for help after the initial invitation.
    button.onclick=()=>{button.disabled=true;hint.cancel();complete({play_hint_shown:reminded});};
    present(step,display,()=>{
      if(started)return;
      started=true;ready();button.disabled=false;invite();
    });
    const release=cleanup,before=suspendScreen;
    suspendScreen=paused=>{before(paused);hint.resume()};
    cleanup=()=>{hint.cancel();release()};
  }
  function download(session=run){
    const blob=new Blob([JSON.stringify(session,null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download=ChildVisit.id+'-children-'+session.session_id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
  }
function showStoryProgress(step,run){
  const root=document.getElementById('maple-task');
  if(!root)return;
  const total=run.plan.length;
  const done=MapleProgress.count(run);
  const current=step.position||0;
  const finished=done===total;
  const label=finished?'All '+total+' done!':current?'Story '+current+' of '+total:'Practice';
  const key=label+'-'+done;
  let badge=root.querySelector('#mw-story-progress');
  if(badge?.dataset.stage===key)return;
  if(!badge){
    badge=document.createElement('div');
    badge.id='mw-story-progress';
    badge.setAttribute('role','status');
    badge.setAttribute('aria-atomic','true');
    badge.style.cssText='position:absolute;z-index:45;top:max(6px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:.64em;box-sizing:border-box;padding:.32em .75em;border:1.5px solid #20435a;border-radius:2em;box-shadow:0 2px 0 #16334932;background:#fff;color:#193a50;font:900 clamp(12px,1.65vmin,17px)/1.15 Nunito,system-ui,sans-serif;white-space:nowrap;pointer-events:none;user-select:none';
    root.appendChild(badge);
  }
  badge.dataset.stage=key;
  badge.dataset.completed=String(done);
  badge.dataset.position=String(current);
  const track=document.createElement('span');
  track.setAttribute('aria-hidden','true');
  track.style.cssText='display:flex;align-items:center;gap:.19em';
  for(let i=1;i<=total;i++){
    const part=document.createElement('span');
    const filled=i<=done,active=!filled&&current===i;
    part.style.cssText='box-sizing:border-box;width:clamp(8px,2.2vw,1.1em);border-radius:.22em;height:'+(active?'.86em':'.6em')+';border:1px solid '+(filled?'#17616b':active?'#9d6306':'#a7bac6')+';background:'+(filled?'#197982':active?'#ffcc46':'#e4edf1');
    track.appendChild(part);
  }
  const text=document.createElement('span');
  text.textContent=label;
  badge.replaceChildren(text,track);
}
  function render(display,step,finish){
    stop();
    if(!review)showStoryProgress(step,run);
    if(step.id==='end')VisitMedia.release();
    else if(!review)VisitMedia.schedule(step,steps,run.index,layout());
    if(step.context&&!review&&run.story_responses[step.context].status==='not_started'){
      Object.assign(run.story_responses[step.context],RecessSquare.summary(contexts[step.context].cast,run.orders[step.context].donors,[],false));
      save();
    }
    const onset=studyTime();let closed=false,available=null;
    function complete(extra={}){
      if(closed)return;closed=true;
      const row={phase:step.id,...(step.practice?{practice:true}:{}),event_id:step.context||null,context:step.context||null,condition:step.condition||null,...ChildVisit.factors(step.condition),visit_position:step.position||null,prompt:step.text||null,source_slide:step.slide||null,...(step.cues?{caption_cues:step.cues}:{}),
        media:activeMedia,rt_from_onset_ms:Math.round(studyTime()-onset),
        rt:available===null?null:Math.round(studyTime()-available),...extra};
      stop();finish(row);
    }
    function ready(){if(available===null)available=studyTime();}
    if(step.text){
      display.innerHTML='<section class="screen"><footer class="caption"><h1 tabindex="-1"></h1><button class="pill next" disabled></button></footer></section>';
      const b=display.querySelector('.next'),h=display.querySelector('h1');
      h.textContent=step.text;h.focus({preventScroll:true});
      if(step.id==='play-story'){invitePlay(display,step,ready,complete);return;}
      if(step.autoAdvance||step.id==='town')b.remove();else b.textContent=step.button;
      b.onclick=()=>{if(step.id==='town')enter();complete();};
      present(step,display,()=>{ready();if(step.autoAdvance||step.id==="town")complete();else b.disabled=false;});
    }else{
      display.innerHTML='<section class="screen square-screen"></section>';
      const panel=display.querySelector('.square-screen');
      if(step.practice||step.id==='bars'||step.id==='decision'){
        // Have the town poster decoded before confirmation removes the slides.
        if(step.id==='keep-try'){
          const poster=new Image();
          poster.src=VisitMedia.local('https://explanation-lab.github.io/maplewood-intervening-causes/v-0d771c5f013e5e2b/intervening-causes-1/media/visits/'+layout()+'/square-explore.jpg');
          poster.decode().then(()=>{if(panel.isConnected)$('#scenery').src=poster.src;}).catch(()=>{});
        }
        const session=RecessSquare.open(panel,step,run.orders[step.context],contexts[step.context]?.cast,
          result=>{
            if(step.id==='bars')run.story_responses[step.context].guide_recap_opens=result.recap_opens;
            if(step.id==='decision'){
              const response=run.story_responses[step.context];
              const decisionReplays=result.edit_history.filter(e=>e.type==='open_recap').length;
              Object.assign(response,result,{decision_recap_opens:decisionReplays,
                recap_opens:(response.guide_recap_opens||0)+decisionReplays});
              // Per-decision process data travel on the native trial row.
              // Keep scored records and the shared quota payload unchanged.
              const idle_reminders=run.draft?.idle_reminders||[];
              result={...result,idle_reminders,idle_reminder_count:idle_reminders.length};
              run.draft=null;
            }
            complete(result);
          },step.practice?null:run.draft,state=>{
            run.draft=state;
            // The summary becomes confirmed together with its row and next index.
            if(state.confirmation)return;
            Object.assign(run.story_responses[step.context],RecessSquare.summary(contexts[step.context].cast,run.orders[step.context].donors,state.moves,false));
            return save();
          });
        activeMedia=ChildVisit.sharedRoot+'media/playground/rides';
        cleanup=()=>session.stop();suspendScreen=session.suspend;if(frozen)suspendScreen(true);ready();return;
      }
      present({id:'town'},display,ready);
      panel.innerHTML='<section class="square-panel finish"><h1>'+ChildVisit.thanks+'</h1></section>';
      Narrator.say(ChildVisit.thanks);
      const card=panel.querySelector('.finish');
      if(review){
        const b=document.createElement('button');b.className='pill actions';b.textContent='Back to the beginning';b.onclick=reviewHome;card.append(b);
      }else{
        const clock=ms=>Math.floor(Math.round(ms/1000)/60)+':'+String(Math.round(ms/1000)%60).padStart(2,'0');
        const t=run.timing;
        card.insertAdjacentHTML('beforeend','<details><summary>Review this run</summary><p>Welcome and practice '+clock(t.welcome_practice_ms)+' · First guide '+clock(t.first_guide_ms)+'</p><p>Combined '+clock(t.combined_ms)+' · Whole study '+clock(t.total_ms)+'</p><div class="actions"><button class="pill" id="save-run">Save run</button><button class="pill" id="new-visit">Start over</button></div></details>');
        card.querySelector('#save-run').onclick=()=>download();
        card.querySelector('#new-visit').onclick=()=>{try{sessionStorage.removeItem(key);}catch{}location.reload();};
      }
    }
  }
  class VisitScreen{
    constructor(jsPsych){this.engine=jsPsych;}
    trial(display,trial){
      const step=steps[trial.position];
      api.step(step.id,run.test_trials_completed+1);
      render(display,step,row=>{
        run.rows.push({...row,session_id:run.session_id,version});
        run.cursor=null;
        run.index=trial.position+1;
        run.completed=run.index===steps.length-1&&MapleProgress.count(run)===6;
        if(run.index===steps.length-1&&!run.completed)throw Error('A confirmed story is missing.');
        if(!MapleProgress.valid(run,ChildVisit,version))throw Error('Invalid Maplewood progression.');

        run.timing=ChildVisit.timing(run.rows);
        save();
        if(run.list_completion)row.list_completion=run.list_completion;
        this.engine.finishTrial(host?host.row(run,row):row);
      });
    }
  }

  if(host){
    const screen=new VisitScreen(engine);
    const first=()=>screen.trial($('#study'),{position:run.index});
    host.next=(initial)=>{
      if(run.completed){
        showStoryProgress({id:"end"},run);
        $('#study').innerHTML='<div class="screen square-screen"><section class="square-panel finish"><h1>'+ChildVisit.thanks+'</h1></section></div>';
        const end=()=>{stop();VisitMedia.release();detach();host.finish(run);};
        if(initial)Narrator.begin(()=>Narrator.say(ChildVisit.thanks,end));else Narrator.say(ChildVisit.thanks,end);
      }else if(initial)Narrator.begin(first);else first();
    };
    if(location.protocol==='file:')$('#scenery').src=ChildVisit.mediaStem(steps[0],layout())+'.jpg';
    return;
  }
  if(run.completed){render($('#study'),steps.at(-1),()=>{});return;}
  const timeline=steps.slice(run.index,-1).map((_,i)=>({type:VisitScreen,position:run.index+i}));
  if(location.protocol==='file:')$('#scenery').src=ChildVisit.mediaStem(steps[0],layout())+'.jpg';
  Narrator.begin(()=>engine.run(timeline).then(()=>render($('#study'),steps.at(-1),()=>{})));
})();

  }
  class Visit{
    static info={name:'maplewood-child-screen',version:'1.0.0',parameters:{},data:{}};
    trial(){
      const initial=!started;started=true;
      (initial?mount():Promise.resolve()).then(()=>advance(initial)).catch(protectVisit);
    }
  }
  const task={timeline:[{type:Visit}],loop_function:()=>!done};

  const host={
    engine:jsPsych,voiceRoot:meta.base+'maplewood-voice/v1/',
    diagnostics:{hidden_count:0,auto_retries:0,audio_errors:0,film_errors:0,playground_errors:0},
    read(validate){
      if(api.prior&&!validate(api.prior))throw Error('Invalid checkpoint');
      return api.prior;
    },
    save:api.save,row:(run,row)=>row,
    finish(run){
      if(done)return;
      if(!run.list_completion||run.test_trials_completed!==6)throw Error('Incomplete decisions');
      done=true;
      container.remove();stylesheet.remove();
      document.documentElement.classList.remove(meta.layout);
      jsPsych.finishTrial({local_only:true});
      api.finish(run);
    }
  };
  // Roots and the engine are wired before the first jsPsych trial.
    host.journeyRoot=meta.base+meta.slug+'/media/visits/';
  host.equipmentRoot=host.poseRoot=meta.base+'maplewood-travel/v1/rides/';
  host.townRoot=meta.base+'maplewood-travel/v1/town/';
  host.narrowRoot=meta.base+'maplewood-travel/v1/narrow/';

  jsPsych.run([task]).catch(protectVisit);
  return ()=>{done=true;host.halt?.();};
};
