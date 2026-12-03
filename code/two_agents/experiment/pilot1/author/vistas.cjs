const {chromium}=require('playwright'),fs=require('node:fs/promises'),path=require('node:path');
const {contexts}=require('../story.js');
(async()=>{const chrome=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--allow-file-access-from-files','--enable-unsafe-swiftshader','--use-angle=metal']});
try{for(const id of (process.env.CONTEXTS?.split(',')||Object.keys(contexts))){
 for(const [layout,width,height] of [['landscape',960,720],['portrait',720,960],['wide',1280,720]]){
  if(process.env.LAYOUTS&&!process.env.LAYOUTS.split(',').includes(layout))continue;
  await fs.mkdir(path.resolve(__dirname,'../media/visits',layout),{recursive:true});
  const page=await chrome.newPage({viewport:{width,height}});await page.goto((process.env.STUDIO_URL||require('node:url').pathToFileURL(path.join(__dirname,'studio.html')).href)+'?context='+id);await page.evaluate(()=>sceneReady);
  const bytes=await page.evaluate(()=>{stage.scene.traverse(o=>{if(OrchardStory.contexts[stage.id].cast.includes(o.name)||['Tess','Max'].includes(o.name))o.visible=false;});
   for(const [key,val] of Object.entries(stage.props)){if(['pour','balls','wagon','tray','cup','cart','wet','blocks'].includes(key)){for(const o of Array.isArray(val)?val:[val])o.visible=false;}}
   return drawStudy('vista',0,'B').toDataURL('image/jpeg',.93).split(',')[1];});
  await fs.writeFile(path.resolve(__dirname,'../media/visits',layout,id+'-vista.jpg'),Buffer.from(bytes,'base64'));await page.close();
 }
}}finally{await chrome.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
