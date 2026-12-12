// Only adult entry pages load this module. Story media, the slide task and its
// scoring are provided by the corresponding experiment's own participant engine.
globalThis.MapleAdult = (() => {
  const study = document.documentElement.dataset.study;
  const version = 'maplewood-' + study + '-adult-pilot1-v1';
  const ids = Object.keys(AdultItems.labels);
  function init(run, shuffle) {
    // Independent participant-level randomization among all six possible orders.
    run.question_order ||= shuffle(ids.slice());
  }
  function afterDecision(step, order) {
    return order.map((id, i) => ({id, key:step.context+'-'+id, context:step.context, condition:step.condition, position:step.position, question_position:i+1}));
  }
  function arrange(steps, order) {
    return [{id:'consent', key:'consent'}, ...steps.flatMap(step => {
      if (step.id === 'decision') return [step, ...afterDecision(step, order)];
      if (step.id === 'end') return [{id:'feedback',key:'feedback'}, {id:'demographics',key:'demographics'}, step];
      return [step];
    })];
  }
  function reviewer(list, order) {
    const entry = (step,area,label) => ({key:step.id, area, step, label, group:step.context?'Adult judgments':'Adult pilot', at:0});
    return [entry({id:'consent',key:'consent'},'start','Consent'), ...list.flatMap(e => {
      if (e.key === 'decision') return [e, ...afterDecision(e.step, order).map(s => entry(s, e.area, AdultItems.labels[s.id]))];
      if (e.key === 'end') return [entry({id:'feedback',key:'feedback'},'end','Feedback'),entry({id:'demographics',key:'demographics'},'end','Demographics'),e];
      return [e];
    })];
  }
  const own = id => ids.includes(id) || ['consent','feedback','demographics'].includes(id);
  function open(display, step, run, save, finish) {
    const draft = run.adult_draft?.key === step.key ? run.adult_draft.data : {};
    function edit(data) { run.adult_draft = {key:step.key, data}; save(); }
    function done(row) {
      if (step.id === 'consent') run.consented = true;
      run.adult_draft = null;
      finish(row);
    }
    if (!ids.includes(step.id)) return AdultForms.open(display,step.id,draft,edit,done);
    const item = AdultItems.get(study,step.context,step.id);
    display.replaceChildren(document.querySelector('#question-template').content.cloneNode(true));
    const page = display.querySelector('.question-page'), host = page.querySelector('.recall');
    const heading = page.querySelector('h1'), context = page.querySelector('.context');
    context.textContent = item.context;
    heading.textContent = item.prompt;
    if (item.context) heading.setAttribute('aria-describedby', context.id);
    page.querySelectorAll('#anchors span').forEach((el,i) => { el.textContent = item.anchors[i]; });
    const state = {value:draft.value ?? null, replays:draft.replays || 0};
    const memory = PlaygroundMemory.mount(host, step, () => { state.replays++; edit(state); }, () => {});
    const still = memory.picture.querySelector('img'), picture = document.createElement('picture');
    const stem = study === 'ic1' && step.context === 'wagon' ? step.condition : step.context+'-'+step.condition;
    const prefix = new URL('reminders/'+stem+'-',location.href).href;
    for (const [query,layout] of [['(orientation: portrait)','portrait'], ['(min-aspect-ratio: 19/10)','panorama']]) {
      const source = document.createElement('source');
      source.media = query; source.srcset = prefix+layout+'.jpg'; picture.append(source);
    }
    still.src = prefix+'wide.jpg'; picture.append(still); memory.picture.append(picture);
    memory.picture.hidden = memory.sign.hidden = false;
    memory.sign.className = 'pill replay-story';
    memory.sign.setAttribute('aria-label','Replay the '+OrchardStory.contexts[step.context].name+' story');
    memory.sign.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 10a8.5 8.5 0 1 1 1 7M3.5 4v6h6"/></svg>Replay story';
    const back = host.querySelector('dialog button');
    back.textContent = back.ariaLabel = 'Back to the question';
    host.querySelector('video').addEventListener('error', () => queueMicrotask(() => { back.textContent = 'Replay unavailable · Back to the question'; }));
    const input = page.querySelector('#rating'), next = page.querySelector('.advance');
    if (state.value !== null) input.value = state.value;
    function update() {
      const answered = state.value !== null;
      input.classList.toggle('answered',answered);
      input.setAttribute('aria-valuetext',answered ? state.value+' out of 100' : 'No response selected');
      next.disabled = !answered;
    }
    function choose() { state.value = input.valueAsNumber; update(); edit(state); }
    update();
    input.oninput = choose;
    let pressed = false;
    input.onpointerdown = e => { pressed = e.isPrimary && e.button === 0; };
    input.onpointerup = e => { if (pressed && e.isPrimary) choose(); pressed = false; };
    input.onpointercancel = () => { pressed = false; };
    input.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(); } };
    next.onclick = () => {
      if (state.value === null || next.disabled) return;
      next.disabled = true;
      done({question_id:step.id, question_position:step.question_position, actor:item.actor, victim:item.victim,
        framing:item.context, prompt:item.prompt, anchors:item.anchors, raw:state.value,
        score:step.id==='factual'?100-state.value:state.value, replay_count:state.replays});
    };
    heading.focus({preventScroll:true});
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) page.animate([{opacity:.5},{opacity:1}],{duration:200});
    return memory;
  }
  return {study,version,init,arrange,reviewer,own,open};
})();
