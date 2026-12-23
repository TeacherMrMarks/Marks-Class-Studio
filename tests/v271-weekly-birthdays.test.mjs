import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {defaultSchool135,cleanSchool135,weeklyBirthdaySettings271,weeklyBirthdayKey271,weeklyBirthdayDue271,monthlyBirthdays271,schoolEvents135} from '../netlify/shared/school-v135.mjs';
const student=(id,name,md,extra={})=>({id,name,birthDate:'',birthdayMD:md,time:'08:00',before:true,today:true,...extra});
const setup=()=>{const s=defaultSchool135();s.classes=[{id:'t',name:'1º Ano',students:[student('a','Alice','12-01'),student('b','Bruno','12-23'),student('c','Célia','12-31'),student('d','Dezembro oculto','12-24',{birthdayHidden:true}),student('e','Janeiro','01-01')]},{id:'p',name:'Sem turma vinculada',students:[student('f','Familiar','12-23',{birthdayCategory235:'Família',today:false,before:false}),student('g','Amigo','12-29',{birthdayCategory235:'Amigos'})]}];return cleanSchool135(s);};
test('defaults and normalized preferences survive the same backup and cloud school record',()=>{
 const old=setup();delete old.settings.birthdayWeekly271;
 assert.deepEqual(weeklyBirthdaySettings271(old),{enabled:true,day:3,time:'08:00',sound:true});
 old.settings.birthdayWeekly271={enabled:false,day:5,time:'19:30',sound:false};
 const round=cleanSchool135(JSON.parse(JSON.stringify(old)));
 assert.deepEqual(round.settings.birthdayWeekly271,old.settings.birthdayWeekly271);
 assert.deepEqual(round.classes,old.classes);
 assert.deepEqual(weeklyBirthdaySettings271({settings:{birthdayWeekly271:{day:99,time:'99:99'}}}),{enabled:true,day:3,time:'08:00',sound:true});
});
test('once per calendar week on configured day at or after chosen time, including late opening and year boundaries',()=>{
 const s=setup();
 const before=new Date(2026,11,23,7,59),on=new Date(2026,11,23,8),late=new Date(2026,11,23,18);
 assert.equal(before.getDay(),3);
 assert.equal(weeklyBirthdayDue271(s,before,''),null);
 assert.equal(weeklyBirthdayDue271(s,on,''),'2026-12-21');
 assert.equal(weeklyBirthdayDue271(s,late,''),'2026-12-21');
 assert.equal(weeklyBirthdayDue271(s,late,'2026-12-21'),null);
 assert.equal(weeklyBirthdayDue271(s,new Date(2026,11,24,18),''),null);
 assert.equal(weeklyBirthdayDue271(s,new Date(2026,11,30,8),'2026-12-21'),'2026-12-28');
 assert.equal(weeklyBirthdayKey271(new Date(2027,0,1,8)),'2026-12-28');
 s.settings.birthdayWeekly271.day=5;s.settings.birthdayWeekly271.time='18:30';
 assert.equal(weeklyBirthdayDue271(s,new Date(2027,0,1,18,29),''),null);
 assert.equal(weeklyBirthdayDue271(s,new Date(2027,0,1,18,30),''),'2026-12-28');
 assert.equal(weeklyBirthdayDue271(s,new Date(2027,0,1,18,30),'2026-12-28'),null);
 s.settings.birthdayWeekly271.enabled=false;assert.equal(weeklyBirthdayDue271(s,new Date(2027,0,1,18,31),''),null);
});
test('monthly list includes past and upcoming, all categories and students even when individual alerts disabled',()=>{
 const s=setup(),now=new Date(2026,11,23,8);
 s.settings.birthdayEnabled=false;
 const items=monthlyBirthdays271(s,now);
 assert.deepEqual(items.map(x=>[x.name,x.label,x.status]),[['Alice','1º Ano','past'],['Bruno','1º Ano','today'],['Familiar','Família','today'],['Amigo','Amigos','upcoming'],['Célia','1º Ano','upcoming']]);
 assert.equal(weeklyBirthdayDue271(s,now,''),'2026-12-21');
 assert.deepEqual(monthlyBirthdays271(s,new Date(2027,0,1,8)).map(a=>a.id),['e']);
});
test('weekly settings do not affect individual day-before, birthday, schedule or existing sound options',()=>{
 const s=setup(),now=new Date(2026,11,23,8),events=schoolEvents135(s,now);
 assert.ok(events.some(a=>a.id.includes('birthday:b:today')));
 const originalSettings=structuredClone(s.settings.alerts179);const classes=structuredClone(s.classes);
 s.settings.birthdayWeekly271={enabled:false,day:5,time:'07:05',sound:false};
 assert.deepEqual(schoolEvents135(s,now),events);
 assert.deepEqual(s.settings.alerts179,originalSettings);assert.deepEqual(s.classes,classes);
});
test('same helpers browser and server, notification isolated from individual queue and stops',()=>{
 const browser=fs.readFileSync(new URL('../public/school-v135.js',import.meta.url),'utf8'),server=fs.readFileSync(new URL('../netlify/shared/school-v135.mjs',import.meta.url),'utf8');
 const helper=s=>s.slice(s.indexOf('function weeklyBirthdaySettings271'),s.indexOf('function schoolEvents135')).replaceAll('export function','function').replace(/export\s*$/,'').trim();
 assert.equal(helper(browser),helper(server));
 const ui=browser.slice(browser.indexOf('// V271: separate reminder presentation'),browser.indexOf('// V180: dashboard'));
 assert.doesNotMatch(ui,/stopAudio179\(|finish179\(|queue\.push|ring\s*=|mark\(/);
 assert.match(browser,/ring=\[first\];suspendWeekly271\(\)/);
 assert.match(browser,/showAlert\(\);weeklyTick271\(s,now\)/);
 assert.match(ui,/if\(ring\)\{suspendWeekly271\(\);return;\}/);
 assert.match(ui,/mcs-weekly-birthday-notice-v271/);
 assert.match(browser,/B\('Lembrete semanal',weeklyConfig271\)/);
});
test('weekly marker survives reload, and blocked writes cannot cause repeated alerts every tick',()=>{
 const browser=fs.readFileSync(new URL('../public/school-v135.js',import.meta.url),'utf8'),code=browser.slice(browser.indexOf('const weeklyMarker271='),browser.indexOf('function stopWeeklySound271'));
 const store=new Map([['mcs-weekly-birthday-notice-v271','2026-12-14']]);
 const ctx={localStorage:{getItem:k=>store.get(k),setItem(){throw Error('quota');}},sessionStorage:{getItem:()=>null,setItem(){throw Error('quota');}}};vm.createContext(ctx);vm.runInContext(code,ctx);
 assert.equal(ctx.lastWeekly271(),'2026-12-14');
 ctx.markWeekly271('2026-12-21');assert.equal(ctx.lastWeekly271(),'2026-12-21');
 const normal={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};const a={localStorage:normal,sessionStorage:normal};vm.createContext(a);vm.runInContext(code,a);a.markWeekly271('2026-12-28');const b={localStorage:normal,sessionStorage:normal};vm.createContext(b);vm.runInContext(code,b);assert.equal(b.lastWeekly271(),'2026-12-28');
});
test('weekly overlay waits behind individual alert, resumes without consuming individual record, dismiss prevents repeat',()=>{
 const browser=fs.readFileSync(new URL('../public/school-v135.js',import.meta.url),'utf8');
 const code=browser.slice(browser.indexOf('const weeklyMarker271='),browser.indexOf('function weeklyConfig271()'));
 class El{
  constructor(tag,text,cls){this.tag=tag;this.textContent=text??'';this.className=cls;this.children=[];this.dataset={};this.hidden=false;this.parentElement=null;this.pop=false;}
  setAttribute(){} append(...items){for(const it of items){it.remove();it.parentElement=this;this.children.push(it);}}
  remove(){if(this.parentElement){this.parentElement.children=this.parentElement.children.filter(x=>x!==this);this.parentElement=null;}}
  showPopover(){this.pop=true;}hidePopover(){this.pop=false;}matches(){return this.pop;}
 }
 const store=new Map(),storage={getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v)};
 const body=new El('body'),s=setup();s.settings.birthdayWeekly271.sound=false;
 const individual={id:'individual',time:'08:00'},ctx={localStorage:storage,sessionStorage:storage,document:{body,hidden:false,querySelectorAll:()=>[]},adapter:{edit:true,read:()=>s},audio:null,ring:[individual],E:(...a)=>new El(...a),B:(text,onclick)=>Object.assign(new El('button',text),{onclick}),weeklyBirthdaySettings271,weeklyBirthdayKey271,weeklyBirthdayDue271,monthlyBirthdays271,unlock:async()=>false};vm.createContext(ctx);vm.runInContext(code,ctx);
 const time=new Date(2026,11,23,8);
 ctx.weeklyTick271(s,time);assert.equal(body.children.length,0);assert.equal(ctx.lastWeekly271(),'');assert.equal(ctx.ring[0],individual);
 ctx.ring=null;ctx.weeklyTick271(s,time);assert.equal(body.children.length,1);assert.equal(ctx.lastWeekly271(),'2026-12-21');
 const real=body.children[0];assert.equal(real.hidden,false);
 ctx.ring=[individual];ctx.suspendWeekly271();assert.equal(real.hidden,true);assert.equal(ctx.ring[0],individual);
 ctx.ring=null;ctx.weeklyTick271(s,time);assert.equal(body.children[0],real);assert.equal(real.hidden,false);
 ctx.closeWeekly271();assert.equal(body.children.length,0);ctx.weeklyTick271(s,time);assert.equal(body.children.length,0);
 ctx.showWeekly271(s,time,true,false);ctx.closeWeekly271();assert.equal(ctx.lastWeekly271(),'2026-12-21');
});
