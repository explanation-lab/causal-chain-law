// Render arrivals, the two waves and the matching departure for each outcome.
// One square camera master preserves the same performance across three crops.
const path=require('node:path'),fs=require('node:fs/promises'),{pathToFileURL}=require('node:url');
const {spawn,execFileSync}=require('node:child_process'),{once}=require('node:events'),{chromium}=require('playwright');
const formats={landscape:[960,720,960,720],wide:[1280,720,1280,720],portrait:[960,1280,720,960]};
async function renderVisits(root,args=[]){
 const S=require(path.join(root,'story.js')),ff=process.env.FFMPEG_PATH||'ffmpeg';
 const selected=args.filter(a=>Object.hasOwn(S.contexts,a));
 const ids=selected.length?selected:process.env.CONTEXTS?.split(',')||Object.keys(S.contexts);
 const sample=args.includes('--visit-samples');
 if(!sample)execFileSync(ff,['-version'],{stdio:'ignore'});
 const layouts=args.includes('--wide-only')?['wide']:process.env.LAYOUTS?.split(',')||Object.keys(formats);
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--allow-file-access-from-files','--use-angle=metal','--enable-unsafe-swiftshader']});
 try{for(const id of ids){
  const page=await browser.newPage({viewport:{width:1280,height:1280}});
  page.on('pageerror',err=>console.error(id,err));
  await page.goto(pathToFileURL(path.join(root,'author/studio.html')).href+'?context='+id);
  await page.evaluate(async()=>{await sceneReady;stage.renderer.setSize(1280,1280);window.drawVisit=await createVisitCamera();});
  const clips=[['arrival',S.conditions[0],id+'-in',8],...['hello0','hello1'].map((v,i)=>[v,S.conditions[0],id+'-hello-'+i,4.125]),
    ...S.conditions.map((c,i)=>['return',c,id+'-out'+(i?'-'+c:''),8])];
  for(const [mode,c,name,duration] of clips){
   if(args.includes('--returns-only')&&mode!=='return')continue;
   if(args.includes('--welcome-only')&&mode==='return')continue;
   if(args.includes('--greetings-only')&&!mode.startsWith('hello'))continue;
   const tasks=layouts.map(l=>({layout:l,dir:path.join(root,'media/visits',l)}));
   for(const task of tasks)await fs.mkdir(task.dir,{recursive:true});
   if(!sample&&!args.includes('--rebuild')&&(await Promise.all(tasks.map(v=>fs.access(path.join(v.dir,name+'.mp4')).then(()=>true,()=>false)))).every(Boolean))continue;
   const snapshots=sample?(mode==='arrival'?[0,2.6,3.55,4.18,4.8,5.7,6.5,7.95]:mode==='return'?[.04,2.5,5.7,7.95]:[.02,.9,1.55,2.25,4.0]):null;
   const pending=sample?[]:tasks.map(({layout,dir})=>{
    const [cw,ch,w,h]=formats[layout],temp=path.join(dir,name+'.partial.mp4');
    const proc=spawn(ff,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-vf',`crop=${cw}:${ch},scale=${w}:${h},setsar=1`,'-threads','2','-an','-c:v','libx264','-pix_fmt','yuv420p','-preset','veryfast','-crf','21','-movflags','+faststart',temp],{stdio:['pipe','inherit','inherit']});
    return {proc,done:once(proc,'close'),temp,dir};
   });
   try{
    const n=snapshots?snapshots.length:Math.round(duration*24);
    for(let i=0;i<n;i+=4){
     const times=Array.from({length:Math.min(4,n-i)},(_,j)=>snapshots?snapshots[i+j]:(i+j)/24);
     const frames=await page.evaluate(({times,mode,c,duration})=>times.map(t=>drawVisit(mode,t,c,duration).toDataURL('image/jpeg',.92).split(',')[1]),{times,mode,c,duration});
     for(let j=0;j<frames.length;j++){
      const data=Buffer.from(frames[j],'base64');
      if(sample){const dir=path.join(process.env.SAMPLE_DIR||require('node:os').tmpdir(),path.basename(path.dirname(root)));await fs.mkdir(dir,{recursive:true});await fs.writeFile(path.join(dir,name+'-'+times[j]+'.jpg'),data);}
      else await Promise.all(pending.map(({proc})=>proc.stdin.write(data)?null:once(proc.stdin,'drain')));
     }
    }
    for(const {proc}of pending)proc.stdin.end();
    for(const {done,temp,dir}of pending){
     if((await done)[0])throw Error('Could not encode '+temp);
     const movie=path.join(dir,name+'.mp4');await fs.rename(temp,movie);
     const poster=spawn(ff,['-loglevel','error','-y','-i',movie,'-frames:v','1','-q:v','3',path.join(dir,name+'.jpg')],{stdio:'ignore'});
     if((await once(poster,'close'))[0])throw Error('Could not write poster for '+movie);
    }
   }finally{for(const {proc}of pending)if(proc.exitCode===null)proc.kill();}
   console.log(path.basename(path.dirname(root)),name);
  }
  await page.close();
 }}finally{await browser.close();}
}
module.exports=renderVisits;
if(require.main===module)renderVisits(path.resolve(process.argv[2]),process.argv.slice(3)).catch(e=>{console.error(e);process.exitCode=1;});
