const {chromium}=require('playwright');
const fs=require('node:fs/promises'),path=require('node:path');
const root=process.argv[2],out=path.resolve(__dirname,'../media/reminders');
const selected=process.argv.find(arg=>arg.startsWith('--sets='))?.slice(7).split(',');
const condition=process.argv.find(arg=>arg.startsWith('--condition='))?.slice(12);
async function main(){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:900,height:450}});
  for(const [id,at] of Object.entries({wagon:19.38,blocks:11.4,shelf:10.79,picnic:19.62,puddle:20.21,steps:20.54})){
   if(selected&&!selected.includes(id))continue;
   for(let n=0;n<4;n++){
    await p.goto(root+'/author/studio.html?capture=1'+(id==='wagon'?'':'&room='+id));
    try{await p.waitForFunction(()=>typeof memoryPicture==='function'&&window.sceneReady instanceof Promise,null,{timeout:5000});await p.evaluate(()=>sceneReady);break;}
    catch(error){if(n===3)throw error;}
   }
   for(const c of condition?[condition]:['accidental','careless','intentional']){
    const data=await p.evaluate(([c,t])=>memoryFrame(c,t).toDataURL('image/jpeg',.91).split(',')[1],[c,at]);
    await fs.writeFile(path.join(out,id+'-'+c+'.jpg'),Buffer.from(data,'base64'));
   }
  }
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
