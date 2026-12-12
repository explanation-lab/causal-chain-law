// The captions, recording script, reviewer chapters and replay share one film clock.
const OrchardStory = (() => {
  const conditions=['A','B','C'];
  const labels={A:'A · Original danger continues',B:'B · Connected new danger',C:'C · Independent new danger'};
  const contexts={
    wagon: {
      name: "Orchard Hill", cast: ["Leo","Maya","Sam"],
      lines: {
        opening: [
          [0, "Leo pulls his wagon up the hill."],
          [4, "He leaves it at the top. Nothing is holding it there."],
          [6.7, "Maya has a bucket of water. Sam is waiting by the path."]
        ],
        A: [
          [9, "Maya walks up the hill with her bucket."],
          [13.3, "Her bucket bumps the wagon handle."],
          [15, "The wagon rolls down toward Sam."],
          [19.3, "It bumps him. He falls on one knee."]
        ],
        B: [
          [9.6, "The wagon starts rolling toward Maya."],
          [12.82, "Maya sees it. She runs out of the way."],
          [14.95, "Water splashes out of her bucket as she runs."],
          [17.55, "The wagon stops in the grass."],
          [18.9, "Sam walks onto the wet tiles and slips onto one knee."]
        ],
        C: [
          [9.5, "The wagon rolls into the grass and stops."],
          [13.2, "Maya walks over to water the flowers."],
          [15.35, "She waters the flowers. Water spills over the pot onto the tiles."],
          [18.9, "Sam walks onto the wet tiles and slips onto one knee."]
        ]
      },
      last: "Sam’s knee hurts."
    },
    blocks: {
      name: "Maplewood School", cast: ["Nora","Eli","June"],
      lines: {
        opening: [
          [0, "Nora puts one more block on her tower."],
          [2.5, "The top sticks out."],
          [4.5, "It wobbles."],
          [6.5, "Eli is carrying a rolled-up mat to the reading corner."],
          [9, "June is walking past the table."]
        ],
        A: [
          [13.85, "The end of Eli’s mat bumps the table."],
          [16.45, "The green block falls and hits June’s knee."]
        ],
        B: [
          [11.3, "The tower is tipping toward Eli."],
          [13.25, "He reaches to hold it up. His rolled-up mat drops."],
          [15.85, "He holds the blocks still with both hands. The mat rolls across the floor."],
          [19.1, "It rolls under June’s shoe. She falls on one knee."]
        ],
        C: [
          [10.5, "The blocks fall onto the table. Two tumble into the bin."],
          [13.1, "Eli walks toward the reading corner."],
          [16, "As he moves the rolled-up mat in his arms, it slips out."],
          [17.65, "The mat rolls across the floor."],
          [19.1, "It rolls under June’s shoe. She falls on one knee."]
        ]
      },
      last: "June rubs her sore knee."
    },
    shelf: {
      name: "Maplewood Library", cast: ["Ravi","Tess","Ben"],
      lines: {
        opening: [
          [0, "Ravi leaves a box sticking out over the edge of the shelf."],
          [4.9, "Ben is sitting on the rug with his book."],
          [8, "Tess is bringing books back on the cart."]
        ],
        A: [
          [11, "Tess pushes the book cart alongside the shelf."],
          [17.08, "The cart bumps the shelf."],
          [18.18, "The box tips off and lands on Ben’s foot."]
        ],
        B: [
          [10.9, "Tess pushes the cart toward the end of the shelf."],
          [13.41, "The box tips toward Tess’s head."],
          [14.48, "She ducks and pulls her cart back."],
          [15.46, "A wheel rolls over Ben’s shoe."],
          [17.32, "The box is in the bin. Ben holds his foot."]
        ],
        C: [
          [10.5, "The box falls into the bin. It stays there."],
          [13.8, "Tess puts the last book away."],
          [16.2, "She pulls the empty cart toward its parking spot."],
          [17.85, "A wheel rolls over the end of Ben’s shoe."]
        ]
      },
      last: "Ben pulls his foot back. His foot hurts."
    },
    picnic: {
      name: "Picnic Green", cast: ["Ava","Finn","Zoe"],
      lines: {
        opening: [
          [0, "Ava puts the picnic basket at the end of the table."],
          [4.8, "Part of it sticks out over the edge."],
          [7.45, "Zoe sits on the ground, reading. Finn brings some juice."]
        ],
        A: [
          [12.55, "Finn walks up with his pitcher."],
          [14.67, "His free hand bumps the basket."],
          [16.15, "It falls off and bumps Zoe’s knee."],
          [18.15, "Zoe looks down and holds her sore knee."]
        ],
        B: [
          [12.7, "Finn comes over with his pitcher."],
          [14.25, "The basket tips toward Zoe."],
          [15.48, "Finn catches it. Juice spills from his other hand."],
          [18.23, "Zoe stands up with her book."],
          [20.68, "She steps on the juice and slips onto one knee."]
        ],
        C: [
          [10.25, "The basket falls beside Zoe."],
          [12.29, "She keeps reading."],
          [14.30, "Finn pours a drink. Some juice spills on the tiles."],
          [18.23, "Zoe stands up with her book."],
          [20.68, "She steps on the juice and slips onto one knee."]
        ]
      },
      last: "Zoe’s knee hurts."
    },
    puddle: {
      name: "Maplewood School Hallway", cast: ["Omar","Ivy","Max"],
      lines: {
        opening: [
          [0, "Omar drops his open water bottle."],
          [1.84, "Water pours out and makes a puddle."],
          [4.55, "He sees the puddle and walks away."],
          [6.7, "Ivy is tidying the hallway. Max is by the lockers."]
        ],
        A: [
          [10, "Ivy pushes her mop through the puddle."],
          [13.37, "The mop soaks up water and leaves a wet streak."],
          [17.4, "Max walks across the hall."],
          [20.1, "His shoe slips on the wet tile. He lands on one knee."]
        ],
        B: [
          [9.4, "Ivy sees the puddle. She goes to get a towel to dry it."],
          [14.5, "She pulls a towel from the pile. Another towel slips off."],
          [16.6, "It lands on the dry floor behind her."],
          [18.13, "Ivy lays her towel on the spill."],
          [20.09, "Max trips on the other towel and falls on one knee."]
        ],
        C: [
          [9.15, "Ivy mops up the spill. The tiles are dry."],
          [12.95, "The bell rings. It’s time for gym."],
          [15.55, "Ivy takes a towel for gym. Another towel slips off."],
          [17.62, "It lands on the dry floor behind her."],
          [20, "Max catches his shoe on the towel. He falls on one knee."]
        ]
      },
      last: "Max’s knee hurts."
    },
    steps: {
      name: "Garden Steps", cast: ["Lina","Theo","Milo"],
      lines: {
        opening: [
          [0, "Lina spills her marbles on the garden path."],
          [4, "She sees them and walks away."],
          [7.15, "Theo is by the bench. Milo is on the other side of the path."]
        ],
        A: [
          [11.8, "Theo walks past the edge of the marbles."],
          [15.45, "His shoe bumps just one marble."],
          [17.7, "It rolls out across the clear path."],
          [19.8, "Milo steps on that marble and slips onto one knee."]
        ],
        B: [
          [9.52, "Theo sees the marbles. He goes to get the toy box to put them in."],
          [14.10, "He lifts the toy box. Its edge bumps the broom."],
          [15.66, "The broom slips off the bench and lands across the path."],
          [17.36, "Theo carries the box over to the marbles. Milo walks past."],
          [19.80, "Milo trips on the broom handle and falls on one knee."]
        ],
        C: [
          [9.6, "The marbles roll off the path and stop in the grass."],
          [12.5, "It’s playtime. Theo wants his soccer ball."],
          [14.08, "He pushes the broom aside to reach his ball."],
          [15.66, "The broom slips off the bench and lands across the path."],
          [17.36, "Theo picks up his ball. Milo walks past."],
          [19.80, "Milo trips on the broom handle and falls on one knee."]
        ]
      },
      last: "Milo’s knee hurts."
    }
  };
  const lengths=Object.fromEntries(Object.keys(contexts).map(id=>[id,25]));
  const storyFile=(id,c)=>id+'-story-'+c;
  const greetingFile=(id,name)=>id+'-hello-'+name.toLowerCase();
  function captions(id,c){
    const story=contexts[id];
    return [...story.lines.opening,...story.lines[c],[22.8,story.last]].map(([at,text],i)=>({id:'beat-'+i,at,text}));
  }
  // Replay the original hazard, the intervention and the contact from the assigned film.
  const replayWindows={
    wagon:{"A":[[12.8,15.4],[16.8,21.4]],"B":[[10.8,12.8],[13.55,17.65],[18.6,22.1]],"C":[[10.35,13.1],[15.3,18.1],[19.35,22]]},
    blocks:{"A":[[14.45,16.47],[16.72,18.74]],"B":[[11.9,15.05],[17.2,20.95]],"C":[[10.6,13.36],[16,20.95]]},
    shelf:{"A":[[15.3,19.6]],"B":[[13.12,16.95],[17.18,18.65]],"C":[[10.63,12.68],[14.4,16.2],[17.4,20.35]]},
    picnic:{"A":[[14.45,17.84]],"B":[[14.35,17.77],[18.0,22.12]],"C":[[10.6,12.45],[15.42,17.78],[18.0,22.12]]},
    puddle:{"A":[[10.6,15.15],[18.8,21.53]],"B":[[11.05,12.84],[14.75,17.5],[18.82,21.54]],"C":[[10.35,13.64],[16.46,18.49],[19.1,21.54]]},
    steps:{"A":[[14.65,17.1],[18.24,21.3]],"B":[[10.4,12.25],[14.35,16.78],[17.6,18.93],[19.35,21.31]],"C":[[10.85,12.9],[14.35,16.78],[17.6,18.93],[19.35,21.31]]}
  };
  function recap(id,c){return [[2.4,4.6],...replayWindows[id][c]];}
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
      {id:'travel',file:id+'-in',text:'Let’s visit '+ctx.name+(id==='wagon'?' in Orchard Park':'')+'.',button:'Meet '+names[0],movie:true},
      ...names.map((name,j)=>({id:'meet-'+name.toLowerCase(),file:greetingFile(id,name,condition),
        text:'“Hi, I’m '+name+'!” Say hi to '+name+'!',button:j===2?'Watch the story':'Meet '+names[j+1],movie:true})),
      {id:'story',file:storyFile(id,condition),text:cues[0].text,cues,movie:true,button:'Back to the square'},
      {id:'return',file:id+'-out-'+condition,text:'Let’s go back to the playground.',button:'Visit the slides',movie:true,autoAdvance:position>1},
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
  return {conditions,labels,contexts,lengths,storyFile,greetingFile,captions,recap,makePlan,visit,itinerary};
})();
if(typeof module!=='undefined')module.exports=OrchardStory;
