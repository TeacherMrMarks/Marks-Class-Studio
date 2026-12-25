import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {permanentApp280,testApp278,inviteApp278} from '../src/app-links-v278.ts';
import {APP_VERSION} from '../netlify/shared/app-version.mjs';
import {mobileHtml} from '../netlify/shared/scanner-mobile-v68.mjs';
const prod='https://marks-class-studio.netlify.app',preview='https://0123456789abcdef01234567--marks-class-studio.netlify.app';
test('new permanent address is same-origin, stable, independent of release and different from the old worker scope',()=>{
 for(const [current,configured] of [[prod,prod],[preview,prod],[preview,preview],[preview,'']])assert.equal(permanentApp280(current,configured),prod+'/aplicativo.html?modo=app');
 assert.equal(new URL(testApp278(preview,APP_VERSION,1)).pathname,'/aplicativo.html');
 assert.equal(new URL(inviteApp278(preview,APP_VERSION,'a'.repeat(64))).origin,preview);
 const manifest=JSON.parse(fs.readFileSync('public/manifest.webmanifest','utf8'));
 assert.equal(manifest.id,'/');assert.equal(manifest.scope,'/');assert.equal(manifest.start_url,'/aplicativo.html?modo=app');
 const admin=fs.readFileSync('src/scanner-v68.ts','utf8'),login=fs.readFileSync('src/mode-v141.ts','utf8'),access=fs.readFileSync('public/mobile-access-v142.js','utf8');
 assert.match(admin,/permanentApp280\(location.origin,__MKS_SITE_URL__\)/);assert.match(login,/canonicalApp230='\/aplicativo.html\?modo=app'/);assert.match(access,/appPath='\/aplicativo.html\?modo=app'/);assert.match(access,/mks-device-v142/);
 assert.doesNotMatch(access,/localStorage\.clear\(|indexedDB\.deleteDatabase/);
});
test('production build generates a full shell at both routes and embeds the deployed release into the worker',()=>{
 const copy=fs.readFileSync('scripts/copy-scanner-assets.mjs','utf8');
 assert.match(copy,/writeFileSync\('dist\/aplicativo.html',mobileHtml\)/);assert.match(copy,/replace\('__MKS_DEPLOY_RELEASE_280__',APP_VERSION\)/);
 const config=fs.readFileSync('netlify.toml','utf8');assert.match(config,/for = "\/aplicativo.html"[\s\S]*?Netlify-CDN-Cache-Control = "no-store"/);
 if(fs.existsSync('dist/aplicativo.html')){
  assert.equal(fs.readFileSync('dist/aplicativo.html','utf8'),mobileHtml);assert.equal(fs.readFileSync('dist/app.html','utf8'),mobileHtml);
  assert.match(fs.readFileSync('dist/weekly-sw-v127.js','utf8'),new RegExp("const built='"+APP_VERSION+"'"));
 }
});
test('even a worker registered with V259 URL installs and caches the deployed release; permanent URL is network-first and works offline after install',async()=>{
 const source=fs.readFileSync('public/weekly-sw-v127.js','utf8').replace('__MKS_DEPLOY_RELEASE_280__',APP_VERSION);
 const handlers={},maps=new Map(),requests=[],online={value:true},assets=['/mobile-access-v142.js?release='+APP_VERSION];
 const res=(s,type='text/html')=>new Response(s,{headers:{'content-type':type}});
 const caches={async open(n){if(!maps.has(n))maps.set(n,new Map());const m=maps.get(n);return {put:async(k,v)=>m.set(k,v.clone()),match:async k=>m.get(k)?.clone()};},keys:async()=>[...maps.keys()],delete:async k=>maps.delete(k)};
 maps.set('mks-weekly-shell-v259',new Map([['/app.html',res('<title>Marks Class Scanner V259</title>')]]));
 let activated=false;
 const ctx={URL,Response,caches,self:{location:{href:prod+'/weekly-sw-v127.js?release=V259',origin:prod},addEventListener:(k,f)=>handlers[k]=f,skipWaiting:async()=>{},clients:{claim:async()=>{activated=true;}}},fetch:async(req,options)=>{if(!online.value)throw Error('offline');const u=typeof req==='string'?req:new URL(req.url).pathname+new URL(req.url).search;requests.push([u,options?.cache]);if(u.includes('mobile-shell-manifest'))return res(JSON.stringify({release:APP_VERSION,assets}),'application/json');if(u.startsWith('/app.html')||u.startsWith('/aplicativo.html'))return res(mobileHtml);return res('script','application/javascript');}};
 vm.createContext(ctx);vm.runInContext(source,ctx);
 for(const key of ['install','activate']){let p;handlers[key]({waitUntil:x=>p=x});await p;}
 assert.equal(activated,true);const current=maps.get('mks-weekly-shell-'+APP_VERSION.toLowerCase());assert.ok(current.has('/app.html'));assert.ok(current.has('/aplicativo.html'));
 async function nav(url){let p;handlers.fetch({request:{method:'GET',url:prod+url,mode:'navigate'},respondWith:x=>p=x});return await p;}
 const result=await nav('/aplicativo.html?modo=app&_mks_retry=123');assert.match(await result.text(),new RegExp('Marks Class Scanner '+APP_VERSION+'</title>'));assert.deepEqual(requests.at(-1),['/aplicativo.html?modo=app&_mks_retry=123','no-store']);
 online.value=false;for(const url of ['/aplicativo.html?modo=app','/app.html?modo=app'])assert.match(await (await nav(url)).text(),new RegExp('Marks Class Scanner '+APP_VERSION+'</title>'));
});

test('old access records are collapsed, only latest valid invite is presented and history still supports management',()=>{
 const s=fs.readFileSync('src/scanner-v68.ts','utf8');
 assert.match(s,/Gerenciar dispositivos autorizados/);
 assert.match(s,/const latest=all.filter\(x=>x.invitation&&!x.revoked[\s\S]*?\.sort\(\(a,b\)=>Date.parse\(b.createdAt\)-Date.parse\(a.createdAt\)\)\[0\]/);
 assert.match(s,/const recent=latest\?readLink\(latest.id\):''/);
 assert.doesNotMatch(s,/row.append\(copyBtn\)/);
 assert.match(s,/for\(const x of all\)\{\s*if\(x.invitation\)continue/);
 assert.match(s,/x.id!==latest\?\.id[\s\S]*?localStorage.removeItem\(linkKey\(x.id\)\)/);
 assert.match(s,/admin\('revoke',\{id:x.id\}\)/);
});
