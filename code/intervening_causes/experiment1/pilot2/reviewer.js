// Research-only navigation. Every entry uses the participant renderer, including
// chapter jumps into the same continuous film.
const MapleReview=(()=>{
  const {contexts,conditions,itinerary,visit,filmTime}=OrchardStory;
  const ids=Object.keys(contexts);
  // Chapter anchors are rig poses. Use the same condition-specific clock
  // as the films and captions when opening the chapter or saving a link.
  const moments={
    picnic:[['place','Ava lowers the basket onto the wood',3.47],['risk','Basket overhangs the bare table',8.2],['read','Zoe reads beside the table',10.2],
      ['approach',['Finn watches the kite','Leaves blow into Finn’s face','Finn plants his feet'],16.07],
      ['contact',['Finn bumps the table in stride','Finn falls against the table','Finn pushes the table'],17.56],
      ['jolt','Table jolts',17.76],['tip','Basket tips over the end',18.53],['outcome','Basket bumps Zoe’s knee',19.49]],
    puddle:[['grip','Bottle rests on Omar’s open palm',.46],['release','Bottle slips off his fingertips',1.15],['place','Bottle falls from his hand',1.38],['clear','Bottle rolls to the wall',3.73],['risk','Omar leaves the wet floor',8.4],['approach',['Ivy runs out','Door swings back and bumps Ivy','Ivy spots the puddle'],[14.26,16.41,14.26]],['stumble',[null,'Ivy puts her foot down to catch herself',null],16.66],['contact',['Ivy runs through the puddle','Her leading foot slips on the wet floor','Ivy slides on purpose'],[17.1,16.88,17.1]],['outcome','Ivy bumps Max',[19.15,17.44,19.15]]],
    steps:[['place','Lina sets the ball down',3.6],['risk','Ball at the edge of the top step',8.2],['bee',[null,'Bee circles Theo inside the shed',null],12.58],['approach',['Theo watches the pinwheel','Theo runs out through the doorway','Theo lines up his foot'],[15.98,16.33,15.98]],['contact','Theo’s foot touches the ball',17.9],['roll','Ball bounces down the steps',18.9],['outcome','Ball hits Milo’s leg',19.92]],
    wagon:[
      ['release','Leo releases the handle',4.1],['risk','The wagon creeps',4.52],['approach',['Maya looks at her phone','Dog starts chasing Maya','Maya approaches'],11],
      ['trip',[null,'Maya runs from the dog',null],15.25],
      ['contact',['Maya bumps the wagon','Maya bumps the wagon in stride','Maya pushes the wagon on purpose.'],[15.76,15.79,15.62]],
      ['roll','Wagon rolls downhill',16.20],['impact','Wagon reaches Sam',18.12]
    ],
    blocks:[
      ['build','Nora grips the green block',.74],['lift','Block clears the supply table',1.36],['place','Block rests on the tower',2.76],['release','Nora withdraws her hand',3.03],['risk','Tower wobbles',3.32],['approach',['Eli plays on his iPad','Eli approaches','Eli approaches'],6.1],
      ['storm',[null,'Lightning flashes outside the window',null],7.38],['startle',[null,'Thunder startles Eli and he jumps',null],9.07],
      ['contact',['Eli’s hip bumps the table','Eli lands against the table','Eli pushes the table'],9.47],
      ['jolt','Table moves under the tower',9.62],['fall','Blocks separate',10.17],['outcome','Green block bumps June’s shoulder',10.64],['after','June touches her shoulder',11.49]
    ],
    shelf:[
      ['lift','Ravi lifts the box clear',1.21],['across','Box crosses above the shelf end',1.75],['place','Box settles onto the top',2.64],['risk','Ravi withdraws his hands',3.09],['approach','Ben reads on the floor',4.75],
      ['book',['Tess walks by reading',null,null],8.10],['trip',[null,'The cart bumps Tess',null],8.91],
      ['contact',['Tess’s shoulder bumps the shelf','Tess falls against the shelf','Tess pushes the shelf on purpose.'],[9.24,9.42,9.40]],
      ['rock','Shelf rocks',[9.32,9.51,9.51]],['tip','Orange box tips',[9.80,9.70,9.70]],['outcome','Box bumps Ben on the head',10.58],['notice','Tess stops and looks toward Ben',11.37]
    ]
  };
  function state(){
    const fragment=new URLSearchParams(location.hash.slice(1));
    return location.protocol==='file:'&&fragment.get('review')==='1'?fragment:new URLSearchParams(location.search);
  }
  function saveLink(item,condition,context,method,at=0,paused=false){
    const url=new URL(location.href),params=new URLSearchParams();
    params.set('review','1');params.set('context',item.step.context||context);
    params.set('condition',condition);params.set('step',item.key);
    const mode=document.getElementById('return-visit').value;if(mode!=='order')params.set('return',mode);
    if(at>0||paused)params.set('at',String(Math.round(at*100)/100));
    if(paused)params.set('paused','1');
    if(location.protocol==='file:')url.hash=params.toString();else url.search=params.toString();
    if(url.href!==location.href)history[method](null,'',url);
  }
  function entries(condition,mode){
    const list=[];
    const steps=itinerary([]),end=steps.pop();
    ids.forEach((id,i)=>steps.push(...visit(id,condition,mode==='order'?i+1:Number(mode))));steps.push(end);
    for(const step of steps){
      const area=step.context||(step.id==='end'?'end':'start');
      const labels={...Object.fromEntries(Object.entries(RecessSquare.lessons).map(([id,lines])=>[id,lines[0]===RecessSquare.resetLine?lines[1]:lines[0]])),town:'Welcome to Maplewood',travel:'Journey to the location',story:'Watch the full story',return:'Return to the town-square slide',
        explore:'Explore the town',bars:'First visit · picture, replay and slide choices',decision:'Choose what happens on the slides',end:'Thank you'};
      const meet=step.id.startsWith('meet-');
      const group=meet?'Meet the children':step.id==='story'?'Story':(['return','bars','decision'].includes(step.id)?'Recess Square':'Visit');
      list.push({area,step,key:step.id,label:meet?'Say hi to '+contexts[step.context].cast.find(n=>step.id==='meet-'+n.toLowerCase()):labels[step.id],group,at:0});
      if(step.id==='story')for(const [key,label,at] of moments[area]){
        const version=conditions.indexOf(condition),title=Array.isArray(label)?label[version]:label;
        if(title)list.push({area,step,key:'story.'+key,label:title,group:'Story moments',
          at:filmTime(area,condition,Array.isArray(at)?at[version]:at)});
      }
    }
    return list;
  }
  function open({show,getTransport,enterFullScreen,extendEntries=items=>items}){
    const $=id=>document.getElementById(id),panel=$('review-panel'),tools=$('review-tools'),toggle=$('show-review');
    const venue=$('venue'),version=$('condition'),returnVisit=$('return-visit'),screen=$('step'),video=$('film');
    const position=$('review-time'),play=$('review-play'),clock=$('review-clock');
    let condition='careless',context='wagon',list=[],current=0,revision=0;
    const clockTime=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
    function clockUpdate(){
      const ready=getTransport()?.ready&&Number.isFinite(video.duration);
      play.disabled=position.disabled=!ready;
      if(!ready){clock.textContent='0:00';position.value=0;return;}
      position.max=video.duration;position.value=video.currentTime;
      clock.textContent=clockTime(video.currentTime)+' / '+clockTime(video.duration);
      play.textContent=video.paused||video.ended?'Play':'Pause';
    }
    function go(index,historyMethod,at=null,paused=false){
      if(index<0||index>=list.length)return;
      current=index;const item=list[index],ticket=++revision;
      $('return-setting').hidden=!item.step.context;
      context=item.step.context||context;venue.value=item.area;version.value=condition;
      screen.replaceChildren();const groups=new Map();
      for(const entry of list.filter(e=>e.area===item.area)){
        if(!groups.has(entry.group)){
          const group=document.createElement('optgroup');group.label=entry.group;groups.set(entry.group,group);screen.append(group);
        }
        groups.get(entry.group).append(new Option(entry.label,entry.key));
      }
      screen.value=item.key;$('previous').disabled=index===0;$('forward').disabled=index===list.length-1;
      $('review-playback').hidden=!item.step.movie;
      const start=at??item.at;
      if(historyMethod)saveLink(item,condition,context,historyMethod,at??0,paused);
      show({...item.step,reviewAt:start,reviewPaused:paused},()=>{
        if(ticket!==revision)return;
        // The button on the film always returns to the square, even if it was
        // opened at a reviewer chapter. Only the panel steps between chapters.
        const next=list.findIndex((e,i)=>i>index&&e.step.key!==item.step.key);
        if(next>=0)go(next,'pushState');
      });
      clockUpdate();
    }
    function fromURL(){
      const p=state();
      condition=conditions.includes(p.get('condition'))?p.get('condition'):conditions[0];
      context=ids.includes(p.get('context'))?p.get('context'):ids[0];
      returnVisit.value=['1','2'].includes(p.get('return'))?p.get('return'):'order';
      list=extendEntries(entries(condition,returnVisit.value));
      let key=p.get('step')||(p.has('context')?'meet-'+contexts[context].cast[0].toLowerCase():'town');
      if(key==='leave'&&context==='wagon')key='story.release';
      if(contexts[context].beats.some(b=>b.id===key))key=list.some(e=>e.area===context&&e.key==='story.'+key)?'story.'+key:'story';
      const index=list.findIndex(e=>e.key===key&&(e.area===context||e.area==='start'||e.area==='end'));
      const value=p.has('at')?Number(p.get('at')):null;
      go(Math.max(0,index),'replaceState',Number.isFinite(value)?Math.max(0,value):null,p.get('paused')==='1');
    }
    function controls(visible){
      tools.hidden=!visible;toggle.setAttribute('aria-expanded',String(visible));toggle.textContent=visible?'Hide controls':'Show controls';
    }
    venue.add(new Option('Start of visit','start'));
    for(const id of ids)venue.add(new Option(contexts[id].name,id));
    venue.add(new Option('End of visit','end'));
    for(const id of conditions)version.add(new Option(id[0].toUpperCase()+id.slice(1),id));
    venue.onchange=()=>{let i=list.findIndex(e=>e.area===venue.value&&e.key.startsWith('meet-'));
      if(i<0)i=list.findIndex(e=>e.area===venue.value);go(i,'pushState');};
    version.onchange=returnVisit.onchange=()=>{
      const old=list[current];condition=version.value;list=extendEntries(entries(condition,returnVisit.value));
      const match=list.findIndex(e=>e.area===old.area&&e.key===old.key);
      const fallback=old.key==='bars'?'decision':'story';
      go(match>=0?match:list.findIndex(e=>e.area===old.area&&e.key===fallback),'pushState');
    };
    screen.onchange=()=>go(list.findIndex(e=>e.area===venue.value&&e.key===screen.value),'pushState');
    $('previous').onclick=()=>go(current-1,'pushState');$('forward').onclick=()=>go(current+1,'pushState');
    $('replay').onclick=()=>go(current,'replaceState');
    play.onclick=()=>{
      getTransport()?.toggle();clockUpdate();
      saveLink(list[current],condition,context,'replaceState',video.currentTime,video.paused);
    };
    position.oninput=()=>{getTransport()?.seek(Number(position.value),true);};
    position.onchange=()=>saveLink(list[current],condition,context,'replaceState',Number(position.value),true);
    for(const event of ['loadeddata','timeupdate','seeked','pause','play','ended','canplay'])video.addEventListener(event,clockUpdate);
    $('review-fs').onclick=enterFullScreen;toggle.onclick=()=>controls(tools.hidden);
    for(const event of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(event,()=>{
      if(document.fullscreenElement||document.webkitFullscreenElement)controls(false);
    });
    addEventListener('popstate',fromURL);
    panel.hidden=false;controls(state().get('controls')!=='hide');fromURL();
    return ()=>go(0,'pushState');
  }
  return {open};
})();
