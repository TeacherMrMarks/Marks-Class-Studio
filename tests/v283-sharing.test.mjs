import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {randomBytes,createHash} from 'node:crypto';
function harness(){
 const maps=new Map();let version=0;
 const getStore=({name})=>{if(!maps.has(name))maps.set(name,new Map());const map=maps.get(name);return {async get(k){return map.has(k)?structuredClone(map.get(k).data):null;},async getWithMetadata(k){return map.has(k)?structuredClone(map.get(k)):null;},async setJSON(k,data,opts={}){const old=map.get(k);if(opts.onlyIfNew&&old||opts.onlyIfMatch!==undefined&&opts.onlyIfMatch!==old?.etag)return {modified:false};const etag=String(++version);map.set(k,{data:structuredClone(data),etag});return {modified:true,etag};},async *list({prefix}){yield {blobs:[...map.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key}))}}};};
 const src=fs.readFileSync('netlify/shared/sharing-v283.mjs','utf8').replace(/^import .*;$/gm,'').replace(/export const sharing(Owner|Guest)283/g,'globalThis.sharing$1283');
 const ctx={getStore,randomBytes,createHash,Response,Date,structuredClone};vm.createContext(ctx);vm.runInContext(src,ctx);
 const run=async(role,op,args={})=>{const r=await ctx['sharing'+role+'283']({op,...args});return {status:r.status,...await r.json()};};
 return {owner:(op,b)=>run('Owner',op,b),guest:(op,b)=>run('Guest',op,b),getStore};
}
test('student identity checked, authorship enforced and duplicate retry idempotent',async()=>{
 const {owner,guest}=harness(),{doc}=await owner('doc-create',{title:'Projeto'});
 const a=await owner('doc-add',{id:doc.id,name:'Ana',phone:'38999990001'}),b=await owner('doc-add',{id:doc.id,name:'Beto',phone:'38999990002'});
 const creds={id:doc.id,phone:'38999990001',code:a.code},other={id:doc.id,phone:'38999990002',code:b.code},block=randomBytes(24).toString('hex');
 assert.equal((await guest('doc-poll',{...creds,code:b.code})).status,403);
 assert.equal((await guest('doc-edit',{...creds,block,text:'Olá',revision:0})).status,200);
 assert.equal((await guest('doc-edit',{...other,block,text:'Apagar',revision:1})).status,403);
 assert.equal((await guest('doc-edit',{...creds,block,text:'Olá',revision:0})).doc.blocks.length,1);
 const p=(await owner('doc-poll',{id:doc.id})).doc.participants[0];
 await owner('doc-allow',{id:doc.id,participant:p.id,allowed:false});
 assert.equal((await guest('doc-edit',{...creds,block,text:'x',revision:1})).status,403);
 assert.equal((await owner('doc-poll',{id:doc.id})).doc.blocks[0].text,'Olá');
});
test('guest cannot manage rooms; ten total admitted and vacancy requires admission',async()=>{
 const {owner,guest}=harness();const {room}=await owner('room-create',{title:'Teste',minutes:60});const id=room.id;
 assert.equal((await guest('room-create',{title:'x',minutes:60})).status,403);
 const requests=[];for(let i=0;i<10;i++)requests.push(await guest('room-request',{id,name:'Aluno '+i}));
 assert.equal((await guest('room-chat',{id,member:requests[0].member,token:requests[0].token,text:'x'})).status,403);
 for(let i=0;i<9;i++)assert.equal((await owner('room-admit',{id,member:requests[i].member,allow:true})).status,200);
 assert.equal((await owner('room-admit',{id,member:requests[9].member,allow:true})).status,409);
 await guest('room-leave',{id,member:requests[0].member,token:requests[0].token});
 assert.equal((await guest('room-poll',{id,member:requests[9].member,token:requests[9].token})).room.status,'waiting');
 assert.equal((await owner('room-admit',{id,member:requests[9].member,allow:true})).room.memberCount,10);
});
test('playlist capability only exposes its published tracks and online revocation works',async()=>{
 const {owner,guest,getStore}=harness(),audio=getStore({name:'mks-audio-v182'}),p='11111111-1111-4111-8111-111111111111',t='22222222-2222-4222-8222-222222222222';await audio.setJSON('playlist185/'+p,{id:p,name:'Originais',ids:[t]});await audio.setJSON('meta/'+t,{id:t,name:'Original',type:'audio/mpeg',size:1,duration:1});
 assert.equal((await owner('music-create',{playlist:p})).status,400);const {item}=await owner('music-create',{playlist:p,rights:true});assert.equal((await guest('music-info',{id:item.id})).item.tracks[0].id,t);assert.equal((await guest('music-read',{id:item.id,track:p,index:0})).status,404);await owner('music-revoke',{id:item.id});assert.equal((await guest('music-info',{id:item.id})).status,404);
});
test('public route cannot access ownership operations; mobile shell exposes new modules without changing permanent URL',async()=>{
 const {guest}=harness();
 for(const op of ['doc-list','doc-add','music-create','music-list','room-list','room-record','room-admit'])assert.equal((await guest(op,{})).status,403);
 const code=fs.readFileSync('netlify/functions/scanner-v68.mts','utf8');
 const gate=code.indexOf('else{const denied=await authorize(req);if(denied)return denied;}');
 assert.ok(gate>=0&&code.indexOf("if(['sharing-v283','mobile-sharing-v283']")>gate);
 const html=fs.readFileSync('dist/aplicativo.html','utf8');
 assert.match(html,/sharing-v283\/owner\.js\?release=V283/);
 const css=fs.readFileSync('public/sharing-v283/ui.css','utf8');
 assert.match(css,/#home126:has\(#connect244Menu\) #remote236Menu\{display:none!important\}/);
});
