import {chunksV92,digestV92} from './activity-sync-v92';
import {trashRequest} from './trash-v33';

// A snapshot must be recoverable before the original can be removed.
export async function sendTrash167(action:'delete'|'archive',id:string,snapshot?:unknown,deletedAt?:string){
 const payload={id,action,snapshot,deletedAt};
 const raw=JSON.stringify(snapshot);
 if(!raw||new TextEncoder().encode(JSON.stringify(payload)).length<=1800000){
  try{return await trashRequest(payload);}
  catch(e){if(!raw||!String(e).includes('HTTP 413'))throw e;}
 }
 const digest=await digestV92(raw);
 const parts=chunksV92(raw);
 if(parts.length>400)throw Error('Cópia da lixeira excede o limite de transferência. Original preservado.');
 const hashes=await Promise.all(parts.map(digestV92));
 const manifest={id,digest,hashes};
 const check=await trashRequest({...manifest,action:'check-167'});
 if(check.digest!==digest||!Array.isArray(check.missing))throw Error('Servidor não confirmou a lista de partes da lixeira.');
 for(const hash of new Set<string>(check.missing)){
  const index=hashes.indexOf(hash);
  if(index<0)throw Error('Parte da lixeira desconhecida.');
  const ack=await trashRequest({id,action:'part-167',hash,data:parts[index]});
  if(ack.hash!==hash)throw Error('Parte da lixeira não confirmada.');
 }
 const result=await trashRequest({...manifest,action:'commit-167',operation:action,deletedAt});
 if(result.digest!==digest)throw Error('Confirmação incompleta da lixeira.');
 return result;
}
