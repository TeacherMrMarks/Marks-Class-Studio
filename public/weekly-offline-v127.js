// Local PDF cache, isolated by the SHA-256 of the private scanner link.
window.mksWeeklyOffline127=(()=>{
 const dbName='mks-weekly-offline-v127';let dbp;
 const db=()=>dbp??=new Promise((resolve,reject)=>{const r=indexedDB.open(dbName,1);r.onupgradeneeded=()=>r.result.createObjectStore('weeks');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
 async function scope(token){if(!/^[a-f0-9]{64}$/.test(token))throw Error('Link privado inválido.');return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token))),x=>x.toString(16).padStart(2,'0')).join('');}
 async function tx(mode,fn){const d=await db();return new Promise((resolve,reject)=>{const t=d.transaction('weeks',mode),r=fn(t.objectStore('weeks'));t.oncomplete=()=>resolve(r?.result);t.onabort=t.onerror=()=>reject(t.error||Error('Falha no armazenamento local.'));});}
 const k=async(token,week)=>(await scope(token))+'/'+week;
 async function read(token,week){const key=await k(token,week);return tx('readonly',s=>s.get(key));}
 async function save(token,week,record){const key=await k(token,week);return tx('readwrite',s=>s.put(record,key));}
 async function remove(token,week){const key=await k(token,week);return tx('readwrite',s=>s.delete(key));}
 async function clear(token){const prefix=(await scope(token))+'/';const keys=await tx('readonly',s=>s.getAllKeys());for(const key of keys)if(String(key).startsWith(prefix))await tx('readwrite',s=>s.delete(key));}
 return {read,save,remove,clear};
})();
