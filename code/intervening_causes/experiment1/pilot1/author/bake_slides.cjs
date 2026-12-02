// Bake the 3D performances once so touch and file-mode playback also work
// without a WebGL context. Each sheet holds at most 32 frames at film cadence.
const fs=require('node:fs/promises'),path=require('node:path');
const {contexts}=require('../story.js');
async function bake(page,folder,id){
  const cast=id==='practice'?['Jo','Kit','Pip']:contexts[id].cast;
  const info=await page.evaluate(()=>Playground3D.info()),frames={};
  const write=(name,uri)=>fs.writeFile(path.join(folder,name),Buffer.from(uri.slice(uri.indexOf(',')+1),'base64'));
  if(id==='practice'){
    await write('town-sign.png',await page.evaluate(()=>Playground3D.townSign()));
    await write('equipment.png',await page.evaluate(()=>Playground3D.slide()));
    await write('equipment-dim.png',await page.evaluate(()=>Playground3D.slide(false,true)));
    await write('equipment-cue.png',await page.evaluate(()=>Playground3D.slide(false,false,true)));
    await write('equipment-mask.png',await page.evaluate(()=>Playground3D.slide(true)));
  }
  for(const [i,name] of cast.entries()){
    const clips=i===2?['ground','approach','climb','ride','return']:['deck','back','wait',...(id==='practice'?['ride','return','climb']:[])];
    if(id==='practice')clips.push('hello');
    frames[name]={};
    await page.evaluate(([id,name])=>Playground3D.select(id,name),[id,name]);
    for(const clip of clips){
      const centers=[],count=Math.ceil(info.length[clip]*info.fps)+1,n=Math.ceil(count/(info.tile.cols*info.tile.rows));
      for(let part=0;part<n;part++){
        const frame=await page.evaluate(([clip,part])=>Playground3D.atlas(clip,part),[clip,part]);
        centers.push(...frame.centers);await write(name+'-'+clip+'-'+part+'.webp',frame.image);
      }
      frames[name][clip]=centers;console.log(id,name,clip,count);
    }
  }
  await fs.writeFile(path.join(folder,id+'.js'),'SlideYard.register('+JSON.stringify(id)+','+JSON.stringify(info)+','+JSON.stringify(frames)+');\n');
}
module.exports={bake};
