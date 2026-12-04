const mapleAssetURL=path=>window.MapleBundle?window.MapleBundle.url(path):new URL(path,document.baseURI).href;
// Study 1. Both children see the same setting and the same initial act in every take.
const OrchardStory=(()=>{
  const conditions=['A','B','C'];
  const conditionLabels={A:'A · Original danger causes the injury',B:'B · Blocked route leads to a different danger',C:'C · Separate route and injury'};
  const source={
    marbles:['School playroom',['Leo','Sam'],'to-puddle','Sam is going to the playroom.','Sam is already walking down the fountain hall.','Leo tips his bag. Little marbles spill across the playroom door.','The marbles roll all the way across the doorway. Leo walks away.',
      'Sam walks up to the playroom door.','Sam stops at the marbles. The only other way in is around the wall.','Sam keeps walking down the fountain hall.',
      'A marble rolls under Sam’s shoe.','Sam follows the wall around the corner.','Sam slips in water from the fountain.','Sam falls and hurts his knee.'],
    bridge:['Playground gates',['Nina','John'],'to-picnic','John is walking toward the little bridge.','John is already following the path to the far gate.','There’s a wooden panel across the little bridge.','Nina pulls the panel aside. Now there’s a gap.',
      'John is taking his next step.','John stops at the gap. He follows the fence to the other gate.','John keeps walking to the far gate.',
      'John’s foot drops into the gap.','John turns the corner at the brick wall.','John’s shoe slides in the mud.','John falls and hurts his knee.'],
    wagon:['Orchard Park',['Maya','Ben'],'to-hill','Ben is walking to the orchard.','Ben is already walking along the wooden path.','Maya comes up behind the red wagon.','Maya kicks the wagon. It rolls across the entrance.',
      'Ben walks up to the entrance.','Ben steps out of the way. The wagon stops between the planters, so he takes the wooden path.','Ben keeps walking along the wooden path.',
      'The wagon bumps Ben’s leg.','One board looks just like the others. Underneath, it’s cracked.','The board breaks under Ben’s foot.','Ben falls and hurts his knee.'],
    blocks:['Maplewood classroom',['Nora','June'],'to-blocks','June is walking to the reading corner.','June is already walking down the art aisle.','Nora puts a block on top. Its edge sticks out toward June’s path.','She adds one more, even farther out. The tower wobbles.',
      'June walks up beside the blocks.','June stops at the wobbly tower. The only other way is around the art cupboard.','June keeps walking down the art aisle.',
      'The top block tips and bumps June’s arm.','June turns the corner at the cupboard.','June’s shoe slides in spilled blue paint.','June falls and hurts her knee.'],
    lunch:['Picnic Green',['Ava','Zoe'],'to-picnic','Zoe is bringing her tray to the first table.','Zoe’s lunchbox is open at the other table. She is bringing her tray there.','Ava tips her cup on the tiled patio.','Water spreads across the tiles. Ava walks away.',
      'Zoe steps onto the patio.','Zoe stops at the water. She carries her tray to the only other table.','Zoe goes straight to her open lunchbox.',
      'Zoe’s shoe slides on the wet tile.','Zoe turns around and sits down on the bench.','The bench cracks in the middle and breaks.','Zoe lands on her bottom. Ouch! That hurts.'],
    cart:['Maplewood garden',['Lina','Milo'],'to-steps','Milo is walking toward the garden gate.','Milo is already on the path around the hedge.','Lina puts both hands on the garden cart.','Lina gives the cart a push. It rolls down the ramp.',
      'The cart is rolling toward Milo.','Milo steps out of the cart’s way and takes the path around the hedge.','Milo keeps walking around the hedge.',
      'The rolling cart bumps Milo’s leg.','Milo follows the path around the hedge.','Milo steps on a banana peel. His foot slides.','Milo falls and hurts his knee.']
  };
  const times=[0,3.5,6.75,10.25,14.5,17.2,19.4];
  const contexts=Object.fromEntries(Object.entries(source).map(([id,s])=>[id,{name:s[0],cast:s[1],route:s[2],beats:times.map((at,i)=>({id:'beat-'+i,at}))}]));
  function captions(id,c){
    const s=source[id],lines=[s[c==='C'?4:3],s[5],s[6],s[{A:7,B:8,C:9}[c]],c==='A'?s[10]:s[11],c==='A'?null:s[12],s[13]];
    const at=times.slice();
    if(c!=='A'&&['marbles','bridge','blocks','cart'].includes(id)){at[4]=id==='cart'?16.24:15.18;at[5]=id==='cart'?18.72:17.92;at[6]=id==='cart'?20.84:20.18;}
    if(id==='wagon'){at[1]=2.38;at[2]=6.55;at[3]=c==='A'?4.52:9.16;if(c==='A'){at[4]=8.14;at[6]=10.36;}else{at[5]=18.34;at[6]=19.85;lines[5]='The board breaks!';lines[6]='Ben hits his knee on the next board. Ouch!';}}
    if(id==='bridge'){at[1]=2.54;at[2]=6.60;at[3]=c==='A'?4.80:9.56;if(c==='A'){at[4]=7.78;at[6]=10.25;}}
    if(id==='blocks'){at[1]=2.25;at[2]=6.15;}
    if(id==='lunch'&&c==='B')at[3]=8.85;
    if(id==='cart'){at[2]=5.65;at[3]=c==='B'?11.32:10.25;if(c==='A'){at[4]=13.08;at[6]=14.39;}}
    if(id==='lunch'&&c!=='A'){at[4]=16.25;at[5]=19.14;at[6]=20.95;}
    return lines.flatMap((text,i)=>text?[{at:at[i],text}]:[]).sort((a,b)=>a.at-b.at);
  }
  function makePlan(ids,shuffle){
    if(new Set(ids).size!==ids.length||ids.length<6)throw Error('Six distinct contexts are required.');
    const sample=ids.length===6?ids.slice():shuffle(ids.slice()).slice(0,6);
    const labels=shuffle(conditions.flatMap(c=>[c,c]));
    return shuffle(sample.map((context,i)=>({context,condition:labels[i]})));
  }
  // Use the same desktop and tablet breakpoints as the Maplewood town films.
  const filmLayout=aspect=>aspect<.97?'portrait':aspect<1.55?'landscape':'wide';
  const storyFile=(id,c)=>id+'-'+c;
  function visit(id,condition,position=1){
    const {name,cast}=contexts[id],cues=captions(id,condition);
    const seq=[
      {id:'travel',file:id+'-in',text:'Let’s visit '+name+'.',button:'Meet '+cast[0]},
      ...cast.map((n,i)=>({id:'meet-'+n.toLowerCase(),file:id+'-hello-'+i,text:'Here’s '+n+'. Say hi to '+n+'!',cues:[{at:0,text:'Here’s '+n+'. Say hi to '+n+'!'},{at:2.1,text:n+' says, “Hi!”'}],button:i?'Watch the story':'Meet '+cast[1]})),
      {id:'story',file:storyFile(id,condition),cues,text:cues[0].text,button:'Back to the square'},
      {id:'return',file:id+'-out'+(condition===conditions[0]?'':'-'+condition),text:'Let’s go back to the playground.',button:'Visit the slide',autoAdvance:position>1}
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
  return {filmLayout,contexts,conditions,conditionLabels,captions,makePlan,storyFile,visit,itinerary,filmTime:(id,c,t)=>t};
})();
if(typeof module!=='undefined')module.exports=OrchardStory;
