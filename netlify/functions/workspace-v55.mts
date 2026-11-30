import {getStore} from '@netlify/blobs';
import {authorize} from '../shared/auth.mjs';
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
const fail=(error:string,status=400)=>json({ok:false,error},status);
type RecordV55={kind:'note'|'workspace';id:string;updatedAt:string;data:unknown};
const validKey=(k:string)=>/^(note|workspace)\/[\w-]{1,100}$/.test(k);
const physical=/^((?:note|workspace)\/[\w-]{1,100})\/(\d{13})-([a-f0-9]{64})$/;
function valid(r:unknown):r is RecordV55{if(!r||typeof r!=='object')return false;const x=r as RecordV55;return typeof x.id==='string'&&validKey(x.kind+'/'+x.id)&&typeof x.updatedAt==='string'&&Number.isFinite(Date.parse(x.updatedAt))&&Date.parse(x.updatedAt)>=0&&!!x.data&&typeof x.data==='object';}
function latest(keys:string[]){const result=new Map<string,string>();for(const k of keys){const m=physical.exec(k);if(!m)continue;const old=result.get(m[1]);if(!old||old<k)result.set(m[1],k);}return result;}
async function sha(s:string){const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('');}
// Immutable version keys avoid destructive concurrent overwrites, including with Blobs v9.
export default async(req:Request)=>{const denied=await authorize(req);if(denied)return denied;try{
 const store=getStore({name:'marks-class-studio-workspace-v55',consistency:'strong'});
 const readLatest=async(k:string)=>{const entries=await store.list({prefix:k+'/'});const path=latest(entries.blobs.map(x=>x.key)).get(k);if(!path)return null;const data:unknown=await store.get(path,{type:'json'});if(!valid(data)||data.kind+'/'+data.id!==k)throw Error('Registro remoto inválido.');return {record:data,etag:path};};
 if(req.method==='GET'){const k=new URL(req.url).searchParams.get('key');if(k!==null){if(!validKey(k))return fail('Identificador inválido.');const entry=await readLatest(k);return entry?json({ok:true,...entry}):fail('Registro não encontrado.',404);}const result=await store.list();return json({ok:true,items:[...latest(result.blobs.map(x=>x.key))].map(([key,etag])=>({key,etag}))});}
 if(req.method!=='POST')return fail('Método inválido.',405);const body=await req.text();if(new TextEncoder().encode(body).length>4500000)return fail('Registro muito grande.',413);const r:unknown=JSON.parse(body);if(!valid(r))return fail('Registro inválido.');const k=r.kind+'/'+r.id;const path=k+'/'+String(Date.parse(r.updatedAt)).padStart(13,'0')+'-'+await sha(JSON.stringify(r));
 await store.setJSON(path,r);const verified:unknown=await store.get(path,{type:'json'});if(!valid(verified)||JSON.stringify(verified)!==JSON.stringify(r))return fail('Gravação não confirmada.',503);const entry=await readLatest(k);if(!entry)return fail('Índice não confirmado; cópia local mantida.',503);return json({ok:true,...entry});
 }catch(e){return fail(e instanceof Error?e.message:'Falha na sincronização.',500);}};
