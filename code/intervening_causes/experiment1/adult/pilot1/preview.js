(() => {
  'use strict';

  const questions = {
    factual: {
      context: 'Imagine Leo had made sure the wagon couldn’t roll.',
      prompt: 'Would Sam still have hurt his knee in this scene?',
      anchors: ['Definitely\nwould not have', 'Definitely\nwould have']
    },
    scope: {
      context: 'Think back to when Leo left the wagon at the top of the hill.',
      prompt: 'Was the way Sam actually got hurt one of the dangers of leaving the wagon there?',
      anchors: ['Definitely\nno', 'Definitely\nyes']
    },
    responsibility: {
      prompt: 'Given everything that happened, how reasonable is it to hold Leo responsible for Sam’s injury because he left the wagon there?',
      anchors: ['Not at all\nreasonable', 'Completely\nreasonable']
    }
  };
  const ids = Object.keys(questions);
  const root = document.querySelector('#study');
  const review = new URL(location.href).searchParams.get('review') === '1';
  const storageKey = 'maplewood-ic1-adult-pilot1-orchard-preview-v1';
  const cast = OrchardStory.contexts.wagon.cast;
  function shuffled(values) {
    const result = [...values];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function fresh(condition = 'careless') {
    return {
      context: 'wagon', condition, order: shuffled(ids), donors: shuffled(cast.slice(0, 2)),
      stage: 'playground', index: 0, slideDraft: null, slideResponse: null, answers: {}, draft: null
    };
  }
  function restore() {
    if (!review) {
      try {
        const saved = JSON.parse(sessionStorage.getItem(storageKey));
        if (saved && saved.order.length === 3 && ids.every(id => saved.order.includes(id))) return saved;
      } catch { /* Local file access may disable tab storage. */ }
    }
    return fresh();
  }
  let run = restore();
  let session = null;
  function save() {
    if (!review) {
      try { sessionStorage.setItem(storageKey, JSON.stringify(run)); } catch { /* Remain usable in memory. */ }
    }
  }
  function teardown() {
    session?.stop();
    session = null;
  }
  function step() {
    return {id: 'decision', context: run.context, condition: run.condition, position: 1};
  }
  function render() {
    teardown();
    root.replaceChildren();
    if (run.stage === 'playground') playground();
    else if (run.stage === 'questions') question();
    else ending();
    syncReviewer();
  }
  function playground() {
    const yard = document.createElement('section');
    root.append(yard);
    session = RecessSquare.open(yard, step(), {donors: run.donors}, cast, result => {
      run.slideResponse = result;
      run.slideDraft = null;
      run.stage = 'questions';
      save();
      teardown();
      yard.inert = true;
      question();
      syncReviewer();
      const page = root.querySelector('.question-page');
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        page.animate([{opacity: 0}, {opacity: 1}], {duration: 240}).finished.then(() => yard.remove());
      } else yard.remove();
    }, run.slideDraft, draft => {
      run.slideDraft = draft;
      save();
    });
  }
  function question() {
    const id = run.order[run.index], item = questions[id];
    root.append(document.querySelector('#question-template').content.cloneNode(true));
    const page = root.querySelector('.question-page');
    const input = page.querySelector('#rating'), next = page.querySelector('.advance');
    const context = page.querySelector('.context'), heading = page.querySelector('h1');
    context.textContent = item.context || '';
    heading.textContent = item.prompt;
    page.querySelectorAll('#anchors span').forEach((label, i) => { label.textContent = item.anchors[i]; });
    const draft = run.draft || {value: null, replays: 0};
    run.draft = draft;
    const host = page.querySelector('.recall');
    const memory = PlaygroundMemory.mount(host, step(), () => { draft.replays++; save(); }, () => {});
    // All three framings show the same aftermath pose as the playground reminder.
    const still = memory.picture.querySelector('img');
    const picture = document.createElement('picture');
    const prefix = '../adult/pilot1/reminders/' + run.condition + '-';
    for (const [media, layout] of [['(orientation: portrait)', 'portrait'], ['(min-aspect-ratio: 19/10)', 'panorama']]) {
      const source = document.createElement('source');
      source.media = media;
      source.srcset = prefix + layout + '.jpg';
      picture.append(source);
    }
    still.src = prefix + 'wide.jpg';
    picture.append(still);
    memory.picture.append(picture);
    memory.picture.hidden = false;
    memory.sign.className = 'pill replay-story';
    memory.sign.hidden = false;
    memory.sign.setAttribute('aria-label', 'Replay the Orchard Hill story');
    memory.sign.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 10a8.5 8.5 0 1 1 1 7M3.5 4v6h6"/></svg>Replay story';
    const back = host.querySelector('dialog button');
    back.textContent = 'Back to the question';
    back.setAttribute('aria-label', back.textContent);
    host.querySelector('video').addEventListener('error', () => {
      queueMicrotask(() => { back.textContent = 'Replay unavailable · Back to the question'; });
    });
    session = {stop: () => memory.stop(), suspend: paused => memory.suspend(paused)};
    function displayValue() {
      const answered = draft.value !== null;
      input.classList.toggle('answered', answered);
      input.setAttribute('aria-valuetext', answered ? draft.value + ' out of 100' : 'No response selected');
      next.disabled = !answered;
    }
    if (draft.value !== null) input.value = draft.value;
    displayValue();
    function choose() {
      draft.value = input.valueAsNumber;
      displayValue();
      save();
    }
    input.addEventListener('input', choose);
    // A tap on the exact initial midpoint produces no native change event.
    let pressed = false;
    input.onpointerdown = event => { pressed = event.isPrimary && event.button === 0; };
    input.onpointerup = event => { if (pressed && event.isPrimary) choose(); pressed = false; };
    input.onpointercancel = () => { pressed = false; };
    input.onkeydown = event => {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        choose();
      }
    };
    next.onclick = () => {
      if (draft.value === null || next.disabled) return;
      next.disabled = true;
      run.answers[id] = {
        position: run.index + 1, raw: draft.value, score: id === 'factual' ? 100 - draft.value : draft.value,
        replay_count: draft.replays
      };
      run.draft = null;
      if (++run.index === run.order.length) run.stage = 'end';
      save();
      render();
    };
    // Announce the whole question, including the safe alternative in the factual item.
    if (item.context) heading.setAttribute('aria-describedby', context.id);
    heading.focus({preventScroll: true});
  }
  function ending() {
    root.innerHTML = '<section class="preview-end"><div><h1 tabindex="-1">Preview complete</h1><button class="pill restart" type="button">Try the sequence again</button></div></section>';
    root.querySelector('h1').focus();
    root.querySelector('button').onclick = () => { run = fresh(run.condition); save(); render(); };
  }

  const toggle = document.querySelector('#review-toggle'), space = document.querySelector('#review-space');
  const panel = document.querySelector('#review-panel'), condition = document.querySelector('#condition');
  const screen = document.querySelector('#screen-select');
  function syncReviewer() {
    if (!review) return;
    condition.value = run.condition;
    screen.value = run.stage === 'questions' ? run.order[run.index] : 'playground';
  }
  if (review) {
    toggle.hidden = true;
    panel.hidden = false;
    const controls = document.querySelector('#review-tools'), collapse = document.querySelector('#hide-tools');
    collapse.onclick = () => {
      controls.hidden = !controls.hidden;
      collapse.textContent = controls.hidden ? 'Show controls' : 'Hide controls';
      collapse.setAttribute('aria-expanded', String(!controls.hidden));
    };
    document.querySelector('#jump').onclick = () => {
      const target = screen.value;
      run = fresh(condition.value);
      if (target !== 'playground') {
        run.stage = 'questions';
        run.index = run.order.indexOf(target);
      }
      render();
      if (!controls.hidden) collapse.click();
    };
  } else {
    toggle.onclick = () => {
      const opening = space.hidden;
      root.inert = opening;
      session?.suspend(opening);
      toggle.textContent = opening ? 'Hide reviewer' : 'Show reviewer';
      toggle.setAttribute('aria-expanded', String(opening));
      space.hidden = !opening;
      if (opening) {
        const frame = document.createElement('iframe');
        const url = new URL(location.href); url.searchParams.set('review', '1');
        frame.src = url.href;
        frame.title = 'Orchard Hill reviewer';
        space.replaceChildren(frame);
      } else {
        space.replaceChildren();
        toggle.focus();
      }
    };
  }
  save();
  render();
})();
