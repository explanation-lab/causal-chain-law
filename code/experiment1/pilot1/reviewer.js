// Research-only navigation. Every entry uses the participant renderer, including
// chapter jumps into the same continuous film.
const MapleReview=(()=>{
  const {contexts,conditions,itinerary}=OrchardStory;
  const ids=Object.keys(contexts);
  const moments={
    wagon:[
      ['release','Leo leaves the wagon',4.05],['risk','Wagon starts to creep',4.52],
      ['approach','Maya walks toward the wagon',8.9],
      ['contact',['Book and wagon contact','Toe catches the rock','Maya pushes the wagon'],[15.10,15.05,14.7]],
      ['roll','Wagon rolls downhill',16.03],['impact','Wagon hits Sam',17.92]
    ],
    blocks:[
      ['build','Nora places the top block',1.3],['risk','Tower wobbles',2.88],
      ['approach','Eli approaches',4.45],
      ['contact',['Bag catches the tower','Thunder startles Eli','Eli pushes the blocks'],[9.05,8.5,8.83]],
      ['outcome','Blocks hit June',10.35]
    ],
    shelf:[
      ['place','Ravi places the box',1.1],['risk','Box overhangs the shelf',2.6],
      ['approach','Tess and Ben approach',4.68],
      ['contact',['Tess’s bag brushes the shelf','Tess trips','Tess pushes the shelf'],[8.14,8.60,8.61]],
      ['outcome','Box falls onto Ben',10.22]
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
    if(at>0||paused)params.set('at',String(Math.round(at*100)/100));
    if(paused)params.set('paused','1');
    if(location.protocol==='file:')url.hash=params.toString();else url.search=params.toString();
    if(url.href!==location.href)history[method](null,'',url);
  }
  function entries(condition){
    const list=[];
    const steps=itinerary(ids.map(context=>({context,condition})));
    for(const step of steps){
      const area=step.context||(step.id==='end'?'end':'start');
      const labels={town:'Welcome to Maplewood',travel:'Journey to the location',story:'Watch the full story',return:'Return to the town-square slide',
        ride:'Watch Jo use a ticket', 'give-demo':'Watch Kit give a ticket','give-try':'Practice giving','skip-demo':'Watch Jo skip a turn','skip-try':'Practice skipping','keep-try':'Practice leaving all tickets',explore:'Explore the town',bars:'Introduce the slide tickets',decision:'Decide about slide tickets',recall:'Describe the event',end:'Thank you'};
      const meet=step.id.startsWith('meet-');
      const group=meet?'Meet the children':step.id==='story'?'Story':(['return','bars','decision','recall'].includes(step.id)?'Recess Square':'Visit');
      list.push({area,step,key:step.id,label:meet?'Say hi to '+contexts[step.context].cast.find(n=>step.id==='meet-'+n.toLowerCase()):labels[step.id],group,at:0});
      if(step.id==='story')for(const [key,label,at] of moments[area]){
        const version=conditions.indexOf(condition);
        list.push({area,step,key:'story.'+key,label:Array.isArray(label)?label[version]:label,
          group:'Story moments',at:Array.isArray(at)?at[version]:at});
      }
    }
    return list;
  }
  function open({show,getTransport,enterFullScreen}){
    const $=id=>document.getElementById(id),panel=$('review-panel'),tools=$('review-tools'),toggle=$('show-review');
    const venue=$('venue'),version=$('condition'),screen=$('step'),video=$('film');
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
      list=entries(condition);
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
    version.onchange=()=>{const old=list[current];condition=version.value;list=entries(condition);
      go(list.findIndex(e=>e.area===old.area&&e.key===old.key),'pushState');};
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
    panel.hidden=false;controls(true);fromURL();
    return ()=>go(0,'pushState');
  }
  return {open};
})();
