import {createHash} from 'node:crypto';
import { authorize } from '../shared/auth.mjs';
import { getStore } from '@netlify/blobs';
const json=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'private, no-store'}});
const valid=(id:unknown):id is string=>typeof id==='string'&&/^[\w-]{1,150}$/.test(id);
const activityValid=(a:any,id:string)=>a&&a.id===id&&typeof a.title==='string'&&Array.isArray(a.pages)&&a.pages.length>0&&a.pages.every((p:any)=>p&&typeof p.html==='string'&&valid(p.id));
const restoredId=async(id:string)=>'mcs-restored-'+Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(id)))).slice(0,20).map(x=>x.toString(16).padStart(2,'0')).join('');
export default async(req:Request)=>{
 const denied=await authorize(req);if(denied)return denied;
 const store=getStore({name:'marks-class-activities',consistency:'strong'});
 const deleted=getStore({name:'marks-class-activity-deletions',consistency:'strong'});
 const trash=getStore({name:'marks-class-activity-trash-v33',consistency:'strong'});
 try{
  if(req.method==='GET'){
   const url=new URL(req.url);if(url.searchParams.get('protocol')==='113'){
    const id=url.searchParams.get('id');if(id!==null){if(!valid(id))return json({ok:false,error:'ID inválido'},400);const record=await trash.get('item/'+id,{type:'json'});if(!record)return json({ok:false,error:'Cópia não localizada'},404);const raw=JSON.stringify(record),offset=Number(url.searchParams.get('offset')||0);if(!Number.isSafeInteger(offset)||offset<0||offset>=raw.length)return json({ok:false,error:'Posição inválida'},400);const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(raw))),x=>x.toString(16).padStart(2,'0')).join('');if(url.searchParams.has('digest')&&url.searchParams.get('digest')!==digest)return json({ok:false,error:'Cópia alterada durante a consulta'},409);let end=Math.min(offset+480000,raw.length);if(end<raw.length&&/[\uD800-\uDBFF]/.test(raw[end-1]))end--;return json({ok:true,digest,part:raw.slice(offset,end),next:end===raw.length?null:end});}
    const result=await trash.list({prefix:'item/'});return json({ok:true,ids:result.blobs.map(b=>b.key.slice(5)),purgedIds:(await trash.list({prefix:'purged/'})).blobs.map(b=>b.key.slice(7)),recoveryDone:!!await trash.get('migration/recovery-v33',{type:'json'})});
   }
   const result=await trash.list({prefix:'item/'});
   const data=(await Promise.all(result.blobs.map(b=>trash.get(b.key,{type:'json'})))).filter(Boolean);
   return json({ok:true,data,recoveryDone:!!await trash.get('migration/recovery-v33',{type:'json'})});
  }
  if(req.method!=='POST')return json({ok:false,error:'Método inválido'},405);
  const b=await req.json();
  // V256: authenticated, read-only reconciliation. Confirm absence in all stores
  // before the client can retire a legacy queue entry without a recoverable snapshot.
  if(b.action==='inspect-256'){
   if(!Array.isArray(b.ids)||!b.ids.length||b.ids.length>20||!b.ids.every(valid)||new Set(b.ids).size!==b.ids.length)return json({ok:false,error:'Lista de conferência inválida.'},400);
   const states=[];
   for(let i=0;i<b.ids.length;i+=5){
    const batch=await Promise.all((b.ids.slice(i,i+5) as string[]).map(async id=>{
     const [active,marker,copy,purged]=await Promise.all([store.getMetadata(id),deleted.getMetadata(id),trash.getMetadata('item/'+id),trash.getMetadata('purged/'+id)]);
     return {id,active:active!==null,deleted:marker!==null,trash:copy!==null,purged:purged!==null};
    }));
    states.push(...batch);
   }
   return json({ok:true,protocol:256,states});
  }
  if(b.action==='seed-complete'){await trash.setJSON('migration/recovery-v33',{done:true});return json({ok:true});}
  const id=b.id;if(!valid(id))return json({ok:false,error:'ID inválido'},400);
  const key='item/'+id;const existing=await trash.get(key,{type:'json'});const purged=await trash.get('purged/'+id,{type:'json'});
  // The check and upload phases never modify an activity or a trash record.
  const segmented=b.action==='commit-167';
  const hashOk=(h:unknown):h is string=>typeof h==='string'&&/^[a-f0-9]{64}$/.test(h);
  const hash=(s:string)=>createHash('sha256').update(s,'utf8').digest('hex');
  const partKey=(h:string)=>'transfer167/'+id+'/'+h;
  if(b.action==='part-167'){
   if(!hashOk(b.hash)||typeof b.data!=='string'||!b.data.length||b.data.length>480000||hash(b.data)!==b.hash)return json({ok:false,error:'Parte da lixeira inválida.'},400);
   if(!purged)await trash.setJSON(partKey(b.hash),b.data);
   return json({ok:true,hash:b.hash});
  }
  if(b.action==='check-167'||segmented){
   if(!hashOk(b.digest)||!Array.isArray(b.hashes)||!b.hashes.length||b.hashes.length>400||!b.hashes.every(hashOk))return json({ok:false,error:'Lista de partes inválida.'},400);
   const hashes:string[]=b.hashes;
   if(b.action==='check-167'){
    const keys=purged||existing?[]:(await trash.list({prefix:'transfer167/'+id+'/'})).blobs.map(x=>x.key);
    return json({ok:true,digest:b.digest,missing:purged||existing?[]:hashes.filter(h=>!keys.includes(partKey(h)))});
   }
   if(!['delete','archive'].includes(b.operation))return json({ok:false,error:'Operação inválida.'},400);
   b.action=b.operation;b.snapshot=undefined;
   if(!purged&&!existing){
    const parts:string[]=[];
    for(let i=0;i<hashes.length;i+=8){
     const batch=await Promise.all(hashes.slice(i,i+8).map(async h=>{
      const text=await trash.get(partKey(h),{type:'json'});
      if(typeof text!=='string'||hash(text)!==h)throw Error('Parte da lixeira ausente ou inválida.');
      return text;
     }));
     parts.push(...batch);
    }
    const raw=parts.join('');
    if(hash(raw)!==b.digest)return json({ok:false,error:'A cópia da lixeira está incompleta.'},409);
    b.snapshot=JSON.parse(raw);
    if(!activityValid(b.snapshot,id))return json({ok:false,error:'Cópia inválida.'},400);
   }
  }
  async function confirmed(){
   if(segmented){
    const hashes=Array.from(new Set<string>(b.hashes));
    for(let i=0;i<hashes.length;i+=12)await Promise.allSettled(hashes.slice(i,i+12).map(h=>trash.delete(partKey(h))));
   }
   return json({ok:true,id,...(segmented?{digest:b.digest}:{})});
  }
  if(b.action==='purge'){if(b.confirm!==true||!await deleted.get(id,{type:'json'})||await store.get(id,{type:'json'}))return json({ok:false,error:'Exclusão da atividade ainda não confirmada.'},409);if(!existing&&!purged)return json({ok:false,error:'Cópia não localizada na lixeira.'},404);await trash.setJSON('purged/'+id,{id});await trash.delete(key);if(await trash.get(key,{type:'json'}))return json({ok:false,error:'Exclusão definitiva pendente.'},503);return json({ok:true});}
  if(purged){if(b.action==='restore')return json({ok:false,error:'Atividade excluída definitivamente.'},409);return json({ok:true,purged:true,id,...(segmented?{digest:b.digest}:{})});}
  if(b.action==='archive'){
   if(!existing&&!activityValid(b.snapshot,id))return json({ok:false,error:'Cópia inválida'},400);
   if(!existing)await trash.setJSON(key,{id,activity:b.snapshot,deletedAt:b.deletedAt||new Date().toISOString()});
   return await confirmed();
  }
  if(b.action==='restore'){
   if(existing?.restoredId){const restored=await store.get(existing.restoredId,{type:'json'});if(!restored||await deleted.get(existing.restoredId,{type:'json'}))return json({ok:false,error:'Esta cópia já foi restaurada anteriormente.'},409);return json({ok:true,data:restored,record:existing});}
   const snapshot=existing?.activity||b.snapshot;
   if(!activityValid(snapshot,id))return json({ok:false,error:'Cópia não encontrada na lixeira'},404);
   const rid=await restoredId(id);
   if(await deleted.get(rid,{type:'json'}))return json({ok:false,error:'A cópia restaurada já foi excluída. Consulte a lixeira.'},409);
   const now=new Date().toISOString();const copy=await store.get(rid,{type:'json'})||{...snapshot,id:rid,updatedAt:now};
   await store.setJSON(rid,copy);
   const record={id,activity:snapshot,deletedAt:existing?.deletedAt||b.deletedAt||now,restoredId:rid,restoredAt:now};
   await trash.setJSON(key,record);return json({ok:true,data:copy,record});
  }
  if(b.action&&b.action!=='delete')return json({ok:false,error:'Ação inválida'},400);
  const old=await store.get(id,{type:'json'});
  const supplied=activityValid(b.snapshot,id)?b.snapshot:null;
  const snapshot=old&&(!supplied||String(old.updatedAt||'')>String(supplied.updatedAt||''))?old:supplied||old;
  if(b.snapshot!=null&&!supplied&&!existing)return json({ok:false,error:'Cópia local inválida. Original preservado.'},409);
  if(!existing&&snapshot)await trash.setJSON(key,{id,activity:snapshot,deletedAt:b.deletedAt||new Date().toISOString()});
  // Nunca apagar o original antes de gravar uma cópia recuperável.
  if(!existing&&!snapshot){if(await deleted.get(id,{type:'json'}))return json({ok:true,legacy:true});return json({ok:false,error:'Cópia não localizada. Exclusão cancelada.'},409);}
  await deleted.setJSON(id,{deleted:true});await store.delete(id);return await confirmed();
 }catch(error){return json({ok:false,error:String(error)},500);}
};
