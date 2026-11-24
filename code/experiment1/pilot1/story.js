// Source slide numbers identify the visible story caption in each condition.
const OrchardStory = (() => {
  const conditions = ['careless','accidental','intentional'];
  // Beat positions refer to the Blender takes. The render clock below adds
  // room for narration during the approach, gesture and loaded contact.
  const beats=[
    {id:'pull',at:0,slides:[3,11,19],text:'Leo pulls his wagon up the hill.'},
    {id:'leave',at:3.56,slides:[4,12,20],text:'Leo leaves the wagon at the edge.'},
    {id:'risk',at:5.84,slides:[5,13,21],text:'Nothing is holding it in place.'},
    {id:'sam',at:8.1,slides:[6,14,22],text:'Sam is down the hill, looking at the clouds.'},
    {id:'approach',at:10.98,slides:[6,14,22],texts:['Maya walks along, reading her book.','Maya walks toward the wagon.','Maya walks toward the wagon.']},
    {id:'contact',at:12.84,slides:[7,15,23],texts:['Maya isn’t looking. She bumps into the wagon.','Maya trips over a rock and bumps the wagon.','Maya pushes the wagon on purpose.']},
    {id:'roll',at:16.21,slides:[8,16,24],text:'The wagon rolls downhill.'},
    {id:'impact',at:18.10,slides:[9,17,25],text:'The wagon hits Sam. He falls and scrapes his knee.'}
  ];
  const cast=['Leo','Maya','Sam'];
  const contexts={
    wagon:{name:'Orchard Hill',cast,beats,out:'to-hill',back:'to-square'},
    blocks:{name:'Maplewood School',cast:['Nora','Eli','June'],out:'to-blocks',back:'from-blocks',beats:[
      {id:'build',at:0,slides:[2,6,10],text:'Nora stacks the blocks very high.'},
      {id:'risk',at:2.42,slides:[2,6,10],text:'The tower wobbles.'},
      {id:'approach',at:4.48,slides:[3,7,11],texts:['Eli walks by, reading his book.','Eli comes over to watch Nora.','Eli comes over to watch Nora.']},
      {id:'storm',at:6.88,slides:[null,8,null],texts:[null,'Lightning flashes. Then Eli hears thunder.',null]},
      {id:'contact',at:[8.07,8.52,8.16],slides:[4,8,12],texts:['Eli doesn’t see the tower. His bag bumps it.','Eli jumps and bumps the tower.','Eli pushes the block tower on purpose.']},
      {id:'outcome',at:10.67,slides:[null,null,null],text:'The blocks hit June. Her shoulder hurts.'}]},
    shelf:{name:'Maplewood Library',cast:['Ravi','Tess','Ben'],out:'to-shelf',back:'from-shelf',beats:[
      {id:'place',at:0,slides:[2,7,12],text:'Ravi puts a box on the top shelf.'},
      {id:'risk',at:2.50,slides:[2,7,12],text:'The box hangs over the edge.'},
      {id:'approach',at:4.5,slides:[3,8,13],texts:['Ben looks over. Tess thinks the box will stay.','Ben looks at the shelf. Tess walks in.','Ben looks at the shelf. Tess walks in.']},
      {id:'shoe',at:7.36,slides:[4,null,null],texts:['Tess bends down to tie her shoe.',null,null]},
      {id:'contact',at:[8.93,8.33,8.30],slides:[4,9,14],texts:['Her shoulder bumps the shelf.','Tess trips and falls against the shelf.','Tess pushes the shelf on purpose.']},
      {id:'outcome',at:10.59,slides:[5,10,15],text:'The box falls and hits Ben.'}]}
  };
  const takeLengths={wagon:24,blocks:16,shelf:16};
  // [first pose, last pose, seconds added]. Changes in pace ease in and
  // out. After release, the moving objects and falls run at the rig's speed.
  const timing={
    wagon:{all:[[4.20,8.10,1.30],[8.95,14.8,1.6],[14.3,16,.6]]},
    blocks:{all:[[2.10,4.10,1.25],[4.5,7,.75]],
      careless:[[4.75,8.98,1.8],[8.98,9.63,.2]],accidental:[[6.7,8.62,1.55],[9.10,9.65,.45]],intentional:[[6.4,9.14,1.7],[9.13,9.64,.3]]},
    shelf:{all:[[2.48,4.55,1.25],[4.75,7.83,1.25]],
      careless:[[7.65,8.83,.75],[8.55,9.14,1.1],[9.19,9.9,.65]],accidental:[[4.85,8.36,1.25],[6.65,8.8,.95],[8.8,9.4,.30]],intentional:[[5.1,8.15,1.15],[7.55,9.06,1.10],[8.7,9.4,.25]]}
  };
  function filmTime(id,condition,pose){
    let time=pose;
    for(const intervals of [timing[id].all,timing[id][condition]||[]])for(const [a,b,extra] of intervals){
      const u=Math.min(1,Math.max(0,(pose-a)/(b-a)));
      time+=extra*u*u*(3-2*u);
    }
    return time;
  }
  const lengths=Object.fromEntries(Object.entries(takeLengths).map(([id,n])=>[id,Math.round(filmTime(id,'accidental',n)*24)/24]));
  function poseTime(id,condition,film){
    let lo=0,hi=takeLengths[id];
    for(let i=0;i<22;i++){
      const mid=(lo+hi)/2;
      if(filmTime(id,condition,mid)<film)lo=mid;else hi=mid;
    }
    return (lo+hi)/2;
  }
  const storyFile=(id,c)=>id+'-story-'+c;
  const greetingFile=(id,name,c)=>id+'-hello-'+name.toLowerCase()+'-'+c;
  function journeyFile(id,condition){
    // The original indoor journey filenames now hold the intentional take.
    // The other visits show their own cast, props and final poses in the doorway.
    return /blocks|shelf/.test(id)&&condition!=='intentional'?id+'-'+condition:id;
  }
  function captions(id,condition){
    const i=conditions.indexOf(condition);
    return contexts[id].beats.flatMap(b=>{
      const text=b.text||b.texts[i],pose=Array.isArray(b.at)?b.at[i]:b.at;
      return text?[{at:Math.round(filmTime(id,condition,pose)*24)/24,text,slide:b.slides[i]}]:[];
    });
  }
  function makePlan(ids,shuffle){
    if(new Set(ids).size!==ids.length||!ids.length||ids.length%3!==0)throw Error('Choose distinct contexts in groups of three.');
    const assigned=shuffle(ids.map((_,i)=>conditions[i%3]));
    return shuffle(ids.map((id,i)=>({context:id,condition:assigned[i]})));
  }
  function visit(id,condition,position=1){
    const ctx=contexts[id],i=conditions.indexOf(condition);
    if(!ctx||i<0)throw Error('Unknown visit');
    const names=ctx.cast,cues=captions(id,condition);
    const seq=[
      {id:'travel',file:journeyFile(ctx.out,condition),text:'Let’s visit '+ctx.name+(id==='wagon'?' in Orchard Park':'')+'.',button:'Meet '+names[0],movie:true},
      ...names.map((name,j)=>({id:'meet-'+name.toLowerCase(),file:greetingFile(id,name,condition),
        text:'“Hi, I’m '+name+'!” Say hi to '+name+'!',button:j===2?'Watch the story':'Meet '+names[j+1],movie:true})),
      {id:'story',file:storyFile(id,condition),text:cues[0].text,cues,movie:true,button:'Back to the square'},
      {id:'return',file:journeyFile(ctx.back,condition),text:'Let’s go back to the playground.',button:'Visit the slides',movie:true,autoAdvance:position>1},
      ...(position===1?[{id:'bars'}]:[]),{id:'decision'}
    ];
    return seq.map(s=>({...s,context:id,condition,position,key:id+'-'+s.id}));
  }
  function itinerary(plan){
    return [{id:'town',key:'town',file:'square-arrive',movie:true,text:'Welcome to Maplewood! First, let’s meet some kids at the playground. We’ll see how the slides work. Then we’ll visit some other places in town.',button:'Meet the kids'},
      ...['playground-kids','ride','instead-demo','empty-demo','your-turn','give-try','miss-try','keep-demo','keep-try'].map(id=>({id,key:id,practice:true})),
      {id:'explore',key:'explore',file:'square-explore',movie:true,text:'Thanks! Let’s go meet some more kids.',autoAdvance:true},
      ...plan.flatMap((p,i)=>visit(p.context,p.condition,i+1).map(s=>({...s,lastVisit:i===plan.length-1}))),{id:'end',key:'end'}];
  }
  return {conditions,beats,cast,contexts,lengths,filmTime,poseTime,storyFile,greetingFile,journeyFile,captions,makePlan,visit,itinerary};
})();
if(typeof module!=='undefined')module.exports=OrchardStory;
