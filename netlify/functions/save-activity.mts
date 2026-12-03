import {activitySegmentsV92} from '../shared/activity-segments-v92.mjs';
import { authorize } from '../shared/auth.mjs';
import { getStore } from '@netlify/blobs';
import { createHash } from 'node:crypto';
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
const hash=(s:string)=>createHash('sha256').update(s,'utf8').digest('hex');
const isHash=(x:unknown):x is string=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
async function pool<T,R>(items:T[],fn:(v:T)=>Promise<R>){const out:R[]=new Array(items.length);let i=0;await Promise.all(Array.from({length:Math.min(6,items.length)},async()=>{while(i<items.length){const j=i++;out[j]=await fn(items[j]);}}));return out;}
const validId=(x:unknown):x is string=>typeof x==='string'&&/^[\w-]{1,150}$/.test(x);
export default async(req:Request)=>{
 const denied=await authorize(req);if(denied)return denied;
 if(req.method!=='POST')return json({ok:false,error:'Método inválido.'},405);
 try{
  const b=await req.json(),action=b.action;const payload=action==='save-v92'?b.payload:b;
  const id=action==='save-v92'?payload?.id: b.id;
  if(!validId(id))return json({ok:false,error:'Identificador de atividade inválido.'},400);
  const store=getStore({name:'marks-class-activities',consistency:'strong'}),deleted=getStore({name:'marks-class-activity-deletions',consistency:'strong'}),parts=getStore({name:'marks-class-activity-parts-v92',consistency:'strong'});
  if(await deleted.get(id,{type:'json'}))return json({ok:false,error:'Atividade excluída; cópia local preservada para recuperação.'},410);
  const key=(h:string)=>id+'/'+h;
  if(action==='part-v92'){
   if(!isHash(b.hash)||typeof b.data!=='string'||!b.data.length||b.data.length>480000||hash(b.data)!==b.hash)return json({ok:false,error:'Segmento inválido.'},400);
   if(await parts.get(key(b.hash),{type:'json'})!==b.data)await parts.setJSON(key(b.hash),b.data);
   return json({ok:true,hash:b.hash});
  }
  const manifest=action==='parts-v92'||action==='commit-v92';
  if(manifest&&(!isHash(b.digest)||!Array.isArray(b.hashes)||!b.hashes.length||b.hashes.length>400||!b.hashes.every(isHash)||typeof b.updatedAt!=='string'))return json({ok:false,error:'Manifesto inválido.'},400);
  const old=await store.get(id,{type:'json'});const oldDigest=old?hash(JSON.stringify(old)):'';
  const stamp=manifest?b.updatedAt:payload?.updatedAt;
  if(old&&String(old.updatedAt||'')>String(stamp||''))return json({ok:false,error:'Existe uma cópia mais recente na nuvem. Nenhuma alteração local foi descartada.'},409);
  const reusable=new Map<string,string>();if(manifest&&old){for(const part of activitySegmentsV92(JSON.stringify(old)))reusable.set(hash(part),part);}
  if(action==='parts-v92'){
   if(oldDigest===b.digest)return json({ok:true,committed:true,digest:b.digest});
   const missing=(await pool([...new Set<string>(b.hashes)],async h=>{if(reusable.has(h))return null;const part=await parts.get(key(h),{type:'json'});return typeof part==='string'&&hash(part)===h?null:h;})).filter((h):h is string=>h!==null);
   return json({ok:true,missing});
  }
  let next=payload;
  if(action==='commit-v92'){
   if(oldDigest===b.digest)return json({ok:true,digest:b.digest,id});
   const hashes=[...new Set<string>(b.hashes)];const found=await pool(hashes,async h=>reusable.get(h)??await parts.get(key(h),{type:'json'}));if(found.some((p,i)=>typeof p!=='string'||hash(p)!==hashes[i]))return json({ok:false,error:'Segmento ausente; tente sincronizar novamente.'},409);const lookup=new Map(hashes.map((h,i)=>[h,found[i]]));const chunks:string[]=b.hashes.map((h:string)=>lookup.get(h));
   const raw=chunks.join('');if(hash(raw)!==b.digest)return json({ok:false,error:'Integridade dos segmentos não confirmada.'},422);
   next=JSON.parse(raw);if(next.id!==id||next.updatedAt!==b.updatedAt)return json({ok:false,error:'Manifesto não corresponde à atividade.'},422);
  }else if(action&&action!=='save-v92')return json({ok:false,error:'Ação inválida.'},400);
  if(!next||next.id!==id||!Array.isArray(next.pages)||!next.pages.length)return json({ok:false,error:'Documento inválido.'},400);
  const digest=hash(JSON.stringify(next));if((manifest||action==='save-v92')&&digest!==b.digest)return json({ok:false,error:'Integridade do documento não confirmada.'},422);
  // Recheck immediately before committing. Preserve the previous format so backups and older versions can still read the activity.
  const latest=await store.get(id,{type:'json'});if(await deleted.get(id,{type:'json'}))return json({ok:false,error:'Atividade excluída durante o envio.'},410);
  if(latest&&String(latest.updatedAt||'')>String(next.updatedAt||''))return json({ok:false,error:'Uma cópia mais recente foi salva durante o envio.'},409);
  if(!latest||hash(JSON.stringify(latest))!==digest)await store.setJSON(id,next);
  const confirmed=await store.get(id,{type:'json'});if(!confirmed||hash(JSON.stringify(confirmed))!==digest)return json({ok:false,error:'Gravação na nuvem não confirmada.'},503);
  // Temporary segments are retained only until successful commit. A retry can resume an interrupted upload.
  if(manifest)await pool([...new Set<string>(b.hashes)].filter(h=>!reusable.has(h)),h=>parts.delete(key(h)).catch(()=>{}));
  return json({ok:true,id,digest});
 }catch(e){return json({ok:false,error:'Falha ao gravar atividade: '+(e instanceof Error?e.message:String(e))},500);}
};
