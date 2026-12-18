/* Cache only the public, versioned PDF renderer and its build assets. No private responses. */
const release=new URL(self.location.href).searchParams.get('release')||'V250';
const CACHE='mks-pdf-shell-'+release;
const HTML='/mobile-pdf-v126.html';
let allowed;
async function allow(){if(allowed)return allowed;const c=await caches.open(CACHE);const list=await c.match('/pdf-offline-manifest-v206.json');if(!list)return new Set();allowed=new Set(await list.json());allowed.add(HTML);return allowed;}
self.addEventListener('install',event=>event.waitUntil((async()=>{const c=await caches.open(CACHE);const response=await fetch('/pdf-offline-manifest-v206.json',{cache:'reload'});if(!response.ok)throw Error('Manifesto offline indisponível.');const list=await response.clone().json();if(!Array.isArray(list)||list.some(p=>typeof p!=='string'||!p.startsWith('/assets/')||p.includes('..')))throw Error('Manifesto inválido.');const paths=[HTML,...list];await c.addAll(paths.map(p=>new Request(p,{cache:'reload'})));await c.put('/pdf-offline-manifest-v206.json',response);await self.skipWaiting();})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('mks-pdf-shell-')&&k!==CACHE)await caches.delete(k);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{const r=event.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin||!(u.pathname===HTML||u.pathname.startsWith('/assets/')))return;event.respondWith((async()=>{const set=await allow();if(!set.has(u.pathname))return fetch(r);const c=await caches.open(CACHE);const local=await c.match(u.pathname);return local||fetch(r);})());});
