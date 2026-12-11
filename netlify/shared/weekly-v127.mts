import {getStore} from '@netlify/blobs';
const store=(name:string)=>getStore({name,consistency:'strong'});
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
const fail=(error:string,status=400)=>json({ok:false,error},status);
const idOk=(x:unknown):x is string=>typeof x==='string'&&/^[\w-]{1,150}$/.test(x);
export function validWeek(x:unknown):x is string{if(typeof x!=='string'||!/^20\d\d-\d\d-\d\d$/.test(x))return false;const d=new Date(x+'T00:00:00Z');return Number.isFinite(+d)&&d.toISOString().slice(0,10)===x&&d.getUTCDay()===1;}
export function versionNumbers(a:any):number[]{return [...new Set<number>([Number(a.versionNumberV72)||1,...(Array.isArray(a.versionArchiveV72)?a.versionArchiveV72.map((v:any)=>Number(v.number)):[])])].filter(v=>Number.isSafeInteger(v)&&v>0).sort((x,y)=>x-y);}
const dayOk=(x:unknown):x is number=>Number.isInteger(x)&&Number(x)>=0&&Number(x)<=6;
const verOk=(x:unknown):x is number=>Number.isSafeInteger(x)&&Number(x)>0&&Number(x)<=10000;
type Entry={id:string;day:number;version:number};
const key=(week:string,e:Entry)=>`week/${week}/${e.day}/${e.id}/${e.version}`;
export async function weekly127(b:any,mobile:boolean){
 if(!validWeek(b.week))return fail('Escolha uma segunda-feira válida.');const week=b.week;
 const weekly=store('marks-class-weekly-v127'),activities=store('marks-class-activities'),deletions=store('marks-class-activity-deletions');
 const readActivity=async(id:string)=>{if(await deletions.get(id,{type:'json'}))return null;const a:any=await activities.get(id,{type:'json'});return a&&Array.isArray(a.pages)&&a.collection!=='reference'&&a.folderV66!=='documents'&&!a.blankDocumentV66?a:null;};
 if(b.action==='weekly-list127'||b.action==='mobile-weekly-list127'){
  const keys=(await weekly.list({prefix:'week/'+week+'/'})).blobs.map(x=>x.key).sort();const rows=[];const cursor=typeof b.cursor==='string'?b.cursor:'';const pending=keys.filter(k=>k>cursor);const batch=pending.slice(0,16);const found=await Promise.all(batch.map(async k=>{const [, ,ds,id,vs]=k.split('/');const day=Number(ds),version=Number(vs);if(!idOk(id)||!dayOk(day)||!verOk(version))return null;const a=await readActivity(id);if(!a||!versionNumbers(a).includes(version))return null;return {id,day,version,title:String(a.libraryName||a.title||'Atividade'),grade:String(a.grade||''),component:String(a.subject||a.component||''),category:String(a.title||''),updatedAt:String(a.updatedAt||'')};}));rows.push(...found.filter(Boolean));return json({ok:true,rows,next:pending.length>batch.length?batch.at(-1):null});
 }
 if(mobile)return fail('Acesso somente para consulta.',403);
 if(!['weekly-add127','weekly-remove127'].includes(b.action)||!Array.isArray(b.entries)||!b.entries.length||b.entries.length>100)return fail('Seleção inválida.');
 const entries:Entry[]=[];for(const e of b.entries){if(!idOk(e?.id)||!dayOk(e.day)||!verOk(e.version))return fail('Atividade ou dia inválido.');entries.push({id:e.id,day:e.day,version:e.version});}
 const unique=[...new Map(entries.map(e=>[key(week,e),e])).values()];
 if(b.action==='weekly-add127')for(const e of unique){const a=await readActivity(e.id);if(!a||!versionNumbers(a).includes(e.version))return fail('Uma atividade ou versão não está disponível na nuvem. Sincronize a Central e tente novamente.',409);}
 for(const e of unique){const k=key(week,e);if(b.action==='weekly-add127'){if(!await weekly.get(k,{type:'json'}))await weekly.setJSON(k,{id:e.id,day:e.day,version:e.version});if(!await weekly.get(k,{type:'json'}))return fail('Inclusão não confirmada. Atualize a lista e tente novamente.',503);}else{await weekly.delete(k);if(await weekly.get(k,{type:'json'}))return fail('Remoção não confirmada.',503);}}
 return json({ok:true});
}

// V135: backup of weekly associations, no private links or credentials.
export async function weeklyBackup135(b:any){
 const weekly=store('marks-class-weekly-v127'),activities=store('marks-class-activities'),deletions=store('marks-class-activity-deletions');
 const parse=(k:string)=>{const parts=k.split('/');if(parts.length!==5||parts[0]!=='week')return null;const [,week,ds,id,vs]=parts;const day=Number(ds),version=Number(vs);return validWeek(week)&&dayOk(day)&&idOk(id)&&verOk(version)?{week,day,id,version}:null;};
 if(b.action==='weekly-backup135'){const cursor=typeof b.cursor==='string'?b.cursor:'';const keys=(await weekly.list({prefix:'week/'})).blobs.map(x=>x.key).sort().filter(k=>k>cursor),batch=keys.slice(0,500);return json({ok:true,rows:batch.map(parse).filter(Boolean),next:keys.length>batch.length?batch.at(-1):null});}
 if(!Array.isArray(b.entries)||b.entries.length>50||b.entries.some((e:any)=>!validWeek(e?.week)||!dayOk(e.day)||!idOk(e.id)||!verOk(e.version)))return fail('Vínculos semanais inválidos.');let skipped=0;
 for(const e of b.entries){const k=key(e.week,e);if(await weekly.get(k,{type:'json'}))continue;const a:any=await activities.get(e.id,{type:'json'});if(await deletions.get(e.id,{type:'json'})||!a||!Array.isArray(a.pages)||a.collection==='reference'||a.folderV66==='documents'||a.blankDocumentV66||!versionNumbers(a).includes(e.version)){skipped++;continue;}await weekly.setJSON(k,{id:e.id,day:e.day,version:e.version});if(!await weekly.get(k,{type:'json'}))return fail('Vínculo semanal não confirmado.',503);}
 return json({ok:true,skipped});
}
