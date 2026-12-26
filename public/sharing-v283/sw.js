// Independent offline scope, never intercept existing permanent links or authenticated API requests.
const CACHE='mks-sharing-shell-v283', ASSETS=['/sharing-v283/index.html','/sharing-v283/ui.css','/sharing-v283/common.js','/sharing-v283/meet.js','/sharing-v283/guest.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==self.location.origin||!ASSETS.includes(u.pathname))return;e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();void caches.open(CACHE).then(c=>c.put(u.pathname,copy));}return r;}).catch(()=>caches.match(u.pathname)));});
