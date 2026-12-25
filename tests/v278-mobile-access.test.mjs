import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {permanentApp278,testApp278,inviteApp278,storedInvite278} from '../src/app-links-v278.ts';
import {APP_VERSION} from '../netlify/shared/app-version.mjs';
import {mobileHtml} from '../netlify/shared/scanner-mobile-v68.mjs';
const prod='https://marks-class-studio.netlify.app',preview='https://0123456789abcdef01234567--marks-class-studio.netlify.app',secret='a'.repeat(64);
test('permanent QR stays on the published origin, test QR follows exact deploy and release',()=>{
 assert.equal(permanentApp278(preview,prod),prod+'/app.html?modo=app');
 assert.equal(permanentApp278(preview,preview),prod+'/app.html?modo=app');
 assert.equal(testApp278(preview,APP_VERSION,1),preview+'/aplicativo.html?modo=app&_mks_refresh='+APP_VERSION+'-1');
 assert.equal(new URL(inviteApp278(preview,APP_VERSION,secret)).hash,'#'+secret);
 assert.equal(new URL(inviteApp278(preview,APP_VERSION,secret)).origin,preview);
 assert.throws(()=>inviteApp278(preview,APP_VERSION,'bad'));
 assert.equal(storedInvite278(inviteApp278(preview,APP_VERSION,secret),prod),'');
 assert.equal(storedInvite278(preview+'/.netlify/functions/scanner-v68#'+secret,preview),preview+'/.netlify/functions/scanner-v68#'+secret);
});
test('generated app has one release across scripts/styles and a startup diagnostic before app scripts',()=>{
 const refs=[...mobileHtml.matchAll(/(?:src|href)="(\/[^"]+\?release=V\d+)"/g)].map(m=>m[1]);
 assert.ok(refs.length>30);assert.ok(refs.every(x=>x.endsWith('release='+APP_VERSION)));
 assert.match(mobileHtml,new RegExp('Marks Class Scanner '+APP_VERSION+'</title>'));
 assert.ok(mobileHtml.indexOf('/mobile-startup-v278.js')<mobileHtml.indexOf('/mobile-access-v142.js'));
});
test('mobile authorization keeps the same token storage keys and validates current server version',()=>{
 const s=fs.readFileSync('public/mobile-access-v142.js','utf8');
 assert.match(s,/mks-device-v142/);assert.match(s,/mks-invite143/);assert.match(s,/j.version!==release/);
 assert.doesNotMatch(s,/localStorage\.clear\(|indexedDB\.deleteDatabase/);
 const admin=fs.readFileSync('src/scanner-v68.ts','utf8');
 assert.match(admin,/invitation:true/);assert.match(admin,/inviteApp278\(location.origin,APP_VERSION,j.token\)/);
});
const worker=fs.readFileSync('public/weekly-sw-v127.js','utf8');
function simulation({bad=false,wrong=false}={}){
 const handlers={},store=new Map(),offline={value:false},assets=['/mobile-access-v142.js?release='+APP_VERSION,'/mobile-compact-v174.css?release='+APP_VERSION];
 const response=(text,type='text/html')=>new Response(text,{headers:{'content-type':type}});
 const shell=mobileHtml;
 const caches={async open(n){if(!store.has(n))store.set(n,new Map());const m=store.get(n);return {put:async(k,v)=>m.set(k,v.clone()),match:async k=>m.get(k)?.clone()};},keys:async()=>[...store.keys()],delete:async k=>store.delete(k)};
 let skipped=false,claimed=false;
 const ctx={URL,Response,caches,self:{location:{href:prod+'/weekly-sw-v127.js?release='+APP_VERSION,origin:prod},addEventListener:(k,fn)=>handlers[k]=fn,skipWaiting:async()=>{skipped=true;},clients:{claim:async()=>{claimed=true;}}},fetch:async req=>{
  if(offline.value)throw Error('offline');const u=typeof req==='string'?req:new URL(req.url).pathname+new URL(req.url).search;
  if(u.includes('mobile-shell-manifest'))return response(JSON.stringify({release:wrong?'V1':APP_VERSION,assets}),'application/json');
  if(u.startsWith('/app.html'))return response(shell);
  if(bad)return response('<html>fallback</html>');
  return response('asset',u.includes('.css?')?'text/css':'application/javascript');
 }};
 vm.createContext(ctx);vm.runInContext(worker,ctx);
 return {handlers,store,offline,assets,skipped:()=>skipped,claimed:()=>claimed,
  async trigger(k){let p;handlers[k]({waitUntil:x=>{p=x;}});return p;},
  async get(url,mode='navigate'){let p;handlers.fetch({request:{method:'GET',url:prod+url,mode},respondWith:x=>p=x});return p;}
 };
}
test('new worker verifies version and MIME before activation, rejects fallback HTML',async()=>{
 const bad=simulation({bad:true});await assert.rejects(bad.trigger('install'),/Arquivo inválido/);assert.equal(bad.skipped(),false);
 const wrong=simulation({wrong:true});await assert.rejects(wrong.trigger('install'),/Versão móvel diferente/);assert.equal(wrong.skipped(),false);
});
test('worker caches exact current public shell/assets, maintains offline launch and rejects a different test version',async()=>{
 const s=simulation();await s.trigger('install');assert.equal(s.skipped(),true);await s.trigger('activate');assert.equal(s.claimed(),true);
 const cache=s.store.get('mks-weekly-shell-'+APP_VERSION.toLowerCase());assert.ok(cache.has('/app.html'));assert.ok(cache.has(s.assets[0]));assert.ok(![...cache.keys()].some(k=>k.includes('token')));
 const online=await s.get('/app.html?modo=app&_mks_refresh='+APP_VERSION+'-1');assert.equal(online.status,200);
 const mismatch=await s.get('/app.html?modo=app&_mks_refresh=V1-1');assert.equal(mismatch.status,409);
 s.offline.value=true;const page=await s.get('/app.html?modo=app');assert.match(await page.text(),/id="home126"/);
 const js=await s.get(s.assets[0],'cors');assert.equal(await js.text(),'asset');
 const invalid=await s.get('/app.html?modo=app&_mks_refresh=V1-1');assert.equal(invalid.status,503);
});
