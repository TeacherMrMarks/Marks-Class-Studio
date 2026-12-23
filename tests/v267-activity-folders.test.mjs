import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {build} from 'esbuild';
import {folderList267,validPath267,starts267,legacyPath267,activityPath267,moveMetadata267,key267,trimesterFolders267} from '../src/activity-folders-v267.ts';

test('folder catalog merges across devices, preserves scopes and synthesizes ancestors',()=>{
 const a={scope:'english',path:['1º Trimestre','Avaliações']};
 const b={scope:'life-project',path:['1º Trimestre','Avaliações']};
 const c={scope:'english',path:['2º Trimestre','Trabalhos','Recuperação']};
 const union=folderList267([a,b],[c,a]);
 assert.equal(union.length,7);
 assert.ok(union.some(f=>key267(f)===key267({scope:'english',path:['2º Trimestre','Trabalhos']})));
 assert.ok(union.some(f=>key267(f)===key267(b)));
 assert.deepEqual(folderList267(union,union),union);
 assert.equal(folderList267(trimesterFolders267('adapted')).length,12);
 assert.equal(starts267(['1º Trimestre','Avaliações'],['1º Trimestre']),true);
 assert.equal(starts267(['1º Trimestre','Avaliações'],['2º Trimestre']),false);
 assert.equal(validPath267(['']),false);
});

test('old activities remain Sem pasta, V266 custom original folders preserved, explicit root move wins',()=>{
 assert.deepEqual(activityPath267({id:'old'}),[]);
 assert.deepEqual(legacyPath267('Projeto de Vida'),[]);
 assert.deepEqual(activityPath267({originalV266:{folder:'Estudos Independentes'}}),['Estudos Independentes']);
 assert.deepEqual(activityPath267({activityFolderV267:[],originalV266:{folder:'Estudos Independentes'}}),[]);
});

test('move changes only folder metadata, not original bytes, activity ID, page geometry, versions or answer keys',()=>{
 const a={id:'activity-123',pages:[{html:'<p>Conteúdo</p>',orientation:'landscape'}],originalV266:{folder:'Legado',base64:'JVBERg=='},answerKeyHtml:'A B C',versionNumberV72:2,versionArchiveV72:[{number:1,snapshot:{id:'activity-123',pages:[{html:'V1'}],answerKeyHtml:'C B A'}}]};
 const before=structuredClone(a),next=moveMetadata267(a,['1º Trimestre','Avaliações']);
 assert.deepEqual(a,before);
 assert.deepEqual(next.activityFolderV267,['1º Trimestre','Avaliações']);
 assert.deepEqual(next.versionArchiveV72[0].snapshot.activityFolderV267,next.activityFolderV267);
 const strip=x=>{const r=structuredClone(x);delete r.activityFolderV267;for(const v of r.versionArchiveV72||[])delete v.snapshot.activityFolderV267;return r;};
 assert.deepEqual(strip(next),before);
 assert.equal(next.originalV266,a.originalV266);
});

test('import is a single-write route to the activities acervo, not another archive',()=>{
 const main=fs.readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
 const importer=fs.readFileSync(new URL('../src/original-import-v267.ts',import.meta.url),'utf8');
 assert.match(main,/function openOriginal266\(\)\{[^\n]*openOriginalImport267/);
 assert.match(main,/activityFolderV267:draft.destination.path/);
 assert.match(main,/await saveOriginalMeta267\(a\)/);
 assert.doesNotMatch(importer,/deps\.list\(/);
 assert.match(importer,/await deps\.save\(row\)/);
 assert.match(main,/const prefKeys=\[folderKey267,/);
 assert.match(main,/preferences:localPrefs\(\)/);
 assert.match(main,/next\.activityFolderV267=latest\.activityFolderV267/);
 assert.match(main,/folderMove\.textContent='Mover para…'/);
});
test('actual sidebar rendering: folder counts, collapse, selecting and bulk actions',async()=>{
 const res=await build({entryPoints:['src/activity-folders-ui-v267.ts'],bundle:true,platform:'browser',format:'esm',write:false});
 const {folderSidebar267}=await import('data:text/javascript;base64,'+Buffer.from(res.outputFiles[0].text).toString('base64'));
 class El{constructor(tag){this.tag=tag;this.children=[];this.style={setProperty(){}};this.classList={add(){}};this.textContent='';}append(...x){this.children.push(...x);}replaceChildren(){this.children=[];}setAttribute(){}get lastElementChild(){return this.children.at(-1);}}
 const old=globalThis.document;globalThis.document={createElement:tag=>new El(tag)};
 try{
 const host=new El('aside'),catalog=folderList267([{scope:'english',path:['1º Trimestre','Avaliações']},{scope:'english',path:['1º Trimestre','Atividades']}]);const rows=[{id:'a',scope:'english',path:['1º Trimestre','Avaliações']},{id:'b',scope:'english',path:[]},{id:'c',scope:'english',path:['1º Trimestre','Atividades']}];let choice='',moved=false;const collapsed=new Set();
 const opts={host,folders:catalog,rows,scopes:['english'],selected:'all',collapsed,choose:k=>choice=k,newFolder(){},starter(){},bulk:true,selectedCount:2,toggleBulk(){},selectAll(){},moveBulk:()=>moved=true};
 const flat=e=>[e,...e.children.flatMap(flat)];folderSidebar267(opts);const labels=flat(host).filter(e=>e.className==='f267-label');assert.deepEqual(labels.map(e=>e.textContent),['Todas as atividades','Sem pasta','1º Trimestre','Atividades','Avaliações']);
 const counts=flat(host).filter(e=>e.className==='f267-count');assert.deepEqual(counts.map(e=>e.textContent),['3','1','2','1','1']);
 flat(host).find(e=>e.className==='f267-node'&&e.children[1]?.textContent==='Avaliações').onclick();assert.equal(choice,key267({scope:'english',path:['1º Trimestre','Avaliações']}));
 flat(host).find(e=>e.className==='f267-arrow'&&e.tag==='button').onclick();assert.equal(collapsed.size,1);folderSidebar267(opts);assert.equal(flat(host).filter(e=>e.className==='f267-label').length,3);
 flat(host).find(e=>e.textContent==='Mover 2 selecionada(s)…').onclick();assert.equal(moved,true);
 }finally{globalThis.document=old;}
});
