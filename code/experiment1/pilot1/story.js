// Source slide numbers identify the visible story caption in each condition.
const OrchardStory = (() => {
  const conditions = ['careless','accidental','intentional'];
  const beats = [
    {id:'pull', start:0, end:82, slides:[3,11,19], text:'Leo is dragging his wagon up the hill.'},
    {id:'leave', start:82, end:104, slides:[4,12,20], text:'Leo leaves his wagon at the edge of the hill.'},
    {id:'risk', start:104, end:171, slides:[5,13,21], text:'There is nothing to make sure the wagon does not roll.'},
    {id:'approach', start:171, end:270, slides:[6,14,22], texts:[
      'Maya is walking while reading. She is not paying attention to her surroundings. Sam is standing at the bottom of the hill, looking at the clouds.',
      'Maya is walking. Sam is standing at the bottom of the hill, looking at the clouds.',
      'Maya is walking. Sam is standing at the bottom of the hill, looking at the clouds.']},
    {id:'contact', start:270, end:310, slides:[7,15,23], texts:['Maya does not see the wagon and trips into it while she reads.',
      'Oh no! Maya accidentally trips over a rock and pushes the wagon.','Maya sees the wagon and decides to push it down the hill.']},
    {id:'roll', start:310, end:370, slides:[8,16,24], texts:['Oh no! The wagon is rolling down the hill!',
      'Oh no! The wagon is rolling down the hill!','Maya watches the wagon roll down the hill.']},
    {id:'impact', start:370, end:432, slides:[9,17,25], text:'Oh no! The wagon hit Sam! Sam falls and scrapes his knee.'}
  ];
  const cast=['Leo','Maya','Sam'];
  const contexts={
    wagon:{name:'Orchard Hill',cast,beats,out:'to-hill',back:'to-square'},
    blocks:{name:'Maplewood School',cast:['Nora','Eli','June'],out:'to-blocks',back:'from-blocks',beats:[
      {id:'build',start:0,end:114,slides:[2,6,10],text:'Nora stacks her blocks very high. She doesn’t make the tower steady.'},
      {id:'approach',start:114,end:194,slides:[3,7,11],texts:['Eli is walking while reading.','Eli comes over to watch Nora stack blocks.','Eli comes over to watch Nora stack blocks.']},
      {id:'contact',start:194,end:255,slides:[4,8,12],texts:['Eli doesn’t see the tower and his bag bumps into it.','Eli hears thunder and he is startled. He bumps into the tower.','Eli intentionally pushes the blocks towards June.']},
      {id:'outcome',perCondition:true,start:255,end:336,slides:[null,null,null],text:'The blocks hit June. Her shoulder hurts.'}]},
    shelf:{name:'Maplewood Library',cast:['Ravi','Tess','Ben'],out:'to-shelf',back:'from-shelf',beats:[
      {id:'place',start:0,end:114,slides:[2,7,12],text:'Ravi is placing a box at the top of the shelf.'},
      {id:'approach',start:114,end:194,slides:[3,8,13],texts:['Ben comes in to look at the shelf. Tess sees the box on the edge and does not think it will fall.','Ben is looking at the shelf. Tess walks in.','Ben is looking at the shelf. Tess walks in.']},
      {id:'contact',start:194,end:255,slides:[4,9,14],texts:['Tess bends down to tie her shoes. Oh no! The box is falling!','Oh no! Tess tripped and fell!','Tess intentionally pushes the shelf to cause the box to fall over.']},
      {id:'outcome',perCondition:true,start:255,end:336,slides:[5,10,15],text:'Oh no! The box fell on Ben!'}]}
  };
  const prefix=(ctx,asset)=>ctx==='wagon'?asset:ctx+'-'+asset;
  function clip(ctx,b,c){return prefix(ctx,b.texts||b.perCondition?b.id+'-'+c:b.id);}
  function makePlan(ids,shuffle){
    if(new Set(ids).size!==ids.length||!ids.length||ids.length%3!==0)throw Error('Choose distinct contexts in groups of three.');
    const assigned=shuffle(ids.map((_,i)=>conditions[i%3]));
    return shuffle(ids.map((id,i)=>({context:id,condition:assigned[i]})));
  }
  function visit(id,condition){
    const ctx=contexts[id],i=conditions.indexOf(condition),names=ctx.cast;
    if(!ctx||i<0)throw Error('Unknown visit');
    const seq=[
      {id:'travel',file:ctx.out,text:'Let’s visit '+ctx.name+'.',button:'Meet '+names[0],movie:true},
      ...names.map((name,j)=>({id:'meet-'+name.toLowerCase(),text:'This is '+name+'.',button:j===2?'Watch first clip':'Meet '+names[j+1]})),
      ...ctx.beats.map((b,j)=>({id:b.id,text:b.text||b.texts[i],slide:b.slides[i],movie:true,file:clip(id,b,condition),button:j===ctx.beats.length-1?'Back to Recess Square':'Watch next clip'})),
      {id:'return',file:ctx.back,text:'Let’s go back to Recess Square.',button:'See the recess bars',movie:true},
      {id:'bars'},{id:'decision'},{id:'recall'}
    ];
    return seq.map(s=>({...s,context:id,condition,key:id+'-'+s.id}));
  }
  function itinerary(plan){
    return [{id:'town',key:'town',text:'Welcome to Maplewood! This is Recess Square, where everyone comes to play.',button:'Start exploring'},
      ...plan.flatMap((p,i)=>visit(p.context,p.condition).map(s=>({...s,position:i+1}))),{id:'end',key:'end'}];
  }
  return {conditions,beats,cast,contexts,clip,makePlan,visit,itinerary};
})();
if(typeof module!=='undefined')module.exports=OrchardStory;
