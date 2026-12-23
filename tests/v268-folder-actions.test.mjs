import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {folderList267,folderOps268,folderPath268,catalog268,key267} from '../src/activity-folders-v267.ts';
const f=(path,scope='english')=>({scope,path});
const op=(id,at,kind,path,to)=>({id,at,kind,scope:'english',path,to});
test('rename folder preserves children, other subjects and old activity paths',()=>{
 const base=folderList267([f(['1º Trimestre','Avaliações']),f(['1º Trimestre','Trabalhos']),f(['1º Trimestre','Avaliações'],'life-project')]);
 const ops=folderOps268([op('r',100,'rename',['1º Trimestre'],['Primeiro trimestre'])]);
 const result=catalog268(base,ops).map(key267);
 assert.ok(result.includes(key267(f(['Primeiro trimestre','Avaliações']))));
 assert.ok(result.includes(key267(f(['Primeiro trimestre','Trabalhos']))));
 assert.ok(result.includes(key267(f(['1º Trimestre','Avaliações'],'life-project'))));
 assert.ok(!result.includes(key267(f(['1º Trimestre']))));
 assert.deepEqual(folderPath268('english',['1º Trimestre','Avaliações'],ops),['Primeiro trimestre','Avaliações']);
});
test('delete moves contents to parent and stale catalogs do not resurrect deleted folders',()=>{
 const base=folderList267([f(['Trimestre','Avaliações','Provas']),f(['Trimestre','Trabalhos'])]);
 const ops=folderOps268([op('d',200,'delete',['Trimestre','Avaliações'])]);
 assert.deepEqual(folderPath268('english',['Trimestre','Avaliações','Provas'],ops),['Trimestre']);
 assert.deepEqual(catalog268(folderList267(base,base),ops).map(key267),folderList267([f(['Trimestre','Trabalhos'])]).map(key267));
 assert.deepEqual(folderPath268('english',['Trimestre'],[op('root',201,'delete',['Trimestre'])]),[]);
});
test('recreating a deleted folder does not bring old activities back; new assignment stays',()=>{
 const ops=folderOps268([op('d',100,'delete',['Antiga']),op('c',200,'create',['Antiga'])]);
 assert.deepEqual(folderPath268('english',['Antiga'],ops),[]);
 assert.deepEqual(folderPath268('english',['Antiga'],ops,200),['Antiga']);
 assert.ok(catalog268([f(['Antiga'])],ops).some(x=>key267(x)===key267(f(['Antiga']))));
});
test('sync journal merges and orders changes, no duplicate op IDs; inferred destinations retained',()=>{
 const a=op('r',10,'rename',['A'],['B']),b=op('d',20,'delete',['B','X']);
 const ops=folderOps268([b],[a,b]);assert.equal(ops.length,2);
 assert.deepEqual(folderPath268('english',['A','X','Y'],ops),['B']);
 assert.deepEqual(catalog268([],ops),[f(['B'])]);
});
test('compact dialogs bypass global workspace maximization; all old action handlers are retained',()=>{
 const main=fs.readFileSync(new URL('../src/main.ts',import.meta.url),'utf8'),ui=fs.readFileSync(new URL('../src/activity-folders-ui-v267.ts',import.meta.url),'utf8'),css=fs.readFileSync(new URL('../src/activity-dialogs-v268.css',import.meta.url),'utf8');
 assert.match(main,/d\.classList\.contains\('mks-compact268'\)/);
 assert.match(main,/v74-action-dialog v197-action-dialog mks-compact268/);
 assert.match(main,/original\.click\(\)/);
 assert.match(ui,/modal mks-folder-picker267 mks-compact268/);
 assert.match(ui,/Renomear ou excluir/);
 assert.match(css,/height:fit-content!important/);
 assert.match(main,/const prefKeys=\[folderKey267,folderOpsKey268/);
 assert.match(main,/commitSmallStorage270\(folderAssignmentsKey270/);
});
