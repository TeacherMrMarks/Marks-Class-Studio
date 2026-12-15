// Mantém compatibilidade com as chaves anteriores e usa IndexedDB para acervos grandes.
const cache=new Map<string,string>();let db:IDBDatabase|null=null;let writeQueue=Promise.resolve();const failedWrites=new Map<string,{value:string|null;at:number}>();let initialized=false;
const txDone=(t:IDBTransaction)=>new Promise<void>((resolve,reject)=>{t.oncomplete=()=>resolve();t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error);});
function readMirror(key:string){try{return localStorage.getItem(key);}catch{return null;}}
const isData=(key:string)=>key.startsWith('marks-class-studio:')||key.startsWith('mcs-');
export async function initStorage(){if(initialized)return;initialized=true;try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&isData(k)&&!k.startsWith('mcs-mirror-time:')){const v=localStorage.getItem(k);if(v!==null)cache.set(k,v);}}}catch{}
 try{db=await new Promise<IDBDatabase>((resolve,reject)=>{const request=indexedDB.open('marks-class-studio-v8',1);request.onupgradeneeded=()=>{request.result.createObjectStore('records',{keyPath:'key'});};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);request.onblocked=()=>reject(new Error('Banco local bloqueado.'));});const tx=db.transaction('records','readonly');const req=tx.objectStore('records').getAll();const rows=await new Promise<Array<{key:string;value:string;at:number}>>((resolve,reject)=>{req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});for(const row of rows){const mirrorAt=Number(readMirror('mcs-mirror-time:'+row.key)||0);if(row.at>=mirrorAt||!cache.has(row.key))cache.set(row.key,row.value);}
 }catch{db=null;}
}
export const dataStorage={getItem(key:string){return cache.get(key)??readMirror(key);},setItem(key:string,value:string){if(cache.get(key)===value&&!failedWrites.has(key))return;const at=Date.now();let mirrored=false;try{localStorage.setItem(key,value);localStorage.setItem('mcs-mirror-time:'+key,String(at));mirrored=true;}catch{}if(!db&&!mirrored){failedWrites.set(key,{value,at});throw new Error('Armazenamento local indisponível: '+key);}cache.set(key,value);failedWrites.delete(key);if(db){const target=db;writeQueue=writeQueue.catch(()=>{}).then(async()=>{try{const t=target.transaction('records','readwrite');t.objectStore('records').put({key,value,at});await txDone(t);if(cache.get(key)===value)failedWrites.delete(key);}catch{if(!mirrored&&cache.get(key)===value){failedWrites.set(key,{value,at});window.dispatchEvent(new Event('mcs-storage-error'));}}});}},removeItem(key:string){cache.delete(key);failedWrites.delete(key);try{localStorage.removeItem(key);localStorage.removeItem('mcs-mirror-time:'+key);}catch{}if(db){const target=db;writeQueue=writeQueue.catch(()=>{}).then(async()=>{const t=target.transaction('records','readwrite');t.objectStore('records').delete(key);await txDone(t);}).catch(()=>{if(!cache.has(key))failedWrites.set(key,{value:null,at:Date.now()});});}},keys(){return [...cache.keys()].filter(isData);}};
export async function flushStorage(keys?:readonly string[]){
 await writeQueue;
 const relevant=(key:string)=>!keys||keys.includes(key);
 if([...failedWrites.keys()].some(relevant)){
  writeQueue=writeQueue.catch(()=>{}).then(async()=>{
   for(const [key,row] of [...failedWrites]){
    if(!relevant(key))continue;
    let ok=false;
    if(db){try{const t=db.transaction('records','readwrite');if(row.value===null)t.objectStore('records').delete(key);else t.objectStore('records').put({key,value:row.value,at:row.at});await txDone(t);ok=true;}catch{}}
    if(!ok){try{if(row.value===null){localStorage.removeItem(key);localStorage.removeItem('mcs-mirror-time:'+key);}else{localStorage.setItem(key,row.value);localStorage.setItem('mcs-mirror-time:'+key,String(row.at));}ok=true;}catch{}}
    if(ok&&failedWrites.get(key)===row){if(row.value===null)cache.delete(key);else cache.set(key,row.value);failedWrites.delete(key);}
   }
  });await writeQueue;
 }
 return ![...failedWrites.keys()].some(relevant);
}
