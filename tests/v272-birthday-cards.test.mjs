import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {defaultSchool135,cleanSchool135,birthdayCardSettings272,formatBirthdayMessage272,schoolEvents135,weeklyBirthdayDue271} from '../netlify/shared/school-v135.mjs';
const source=fs.readFileSync(new URL('../public/school-v135.js',import.meta.url),'utf8');
const server=fs.readFileSync(new URL('../netlify/shared/school-v135.mjs',import.meta.url),'utf8');
const person={id:'p',name:'Gabriel Silva',birthDate:'2009-12-23',className:'2º Ano EM',time:'08:00',before:true,today:true};
const now=new Date(2026,11,23,8);
test('signature default uses exact approved name, and old templates are retained',()=>{
 const s=defaultSchool135();delete s.settings.birthdayCard272;s.settings.birthdayTemplates235.student='Olá {{nome_completo}}!\n{{professor}}';
 const old=structuredClone(s.settings.birthdayTemplates235),round=cleanSchool135(s);
 assert.deepEqual(round.settings.birthdayTemplates235,old);
 assert.equal(birthdayCardSettings272(round).signature,'Prof. Adilson Marks');
 assert.equal(formatBirthdayMessage272(round,person,old.student,now),'Olá Gabriel Silva!\nProf. Adilson Marks');
 assert.equal(formatBirthdayMessage272(round,person,'{{nome}} · {{idade}} · {{turma}}',now),'Gabriel · 17 · 2º Ano EM');
 assert.equal(formatBirthdayMessage272(round,person,'{{nome}} · {{idade}}',now,true),'Gabriel · ');
});
test('card preferences survive save and backup without changing existing reminders',()=>{
 const s=defaultSchool135();s.classes=[{id:'c',name:'2º Ano EM',students:[person]}];const base=cleanSchool135(s),events=schoolEvents135(base,now),weekly=weeklyBirthdayDue271(base,now,'');
 base.settings.birthdayCard272={signature:'Teacher Marks',theme:'sage',font:'serif',showLogo:true};
 const round=cleanSchool135(JSON.parse(JSON.stringify(base)));
 assert.deepEqual(round.settings.birthdayCard272,base.settings.birthdayCard272);
 assert.deepEqual(schoolEvents135(round,now),events);assert.equal(weeklyBirthdayDue271(round,now,''),weekly);
 assert.deepEqual(round.classes,base.classes);
 assert.deepEqual(birthdayCardSettings272({settings:{birthdayCard272:{theme:'bad',font:'bad'}}}),{signature:'Prof. Adilson Marks',theme:'navy',font:'sans',showLogo:false});
});
test('browser and server message settings and token handling are identical',()=>{
 const block=s=>s.slice(s.indexOf('function birthdayCardSettings272'),s.indexOf('function message235')).replaceAll('export function','function').trim();
 assert.equal(block(source),block(server));
});
test('local canvas uses 600x600 pixels and keeps message and signature within frame',()=>{
 const code=source.slice(source.indexOf('const birthdayThemes272='),source.indexOf('function cardLogo272'));
 const context={};vm.createContext(context);vm.runInContext(code,context);
 const drawn=[];const ctx={font:'20px Arial',measureText(t){const size=Number(this.font.match(/(\d+)px/)[1]);return {width:Array.from(t).length*size*.53};},fillText(text,x,y){drawn.push({text,x,y,font:this.font});}};
 for(const method of ['fillRect','strokeRect','save','restore','beginPath','moveTo','lineTo','quadraticCurveTo','closePath','stroke','drawImage'])ctx[method]=()=>{};
 const canvas={getContext:()=>ctx};
 const settings=birthdayCardSettings272(defaultSchool135());
 const message='Parabéns, Gabriel! Que você realize seus sonhos.\n\nProf. Adilson Marks';
 context.drawBirthdayCard272(canvas,person,message,settings);
 assert.equal(canvas.width,600);assert.equal(canvas.height,600);
 assert.ok(drawn.some(t=>t.text==='HAPPY BIRTHDAY!'));
 assert.ok(drawn.some(t=>t.text==='Gabriel'));
 assert.equal(drawn.filter(t=>t.text==='Prof. Adilson Marks').length,1);
 assert.ok(drawn.every(t=>t.x===300&&t.y>28&&t.y<572));
 assert.equal(context.cardBody272(message,settings.signature),'Parabéns, Gabriel! Que você realize seus sonhos.');
 assert.throws(()=>context.drawBirthdayCard272(canvas,person,'Texto '.repeat(900),settings),/longa/);
});
test('editor uses tabs, explicit preview and local export, with no automatic WhatsApp sender',()=>{
 const editor=source.slice(source.indexOf(' function editTemplates235()'),source.indexOf(' let configKind180='));
 assert.match(editor,/Salvar/);assert.match(editor,/Restaurar padrão/);assert.match(editor,/Visualizar/);assert.match(editor,/Cancelar/);
 assert.match(editor,/values\[model\]=t\.value/);assert.match(editor,/Exemplo fictício/);
 assert.match(editor,/birthdayTemplates235=templates235\(values\)/);
 const card=source.slice(source.indexOf('const birthdayThemes272='),source.indexOf('window.mksSchool135='));
 assert.match(card,/navigator\.share\(\{files:\[file\]/);assert.match(card,/canvas\.toDataURL\('image\/png'\)/);
 assert.match(card,/window\.open\('https:\/\/wa\.me\/'\+phone/);
 assert.doesNotMatch(card,/fetch\(|graph\.facebook|setInterval\(|\.netlify\/functions|api_key/);
 assert.match(source,/r\.append\(B\('Mensagem \/ cartão'/);
});
