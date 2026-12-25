// V278 — public shell only; no credentials, POSTs or private response caching.
const requested=new URL(self.location.href).searchParams.get('release');
const built='__MKS_DEPLOY_RELEASE_280__';
const RELEASE=/^V[1-9]\d*$/.test(built)?built:requested;
if(!/^V[1-9]\d*$/.test(RELEASE||''))throw Error('Versão do aplicativo ausente.');
const CACHE='mks-weekly-shell-'+RELEASE.toLowerCase();
const path='/.netlify/functions/scanner-v68',appPath='/app.html',permanentPath='/aplicativo.html',manifest='/mobile-shell-manifest-v278.json';
let allowed;
async function assets278(){
 if(allowed)return allowed;
 const c=await caches.open(CACHE),m=await c.match(manifest);
 allowed=new Set(m?(await m.json()).assets:[]);return allowed;
}
function trustedAsset278(url){return typeof url==='string'&&url.startsWith('/')&&!url.startsWith('//')&&!url.startsWith('/.netlify/')&&!url.includes('..');}
function typeOk278(response,url){
 if(!response.ok)return false;
 const type=response.headers.get('content-type')||'';
 if(/\.m?js(?:\?|$)/.test(url))return /javascript|ecmascript/.test(type);
 if(/\.css(?:\?|$)/.test(url))return type.includes('text/css');
 return !type.includes('text/html');
}
async function shell278(response){return response.ok&&response.headers.get('content-type')?.includes('text/html')&&(await response.clone().text()).includes('Marks Class Scanner '+RELEASE+'</title>');}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const response=await fetch(manifest,{cache:'no-store'});if(!response.ok)throw Error('Manifesto móvel indisponível');
 const data=await response.clone().json();if(data.release!==RELEASE||!Array.isArray(data.assets)||!data.assets.every(trustedAsset278))throw Error('Versão móvel diferente');
 const shell=await fetch(appPath,{cache:'no-store'});if(!await shell278(shell))throw Error('Shell da versão indisponível');
 // Validate first: Netlify can return the central HTML with HTTP 200 for a missing script.
 const entries=await Promise.all(data.assets.map(async url=>{const res=await fetch(url,{cache:'reload'});if(!typeOk278(res,url))throw Error('Arquivo inválido: '+url);return [url,res];}));
 const c=await caches.open(CACHE);await Promise.all(entries.map(([url,res])=>c.put(url,res)));await c.put(appPath,shell.clone());await c.put(permanentPath,shell.clone());await c.put(path,shell);await c.put(manifest,response);await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 // Keep one prior public shell for tabs that were already open. Never touch IndexedDB/storage.
 const older=(await caches.keys()).filter(key=>/^mks-weekly-shell-v\d+$/.test(key)&&key!==CACHE).sort((a,b)=>Number(b.split('v').pop())-Number(a.split('v').pop()));
 for(const key of older.slice(1))await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==self.location.origin)return;
 if(r.mode==='navigate'&&[path,appPath,permanentPath].includes(u.pathname)&&(!u.search||[...u.searchParams.keys()].every(k=>k==='_mks_refresh'||k==='_mks_retry'||k==='modo'&&['acesso','app'].includes(u.searchParams.get('modo'))))){
  e.respondWith((async()=>{
   const expected=(u.searchParams.get('_mks_refresh')||'').match(/^(V\d+)-/)?.[1];
   let res;
   try{res=await fetch(r,{cache:'no-store'});}
   catch{
    if(expected&&expected!==RELEASE)return new Response('Versão de teste não disponível offline. Conecte-se à internet e tente novamente.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
    const c=await caches.open(CACHE);return await c.match(u.pathname)||await c.match(appPath)||Response.error();
   }
   // An online access denial is not an offline condition. Do not hide the Netlify login behind old cached HTML.
   if(!res.ok||res.redirected)return res;
   if(res.headers.get('content-type')?.includes('text/html')){
    const html=await res.clone().text(),actual=html.match(/Marks Class Scanner (V[1-9]\d*)<\/title>/)?.[1];
    if(html.includes('id="home126"')&&actual&&(!expected||expected===actual)&&Number(actual.slice(1))>=Number(RELEASE.slice(1)))return res;
    if(/This site is private|Sign in to Netlify/i.test(html))return res;
   }
   return new Response(expected?'Versão de teste indisponível neste endereço. Abra o Permalink correto no Safari e tente novamente.':'A publicação não retornou a versão correta do aplicativo. Abra o endereço permanente novamente pelo Safari. Seus dados não foram apagados.',{status:expected?409:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});
  })());return;
 }
 if(u.pathname.startsWith('/.netlify/'))return;
 e.respondWith((async()=>{
  const key=u.pathname+u.search,set=await assets278();
  if(set.has(key)){const c=await caches.open(CACHE);const cached=await c.match(key);if(cached)return cached;const res=await fetch(r,{cache:'no-store'});return typeOk278(res,key)?res:Response.error();}
  // A newly published shell may be controlled momentarily by an old worker.
  // Prefer exact old-release cached assets only; do not substitute another release.
  if(/^V\d+$/.test(u.searchParams.get('release')||'')){
   const name='mks-weekly-shell-'+u.searchParams.get('release').toLowerCase();
   if((await caches.keys()).includes(name)){const hit=await (await caches.open(name)).match(key);if(hit)return hit;}
  }
  return fetch(r);
 })());
});

// V136: Web Push uses the system notification API, including on a locked iPhone.
self.addEventListener('push',event=>event.waitUntil((async()=>{
 let data={};try{data=event.data?.json()||{};}catch{}
 const title=typeof data.title==='string'?data.title.slice(0,100):'Marks Class Studio';
 const body=typeof data.body==='string'?data.body.slice(0,700):'Você tem um lembrete escolar.';
 const tag=typeof data.tag==='string'?data.tag.slice(0,120):'mcs-reminder';
 const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
 // The local red alert handles sound while the app is visible; do not intentionally ring twice.
 const visible=data.kind!=='test'&&windows.some(c=>[path,appPath,permanentPath].includes(new URL(c.url).pathname)&&new URL(c.url).searchParams.get('modo')!=='central'&&c.visibilityState==='visible');
 await self.registration.showNotification(title,{body,tag,icon:'/mks-v174-192.png',badge:'/mks-v174-192.png',silent:visible&&!/iPad|iPhone|iPod/.test(self.navigator.userAgent),data:{kind:data.kind||''}});
})()));
function pushDevice136(){return new Promise((resolve,reject)=>{const req=indexedDB.open('mcs-push-device-v136',1);req.onupgradeneeded=()=>req.result.createObjectStore('settings');req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result,tx=db.transaction('settings','readonly'),op=tx.objectStore('settings').get('device');tx.oncomplete=()=>{db.close();resolve(op.result);};tx.onerror=()=>{db.close();reject(tx.error);};};});}
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil((async()=>{
 let record;try{record=await pushDevice136();}catch{}
 const token=record?.token;const target=permanentPath+'?modo=app';
 const windows=await self.clients.matchAll({type:'window',includeUncontrolled:true});
 const existing=windows.find(c=>{const u=new URL(c.url);return [path,appPath,permanentPath].includes(u.pathname)&&u.searchParams.get('modo')!=='central'&&(u.searchParams.get('modo')==='app'||!u.search)&&(!u.hash||!token||u.hash==='#'+token);});
 if(existing){await existing.focus();return;}await self.clients.openWindow(target);
})());});
