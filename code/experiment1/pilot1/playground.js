// The playground is the same photographed town set used by the visit films.
// The transparent Three.js layer puts the actual Blender rigs and the slide sign
// on its lawn. The photographed foreground is also playable without WebGL.
const Playground3D = (() => {
  const casts = new Map();
  const loads = new Map();
  const packages = new Map();
  let renderer, scene, camera, ground, sign, sun, deck;
  let current = null;

  function register(context, data) { packages.set(context, data); }

  function load(context) {
    if (!loads.has(context)) {
      const task = (async () => {
        if (!packages.has(context)) {
          await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.onload = resolve;
            script.onerror = reject;
            script.src = 'media/playground/' + context + '.js';
            document.head.append(script);
          });
        }
        const zipped = Uint8Array.from(atob(packages.get(context)), c => c.charCodeAt(0));
        const stream = new Blob([zipped]).stream().pipeThrough(new DecompressionStream('gzip'));
        const buffer = await new Response(stream).arrayBuffer();
        const model = await new SchoolGLTFLoader().parseAsync(buffer, '');
        const people = new Map();
        for (const actor of model.scene.children.slice()) {
          const name = actor.userData.name || actor.name;
          const joints = {};
          actor.traverse(o => {
            if (o.isMesh) {
              o.castShadow = o.receiveShadow = true;
              const m = o.material;
              m.roughness = /^(282B32|645043|FFF7E5)$/.test(m.name) ? .22 : .61;
              m.envMapIntensity = .75;
            }
            const label = o.userData.name || o.name;
            if (!o.isMesh && / (hip|knee|ankle|shoulder|elbow|torso|head)( |$)/.test(label)) {
              o.rotation.set(0, 0, 0);
              if (label.includes('elbow')) o.rotation.x = -.22;
              if (label.includes('shoulder')) o.rotation.z = label.endsWith('-1') ? -.075 : .075;
              joints[label.slice(name.length + 1)] = o;
            }
          });
          actor.position.set(0, 0, 0);
          actor.rotation.set(0, 0, 0);
          const bounds = new THREE.Box3().setFromObject(actor);
          const group = new THREE.Group();
          actor.position.y = -bounds.min.y;
          group.add(actor);
          group.scale.setScalar(1.73 / (bounds.max.y - bounds.min.y));
          people.set(name, { group, joints });
        }
        packages.delete(context);
        casts.set(context, people);
        return people;
      })();
      loads.set(context, task);
      task.catch(() => loads.delete(context));
    }
    return loads.get(context);
  }

  // One pictogram appears on the tickets, the empty-slide sign and its drop target.
  function slideIcon(ctx,x,y,size,color){
    ctx.save();ctx.translate(x,y);ctx.scale(size/48,size/48);
    ctx.strokeStyle=color;ctx.lineWidth=3.6;ctx.lineCap='round';ctx.lineJoin='round';
    ctx.beginPath();ctx.moveTo(6,38);ctx.lineTo(15,10);ctx.lineTo(24,10);
    ctx.bezierCurveTo(29,10,28,34,39,34);ctx.lineTo(43,34);ctx.stroke();
    ctx.beginPath();ctx.moveTo(25,15);ctx.bezierCurveTo(29,23,30,39,39,39);ctx.lineTo(43,39);
    ctx.moveTo(19,12);ctx.lineTo(11,38);ctx.moveTo(10,26);ctx.lineTo(14,26);
    ctx.moveTo(12,20);ctx.lineTo(16,20);ctx.stroke();ctx.restore();
  }
  function slideSign(){
    const T=THREE,group=new T.Group(),canvas=document.createElement('canvas');
    canvas.width=canvas.height=256;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#174654';ctx.beginPath();ctx.roundRect(4,4,248,248,48);ctx.fill();
    ctx.strokeStyle='#f8e4a4';ctx.lineWidth=10;ctx.stroke();
    slideIcon(ctx,16,11,222,'#ffe18a');
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
    const board=new T.Mesh(new T.BoxGeometry(.98,.87,.08),new T.MeshStandardMaterial({color:0x237477}));
    board.position.y=.52;group.add(board);
    const face=new T.Mesh(new T.PlaneGeometry(.96,.85),new T.MeshBasicMaterial({map,transparent:true}));
    face.position.set(0,.52,.045);group.add(face);
    for(const x of [-.31,.31]){
      const post=new T.Mesh(new T.BoxGeometry(.08,.24,.09),new T.MeshStandardMaterial({color:0xb7824e}));
      post.position.set(x,.12,0);group.add(post);
    }
    return group;
  }
  // One low slide deck holds both source children. Its width follows their
  // spacing when the viewport changes. The child and skip sign stay on the lawn.
  function slideDeck(){
    const T=THREE,group=new T.Group(),fixed=new T.Group(),middle=new T.Group(),left=new T.Group();
    const teal=0x078e97,honey=0xf4ae38,wood=0xc18e55;
    function timber(parent,x,y,z,w,h,d,color){
      const part=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.70}));
      part.position.set(x,y,z);part.castShadow=part.receiveShadow=true;parent.add(part);
    }
    timber(middle,0,.685,0,1,.11,1.12,wood);
    for(const z of [-.45,-.15,.15,.45])timber(middle,0,.738,z,1,.025,.27,0xedc88f);
    timber(middle,0,1.22,-.51,1,.055,.065,teal);
    for(const side of [left,fixed]){
      for(const z of [-.45,.45])timber(side,0,.34,z,.09,.68,.09,teal);
      timber(side,0,.96,-.5,.08,.52,.08,teal);
    }
    for(let j=0;j<3;j++)timber(left,-.21*(3-j),.08+.105*j,0,.24,.16+.21*j,.74,honey);
    const track=new T.CatmullRomCurve3([[0,.74,0],[.22,.73,0],[.48,.55,0],[.87,.18,0],[1.14,.11,0]].map(p=>new T.Vector3(...p)));
    const points=track.getPoints(18),verts=[],indices=[];
    for(const [i,p] of points.entries()){
      for(const dz of [-.32,.32])verts.push(p.x,p.y,p.z+dz);
      if(i){const n=i*2;indices.push(n-2,n-1,n,n,n-1,n+1);}
    }
    const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(indices);geo.computeVertexNormals();
    const chute=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x0fa7b5,side:T.DoubleSide}));fixed.add(chute);
    for(const dz of [-.32,.32]){
      const edge=new T.CatmullRomCurve3(points.map(p=>p.clone().add(new T.Vector3(0,.045,dz))));
      fixed.add(new T.Mesh(new T.TubeGeometry(edge,18,.037,7,false),new T.MeshStandardMaterial({color:0x9ed7d2})));
    }
    group.add(middle,left,fixed);
    return {group,track,fixed,place(a,b){const width=b.x-a.x+.78;group.position.set((a.x+b.x)/2,0,a.z);
      middle.scale.x=width;left.position.x=-width/2;fixed.position.x=width/2;}};
  }

  function init() {
    if (renderer) return;
    const T = THREE;
    renderer = new T.WebGLRenderer({alpha:true, antialias:true, preserveDrawingBuffer:true});
    renderer.setClearColor(0,0);
    renderer.outputColorSpace=T.SRGBColorSpace;
    renderer.shadowMap.enabled=true;
    renderer.shadowMap.type=T.PCFSoftShadowMap;
    renderer.domElement.className='world-live';
    renderer.domElement.setAttribute('aria-hidden','true');
    scene=new T.Scene();
    const sky=OrchardFinish.daylight(renderer,scene);
    scene.remove(sky);
    camera=new T.OrthographicCamera(-4,4,2,-2,.05,130);
    camera.position.set(0,5.5,15);
    camera.lookAt(0,1,0);
    scene.add(new T.HemisphereLight(0xedf7ff,0xa8aa79,.76));
    sun=new T.DirectionalLight(0xffedce,2.4);
    sun.position.set(-5.9,9.3,6.8);
    sun.castShadow=true;
    Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:.1,far:50});
    sun.shadow.mapSize.set(2048,2048);
    sun.shadow.normalBias=.014;
    sun.shadow.bias=-.00016;
    const rim=new T.DirectionalLight(0xb4deff,.9);
    rim.position.set(3,4,-4);
    ground=new T.Mesh(new T.PlaneGeometry(160,160), new T.ShadowMaterial({opacity:.20,depthWrite:false}));
    ground.rotation.x=-Math.PI/2;
    ground.receiveShadow=true;
    sign=slideSign();deck=slideDeck();
    scene.add(sun,sun.target,rim,ground,sign,deck.group);
  }

  function layout(width,height) {
    const ratio=width/height;
    if(ratio<.97)return {name:'portrait',height:7.8,feet:[[.375,.49],[.625,.49],[.39,.751],[.61,.751]]};
    return {name:ratio<1.55?'tablet':'wide',height:5.95,
      feet:[[.408,.503],[.592,.503],[.429,.785],[.571,.785]]};
  }

  function mount(host, context, cast, orders) {
    const slots=[...orders.donors,...orders.destinations];
    const variant=(slots[0]===cast[0]?'0':'1')+(slots[2]===cast[2]?'0':'1');
    let active=true, models=null, raf=0, last=0, lastSize='', layoutName='';
    let rideTime=null;
    const bg=host.querySelector('.world-photo');
    const fallback=host.querySelector('.world-plate');
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const plane = new THREE.Plane(new THREE.Vector3(0,1,0),0);
    const platformPlane=new THREE.Plane(new THREE.Vector3(0,1,0),-.75);
    function resize() {
      if (!active || !host.isConnected) return;
      const w=host.clientWidth,h=host.clientHeight;
      if (!w||!h) return;
      const arrangement=layout(w,h);
      layoutName=arrangement.name;
      const id=[w,h,!!models].join('/');
      if(lastSize===id)return;
      lastSize=id;
      if(bg.dataset.layout!==layoutName){
        bg.dataset.layout=layoutName;
        bg.src='media/playground/'+layoutName+'/lawn.jpg';
        fallback.src='media/playground/'+layoutName+'/'+context+'-'+variant+'.webp';
      }
      host.dataset.layout=layoutName;
      if(models){
        renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
        renderer.setSize(w,h,false);
        camera.left=-arrangement.height*w/h/2;camera.right=-camera.left;
        camera.top=arrangement.height/2;camera.bottom=-camera.top;
        camera.updateProjectionMatrix();camera.updateMatrixWorld();
      }
      const slope=15/Math.hypot(4.5,15);
      slots.forEach((name,i)=>{
        const [x,y]=arrangement.feet[i];
        const skipSlot=name==='unused';
        const displayHeight=(skipSlot?.82:1.77)*slope/arrangement.height;
        const button=host.querySelector('[data-person="'+name+'"]');
        if(button){
          button.style.left=(x*100)+'%';
          button.style.top=((y-displayHeight)*100)+'%';
          button.style.height=(displayHeight*100)+'%';
        }
        if(!models)return;
        const ray=new THREE.Raycaster();
        ray.setFromCamera({x:x*2-1,y:1-y*2},camera);
        const position=new THREE.Vector3();
        ray.ray.intersectPlane(i<2?platformPlane:plane,position);
        const object=skipSlot?sign:models.get(name).group;
        object.position.copy(position);
        object.rotation.y=skipSlot?-.03:(.5-x)*.34;
      });
      if(models){deck.place(models.get(slots[0]).group.position,models.get(slots[1]).group.position);renderer.render(scene,camera);}
    }
    function idle(time) {
      if(!active||!models)return;
      raf=requestAnimationFrame(idle);
      if(document.hidden || time-last<80)return;
      last=time;
      if(reduce.matches||rideTime!==null)return;
      const t=time/1000;
      cast.forEach((name,i)=>{
        const {joints}=models.get(name);
        joints.torso.rotation.z=.010*Math.sin(t*.88+i*2.17);
        joints.head.rotation.y=.043*Math.sin(t*.61+i*2.1);
        joints.head.rotation.x=.015*Math.cos(t*.76+i);
      });
      renderer.render(scene,camera);
    }
    function ride(t){
      if(!models)return null;
      rideTime=t;
      const {group,joints}=models.get('Jo');
      const lip=deck.fixed.getWorldPosition(new THREE.Vector3());
      const u=THREE.MathUtils.smoothstep(t,1.65,3.85);
      const sit=THREE.MathUtils.smoothstep(t,.75,1.55)*(1-THREE.MathUtils.smoothstep(t,3.65,4.45));
      const track=deck.track.getPointAt(u);
      group.position.set(lip.x+track.x,track.y-.39*sit,lip.z);
      group.rotation.y=1.12;
      for(const side of [-1,1]){
        joints['hip '+side].rotation.x=-1.16*sit;
        joints['knee '+side].rotation.x=.47*sit;
        joints['shoulder '+side].rotation.x=-.46*sit;
      }
      renderer.render(scene,camera);
      const p=group.position.clone();p.y+=1.78;p.project(camera);
      return {x:(1+p.x)/2,y:(1-p.y)/2};
    }
    function stop(){
      active=false;cancelAnimationFrame(raf);observer.disconnect();
      if(models){for(const {group} of models.values())scene.remove(group);}
      if(current===api)current=null;
    }
    const api={stop,ride,resize,get layout(){return layoutName;},get variant(){return variant;},
      snapshot(){if(!models)throw Error('Live playground is not ready');renderer.render(scene,camera);return renderer.domElement.toDataURL('image/webp',.94);}};
    if(current)current.stop();
    current=api;
    const observer=new ResizeObserver(resize);observer.observe(host);resize();
    (async()=>{
      try{
        if(!window.WebGLRenderingContext || !window.DecompressionStream)return;
        init();
        const people=await load(context);
        if(!active)return;
        models=people;
        for(const {group} of people.values()) scene.add(group);
        host.prepend(renderer.domElement);
        resize();
        host.dataset.live='true';raf=requestAnimationFrame(idle);
      }catch(err){if(active)console.info('Using the photographed playground.',err.message);}
    })();
    return api;
  }

  return {mount,register,slideIcon,get current(){return current;}};
})();
