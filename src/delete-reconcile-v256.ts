// V256: only server-confirmed states may retire a legacy deletion with no snapshot.
export type DeleteState256={id:string;active:boolean;deleted:boolean;trash:boolean;purged:boolean};
export type DeleteDisposition256='confirmed'|'orphan'|'active'|'local'|'review';
export function deleteDisposition256(state:DeleteState256,local:boolean):DeleteDisposition256{
 if(state.active)return state.deleted||state.purged?'review':'active';
 if(state.deleted||state.purged)return 'confirmed';
 if(local)return 'local';
 if(state.trash)return 'review';
 return 'orphan';
}
export async function inspectLegacyDeletions256(ids:string[],request:(data:unknown)=>Promise<any>):Promise<DeleteState256[]>{
 if(!ids.length||ids.length>20||new Set(ids).size!==ids.length||ids.some(id=>!/^[-\w]{1,150}$/.test(id)))throw Error('IDs de exclusões antigas inválidos.');
 const answer=await request({action:'inspect-256',ids});
 if(answer?.ok!==true||answer.protocol!==256||!Array.isArray(answer.states)||answer.states.length!==ids.length)throw Error('Conferência incompleta de exclusões antigas.');
 const wanted=new Set(ids),seen=new Set<string>();
 for(const state of answer.states){
  if(!state||!wanted.has(state.id)||seen.has(state.id)||!['active','deleted','trash','purged'].every(k=>typeof state[k]==='boolean'))throw Error('Resposta inválida da conferência.');
  seen.add(state.id);
 }
 return answer.states;
}
export function compactDeleteErrors256(errors:Map<string,string>):string[]{
 const grouped=new Map<string,string[]>();
 for(const [id,message] of errors){
  const normalized=message.replace(/^Exclusão de “.*?” · /,'');
  const list=grouped.get(normalized)||[];list.push(id);grouped.set(normalized,list);
 }
 return [...grouped].map(([msg,ids])=>ids.length+' exclusão(ões): '+msg+' (ID'+(ids.length>1?'s':'')+': '+ids.slice(0,2).join(', ')+(ids.length>2?', +'+(ids.length-2):'')+').');
}
