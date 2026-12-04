// Render the Blender rigs with an open vertical frame, then crop the same action
// for both participant orientations. Install Playwright and provide FFMPEG_PATH.
const {chromium}=require('playwright'),fs=require('node:fs/promises'),path=require('node:path'),{pathToFileURL}=require('node:url'),{once}=require('node:events'),{spawn}=require('node:child_process');
const story=require('../story.js'),root=path.resolve(__dirname,'..'),ff=process.env.FFMPEG_PATH||'ffmpeg';
const args=process.argv.slice(2),ids=args.filter(a=>Object.hasOwn(story.contexts,a)),samples=args.includes('--samples');
// The 960-pixel middle is the original tablet composition. Open the camera
// laterally for wide screens and vertically for portrait, at the same scale.
const master={width:1280,height:args.includes('--wide-only')?720:1280,core:960};
const layouts={landscape:[960,720],portrait:[720,960],wide:[1280,720]};
const selected=args.includes('--wide-only')?['wide']:Object.keys(layouts);
const output=process.env.SAMPLE_DIR||require('node:os').tmpdir()+'/two-agents-study2-frames';
async function renderClip(page,id,mode,c,name,length){
 const folders=selected.map(l=>path.join(root,'media/visits',l));
 const files=folders.map(d=>path.join(d,name+'.mp4'));
 if(!args.includes('--rebuild')&&await Promise.all(files.map(f=>fs.stat(f).then(s=>s.size>1024).catch(()=>false))).then(ok=>ok.every(Boolean)))return;
 const masters=path.join(folders[0],name+'.working.mp4');
 const enc=spawn(ff,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-threads','3','-preset','veryfast','-crf','17','-pix_fmt','yuv420p',masters],{stdio:['pipe','inherit','inherit']});
 const done=once(enc,'close');
 try{
  for(let i=0;i<length*24;i+=6){
   const times=Array.from({length:Math.min(6,Math.ceil(length*24)-i)},(_,k)=>(i+k)/24);
   const frames=await page.evaluate(({mode,c,times})=>times.map(t=>drawStudy(mode,t,c).toDataURL('image/jpeg',.90).split(',')[1]),{mode,c,times});
   for(const f of frames)if(!enc.stdin.write(Buffer.from(f,'base64')))await once(enc.stdin,'drain');
  }
  enc.stdin.end();if((await done)[0])throw Error('Encoding failed for '+name);
  for(const layout of selected){
   const [w,h]=layouts[layout];
   const dir=path.join(root,'media/visits',layout),out=path.join(dir,name+'.mp4'),part=out+'.partial.mp4';
   const cropWidth=layout==='wide'?master.width:master.core;
   await encode(['-i',masters,'-vf','crop='+cropWidth+':'+(cropWidth*h/w)+',scale='+w+':'+h+',setsar=1','-threads','2','-c:v','libx264','-preset','veryfast','-crf','20','-movflags','+faststart',part]);
   await encode(['-i',part,'-frames:v','1','-q:v','3',path.join(dir,name+'.jpg')]);
   await fs.rename(part,out);
  }
 }finally{if(enc.exitCode===null)enc.kill();await fs.rm(masters,{force:true});}
}
async function encode(args){
 const task=spawn(ff,['-hide_banner','-loglevel','error','-y',...args],{stdio:['ignore','inherit','inherit']});
 if((await once(task,'close'))[0])throw Error('FFmpeg could not write '+args.at(-1));
}
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--allow-file-access-from-files','--use-angle=metal','--enable-unsafe-swiftshader']});
 try{
  for(const l of Object.keys(layouts))await fs.mkdir(path.join(root,'media/visits',l),{recursive:true});
  if(samples)await fs.mkdir(output,{recursive:true});
  await fs.mkdir(path.join(root,'media/reminders'),{recursive:true});
  for(const id of (ids.length?ids:Object.keys(story.contexts))){
   const page=await browser.newPage({viewport:samples?{width:800,height:570}:{width:master.width,height:master.height}});
   page.on('pageerror',e=>console.error(id,e));page.on('console',m=>{if(m.type()==='error')console.error(m.text());});
   await page.goto(pathToFileURL(path.join(__dirname,'studio.html')).href+'?context='+id);
   await page.evaluate(()=>sceneReady);
   if(samples){
    for(const c of story.conditions)for(const t of [0,5.7,8.84,11.38,14.87,16.65,19.5]){
     const data=await page.evaluate(([c,t])=>drawStudy('story',t,c).toDataURL('image/jpeg',.86).split(',')[1],[c,t]);await fs.writeFile(path.join(output,id+'-'+c+'-'+t+'.jpg'),Buffer.from(data,'base64'));
    }
    console.log('Inspected',id);await page.close();continue;
   }
   await page.evaluate(({width,height,core})=>setStudioSize(width,height,core),master);
   const only=process.env.TAKES?.split(',')||story.conditions;
   for(const c of only){await renderClip(page,id,'story',c,story.storyFile(id,c),story.duration);console.log(id,c,'story');}
   for(const layout of selected){
    const [w,h]=layouts[layout];
    const vista=await page.evaluate(([w,h,c])=>{setStudioSize(w,h,w>960?960:w);return drawStudy('vista',0,c).toDataURL('image/jpeg',.94).split(',')[1];},[w,h,story.conditions[0]]);
    await fs.writeFile(path.join(root,'media/visits',layout,id+'-vista.jpg'),Buffer.from(vista,'base64'));
   }
   if(args.includes('--wide-only')){await page.close();continue;}
   await page.setViewportSize({width:1000,height:460});await page.evaluate(()=>setStudioSize(1000,460));
   for(const c of only){const data=await page.evaluate(c=>drawStudy('memory',20.80,c).toDataURL('image/jpeg',.92).split(',')[1],c);await fs.writeFile(path.join(root,'media/reminders',id+'-'+c+'.jpg'),Buffer.from(data,'base64'));}
   await page.close();console.log('Finished',id);
  }
 }finally{await browser.close();}
}
const renderVisits=require('../../../experiment/pilot1/author/render_visits.cjs');
main().then(()=>{
 if(!samples)return renderVisits(root,process.argv.slice(2).flatMap(arg=>arg==='--greetings'?['--greetings-only','--rebuild']:[arg]));
}).catch(e=>{console.error(e);process.exitCode=1;});
