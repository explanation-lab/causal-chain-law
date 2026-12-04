const mapleAssetURL=path=>window.MapleBundle?window.MapleBundle.url(path):new URL(path,document.baseURI).href;
const OrchardStory=(()=>{
  const conditions=['short-original','short-different','long-original','long-different'];
  const conditionLabels={
    'short-original':'Short · Original danger', 'short-different':'Short · Different danger',
    'long-original':'Long · Original danger', 'long-different':'Long · Different danger'
  };
  const duration=22.5;
  function factors(condition){
    const [length,risk]=condition.split('-');
    return {chain_length:length,added_transfers:length==='long'?2:0,realized_danger:risk,factual_contribution:true,original_risk_realized:risk==='original'};
  }
  // All variants have the same two children, opening act, terminal injury and decision.
  // Times match the studio's release, two possible transmissions, contact and fall.
  const contexts={
    wagon:{name:'Orchard Park',cast:['Maya','Ben'],intro:'Ben is standing on the wooden path.',setup:'Maya puts her hands on a wagon at the top of the slope.',act:'Maya gives the loaded wagon a push.',
      direct:'The wagon rolls down the slope.',first:'One wagon bumps the next wagon.',second:'That wagon bumps the third wagon.',
      original:['The wagon rolls right up to Ben.','It bumps his leg. Ben falls.'],different:['The wagon rolls onto the board beside Ben.','The cracked board breaks under the extra weight. Ben falls.'],end:'Ben holds his sore knee.'},
    marbles:{name:'School playroom',cast:['Leo','Sam'],intro:'Sam is visiting the playroom.',setup:'Leo pulls the catch basket away from the marble slide.',act:'Leo lifts the gate and gives the red marbles a push.',
      direct:'The red marbles roll down the slide.',first:'The red marbles bump the blue ones.',second:'The blue ones bump the yellow ones.',
      original:['The marbles roll off the slide toward Sam.','One rolls into Sam’s shoe as he walks. He slips and falls.'],different:['The marbles roll toward Sam. He steps back to get out of their way.','His heel lands in a puddle behind him. Water has leaked from the fountain.'],end:'Sam falls on his knee. It hurts.'},
    bridge:{name:'Playground gates',cast:['Nina','John'],intro:'John is sitting on the playground bench.',setup:'Nina stands a folded scooter on its edge beside the bench.',act:'She lets go. The scooter starts to tip.',
      direct:'The scooter leans farther over.',first:'It tips against a second scooter.',second:'The second scooter tips over a third scooter.',
      original:['The falling scooter reaches John.','It bumps his leg. He slides off the seat.'],different:['John sees the scooter tipping toward him. He gets up and steps aside.','His shoe slips in the mud beside the bench. He falls.'],end:'John lands on his bottom. Ouch!'},
    blocks:{name:'Maplewood classroom',cast:['Nora','June'],intro:'June is by the classroom sink.',setup:'Nora puts her hands on the block bin. It has wheels.',act:'Nora pushes the bin and lets it roll.',
      direct:'The bin rolls across the classroom.',first:'One bin bumps the next bin.',second:'That bin bumps the third bin.',
      original:['The bin rolls across June’s path.','It bumps her shin. She falls onto her knee.'],different:['The bin folds back the mat. There is water underneath from the dripping sink.','June steps on the wet tile. Her foot slips.'],end:'June holds her sore knee.'},
    lunch:{name:'Picnic Green',cast:['Ava','Zoe'],intro:'Zoe is walking to the picnic table.',setup:'Ava has a tray of cold lemonade.',act:'She sets the tray near the edge of the table. One cup starts to tip.',
      direct:'The cup tips at the edge of the tray.',first:'One cup tips against a second cup.',second:'The second cup tips a third cup at the edge of the tray.',
      original:['Lemonade spills onto the tile just as Zoe steps.','Her shoe slides in the lemonade. She falls.'],different:['Lemonade spills across Zoe’s next step. She steps onto the dry drain cover.','The broken corner tips under her shoe. She falls.'],end:'Zoe holds her sore knee.'},
    cart:{name:'Maplewood garden',cast:['Lina','Milo'],intro:'Milo is walking on the stepping stones to the garden gate.',setup:'Lina puts her hand on a full watering can beside the path.',act:'Lina tips the watering can.',
      direct:'The can tips toward the stepping stone.',first:'One can tips the next can.',second:'That can tips the third can.',
      original:['Water spills onto the stone as Milo steps on it.','His shoe slides on the wet stone. He falls.'],different:['Water splashes across the next stone. Milo steps onto the dry grass beside it.','His foot goes into a little hole in the grass. He falls.'],end:'Milo holds his sore knee.'}
  };
  // Times follow the actual front and rear bumpers, wheel contact with the
  // deck, and Ben's shin. The renderer and the captions use the same clock.
  const orchardTrack={starts:[-3.36,-1.48,.35],gap:.825,ramp:.32,deck:1.135,shin:1.478,loaded:1.89};
  function orchardTiming(long,different){
    const {starts:[a,b,c],gap,ramp,deck,shin,loaded}=orchardTrack;
    const release=7.65,firstSpeed=long?.61:.74,secondSpeed=.50,lastSpeed=long?.43:firstSpeed;
    const first=release+ramp/2+(b-gap-a)/firstSpeed,second=first+(c-gap-b)/secondSpeed;
    const reaches=x=>long?second+(x-c)/lastSpeed:release+ramp/2+(x-a)/firstSpeed;
    const terminal=reaches(different?deck:.83);
    const fall=different?terminal+2*(loaded-deck)/(lastSpeed+.21):reaches(shin);
    return {release,first,second,terminal,fall,firstSpeed,lastSpeed};
  }
  function timing(id,condition){
    const {chain_length,realized_danger}=factors(condition);
    const long=chain_length==='long',different=realized_danger==='different';
    // The film holds the setup and aftermath. Its moving pieces have their own,
    // much shorter, clock shared by the renderer and reviewer.
    if(id==='wagon')return orchardTiming(long,different);
    if(id==='blocks'){
      const target=different?1.55:1.394;
      const arrive=different?14.65:15.65, speed=.85;
      const firstRun=.685,secondRun=.555;
      const second=arrive-(target-.73)/speed,first=second-secondRun/speed;
      const release=long?first-firstRun/speed-.16:arrive-(target+2.16)/speed-.16;
      return {release,first,second,terminal:different?arrive:arrive-1,fall:different?16.35:arrive};
    }
    if(id==='marbles'){
      const terminal=14.05,fall=different?15.82:14.68;
      const second=terminal-1.12,first=second-.86;
      return {release:long?first-1.02:terminal-2.47,first,second,terminal,fall};
    }
    const end=14.65,between=id==='bridge'?.45:id==='cart'?.41:.34;
    const tip=id==='bridge'?.87:id==='cart'?.74:.55;
    const second=end-tip,first=second-between;
    return {release:long?first-between:second,first,second,terminal:end,
      fall:id==='bridge'?(different?15.92:end-.20):16.14};
  }
  function captions(id,condition){
    const s=contexts[id],f=factors(condition),k=timing(id,condition);
    if(id==='wagon'){
      const cues=[[0,s.intro],[2.4,s.setup],[k.release-.16,'Maya pushes the loaded wagon.']];
      if(f.added_transfers)cues.push([k.first-.06,'It bumps the next wagon.'],[k.second-.06,'That wagon bumps the last one.']);
      else cues.push([k.release+1.60,s.direct]);
      if(f.original_risk_realized)cues.push([k.fall-.04,'The wagon bumps Ben’s leg. He falls.']);
      else cues.push([k.terminal-.07,'The wagon rolls onto Ben’s board.'],[k.fall-.04,'The cracked board breaks. Ben falls.']);
      cues.push([k.fall+1.95,s.end]);
      return cues.map(([at,text],i)=>({id:'beat-'+i,at,text}));
    }
    // Lead into quick contacts with the script, then let the reader finish the
    // outcome over the held landing. Each transfer keeps its own reviewer stop.
    const cues=[[0,s.intro],[id==='marbles'?2.0:2.8,s.setup],[k.release-3.65,s.act]];
    const hasChain=Boolean(f.added_transfers);
    if(hasChain){
      cues.push([k.first-1.85,s.first],[k.second-.18,s.second]);
    }else{
      cues.push([k.release-.75,s.direct]);
    }
    const outcome=s[f.realized_danger];
    const lastTransfer=cues[cues.length-1][0];
    const firstOutcome=Math.max(lastTransfer+1.8,Math.min(k.terminal-.12,k.fall-.56));
    const secondOutcome=Math.max(firstOutcome+2.25,k.fall+.10);
    cues.push([firstOutcome,outcome[0]],[secondOutcome,outcome[1]],[Math.min(20.65,Math.max(19.25,secondOutcome+2.25)),s.end]);
    return cues.map(([at,text],i)=>({id:'beat-'+i,at,text}));
  }
  // The shared reviewer accepts a bare chapter id in a saved link. The long
  // version includes every chapter id, including both intermediate transfers.
  for(const [id,context] of Object.entries(contexts))context.beats=captions(id,'long-original');
  function recap(id,condition){
    const k=timing(id,condition);
    if(factors(condition).added_transfers||k.terminal-.40<=k.release+1.32)return [[2.85,4.45],[k.release-.45,k.fall+1.75]];
    return [[2.85,4.45],[k.release-.25,k.release+1.12],[k.terminal-.40,k.fall+1.75]];
  }
  function makePlan(ids,shuffle){
    if(new Set(ids).size!==ids.length||ids.length<6)throw Error('Six distinct contexts are required.');
    const sampled=shuffle(ids.slice()).slice(0,6);
    const extra=shuffle([0,1])[0]===0?[conditions[0],conditions[3]]:[conditions[1],conditions[2]];
    const labels=shuffle([...conditions,...extra]);
    return shuffle(sampled.map((context,i)=>({context,condition:labels[i]})));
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
  return {orchardTrack,filmLayout,duration,timing,factors,recap,contexts,conditions,conditionLabels,captions,makePlan,storyFile,visit,itinerary,filmTime:(id,c,t)=>t};
})();
if(typeof module!=='undefined')module.exports=OrchardStory;
