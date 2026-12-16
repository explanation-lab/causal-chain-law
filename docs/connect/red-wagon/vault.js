'use strict';
// Private synthetic preview only. One encrypted journal per browser profile.
// Keys protect copied records, not someone who can use the same browser profile.
window.openWagonVault=async function(){
  const request=r=>new Promise((resolve,reject)=>{
    r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);
  });
  const open=indexedDB.open('red-wagon-family-preview-v1',2);
  open.onupgradeneeded=()=>{for(const key of ['journal','clips','keys'])if(!open.result.objectStoreNames.contains(key))open.result.createObjectStore(key)};
  const db=await request(open);
  db.onversionchange=()=>db.close();
  const read=(table,k)=>request(db.transaction(table).objectStore(table).get(k));
  // Review, expiry and erasure invalidate old handles in the same transaction
  // as the purge. A stale suspended tab cannot recreate a key or journal.
  let epoch=await read('journal','epoch');
  const write=(tables,fn,rotate=false)=>new Promise((ok,fail)=>{
    const t=db.transaction([...new Set([...tables,'journal'])],'readwrite');
    const store=k=>t.objectStore(k),check=store('journal').get('epoch');
    const previous=epoch,next=rotate?crypto.randomUUID():previous;
    t.oncomplete=()=>{epoch=next;ok()};t.onabort=t.onerror=()=>fail(t.error||Error('Stale rehearsal'));
    check.onsuccess=()=>{
      if(check.result!==previous){t.abort();return}
      fn(store);
      if(rotate)store('journal').put(next,'epoch');
    };
  });
  let keys={},tail=Promise.resolve(),fault=null;
  const schedule=fn=>{
    const expected=epoch;
    const next=tail.then(async()=>{if(fault)throw fault;if(expected!==epoch)throw Error('Expired write');return fn()});
    tail=next.catch(e=>{fault=e});
    return next;
  };
  async function key(type){
    if(!keys[type]){
      keys[type]=await read('keys',type);
      if(!keys[type]){
        keys[type]=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
        await write(['keys'],s=>s('keys').put(keys[type],type));
      }
    }
    return keys[type];
  }
  const enc=new TextEncoder();
  const algorithm=(id,iv)=>({name:'AES-GCM',iv,additionalData:enc.encode('local-wagon-v1/'+id)});
  async function seal(type,id,data){
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const cipher=await crypto.subtle.encrypt(algorithm(id,iv),await key(type),data);
    return {iv,cipher};
  }
  async function unseal(type,id,row){
    if(!row||!row.iv||!row.cipher)throw Error('Missing encrypted record');
    return crypto.subtle.decrypt(algorithm(id,row.iv),await key(type),row.cipher);
  }
  async function flush(){await tail;if(fault)throw fault}
  async function load(){
    const entry=await read('journal','visit');
    return entry?JSON.parse(new TextDecoder().decode(await unseal('state','visit',entry))):null;
  }
  function save(state,erase=false){
    const data=enc.encode(JSON.stringify(state));
    return schedule(async()=>{
      const sealed=await seal('state','visit',data);
      await write(['journal','keys','clips'],s=>{
        s('journal').put(sealed,'visit');
        if(erase){s('clips').clear();s('keys').delete('media');s('journal').delete(IDBKeyRange.bound('media/','media/~'))}
      },erase);
      if(erase)delete keys.media;
    });
  }
  function chunk(id,num,blob){
    return schedule(async()=>{
      const k=id+'/'+String(num).padStart(7,'0');
      const sealed=await seal('media',k,await blob.arrayBuffer());
      await write(['clips'],s=>s('clips').put(sealed,k));
    });
  }
  const range=id=>IDBKeyRange.bound(id+'/',id+'/~');
  async function count(id){
    await flush();
    return request(db.transaction('clips').objectStore('clips').count(range(id)));
  }
  // Only the isolated recorder harness uses these methods. Acknowledging a
  // group and discarding its bytes must survive a browser restart together.
  async function progress(id){
    await flush();
    const k='media/'+id,row=await read('journal',k);
    if(!row)return {first:0,index:0};
    return JSON.parse(new TextDecoder().decode(await unseal('media',k,row)));
  }
  async function group(id,first,length){
    if(!Number.isSafeInteger(first)||first<0||!Number.isSafeInteger(length)||length<1||length>20)throw Error('Invalid media range');
    const parts=[];
    for(let i=first;i<first+length;i++){
      const name=id+'/'+String(i).padStart(7,'0');
      parts.push(await unseal('media',name,await read('clips',name)));
    }
    return new Blob(parts);
  }
  function acknowledge(id,cursor){
    const k='media/'+id;
    return schedule(async()=>{
      const row=await seal('media',k,enc.encode(JSON.stringify(cursor)));
      await write(['journal','clips'],s=>{
        s('journal').put(row,k);
        if(cursor.first>0)s('clips').delete(IDBKeyRange.bound(id+'/',id+'/'+String(cursor.first-1).padStart(7,'0')));
      });
    });
  }
  async function playback(info){
    const n=await count(info.id);
    if(!n)throw Error('No saved video');
    const buffers=[];
    for(let i=0;i<n;i++){
      const k=info.id+'/'+String(i).padStart(7,'0');
      buffers.push(await unseal('media',k,await read('clips',k)));
    }
    return URL.createObjectURL(new Blob(buffers,{type:info.type}));
  }
  const discard=id=>schedule(()=>write(['clips','journal'],s=>{
    s('clips').delete(range(id));s('journal').delete('media/'+id);
  }));
  async function clear(){
    await tail;
    await write(['journal','clips','keys'],s=>{for(const k of ['journal','clips','keys'])s(k).clear()},true);
    keys={};fault=null;
  }
  return {flush,load,save,chunk,playback,count,discard,clear,progress,group,acknowledge};
};
