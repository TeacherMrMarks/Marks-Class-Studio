import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {defaultSchool135,cleanSchool135,schoolBirthdays135,birthdayCategories269} from '../netlify/shared/school-v135.mjs';
const source=fs.readFileSync('public/school-v135.js','utf8');
const ctx={schoolBirthdays135,birthdayCategories269,birthdayCategory235:(a,c)=>c.includes(a.birthdayCategory235)?a.birthdayCategory235:'Outros',compare136:(a,b)=>a.localeCompare(b,'pt-BR')};
vm.createContext(ctx);vm.runInContext(source.slice(source.indexOf('function birthdayPeriod279'),source.indexOf('// V271 — independent weekly reminder')),ctx);
test('today, full month and week Monday to Sunday, across month and year boundaries',()=>{
 const f=ctx.birthdayPeriod279,d=new Date(2026,11,23,12);
 assert.equal(f('12-23','today',d),true);assert.equal(f('12-22','today',d),false);
 assert.equal(f('12-01','month',d),true);assert.equal(f('12-31','month',d),true);
 for(const md of ['12-21','12-23','12-27'])assert.equal(f(md,'week',d),true);
 for(const md of ['12-20','12-28','11-23'])assert.equal(f(md,'week',d),false);
 const j=new Date(2027,0,1,12);assert.equal(f('12-31','week',j),true);assert.equal(f('01-03','week',j),true);assert.equal(f('01-04','week',j),false);
 assert.equal(f('02-29','today',new Date(2028,1,29)),true);assert.equal(f('02-29','week',new Date(2027,1,28)),false);
});
test('period combines with category and name/class search and does not mutate birthday data',()=>{
 const s=defaultSchool135(),a=(id,name,md,extra={})=>({id,name,birthDate:'',birthdayMD:md,...extra});s.classes=[{id:'t',name:'1º Ano',students:[a('a','Ana','12-23'),a('b','Bruno','12-24'),a('c','Carla','01-01'),a('d','Oculta','12-23',{birthdayHidden:true})]},{id:'p',name:'Sem turma vinculada',students:[a('e','Familiar','12-23',{birthdayCategory235:'Família'})]}];const clean=cleanSchool135(s),old=JSON.stringify(clean),now=new Date(2026,11,23,12);
 const ids=(type,period,q='')=>Array.from(ctx.filteredBirthdays279(clean,type,period,q,now),x=>x.id);
 assert.deepEqual(ids('all','today'),['a','e']);assert.deepEqual(ids('student','week'),['a','b']);assert.deepEqual(ids('student','week','1º Ano'),['a','b']);assert.deepEqual(ids('Família','today','familiar'),['e']);assert.deepEqual(ids('all','month'),['a','b','e']);assert.equal(JSON.stringify(clean),old);
 assert.match(source,/birthdayPeriodFilter279=period.value;paintRows\(\)/);assert.match(source,/aniversariantes';for\(const a of all\)/);
});
