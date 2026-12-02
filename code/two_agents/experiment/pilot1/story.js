const mapleAssetURL=path=>window.MapleBundle?window.MapleBundle.url(path):new URL(path,document.baseURI).href;
// Study 1. Both children see the same setting and the same initial act in every take.
const OrchardStory=(()=>{
  const conditions=['A','B','C'];
  const conditionLabels={A:'A · Original danger causes the injury',B:'B · Blocked route leads to a different danger',C:'C · Separate route and injury'};
  const source={
    marbles:['School playroom',['Leo','Sam'],'to-puddle','Sam is going to the playroom.','Sam is already walking down the fountain hall.','Leo tips his bag. Little marbles spill across the playroom door.','The marbles roll all the way across the doorway. Leo walks away.',
      'Sam walks up to the playroom door.','Sam stops at the marbles. The only other way in is around the wall.','Sam keeps walking down the fountain hall.',
      'A marble rolls under Sam’s shoe.','Sam follows the wall around the corner.','Sam slips in water from the fountain.','Sam falls and hurts his knee.'],
    rope:['Playground gates',['Nina','John'],'to-picnic','John is heading for the playground gate.','John is already following the path to the far gate.','Nina finishes jumping rope and leaves her rope in the gate.','Nina walks away. The rope lies in loops across the opening.',
      'John steps into the gate.','John stops at the rope. He follows the fence to the only other gate.','John keeps walking to the far gate.',
      'John’s shoe catches in a loop.','John turns the corner at the brick wall.','John’s shoe slides in the mud.','John falls and hurts his knee.'],
    bicycle:['Orchard Park',['Maya','Ben'],'to-hill','Ben is walking to the orchard.','Ben is already walking along the wooden path.','Maya parks her bike across the narrow path.','Maya walks away. The bike stretches from the fence to the flower bed.',
      'Ben comes up to the bike.','Ben stops at the bike. The only way around is the wooden path.','Ben keeps walking along the wooden path.',
      'Ben trips on the pedal. The bike tips over.','One board looks just like the others. Underneath, it’s cracked.','The board breaks under Ben’s foot.','Ben falls and hurts his knee.'],
    blocks:['Maplewood classroom',['Nora','June'],'to-blocks','June is walking to the reading corner.','June is already walking down the art aisle.','Nora stacks two more blocks in the narrow opening.','The tower leans and wobbles. Nora walks away.',
      'June walks up beside the blocks.','June stops at the wobbly tower. The only other way is around the art cupboard.','June keeps walking down the art aisle.',
      'The top block tips and bumps June’s arm.','June turns the corner at the cupboard.','June’s shoe slides in spilled blue paint.','June falls and hurts her knee.'],
    lunch:['Picnic Green',['Ava','Zoe'],'to-picnic','Zoe is bringing her tray to the first table.','Zoe’s lunchbox is open at the other table. She is bringing her tray there.','Ava tips her cup by the first table.','Water spreads all the way across the entrance. Ava walks away.',
      'Zoe steps into the first seating area.','Zoe stops at the water. She carries her tray to the only other table.','Zoe goes straight to her open lunchbox.',
      'Zoe’s shoe slips in the water.','Zoe sits down on the bench.','The bench cracks in the middle and breaks.','Zoe lands on her bottom. Ouch! That hurts.'],
    cart:['Maplewood garden',['Lina','Milo'],'to-steps','Milo is walking toward the garden gate.','Milo is already on the path around the hedge.','Lina leaves a full garden cart at the top of the ramp.','Lina lets go and walks away. The heavy cart starts rolling down the ramp.',
      'Milo is coming up to the gate.','The cart gets stuck across the gate. Milo takes the only open path, around the hedge.','Milo keeps walking around the hedge.',
      'The rolling cart bumps Milo’s leg.','Milo follows the path around the hedge.','Milo steps on a banana peel. His foot slides.','Milo falls and hurts his knee.']
  };
  const times=[0,3.5,6.75,10.25,14.5,17.2,19.4];
  const contexts=Object.fromEntries(Object.entries(source).map(([id,s])=>[id,{name:s[0],cast:s[1],route:s[2],beats:times.map((at,i)=>({id:'beat-'+i,at}))}]));
  function captions(id,c){
    const s=source[id],lines=[s[c==='C'?4:3],s[5],s[6],s[{A:7,B:8,C:9}[c]],c==='A'?s[10]:s[11],c==='A'?null:s[12],s[13]];
    const at=times.slice();
    if(c!=='A'&&['marbles','rope','blocks','cart'].includes(id)){at[4]=id==='cart'?16.24:15.18;at[5]=id==='cart'?18.72:17.92;at[6]=id==='cart'?20.84:20.18;}
    if(id==='cart'){at[3]=c==='B'?13.45:10.25;if(c==='A'){at[4]=13.08;at[6]=14.39;}}
    if(id==='lunch'&&c!=='A'){at[4]=16.26;at[5]=18.24;at[6]=20.32;}
    return lines.flatMap((text,i)=>text?[{at:at[i],text}]:[]);
  }
  function makePlan(ids,shuffle){
    if(new Set(ids).size!==ids.length||ids.length<6)throw Error('Six distinct contexts are required.');
    const sample=ids.length===6?ids.slice():shuffle(ids.slice()).slice(0,6);
    const labels=shuffle(conditions.flatMap(c=>[c,c]));
    return shuffle(sample.map((context,i)=>({context,condition:labels[i]})));
  }
  const storyFile=(id,c)=>id+'-'+c;
  function visit(id,condition,position=1){
    const {name,cast}=contexts[id],cues=captions(id,condition);
    const seq=[
      {id:'travel',file:id+'-in',text:'Let’s visit '+name+'.',button:'Meet '+cast[0]},
      ...cast.map((n,i)=>({id:'meet-'+n.toLowerCase(),file:id+'-hello-'+i,text:'“Hi, I’m '+n+'!” Say hi to '+n+'!',button:i?'Watch the story':'Meet '+cast[1]})),
      {id:'story',file:storyFile(id,condition),cues,text:cues[0].text,button:'Back to the square'},
      {id:'return',file:id+'-out',text:'Let’s go back to the playground.',button:'Visit the slide',autoAdvance:position>1}
    ].map(s=>({...s,movie:true}));
    if(position===1)seq.push({id:'bars'});
    seq.push({id:'decision'});
    return seq.map(s=>({...s,context:id,condition,position,key:id+'-'+s.id}));
  }
  function itinerary(plan){
    return [{id:'town',key:'town',file:'square-arrive',movie:true,text:'Welcome to Maplewood! First, let’s meet some kids at the playground. We’ll see how the slide works. Then we’ll visit some other places in town.',button:'Meet the kids'},
      ...['playground-kids','ride','instead-demo','empty-demo','range-demo','your-turn','give-try','miss-try','range-try','keep-demo','keep-try'].map(id=>({id,key:id,practice:true})),
      {id:'explore',key:'explore',file:'square-explore',movie:true,text:'Thanks! Let’s go meet some more kids.',autoAdvance:true},
      ...plan.flatMap((p,i)=>visit(p.context,p.condition,i+1).map(s=>({...s,lastVisit:i===plan.length-1}))),{id:'end',key:'end'}];
  }
  return {contexts,conditions,conditionLabels,captions,makePlan,storyFile,visit,itinerary,filmTime:(id,c,t)=>t};
})();
if(typeof module!=='undefined')module.exports=OrchardStory;
