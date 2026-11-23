// Photograph each in-scene arrangement for browsers with WebGL unavailable.
const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { contexts } = require('../story.js');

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
    await page.goto(pathToFileURL(path.join(root,'index.html')).href+'?review=1');
    for (const [layout,w,h] of [['wide',1600,900],['tablet',1200,900],['portrait',900,1200]]) {
      await page.setViewportSize({width:w,height:h});
      const folder=path.join(root,'media/playground',layout);
      await fs.mkdir(folder,{recursive:true});
      await studio.setViewportSize({width:w,height:h});
      await studio.waitForFunction(([w,h])=>{const c=document.querySelector('canvas');return c.width===w&&c.height===h;},[w,h]);
      const lawn=await studio.evaluate(()=>{drawRecessGround();return document.querySelector('canvas').toDataURL('image/jpeg',.93);});
      await fs.writeFile(path.join(folder,'lawn.jpg'),Buffer.from(lawn.split(',')[1],'base64'));
      for (const [id,{cast}] of Object.entries(contexts)) {
        for (const [donor,recipient] of [[0,0],[0,1],[1,0],[1,1]]) {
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
        }
      }
      console.log('Photographed',layout);
    }
  } finally { await browser.close(); }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
