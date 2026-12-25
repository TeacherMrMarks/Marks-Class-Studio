import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {testApp278,inviteApp278,storedInvite278,permanentApp280} from '../src/app-links-v278.ts';
import {APP_VERSION} from '../netlify/shared/app-version.mjs';
import {mobileHtml} from '../netlify/shared/scanner-mobile-v68.mjs';
const prod='https://marks-class-studio.netlify.app',preview='https://0123456789abcdef01234567--marks-class-studio.netlify.app',secret='a'.repeat(64);
test('permanent link is stable; test/private invite use canonical app route on exact origin; legacy invitations still recognized',()=>{
 assert.equal(permanentApp280(preview,prod),prod+'/aplicativo.html?modo=app');
 const testURL=new URL(testApp278(preview,APP_VERSION,1));assert.equal(testURL.origin,preview);assert.equal(testURL.pathname,'/aplicativo.html');assert.equal(testURL.searchParams.get('_mks_refresh'),APP_VERSION+'-1');
 const invite=inviteApp278(preview,APP_VERSION,secret);assert.equal(new URL(invite).pathname,'/aplicativo.html');assert.equal(new URL(invite).hash,'#'+secret);assert.equal(storedInvite278(invite,preview),invite);assert.equal(storedInvite278(invite,prod),'');
 const legacy=preview+'/app.html?modo=app#'+secret;assert.equal(storedInvite278(legacy,preview),legacy);
});
const code=fs.readFileSync('public/mobile-access-v142.js','utf8');
const key='mks-device-v142';
async function guardScenario(response,{href=prod+'/aplicativo.html?modo=app',online=true}={}){
 const local=new Map([[key,secret]]),session=new Map([[key,secret]]),moves=[],main={inert:false};
 const storage=m=>({getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)});
 let address=new URL(href),guard;
 const loc={get href(){return address.href},get origin(){return address.origin},get pathname(){return address.pathname},get search(){return address.search},get hash(){return address.hash},replace:u=>moves.push(u),reload:()=>moves.push('reload')};
 const doc={querySelector:q=>q==='main'?main:{content:APP_VERSION},createElement:()=>({style:{},setAttribute(){},append(){},remove(){this.removed=true;}}),body:{append:g=>guard=g}};
 const ctx={URL,URLSearchParams,AbortSignal,location:loc,history:{replaceState:(a,b,u)=>address=new URL(u,address)},navigator:{onLine:online},document:doc,localStorage:storage(local),sessionStorage:storage(session),window:{addEventListener(){}},fetch:async()=>response};
 vm.createContext(ctx);vm.runInContext(code,ctx);await new Promise(r=>setImmediate(r));return {local,session,moves,main,guard};
}
test('Netlify HTML denials do not revoke or clear saved device authorization',async()=>{
 for(const status of [401,403,200]){
 const r=await guardScenario(new Response('<html>This site is private</html>',{status,headers:{'content-type':'text/html'}}));
 assert.equal(r.local.get(key),secret);assert.equal(r.session.get(key),secret);assert.equal(r.local.get('mks-app-locked143'),undefined);assert.deepEqual(r.moves,[]);assert.equal(r.main.inert,true);assert.match(r.guard.textContent,/Netlify/);
 }
});
test('real scanner denial still requires authorization; offline preserves access',async()=>{
 const denied=await guardScenario(Response.json({ok:false,error:'Acesso revogado ou inválido.'},{status:401}));assert.equal(denied.local.get(key),undefined);assert.equal(denied.local.get('mks-app-locked143'),'1');assert.equal(denied.local.get('mks-device-candidate143'),secret);assert.equal(denied.moves[0],'/?modo=acesso&entrar=app');
 const offline=await guardScenario(null,{online:false});assert.equal(offline.local.get(key),secret);assert.equal(offline.main.inert,false);
});
test('version mismatch in permanent address attempts a single fresh navigation; test link never silently switches release',async()=>{
 const newer='V'+(Number(APP_VERSION.slice(1))+1),answer=()=>Response.json({ok:true,version:newer});
 const first=await guardScenario(answer());assert.equal(first.moves.length,1);const retry=new URL(first.moves[0]);assert.equal(retry.pathname,'/aplicativo.html');assert.ok(retry.searchParams.has('_mks_retry'));assert.equal(first.local.get(key),secret);
 const repeated=await guardScenario(answer(),{href:retry.href});assert.deepEqual(repeated.moves,[]);assert.match(repeated.guard.textContent,/Versão diferente/);
 const pinned=await guardScenario(answer(),{href:testApp278(preview,APP_VERSION,1)});assert.deepEqual(pinned.moves,[]);assert.equal(pinned.local.get(key),secret);
});
test('online private response or older shell is not replaced by stale offline cache',async()=>{
 const handlers={},maps=new Map();let mode='normal';
 const html=(s,status=200)=>new Response(s,{status,headers:{'content-type':'text/html'}});
 const caches={async open(n){if(!maps.has(n))maps.set(n,new Map());const m=maps.get(n);return {match:async k=>m.get(k)?.clone(),put:async(k,v)=>m.set(k,v.clone())};},keys:async()=>[...maps.keys()]};
 maps.set('mks-weekly-shell-'+APP_VERSION.toLowerCase(),new Map([['/aplicativo.html',html(mobileHtml)]]));
 const ctx={URL,Response,caches,self:{location:{href:prod+'/weekly-sw-v127.js?release='+APP_VERSION,origin:prod},addEventListener:(k,f)=>handlers[k]=f},fetch:async()=>{if(mode==='offline')throw Error('offline');if(mode==='private')return html('This site is private',403);if(mode==='private200')return html('This site is private');if(mode==='old')return html(mobileHtml.replace('Marks Class Scanner '+APP_VERSION+'</title>','Marks Class Scanner V260</title>'));return html(mobileHtml);}};
 vm.createContext(ctx);vm.runInContext(fs.readFileSync('public/weekly-sw-v127.js','utf8'),ctx);
 async function navigate(){let p;handlers.fetch({request:{method:'GET',url:prod+'/aplicativo.html?modo=app',mode:'navigate'},respondWith:x=>p=x});return await p;}
 for(const m of ['private','private200']){mode=m;assert.match(await (await navigate()).text(),/This site is private/);}
 mode='old';const old=await navigate();assert.equal(old.status,503);assert.doesNotMatch(await old.text(),/id="home126"/);
 mode='offline';assert.match(await (await navigate()).text(),/id="home126"/);
 mode='normal';assert.match(await (await navigate()).text(),/id="home126"/);
});
