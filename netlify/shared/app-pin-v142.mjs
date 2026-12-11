// A PIN authorizes only the mobile device. Administrative Identity is unchanged.
const enc=new TextEncoder();
const hex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,'0')).join('');
export const validPin142=v=>typeof v==='string'&&/^\d{4,12}$/.test(v);
async function derive(pin,salt){const key=await crypto.subtle.importKey('raw',enc.encode(pin),'PBKDF2',false,['deriveBits']);return hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode(salt),iterations:600000},key,256));}
export async function makePin142(pin){if(!validPin142(pin))throw Error('Use de 4 a 12 dígitos.');const salt=hex(crypto.getRandomValues(new Uint8Array(32)));return {salt,hash:await derive(pin,salt),updatedAt:Date.now()};}
export async function verifyPin142(pin,record){if(!validPin142(pin)||!record?.salt||typeof record.hash!=='string')return false;const actual=await derive(pin,record.salt);let diff=actual.length^record.hash.length;for(let i=0;i<actual.length;i++)diff|=actual.charCodeAt(i)^record.hash.charCodeAt(i);return diff===0;}
// Reserve one of five immutable slots atomically; simultaneous requests cannot bypass the limit.
export async function reservePinAttempt142(store,now=Date.now()){const slot=Math.floor(now/900000);for(let i=0;i<5;i++){const result=await store.setJSON('attempt/'+slot+'/'+i,{at:now},{onlyIfNew:true});if(result.modified===true)return true;}return false;}
