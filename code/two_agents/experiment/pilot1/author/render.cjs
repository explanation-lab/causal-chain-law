// STUDIO_URL can override the local authoring page. CHROMIUM_PATH and
// FFMPEG_PATH may point to local installations. Pass --samples to inspect poses.
const {chromium}=require('playwright'),fs=require('node:fs/promises'),path=require('node:path'),{once}=require('node:events'),{spawn}=require('node:child_process');
const story=require('../story.js'),root=path.resolve(__dirname,'..'),samples=process.argv.includes('--samples');
const url=process.env.STUDIO_URL||require('node:url').pathToFileURL(path.join(__dirname,'studio.html')).href;
const ff=process.env.FFMPEG_PATH||'ffmpeg',fps=24;
async function encode(page,dir,name,mode,condition,length){
 const file=path.join(dir,name+'.mp4');
 if(!samples&&!process.argv.includes('--rebuild')&&!(process.argv.includes('--greetings')&&mode.startsWith('hello'))){try{await fs.access(file);return;}catch{}}
 const span=samples?[0,4.9,7.6,12,15.6,18.7,21]:null;
 const child=samples?null:spawn(ff,['-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-preset','veryfast','-crf','21','-pix_fmt','yuv420p','-threads','2','-movflags','+faststart',file+'.partial.mp4'],{stdio:['pipe','inherit','inherit']});
 const done=child&&once(child,'close');
 const total=samples?span.length:Math.round(length*fps);
 for(let i=0;i<total;i+=8){
  const times=Array.from({length:Math.min(8,total-i)},(_,j)=>samples?span[i+j]:(i+j)/fps);
  const images=await page.evaluate(({mode,condition,times})=>times.map(t=>drawStudy(mode,t,condition).toDataURL('image/jpeg',.89).split(',')[1]),{mode,condition,times});
  for(let j=0;j<images.length;j++){const data=Buffer.from(images[j],'base64');
   if(samples)await fs.writeFile(path.join(dir,name+'-'+(i+j)+'.jpg'),data);
   else{if(!child.stdin.write(data))await once(child.stdin,'drain');if(!i&&!j)await fs.writeFile(path.join(dir,name+'.jpg'),data);}
  }
 }
 if(child){child.stdin.end();if((await done)[0])throw Error('Could not encode '+file);await fs.rename(file+'.partial.mp4',file);}
}
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--allow-file-access-from-files','--enable-unsafe-swiftshader','--use-angle=metal']});
 try{
  const requested=process.argv.slice(2).filter(a=>Object.hasOwn(story.contexts,a));
  const ids=requested.length?requested:process.env.CONTEXTS?.split(',')||Object.keys(story.contexts);
  for(const id of ids){
   for(const [layout,size] of [['landscape',[960,720]],['portrait',[720,960]],['wide',[1280,720]]]){
    if(process.argv.includes('--wide-only')&&layout!=='wide')continue;
    const dir=samples?'/private/tmp/scope-samples/'+layout:path.join(root,'media/visits',layout);await fs.mkdir(dir,{recursive:true});
    const page=await browser.newPage({viewport:{width:size[0],height:size[1]}});page.on('pageerror',e=>console.error(e));await page.goto(url+'?context='+id);await page.evaluate(()=>sceneReady);
    for(const c of story.conditions){await encode(page,dir,id+'-'+c,'story',c,22.5);
    }
    if(!samples&&layout==='landscape'){
     await page.setViewportSize({width:1000,height:460});await page.reload();await page.evaluate(()=>sceneReady);
     for(const c of story.conditions){const data=await page.evaluate(c=>drawStudy('memory',21,c).toDataURL('image/jpeg',.94).split(',')[1],c);
      await fs.writeFile(path.join(root,'media/reminders',id+'-'+c+'.jpg'),Buffer.from(data,'base64'));}
    }
    await page.close();console.log(id,layout,new Date().toISOString());
   }
  }
 }finally{await browser.close();}
}
const renderVisits=require('./render_visits.cjs');
main().then(()=>{
 if(!samples)return renderVisits(root,process.argv.slice(2).flatMap(arg=>arg==='--greetings'?['--greetings-only','--rebuild']:[arg]));
}).catch(e=>{console.error(e);process.exitCode=1;});
