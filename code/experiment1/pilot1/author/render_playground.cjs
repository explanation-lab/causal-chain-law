// Photograph each in-scene arrangement for browsers with WebGL unavailable.
const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const {spawn}=require('node:child_process');
const {once}=require('node:events');
const { contexts } = require('../story.js');

// This is a film as well as a WebGL performance so the demonstration plays
// identically on tablets using the photographed playground fallback.
async function rideFilm(page,dir,layout){
  const dst=path.join(path.dirname(path.dirname(dir)),'visits',layout);
  const ff=spawn(process.env.FFMPEG_PATH||'ffmpeg',['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate','24','-vcodec','mjpeg','-i','pipe:0','-an','-c:v','libx264','-preset','fast','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart',path.join(dst,'practice-slide.part.mp4')]);
  ff.stderr.pipe(process.stderr);
  const done=once(ff,'close');
  try{
    for(let i=0;i<144;i++){
      const uri=await page.evaluate(t=>{
        const host=document.querySelector('#photo-stage'),bg=host.querySelector('.world-photo');
        const plate=host.querySelector('.world-live'),at=Playground3D.current.ride(t);
        const film=window.rideCanvas||=document.createElement('canvas');
        film.width=plate.width;film.height=plate.height;
        const ctx=film.getContext('2d'),w=film.width,h=film.height;
        ctx.drawImage(bg,0,0,w,h);ctx.drawImage(plate,0,0,w,h);
        const size=Math.round(h*.034),gap=Math.round(size*.20),row=4*(size+gap)+gap;
        const x=Math.min(w-row-10,Math.max(10,at.x*w-row/2)),y=at.y*h-size*2.40;
        const rect=(x,y,w,h,r,fill)=>{ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();};
        rect(x-3,y-3,row+6,size*2.27+6,12,'#fff2bb');
        rect(x,y,row,size*2.27,10,'#173a49');
        ctx.font='bold '+Math.round(size*.80)+'px Nunito,system-ui';ctx.fillStyle='white';
        ctx.textAlign='center';ctx.fillText('Jo',x+row/2,y+size*.78);
        const use=THREE.MathUtils.smoothstep(t,.68,1.45);
        for(let j=0;j<4;j++){
          const u=x+gap+j*(size+gap),v=y+size*.99;
          rect(u,v,size,size*1.14,4,'#59808c');rect(u+1.5,v+1.5,size-3,size*1.14-3,3,'#183645');
          if(j===3&&use===1)continue;
          ctx.save();if(j===3){ctx.translate(0,use*size*.72);ctx.globalAlpha=1-use;}
          rect(u,v,size,size*1.14,4,'#ffce59');Playground3D.slideIcon(ctx,u,v+size*.05,size,'#214451');ctx.restore();
        }
        return film.toDataURL('image/jpeg',.92);
      },i/24);
      const bytes=Buffer.from(uri.split(',')[1],'base64');
      if(!i)await fs.writeFile(path.join(dst,'practice-slide.jpg'),bytes);
      if(!ff.stdin.write(bytes))await once(ff.stdin,'drain');
    }
    ff.stdin.end();const [status]=await done;if(status)throw Error('Ride export failed');
    await fs.rename(path.join(dst,'practice-slide.part.mp4'),path.join(dst,'practice-slide.mp4'));
  }finally{if(ff.exitCode===null)ff.kill();}
}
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
    page.on('console', msg => { if(msg.text().startsWith('Using the photographed')) console.error(msg.text()); });
    const studio=await browser.newPage();
    const authorURL=new URL(process.argv[2]||'http://127.0.0.1:8000/author/studio.html');
    authorURL.searchParams.set('capture','1');
    await studio.goto(authorURL.href);await studio.waitForFunction(()=>window.sceneReady instanceof Promise);
    await studio.evaluate(()=>window.sceneReady);
    await page.goto(new URL('../index.html?review=1',authorURL).href);
    for (const [layout,w,h] of [['wide',1600,900],['tablet',1200,900],['portrait',900,1200]]) {
      await page.setViewportSize({width:w,height:h});
      const folder=path.join(root,'media/playground',layout);
      await fs.mkdir(folder,{recursive:true});
      await studio.setViewportSize({width:w,height:h});
      await studio.waitForFunction(([w,h])=>{const c=document.querySelector('canvas');return c.width===w&&c.height===h;},[w,h]);
      const lawn=await studio.evaluate(()=>{drawRecessGround();return document.querySelector('canvas').toDataURL('image/jpeg',.93);});
      await fs.writeFile(path.join(folder,'lawn.jpg'),Buffer.from(lawn.split(',')[1],'base64'));
      await photographRoute(studio,folder,layout);
      if(process.argv.includes('--route-only'))continue;
      for (const [id,{cast}] of Object.entries({...contexts,practice:{cast:['Kit','Jo','Pip']}})) {
        for (const [donor,recipient] of [[0,0],[0,1],[1,0],[1,1]]) {
          if(id==='practice'&&(donor||recipient))continue;
          await page.evaluate(({id,cast,donor,recipient})=>{
            Playground3D.current?.stop();
            document.querySelector('#photo-stage')?.remove();
            const host=document.createElement('div');
            host.id='photo-stage';host.className='screen recess-world';
            host.innerHTML='<img class="world-photo"><img class="world-plate">';
            document.body.append(host);
            const donors=cast.slice(0,2),destinations=[cast[2],'unused'];
            Playground3D.mount(host,id,cast,{donors:donor?donors.reverse():donors,destinations:recipient?destinations.reverse():destinations});
          },{id,cast,donor,recipient});
          await page.waitForSelector('#photo-stage[data-live="true"]',{timeout:15000});
          const data=await page.evaluate(()=>Playground3D.current.snapshot());
          await fs.writeFile(path.join(folder,id+'-'+donor+recipient+'.webp'),Buffer.from(data.split(',')[1],'base64'));
          if(id==='practice'){await page.evaluate(()=>document.querySelector('#photo-stage .world-photo').decode());await rideFilm(page,folder,layout);}
        }
      }
      console.log('Photographed',layout);
    }
  } finally { await browser.close(); }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
