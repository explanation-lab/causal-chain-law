// Adapted from the lab's Cornell adult consent and cookie-task demographic form.
const AdultForms = (() => {
  const consent = `
    <div class="consent-copy">
    <h1>Consent form</h1>
    <p>We invite adults age 18 or older to take part in a study of human judgment. You will watch six short, fictional stories in which a child gets hurt. After each story, you will choose what happens to the children’s turns on a playground slide and answer three questions about the story. There are no right or wrong answers. At the end, you may give feedback and answer demographic questions.</p>
    <p>Your recruitment invitation gives the payment details for taking part. You may stop at any time by closing this page. Withdrawal or refusal to participate will not result in any penalty.</p>
    <p>We anticipate no greater risks than those of everyday internet use. You may see mild fictional injuries. You may not benefit directly, but the research may help us understand human judgment.</p>
    <p>We do not ask for your name or email address. We use Prolific participant and session IDs to link your submission to your study visit. Your answers are temporarily stored in this browser tab and submitted to the research team when you finish. Please leave out identifying details when writing feedback. As with other electronic data, confidentiality cannot be guaranteed.</p>
    <p>For questions about the research, contact Shaun Nichols at Cornell University at <a href="mailto:sbn44@cornell.edu">sbn44@cornell.edu</a>. For questions about your rights as a research participant, contact Cornell’s Institutional Review Board for Human Participants at 607-255-5138. To report a concern anonymously, contact the <a href="https://hotline.cornell.edu/" rel="noopener" target="_blank">Cornell Ethics and Compliance Hotline</a> or call 1-866-293-3077.</p>
    <p>You do not waive any legal rights or release any agent from liability for negligence by consenting. By choosing “I agree,” you confirm that you are at least 18 and agree to participate.</p>
    </div>
    <div class="form-actions"><button type="button" data-decline>I decline</button><button type="submit">I agree</button></div>`;
  const states = 'Alabama|Alaska|Arizona|Arkansas|California|Colorado|Connecticut|Delaware|District of Columbia|Florida|Georgia|Hawaii|Idaho|Illinois|Indiana|Iowa|Kansas|Kentucky|Louisiana|Maine|Maryland|Massachusetts|Michigan|Minnesota|Mississippi|Missouri|Montana|Nebraska|Nevada|New Hampshire|New Jersey|New Mexico|New York|North Carolina|North Dakota|Ohio|Oklahoma|Oregon|Pennsylvania|Rhode Island|South Carolina|South Dakota|Tennessee|Texas|Utah|Vermont|Virginia|Washington|West Virginia|Wisconsin|Wyoming|Other|Prefer not to answer'.split('|');
  function choices(name, label, values, allowOther) {
    const options = [...values, ...(allowOther ? ['Other'] : []), 'Prefer not to answer'];
    const radios = options.map(v => '<label class="choice"><input type="radio" name="'+name+'" value="'+v+'">'+v+'</label>').join('');
    const other = allowOther ? '<label hidden class="self-description">Please specify (optional) <input type="text" name="'+name+'_other"></label>' : '';
    return '<fieldset><legend>'+label+'</legend>'+radios+other+'</fieldset>';
  }
  function demographics() {
    return '<h1>Demographic information</h1><p>You may leave any question blank.</p>'+
      '<label class="field-label">Age in years <input type="number" min="18" max="120" name="age"></label>'+
      choices('gender','Gender',['Female','Male','Non-binary'],true)+
      choices('race','Race',['White','Black/African American','American Indian/Alaska Native','Asian','Native Hawaiian/Pacific Islander','Multiracial/Mixed'],true)+
      choices('ethnicity','Ethnicity',['Hispanic','Non-Hispanic'],false)+
      '<label class="field-label">State of residence <select name="state"><option value="">Select a state</option>'+
      states.map(s=>'<option>'+s+'</option>').join('')+'</select></label><div class="form-actions"><button class="pill">Finish study</button></div>';
  }
  function open(display, id, draft, onEdit, finish) {
    display.innerHTML = '<section class="adult-form-page"><form class="adult-form"></form></section>';
    const form = display.querySelector('form');
    if (id === 'consent') {
      form.classList.add('consent-form');
      form.innerHTML = consent;
    }
    else if (id === 'feedback') form.innerHTML = '<h1>Feedback</h1><label for="feedback">Was anything confusing or hard to understand? Is there anything else you’d like us to know?</label><textarea id="feedback" name="feedback" rows="5" placeholder="Optional"></textarea><div class="form-actions"><button class="pill">Continue</button></div>';
    else form.innerHTML = demographics();
    for (const field of form.elements) {
      if (!field.name || draft[field.name] == null) continue;
      if (field.type === 'radio') field.checked = field.value === draft[field.name];
      else field.value = draft[field.name];
    }
    function read() {
      for (const label of form.querySelectorAll('.self-description')) {
        const selected = label.closest('fieldset').querySelector('input:checked')?.value;
        label.hidden = selected !== 'Other';
        label.querySelector('input').disabled = label.hidden;
      }
      return Object.fromEntries(new FormData(form));
    }
    read();
    form.oninput = form.onchange = () => onEdit(read());
    form.onsubmit = event => {
      event.preventDefault();
      if (id === 'consent') finish({consented:true, consent_version:'maplewood-adult-prolific-1'});
      else if (id === 'feedback') finish({feedback:form.elements.feedback.value.trim()});
      else {
        const data = read();
        finish({demographics:{age:data.age ? Number(data.age) : null, gender:data.gender||null, race:data.race||null, ethnicity:data.ethnicity||null, state:data.state||null,
          ...(data.gender==='Other'?{gender_other:data.gender_other||null}:{}), ...(data.race==='Other'?{race_other:data.race_other||null}:{})}});
      }
    };
    if (id === 'consent') form.querySelector('[data-decline]').onclick = () => {
      form.innerHTML = '<div class="consent-copy"><h1>Thank you</h1><p>You have declined to participate. You may close this page.</p></div>';
      form.onsubmit = e => e.preventDefault();
    };
    const heading = form.querySelector('h1'); heading.tabIndex = -1; heading.focus({preventScroll:true});
    return {stop(){}, suspend(){}};
  }
  return {open};
})();
