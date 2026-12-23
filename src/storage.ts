// Mantém compatibilidade com as chaves anteriores e usa IndexedDB para acervos grandes.
const cache=new Map<string,string>();let db:IDBDatabase|null=null;let writeQueue=Promise.resolve();const failedWrites=new Map<string,{value:string|null;at:number}>();let initialized=false;
const txDone=(t:IDBTransaction)=>new Promise<void>((resolve,reject)=>{t.oncomplete=()=>resolve();t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error);});
function readMirror(key:string){try{return localStorage.getItem(key);}catch{return null;}}
const isData=(key:string)=>key.startsWith('marks-class-studio:')||key.startsWith('mcs-');
// Recover the original database without changing its name, schema, or stored records.
let opening:Promise<IDBDatabase>|null=null;
function openLocalDB():Promise<IDBDatabase>{if(db)return Promise.resolve(db);if(opening)return opening;opening=new Promise<IDBDatabase>((resolve,reject)=>{const request=indexedDB.open('marks-class-studio-v8',1);request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains('records'))request.result.createObjectStore('records',{keyPath:'key'});};request.onsuccess=()=>{const target=request.result;db=target;target.onclose=()=>{if(db===target)db=null;};target.onversionchange=()=>{target.close();if(db===target)db=null;};resolve(target);};request.onerror=()=>reject(request.error);request.onblocked=()=>reject(new Error('Banco local bloqueado.'));}).finally(()=>{opening=null;});return opening;}
async function writeLocalDB(fn:(store:IDBObjectStore)=>void){for(let attempt=0;attempt<2;attempt++){const target=await openLocalDB();try{const t=target.transaction('records','readwrite');const done=txDone(t);fn(t.objectStore('records'));await done;return;}catch(e){if(attempt||!(e instanceof DOMException)||!['InvalidStateError','AbortError','UnknownError'].includes(e.name))throw e;if(db===target)db=null;target.close();}}}
export async function initStorage(){if(initialized)return;initialized=true;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&isData(k)&&!k.startsWith('mcs-mirror-time:')){const v=localStorage.getItem(k);if(v!==null)cache.set(k,v);}}}catch{}
 try{db=await openLocalDB();const tx=db.transaction('records','readonly');const req=tx.objectStore('records').getAll();const rows=await new Promise<Array<{key:string;value:string;at:number}>>((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});for(const row of rows){const mirrorAt=Number(readMirror('mcs-mirror-time:'+row.key)||0);if(row.at>=mirrorAt||!cache.has(row.key))cache.set(row.key,row.value);}
 }catch{db=null;}
}
export const dataStorage={getItem(key:string){return cache.get(key)??readMirror(key);},setItem(key:string,value:string){if(cache.get(key)===value&&!failedWrites.has(key))return;const at=Date.now();let mirrored=false;try{localStorage.setItem(key,value);localStorage.setItem('mcs-mirror-time:'+key,String(at));mirrored=true;}catch{}if(!db&&!mirrored){failedWrites.set(key,{value,at});throw new Error('Armazenamento local indisponível: '+key);}cache.set(key,value);failedWrites.delete(key);{writeQueue=writeQueue.catch(()=>{}).then(async()=>{try{await writeLocalDB(store=>{store.put({key,value,at});});if(cache.get(key)===value)failedWrites.delete(key);}catch{if(!mirrored&&cache.get(key)===value){failedWrites.set(key,{value,at});window.dispatchEvent(new Event('mcs-storage-error'));}}});}},removeItem(key:string){cache.delete(key);failedWrites.delete(key);try{localStorage.removeItem(key);localStorage.removeItem('mcs-mirror-time:'+key);}catch{}{writeQueue=writeQueue.catch(()=>{}).then(async()=>{await writeLocalDB(store=>{store.delete(key);});}).catch(()=>{if(!cache.has(key))failedWrites.set(key,{value:null,at:Date.now()});});}},keys(){return [...cache.keys()].filter(isData);}};
export async function flushStorage(keys?:readonly string[]){
 await writeQueue;
 const relevant=(key:string)=>!keys||keys.includes(key);
 if([...failedWrites.keys()].some(relevant)){
  writeQueue=writeQueue.catch(()=>{}).then(async()=>{
   for(const [key,row] of [...failedWrites]){
    if(!relevant(key))continue;
    let ok=false;
    try{await writeLocalDB(store=>{if(row.value===null)store.delete(key);else store.put({key,value:row.value,at:row.at});});ok=true;}catch{}
    if(!ok){try{if(row.value===null){localStorage.removeItem(key);localStorage.removeItem('mcs-mirror-time:'+key);}else{localStorage.setItem(key,row.value);localStorage.setItem('mcs-mirror-time:'+key,String(row.at));}ok=true;}catch{}}
    if(ok&&failedWrites.get(key)===row){if(row.value===null)cache.delete(key);else cache.set(key,row.value);failedWrites.delete(key);}
   }
  });await writeQueue;
 }
 return ![...failedWrites.keys()].some(relevant);
}

// V270: confirm a small metadata write even when the large library exhausted the
// localStorage mirror or the IndexedDB connection was closed. Never stage a
// failed mutation in cache, nor retry unrelated failed writes as part of this save.
export async function commitSmallStorage270(key:string,next:string|((previous:string|null)=>string)):Promise<void>{
 const job=writeQueue.catch(()=>{}).then(async()=>{
  const value=typeof next==='function'?next(dataStorage.getItem(key)):next;
  if(dataStorage.getItem(key)===value&&!failedWrites.has(key))return;
  const at=Date.now();let stored=false;
  try{await writeLocalDB(store=>{store.put({key,value,at});});stored=true;}catch{}
  try{localStorage.setItem(key,value);localStorage.setItem('mcs-mirror-time:'+key,String(at));stored=true;}catch{}
  if(!stored)throw Error('Não foi possível gravar a organização local. Os materiais continuam preservados; confira o espaço ou a permissão de armazenamento.');
  cache.set(key,value);failedWrites.delete(key);
 });
 writeQueue=job.catch(()=>{});await job;
}
