// Photograph the square, slide and cast for the portable two-slide task.
const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const { contexts } = require('../story.js');

async function photographRoute(studio,folder,layout){
  const dst=path.join(path.dirname(path.dirname(folder)),'visits',layout);
  const binary=process.env.FFMPEG_PATH||'ffmpeg',file=path.join(dst,'square-arrive.mp4');
  const ff=spawn(binary,['-v','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart',file]);
  const done=once(ff,'close');
  try{
    for(let i=0;i<60;i++){
      const uri=await studio.evaluate(u=>{drawRecessGround(u);return document.querySelector('canvas').toDataURL('image/jpeg',.93);},i/59);
      const bytes=Buffer.from(uri.split(',')[1],'base64');
      if(i===0||i===59)await fs.writeFile(path.join(dst,(i===0?'square-arrive':'square-explore')+'.jpg'),bytes);
      if(!ff.stdin.write(bytes))await once(ff.stdin,'drain');
    }
    ff.stdin.end();if((await done)[0])throw Error('Square approach export failed');
    const back=spawn(binary,['-v','error','-y','-i',file,'-vf','reverse','-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','21','-movflags','+faststart',path.join(dst,'square-explore.mp4')]);
    if((await once(back,'close'))[0])throw Error('Square departure export failed');
  }finally{if(ff.exitCode===null)ff.kill();}
}
async function main() {
  const root = path.resolve(__dirname, '..');
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--enable-unsafe-swiftshader']
  });
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    page.on('pageerror', e => console.error(e.message));
    const studio=await browser.newPage();
    const authorURL=new URL(process.argv[2]||'http://127.0.0.1:8000/author/studio.html');
    if(process.argv.includes('--editable-square')){
      await page.goto(new URL('ride_assets.html',authorURL).href);
      const stage=await page.evaluate(async()=>JSON.stringify(await Playground3D.editable()));
      const folder=await fs.mkdtemp(path.join(require('node:os').tmpdir(),'maplewood-slide-source-'));
      try{
        const source=path.join(folder,'stage.json');await fs.writeFile(source,stage);
        const proc=spawn(process.env.BLENDER_PATH||'blender',['-b','--python-exit-code','1','-P',path.join(__dirname,'build_square.py'),'--',source],{stdio:'inherit'});
        if((await once(proc,'close'))[0])throw Error('Blender could not save the editable square');
      }finally{await fs.rm(folder,{recursive:true,force:true});}
      return;
    }
    authorURL.searchParams.set('capture','1');
    await studio.goto(authorURL.href);await studio.waitForFunction(()=>window.sceneReady instanceof Promise);
    await studio.evaluate(()=>window.sceneReady);
    await page.goto(new URL('ride_assets.html',authorURL).href);
    for (const [layout,w,h] of [['wide',1600,900],['tablet',1200,900],['portrait',900,1200]]) {
      const folder=path.join(root,'media/playground',layout);
      await fs.mkdir(folder,{recursive:true});
      await studio.setViewportSize({width:w,height:h});
      await studio.waitForFunction(([w,h])=>{const c=document.querySelector('canvas');return c.width===w&&c.height===h;},[w,h]);
      const lawn=await studio.evaluate(()=>{drawRecessGround();return document.querySelector('canvas').toDataURL('image/jpeg',.93);});
      await fs.writeFile(path.join(folder,'lawn.jpg'),Buffer.from(lawn.split(',')[1],'base64'));
      await photographRoute(studio,folder,layout);
      console.log('Photographed the square',layout);
    }
    if(process.argv.includes('--route-only'))return;
    const equipment=path.join(root,'media/playground/rides');
    await fs.mkdir(equipment,{recursive:true});
    const {bake}=require('./bake_slides.cjs');
    for(const id of ['practice',...Object.keys(contexts)])await bake(page,equipment,id);
  } finally { await browser.close(); }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
