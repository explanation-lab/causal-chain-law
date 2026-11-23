/* Each square is a turn on the playground. Only a confirmed choice becomes a response. */
const RecessSquare=(()=>{
  const initial=4;
  const names={unused:'Unused turns'};
  function bar(name,count){
    const label=name==='unused'?names.unused:name;
    return `<div class="bar" role="img" aria-label="${label}, ${count} turns">${'<i></i>'.repeat(count)}${count===0?'<span class="empty">Empty</span>':''}</div>`;
  }
  function face(name){
    return name==='unused'?'<span class="tray-icon" aria-hidden="true"></span>':`<img class="face" src="media/${name.toLowerCase()}.jpg" alt="">`;
  }
  function card(name,count){
    return `<div class="bank">${face(name)}<div><strong>${names[name]||name}</strong>${bar(name,count)}</div></div>`;
  }
  function intro(panel,next,order,victim){
    panel.innerHTML=`<section class="square-panel"><h1>Each block is a turn to play. More blocks mean more recess.</h1><div class="banks">${[...order,victim].map(n=>card(n,initial)).join('')}</div><div class="actions"><button class="pill next">Make a choice</button></div></section>`;
    panel.querySelector('button').onclick=next;
  }
  function choice(panel,orders,cast,finish,saved,onEdit){
    const [builder,trigger,victim]=cast;
    const started=performance.now();
    let donor=saved?.donor||null, moves=[...(saved?.moves||[])], phase=saved?.phase||'source';
    const events=[...(saved?.events||[])];
    function counts(){
      const result={[builder]:initial,[trigger]:initial,[victim]:initial,unused:0};
      for(const target of moves){result[donor]--;result[target]++;}
      return result;
    }
    function change(action,target){
      events.push({action,target,ms_since_entry:Math.round(performance.now()-started)});
      onEdit({donor,moves:[...moves],phase,events:[...events]});
      draw();
    }
    function draw(){
      const totals=counts(),donors=orders.donors,destinations=orders.destinations;
      let prompt,content,buttons;
      if(phase==='source'){
        prompt='Who, if anyone, should give up recess?';
        content='<div class="options">'+donors.map(n=>`<button class="option" data-source="${n}">${card(n,initial)}</button>`).join('')+'</div>';
        buttons='<button class="pill" data-none>Leave everyone’s recess as it is</button>';
      }else if(phase==='move'){
        prompt='Where should '+donor+'’s turns go?';
        content=`<div class="from-bank">${card(donor,totals[donor])}</div><div class="options">${destinations.map(dest=>`<button class="option" data-to="${dest}" ${totals[donor]===0?'disabled':''}>${card(dest,totals[dest])}<span class="option-text">${dest===victim?'Give a turn to '+victim:'Set a turn aside for no one'}</span></button>`).join('')}</div><p class="instruction">Each tap moves one block. You can leave some turns with ${donor}.</p>`;
        buttons='<button class="pill quiet" data-back>Choose again</button><button class="pill quiet" data-undo '+(!moves.length?'disabled':'')+'>Undo</button><button class="pill" data-check '+(!moves.length?'disabled':'')+'>Done</button>';
      }else{
        prompt='Is this how you want the recess bars to look?';
        content='<div class="banks confirm">'+[...donors,victim,'unused'].map(n=>card(n,totals[n])).join('')+'</div>';
        buttons='<button class="pill quiet" data-revise>Change my choice</button><button class="pill" data-finish>Finish choice</button>';
      }
      panel.innerHTML=`<section class="square-panel" data-choice-phase="${phase}"><h1 tabindex="-1">${prompt}</h1>${content}<div class="actions">${buttons}</div><span class="sr" role="status"></span></section>`;
      const el=s=>panel.querySelector(s);
      panel.querySelectorAll('[data-source]').forEach(b=>b.onclick=()=>{donor=b.dataset.source;moves=[];phase='move';change('select_source',donor);});
      panel.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>{
        if(moves.length>=initial)return;
        const dest=b.dataset.to;moves.push(dest);change('move',dest);
        const nextButton=el('[data-to="'+dest+'"]');
        if(!nextButton.disabled)nextButton.focus({preventScroll:true});else el('[data-check]').focus({preventScroll:true});
        el('[role=status]').textContent=donor+' has '+counts()[donor]+' turns left.';
      });
      if(el('[data-none]'))el('[data-none]').onclick=()=>{donor=null;moves=[];phase='confirm';change('keep_all',null);};
      if(el('[data-back]'))el('[data-back]').onclick=()=>{donor=null;moves=[];phase='source';change('choose_again',null);};
      if(el('[data-undo]'))el('[data-undo]').onclick=()=>{const last=moves.pop();change('undo',last);};
      if(el('[data-check]'))el('[data-check]').onclick=()=>{phase='confirm';change('review',null);};
      if(el('[data-revise]'))el('[data-revise]').onclick=()=>{phase=donor?'move':'source';change('revise',null);};
      if(el('[data-finish]'))el('[data-finish]').onclick=e=>{
        e.currentTarget.disabled=true;
        finish({donor:donor||'neither',source_role:donor===builder?'hazard_creator':donor===trigger?'triggering_actor':'neither',victim,initial:{[builder]:initial,[trigger]:initial,[victim]:initial,unused:0},
          final:totals,turns_removed:moves.length,turns_to_victim:totals[victim]-initial,turns_unused:totals.unused,
          transfers:[...moves],edits:events,donor_order:donors,destination_order:destinations});
      };
    }
    draw();
  }
  return {intro,choice};
})();
