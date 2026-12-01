const {chromium}=require('playwright');
const fs=require('node:fs/promises'),path=require('node:path'),os=require('node:os'),{execFileSync}=require('node:child_process');
const root=process.argv[2],out=path.resolve(__dirname,'../media/reminders');
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:900,height:450}});
  for(const [id,at] of Object.entries({wagon:19.38,blocks:11.4,shelf:10.79,picnic:19.62,puddle:20.21,steps:20.54})){
   for(let n=0;n<4;n++){
    await p.goto(root+'/author/studio.html?capture=1'+(id==='wagon'?'':'&room='+id));
    try{await p.waitForFunction(()=>typeof memoryPicture==='function'&&window.sceneReady instanceof Promise,null,{timeout:5000});await p.evaluate(()=>sceneReady);break;}
    catch(error){if(n===3)throw error;}
   }
   for(const c of ['accidental','careless','intentional']){
    const data=await p.evaluate(([c,t])=>memoryFrame(c,t).toDataURL('image/jpeg',.91).split(',')[1],[c,at]);
    await fs.writeFile(path.join(out,id+'-'+c+'.jpg'),Buffer.from(data,'base64'));
   }
  }
  await p.setViewportSize({width:800,height:500});
  for(let n=0;n<4;n++){
   await p.goto(root+'/index.html?review=1&step=ride');
   try{await p.waitForSelector('.yard-person',{timeout:8000});break;}catch(error){if(n===3)throw error;}
  }
  // Render the same ordinary Jo ride used during the live lesson.
  await p.evaluate(async()=>{
    document.body.innerHTML='<section class="screen ride-yard"><img class="ride-ground"><canvas class="yard-art"></canvas><div class="ride-names"></div></section>';
    const host=document.querySelector('.ride-yard'),names=['Jo','Kit','Pip'];
    const assets=await SlideYard.prepare(names,'practice',{ordinary:true}),yard=SlideYard.mount(host,assets,names,()=>{},()=>{});
    window.atRide=t=>yard.update({counts:{Jo:t>=3.4?3:4,Kit:4,Pip:4},guestSlots:4,selected:null,pickable:[],animation:{name:'Jo',outcome:'self',time:t}});
    atRide(0);await host.querySelector('.ride-ground').decode();await document.fonts.ready;
   });
  const temp=await fs.mkdtemp(path.join(os.tmpdir(),'maple-practice-'));
  for(let f=0;f<104;f++){
   await p.evaluate(t=>atRide(t),f/24);
   await p.screenshot({path:path.join(temp,String(f).padStart(3,'0')+'.jpg'),type:'jpeg',quality:90});
  }
  await fs.copyFile(path.join(temp,'097.jpg'),path.join(out,'practice.jpg'));
  execFileSync(process.env.FFMPEG_PATH||'ffmpeg',['-loglevel','error','-y','-framerate','24','-i',path.join(temp,'%03d.jpg'),'-c:v','libx264','-crf','23','-pix_fmt','yuv420p','-movflags','+faststart',path.join(out,'practice.mp4')]);
  await fs.rm(temp,{recursive:true});
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
