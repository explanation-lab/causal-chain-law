// Export the participant rig and equipment together for editing in Blender.
// Meshes keep the original face materials and split normals. All poses come
// from the same sampler that photographs the 24 fps participant performances.
async function editableSquare(kit,motion){
  const T=THREE,objects=[],geometries={},materials={},animations={};
  function bytes(a){const u=new Uint8Array(a.buffer,a.byteOffset,a.byteLength);let s='';for(let i=0;i<u.length;i+=24576)s+=String.fromCharCode(...u.subarray(i,i+24576));return btoa(s);}
  function packMat(m){
    if(materials[m.uuid])return;
    const v=m.color||new T.Color(1,1,1);
    materials[m.uuid]={name:m.name||v.getHexString(),color:[v.r,v.g,v.b],roughness:m.roughness??.65,
      paint:m.map?.image?.tagName==='CANVAS'?m.map.image.toDataURL('image/png').split(',')[1]:null};
  }
  function add(node,parent,label){
    const id=objects.length,o={id,parent,name:label||node.userData.name||node.name||'Part',
      position:node.position.toArray(),quaternion:node.quaternion.toArray(),scale:node.scale.toArray()};
    objects.push(o);
    if(node.isMesh){
      const g=node.geometry,mats=Array.isArray(node.material)?node.material:[node.material];
      mats.forEach(packMat);o.materials=mats.map(m=>m.uuid);o.geometry=g.uuid;
      if(!geometries[g.uuid]){
        const inds=g.index?Uint32Array.from(g.index.array):Uint32Array.from({length:g.attributes.position.count},(_,n)=>n);
        geometries[g.uuid]={pos:bytes(g.attributes.position.array),normal:bytes(g.attributes.normal.array),
          uv:g.attributes.uv?bytes(g.attributes.uv.array):null,index:bytes(inds),groups:g.groups};
      }
    }
    const lookup=new Map([[node,id]]);
    for(const child of node.children)for(const [key,val] of add(child,id))lookup.set(key,val);
    return lookup;
  }
  const root=new T.Group();root.name='Square • right lane';root.position.x=2.67;const right=add(root,null).get(root);
  const leftRoot=new T.Group();leftRoot.name='Square • left lane';leftRoot.position.x=-2.67;leftRoot.scale.x=-1;
  const left=add(leftRoot,null).get(leftRoot);const equipment=kit.equipment();
  add(equipment,right,'Leo’s slide');add(equipment,left,'Maya’s slide');
  const cast=await kit.people(),lanes={Leo:right,Maya:left,Sam:right},nodes={};
  for(const name of Object.keys(lanes)){
    const person=cast.get(name);motion.apply(person,name==='Sam'?'ground':'deck',0);nodes[name]=add(person.group,lanes[name],name);
  }
  const L=motion.length,returnAt=L.climb+L.ride,otherEnd=returnAt+L.return,mayaStart=otherEnd+.9,wait=L.back+1.85,end=mayaStart+wait+L.back+.7;
  function back(t,leave){
    if(t<0)return ['deck',0];if(t<L.back)return ['back',t];if(t<leave)return ['wait',(t-L.back)%L.wait];
    return ['back',Math.max(0,L.back-(t-leave))];
  }
  for(let f=0;f<=Math.ceil(end*24);f++){
    const t=f/24,sam=t<L.climb?['climb',t]:t<returnAt?['ride',t-L.climb]:t<otherEnd?['return',t-returnAt]:['ground',0];
    const now={Leo:back(t,returnAt),Maya:back(t-mayaStart,wait),Sam:sam};
    for(const [name,[clip,seconds]] of Object.entries(now)){
      const person=cast.get(name);motion.apply(person,clip,seconds);
      const keyed=[person.group,...Object.values(person.joints)];
      for(const node of keyed){
        const id=nodes[name].get(node),row=animations[id]||=([]);
        row.push(...node.position.toArray(),...node.quaternion.toArray());
      }
    }
  }
  return {objects,geometries,materials,animations:Object.fromEntries(Object.entries(animations).map(([id,row])=>[id,bytes(Float32Array.from(row))])),
    frames:Math.ceil(end*24)+1,markers:[[1,'Leo steps aside'],[Math.round(L.approach*24)+1,'Sam reaches the first stair'],[Math.round(L.climb*24)+1,'Sam sits at the chute'],[Math.round((L.climb+3.40)*24),'Sam plants both shoes'],[Math.round(mayaStart*24)+1,'Maya steps back'],[Math.round((mayaStart+L.back+.35)*24),'Maya waits beside the empty slide']]};
}
