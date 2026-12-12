/* node --experimental-strip-types tools/console/build.mjs CONSOLE_SOURCE_DIR FROZEN_CLIENT */
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const read=p=>fs.readFileSync(p,'utf8');
const req=createRequire(import.meta.url);
const [consoleRoot,clientPath]=process.argv.slice(2);
const {zipSync,unzipSync}=createRequire(path.resolve(consoleRoot,'package.json'))('fflate');
const {inspectStudyZip,convertStudyZip}=await import(pathToFileURL(path.resolve(consoleRoot,'lib/study-converter.ts')));
const pilots={
  ic1:['intervening-causes-1','intervening_causes/experiment1/pilot2'],
  ic2:['intervening-causes-2','intervening_causes/experiment2/pilot1'],
  ta1:['two-agents-1','two_agents/experiment/pilot1'],
  ta2:['two-agents-2','two_agents/experiment2/pilot1']
};
function assignment(conditions){
  // Permute the pairing structure as well as the labels. XOR preserves both 2x2 margins.
  const factorial=conditions.length===4;
  const templates=factorial?[[0,1,2,3,0,3],[1,2,0,1,3,2]]:[[0,1,2,0,2,1],[0,1,0,2,1,2]];
  const sets=templates.flatMap(template=>conditions.map((_,shift)=>template.map(i=>conditions[factorial?i^shift:(i+shift)%3])));
  for(const list of sets){
    assert.equal(list.length,6);
    assert.equal(new Set(list).size,conditions.length);
    if(factorial){
      assert.equal(list.filter(s=>s.startsWith('long')).length,3);
      assert.equal(list.filter(s=>s.endsWith('original')).length,3);
    }else for(const v of conditions)assert.equal(list.filter(s=>s===v).length,2);
  }
  for(let i=0;i<6;i++)for(const v of conditions)assert.equal(sets.filter(s=>s[i]===v).length*10,20);
  return Object.fromEntries(sets.map((s,i)=>['list_0'+(i+1),s]));
}
function engine(src){
  const part=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert(i>=0&&j>i,a);return src.slice(i,j);};
  const view=part('  const full=', '  function download(')
    .replaceAll(/\$\(\x27#review-fs(-help)?'\)\.hidden=[^;]+;/g,'')
    .replace(/      const local=step.condition[^]*?      const stem=.*?;\n/,'      const stem=\'media/visits/\'+next+\'/\'+(step.file||step.id);\n')
    .replace(/      const stem=\(step.context.*?;\n/,"      const stem='media/visits/'+next+'/'+(step.file||step.id);\n");
  return ("  const review=false;\n"+part('  const $=','  const params=')+part('  const engine=','  const {conditions')+
    part('  function read()', '  const toggle=')
      .replace(/plan:review.*?,\n/,'plan:planForList(),started:Date.now(),\n')
      .replace('/* Export remains available in this tab. */','/* Continue with in-memory answers. */')+
    view+part('  function render(display,step,finish)',"      present({id:'town'},display,ready);")+
    '    }\n  }\n');
}
function mediaDigest(folder){
  const hash=createHash('sha256');
  for(const file of fs.readdirSync(folder,{recursive:true}).sort()){
    const full=path.join(folder,file);
    if(fs.statSync(full).isFile())hash.update(file).update(fs.readFileSync(full));
  }
  return hash.digest('hex');
}
const shared=mediaDigest('docs/shared');
for(const [id,[slug,src]] of Object.entries(pilots)){
  const base=path.resolve('code',src),out='docs/'+slug+'/';
  const story=req(base+'/story.js');
  const lists=assignment(story.conditions);
  const version='maplewood-'+id+'-adult-1.0.0';
  const files={};
  const put=(name,text)=>{files[name]=Buffer.from(text);fs.writeFileSync(out+name,text);};
  const index=read(base+'/../adult/pilot1/index.html')
    .replace(/<base [^>]*>/,'').replace(/<button type="button" id="review-toggle"[^]*?<\/aside>/,'')
    .replace(/<script defer src="[^"]*reviewer.js"><\/script>/,'').replace(/<link rel="stylesheet" href="[^"]*review.css">/,'')
    .replace(/(href|src)="([^"]+\.(?:js|css))"/g,(_,attr,rel)=>{
      const name=path.basename(rel);
      let text=read(path.resolve(base,rel));
      if(name==='study.js'){
        const factors=['context','story_condition',...(id==='ta2'?['chain_length','realized_danger']:[])];
        const params=[
         'const EXPERIMENT_VERSION = '+JSON.stringify(version)+';',
         'const CONDITION_ASSIGNMENT = "counterbalanced_within_participant";',
         'const AVAILABLE_CONDITIONS = '+JSON.stringify(Object.keys(lists))+';',
         'const INTERNAL_FACTORS = '+JSON.stringify(factors)+';',
         'const CONDITION_CELLS = {\n'+story.conditions.map(v=>'  '+v.replaceAll('-','_')+': '+JSON.stringify(v)).join(',\n')+'\n};',
         'const ASSIGNMENTS = '+JSON.stringify(lists,null,2)+';'
        ].join('\n');
        text=params+'\n'+read('tools/console/collection.js').replace('// PARTICIPANT_ENGINE',()=>engine(text));
      }
      if(name==='forms.js')text=text.replace('A random session code identifies your answers. This version saves responses in this browser tab and lets you save an answer file at the end.', 'We use Prolific participant and session IDs to link your submission to your study visit. Your answers are temporarily stored in this browser tab and submitted to the research team when you finish.').replace('maplewood-adult-1','maplewood-adult-prolific-1');
      if(name==='adult.css')text+='\n.collection-status{position:fixed;inset:0;background:#e7f5fb;display:grid;place-content:center;justify-items:center;color:#111;font:700 clamp(18px,2vw,24px) Nunito,sans-serif;text-align:center;padding:6vw}.collection-status p{max-width:36em}\n';
      if(name==='memory.js')text=text.replace("(condition==='accidental'?'':'../pilot1/')+",""); 
      text=text.replace(/(?:\.\.\/)+(?:intervening_causes\/)?(?:experiment1\/)?pilot1\/media\/playground\//g,'../shared/playground/').replace('../pilot1/vendor/nunito.woff2','../shared/nunito.woff2');
      put(name,text);return attr+'="'+name+'"';
    });
  put('index.html',index);
  put('allocation.json',JSON.stringify({version,contexts:Object.keys(story.contexts),target_per_list:10,lists,assets:{shared,media:mediaDigest(out+'media'),reminders:mediaDigest(out+'reminders')}},null,2)+'\n');
  const inspection=await inspectStudyZip(new File([zipSync(files)],slug+'.zip'));
  assert(inspection.outcome==='ready' && inspection.alreadyIntegrated,JSON.stringify(inspection.blockers));
  const client=read(clientPath);
  const result=await convertStudyZip(inspection,{experimentVersion:version,conditionCodes:Object.keys(lists),demographicFields:['age','gender','gender_other','race','race_other','ethnicity','state'],noDemographics:false,assignmentType:'counterbalanced_within_participant'},client);
  const converted=unzipSync(new Uint8Array(await result.blob.arrayBuffer()));
  for(const [k,v] of Object.entries(files))assert.equal(Buffer.compare(v,converted[k]),0,k);
  put('explanation-lab.config.json',converted['explanation-lab.config.json']);
  put('explanation-lab-client.js',client);
  console.log(id,result.config.jsPsychVersion,result.config.internalConditionCells,Object.keys(lists).length*10, result.config.packageFingerprint);
}
