// V135: School records, shared validation and deterministic migration of the V418 timetable.
export const groups135=[
 {section:'MORNING · 07:00–11:30'},
 {id:'m1',time:'07:00–07:50',label:'1st period'},{id:'m2',time:'07:50–08:40',label:'2nd period'},{id:'m3',time:'08:40–09:30',label:'3rd period'},
 {break:'Morning break · 09:30–09:50'},
 {id:'m4',time:'09:50–10:40',label:'4th period'},{id:'m5',time:'10:40–11:30',label:'5th period'},
 {break:'Lunch break · 11:30–13:00'},
 {section:'AFTERNOON · 13:00–17:30'},
 {id:'t1',time:'13:00–13:50',label:'1st period'},{id:'t2',time:'13:50–14:40',label:'2nd period'},{id:'t3',time:'14:40–15:30',label:'3rd period'},
 {break:'Afternoon break · 15:30–15:50'},
 {id:'t4',time:'15:50–16:40',label:'4th period'},{id:'t5',time:'16:40–17:30',label:'5th period'},
 {break:'Interval between shifts · 17:30–19:00'},
 {section:'EVENING · 19:00–22:40'},
 {id:'n1',time:'19:00–19:50',label:'1st period'},{id:'n2',time:'19:50–20:40',label:'2nd period'},
 {break:'Evening break · 20:40–21:00'},
 {id:'n3',time:'21:00–21:50',label:'3rd period'},{id:'n4',time:'21:50–22:40',label:'4th period'}];
export const seedSchedule135={"version":2,"title":"SCHOOL SCHEDULE","school":"Escola Estadual Ione Silveira Mendes","teacher":"Adeilson Marks","cells":{"m1-0":"3° Ano 2 / LI","m1-1":"1° Ano 4 / LI","m1-2":"2° Ano 1 / PV","m1-4":"1° Ano 1 MKT / LI","m2-0":"3° Ano 1 / LI","m2-1":"2° Ano 3 / LI","m2-2":"1° Ano 1 / PV","m2-3":"1° Ano 1 MKT / LI","m2-4":"2° Ano 3 / PV","m3-0":"1° Ano 4 / PV","m3-1":"2° Ano 2 / PV","m3-2":"2° Ano 3 / PV","m3-3":"PLANEJAMENTO","m3-4":"1° Ano 3 / PV","m4-0":"2° Ano 5 / LI","m4-1":"1° Ano 1 / LI","m4-2":"2° Ano 2 / PV","m4-3":"PLANEJAMENTO","m4-4":"2° Ano 4 / PV","m5-0":"2° Ano 4 / LI","m5-1":"1° Ano 3 / LI","m5-2":"2° Ano 4 / PV","t1-0":"1° Ano 1 / PV","t1-1":"2° Ano 2 / LI","t1-2":"2° Ano 1 / PV","t1-3":"1° Ano 1 MKT / LI","t1-4":"3° Ano 3 / LI","t2-0":"1° Ano 1 MKT / PV","t2-2":"2° Ano 1 / LI","t2-3":"1° Ano 3 / PV","t2-4":"1° Ano 4 / PV","t3-2":"PLANEJAMENTO","t4-2":"PLANEJAMENTO","t5-1":"MII","n1-1":"1° Ano REG Noite / LI","n2-1":"3° Ano REG Noite / LI","n3-1":"2° Ano REG Noite / LI","n4-1":"PLANEJAMENTO"},"colors":{"m1-0":"#f9a8d4","m1-1":"#cffafe","m1-2":"#86efac","m1-4":"#cffafe","m2-0":"#f9a8d4","m2-1":"#c4b5fd","m2-2":"#86efac","m2-3":"#cffafe","m2-4":"#86efac","m3-0":"#86efac","m3-1":"#86efac","m3-2":"#86efac","m3-3":"#fde047","m3-4":"#86efac","m4-0":"#c4b5fd","m4-1":"#cffafe","m4-2":"#86efac","m4-3":"#fde047","m4-4":"#86efac","m5-0":"#c4b5fd","m5-1":"#cffafe","m5-2":"#86efac","t1-0":"#86efac","t1-1":"#c4b5fd","t1-2":"#86efac","t1-3":"#cffafe","t1-4":"#f9a8d4","t2-0":"#86efac","t2-2":"#c4b5fd","t2-3":"#86efac","t2-4":"#86efac","t3-2":"#fde047","t4-2":"#fde047","t5-1":"#fde047","n1-1":"#cffafe","n2-1":"#f9a8d4","n3-1":"#93c5fd","n4-1":"#fde047"},"logo":"","logoAlign":"center","logoSize":85,"logoX":0,"logoY":0,"times":{}};
export const weekdays135=['Monday','Tuesday','Wednesday','Thursday','Friday'];
const classNorm139=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[º°ª]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const independent139=c=>['sem turma vinculada','sem vinculo','sem turma','sem vinculacao'].includes(classNorm139(c.name));
const obsolete139=c=>!c.students.length&&/^(?:1|primeiro) (?:ano|em)(?: int)? mti(?: 1)?$/.test(classNorm139(c.name));
const visibleClass139=c=>!independent139(c)&&!obsolete139(c);
const birthdayClass139=c=>independent139(c)?'Aniversariante independente':c.name;
const hm135=v=>typeof v==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const obj135=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const str135=(v,n)=>typeof v==='string'?v.slice(0,n):'';
const id135=v=>typeof v==='string'&&/^[\w-]{1,100}$/.test(v);
const date135=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&Number.isFinite(Date.parse(v+'T12:00:00Z'))&&new Date(v+'T12:00:00Z').toISOString().slice(0,10)===v;
const clone135=v=>JSON.parse(JSON.stringify(v));

const birthdayCategories235=['Família','Amigos','Outros'];
const categoryKey269=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
function categoryName269(v){const n=typeof v==='string'?v.trim().replace(/\s+/g,' '):'';return n&&n.length<=70&&!/[\u0000-\u001f]/.test(n)&&!['all','student','alunos','todos','todas as categorias','todos os aniversariantes'].includes(categoryKey269(n))?n:'';}
export function birthdayCategories269(s){const raw=s?.settings?.birthdayCategories269,values=Array.isArray(raw)?raw:birthdayCategories235,out=[],seen=new Set();for(const v of values){const n=categoryName269(v),key=categoryKey269(n);if(!n||key==='outros'||seen.has(key)||out.length>=199)continue;seen.add(key);out.push(n);}return [...out,'Outros'];}
function birthdayCategory235(a,categories){const n=categoryName269(a?.birthdayCategory235)||'Outros';return categories?categories.find(x=>categoryKey269(x)===categoryKey269(n))||'Outros':n;}
// Mutate only the existing school snapshot, preserving IDs, dates, settings and reminders.
export function changeBirthdayCategory269(s,action,oldName,newName){const cats=birthdayCategories269(s),old=cats.find(v=>categoryKey269(v)===categoryKey269(oldName));let name=categoryName269(newName);
 if(action==='create'||action==='rename'){if(!name)throw Error('Informe um nome válido de até 70 caracteres.');if(cats.some(v=>categoryKey269(v)===categoryKey269(name)&&(action!=='rename'||v!==old)))throw Error('Essa categoria já existe.');}
 if(action==='create'){if(cats.length>=200)throw Error('Limite de 200 categorias atingido.');s.settings.birthdayCategories269=[...cats.slice(0,-1),name,'Outros'];return;}
 if(!old||old==='Outros')throw Error('A categoria Outros é reservada para cadastros sem categoria.');
 if(!['rename','delete'].includes(action))throw Error('Ação inválida.');
 if(action==='delete')name='Outros';
 s.settings.birthdayCategories269=action==='delete'?cats.filter(v=>v!==old):cats.map(v=>v===old?name:v);
 for(const c of s.classes)if(independent139(c))for(const a of c.students)if(categoryKey269(birthdayCategory235(a,cats))===categoryKey269(old))a.birthdayCategory235=name;
}
const birthdayLabel235=(c,a)=>independent139(c)?birthdayCategory235(a):c.name;
function phone235(v){const raw=String(v||'').trim(),n=raw.replace(/\D/g,'');if(!n)return '';if(raw.startsWith('+'))return /^\d{8,15}$/.test(n)?n:'';if(n.length===10||n.length===11)return '55'+n;return /^\d{8,15}$/.test(n)?n:'';}
const birthdayDefaults235={student:'Parabéns, {{nome}}, pelos seus {{idade}} anos! Que seu dia seja muito especial. Muitas felicidades!\n\n{{professor}}',personal:'Parabéns, {{nome}}, pelos seus {{idade}} anos! Que seu dia seja repleto de alegria, saúde e amor!\n\n{{professor}}',noAge:'Parabéns, {{nome}}! Que seu dia seja muito especial. Muitas felicidades!\n\n{{professor}}'};
function templates235(raw){return Object.fromEntries(Object.entries(birthdayDefaults235).map(([k,v])=>[k,typeof raw?.[k]==='string'&&raw[k].trim()?raw[k].slice(0,4000):v]));}
function age235(a,now=new Date()){if(!a.birthDate||!date135(a.birthDate))return null;const y=Number(a.birthDate.slice(0,4)),[m,d]=a.birthDate.slice(5).split('-').map(Number);for(let year=now.getFullYear();year<=now.getFullYear()+8;year++){const dt=new Date(year,m-1,d,12);if(dt.getMonth()!==m-1||dt.getDate()!==d||dt<new Date(now.getFullYear(),now.getMonth(),now.getDate(),0))continue;return year>=y?year-y:null;}return null;}
export function birthdayCardSettings272(s){
 const x=s?.settings?.birthdayCard272;
 return {signature:typeof x?.signature==='string'?x.signature.trim().slice(0,100):'Prof. Adilson Marks',theme:['navy','sage','ivory'].includes(x?.theme)?x.theme:'navy',font:x?.font==='serif'?'serif':'sans',showLogo:x?.showLogo===true};
}
export function formatBirthdayMessage272(s,a,template,now=new Date(),noAge=false){
 const age=noAge?null:age235(a,now),vals={nome:a.name.trim().split(/\s+/)[0],nome_completo:a.name,idade:age===null?'':String(age),professor:birthdayCardSettings272(s).signature,turma:a.className==='Aniversariante independente'?'':a.className||''};
 return template.replace(/\{\{(nome|nome_completo|idade|professor|turma)\}\}/g,(_,k)=>vals[k]);
}
function message235(s,a,now=new Date()){
 const age=age235(a,now),t=templates235(s.settings.birthdayTemplates235);
 return formatBirthdayMessage272(s,a,age===null?t.noAge:a.className==='Aniversariante independente'?t.personal:t.student,now);
}

const slots135=groups135.filter(g=>g.id);
const num135=(v,lo,hi,def)=>Number.isFinite(Number(v))?Math.max(lo,Math.min(hi,Number(v))):def;
export function cleanSchedule135(raw){if(!obj135(raw)||!obj135(raw.cells)||!obj135(raw.colors))throw Error('Quadro de horários inválido.');const s={version:2,title:str135(raw.title,110)||'SCHOOL SCHEDULE',school:str135(raw.school,110),teacher:str135(raw.teacher,110),cells:{},colors:{},times:{},logo:typeof raw.logo==='string'&&raw.logo.length<550000&&/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(raw.logo)?raw.logo:'',logoAlign:['left','center','right'].includes(raw.logoAlign)?raw.logoAlign:'center',logoSize:num135(raw.logoSize,30,180,85),logoX:num135(raw.logoX,-150,150,0),logoY:num135(raw.logoY,-100,100,0)};for(const g of slots135){const t=raw.times?.[g.id];if(t&&hm135(t.start)&&hm135(t.end)&&t.start<t.end)s.times[g.id]={start:t.start,end:t.end};for(let d=0;d<5;d++){const k=g.id+'-'+d;if(typeof raw.cells[k]==='string')s.cells[k]=raw.cells[k].slice(0,350);if(/^#[0-9a-f]{6}$/i.test(raw.colors[k]||''))s.colors[k]=raw.colors[k];}}return s;}
export function defaultSchool135(){return {...cleanTools181({}),id:'school-v135',updatedAt:'1970-01-01T00:00:00.000Z',schedule:clone135(seedSchedule135),classes:[],settings:{schoolEnabled:true,birthdayEnabled:true,volume:.7,lead:0,birthdayTime:'08:00',birthdayTemplates235:templates235(),birthdayCategories269:[...birthdayCategories235],birthdayWeekly271:weeklyBirthdaySettings271(),birthdayCard272:birthdayCardSettings272(),before:true,today:true,muted:{},breaks:false,alerts179:{school:{duration:5,volume:1,sound:true,pulse:true,keep:true},birthday:{duration:5,volume:1,sound:true,pulse:true,keep:true}}}};}
// V181: validate new fields in the same school record used by backup and cloud.
function cleanTools181(raw){
 const url=v=>{if(typeof v!=='string'||v.length>2048)return '';try{const u=new URL(v);return ['https:','http:'].includes(u.protocol)&&!u.username&&!u.password?u.href:'';}catch{return '';}};
 const defaults=[['Google Tradutor','https://translate.google.com/'],['ChatGPT','https://chatgpt.com/'],['SSC / PRODEMGE','https://ssc.prodemge.gov.br/ssc-idp-frontend/loginVM.zul'],['Google Drive','https://drive.google.com/'],['YouTube','https://www.youtube.com/'],['Portal do Servidor MG','https://www.portaldoservidor.mg.gov.br/']].map(([name,url],i)=>({id:'link-'+i,name,url}));
 const links=raw.links181===undefined?defaults:raw.links181;
 if(!Array.isArray(links)||links.length>100)throw Error('Lista de links inválida (até 100).');
 const linkIds=new Set();const links181=links.map(x=>{if(!obj135(x)||!id135(x.id)||linkIds.has(x.id)||!str135(x.name,100).trim()||!url(x.url))throw Error('Link inválido. Use http ou https.');linkIds.add(x.id);return {id:x.id,name:x.name.trim().slice(0,100),url:url(x.url)};});
 const maps=raw.maps181===undefined?[]:raw.maps181;if(!Array.isArray(maps)||maps.length>200)throw Error('Histórico de mapas inválido (até 200).');
 const mapIds=new Set();let total=0;const maps181=maps.map(m=>{if(!obj135(m)||!id135(m.id)||mapIds.has(m.id)||!id135(m.classId)||!str135(m.className,100).trim()||!str135(m.name,160).trim()||!['3','4','5','pairs'].includes(m.layout)||!Array.isArray(m.seats)||m.seats.length>600||!Number.isFinite(Date.parse(m.updatedAt)))throw Error('Mapa de sala inválido.');mapIds.add(m.id);const ids=new Set();const seats=m.seats.map(a=>{if(++total>60000)throw Error('Limite de carteiras excedido.');if(a===null)return null;if(!obj135(a)||!id135(a.id)||ids.has(a.id)||!str135(a.name,180).trim())throw Error('Carteira inválida.');ids.add(a.id);return {id:a.id,name:a.name.trim().slice(0,180),color:['blue','pink','neutral'].includes(a.color)?a.color:'neutral',locked:a.locked===true,avatar213:['male','female','neutral'].includes(a.avatar213)?a.avatar213:'auto'};});return {id:m.id,classId:m.classId,className:m.className.trim().slice(0,100),name:m.name.trim().slice(0,160),coordinator198:str135(m.coordinator198,160).trim(),layout:m.layout,theme182:['individual','row','uniform','economy'].includes(m.theme182)?m.theme182:'individual',icon186:['classic','avatar','desk','seated','topdesk'].includes(m.icon186)?m.icon186:'desk',avatarMode213:m.avatarMode213==='neutral'?'neutral':'auto',orientation186:m.orientation186==='portrait'?'portrait':'landscape',locked:m.locked!==false,updatedAt:new Date(m.updatedAt).toISOString(),seats};});
 return {links181,maps181};
}

export function cleanSchool135(raw){if(!obj135(raw)||raw.id!=='school-v135'||typeof raw.updatedAt!=='string'||!Number.isFinite(Date.parse(raw.updatedAt))||!Array.isArray(raw.classes)||raw.classes.length>200||!obj135(raw.settings))throw Error('Cadastro escolar inválido.');const categories269=birthdayCategories269(raw),classes=[],ids=new Set(),studentIds=new Set();let total=0;for(const c of raw.classes){if(!obj135(c)||!id135(c.id)||ids.has(c.id)||!str135(c.name,100).trim()||!Array.isArray(c.students)||c.students.length>500)throw Error('Turma inválida.');ids.add(c.id);const students=[];for(const a of c.students){if(++total>10000||!obj135(a)||!id135(a.id)||studentIds.has(a.id)||!str135(a.name,180).trim()||(a.birthDate&&!date135(a.birthDate)))throw Error('Aluno ou nascimento inválido.');studentIds.add(a.id);students.push({id:a.id,name:a.name.trim().slice(0,180),birthDate:a.birthDate||'',...(phone235(a.phone235?'+'+String(a.phone235).replace(/\D/g,''):'')?{phone235:phone235('+'+String(a.phone235).replace(/\D/g,''))}:{}),...(independent139(c)?{birthdayCategory235:birthdayCategory235(a,categories269)}:{}),...(a.birthdayMD&&/^\d{2}-\d{2}$/.test(a.birthdayMD)&&date135('2024-'+a.birthdayMD)?{birthdayMD:a.birthdayMD}:{}),...(a.birthdayHidden===true?{birthdayHidden:true}:{}),time:hm135(a.time)?a.time:'',before:a.before!==false,today:a.today!==false});}classes.push({id:c.id,name:c.name.trim().slice(0,100),students});}const x=raw.settings,muted={};for(const g of slots135)for(let d=0;d<5;d++){const k=g.id+'-'+d;if(x.muted?.[k]===true)muted[k]=true;}return {...cleanTools181(raw),id:'school-v135',updatedAt:new Date(raw.updatedAt).toISOString(),schedule:cleanSchedule135(raw.schedule),classes:classes.filter(c=>!obsolete139(c)),settings:{schoolEnabled:x.schoolEnabled!==false,birthdayEnabled:x.birthdayEnabled!==false,volume:num135(x.volume,0,1,.7),lead:Math.round(num135(x.lead,0,60,0)),birthdayTime:hm135(x.birthdayTime)?x.birthdayTime:'08:00',birthdayTemplates235:templates235(x.birthdayTemplates235),birthdayCategories269:categories269,birthdayWeekly271:weeklyBirthdaySettings271(raw),birthdayCard272:birthdayCardSettings272(raw),before:x.before!==false,today:x.today!==false,muted,breaks:x.breaks===true,alerts179:Object.fromEntries(['school','birthday'].map(k=>{const a=x.alerts179?.[k]||{};return [k,{duration:[0,3,5,10,15,30,60].includes(a.duration)?a.duration:5,volume:num135(a.volume,0,1,1),sound:a.sound!==false,pulse:a.pulse!==false,keep:a.keep!==false}];}))}};}
export function schoolTime135(s,g){const t=s.times[g.id];return t?t.start+'–'+t.end:g.time;}
export function schoolBirthdays135(s){return s.classes.flatMap(c=>c.students.filter(a=>(a.birthDate||a.birthdayMD)&&!a.birthdayHidden).map(a=>({...a,className:birthdayClass139(c),md:a.birthDate?a.birthDate.slice(5):a.birthdayMD})));}

// V271 — independent weekly reminder. Never add it to schoolEvents135.
export function weeklyBirthdaySettings271(raw){
 const x=raw?.settings?.birthdayWeekly271;
 return {enabled:x?.enabled!==false,day:Number.isInteger(x?.day)&&x.day>=0&&x.day<=6?x.day:3,time:hm135(x?.time)?x.time:'08:00',sound:x?.sound!==false};
}
export function weeklyBirthdayKey271(now){
 const monday=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(now.getDay()+6)%7,12);
 return monday.getFullYear()+'-'+String(monday.getMonth()+1).padStart(2,'0')+'-'+String(monday.getDate()).padStart(2,'0');
}
export function weeklyBirthdayDue271(s,now,last){
 const opt=weeklyBirthdaySettings271(s),key=weeklyBirthdayKey271(now),hm=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0');
 return opt.enabled&&now.getDay()===opt.day&&hm>=opt.time&&last!==key?key:null;
}
export function monthlyBirthdays271(s,now){
 const month=String(now.getMonth()+1).padStart(2,'0'),today=now.getDate();
 return schoolBirthdays135(s).filter(a=>a.md.startsWith(month+'-')).map(a=>{
  const day=Number(a.md.slice(3));
  return {id:a.id,name:a.name,day,md:a.md,label:a.className==='Aniversariante independente'?birthdayCategory235(a,birthdayCategories269(s)):a.className,status:day===today?'today':day>today?'upcoming':'past'};
 }).sort((a,b)=>a.day-b.day||a.name.localeCompare(b.name,'pt-BR')||a.id.localeCompare(b.id));
}
export function schoolEvents135(s,now){const date=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0'),tom=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,12),md=date.slice(5),tm=String(tom.getMonth()+1).padStart(2,'0')+'-'+String(tom.getDate()).padStart(2,'0'),d=now.getDay()-1,events=[];const add=(id,time,title,detail)=>events.push({id:date+':'+id,time,title,detail});if(s.settings.schoolEnabled&&d>=0&&d<5){for(const g of slots135){const k=g.id+'-'+d,label=s.schedule.cells[k]?.trim();if(!label||s.settings.muted[k])continue;const start=schoolTime135(s.schedule,g).slice(0,5);const [h,m]=start.split(':').map(Number),minutes=h*60+m-s.settings.lead;if(minutes<0)continue;const time=String(Math.floor(minutes/60)).padStart(2,'0')+':'+String(minutes%60).padStart(2,'0');add('school:'+k,time,'Horário escolar',start+' · '+label);}if(s.settings.breaks){for(const g of groups135.filter(g=>g.break)){const time=g.break.match(/\d{2}:\d{2}/)?.[0];if(time)add('break:'+time,time,'Intervalo',g.break);}}}if(s.settings.birthdayEnabled){for(const a of schoolBirthdays135(s)){if(a.md===md&&s.settings.today&&a.today)add('birthday:'+a.id+':today',a.time||s.settings.birthdayTime,'Aniversariante do dia',a.name+' · '+(a.className==='Aniversariante independente'?birthdayCategory235(a):a.className)+(age235(a,now)===null?'':' · '+age235(a,now)+' anos'));if(a.md===tm&&s.settings.before&&a.before)add('birthday:'+a.id+':before',a.time||s.settings.birthdayTime,'Aniversário amanhã',a.name+' · '+(a.className==='Aniversariante independente'?birthdayCategory235(a):a.className)+(age235(a,now)===null?'':' · '+age235(a,now)+' anos'));}}return events.sort((a,b)=>a.time.localeCompare(b.time));}
