import {getStore} from '@netlify/blobs';
import {createHash} from 'node:crypto';
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
const pathPattern=/^(?:v64\/versions\/)?note\/([\w-]{1,100})\/(\d{13})-([a-f0-9]{64})$/;
const shaOk=(h:unknown):h is string=>typeof h==='string'&&/^[a-f0-9]{64}$/.test(h);
const store=()=>getStore({name:'marks-class-studio-workspace-v55',consistency:'strong'});
export function latestNotes128(paths:string[]){const latest=new Map<string,string>();for(const p of paths){const m=pathPattern.exec(p);if(!m)continue;const old=latest.get(m[1]);const rank=p.replace(/^v64\/versions\//,'');if(!old||rank>old.replace(/^v64\/versions\//,'')||(rank===old.replace(/^v64\/versions\//,'')&&p.startsWith('v64/')))latest.set(m[1],p);}return latest;}
export async function noteIndex128(id?:string){const s=store(),prefix=id?'note/'+id+'/':'note/';const lists=await Promise.all([s.list({prefix}),s.list({prefix:'v64/versions/'+prefix})]);return latestNotes128(lists.flatMap(x=>x.blobs.map(b=>b.key)));}
export async function readNote128(id:string,path?:string,includeDeleted=false){if(!/^[\w-]{1,100}$/.test(id))return null;const s=store();const p=path??(await noteIndex128(id)).get(id);if(!p)return null;const match=pathPattern.exec(p);if(!match||match[1]!==id)throw Error('Identificador de anotação inválido.');let r:any=await s.get(p,{type:'json'});if(!r)throw Error('Anotação remota não encontrada. Atualize o acervo.');if(p.startsWith('v64/')){const m=r;if(m.key!=='note/'+id||m.hash!==match[3]||String(Date.parse(m.updatedAt)).padStart(13,'0')!==match[2]||!Number.isSafeInteger(m.length)||m.length<1||m.length>128000000||!Array.isArray(m.parts)||m.parts.length!==Math.ceil(m.length/500000)||!m.parts.every(shaOk))throw Error('Manifesto de anotação inválido.');const parts:string[]=[];for(const h of m.parts){const v=await s.get('v64/chunks/'+h,{type:'json'});if(typeof v!=='string'||v.length>500000||hash(JSON.stringify(v))!==h)throw Error('Anotação incompleta na nuvem.');parts.push(v);}const raw=parts.join('');if(raw.length!==m.length||hash(raw)!==m.hash)throw Error('Integridade da anotação inválida.');r=JSON.parse(raw);}
 else if(hash(JSON.stringify(r))!==match[3])throw Error('Integridade da anotação inválida.');
 const n=r?.data;if(r?.kind!=='note'||r.id!==id||n?.id!==id||r.updatedAt!==n.updatedAt||String(Date.parse(r.updatedAt)).padStart(13,'0')!==match[2]||typeof n.title!=='string'||typeof n.html!=='string')throw Error('Anotação remota inválida.');return n.deletedAt&&!includeDeleted?null:{id,title:n.title,html:n.html,createdAt:n.createdAt,updatedAt:n.updatedAt,...(n.mobileHashV134?{mobileHashV134:n.mobileHashV134}:{}),...(n.student233?{student233:n.student233}:{}),...(n.deletedAt?{deletedAt:n.deletedAt}:{})};}


// V233: app writes only student-linked notes, using the same immutable workspace records.
// A stale edit is never accepted over a different confirmed revision.
export async function writeStudentNote233(b:any){
 const fail=(error:string,status=400)=>Response.json({ok:false,error},{status,headers:{'Cache-Control':'private, no-store'}});
 const n=b.note,ref=n?.student233,validId=(x:any)=>typeof x==='string'&&/^[\w-]{1,100}$/.test(x);
 if(!n||!validId(n.id)||!ref||!validId(ref.id)||!validId(ref.classId)||typeof n.title!=='string'||!n.title.trim()||n.title.length>200||typeof b.body!=='string'||b.body.length>200000||!Number.isFinite(Date.parse(n.createdAt))||!Number.isFinite(Date.parse(n.updatedAt)))return fail('Anotação inválida.');
 const s=store(),idx=await noteIndex128(n.id),priorPath=idx.get(n.id),prior=priorPath?await readNote128(n.id,priorPath,true):null;
 if(prior&&prior.student233?.id!==ref.id)return fail('O vínculo desta anotação não pode ser alterado.',409);
 if(!prior&&!n.id.startsWith('student233-'))return fail('Identificador novo inválido.');
 const school=await getStore({name:'marks-class-aux-v8',consistency:'strong'}).get('school-v135/school-v135',{type:'json'}) as any;
 const c=school?.item?.classes?.find((x:any)=>x.students?.some((a:any)=>a.id===ref.id)),a=c?.students?.find((x:any)=>x.id===ref.id);
 if(!a&&!prior)return fail('Aluno não encontrado no cadastro sincronizado.',409);
 const student233=a?{id:a.id,name:a.name,classId:c.id,className:c.name}:prior!.student233;
 const esc=(v:string)=>v.replace(/[&<>]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[x]!));
 const html=b.keepHtml&&prior?prior.html:b.body.split(/\r?\n/).map((x:string)=>'<p>'+(esc(x)||'<br>')+'</p>').join('');
 const data={id:n.id,title:n.title.trim(),html,createdAt:prior?.createdAt||new Date(n.createdAt).toISOString(),updatedAt:new Date(n.updatedAt).toISOString(),...(prior?.mobileHashV134?{mobileHashV134:prior.mobileHashV134}:{}),student233};
 if(prior&&prior.updatedAt===data.updatedAt&&!prior.deletedAt&&JSON.stringify(prior)===JSON.stringify(data))return Response.json({ok:true,note:prior},{headers:{'Cache-Control':'private, no-store'}});
 if(prior?.deletedAt||prior&&prior.updatedAt!==b.base||!prior&&b.base||prior&&Date.parse(data.updatedAt)<=Date.parse(prior.updatedAt))return fail('Anotação alterada na Central ou em outro aparelho. Cópia local preservada.',409);
 if(Date.parse(data.updatedAt)>Date.now()+86400000)return fail('Confira a data do dispositivo.');
 const record={kind:'note',id:data.id,updatedAt:data.updatedAt,data},path='note/'+data.id+'/'+String(Date.parse(data.updatedAt)).padStart(13,'0')+'-'+hash(JSON.stringify(record));
 await s.setJSON(path,record);const verified=await s.get(path,{type:'json'});if(JSON.stringify(verified)!==JSON.stringify(record)||(await noteIndex128(data.id)).get(data.id)!==path)return fail('Gravação não confirmada; cópia local preservada.',409);
 return Response.json({ok:true,note:data},{headers:{'Cache-Control':'private, no-store'}});
}
