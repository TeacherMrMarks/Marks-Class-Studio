import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {folderList267,folderOps268,folderPath268,catalog268,assignments270,effectivePath270,mergeFolderPrefs270,folderAssignmentsKey270,folderKey267,folderOpsKey268} from '../src/activity-folders-v267.ts';
const m=(id,scope,path,at=100,token='a')=>({id,scope,path,at,token});
const f=(scope,path)=>({scope,path});
test('organize multiple records with only IDs and paths, preserving entire original bytes and versions',()=>{
 const docs=[{id:'a',updatedAt:'original',folderStampV268:20,pages:[{html:'<p>Original</p>'}],originalV266:{folder:'old',base64:'x'.repeat(6_000_000)},versionArchiveV72:[{snapshot:{html:'V1'}}]}, {id:'b',pages:[{html:'second'}]}];
 const before=JSON.stringify(docs);
 const moves=assignments270(docs.map(d=>m(d.id,'english',['Estudos Independentes'])));
 assert.ok(JSON.stringify(moves).length<300);
 for(const d of docs)assert.deepEqual(effectivePath270(d,'english',[],moves),['Estudos Independentes']);
 assert.equal(JSON.stringify(docs),before);
});
test('document folders are distinct, support nested renames and safe delete',()=>{
 const base=folderList267([f('documents',['2027','Relatórios']),f('english',['2027','Relatórios'])]);
 const moves=assignments270([m('a','documents',['2027','Relatórios']),m('b','english',['2027','Relatórios']),m('c','documents',[])]);
 const ops=folderOps268([{id:'rename',kind:'rename',at:110,scope:'documents',path:['2027'],to:['Ano letivo']},{id:'delete',kind:'delete',at:120,scope:'documents',path:['Ano letivo','Relatórios']}]);
 assert.deepEqual(effectivePath270({id:'a',activityFolderV267:['wrong']},'documents',ops,moves),['Ano letivo']);
 assert.deepEqual(effectivePath270({id:'b'},'english',ops,moves),['2027','Relatórios']);
 assert.deepEqual(effectivePath270({id:'c'},'documents',ops,moves),[]);
 assert.ok(catalog268(base,ops).some(x=>x.scope==='documents'&&x.path.join('/')==='Ano letivo'));
 assert.ok(!catalog268(base,ops).some(x=>x.scope==='documents'&&x.path.includes('Relatórios')));
});
test('merge across devices, back up old paths and new folder assignments, stale move cannot win',()=>{
 const local={[folderAssignmentsKey270]:JSON.stringify([m('a','documents',['New'],200),m('b','english',['B'])]),[folderKey267]:JSON.stringify([f('documents',['New'])])};
 const remote={[folderAssignmentsKey270]:JSON.stringify([m('a','documents',['Old'],100),m('c','adapted',['A'])]),[folderOpsKey268]:JSON.stringify([{id:'d',at:300,kind:'delete',scope:'documents',path:['New']}])};
 const merged=mergeFolderPrefs270(local,remote);
 const moves=JSON.parse(merged[folderAssignmentsKey270]),ops=JSON.parse(merged[folderOpsKey268]);
 assert.equal(moves.length,3);
 assert.deepEqual(effectivePath270({id:'a'},'documents',ops,moves),[]);
 assert.deepEqual(effectivePath270({id:'b'},'english',ops,moves),['B']);
 assert.deepEqual(effectivePath270({id:'c'},'adapted',ops,moves),['A']);
 assert.deepEqual(mergeFolderPrefs270(remote,local),merged);
 assert.deepEqual(effectivePath270({id:'b',activityFolderV267:[],folderStampV268:201},'english',ops,moves),[]);
 assert.deepEqual(effectivePath270({id:'legacy',activityFolderV267:['Old']},'english',ops,moves),['Old']);
});
test('move does not write whole library, document menus and original actions retain prior behaviors',()=>{
 const source=fs.readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
 const move=source.slice(source.indexOf('async function moveActivities267'),source.indexOf('function setupFoldersPane267'));
 assert.match(move,/await commitSmallStorage270\(folderAssignmentsKey270/);
 assert.doesNotMatch(move,/setLibrary\(|upsertLocalLibrary\(|markPending\(|persist\(|STORAGE_KEY|LIBRARY_KEY/);
 assert.match(source,/if\(libraryView!=='reference'\)\{const folderMove/);
 assert.match(source,/libraryView==='documents'\?'Mover selecionados…':'Mover selecionadas…'/);
 assert.match(source,/folderAssignmentsKey270,'mcs-original-folders-v266'/);
 assert.match(source,/preferences:localPrefs\(\)/);
 assert.match(source,/if\(libraryView==='reference'\|\|!bulk267\)return/);
});
test('storage: large mirror write fails, confirmed metadata falls back to reopened IndexedDB; no material rewrite',async()=>{
 const oldStorage=globalThis.localStorage,oldDb=globalThis.indexedDB;
 const durable=new Map();let canOpen=true,openCount=0;
 globalThis.localStorage={getItem:()=>null,setItem(){throw new Error('QuotaExceededError');}};
 globalThis.indexedDB={open(){openCount++;const req={};queueMicrotask(()=>{if(!canOpen){req.error=new Error('Unavailable');req.onerror();return;}req.result={transaction(){const tx={objectStore(){return {put(row){durable.set(row.key,row.value);queueMicrotask(()=>tx.oncomplete());}}}};return tx;},close(){}};req.onsuccess();});return req;}};
 try{
  const {commitSmallStorage270,dataStorage}=await import('../src/storage.ts?metadata270');
  const key=folderAssignmentsKey270;
  await commitSmallStorage270(key,'["a"]');
  assert.equal(durable.get(key),'["a"]');assert.equal(dataStorage.getItem(key),'["a"]');assert.equal(openCount,1);
  await Promise.all([commitSmallStorage270(key,p=>JSON.stringify([...JSON.parse(p),'b'])),commitSmallStorage270(key,p=>JSON.stringify([...JSON.parse(p),'c']))]);
  assert.deepEqual(JSON.parse(durable.get(key)),['a','b','c']);
  assert.equal(durable.size,1);
  canOpen=false;
  const unavailable=await import('../src/storage.ts?unavailable270');
  await assert.rejects(unavailable.commitSmallStorage270(key,'new'),/materiais continuam preservados/);
  assert.equal(unavailable.dataStorage.getItem(key),null);
 }finally{globalThis.localStorage=oldStorage;globalThis.indexedDB=oldDb;}
});
