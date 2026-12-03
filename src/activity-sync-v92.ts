import {activitySegmentsV92} from '../netlify/shared/activity-segments-v92.mjs';
import {cloudJsonV57} from './cloud-json-v57';
const endpoint='/.netlify/functions/save-activity';
const load='/.netlify/functions/load-activity';
const encoder=new TextEncoder();
export const digestV92=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
export const chunksV92=activitySegmentsV92;
async function post(body:unknown){return cloudJsonV57(await fetch(endpoint,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(55000)}),'save-activity');}
export async function saveActivityV92(payload:{id:string;updatedAt:string}){const raw=JSON.stringify(payload),digest=await digestV92(raw);if(encoder.encode(raw).length<=1800000){const j=await post({action:'save-v92',payload,digest});if(j.digest!==digest)throw Error('Servidor não confirmou a integridade da atividade. Confira o deploy V92.');return;}
 const parts=chunksV92(raw);if(parts.length>400)throw Error('Atividade acima do limite de 400 segmentos; exporte um backup e divida o documento.');const hashes=await Promise.all(parts.map(digestV92));const manifest={id:payload.id,updatedAt:payload.updatedAt,digest,hashes};
 const state=await post({action:'parts-v92',...manifest});if(state.digest===digest&&state.committed===true)return;if(!Array.isArray(state.missing))throw Error('Servidor não oferece envio segmentado. Confira o deploy V92.');
 for(const hash of new Set<string>(state.missing)){const i=hashes.indexOf(hash);if(i<0)throw Error('Segmento solicitado inválido.');const ack=await post({action:'part-v92',id:payload.id,hash,data:parts[i]});if(ack.hash!==hash)throw Error('Segmento não confirmado.');}
 const ack=await post({action:'commit-v92',...manifest});if(ack.digest!==digest)throw Error('Atividade não confirmada integralmente.');
}
export async function loadLargeActivityV92(id:string,digest:string){let offset=0,raw='';while(true){const j=await cloudJsonV57(await fetch(load+'?id='+encodeURIComponent(id)+'&offset='+offset+'&digest='+encodeURIComponent(digest),{cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(55000)}),'load-activity');if(j.digest!==digest||typeof j.part!=='string'||!j.part.length)throw Error('Atividade alterada durante a leitura; tente novamente.');raw+=j.part;if(j.next===null)break;if(j.next!==offset+j.part.length||raw.length>192000000)throw Error('Segmento de leitura inválido.');offset=j.next;}if(await digestV92(raw)!==digest)throw Error('Integridade da atividade recebida não confirmada.');const value=JSON.parse(raw);if(value.id!==id)throw Error('Identificador recebido incorreto.');return value;}
