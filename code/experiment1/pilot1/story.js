// Source slide numbers identify the visible story caption in each condition.
const OrchardStory = (() => {
  const conditions = ['careless','accidental','intentional'];
  const beats = [
    {id:'pull',at:0, slides:[3,11,19], text:'Leo is dragging his wagon up the hill.'},
    {id:'leave',at:3.75, slides:[4,12,20], text:'Leo leaves his wagon at the edge of the hill.'},
    {id:'risk',at:5.9, slides:[5,13,21], text:'There is nothing to make sure the wagon does not roll.'},
    {id:'approach',at:8.9, slides:[6,14,22], texts:[
      'Maya is walking while reading. She is not paying attention to her surroundings. Sam is standing at the bottom of the hill, looking at the clouds.',
      'Maya is walking. Sam is standing at the bottom of the hill, looking at the clouds.',
      'Maya is walking. Sam is standing at the bottom of the hill, looking at the clouds.']},
    {id:'contact',at:14.86, slides:[7,15,23], texts:['Maya does not see the wagon and trips into it while she reads.',
      'Oh no! Maya accidentally trips over a rock and pushes the wagon.','Maya pushes the wagon on purpose.']},
    {id:'roll',at:16.67, slides:[8,16,24], texts:['Oh no! The wagon is rolling down the hill!',
      'Oh no! The wagon is rolling down the hill!','Maya watches the wagon roll down the hill.']},
    {id:'impact',at:18.48, slides:[9,17,25], text:'Oh no! The wagon hit Sam! Sam falls and scrapes his knee.'}
  ];
  const cast=['Leo','Maya','Sam'];
  const contexts={
    wagon:{name:'Orchard Hill',cast,beats,out:'to-hill',back:'to-square'},
    blocks:{name:'Maplewood School',cast:['Nora','Eli','June'],out:'to-blocks',back:'from-blocks',beats:[
      {id:'build',at:0,slides:[2,6,10],text:'Nora stacks her blocks very high. She doesn’t make the tower steady.'},
      {id:'approach',at:4.4,slides:[3,7,11],texts:['Eli is walking while reading.','Eli comes over to watch Nora stack blocks.','Eli comes over to watch Nora stack blocks.']},
      {id:'contact',at:8.45,slides:[4,8,12],texts:['Eli doesn’t see the tower and his bag bumps into it.','Eli hears thunder and he is startled. He bumps into the tower.','Eli pushes the block tower on purpose.']},
      {id:'outcome',at:10.77,slides:[null,null,null],text:'The blocks hit June. Her shoulder hurts.'}]},
    shelf:{name:'Maplewood Library',cast:['Ravi','Tess','Ben'],out:'to-shelf',back:'from-shelf',beats:[
      {id:'place',at:0,slides:[2,7,12],text:'Ravi is placing a box at the top of the shelf.'},
      {id:'approach',at:4.43,slides:[3,8,13],texts:['Ben comes in to look at the shelf. Tess sees the box on the edge and does not think it will fall.','Ben is looking at the shelf. Tess walks in.','Ben is looking at the shelf. Tess walks in.']},
      {id:'contact',at:8.65,slides:[4,9,14],texts:['As Tess bends down to tie her shoe, her shoulder bumps the shelf.','Oh no! Tess tripped and fell!','Tess pushes the shelf on purpose.']},
      {id:'outcome',at:10.86,slides:[5,10,15],text:'Oh no! The box fell on Ben!'}]}
  };
  // Captions follow one uninterrupted take. Fractional seconds are on the
  // film clock so seeking, replaying or rotating the tablet keeps them aligned.
  const lengths={wagon:24,blocks:16,shelf:16};
  const storyFile=(id,c)=>id+'-story-'+c;
  const greetingFile=(id,name,c)=>id+'-hello-'+name.toLowerCase()+'-'+c;
  function journeyFile(id,condition){
    // The original indoor journey filenames now hold the intentional take.
    // The other visits show their own cast, props and final poses in the doorway.
    return /blocks|shelf/.test(id)&&condition!=='intentional'?id+'-'+condition:id;
  }
  function captions(id,condition){
    const i=conditions.indexOf(condition);
    return contexts[id].beats.map(b=>({at:b.at,text:b.text||b.texts[i],slide:b.slides[i]}));
  }
  function makePlan(ids,shuffle){
    if(new Set(ids).size!==ids.length||!ids.length||ids.length%3!==0)throw Error('Choose distinct contexts in groups of three.');
    const assigned=shuffle(ids.map((_,i)=>conditions[i%3]));
    return shuffle(ids.map((id,i)=>({context:id,condition:assigned[i]})));
  }
  function visit(id,condition){
    const ctx=contexts[id],i=conditions.indexOf(condition);
    if(!ctx||i<0)throw Error('Unknown visit');
    const names=ctx.cast,cues=captions(id,condition);
    const seq=[
      {id:'travel',file:journeyFile(ctx.out,condition),text:'Let’s visit '+ctx.name+(id==='wagon'?' in Orchard Park':'')+'.',button:'Meet '+names[0],movie:true},
      ...names.map((name,j)=>({id:'meet-'+name.toLowerCase(),file:greetingFile(id,name,condition),
        text:'“Hi, I’m '+name+'!” Say hi to '+name+'!',button:j===2?'Watch the story':'Meet '+names[j+1],movie:true})),
      {id:'story',file:storyFile(id,condition),text:cues[0].text,cues,movie:true,button:'Back to the square'},
      {id:'return',file:journeyFile(ctx.back,condition),text:'Let’s go back to the playground.',button:'Visit the slides',movie:true},
      {id:'bars'},{id:'decision'}
    ];
    return seq.map(s=>({...s,context:id,condition,key:id+'-'+s.id}));
  }
  function itinerary(plan){
    return [{id:'town',key:'town',file:'square-arrive',movie:true,text:'Welcome to Maplewood! First, let’s meet some kids at the playground. We’ll see how the slides work. Then we’ll visit some other places in town.',button:'Meet the kids'},
      ...['playground-kids','ride','instead-demo','empty-demo','keep-demo','your-turn','give-try','miss-try','keep-try'].map(id=>({id,key:id,practice:true})),
      {id:'explore',key:'explore',file:'square-explore',movie:true,text:'Thanks! Now you know how the slides work. Let’s go meet some other kids and see what they’re doing. Then we’ll come back to the playground, and you can choose what happens to their turns.',button:'Explore the town'},
      ...plan.flatMap((p,i)=>visit(p.context,p.condition).map(s=>({...s,position:i+1,lastVisit:i===plan.length-1}))),{id:'end',key:'end'}];
  }
  return {conditions,beats,cast,contexts,lengths,storyFile,greetingFile,journeyFile,captions,makePlan,visit,itinerary};
})();
if(typeof module!=='undefined')module.exports=OrchardStory;
