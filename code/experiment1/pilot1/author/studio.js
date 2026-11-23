/* Render the animated transforms and cuts from Blender in one deterministic clock. */
window.sceneReady = (async () => {
  const T = THREE;
  const renderer = new T.WebGLRenderer({ canvas: document.querySelector('canvas'), antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.outputColorSpace = T.SRGBColorSpace;
  const scene = new T.Scene();
  scene.fog = new T.Fog(0xd8e6d7, 15, 48);
  const sky = new T.Mesh(new T.SphereGeometry(90, 32, 16), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 pos; void main(){pos=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 pos; void main(){float h=smoothstep(-.06,.50,normalize(pos).y); gl_FragColor=vec4(mix(vec3(.76,.87,.89),vec3(.34,.64,.85),h),1.);}'
  }));
  scene.add(sky, new T.HemisphereLight(0xfffbf2, 0xe3d5c3, 1.86));
  const sun = new T.DirectionalLight(0xfff1de, 1.93);
  sun.position.set(-4, 12, 9);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 9, bottom: -9, near: .2, far: 40 });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = .012;
  sun.shadow.bias = -.00018;
  scene.add(sun);
  const asset = await new SchoolGLTFLoader().loadAsync('orchard.glb');
  scene.add(asset.scene);
  asset.scene.traverse(o => {
    if (o.isMesh) {
      o.castShadow = o.receiveShadow = true;
      if (o.material && o.material.name === 'FAF1DA') o.castShadow = false;
    }
  });
  const camera = asset.cameras[0];
  const mixer = new T.AnimationMixer(asset.scene);
  if (!camera || !asset.animations.length) throw Error('Missing animated story or camera.');
  for (const clip of asset.animations) {
    const action = mixer.clipAction(clip);
    action.setLoop(T.LoopOnce, 1);
    action.clampWhenFinished = true;
    action.play();
  }
  const conditions = ['careless', 'accidental', 'intentional'];
  const duration = 18, end = duration - 1 / 24;
  function resize() {
    // Preserve the film aperture. Letterbox the interactive studio on other displays.
    const w = Math.min(innerWidth, innerHeight * 16 / 9);
    const h = w * 9 / 16;
    renderer.setSize(Math.round(w), Math.round(h), false);
    Object.assign(renderer.domElement.style, { width: w + 'px', height: h + 'px', margin: (innerHeight-h)/2 + 'px auto' });
    camera.aspect = 16 / 9;
    camera.updateProjectionMatrix();
  }
  window.drawPose = (condition, time) => {
    const index = conditions.indexOf(condition);
    if (index < 0) throw Error('Unknown condition ' + condition);
    // A clamped action can pause itself at the very last sample.
    for (const clip of asset.animations) mixer.clipAction(clip).paused = false;
    mixer.setTime(index * duration + Math.min(end, Math.max(0, time)));
    renderer.render(scene, camera);
  };
  window.castPortrait = (name) => {
    window.drawPose('intentional', name === 'Leo' ? 3.5 : name === 'Maya' ? 10.6 : 7.5);
    const actor = asset.scene.getObjectByName(name);
    const cam = new T.PerspectiveCamera(22, 1, .1, 120);
    cam.position.copy(actor.localToWorld(new T.Vector3(.85,1.61,2.70)));
    cam.lookAt(actor.localToWorld(new T.Vector3(0,1.36,0)));
    const hidden=asset.scene.children.filter(child => child !== actor && child.visible);
    for (const child of hidden) child.visible=false;
    sky.visible=false;
    scene.background=new T.Color({Leo:0xe1eadc,Maya:0xdde9ec,Sam:0xf2e5d3}[name]);
    renderer.setSize(384,384,false);
    renderer.render(scene,cam);
    const portrait=renderer.domElement.toDataURL('image/jpeg', .95);
    for (const child of hidden) child.visible=true;
    sky.visible=true;scene.background=null;
    resize();
    return portrait;
  };
  const params = new URLSearchParams(location.search);
  const select = document.querySelector('select'), range = document.querySelector('input'), button = document.querySelector('button');
  const initial = conditions.indexOf(params.get('condition'));
  select.selectedIndex = Math.max(0, initial);
  resize(); addEventListener('resize', resize);
  if (params.has('capture')) {
    document.querySelector('nav').hidden = true;
    drawPose(conditions[select.selectedIndex], 0);
    return;
  }
  let playing = true, start = performance.now(), t = 0;
  function show() {
    range.value = t;
    document.querySelector('output').value = t.toFixed(1) + ' s';
    drawPose(conditions[select.selectedIndex], t);
  }
  select.onchange = () => { t = 0; start = performance.now(); show(); };
  button.onclick = () => { playing = !playing; start = performance.now() - t * 1000; button.textContent = playing ? 'Pause' : 'Play'; };
  range.oninput = () => { playing = false; button.textContent = 'Play'; t = Number(range.value); show(); };
  renderer.setAnimationLoop(now => { if (playing) { t = (now - start) / 1000 % duration; show(); } });
})();
window.sceneReady.catch(err => { document.querySelector('nav').textContent = 'Could not open the scene. Serve the pilot folder over HTTP. ' + err.message; });
