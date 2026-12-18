// The shell and public scripts only. Never cache POST or private API responses.
const requested=new URL(self.location.href).searchParams.get('release');
const RELEASE=/^V[1-9]\d*$/.test(requested||'')?requested:'V255';
const CACHE='mks-weekly-shell-'+RELEASE.toLowerCase();
const path='/.netlify/functions/scanner-v68',appPath='/app.html';
const scripts=['/zip-v244.js','/pdf-v244.mjs','/pdf.worker-v244.mjs','/studio-v242.js','/connect-v244.js','/remote-v236.js','/remote-v236.css','/roster-export-v234.js','/student-notes-v233.js','/sync-alert-v232.js','/question-audio-v226.js','/question-audio-v226.css','/aula-v225.js','/aula-v225.css','/video-v206.js','/video-v206.css','/mobile-response-v194.js','/mobile-compact-v174.css','/scanner-qr-v69.js','/scanner-optical-v83.js','/scanner-frame-v97.js','/mobile-acervo-v126.js','/mobile-notes-v130.js','/mobile-build-v134.js','/mobile-editor-v148.js','/weekly-offline-v127.js','/school-v135.js','/school-v135.css','/mobile-school-v135.js','/audio-v182.js','/audio-v182.css','/dj-v254.js','/dj-v254.css','/mobile-push-v136.js','/mobile-school-v137.css','/mobile-preview-v138.js','/mobile-mode-v141.js','/mobile-access-v142.js','/mobile-home-v145.js','/pedagogical-v158.js','/pedagogical-v159.css'];
const urls=scripts.map(x=>x+'?release='+RELEASE).concat(['/manifest.webmanifest?v=255','/mks-v174-192.png','/mks-v174-180.png','/mks-v174-512.png']);
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(CACHE);const shell=await fetch(appPath,{cache:'reload'});if(!shell.ok||!shell.headers.get('content-type')?.includes('text/html')||!(await shell.clone().text()).includes('Marks Class Scanner '+RELEASE+'</title>'))throw Error('Shell indisponível');await c.put(appPath,shell.clone());await c.put(path,shell);await c.addAll(urls);await self.skipWaiting();})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith('mks-weekly-shell-')&&key!==CACHE)await caches.delete(key);await self.clients.claim();})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin)return;if(r.mode==='navigate'&&[path,appPath].includes(u.pathname)&&(!u.search||[...u.searchParams.keys()].every(k=>k==='_mks_refresh'||k==='modo'&&['acesso','app'].includes(u.searchParams.get('modo'))))){e.respondWith((async()=>{try{const res=await fetch(r);if(!res.ok||!res.headers.get('content-type')?.includes('text/html')||!(await res.clone().text()).includes('id="home126"'))throw Error('Aplicativo indisponível');return res;}catch{const c=await caches.open(CACHE);return await c.match(appPath)||await c.match(path)||Response.error();}})());return;}if(urls.includes(u.pathname+u.search)){e.respondWith((async()=>{try{const res=await fetch(r);return res;}catch{return await (await caches.open(CACHE)).match(r)||Response.error();}})());}});

// V136: Web Push uses the system notification API, including on a locked iPhone.
self.addEventListener('push',event=>event.waitUntil((async()=>{
 let data={};try{data=event.data?.json()||{};}catch{}
 const title=typeof data.title==='string'?data.title.slice(0,100):'Marks Class Studio';
 const body=typeof data.body==='string'?data.body.slice(0,700):'Você tem um lembrete escolar.';
 const tag=typeof data.tag==='string'?data.tag.slice(0,120):'mcs-reminder';
 const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
 // The local red alert handles sound while the app is visible; do not intentionally ring twice.
 const visible=data.kind!=='test'&&windows.some(c=>[path,appPath].includes(new URL(c.url).pathname)&&new URL(c.url).searchParams.get('modo')!=='central'&&c.visibilityState==='visible');
 await self.registration.showNotification(title,{body,tag,icon:'/mks-v174-192.png',badge:'/mks-v174-192.png',silent:visible&&!/iPad|iPhone|iPod/.test(self.navigator.userAgent),data:{kind:data.kind||''}});
})()));
function pushDevice136(){return new Promise((resolve,reject)=>{const req=indexedDB.open('mcs-push-device-v136',1);req.onupgradeneeded=()=>req.result.createObjectStore('settings');req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result,tx=db.transaction('settings','readonly'),op=tx.objectStore('settings').get('device');tx.oncomplete=()=>{db.close();resolve(op.result);};tx.onerror=()=>{db.close();reject(tx.error);};};});}
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil((async()=>{
 let record;try{record=await pushDevice136();}catch{}
 const token=record?.token;const target=appPath+'?modo=app';
 const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
 const existing=windows.find(c=>{const u=new URL(c.url);return [path,appPath].includes(u.pathname)&&u.searchParams.get('modo')!=='central'&&(u.searchParams.get('modo')==='app'||!u.search)&&(!u.hash||!token||u.hash==='#'+token);});
 if(existing){await existing.focus();return;}await self.clients.openWindow(target);
})());});
