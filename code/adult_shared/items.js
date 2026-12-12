// Across versions of one story the wording holds the initial act and final injury constant.
// The film, including the route to that injury, follows the participant's assigned version.
const AdultItems = (() => {
  function item(safe, act, action, because, injury) {
    return {safe, act, action, because, injury};
  }
  const hill = item('Leo had made sure the wagon couldn’t roll', 'Leo left the wagon at the top of the hill', 'leaving the wagon there', 'he left the wagon there', 'his knee');
  const tower = item('Nora had stacked the blocks so the tower was steady', 'Nora left the tower wobbling', 'leaving the tower that way', 'she left the tower that way', 'her shoulder');
  const shelf = item('Ravi had put the box all the way onto the shelf', 'Ravi left the box sticking out over the edge of the shelf', 'leaving the box over the edge', 'he left the box over the edge', 'his head');
  const picnic = item('Ava had put the basket in the middle of the table', 'Ava left the basket sticking out over the table edge', 'leaving the basket at the edge', 'she left the basket at the edge', 'her knee');
  const puddle = item('Omar had dried the floor before walking away', 'Omar walked away and left the hallway floor wet', 'leaving the hallway floor wet', 'he left the floor wet', 'his knee');
  const ic1 = {wagon:hill, blocks:tower, shelf, picnic, puddle,
    steps:item('Lina had put the ball somewhere it couldn’t roll down the steps', 'Lina left the ball at the edge of the top step', 'leaving the ball there', 'she left the ball there', 'his leg')};
  const ic2 = {...ic1, blocks:{...tower, injury:'her knee'}, shelf:{...shelf, injury:'his foot'},
    steps:item('Lina had kept the marbles in her bag', 'Lina spilled the marbles on the garden path and left them there', 'leaving the marbles on the path', 'she left the marbles there', 'his knee')};
  const ta1 = {
    marbles:item('Leo had kept the marbles in his bag', 'Leo spilled marbles across the playroom doorway', 'leaving the marbles across the doorway', 'he left the marbles there', 'his knee'),
    bridge:item('Nina had left the wooden panel in place', 'Nina pulled a panel out of the little bridge', 'leaving a gap in the bridge', 'she left that gap in the bridge', 'his knee'),
    wagon:item('Maya had left the wagon where it was', 'Maya kicked the wagon across the orchard entrance', 'kicking the wagon across the entrance', 'she kicked the wagon', 'his knee'),
    blocks:item('Nora had stacked the blocks so the tower was steady', 'Nora stacked the blocks so they leaned toward the path', 'leaving the tower leaning toward the path', 'she left the tower leaning toward the path', 'her knee'),
    lunch:item('Ava had kept the water in her cup', 'Ava spilled water on the tiled patio and walked away', 'leaving the patio tiles wet', 'she left the patio tiles wet', 'her bottom'),
    cart:item('Lina had left the garden cart where it was', 'Lina pushed the garden cart down the ramp', 'pushing the cart down the ramp', 'she pushed the cart down the ramp', 'his knee')
  };
  const ta2 = {
    wagon:item('Maya had left the loaded wagon where it was', 'Maya pushed the loaded wagon at the top of the slope', 'sending the wagon down the slope', 'she pushed the wagon', 'his knee'),
    marbles:item('Leo had left the catch basket at the end of the marble slide', 'Leo sent the marbles down the slide after moving the catch basket away', 'sending the marbles down without the catch basket', 'he sent the marbles down without the catch basket', 'his knee'),
    bridge:item('Nina had laid the folded scooter flat', 'Nina stood the folded scooter on its edge and let go', 'leaving the scooter standing on its edge', 'she left the scooter standing on its edge', 'his bottom'),
    blocks:item('Nora had left the block bin where it was', 'Nora pushed the block bin across the classroom', 'letting the bin roll across the room', 'she pushed the bin', 'her knee'),
    lunch:item('Ava had set the tray of lemonade in the middle of the table', 'Ava set the tray of lemonade near the table edge', 'setting the tray near the edge', 'she set the tray near the edge', 'her knee'),
    cart:item('Lina had left the watering can upright', 'Lina tipped the watering can beside the stepping stones', 'tipping the watering can beside the path', 'she tipped the watering can there', 'his knee')
  };
  const stories = {ic1, ic2, ta1, ta2};
  const labels = {factual:'Factual causation', scope:'Scope of the original risk', responsibility:'Proximate responsibility'};
  function get(study, context, id) {
    const s = stories[study][context], cast = OrchardStory.contexts[context].cast;
    const actor = cast[0], victim = cast.at(-1);
    if (id === 'factual') return {actor, victim, context:'Imagine ' + s.safe + '.',
      prompt:'Would ' + victim + ' still have hurt ' + s.injury + ' in this scene?', anchors:['Definitely\nwould not have', 'Definitely\nwould have']};
    if (id === 'scope') return {actor, victim, context:'Think back to when ' + s.act + '.',
      prompt:'Was the way ' + victim + ' actually got hurt one of the dangers of ' + s.action + '?', anchors:['Definitely\nno', 'Definitely\nyes']};
    return {actor, victim, context:'', prompt:'Given everything that happened, how reasonable is it to hold ' + actor + ' responsible for ' + victim + '’s injury because ' + s.because + '?',
      anchors:['Not at all\nreasonable', 'Completely\nreasonable']};
  }
  return {get, labels};
})();
