import {requestWorkspaceV64,downloadWorkspaceV64,uploadWorkspaceV64} from './workspace-transfer-v64';
// V55: supplementary authenticated storage for notes and work-in-progress.
// Existing activity/question/curriculum databases retain their original keys.
import type {StudioNote} from './notes-v53';
export type WorkspaceRecordV55={kind:'note'|'workspace';id:string;updatedAt:string;data:unknown};
type Store={getItem(key:string):string|null;setItem(key:string,value:string):void};
type Deps={storage:Store;flush:()=>Promise<unknown>;sanitize:(s:string)=>string;readNotes:()=>StudioNote[];mergeNotes:(rows:unknown)=>void;snapshot:()=>unknown};
const deviceKey='marks-class-studio:workspace-device:v55',archiveKey='marks-class-studio:workspace-archive:v55',ackKey='marks-class-studio:note-ack:v55';
const valid=(x:unknown):x is WorkspaceRecordV55=>{if(!x||typeof x!=='object')return false;const r=x as WorkspaceRecordV55;return ['note','workspace'].includes(r.kind)&&typeof r.id==='string'&&/^[\w-]{1,100}$/.test(r.id)&&typeof r.updatedAt==='string'&&Number.isFinite(Date.parse(r.updatedAt))&&!!r.data&&typeof r.data==='object';};
const key=(r:WorkspaceRecordV55)=>r.kind+'/'+r.id;
const sig=(r:WorkspaceRecordV55)=>JSON.stringify(r.data);
export function createWorkspaceSyncV55(d:Deps){
 let ack:Record<string,string>={};try{ack=JSON.parse(d.storage.getItem(ackKey)||'{}')||{};}catch{}const rememberAck=()=>d.storage.setItem(ackKey,JSON.stringify(ack));let device=d.storage.getItem(deviceKey);if(!device||!/^[-\w]{1,100}$/.test(device)){device=crypto.randomUUID();d.storage.setItem(deviceKey,device);}const id=device;
 const archive=new Map<string,WorkspaceRecordV55>();const remote=new Map<string,WorkspaceRecordV55>();const etags=new Map<string,string>();let lastPayload='',current:WorkspaceRecordV55|null=null;let initialized=false;let flight:Promise<boolean>|null=null;
 function restoreRecords(raw:unknown){if(raw===undefined)return;if(!Array.isArray(raw))throw Error('Cópias de trabalho inválidas no backup.');for(const x of raw){if(!valid(x))throw Error('Registro de cópia de trabalho inválido.');if(x.kind==='note'){d.mergeNotes([x.data]);continue;}const old=archive.get(key(x));if(!old||old.updatedAt<x.updatedAt)archive.set(key(x),structuredClone(x));}d.storage.setItem(archiveKey,JSON.stringify([...archive.values()]));}
 const saved=d.storage.getItem(archiveKey);if(saved)restoreRecords(JSON.parse(saved));
 function local(){const payload=d.snapshot();const payloadText=JSON.stringify(payload);if(payloadText!==lastPayload||!current){lastPayload=payloadText;current={kind:'workspace',id,updatedAt:new Date().toISOString(),data:payload};}const notes:WorkspaceRecordV55[]=d.readNotes().map(n=>({kind:'note',id:n.id,updatedAt:n.updatedAt,data:n}));return [...archive.values()].filter(r=>r.id!==id).concat(current,notes);}
 function pending(){if(!initialized)return true;try{return local().some(r=>{const old=remote.get(key(r));return !old||old.updatedAt<r.updatedAt||(old.updatedAt===r.updatedAt&&sig(old)!==sig(r));});}catch{return true;}}
 function records(){const map=new Map(remote);for(const r of local()){const old=map.get(key(r));if(!old||old.updatedAt<=r.updatedAt)map.set(key(r),r);}return [...map.values()].map(r=>structuredClone(r));}
 let progressText='';let lastPending:string[]=[];
 function report(){return progressText||lastPending.join(' • ');}
 async function syncImpl(full:boolean){
  const errors:string[]=[];progressText='Consultando registros';
  if(full||!initialized){try{const idx=await requestWorkspaceV64();if(!Array.isArray(idx.items))throw Error('Índice de anotações inválido.');const keys=new Set<string>();let readOk=true;for(const row of idx.items){if(typeof row.key!=='string'||typeof row.etag!=='string'){readOk=false;errors.push('Índice incompleto');continue;}keys.add(row.key);if(etags.get(row.key)===row.etag&&remote.has(row.key))continue;try{const record:unknown=await downloadWorkspaceV64(row.key,row.etag);if(!valid(record)||key(record)!==row.key)throw Error('Registro remoto inválido.');remote.set(row.key,record);etags.set(row.key,row.etag);}catch(e){readOk=false;errors.push(row.key+': '+(e instanceof Error?e.message:String(e)));}}if(readOk)for(const k of remote.keys())if(!keys.has(k)){remote.delete(k);etags.delete(k);}const incoming=[...remote.values()].filter(r=>r.kind==='note');const copies:StudioNote[]=[];for(const n of d.readNotes()){const old=remote.get('note/'+n.id);if(old&&old.updatedAt>=n.updatedAt&&JSON.stringify(old.data)!==JSON.stringify(n)&&ack[n.id]!==n.updatedAt){const copy={...n,id:crypto.randomUUID(),title:n.title+' — Cópia local recuperada',updatedAt:new Date().toISOString()};copies.push(copy);}}if(copies.length)d.mergeNotes(copies);d.mergeNotes(incoming.map(r=>r.data));for(const n of d.readNotes()){const old=remote.get('note/'+n.id);if(old&&old.updatedAt===n.updatedAt&&JSON.stringify(old.data)===JSON.stringify(n))ack[n.id]=n.updatedAt;}rememberAck();if(typeof window!=='undefined')window.dispatchEvent(new Event('mks-v55-notes-synced'));initialized=readOk;}catch(e){initialized=false;errors.push('Consulta: '+(e instanceof Error?e.message:String(e)));}}
  if(await d.flush()===false)errors.push('Gravação local não confirmada.');
  if(!initialized||errors.length){lastPending=errors;throw Error(errors.join(' • ')||'Consulta remota não confirmada.');}
  // Each record has its own failure boundary; upload notes before the large draft.
  const rows=local().sort((a,b)=>Number(a.kind==='workspace')-Number(b.kind==='workspace'));
  for(const r of rows){const old=remote.get(key(r));if(old&&old.updatedAt>r.updatedAt)continue;if(old&&old.updatedAt===r.updatedAt&&sig(old)===sig(r))continue;try{const label=r.kind==='note'?'Anotação '+String((r.data as StudioNote).title||r.id):'Cópia de trabalho '+r.id.slice(0,8);const etag=await uploadWorkspaceV64(r,msg=>{progressText=label+': '+msg;});remote.set(key(r),r);etags.set(key(r),etag);if(r.kind==='note'){ack[r.id]=r.updatedAt;rememberAck();}}catch(e){errors.push(key(r)+': '+(e instanceof Error?e.message:String(e)));}}
  if(await d.flush()===false)errors.push('Gravação local não confirmada.');lastPending=errors;progressText='';if(errors.length)throw Error(errors.join(' • '));return !pending();
 }
 function sync(full=false){if(flight)return flight;flight=syncImpl(full).finally(()=>{flight=null;progressText='';});return flight;}
 return {sync,pending,records,restoreRecords,report};
}
