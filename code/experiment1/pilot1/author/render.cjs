// Render each distinct story beat once per framing; the two audiences share these files.
const {chromium}=require('playwright');
const fs=require('node:fs/promises');
const path=require('node:path');
const os=require('node:os');
const {spawn,spawnSync}=require('node:child_process');
const {once}=require('node:events');
const {contexts,conditions,clip}=require('../story.js');
const set=process.argv.find(s=>s.startsWith('--set='))?.slice(6)||'wagon';
if(!contexts[set])throw Error('Unknown set '+set);
const {beats,cast}=contexts[set];
const fps=24,media=path.resolve(__dirname,'../media');
const sizes={wide:[1600,900],tablet:[1200,900],portrait:[810,1440]};
const samples=process.argv.includes('--samples');
const only=process.argv.find(s=>s.startsWith('--layout='))?.slice(9);
const binary=process.env.FFMPEG_PATH||'ffmpeg';
async function capture(page,task){
  const jpg=await page.evaluate(task=>{
    if(task.kind==='portrait')return castPortrait(task.name);
    if(task.kind==='meet')drawMeet(task.name);
    else if(task.kind==='town')drawTown(task.id,task.frame/24);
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
      if(id==='pull'&&frame===54&&path.basename(dir)==='wide')await fs.writeFile(path.join(media,'hill.jpg'),bytes);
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
      await page.goto(url.href);
      try{await page.waitForFunction(()=>window.sceneReady instanceof Promise,null,{timeout:9000});}
      catch{await page.reload();await page.waitForFunction(()=>window.sceneReady instanceof Promise);}
      await page.evaluate(()=>window.sceneReady);
      const dir=path.join(output,layout);await fs.mkdir(dir,{recursive:true});
      if(set==='wagon')await fs.writeFile(path.join(dir,'town.jpg'),await capture(page,{kind:'town',id:'town',frame:0}));
      for(const name of cast){
        await fs.writeFile(path.join(dir,'meet-'+name.toLowerCase()+'.jpg'),await capture(page,{kind:'meet',name}));
        if(layout==='wide'&&!samples)await fs.writeFile(path.join(media,name.toLowerCase()+'.jpg'),await capture(page,{kind:'portrait',name}));
      }
      for(const id of set==='wagon'?['to-hill','to-square','to-blocks','from-blocks','to-shelf','from-shelf']:[])await movie(page,dir,id,{kind:'town',id},0,fps*4);
      for(const b of beats){
        for(const c of (b.texts||b.perCondition)?conditions:['careless']){
          const id=clip(set,b,c);
          await movie(page,dir,id,{kind:'story',condition:c},b.start,b.end);
        }
      }
      if(layout==='wide'&&!samples&&set==='wagon'){
        for(const c of conditions){
          const list=beats.map(b=>"file '"+(b.texts?b.id+'-'+c:b.id)+".mp4'").join('\n');
          const manifest=path.join(dir,c+'.concat');await fs.writeFile(manifest,list);
          try{
            const result=spawnSync(binary,['-loglevel','error','-y','-f','concat','-safe','0','-i',manifest,'-c','copy','-movflags','+faststart',path.join(media,c+'.mp4')],{stdio:'inherit'});
            if(result.status!==0)throw Error('Cannot assemble '+c);
          }finally{await fs.unlink(manifest);}
        }
      }
      console.log('Finished',layout);
    }
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
