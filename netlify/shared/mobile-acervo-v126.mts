import {subject131,activitySubject131} from './subjects-v131.mjs';
import {noteIndex128,readNote128} from './mobile-notes-v128.mjs';
import {getStore} from '@netlify/blobs';
import {createHash} from 'node:crypto';
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
const fail=(error:string,status=400)=>json({ok:false,error},status);
const store=(name:string)=>getStore({name,consistency:'strong'});
const validId=(v:unknown):v is string=>typeof v==='string'&&/^[\w-]{1,150}$/.test(v);
const str=(v:unknown)=>typeof v==='string'?v:'';
const read=(s:ReturnType<typeof store>,k:string)=>s.get(k,{type:'json'}) as Promise<any>;
const liveActivity=(a:any)=>a&&Array.isArray(a.pages)&&a.collection!=='reference'&&a.folderV66!=='documents'&&!a.blankDocumentV66;
const individualCount143=(q:any):number=>(Array.isArray(q?.subquestions)&&q.subquestions.length||1)+(Array.isArray(q?.extraQuestions)?q.extraQuestions.reduce((n:number,x:any)=>n+individualCount143(x),0):0);
const liveDocument=(a:any)=>a&&Array.isArray(a.pages)&&a.folderV66==='documents'&&a.collection!=='reference';
const liveKey=(k:any)=>k&&!k.deletedAt&&!k.archived&&!k.legacyDraft;
// Only called AFTER the scanner's origin-bound private token has been validated.
// Read-only routes: no writes, no restore, no trash contents returned.
export async function mobileAcervo126(b:any,scanner:ReturnType<typeof store>){
 const kind=b.kind;if(!['activities','documents','questions','keys','notes'].includes(kind))return fail('Área inválida.');
 const activities=store('marks-class-activities'),deletions=store('marks-class-activity-deletions'),questions=store('marks-class-question-bank-v9'),aux=store('marks-class-aux-v8');
 const getActivity=async(id:string)=>await read(deletions,id)?null:await read(activities,id);
 const getQuestion=async(id:string)=>await read(questions,'deleted/'+id)?null:await read(questions,'q/'+id);
 const getKey=async(id:string)=>{if(id.startsWith('manual-')){const row=await read(aux,'manual-key/'+id.slice(7));return row?.item&&!row.item.deleted?{manual:true,...row.item}:null;}if(!/^[a-f0-9]{64}$/.test(id))return null;if(await read(scanner,'app-purged/'+id))return null;const k=await read(scanner,'app-key/'+id)||await read(scanner,'app-active/'+id);if(!liveKey(k))return null;const p=await read(scanner,'print/'+k.printId);return p?{...k,print:p}:null;};
 if(b.action==='mobile-acervo-list126'){
  const cursor=str(b.cursor);let candidates:string[]=[];const noteIndex=kind==='notes'?await noteIndex128():new Map<string,string>();
  if(kind==='activities'||kind==='documents'){const dead=new Set((await deletions.list()).blobs.map(x=>x.key));candidates=(await activities.list()).blobs.map(x=>x.key).filter(k=>!dead.has(k));}
  else if(kind==='questions'){const dead=new Set((await questions.list({prefix:'deleted/'})).blobs.map(x=>x.key.slice(8)));candidates=(await questions.list({prefix:'q/'})).blobs.map(x=>x.key.slice(2)).filter(k=>!dead.has(k));}
  else if(kind==='notes')candidates=[...noteIndex.keys()];
  else candidates=[...new Set([...(await scanner.list({prefix:'app-key/'})).blobs.map(x=>x.key.slice(8)),...(await scanner.list({prefix:'app-active/'})).blobs.map(x=>x.key.slice(11)),...(await aux.list({prefix:'manual-key/'})).blobs.map(x=>'manual-'+x.key.slice(11))])];
  candidates=candidates.filter(validId).sort().filter(k=>k>cursor);const batch=candidates.slice(0,16);const rows=await Promise.all(batch.map(async id=>{
   if(kind==='activities'||kind==='documents'){const a=await getActivity(id);if(!(kind==='documents'?liveDocument(a):liveActivity(a)))return null;return {id,title:str(a.libraryName||a.title)||'Atividade sem título',grade:str(a.grade),component:str(a.subject||a.component),subject131:activitySubject131(a),category:str(a.title),updatedAt:str(a.updatedAt),mobileRevisionV134:str(a.mobileRevisionV134),mobileOrigin158:str(a.mobileOrigin158),versions:[...new Set([Number(a.versionNumberV72)||1,...(Array.isArray(a.versionArchiveV72)?a.versionArchiveV72.map((v:any)=>Number(v.number)):[])].filter(v=>Number.isSafeInteger(v)&&v>0))].sort((x,y)=>x-y)};}
   if(kind==='questions'){const q=await getQuestion(id);if(!q)return null;return {id,questionCount:individualCount143(q),title:str(q.name||q.sourceName||q.topic)||'Questão',grade:str(q.grade)||((q.series||[]).map((v:string)=>v+'º Ano').join(', ')),component:str(q.component),subject131:subject131(q.component),category:str(q.kind),topic:str(q.topic),skill:str(q.skill),filters:Array.isArray(q.filters)?q.filters:[],updatedAt:str(q.updatedAt)};}
   if(kind==='notes'){const n=await readNote128(id,noteIndex.get(id));return n?{id,title:n.title||'Anotação',grade:'',component:'',category:'',updatedAt:n.updatedAt,...(n.student233?{student233:n.student233}:{})}:null;}
   const k=await getKey(id);if(!k)return null;if(k.manual)return {id,title:str(k.title),grade:'',component:str(k.component),subject131:subject131(k.component),category:'Gabarito manual',updatedAt:str(k.updatedAt)};return {id,title:str(k.print.title),grade:str(k.print.grade),component:str(k.print.component),subject131:subject131(k.print.component),category:str(k.version),code:str(k.print.printedCode),printId:str(k.print.id),year:str(k.year),term:str(k.term),className:str(k.className),updatedAt:str(k.updatedAt)};
  }));return json({ok:true,rows:rows.filter(Boolean),next:candidates.length>batch.length?batch.at(-1):null});
 }
 if(b.action!=='mobile-acervo-item126'||!validId(b.id))return fail('Registro inválido.');
 const item=(kind==='activities'||kind==='documents')?await getActivity(b.id):kind==='questions'?await getQuestion(b.id):kind==='notes'?await readNote128(b.id):await getKey(b.id);
 if(!item||kind==='activities'&&!liveActivity(item)||kind==='documents'&&!liveDocument(item))return fail('Registro não está disponível no acervo.',404);
 // Segmented transport for image-rich records; detect changes during transfer.
 const raw=JSON.stringify(item),digest=createHash('sha256').update(raw).digest('hex'),offset=Number(b.offset??0);
 if(!Number.isSafeInteger(offset)||offset<0||offset>=raw.length)return fail('Posição inválida.');
 if(offset&&b.digest!==digest)return fail('Registro alterado. Abra novamente.',409);
 let end=Math.min(raw.length,offset+420000);if(end<raw.length&&/[\uD800-\uDBFF]/.test(raw[end-1]))end--;
 return json({ok:true,part:raw.slice(offset,end),digest,next:end===raw.length?null:end});
}
