// The shell and public scripts only. Never cache POST or private API responses.
const requested=new URL(self.location.href).searchParams.get('release');
const RELEASE=/^V[1-9]\d*$/.test(requested||'')?requested:'V135';
const CACHE='mks-weekly-shell-'+RELEASE.toLowerCase();
const path='/.netlify/functions/scanner-v68';
const scripts=['/scanner-qr-v69.js','/scanner-optical-v83.js','/scanner-frame-v97.js','/mobile-acervo-v126.js','/mobile-notes-v130.js','/mobile-build-v134.js','/weekly-offline-v127.js','/school-v135.js','/school-v135.css','/mobile-school-v135.js'];
const urls=scripts.map(x=>x+'?release='+RELEASE);
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);const shell=await fetch(path,{cache:'reload'});if(!shell.ok||!shell.headers.get('content-type')?.includes('text/html')||shell.headers.get('X-MKS-App-Version')!==RELEASE)throw Error('Shell indisponível');await c.put(path,shell);await c.addAll(urls);await self.skipWaiting();})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('mks-weekly-shell-')&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin)return;if(r.mode==='navigate'&&u.pathname===path&&(!u.search||[...u.searchParams.keys()].every(k=>k==='_mks_refresh'))){e.respondWith((async()=>{try{return await fetch(r);}catch{const c=await caches.open(CACHE);return await c.match(path)||Response.error();}})());return;}if(urls.includes(u.pathname+u.search)){e.respondWith((async()=>{try{const res=await fetch(r);return res;}catch{return await (await caches.open(CACHE)).match(r)||Response.error();}})());}});
