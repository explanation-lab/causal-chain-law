// Capture the exact Blender camera and poses used in the interactive studio.
const { chromium } = require('playwright');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const conditions = ['careless', 'accidental', 'intentional'];
const media = path.join(__dirname, '../media');
const samples = process.argv.includes('--samples');
const fps = 24, seconds = 18;
async function main() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage({ viewport: { width: samples ? 960 : 1280, height: samples ? 540 : 720 } });
    page.on('pageerror', e => console.error(e));
    const url = new URL(process.argv[2]); url.searchParams.set('capture','1');
    await page.goto(url.href);
    await page.evaluate(() => window.sceneReady);
    const directory = samples ? await fs.mkdtemp(path.join(os.tmpdir(), 'orchard-samples-')) : media;
    await fs.mkdir(directory, {recursive:true});
    console.log('Output', directory);
    if (!samples) {
      for (const name of ['Leo','Maya','Sam']) {
        const photo=await page.evaluate(name => castPortrait(name),name);
        await fs.writeFile(path.join(media,name.toLowerCase()+'.jpg'),Buffer.from(photo.split(',')[1],'base64'));
      }
    }
    for (const condition of conditions) {
      const frames = samples ? [1.6, 3.9, 5.2, 6.45, 7.65, 9.8, 11.7, 12.25, 12.5, 14.6, 15.458, 16.7].map(s => Math.round(s*fps)) : Array.from({length:fps*seconds}, (_,i) => i);
      const output = path.join(directory, condition+'.mp4');
      const encoder = samples ? null : spawn(process.env.FFMPEG_PATH || 'ffmpeg', ['-hide_banner','-loglevel','error','-y','-f','image2pipe','-framerate',String(fps),'-vcodec','mjpeg','-i','pipe:0','-c:v','libx264','-preset','fast','-crf','17','-pix_fmt','yuv420p','-movflags','+faststart',output], {stdio:['pipe','inherit','inherit']});
      const closed = encoder && once(encoder, 'close');
      for (const frame of frames) {
        const data = await page.evaluate(({condition,time}) => {
          drawPose(condition,time);
          return document.querySelector('canvas').toDataURL('image/jpeg', .95).split(',')[1];
        }, {condition,time:frame/fps});
        const bytes=Buffer.from(data,'base64');
        if (!samples && condition==='careless' && frame===54) await fs.writeFile(path.join(media,'hill.jpg'),bytes);
        if (samples) await fs.writeFile(path.join(directory, condition+'-'+String(frame).padStart(3,'0')+'.jpg'),bytes);
        else if (!encoder.stdin.write(bytes)) await once(encoder.stdin,'drain');
      }
      if (encoder) {
        encoder.stdin.end();
        const [code] = await closed;
        if (code) throw Error('FFmpeg exit '+code);
      }
      console.log('Finished',condition);
    }
  } finally { await browser.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
