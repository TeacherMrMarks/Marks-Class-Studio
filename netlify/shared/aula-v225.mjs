// Standalone, metadata-only classroom plans. No media/documents copied.
const kinds=new Set(['activities','questions','keys','weekly','media','board']);
const idOk=v=>typeof v==='string'&&/^[\w-]{1,150}$/.test(v);
function minutes227(v){const n=Number(v??0);if(!Number.isFinite(n)||n<0||n>10080)throw Error('Duração inválida.');return Math.round(n*10)/10;}
export function cleanAula225(v){
 if(!v||!idOk(v.id)||!['route','favorite','recent'].includes(v.kind)||typeof v.updatedAt!=='string'||!Number.isFinite(Date.parse(v.updatedAt)))throw Error('Registro do Modo Aula inválido.');
 const rec={id:v.id,kind:v.kind,updatedAt:new Date(v.updatedAt).toISOString(),deleted:v.deleted===true,title:String(v.title||'').slice(0,180),steps:[],duration:minutes227(v.duration)};
 if(rec.deleted)return rec;
 if(v.kind==='route'&&Array.isArray(v.marks248))rec.marks248=v.marks248.filter(m=>m&&typeof m.group==='string'&&Number.isInteger(m.pos)).slice(0,100).map(m=>({group:m.group.slice(0,100),pos:m.pos,id:String(m.id||'').slice(0,150),text:String(m.text||'').slice(0,900)}));
 if(!Array.isArray(v.steps)||!v.steps.length||v.steps.length>3000||!rec.title.trim())throw Error('Roteiro inválido.');
 rec.steps=v.steps.map(s=>{
  if(!s||!kinds.has(s.kind)||!idOk(s.id))throw Error('Material inválido.');
  const version=Number(s.version||1);if(!Number.isInteger(version)||version<1||version>10000)throw Error('Versão inválida.');
  const step={kind:s.kind,id:s.id,title:String(s.title||'').slice(0,180),version,layout:['side','reverse','top','bottom'].includes(s.layout)?s.layout:'side',media:null,duration:minutes227(s.duration)};
  if(s.teacher248&&typeof s.teacher248==='object'){
 const t=s.teacher248;
 step.teacher248=Object.fromEntries(['translation','guide','answer','note'].map(k=>[k,typeof t[k]==='string'?t[k].slice(0,900):'']));
 }
 if(s.media){if(!['audio','video'].includes(s.media.kind)||!idOk(s.media.id))throw Error('Mídia inválida.');step.media={kind:s.media.kind,id:s.media.id,title:String(s.media.title||'').slice(0,180)};}
  if(step.kind==='media'&&!step.media)throw Error('Selecione uma mídia.');return step;
 });return rec;
}
export async function routeAula225(b,store){
 const prefix='aula225/';
 if(b.op==='list'){const rows=[];const keys=(await store.list({prefix})).blobs;if(keys.length>3000)throw Error('Limite de registros atingido.');for(const key of keys){const r=await store.get(key.key,{type:'json'});if(r)rows.push(cleanAula225(r));}return {rows};}
 if(b.op==='put'){const row=cleanAula225(b.row);if(Date.parse(row.updatedAt)>Date.now()+300000)throw Error('Data do dispositivo inválida.');const key=prefix+row.id,old=await store.get(key,{type:'json'});if(!old||old.updatedAt<=row.updatedAt){await store.setJSON(key,row);}const verified=await store.get(key,{type:'json'});return {row:cleanAula225(verified)};}
 throw Error('Operação inválida.');
}
