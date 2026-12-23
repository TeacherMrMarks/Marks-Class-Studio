import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {logoDownV277,protectPrintLogoV277} from '../src/print-logo-v277.ts';
import {defaultSchool135,cleanSchool135,monthlyBirthdays271,weeklyBirthdaySettings271,weeklyBirthdayDue271,weeklyBirthdayKey271,schoolBirthdays135,formatBirthdayMessage272} from '../netlify/shared/school-v135.mjs';
const browser=fs.readFileSync(new URL('../public/school-v135.js',import.meta.url),'utf8');
const main=fs.readFileSync(new URL('../src/main.ts',import.meta.url),'utf8');
test('logo correction is small, conditional and never uses the school name space',()=>{
 assert.equal(logoDownV277(4,5),0);
 assert.ok(Math.abs(logoDownV277(1.3,5)-1.1)<1e-8);
 assert.equal(logoDownV277(-3,10),2.5);
 assert.equal(logoDownV277(0,.7),0);
 assert.equal(logoDownV277(NaN,9),0);
});
test('logo positioning is restored after capture, without changing page margins',()=>{
 const scale=96/25.4,style=new Map(),orig='color:red';let restored='';
 const logo={getBoundingClientRect:()=>{const y=style.has('top')?10+parseFloat(style.get('top')):7.8;return {top:y*scale,bottom:(y+9)*scale,height:9*scale};},style:{setProperty:(k,v)=>style.set(k,v)},getAttribute:()=>orig,setAttribute:(_k,v)=>{restored=v;},removeAttribute:()=>{restored='removed';}};
 const page={classList:{contains:()=>false},getBoundingClientRect:()=>({width:210*scale,top:0}),querySelector:s=>s.includes('img.logo')?logo:s.endsWith('.school-name')?{getBoundingClientRect:()=>({top:22*scale})}:s.endsWith('.v57-top')?{getBoundingClientRect:()=>({bottom:6.5*scale,height:3*scale})}:null};
 const restore=protectPrintLogoV277(page);
 assert.equal(style.get('transform'),'none');assert.ok(Math.abs(logo.getBoundingClientRect().top/scale-8.9)<1e-8);
 restore();assert.equal(restored,orig);
});
test('only the unified and mixed-original print paths enable logo correction; original PDF bytes still bypass rendering',()=>{
 assert.equal((main.match(/pageToCanvas\(page,undefined,true,true,true\)/g)||[]).length,2);
 assert.match(main,/if\(printCenter277\)restoreLogo277=protectPrintLogoV277\(target\)/);
 assert.match(main,/finally\{restoreLogo277\(\);restoreBorder201\(\)/);
 assert.match(main,/if\(source.originalV266\)\{bytes=pdfBytes266\(source.originalV266\)/);
});
test('monthly name opens the correct existing message dialog and returns to same list, including past birthdays',()=>{
 const source=defaultSchool135();
 source.classes=[{id:'c',name:'1º Ano',students:[{id:'a',name:'Alice',birthDate:'2009-12-16',phone235:'5538999999999',today:true,before:true,time:'08:00'},{id:'b',name:'Bruno',birthDate:'2009-12-23',today:true,before:true,time:'08:00'},{id:'d',name:'Daniel',birthDate:'2009-12-24',today:true,before:true,time:'08:00'}]}];
 const s=cleanSchool135(source);s.settings.birthdayWeekly271.sound=false;
 const code=browser.slice(browser.indexOf('const weeklyMarker271='),browser.indexOf('function weeklyConfig271()'));
 class El{constructor(tag,t,cls){this.tag=tag;this.textContent=t??'';this.className=cls;this.children=[];this.dataset={};this.hidden=false;this.parentElement=null;this.pop=false;this.listeners={};}
  setAttribute(){} append(...xs){for(const x of xs){x.remove();x.parentElement=this;this.children.push(x);}}
  remove(){if(this.parentElement){this.parentElement.children=this.parentElement.children.filter(x=>x!==this);this.parentElement=null;}}
  showPopover(){this.pop=true;}hidePopover(){this.pop=false;}matches(){return this.pop;}
  addEventListener(k,fn){this.listeners[k]=fn;}close(){this.open=false;this.listeners.close?.();}
 }
 const body=new El('body'),store=new Map(),storage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};let calls=[];
 const ctx={localStorage:storage,sessionStorage:storage,document:{body,hidden:false,querySelectorAll:()=>[]},adapter:{edit:true,read:()=>s},audio:null,ring:null,E:(...a)=>new El(...a),B:(t,onclick)=>Object.assign(new El('button',t),{onclick}),schoolBirthdays135,monthlyBirthdays271,weeklyBirthdaySettings271,weeklyBirthdayKey271,weeklyBirthdayDue271,unlock:async()=>false,alert:m=>{throw Error(m)},openBirthdayMessage272:(current,p,birthday)=>{calls.push([p.id,birthday.getDate(),formatBirthdayMessage272(current,p,current.settings.birthdayTemplates235.student,birthday)]);return Object.assign(new El('dialog'),{open:true});}};
 vm.createContext(ctx);vm.runInContext(code,ctx);
 const now=new Date(2026,11,23,8);ctx.showWeekly271(s,now,true,false);
 const panel=body.children[0],rows=panel.children.find(x=>x.className==='weekly-list271').children;
 assert.equal(rows[0].children[2].textContent,'Já passou');
 for(let i=0;i<rows.length;i++){
  rows[i].children[1].onclick();assert.equal(panel.hidden,true);
  ctx.positionWeekly271();assert.equal(panel.hidden,true);
  vm.runInContext('weeklyCompose277.close()',ctx);assert.equal(panel.hidden,false);
  assert.equal(body.children[0],panel);
 }
 assert.deepEqual(calls.map(x=>x.slice(0,2)),[['a',16],['b',23],['d',24]]);
 assert.ok(calls.every(x=>x[2].includes('17 anos')));
 assert.equal(ctx.lastWeekly271(),'');
});
