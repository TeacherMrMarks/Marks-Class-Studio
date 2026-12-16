// Independent per-question audio. A tombstone replaces the audio bytes on deletion.
const PREFIX='question-audio226/';
const LIMIT=3*1024*1024;
const MIME=/^audio\/(?:mpeg|mp4|aac|x-m4a|m4a|wav|x-wav|wave|webm|ogg|flac|x-flac|3gpp|amr)$/;
const validId=x=>typeof x==='string'&&/^[\w-]{1,150}$/.test(x);
export function cleanAudio226(r,withData=true){
 if(!r||!validId(r.id)||!validId(r.rev)||typeof r.updatedAt!=='string'||!Number.isFinite(Date.parse(r.updatedAt)))throw Error('Registro de áudio inválido.');
 const meta={id:r.id,rev:r.rev,updatedAt:new Date(r.updatedAt).toISOString(),deleted:r.deleted===true,name:'',type:'',size:0};
 if(meta.deleted)return meta;
 if(typeof r.name!=='string'||!r.name.trim()||!MIME.test(r.type)||!Number.isInteger(r.size)||r.size<1||r.size>LIMIT)throw Error('Áudio inválido. Use um formato de áudio de até 3 MB.');
 const questionId=r.questionId===undefined?r.id:r.questionId;
 if(questionId!==null&&!validId(questionId))throw Error('Vínculo inválido.');
 const folder=r.folder===undefined?null:r.folder;
 if(folder!==null&&(!Array.isArray(folder)||!folder.length||folder.length>8||folder.some(x=>typeof x!=='string'||!x.trim()||x.length>80||x.includes('/'))||!validId(r.libraryId)||! /^[a-f0-9-]{36}$/i.test(r.libraryId)))throw Error('Pasta inválida.');
 if(questionId===null&&folder===null)throw Error('Áudio sem vínculo.');
 Object.assign(meta,{name:r.name.slice(0,180),type:r.type,size:r.size,questionId,folder,libraryId:r.libraryId||null,audioRev:validId(r.audioRev)?r.audioRev:r.rev,duration:Number.isFinite(r.duration)&&r.duration>=0?r.duration:0,bpm:Number.isFinite(r.bpm)&&r.bpm>=20&&r.bpm<=300?r.bpm:null});
 if(!withData)return meta;
 if(typeof r.data!=='string'||r.data.length!==Math.ceil(r.size/3)*4||!/^[A-Za-z0-9+/]+={0,2}$/.test(r.data)||Buffer.from(r.data,'base64').length!==r.size)throw Error('Áudio incompleto.');
 return {...meta,data:r.data};
}
const order=r=>r.updatedAt+'|'+r.rev;
export async function routeQuestionAudio226(b,store){
 if(b.op==='list'){
  const keys=(await store.list({prefix:PREFIX})).blobs.sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:0);
  const cursor=typeof b.cursor==='string'?b.cursor:'';
  if(cursor&&!cursor.startsWith(PREFIX))throw Error('Cursor inválido.');
  const page=keys.filter(x=>x.key>cursor).slice(0,40);
  const rows=await Promise.all(page.map(async x=>{const m=await store.getMetadata(x.key);if(!m)throw Error('Catálogo alterado. Tente novamente.');return cleanAudio226(m.metadata,false);}));
  return {rows,next:page.length===40?page.at(-1).key:null};
 }
 if(b.op==='get'){
  if(!validId(b.id))throw Error('Questão inválida.');
  const row=await store.get(PREFIX+b.id,{type:'json'});return {row:row?cleanAudio226(row):null};
 }
 if(b.op==='put'){
  const row=cleanAudio226(b.row);
  if(Date.parse(row.updatedAt)>Date.now()+300000)throw Error('Data do dispositivo inválida.');
  const key=PREFIX+row.id,old=await store.getMetadata(key);
  if(!old||order(cleanAudio226(old.metadata,false))<order(row))await store.setJSON(key,row,{metadata:cleanAudio226(row,false)});
  const verified=await store.getMetadata(key);if(!verified)throw Error('Gravação não confirmada.');
  return {row:cleanAudio226(verified.metadata,false)};
 }
 throw Error('Operação de áudio inválida.');
}
