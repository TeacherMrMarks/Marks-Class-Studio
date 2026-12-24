// V261 revisão 2 — atomic shell preparation; never cache authenticated API traffic.
const CACHE='mks-central-shell-v280';
const MANIFEST='/central-offline-manifest-v218.json';
let allowed;
async function paths(){
 if(allowed)return allowed;
 const cache=await caches.open(CACHE),response=await cache.match(MANIFEST);
 allowed=new Set(response?await response.json():[]);
 return allowed;
}
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const response=await fetch(MANIFEST,{cache:'reload'});
 if(!response.ok)throw Error('Manifesto offline indisponível.');
 const files=await response.clone().json();
 if(!Array.isArray(files)||files.some(path=>typeof path!=='string'||!path.startsWith('/')||path.startsWith('//')||path.startsWith('/.netlify/')||path.includes('..'))){
  throw Error('Manifesto offline inválido.');
 }
 // addAll rejects as a unit if any required asset cannot be fetched. The active
 // V259 cache is left untouched until this new worker activates successfully.
 const cache=await caches.open(CACHE);
 await cache.addAll(files.map(path=>new Request(path,{cache:'reload'})));
 await cache.put(MANIFEST,response);
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await self.clients.claim();
 for(const key of await caches.keys()){
  if(key.startsWith('mks-central-shell-')&&key!==CACHE&&key!=='mks-central-shell-v261'&&key!=='mks-central-shell-v261-r1'&&key!=='mks-central-shell-v261-r2'&&key!=='mks-central-shell-v262'&&key!=='mks-central-shell-v263'&&key!=='mks-central-shell-v264'&&key!=='mks-central-shell-v265')await caches.delete(key);
 }
})()));
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin)return;
 if(url.pathname.startsWith('/.netlify/'))return;
 if(request.mode==='navigate'&&['/','/index.html'].includes(url.pathname)){
  event.respondWith((async()=>{
   try{return await fetch(request);}catch{
    const cache=await caches.open(CACHE);
    return await cache.match('/index.html')||Response.error();
   }
  })());
  return;
 }
 if(request.mode==='navigate'&&['/app.html','/aplicativo.html'].includes(url.pathname)){
  event.respondWith((async()=>{
   try{return await fetch(request,{cache:'no-store'});}catch{
    const names=(await caches.keys()).filter(key=>/^mks-weekly-shell-v\d+$/.test(key)).sort((a,b)=>Number(b.split('v').at(-1))-Number(a.split('v').at(-1)));
    for(const name of names){const cache=await caches.open(name),hit=await cache.match(url.pathname)||await cache.match('/app.html');if(hit)return hit;}
    return Response.error();
   }
  })());
  return;
 }
 event.respondWith((async()=>{
  const permitted=await paths(),key=url.pathname+url.search;
  if(!permitted.has(key)){
   // A tab opened before the revision can still request its old hashed bundle.
   // Only consult the prior public shell for known manifest entries.
   if(url.pathname.startsWith('/assets/')){
    for(const name of ['mks-central-shell-v265','mks-central-shell-v264','mks-central-shell-v263','mks-central-shell-v262','mks-central-shell-v261-r2','mks-central-shell-v261-r1','mks-central-shell-v261']){
     const previous=await caches.open(name),meta=await previous.match(MANIFEST);
     if(meta){const entries=await meta.json();if(Array.isArray(entries)&&entries.includes(key)){const cached=await previous.match(key);if(cached)return cached;}}
    }
   }
   return fetch(request);
  }
  const cache=await caches.open(CACHE);
  return await cache.match(key)||fetch(request);
 })());
});
