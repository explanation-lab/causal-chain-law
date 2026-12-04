// Check the local participant assets through the reviewer's real navigation.
const assert=require('node:assert/strict');
async function visitFilms(reviewer,story,id,condition,first){
 const steps=story.visit(id,condition);
 for(const step of steps.filter(s=>s.id==='return'||first&&(s.id==='travel'||s.id.startsWith('meet-')))){
  const greeting=step.id.startsWith('meet-');
  await reviewer.locator('#step').selectOption(step.id);
  await reviewer.locator('#film').evaluate((v,{file,greeting})=>new Promise((ok,fail)=>{
   const end=performance.now()+8000;let sought=false;
   function tick(){
    if(v.error)return fail(new Error(v.error.message));
    if(v.readyState>=2&&v.currentSrc.endsWith('/'+file+'.mp4')){
     if(greeting&&!sought){v.currentTime=2.18;sought=true;}
     if(!v.seeking&&(!greeting||v.currentTime>=2.1))return ok();
    }
    if(performance.now()>end)return fail(new Error('Could not open '+file));
    setTimeout(tick,20);
   }tick();
  }),{file:step.file,greeting});
  if(greeting)await reviewer.locator('.caption h1').filter({hasText:step.cues[1].text}).waitFor();
 }
}
async function slideFraming(reviewer){
 const boxes=await reviewer.locator('.ride-yard').evaluate(yard=>{
  const caption=yard.querySelector('footer').getBoundingClientRect().top;
  return [...yard.querySelectorAll('.yard-person, .yard-badge')].map(el=>{
   const r=el.getBoundingClientRect();
   return [el.textContent,r.left,r.top,r.right,r.bottom,innerWidth,caption];
  });
 });
 for(const [name,left,top,right,bottom,width,caption] of boxes)
  assert(left>=0&&top>=0&&right<=width&&bottom<=caption,'Slide framing for '+name+': '+[left,top,right,bottom]);
}
module.exports={visitFilms,slideFraming};
