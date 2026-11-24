// Both the participant and reviewer use these uninterrupted films and silent greetings.
const {chromium}=require('playwright');
const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const {contexts,conditions,lengths,storyFile,greetingFile,journeyFile}=require('../story.js');
const set=process.argv.find(s=>s.startsWith('--set='))?.slice(6)||'wagon';
if(!contexts[set])throw Error('Unknown set '+set);
const {cast}=contexts[set];
const fps=24,media=path.resolve(__dirname,'../media');
const sizes={wide:[1600,900],tablet:[1200,900],portrait:[900,1200]};
const samples=process.argv.includes('--samples');
const greetingsOnly=process.argv.includes('--greetings-only');
const storyOnly=process.argv.includes('--story-only');
const selected=process.argv.find(arg=>arg.startsWith('--condition='))?.slice(12);
if(selected&&!conditions.includes(selected))throw Error('Unknown condition '+selected);
const doorsOnly=process.argv.includes('--doors-only');
const neighborhood=['picnic','puddle','steps'].includes(set);
const only=process.argv.find(s=>s.startsWith('--layout='))?.slice(9);
const binary=process.env.FFMPEG_PATH||'ffmpeg';
async function capture(page,task){
  const jpg=await page.evaluate(task=>{
    if(task.kind==='greeting')return drawGreeting(task.name,task.frame/24,task.condition).toDataURL('image/jpeg',.92);
    if(task.kind==='town')drawTown(task.id,task.frame/24,task.condition);
    else drawPose(task.condition,task.frame/24);
    return document.querySelector('canvas').toDataURL('image/jpeg',.92);
  },task);
  return Buffer.from(jpg.split(',')[1],'base64');
}
async function movie(page,dir,id,base,start,end){
  if(samples){
    for(const f of new Set([start,Math.floor((start+end)/2),end-1]))await fs.writeFile(path.join(dir,id+'-'+f+'.jpg'),await capture(page,{...base,frame:f}));
    return;
  }
  const temp=path.join(dir,id+'.part.mp4');
  const ff=spawn(binary,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',temp],{stdio:['pipe','inherit','inherit']});
  const close=once(ff,'close');
  try{
    for(let frame=start;frame<end;frame++){
      const bytes=await capture(page,{...base,frame});
      if(!ff.stdin.write(bytes))await once(ff.stdin,'drain');
      if(frame===start)await fs.writeFile(path.join(dir,id+'.jpg'),bytes);
      if(id==='wagon-story-accidental'&&frame===77&&path.basename(dir)==='wide')await fs.writeFile(path.join(media,'hill.jpg'),bytes);
    }
    ff.stdin.end();
    const [status]=await close;if(status)throw Error('FFmpeg exit '+status);
    await fs.rename(temp,path.join(dir,id+'.mp4'));
  }finally{if(ff.exitCode===null)ff.kill();}
}
async function main(){
  if(only&&!sizes[only])throw Error('Unknown layout '+only);
  const output=samples?await fs.mkdtemp(path.join(os.tmpdir(),'maplewood-')):path.join(media,'visits');
  console.log('Output',output);
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--enable-unsafe-swiftshader']});
  try{
    const page=await browser.newPage();
    page.on('pageerror',e=>console.error(e));
    page.on('requestfailed',r=>console.error('Load failed',r.url(),r.failure()?.errorText));
    const url=new URL(process.argv[2]);url.searchParams.set('capture','1');if(set!=='wagon')url.searchParams.set('room',set);
    for(const [layout,[w,h]] of Object.entries(sizes)){
      if(only&&only!==layout)continue;
      await page.setViewportSize({width:samples?Math.round(w*.65):w,height:samples?Math.round(h*.65):h});
      for(let attempt=1;attempt<=3;attempt++){
        await page.goto(url.href);
        try{
          await page.waitForFunction(()=>window.sceneReady instanceof Promise,null,{timeout:9000});
          await page.evaluate(()=>window.sceneReady);break;
        }catch(err){if(attempt===3)throw err;}
      }
      const dir=path.join(output,layout);await fs.mkdir(dir,{recursive:true});
      if((doorsOnly||process.argv.includes('--town'))&&set==='wagon'){
        if(!doorsOnly)await movie(page,dir,'town',{kind:'town',id:'town'},0,fps*5);
        for(const id of ['to-hill','to-square','to-blocks','from-blocks','to-shelf','from-shelf']){
          if(doorsOnly&&!/blocks|shelf/.test(id))continue;
          const door=process.argv.find(a=>a.startsWith('--door='))?.slice(7);
          if(door&&!id.endsWith(door))continue;
          await page.evaluate(id=>prepareTown(id),id);
          const indoor=/blocks|shelf/.test(id);
          for(const condition of indoor?(selected?[selected]:conditions):['intentional']){
            const file=journeyFile(id,condition);
            await movie(page,dir,file,{kind:'town',id,condition},0,fps*(indoor?6.5:4));
          }
        }
      }
      if(neighborhood&&!samples&&!storyOnly&&!greetingsOnly&&!process.argv.includes('--performances-only')){
        const town=await browser.newPage({viewport:{width:w,height:h}});
        const entry=new URL(url);entry.searchParams.delete('room');await town.goto(entry.href);
        await town.evaluate(()=>window.sceneReady);
        for(const id of [contexts[set].out,contexts[set].back]){
          await town.evaluate(id=>prepareTown(id),id);
          for(const c of id===contexts[set].out?['careless']:conditions){
            await movie(town,dir,journeyFile(id,c),{kind:'town',id,condition:c},0,fps*6.5);
          }
        }
        await town.close();
      }
      if(doorsOnly){console.log('Finished doors',layout);continue;}
      for(const condition of selected?[selected]:conditions){
        const filename=storyFile(set,condition);
        if(!greetingsOnly)await movie(page,dir,filename,{kind:'story',condition},0,lengths[set]*fps);
        if(!greetingsOnly&&layout==='wide'&&!samples&&set==='wagon')await fs.copyFile(path.join(dir,filename+'.mp4'),path.join(media,condition+'.mp4'));
        if(!storyOnly&&(!neighborhood||condition===(selected||conditions[0])))for(const name of cast)await movie(page,dir,greetingFile(set,name,condition),{kind:'greeting',name,condition},0,84);
      }
      console.log('Finished',layout);
    }
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
