// The captions, recording script, reviewer chapters and replay share one film clock.
const OrchardStory = (() => {
  const conditions=['A','B','C'];
  const labels={A:'A · Original danger continues',B:'B · Connected new danger',C:'C · Independent new danger'};
  const contexts={
    wagon: {
      name: "Orchard Hill", cast: ["Leo", "Maya", "Sam"],
      lines: {
        opening: [
          [0, "Leo leaves the wagon at the top of the hill."],
          [4, "Nothing is holding it there."],
          [6.5, "Maya is carrying a bucket to the flowers."],
          [9, "Sam is walking along the path."]
        ],
        A: [
          [11, "Maya walks past the wagon."],
          [13.6, "Her bucket bumps the handle."],
          [16, "The wagon rolls down the hill and bumps Sam."],
          [20, "He falls on one knee."]
        ],
        B: [
          [10.6, "The wagon starts rolling across Maya’s path."],
          [13, "She turns to get out of its way."],
          [15.2, "Water splashes out of her bucket."],
          [17.5, "The wagon stops in the grass."],
          [19, "Sam steps on the wet path and slips onto one knee."]
        ],
        C: [
          [10, "The wagon rolls into the grass and stops."],
          [13.1, "Maya reaches the flowers."],
          [15, "She tips her bucket to water them."],
          [17.1, "Some water splashes onto the path."],
          [19, "Sam steps on the wet path and slips onto one knee."]
        ]
      },
      last: "Sam’s knee hurts."
    },
    blocks: {
      name: "Maplewood School", cast: ["Nora", "Eli", "June"],
      lines: {
        opening: [
          [0, "Nora puts one more block on her tower."],
          [2.5, "The top sticks out."],
          [4.5, "It wobbles."],
          [6.5, "Eli is carrying a rolled-up mat to the reading corner."],
          [9, "June is walking past the table."]
        ],
        A: [
          [12, "The end of Eli’s mat bumps the table."],
          [17, "A block falls off the tower and hits June’s knee."]
        ],
        B: [
          [11.5, "The tower tips toward Eli."],
          [14, "He lets go of the mat and holds the blocks up with both hands."],
          [18, "The mat rolls under June’s shoe."],
          [20, "She falls on one knee."]
        ],
        C: [
          [10.5, "The loose blocks fall into the bin."],
          [12.6, "They stay there."],
          [14.4, "Eli reaches the reading corner."],
          [17, "As he moves the mat from one arm to the other, it slips out."],
          [19.4, "It rolls under June’s shoe."],
          [21.4, "She falls on one knee."]
        ]
      },
      last: "June rubs her sore knee."
    },
    shelf: {
      name: "Maplewood Library", cast: ["Ravi", "Tess", "Ben"],
      lines: {
        opening: [
          [0, "Ravi leaves a box sticking out over the edge of the shelf."],
          [4.9, "Ben is sitting on the rug with his book."],
          [8, "Tess is bringing books back on the cart."]
        ],
        A: [
          [12.3, "As Tess pushes the cart past, it bumps the shelf."],
          [18.2, "The box tips off and lands on Ben’s foot."]
        ],
        B: [
          [11, "The box tips toward Tess’s cart."],
          [13.6, "She turns the cart to get around the falling box."],
          [16.5, "The box lands in the bin."],
          [19, "The cart rolls onto the rug and bumps Ben’s foot."]
        ],
        C: [
          [10.5, "The box falls into the bin."],
          [12.5, "It stays there."],
          [14.2, "Tess puts the last book away."],
          [16.8, "She turns the empty cart into its parking spot."],
          [19.1, "It rolls onto the rug and bumps Ben’s foot."]
        ]
      },
      last: "Ben’s foot hurts."
    },
    picnic: {
      name: "Picnic Green", cast: ["Ava", "Finn", "Zoe"],
      lines: {
        opening: [
          [0, "Ava leaves the picnic basket at the edge of the table."],
          [3.3, "Part of it sticks out."],
          [6, "Finn is bringing a pitcher of juice."],
          [8.9, "Zoe is walking beside the table."]
        ],
        A: [
          [10.8, "Finn sets the pitcher down."],
          [13.4, "His elbow bumps the table."],
          [17, "The basket falls and bumps Zoe’s leg."],
          [20, "She lands on her bottom."]
        ],
        B: [
          [10.8, "The basket starts to tip."],
          [13, "Finn reaches out to steady it."],
          [15.7, "His pitcher tips, and juice spills onto the tiles."],
          [19.7, "Zoe slips on the juice and lands on her bottom."]
        ],
        C: [
          [10.8, "The basket tips onto the empty bench and stays there."],
          [14, "Finn pours juice into a cup."],
          [16.3, "Some misses the cup and spills onto the tiles."],
          [19.7, "Zoe slips on the juice and lands on her bottom."]
        ]
      },
      last: "Zoe’s bottom hurts."
    },
    puddle: {
      name: "Maplewood School Hallway", cast: ["Omar", "Ivy", "Max"],
      lines: {
        opening: [
          [0, "Omar spills water on the tiles."],
          [2.7, "He sees the puddle and walks away."],
          [5.6, "Ivy is tidying the hallway."],
          [8, "Max is waiting beside the cupboard."]
        ],
        A: [
          [11.5, "Ivy pushes the mop through the puddle."],
          [15, "Water spreads onto the tile by Max."],
          [18, "Max takes a step."],
          [20, "He slips and lands on one knee."]
        ],
        B: [
          [10.6, "The puddle is spreading."],
          [14, "Ivy opens the cupboard to get a towel."],
          [18.9, "The door bumps Max."],
          [20.4, "He lands on one knee."]
        ],
        C: [
          [10, "Ivy wipes up the water."],
          [12.6, "The tiles are dry."],
          [14.2, "The recess bell rings."],
          [16.4, "Ivy opens the cupboard to get her jacket."],
          [19, "The door bumps Max."],
          [20.6, "He lands on one knee."]
        ]
      },
      last: "Max’s knee hurts."
    },
    steps: {
      name: "Garden Steps", cast: ["Lina", "Theo", "Milo"],
      lines: {
        opening: [
          [0, "Lina spills her marbles on the path by the garden."],
          [4, "She sees them and walks away."],
          [8.2, "Milo is walking past the shed."]
        ],
        A: [
          [12.8, "Theo’s shoe bumps a marble."],
          [17.1, "It rolls under Milo’s shoe."],
          [19.7, "Milo slips and falls on one knee."]
        ],
        B: [
          [11.3, "Theo sees the marbles."],
          [14, "He opens the shed door to get a broom to sweep them up."],
          [19, "The door bumps Milo."],
          [20.6, "He falls on one knee."]
        ],
        C: [
          [10.5, "The marbles roll off the path and stop in the grass."],
          [14.2, "It’s playtime."],
          [15.9, "Theo opens the shed door to get his soccer ball."],
          [19, "The door bumps Milo."],
          [20.6, "He falls on one knee."]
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
  // Replay the handoff, the contact and the outcome from the assigned film.
  // The door endings include a last look at the item the child went to get.
  const replayWindows={
    wagon:{A:[[12.5,15.6],[16.6,21.4]],B:[[11.5,16.3],[17,21.2]],C:[[11.4,13.4],[15.4,18.1],[18.8,21.2]]},
    blocks:{A:[[12.3,14.2],[16.5,19.7]],B:[[11.6,15.3],[17.3,20.9]],C:[[10.8,13.0],[16.8,20.9]]},
    shelf:{A:[[13.0,15.8],[17.7,20.6]],B:[[11.6,15.2],[17.9,21.1]],C:[[11.2,13],[14.5,16.4],[17.9,21.1]]},
    picnic:{A:[[11.3,14.6],[17.2,21.1]],B:[[11.8,16.5],[18.9,21.1]],C:[[11.7,13.5],[15.0,17.7],[18.9,21.1]]},
    puddle:{A:[[11.5,15.7],[18.6,21.6]],B:[[12.1,15.4],[18.4,21.1],[23.3,24.7]],C:[[11.2,15.4],[17.8,21.1],[23.3,24.7]]},
    steps:{A:[[15.8,18.4],[18.6,21.3]],B:[[12.1,15.4],[18.4,21.0],[23.3,24.7]],C:[[11.3,14.1],[17.4,21.0],[23.3,24.7]]}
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
