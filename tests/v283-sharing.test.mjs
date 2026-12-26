import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {randomBytes,createHash} from 'node:crypto';
function harness(){
 const maps=new Map();let version=0;
 const getStore=({name})=>{if(!maps.has(name))maps.set(name,new Map());const map=maps.get(name);return {async get(k){return map.has(k)?structuredClone(map.get(k).data):null;},async getWithMetadata(k){return map.has(k)?structuredClone(map.get(k)):null;},async setJSON(k,data,opts={}){const old=map.get(k);if(opts.onlyIfNew&&old||opts.onlyIfMatch!==undefined&&opts.onlyIfMatch!==old?.etag)return {modified:false};const etag=String(++version);map.set(k,{data:structuredClone(data),etag});return {modified:true,etag};},async delete(k){map.delete(k);},async *list({prefix}){yield {blobs:[...map.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key}))}}};};
 const src=fs.readFileSync('netlify/shared/sharing-v283.mjs','utf8').replace(/^import .*;$/gm,'').replace(/export const sharing(Owner|Guest)283/g,'globalThis.sharing$1283');
 const ctx={getStore,randomBytes,createHash,Response,Date,structuredClone,Buffer};vm.createContext(ctx);vm.runInContext(src,ctx);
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
 assert.match(html,/sharing-v283\/owner\.js\?release=V286/);
 const css=fs.readFileSync('public/sharing-v283/ui.css','utf8');
 assert.match(css,/#home126:has\(#connect244Menu\) #remote236Menu\{display:none!important\}/);
});

test('V284 lobby time starts only by host; guest sees title but no list or chat before admission',async()=>{
 const {owner,guest}=harness();const {room}=await owner('room-create',{title:'Aula de inglês',minutes:20});const id=room.id;
 assert.equal(room.started,false);assert.equal(room.expires,null);
 const info=await guest('room-info',{id});assert.equal(info.title,'Aula de inglês');assert.equal(info.members,undefined);
 const a=await guest('room-request',{id,name:'Aluno'});const creds={id,member:a.member,token:a.token};
 assert.equal((await guest('room-start',creds)).status,403);
 assert.equal((await owner('room-admit',{id,member:a.member,allow:true})).room.started,false);
 assert.equal((await guest('room-present-start',{...creds,mode:'screen'})).status,409);
 const began=(await owner('room-start',{id})).room;assert.equal(began.started,true);assert.ok(began.expires-Date.now()>1199000);
 const again=(await owner('room-start',{id})).room;assert.equal(again.expires,began.expires);
});
test('V284 teacher moderation cannot be overwritten by outdated guest state; guest can voluntarily re-enable',async()=>{
 const {owner,guest}=harness();const {room}=await owner('room-create',{title:'Aula',minutes:15});const id=room.id;
 const a=await guest('room-request',{id,name:'Aluno'});const creds={id,member:a.member,token:a.token};
 await owner('room-admit',{id,member:a.member,allow:true});await guest('room-status',{...creds,control:0,mic:true,cam:true});
 const off=(await owner('room-camera-off',{id,member:a.member})).room.members[0];assert.equal(off.cam,false);assert.equal(off.mic,true);
 const stale=(await guest('room-status',{...creds,control:0,cam:true})).room.members[0];assert.equal(stale.cam,false);
 const on=(await guest('room-status',{...creds,control:off.control,cam:true})).room.members[0];assert.equal(on.cam,true);
 assert.equal((await guest('room-mute',creds)).status,403);
});
test('V284 file presentation from admitted guest available to all admitted participants, private and revocable',async()=>{
 const {owner,guest}=harness();const {room}=await owner('room-create',{title:'Aula',minutes:15});const id=room.id;
 const a=await guest('room-request',{id,name:'Aluno'}),b=await guest('room-request',{id,name:'Outro'});const ca={id,member:a.member,token:a.token},cb={id,member:b.member,token:b.token};
 await owner('room-admit',{id,member:a.member,allow:true});await owner('room-start',{id});
 const p=(await guest('room-present-start',{...ca,mode:'file',type:'image/png',size:3,title:'foto'})).room.presentation;const presentation=p.id;
 assert.equal((await guest('room-present-ready',{...ca,presentation})).status,409);
 assert.equal((await guest('room-file-put',{...ca,presentation,index:0,data:'AQID'})).status,200);
 assert.equal((await guest('room-present-ready',{...ca,presentation})).room.presentation.ready,true);
 assert.equal((await guest('room-file-get',{...cb,presentation,index:0})).status,403);
 assert.equal((await owner('room-file-get',{id,presentation,index:0})).data,'AQID');
 await owner('room-admit',{id,member:b.member,allow:true});assert.equal((await guest('room-file-get',{...cb,presentation,index:0})).data,'AQID');
 assert.equal((await guest('room-present-stop',{...cb,presentation})).status,403);
 await owner('room-present-stop',{id,presentation});assert.equal((await guest('room-file-get',{...ca,presentation,index:0})).status,404);
 assert.equal((await owner('room-poll',{id})).room.presentation,null);
});
test('V284 chat clearing is host-only and persists after closure',async()=>{
 const {owner,guest}=harness();const {room}=await owner('room-create',{title:'Aula',minutes:15});const id=room.id;
 const a=await guest('room-request',{id,name:'Aluno'}),creds={id,member:a.member,token:a.token};await owner('room-admit',{id,member:a.member,allow:true});
 await guest('room-chat',{...creds,text:'Olá'});assert.equal((await guest('room-chat-clear',creds)).status,403);
 await owner('room-leave',{id});assert.equal((await owner('room-poll',{id})).room.messages.length,1);
 await owner('room-chat-clear',{id});assert.equal((await owner('room-poll',{id})).room.messages.length,0);
});

test('V284 recording fit preserves portrait and landscape aspect ratios',()=>{
 const code=fs.readFileSync('public/sharing-v283/meet.js','utf8');
 const fn=code.match(/function fitRect\([^\n]+/)[0];const fit=vm.runInNewContext(fn+';fitRect');
 const p=fit(360,640,0,0,480,518),l=fit(1920,1080,0,0,480,518);
 assert.ok(Math.abs(p[2]/p[3]-360/640)<1e-9);assert.ok(Math.abs(l[2]/l[3]-1920/1080)<1e-9);
 assert.ok(p[0]>0&&p[1]>=0&&p[2]<=480&&p[3]<=518);
 assert.match(code,/ctx.drawImage\(v,\.\.\.fitRect/);
});
test('V284 invites use scoped named landing route; permanent shell path untouched',()=>{
 const common=fs.readFileSync('public/sharing-v283/common.js','utf8'),cfg=fs.readFileSync('netlify.toml','utf8'),fn=fs.readFileSync('netlify/functions/sharing-invite-v284.mts','utf8');
 const context={window:{},location:{origin:'https://example.netlify.app'}};vm.createContext(context);vm.runInContext(common,context);
 const {invitation,shareLink}=context.window.MKS283;
 assert.match(invitation('music','Minha seleção',shareLink('music','123')),/Playlist: Minha seleção/);
 assert.match(invitation('meet','Aula 1',shareLink('meet','123')),/Reunião: Aula 1/);
 assert.match(cfg,/from = "\/sharing-v283\/invite"/);assert.match(fn,/og:title/);assert.match(fn,/esc\(title\)/);
});

test('V285 deletes only closed rooms, including residual presentation data; guest cannot delete',async()=>{
 const {owner,guest,getStore}=harness();
 const closed=(await owner('room-create',{title:'Teste antigo',minutes:15})).room,live=(await owner('room-create',{title:'Sala aberta',minutes:15})).room;
 const doc=(await owner('doc-create',{title:'Documento preservado'})).doc;
 const store=getStore({name:'marks-sharing-v283'}),file='presentation/'+closed.id+'/old/0',unrelated='presentation/'+live.id+'/active/0';
 await store.setJSON(file,{data:'AQID'});await store.setJSON(unrelated,{data:'AQID'});
 await owner('room-leave',{id:closed.id});
 assert.equal((await guest('room-delete',{ids:[closed.id]})).status,403);
 const result=await owner('room-delete',{ids:[closed.id,live.id,closed.id]});assert.deepEqual(result.removed,[closed.id]);assert.equal(result.failed[0].id,live.id);
 assert.equal(await store.get(file),null);assert.ok(await store.get(unrelated));assert.equal((await owner('room-poll',{id:closed.id})).status,404);
 assert.equal((await owner('room-list')).items.length,1);assert.equal((await owner('doc-poll',{id:doc.id})).status,200);
 assert.equal((await owner('room-delete',{ids:[closed.id]})).removed[0],closed.id);
 assert.equal((await owner('room-delete',{ids:['bad']})).status,400);
});
test('V285 can delete a closed batch without changing existing guest invite paths',async()=>{
 const {owner,guest}=harness(),ids=[];
 for(let i=0;i<3;i++){const r=(await owner('room-create',{title:'Teste '+i,minutes:15})).room;ids.push(r.id);await owner('room-leave',{id:r.id});}
 assert.equal((await owner('room-delete',{ids})).removed.length,3);
 assert.equal((await owner('room-list')).items.length,0);
 assert.equal((await guest('room-info',{id:ids[0]})).status,404);
 const html=fs.readFileSync('public/sharing-v283/owner.js','utf8');
 assert.match(html,/Excluir selecionadas/);assert.match(html,/Limpar encerradas/);assert.match(html,/As gravações salvas serão mantidas/);
});
test('V285 shared playlist row plays, pauses, resumes and advances with visible icon state',async()=>{
 class Elem{constructor(tag,text='',cls=''){this.tagName=tag.toUpperCase();this.textContent=text;this.className=cls;this.children=[];this.attrs={};this.events={};this.classes=new Set(cls.split(' '));this.classList={toggle:(k,v)=>{if(v)this.classes.add(k);else this.classes.delete(k);}};this.paused=true;this.ended=false;}
 append(...xs){this.children.push(...xs)}replaceChildren(...xs){this.children=xs}setAttribute(k,v){this.attrs[k]=v}removeAttribute(k){delete this.attrs[k]}addEventListener(k,fn){this.events[k]=fn}async play(){this.paused=false;this.ended=false;this.events.play?.()}pause(){this.paused=true;this.events.pause?.()}}
 const root=new Elem('main'),E=(tag,text,cls)=>new Elem(tag,text,cls),B=(text,fn,cls)=>Object.assign(E('button',text,cls),{onclick:fn});
 let reads=0;const audio=new ArrayBuffer(1),item={id:'a',title:'Faixas de teste',tracks:[{id:'a',name:'Faixa 1',size:1,type:'audio/test',duration:1},{id:'b',name:'Faixa 2',size:1,type:'audio/test',duration:1},{id:'c',name:'Faixa 3',size:1,type:'audio/test',duration:1}]};
 const context={root,E,B,api:async(op)=>op==='music-info'?{item}:(reads++,audio),db:async()=>null,key:'test',title:(a,b)=>E('h1',a),fmt:x=>String(x||0),navigator:{onLine:true},document:{title:''},Blob,URL:{createObjectURL:()=>String(reads),revokeObjectURL(){}}};vm.createContext(context);
 const source=fs.readFileSync('public/sharing-v283/guest.js','utf8'),music=source.slice(source.indexOf('async function music(){'),source.indexOf('async function doc(){'));
 await vm.runInContext(music+';music()',context);
 const list=root.children.find(e=>e.className==='mks283-tracks'),player=root.children.find(e=>e.tagName==='AUDIO'),[a,b,c]=list.children,ico=row=>row.children.at(-1).textContent;
 assert.equal(ico(a),'▶');assert.equal(ico(b),'▶');await b.onclick();assert.equal(ico(b),'❚❚');assert.equal(b.classes.has('active'),true);assert.equal(reads,1);
 await b.onclick();assert.equal(ico(b),'▶');assert.equal(player.paused,true);await b.onclick();assert.equal(ico(b),'❚❚');assert.equal(reads,1);
 player.ended=true;player.paused=true;player.events.ended();player.onended();await new Promise(r=>setTimeout(r,10));assert.equal(ico(c),'❚❚');assert.equal(c.classes.has('active'),true);assert.equal(reads,2);
});

test('V286 end call is a dedicated telephone icon, not fallback mic',()=>{
 const source=fs.readFileSync('public/sharing-v283/meet.js','utf8');
 const glyph=source.slice(source.indexOf('const glyph='),source.indexOf('function iconState'));
 const context={E:()=>({setAttribute(){},innerHTML:''})};vm.createContext(context);
 const result=vm.runInContext(glyph+';({end:icon("end").innerHTML,mic:icon("mic").innerHTML,mute:icon("micOff").innerHTML,phone:paths["phone-off"]})',context);
 assert.ok(result.end.includes(result.phone));assert.notEqual(result.end,result.mic);assert.match(result.mute,/M3 3l18 18/);
 assert.match(source,/endBtn=ib\('end',owner\?'Encerrar reunião':'Sair'/);
});
test('V286 portrait layout only changes camera view and cleans delayed refresh',()=>{
 const css=fs.readFileSync('public/sharing-v283/ui.css','utf8'),meet=fs.readFileSync('public/sharing-v283/meet.js','utf8');
 assert.match(css,/\(max-width: 530px\) and \(orientation: portrait\)/);
 assert.match(css,/\.mks286-small-room\{grid-template-columns:minmax\(0,1fr\)/);
 assert.match(css,/height:calc\(100% - 28px\)/);
 assert.match(meet,/visualViewport\?\.removeEventListener\('resize',resize\)/);
 assert.match(meet,/refreshCameraView/);
});
