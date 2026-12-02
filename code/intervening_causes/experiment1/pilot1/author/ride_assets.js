/* Photograph the actual Blender cast and playground equipment with the same orthographic camera. */
const Playground3D=(()=>{
  const loads = new Map();
  const packages = new Map();
  let renderer, scene, camera, sun;


  function register(context, data) { packages.set(context, data); }

  function load(context) {
    if (!loads.has(context)) {
      const task = (async () => {
        if (!packages.has(context)) {
          await new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.onload = resolve;
            script.onerror = reject;
            script.src = '../media/playground/' + context + '.js';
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
          people.set(name, { name, group, joints });
        }
        packages.delete(context);

        return people;
      })();
      loads.set(context, task);
      task.catch(() => loads.delete(context));
    }
    return loads.get(context);
  }

  const T=THREE,unit=152,pitch=.423,yaw=.202,vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  const projection=(x,y,z)=>[x*Math.cos(yaw)-z*Math.sin(yaw),
    -(y*Math.cos(pitch)-(x*Math.sin(yaw)+z*Math.cos(yaw))*Math.sin(pitch))];
  const stage={width:684,height:606,ox:369,oy:364};
  const tile={width:230,height:322,ox:115,oy:291,cols:8,rows:4};
  let set,body,mask,shadowTexture,feetShadows=[],ground;
  const mat=(color,roughness=.57)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide});
  function build(){
    const g=new T.Group(),green=mat(0x266b70,.42),wood=mat(0xdbab71,.77),sand=mat(0xf3d8a0,.73),coral=mat(0xda8d4d),aqua=mat(0x239eac,.35);
    function add(geo,m,p){const a=new T.Mesh(geo,m);a.position.copy(p);a.castShadow=a.receiveShadow=true;g.add(a);return a;}
    function beam(a,b,r,m){const v=b.clone().sub(a),o=add(new T.CylinderGeometry(r,r,v.length(),12),m,a.clone().lerp(b,.5));o.quaternion.setFromUnitVectors(vec(0,1,0),v.normalize());}
    function bar(points,r,m){
      const path=new T.CatmullRomCurve3(points.map(v=>vec(...v)),false,'centripetal');
      add(new T.TubeGeometry(path,Math.max(12,points.length*7),r,10,false),m,vec());
    }
    function box(x,y,z,w,h,d,m,bevel=.015){
      const face=new T.Shape();face.moveTo(-w/2,-h/2);face.lineTo(w/2,-h/2);face.lineTo(w/2,h/2);face.lineTo(-w/2,h/2);face.closePath();
      const geo=new T.ExtrudeGeometry(face,{depth:d,bevelEnabled:true,bevelSegments:3,bevelSize:bevel,bevelThickness:bevel,steps:1});
      geo.translate(0,0,-d/2);return add(geo,m,vec(x,y,z));
    }
    const H=SlideMotion.height;
    box(-.03,H-.15,-.50,.99,.16,1.015,green);box(.967,H-.15,-.27,.987,.16,1.50,green);
    for(let i=0;i<10;i++)box(-.429+i*.20,H-.031,i<5?-.50:-.27,.185,.045,i<5?1.012:1.48,i%3?sand:wood,.009);
    for(const x of [-.43,1.38])for(const z of [-.94,.39]){
      box(x,.62,z,.125,1.22,.125,green);box(x,.045,z,.19,.070,.19,mat(0x427976));
    }
    beam(vec(-.37,.19,-.94),vec(.69,1.11,-.94),.045,green);
    // Raised guards enclose the bay. The top of the stairs connects to the
    // deck on its open side, and the chute entrance stays open at the front.
    bar([[-.47,H,-.99],[-.47,H+.62,-.99],[-.42,H+.69,-.99],[1.33,H+.69,-.99],[1.42,H+.63,-.91],[1.42,H+.63,.28],[1.42,H+.55,.39],[1.42,H,.39]],.052,green);
    for(let x=-.31;x<1.4;x+=.23)beam(vec(x,H,-.99),vec(x,H+.64,-.99),.024,green);
    for(let z=-.77;z<.43;z+=.24)beam(vec(1.41,H,z),vec(1.41,H+.61,z),.021,green);
    for(const s of SlideMotion.steps){
      box(s.x,s.y-.040,s.z,.27,.065,.79,wood,.015);
      box(s.x-.105,s.y-.004,s.z,.041,.008,.78,coral,.004);
      for(const off of [-.023,.058])box(s.x+off,s.y-.0005,s.z,.010,.006,.65,sand,.002);
    }
    for(const z of [-.51,.18]){
      beam(vec(-2.14,.049,z),vec(-.49,H-.065,z),.073,green);
      const low=[-2.22,.85+.06*H/1.82,z],high=[-.48,.85+1.8*H/1.82,z];
      bar([[-2.22,.2,z],[-2.24,low[1]-.09,z],low,[-1.47,.85+.81*H/1.82,z],high,[-.39,high[1]+.02,z]],.038,green);
      for(const x of [-1.82,-1.21,-.61])beam(vec(x,(x+2.14)*.69,z),vec(x,.85+(x+2.28)*H/1.82,z),.026,green);
    }
    // A single molded shell has a broad concave bed, flared sidewalls, rolled
    // rims and an underside. Its terminal section flattens near the rubber pad.
    const profile=[[-.49,.17],[-.48,.206],[-.44,.21],[-.411,.193],[-.395,.14],[-.363,.073],[-.31,.027],[-.23,.008],[0,0],[.23,.008],[.31,.027],[.363,.073],[.395,.14],[.411,.193],[.44,.21],[.48,.206],[.49,.17],[.463,.098],[.414,.025],[.32,-.031],[.17,-.06],[-.17,-.06],[-.32,-.031],[-.414,.025],[-.463,.098]];
    const vs=[],indices=[],p=SlideMotion.path,n=profile.length,geo=new T.BufferGeometry();
    for(let i=0;i<=58;i++){
      const u=i/58,v=p.getPointAt(u),t=p.getTangentAt(u),side=vec(t.z,0,-t.x).normalize(),end=1-.51*T.MathUtils.smoothstep(u,.76,1);
      for(const [w,h] of profile){const q=v.clone().addScaledVector(side,w);vs.push(q.x,q.y+h*end,q.z);}
      if(i)for(let j=0;j<n;j++){
        const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n,c=a+n,d=b+n;
        geo.addGroup(indices.length,6,j<4||j>=12&&j<16?1:0);indices.push(a,c,b,b,c,d);
      }
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(vs,3));geo.setIndex(indices);geo.computeVertexNormals();
    // Batch the two material strips into two draw calls.
    const rows=[[],[]];for(const seg of geo.groups)rows[seg.materialIndex].push(...indices.slice(seg.start,seg.start+seg.count));
    geo.clearGroups();geo.setIndex(rows.flat());geo.addGroup(0,rows[0].length,0);geo.addGroup(rows[0].length,rows[1].length,1);
    add(geo,[aqua,mat(0x70cbd0,.38)],vec());
    for(const u of [.39,.76,.98]){const v=p.getPointAt(u);for(const s of [-1,1])beam(vec(v.x+s*.23,.01,v.z),vec(v.x+s*.23,v.y-.105,v.z),.045,green);}
    function shoePaint(color){
    const paint=document.createElement('canvas');paint.width=paint.height=300;const ink=paint.getContext('2d');
    for(const hand of [-1,1]){
      ink.save();ink.translate(150+hand*68,150);ink.rotate(hand*.13);ink.scale(hand,1);
      // The broad rounded toe, instep and separate heel read as a shoe sole
      // even when photographed at the shallow angle of the landing.
      ink.fillStyle=color;ink.strokeStyle='#fff';ink.lineWidth=12;ink.lineJoin='round';
      ink.beginPath();ink.moveTo(-25,34);ink.bezierCurveTo(-19,10,-47,-9,-47,-57);
      ink.bezierCurveTo(-49,-104,-30,-131,0,-131);ink.bezierCurveTo(40,-133,55,-95,51,-49);
      ink.bezierCurveTo(49,-13,26,13,28,38);ink.closePath();ink.stroke();ink.fill();
      ink.beginPath();ink.moveTo(-27,54);ink.quadraticCurveTo(2,64,30,56);
      ink.bezierCurveTo(45,101,24,127,0,128);ink.bezierCurveTo(-26,128,-39,105,-27,54);
      ink.closePath();ink.stroke();ink.fill();
      ink.restore();
    }
    const texture=new T.CanvasTexture(paint);texture.colorSpace=T.SRGBColorSpace;
    return texture;
    }
    const texture=shoePaint('#102d4a');
    const prints=add(new T.PlaneGeometry(.96,1.20),new T.MeshBasicMaterial({map:texture,transparent:true,depthWrite:false}),vec(SlideMotion.bay[0],H+.006,SlideMotion.bay[2]));
    prints.rotation.x=-Math.PI/2;prints.castShadow=false;prints.userData.paint=true;prints.userData.restPaint=texture;prints.userData.cuePaint=shoePaint('#7623d4');
    return g;
  }
  function init(){
    if(renderer)return;
    renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true});renderer.setClearColor(0,0);renderer.outputColorSpace=T.SRGBColorSpace;
    scene=new T.Scene();const sky=OrchardFinish.daylight(renderer,scene);scene.remove(sky);
    scene.add(new T.HemisphereLight(0xe2f3ff,0xb8a273,.83));
    sun=new T.DirectionalLight(0xffefd7,2.42);sun.position.set(-4.3,7.5,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
    Object.assign(sun.shadow.camera,{left:-4.2,right:4.2,top:4,bottom:-4,near:.1,far:22});sun.shadow.normalBias=.012;sun.shadow.bias=-.00015;
    const rim=new T.DirectionalLight(0xc7e9ff,.88);rim.position.set(3,4,-4);scene.add(sun,rim);
    camera=new T.OrthographicCamera();camera.position.set(20*Math.sin(yaw)*Math.cos(pitch),20*Math.sin(pitch),20*Math.cos(yaw)*Math.cos(pitch));camera.lookAt(0,0,0);
    set=build();scene.add(set);ground=new T.Mesh(new T.PlaneGeometry(24,24),new T.ShadowMaterial({opacity:.23}));ground.rotation.x=-Math.PI/2;ground.position.y=-.014;ground.receiveShadow=true;scene.add(ground);
    mask=new T.MeshBasicMaterial({colorWrite:false,depthWrite:true,side:T.DoubleSide});
    const soft=document.createElement('canvas');soft.width=soft.height=64;const c=soft.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'rgba(37,49,43,.49)');g.addColorStop(.4,'rgba(37,49,43,.29)');g.addColorStop(1,'rgba(37,49,43,0)');c.fillStyle=g;c.fillRect(0,0,64,64);
    shadowTexture=new T.CanvasTexture(soft);
    feetShadows=Array.from({length:2},()=>{const mesh=new T.Mesh(new T.PlaneGeometry(.28,.35),new T.MeshBasicMaterial({map:shadowTexture,transparent:true,depthWrite:false}));mesh.rotation.x=-Math.PI/2;scene.add(mesh);mesh.visible=false;return mesh;});
  }
  function frame(w,h,ox,oy,u=0,v=0){
    renderer.setSize(w,h,false);camera.left=u-ox/unit;camera.right=u+(w-ox)/unit;
    camera.top=-v+oy/unit;camera.bottom=-v-(h-oy)/unit;camera.near=.05;camera.far=100;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  }
  function gear(masked){
    set.traverse(o=>{if(!o.isMesh)return;o.userData.original||=o.material;o.material=masked?mask:o.userData.original;
      o.renderOrder=masked?-8:0;o.visible=!(masked&&o.userData.paint);});
    renderer.shadowMap.enabled=!masked;renderer.shadowMap.type=T.PCFSoftShadowMap;ground.visible=!masked;
  }
  function slide(silhouette=false,dimPrints=false,cuePrints=false){
    init();gear(false);if(body)body.group.visible=false;for(const s of feetShadows)s.visible=false;
    set.traverse(o=>{if(o.userData.paint){o.material.opacity=dimPrints?.18:1;o.material.map=cuePrints?o.userData.cuePaint:o.userData.restPaint;}});
    ground.visible=!silhouette;
    frame(stage.width,stage.height,stage.ox,stage.oy);renderer.render(scene,camera);return renderer.domElement.toDataURL('image/png');
  }
  // A carved village on a painted wooden wayfinding sign. The same picture
  // appears at the edge of the lawn and on the "Finish" confirmation.
  function townSign(){
    init();const town=new T.Scene(),post=new T.Group();town.add(post);
    const material=color=>new T.MeshStandardMaterial({color,roughness:.72});
    function solid(geo,color,x,y,z){
      const o=new T.Mesh(geo,material(color));o.position.set(x,y,z);post.add(o);return o;
    }
    const box=(x,y,z,w,h,d,color)=>solid(new T.BoxGeometry(w,h,d),color,x,y,z);
    function carved(points,color,depth,z){
      const shape=new T.Shape();points.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
      return solid(new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.026,bevelThickness:.025}),color,0,0,z);
    }
    for(const x of [-.68,.55])box(x,.50,-.06,.15,1,.17,0xa86d3b);
    const board=[[-1.03,.56],[.73,.56],[1.07,1.14],[.73,1.72],[-1.03,1.72]];
    carved(board,0x6c442d,.15,0);carved(board.map(([x,y])=>[x*.96,1.14+(y-1.14)*.90]),0x246561,.04,.16);
    for(const [x,w,h,wall,roof] of [[-.53,.38,.29,0xffdf95,0xa64031],[-.08,.37,.44,0xffedca,0x305e8b],[.35,.32,.25,0xf6b992,0xab4439]]){
      box(x,1.05+h/2,.22,w,h,.10,wall);
      carved([[x-w*.60,1.05+h],[x,1.22+h],[x+w*.60,1.05+h]],roof,.08,.22);
      box(x,1.13,.285,.075,.16,.025,0x235367);
    }
    const paint=document.createElement('canvas');paint.width=600;paint.height=118;
    const g=paint.getContext('2d');g.font='bold 96px system-ui';g.fillStyle='white';g.textAlign='center';g.textBaseline='middle';g.fillText('Maplewood',300,55);
    const tex=new T.CanvasTexture(paint);tex.colorSpace=T.SRGBColorSpace;
    const label=new T.Mesh(new T.PlaneGeometry(1.50,.30),new T.MeshBasicMaterial({map:tex,transparent:true}));label.position.set(-.10,.82,.23);post.add(label);
    town.add(new T.HemisphereLight(0xfff8e4,0xc2be9c,1.9));
    const light=new T.DirectionalLight(0xffefd5,2.35);light.position.set(-3,6,5);town.add(light);
    const cam=new T.OrthographicCamera(-1.25,1.25,1.01,-1.01,.1,30);
    cam.position.set(1.2,1.6,10);cam.lookAt(0,.89,0);renderer.setSize(400,324,false);renderer.render(town,cam);
    return renderer.domElement.toDataURL('image/png');
  }
  async function select(context,name){
    init();if(body)scene.remove(body.group);
    body=(await load(context)).get(name);scene.add(body.group);body.group.visible=true;gear(true);
  }
  function atlas(clip,part){
    const fps=24,D=SlideMotion.length[clip],total=Math.ceil(D*fps)+1,chunk=tile.cols*tile.rows;
    const count=Math.min(chunk,total-part*chunk);if(count<1)throw Error('No frames here');
    const sheet=document.createElement('canvas');sheet.width=tile.width*Math.min(tile.cols,count);sheet.height=tile.height*Math.ceil(count/tile.cols);
    const ctx=sheet.getContext('2d'),centers=[];
    for(let i=0;i<count;i++){
      const t=Math.min(D,(part*chunk+i)/fps),feet=SlideMotion.apply(body,clip,t),p=body.group.position,[u,v]=projection(p.x,p.y,p.z);
      frame(tile.width,tile.height,tile.ox,tile.oy,u,v);
      for(const [n,f] of feet.entries()){
        const shadow=feetShadows[n];shadow.visible=f.support!==false&&clip!=='ride'||clip==='ride'&&(t<.31||t>3.4);
        shadow.position.set(f.x,f.y+.009,f.z);shadow.rotation.set(-Math.PI/2,0,-f.yaw);
      }
      renderer.render(scene,camera);ctx.drawImage(renderer.domElement,(i%tile.cols)*tile.width,Math.floor(i/tile.cols)*tile.height);
      centers.push([Math.round(u*1000),Math.round(v*1000)]);
    }
    return {image:sheet.toDataURL('image/webp',.91),centers};
  }
  function info(){return {unit,stage,tile,fps:24,length:SlideMotion.length,home:projection(...SlideMotion.home),bay:projection(...SlideMotion.bay),entry:projection(...SlideMotion.entry),height:1.73*Math.cos(pitch)};}
  function contacts(){
    const series={};const measure=(kind,value)=>{const a=series[kind]||=[Infinity,-Infinity,0];a[0]=Math.min(a[0],value);a[1]=Math.max(a[1],value);a[2]++;};
    const sole=(joint)=>{let low=Infinity;const v=vec();
      joint.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)low=Math.min(low,v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).y);});return low;};
    for(const clip of ['back','climb','ride','return'])for(let t=0;t<=SlideMotion.length[clip];t+=1/48){
      const feet=SlideMotion.apply(body,clip,t);
      for(let i=0;i<feet.length;i++){
        const f=feet[i];if(f.support===false||clip==='ride'&&t<3.40)continue;
        measure(clip+' planted sole',sole(body.joints['ankle '+(i*2-1)])-f.y);
      }
      if(clip==='ride'&&t>1.12&&t<2.68){
        const u=THREE.MathUtils.smoothstep((t-1.04)/1.82,0,1),v=SlideMotion.path.getPointAt(u),tan=SlideMotion.path.getTangentAt(u);
        const norm=vec(-tan.x*tan.y,1-tan.y*tan.y,-tan.z*tan.y).normalize();let min=Infinity;
        const sample=vec();body.group.children[0].children.filter(o=>o.isMesh).forEach(o=>{
          const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++)min=Math.min(min,sample.fromBufferAttribute(a,i).applyMatrix4(o.matrixWorld).sub(v).dot(norm));});
        if(Number.isFinite(min))measure('seat over bed',min);
      }
    }
    return series;
  }
  return {register,slide,townSign,select,atlas,info,contacts,editable(){
    init();gear(false);
    return editableSquare({equipment:()=>set,people:()=>load('wagon')},SlideMotion);
  }};
})();
