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
    {id:'approach',at:10.98,slides:[6,14,22],texts:['Maya walks along, looking at her phone.','A dog starts chasing Maya.','Maya walks toward the wagon.']},
    {id:'chase',at:13.15,slides:[null,15,null],texts:[null,'Maya runs away from the dog.',null]},
    {id:'contact',at:[12.84,15.03,12.84],slides:[7,15,23],texts:['Maya isn’t looking. She bumps into the wagon.','She runs into the wagon.','Maya pushes the wagon on purpose.']},
    {id:'roll',at:16.21,slides:[8,16,24],text:'The wagon rolls downhill.'},
    {id:'impact',at:18.10,slides:[9,17,25],text:'The wagon hits Sam. He falls and scrapes his knee.'}
  ];
  const cast=['Leo','Maya','Sam'];
  const contexts={
    wagon:{name:'Orchard Hill',cast,beats,out:'to-hill',back:'to-square'},
    blocks:{name:'Maplewood School',cast:['Nora','Eli','June'],out:'to-blocks',back:'from-blocks',beats:[
      {id:'build',at:0,slides:[2,6,10],text:'Nora picks up the green block.'},
      {id:'place',at:1.47,slides:[2,6,10],text:'She puts it on top of her tall tower.'},
      {id:'risk',at:3.10,slides:[2,6,10],text:'The tower wobbles.'},
      {id:'approach',at:4.48,slides:[3,7,11],texts:['Eli walks by, playing a game on his iPad.','Eli walks up to the table.','Eli walks up to the table.']},
      {id:'storm',at:6.88,slides:[null,8,null],texts:[null,'Lightning flashes outside.',null]},
      {id:'contact',at:[8.07,8.08,8.16],slides:[4,8,12],texts:['Eli walks past. His hip bumps the table.','Thunder makes Eli jump. He bumps the table.','Eli pushes the table on purpose.']},
      {id:'fall',at:9.66,slides:[null,null,null],text:'The table shakes. Blocks fall.'},
      {id:'outcome',at:10.67,slides:[null,null,null],text:'A block bumps June’s shoulder. Her shoulder hurts.'}]},
    shelf:{name:'Maplewood Library',cast:['Ravi','Tess','Ben'],out:'to-shelf',back:'from-shelf',beats:[
      {id:'place',at:0,slides:[2,7,12],text:'Ravi lifts his box up high.'},
      {id:'lower',at:1.33,slides:[2,7,12],text:'He sets it on top.'},
      {id:'risk',at:2.69,slides:[2,7,12],text:'The box hangs over the edge.'},
      {id:'approach',at:4.5,slides:[3,8,13],text:'Ben is sitting on the floor, reading his book.'},
      {id:'book',at:7.36,slides:[4,null,null],texts:['Tess walks by, reading her book.',null,null]},
      {id:'cart',at:6.06,texts:[null,'A book cart rolls down the aisle toward Tess.',null],slides:[null,null,null]},
      {id:'contact',at:[8.93,8.33,8.30],slides:[4,9,14],texts:['As she walks, her shoulder brushes the shelf.','The cart bumps Tess. She falls against the shelf.','Tess pushes the shelf on purpose.']},
      {id:'outcome',at:10.59,slides:[5,10,15],text:'The box falls and bumps Ben on the head.'},
      {id:'notice',at:12.38,slides:[null,null,null],text:'Tess stops and looks at Ben.'}]}
  };
  // The three town visits share one 24-second sequence from placing the
  // hazard to the injury. Conditional lines change only the second child's act.
  const townVisits={
    picnic:{name:'Picnic Green',cast:['Ava','Finn','Zoe'],beats:[
      [0,'Ava puts her picnic basket at the edge of the picnic table.'],
      [3.9,'Ava leaves the basket there and walks away.'],
      [7.1,'The basket hangs over the edge.'],
      [10.2,'Zoe sits on the grass, reading her book.'],
      [13.2,['Finn walks by, looking up at a kite.','The wind blows leaves toward Finn.','Finn looks at the picnic table.']],
      [15.83,['He bumps the table as he walks past.','Leaves blow into his face. He stumbles into the table.','Finn pushes the table on purpose.']],
      [17.94,'The table moves. The basket tips.'],
      [19.72,'The basket falls and bumps Zoe’s knee.']]},
    puddle:{name:'Maplewood School Hallway',cast:['Omar','Ivy','Max'],beats:[
      [0,'Omar drops his water bottle by accident. Water spills out.'],
      [4.15,'Omar sees the puddle. He walks away.'],
      [8.25,'The floor is still wet. Max is waiting nearby.'],
      [[12.25,13.51,12.25],['Ivy runs out, looking back at a picture.','Ivy walks out through the door.','Ivy comes around the corner and looks at the puddle.']],
      [15.66,[null,'The door bumps Ivy.',null]],
      [[15.8,16.78,15.8],['She runs through the water and slips.','Her shoe slips.','Ivy slides across the puddle on purpose.']],
      [[19.0,17.74,19.0],'Ivy bumps Max. He falls and hurts his knee.']]},
    steps:{name:'Garden Steps',cast:['Lina','Theo','Milo'],beats:[
      [0,'Lina puts a big ball at the edge of the top step.'],
      [4.2,'Lina leaves the ball there and walks away.'],
      [8.6,'Milo is tying his shoe at the bottom of the steps.'],
      [[12.5,11.85,12.5],['Theo walks out, looking at a pinwheel.','Inside the shed, a bee buzzes around Theo’s head.','Theo walks up to the ball and looks down.']],
      [[16.05,15.14,16.05],['His back foot bumps the ball as he walks by.','The bee chases him. Theo runs outside.','Theo nudges the ball with his foot on purpose.']],
      [17.56,[null,'His foot bumps the ball.',null]],
      [19.25,'The ball bounces down the steps and bumps Milo’s leg.']]}
  };
  for(const [id,place] of Object.entries(townVisits)){
    contexts[id]={...place,out:'to-'+id,back:'from-'+id,beats:place.beats.map(([at,line],i)=>({
      id:'beat-'+i,at,...(Array.isArray(line)?{texts:line}:{text:line})
    }))};
  }
  const takeLengths={wagon:24,blocks:16,shelf:16,picnic:24,puddle:24,steps:24};
  // [first pose, last pose, seconds added]. Changes in pace ease in and
  // out. After release, the moving objects and falls run at the rig's speed.
  const timing={
    wagon:{all:[[4.20,8.10,1.30],[8.95,14.8,1.6],[14.3,16,.6]]},
    blocks:{all:[[.05,1.4,.85],[2.10,4.10,1.25],[4.5,7,.75],[9.55,10.62,.84]],
      careless:[[4.75,8.98,1.8],[8.98,9.63,.2]],accidental:[[6.7,8.62,1.55],[9.10,9.65,.45]],intentional:[[6.4,9.14,1.7],[9.13,9.64,.3]]},
    shelf:{all:[[.04,1.23,.70],[2.48,4.55,1.25],[4.75,7.83,1.25]],
      careless:[[7.65,8.83,.75],[8.55,9.14,1.1],[9.19,9.9,.65]],accidental:[[4.85,8.36,1.25],[6.65,8.8,.95],[8.8,9.4,.30]],intentional:[[5.1,8.15,1.15],[7.55,9.06,1.10],[8.7,9.4,.25]]}
  };
  function filmTime(id,condition,pose){
    if(!timing[id])return pose;
    let time=pose;
    for(const intervals of [timing[id].all,timing[id][condition]||[]])for(const [a,b,extra] of intervals){
      const u=Math.min(1,Math.max(0,(pose-a)/(b-a)));
      time+=extra*u*u*(3-2*u);
    }
    return time;
  }
  const lengths=Object.fromEntries(Object.entries(takeLengths).map(([id,n])=>[id,Math.round(filmTime(id,'accidental',n)*24)/24]));
  function poseTime(id,condition,film){
    if(!timing[id])return Math.min(takeLengths[id],Math.max(0,film));
    let lo=0,hi=takeLengths[id];
    for(let i=0;i<22;i++){
      const mid=(lo+hi)/2;
      if(filmTime(id,condition,mid)<film)lo=mid;else hi=mid;
    }
    return (lo+hi)/2;
  }
  const storyFile=(id,c)=>id+'-story-'+c;
  function greetingFile(id,name,c){
    const separateTake=!townVisits[id]||(id==='puddle'&&c==='accidental');
    return id+'-hello-'+name.toLowerCase()+(separateTake?'-'+c:'');
  }
  function journeyFile(id,condition){
    if(id==='to-puddle'&&condition==='accidental')return id+'-'+condition;
    if(/^from-(picnic|puddle|steps)$/.test(id))return id+'-'+condition;
    // The original indoor journey filenames now hold the intentional take.
    // The other visits show their own cast, props and final poses in the doorway.
    return /blocks|shelf/.test(id)&&condition!=='intentional'?id+'-'+condition:id;
  }
  function captions(id,condition){
    const i=conditions.indexOf(condition);
    return contexts[id].beats.flatMap(b=>{
      const text=b.text||b.texts[i],pose=Array.isArray(b.at)?b.at[i]:b.at;
      return text?[{at:Math.round(filmTime(id,condition,pose)*24)/24,text,slide:b.slides?.[i]??null}]:[];
    });
  }
  function makePlan(ids,shuffle){
    if(new Set(ids).size!==ids.length||ids.length<6)throw Error('Six distinct contexts are required.');
    const sample=ids.length===6?ids.slice():shuffle(ids.slice()).slice(0,6);
    const assigned=shuffle(conditions.flatMap(c=>[c,c]));
    return shuffle(sample.map((context,i)=>({context,condition:assigned[i]})));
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
      ...['playground-kids','ride','instead-demo','empty-demo','range-demo','your-turn','give-try','miss-try','range-try','keep-demo','keep-try'].map(id=>({id,key:id,practice:true})),
      {id:'explore',key:'explore',file:'square-explore',movie:true,text:'Thanks! Let’s go meet some more kids.',autoAdvance:true},
      ...plan.flatMap((p,i)=>visit(p.context,p.condition,i+1).map(s=>({...s,lastVisit:i===plan.length-1}))),{id:'end',key:'end'}];
  }
  return {conditions,takeLengths,beats,cast,contexts,lengths,filmTime,poseTime,storyFile,greetingFile,journeyFile,captions,makePlan,visit,itinerary};
})();
if(typeof module!=='undefined')module.exports=OrchardStory;
