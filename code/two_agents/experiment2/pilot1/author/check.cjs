// Run with Node for allocation and assignment checks. Pass a local index.html
// to also exercise the real desktop reviewer, replay, timing and touch targets.
const assert=require('node:assert/strict'),fs=require('node:fs'),{pathToFileURL}=require('node:url'),path=require('node:path');
const S=require('../story.js'),R=require('../../../experiment/pilot1/recess.js');
const {visitFilms,slideFraming}=require('../../../experiment/pilot1/author/visit_checks.cjs');
const ids=Object.keys(S.contexts),mix=a=>{for(let j=a.length-1;j>0;j--){const k=Math.floor(Math.random()*(j+1));[a[k],a[j]]=[a[j],a[k]];}return a;};
for(let i=0;i<1000;i++){
 const plan=S.makePlan(i%2?ids:[...ids,'extra-a','extra-b'],mix);
 assert.equal(new Set(plan.map(s=>s.context)).size,6);
 assert.equal(new Set(plan.map(s=>s.condition)).size,4);
 assert.equal(plan.filter(s=>S.factors(s.condition).chain_length==='long').length,3);
 assert.equal(plan.filter(s=>S.factors(s.condition).original_risk_realized).length,3);
 for(const condition of S.conditions)assert([1,2].includes(plan.filter(s=>s.condition===condition).length));
}
for(const {cast} of Object.values(S.contexts)){
 const actor=cast[0];for(const [given,skipped,confirmed] of [[2,1,true],[0,4,true],[4,0,true],[0,0,true],[0,0,false]]){
  const moves=[...Array(given).fill('other'),...Array(skipped).fill('empty')].map(outcome=>({name:actor,outcome}));
  const s=R.summary(cast,[actor],moves,confirmed),a=s.by_child[actor];assert.equal(a.rides_lost,confirmed?given+skipped:null);
  assert.equal(a.kept,confirmed?4-given-skipped:null);assert.equal(s.additional_rides_received,confirmed?given:null);
  assert.equal(s.no_changes,confirmed?!moves.length:null);
 }
}
console.log('1,000 assignments and per-actor allocation checks passed.');
async function browserCheck(index){
 const {chromium}=require('playwright');
 const url=pathToFileURL(path.resolve(index)).href,browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 try{for(const [width,height] of [[1280,800],[768,1024]]){
  const c=await browser.newContext({viewport:{width,height},hasTouch:true,acceptDownloads:true}),p=await c.newPage(),errors=[];
  const earlier={version:'maplewood-two-agents-exp2-pilot1-v1',session_id:'earlier-film-test',rows:[{phase:'story',context:'marbles'}]};
  await c.addInitScript(previous=>sessionStorage.setItem(previous.version+'.active',JSON.stringify(previous)),earlier);
  p.on('pageerror',e=>errors.push(e.stack||e.message));
  p.on('requestfailed',r=>{if(!r.failure().errorText.includes('ABORTED'))errors.push(r.failure().errorText+' '+r.url().slice(0,120));});
  await p.goto(url);await p.locator('#review-toggle').waitFor();const store=()=>p.evaluate(()=>sessionStorage.getItem('maplewood-two-agents-exp2-pilot1-v2.active'));
  const before=await store();assert(before);
  await p.locator('#review-toggle').click();const r=p.frameLocator('#review-space iframe');
  await r.locator('#step option:checked').filter({hasText:'Welcome to Maplewood'}).waitFor({state:'attached'});
  const download=p.waitForEvent('download');
  await r.getByRole('button',{name:'Save earlier answers (v1)'}).click();
  assert.deepEqual(JSON.parse(fs.readFileSync(await (await download).path())),earlier);
  for(const id of ids){
   await r.locator('#venue').selectOption(id);
   for(const condition of S.conditions){
    await r.locator('#condition').selectOption(condition);await r.locator('#step').selectOption('story.beat-3');
    const cue=S.captions(id,condition)[3];
    await r.locator('#film').evaluate((v,at)=>new Promise((ok,fail)=>{const limit=performance.now()+6500;function check(){
     if(v.readyState>=2&&v.currentTime>=at-.04&&v.currentTime<at+1.60){ok();return;}if(performance.now()>limit){fail(Error('Reviewer failed to seek '+v.currentSrc));return;}setTimeout(check,20);}check();}),cue.at);
    const film=await r.locator('#film').evaluate(v=>({src:v.currentSrc,duration:v.duration,paused:v.paused}));
    assert(film.src.endsWith(id+'-'+condition+'.mp4'));assert.equal(film.duration,S.duration);assert.equal(film.paused,false);
    const layout=S.filmLayout(width/height),dimensions={wide:[1280,720],landscape:[960,720],portrait:[720,960]};
    const rendered=await r.locator('#film').evaluate(v=>[v.videoWidth,v.videoHeight,v.currentSrc]);
    assert.deepEqual(rendered.slice(0,2),dimensions[layout]);assert(rendered[2].includes('/visits/'+layout+'/'));
    const text=await r.locator('.caption h1').innerText();assert.equal(text,S.captions(id,condition)[3].text);
    await visitFilms(r,S,id,condition,condition===S.conditions[0]);
   }
  }
  await r.locator('#venue').selectOption('marbles');await r.locator('#return-visit').selectOption('2');await r.locator('#step').selectOption('decision');
  await r.locator('[data-person="Leo"]:enabled').waitFor();assert.equal(await r.locator('.yard-person').count(),2);assert.equal(await r.locator('.wait-hit').count(),1);
  await r.locator('#show-review').click();await r.locator('.story-memory').evaluate(im=>im.decode());
  await slideFraming(r);
  await r.locator('#study').evaluate(host=>{
   window.outcomeTimings=[];let start;
   host.addEventListener('click',e=>{if(e.target.closest('[data-person="Sam"],[data-spot]'))start=performance.now();},true);
   new MutationObserver(()=>{if(start&&host.querySelector('.ride-yard')?.dataset.phase==='ready'){outcomeTimings.push(performance.now()-start);start=null;}}).observe(host,{subtree:true,attributes:true,attributeFilter:['data-phase']});
  });
  for(const target of ['[data-person="Sam"]','[data-spot="Leo"]']){
   await r.locator('[data-person="Leo"]').tap();await r.locator(target).tap();await r.locator('.ride-yard[data-phase=playing]').waitFor();await r.locator('.ride-yard[data-phase=ready]').waitFor();
  }
  const times=await r.locator('#study').evaluate(()=>window.outcomeTimings);assert.equal(times.length,2);for(const t of times)assert(Math.abs(t-3000)<200,'Tap to ready '+t);
  await r.locator('.replay-sign').tap();await r.locator('dialog video').evaluate(v=>new Promise((ok,fail)=>{if(v.readyState>=2)ok();else{v.addEventListener('loadeddata',ok,{once:true});v.addEventListener('error',fail,{once:true});}}));
  assert((await r.locator('dialog video').evaluate(v=>v.currentSrc)).includes('/visits/'+S.filmLayout(width/height)+'/'));
  await r.locator('dialog button').tap();
  assert.equal(await r.locator('[data-person=Leo] .spent').count(),2);assert.equal(await r.locator('[data-person=Sam] .spent').count(),1);
  await r.locator('.town-sign').tap();await r.locator('[data-action=back]:enabled').tap();await r.locator('.town-sign').tap();await r.locator('[data-action=finish]:enabled').tap();
  await p.locator('#review-toggle').click();assert.equal(await store(),before);
  assert.deepEqual(errors,[]);console.log(width+'×'+height+' reviewer: 24 film chapters, matching captions, replay, isolated data; tap-to-ready '+times.map(Math.round).join(', ')+' ms');
  await p.goto(new URL('script.html',url).href);
  assert.equal(await p.locator('main table').count(),24);
  for(const key of ['cracked board','fountain','mud beside the bench','folds back the mat','dry drain cover','hole in the grass'])assert((await p.locator('main').innerText()).includes(key));
  await c.close();
 }}finally{await browser.close();}
}
if(process.argv[2])browserCheck(process.argv[2]).catch(e=>{console.error(e);process.exitCode=1;});
