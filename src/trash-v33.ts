import {centralFetch204} from './auth';
import {cloudJsonV57} from './cloud-json-v57';
import {hashV64} from './workspace-transfer-v64';
import {dataStorage,flushStorage} from './storage';
export type TrashRecord<T={id:string;updatedAt?:string}>={id:string;activity:T;deletedAt:string;restoredId?:string;restoredAt?:string};
const KEY='marks-class-studio:activity-trash:v33';
const endpoint='/.netlify/functions/delete-activity';
const PURGED122='mcs-activity-purged122';
export function purgedTrash122():Set<string>{try{return new Set(JSON.parse(dataStorage.getItem(PURGED122)||'[]'));}catch{return new Set();}}
export function forgetTrash122(ids:string[]){const gone=new Set([...purgedTrash122(),...ids]);dataStorage.setItem(PURGED122,JSON.stringify([...gone]));dataStorage.setItem(KEY,JSON.stringify(trashRows().filter(r=>!gone.has(r.id))));}

export function trashRows<T extends {id:string;updatedAt?:string}>():TrashRecord<T>[] {try{const rows=JSON.parse(dataStorage.getItem(KEY)||'[]');return Array.isArray(rows)?rows.filter(r=>!purgedTrash122().has(r.id)):[];}catch{return [];}}
export function mergeTrash<T extends {id:string;updatedAt?:string}>(rows:TrashRecord<T>[]):TrashRecord<T>[] {
 const map=new Map(trashRows<T>().map(r=>[r.id,r]));
 for(const r of rows){if(!r||!r.activity||r.activity.id!==r.id||purgedTrash122().has(r.id))continue;const old=map.get(r.id);if(!old||(!old.restoredId&&(r.restoredId||String(r.activity.updatedAt||'')>=String(old.activity.updatedAt||''))))map.set(r.id,r);}
 const result=[...map.values()];dataStorage.setItem(KEY,JSON.stringify(result));return result;
}
export async function trashRequest(body?:unknown,query=''){const r=await centralFetch204(endpoint+query,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(55000)}:{cache:'no-store',signal:AbortSignal.timeout(55000)});return await cloudJsonV57(r,endpoint);}
let trashFlight113:Promise<any>|undefined;let confirmedTrash113=new Set<string>();
export const hasRemoteTrash113=(id:string)=>confirmedTrash113.has(id);
export function noteRemoteTrash113(id:string){confirmedTrash113.add(id);}
export function pullTrash<T extends {id:string;updatedAt?:string}>(){if(trashFlight113)return trashFlight113;trashFlight113=(async()=>{const result=await trashRequest(undefined,'?protocol=113');if(!Array.isArray(result.ids)||result.ids.some((id:unknown)=>typeof id!=='string'||!/^[-\w]{1,150}$/.test(id)))throw Error('Índice da lixeira inválido.');if(Array.isArray(result.purgedIds))forgetTrash122(result.purgedIds.filter((id:unknown)=>typeof id==='string'));confirmedTrash113=new Set(result.ids);const local=new Map(trashRows<T>().map(r=>[r.id,r]));for(const id of result.ids as string[]){let offset=0,raw='',digest='';while(true){const j=await trashRequest(undefined,'?protocol=113&id='+encodeURIComponent(id)+'&offset='+offset+(digest?'&digest='+digest:''));if(!/^[a-f0-9]{64}$/.test(j.digest)||digest&&j.digest!==digest||typeof j.part!=='string'||!j.part.length)throw Error('Cópia da lixeira incompleta.');digest=j.digest;if(offset===0&&local.has(id)){const own=local.get(id)!;if(await hashV64(JSON.stringify(own))===digest)break;}raw+=j.part;if(j.next===null){if(await hashV64(raw)!==digest)throw Error('Integridade da lixeira não confirmada.');const record=JSON.parse(raw);if(record.id!==id||record.activity?.id!==id)throw Error('Cópia da lixeira inválida.');mergeTrash<T>([record]);break;}if(j.next!==offset+j.part.length||raw.length>192000000)throw Error('Segmento da lixeira inválido.');offset=j.next;}}
 if(!await flushStorage())throw Error('Cópia local da lixeira ainda não confirmada.');return {...result,data:trashRows<T>()};})().finally(()=>trashFlight113=undefined);return trashFlight113;}
export async function archiveLocal<T extends {id:string;updatedAt?:string}>(a:T){const row:TrashRecord<T>={id:a.id,activity:structuredClone(a),deletedAt:new Date().toISOString()};mergeTrash([row]);if(!await flushStorage())throw Error('Não foi possível gravar a cópia de segurança. Exclusão cancelada.');return row;}
