import {sharingOwner283} from '../shared/sharing-v283.mjs';
import {remote236} from '../shared/remote-v236.mjs';
import {writeStudentNote233} from '../shared/mobile-notes-v128.mjs';
import {video206} from '../shared/video-v206.mjs';
import {audio182} from '../shared/audio-v182.mjs';
import {route158} from '../shared/pedagogical-v158.mjs';
import {getStore as pinStore142} from '@netlify/blobs-push';
import {validPin142,makePin142,verifyPin142,reservePinAttempt142} from '../shared/app-pin-v142.mjs';
import {cleanSchool135} from '../shared/school-v135.mjs';
import {subject131} from '../shared/subjects-v131.mjs';
import {APP_VERSION} from "../shared/app-version.mjs";
import {getStore} from '@netlify/blobs';
import {authorize} from '../shared/auth.mjs';
import {weekly127,weeklyBackup135} from '../shared/weekly-v127.mjs';
import {mobileAcervo126} from '../shared/mobile-acervo-v126.mjs';
import {routeQuestionAudio226} from '../shared/question-audio-v226.mjs';
import {routeAula225} from '../shared/aula-v225.mjs';
import {mobileHtml} from '../shared/scanner-mobile-v68.mjs';
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store, private','Referrer-Policy':'no-referrer'}});
const fail=(error:string,status=400)=>json({ok:false,error},status);
const hex=async(s:string)=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),n=>n.toString(16).padStart(2,'0')).join('');
const random=()=>Array.from(crypto.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
const text=(v:unknown,n:number)=>typeof v==='string'?v.slice(0,n):'';
const idOk=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
type Q={id:string;number:string;name:string;prompt:string;correct:string;expected:string;justification:string;points:number|null;skills:string[]};
type OpticalBubble={number:string;letter:string;x:number;y:number;rx:number;ry:number};
type OpticalSheet={layout?:'v97';index:number;copy:number;qr:{x:number;y:number;w:number;h:number};marker:{rx:number;ry:number};bubbles:OpticalBubble[]};
type Print={opticalSheets?:OpticalSheet[];scoreRevisionV79?:boolean;printedCode?:string;registeredAt?:string;id:string;documentCode:string;title:string;grade:string;component:string;pageCount:number;questions:Q[];revision:string};
type AppKey={id:string;printId:string;year:string;term:string;className:string;version:string;archived:boolean;updatedAt:string;deletedAt?:string;wasActive?:boolean;qrAliases?:string[];linked?:boolean;inLibrary?:boolean;legacyDraft?:boolean};
type PurgedKey={id:string;documentCode:string;printedCode:string;version:string;purgedAt:string};
type Link={origin?:string;id:string;name:string;revoked:boolean;createdAt:string;pinStamp?:string;expires242?:number;invitation?:boolean;parentId?:string};
type Item={index:number;reading:string;score:number;max:number|null;status:string;reason:string};
const unit=(x:unknown):x is number=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=1;
function cleanOptical(raw:any,questions:Q[]):OpticalSheet[]|null{if(raw===undefined)return [];if(!Array.isArray(raw)||raw.length>1000)return null;const byNumber=new Map(questions.map(q=>[String(Number(q.number)),q]));if(raw.length&&byNumber.size!==questions.length)return null;const out:OpticalSheet[]=[];for(const [i,s] of raw.entries()){if(s?.index!==i||!Number.isSafeInteger(s.copy)||s.copy<0||!s.qr||!s.marker||![s.qr.x,s.qr.y,s.qr.w,s.qr.h,s.marker.rx,s.marker.ry].every(unit)||s.qr.w<=0||s.qr.h<=0||s.marker.rx<=0||s.marker.ry<=0||s.qr.x+s.qr.w>1||s.qr.y+s.qr.h>1||!Array.isArray(s.bubbles)||!s.bubbles.length||s.bubbles.length>100)return null;const bubbles:OpticalBubble[]=[];const seen=new Set<string>();for(const b of s.bubbles){if(!/^[1-9]\d*$/.test(b?.number)||!byNumber.get(b.number)?.correct||!/^[A-J]$/.test(b.letter)||![b.x,b.y,b.rx,b.ry].every(unit)||b.rx<=0||b.ry<=0||b.x-b.rx<0||b.x+b.rx>1||b.y-b.ry<0||b.y+b.ry>1||seen.has(b.number+':'+b.letter))return null;seen.add(b.number+':'+b.letter);bubbles.push({number:b.number,letter:b.letter,x:b.x,y:b.y,rx:b.rx,ry:b.ry});}for(const n of new Set(bubbles.map(b=>b.number)))if(!seen.has(n+':'+byNumber.get(n)?.correct))return null;out.push({...(s.layout==='v97'?{layout:'v97' as const}:{}),index:i,copy:s.copy,qr:{x:s.qr.x,y:s.qr.y,w:s.qr.w,h:s.qr.h},marker:{rx:s.marker.rx,ry:s.marker.ry},bubbles});}return out;}
function cleanPrint(raw:any):Omit<Print,'id'>|null{if(!raw||typeof raw!=='object'||!Array.isArray(raw.questions)||!Number.isInteger(raw.pageCount)||raw.pageCount<1||raw.pageCount>100)return null;const questions:Q[]=raw.questions.map((q:any)=>({id:text(q?.id,250),number:text(q?.number,20),name:text(q?.name,200),prompt:text(q?.prompt,20000),correct:/^[A-J]$/.test(q?.correct)?q.correct:'',expected:text(q?.expected,15000),justification:text(q?.justification,15000),points:typeof q?.points==='number'&&Number.isFinite(q.points)&&q.points>=0&&q.points<=10000?q.points:null,skills:Array.isArray(q?.skills)?q.skills.filter((s:unknown)=>['reading','listening','writing','speaking'].includes(String(s))):[]}));if(questions.some(q=>!q.id))return null;const opticalSheets=cleanOptical(raw.opticalSheets,questions);if(!opticalSheets)return null;return {...(opticalSheets.length?{opticalSheets}:{}), ...(typeof raw.printedCode==='string'&&/^\d{3,8}$/.test(raw.printedCode)?{printedCode:raw.printedCode}:{}),documentCode:text(raw.documentCode,200),title:text(raw.title,300),grade:text(raw.grade,150),component:text(raw.component,150),pageCount:raw.pageCount,questions,revision:text(raw.revision,64)};}
export default async(req:Request)=>{if(req.method==='GET'&&new URL(req.url).searchParams.get('modo')==='central'){try{const response=await fetch(new URL('/index.html',req.url),{redirect:'error',cache:'no-store'});if(!response.ok||!response.headers.get('content-type')?.includes('text/html'))throw Error('Central indisponível');const html=await response.text();if(!html.includes('id=\"app\"'))throw Error('Central indisponível');return new Response(html,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}});}catch{return new Response('Central indisponível. Retorne à tela de acesso e tente novamente.',{status:503,headers:{'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store'}});}}if(req.method==='GET')return new Response(mobileHtml,{headers:{'Content-Type':'text/html; charset=utf-8','X-MKS-App-Version':APP_VERSION,'Cache-Control':'no-store, no-cache, must-revalidate, max-age=0','Netlify-CDN-Cache-Control':'no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','Permissions-Policy':'camera=(self), microphone=(self)','Content-Security-Policy':"default-src 'none'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; worker-src 'self' blob:; manifest-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data: blob:; media-src blob:; base-uri 'none'; frame-src 'self' blob:; frame-ancestors 'self'"}});if(req.method!=='POST')return fail('Método inválido.',405);try{
 const raw=await req.text();if(new TextEncoder().encode(raw).length>4300000)return fail('Limite de envio excedido. Reduza a qualidade das capturas.',413);const b=JSON.parse(raw);const mobile=typeof b.action==='string'&&b.action.startsWith('mobile-');const store=getStore({name:'marks-class-studio-scanner-v68',consistency:'strong'});
 const get=async<T,>(k:string)=>await store.get(k,{type:'json'}) as T|null;
 const list=async<T,>(prefix:string)=>{const a=await store.list({prefix});return (await Promise.all(a.blobs.map(x=>get<T>(x.key)))).filter((v):v is NonNullable<typeof v>=>v!==null);};
 const pins=pinStore142({name:'marks-class-studio-app-pin-v142',consistency:'strong'});
 const pinConfig=()=>pins.get('config',{type:'json'}) as Promise<{salt:string;hash:string;updatedAt:number}|null>;
 const origin=new URL(req.url).origin;
 const usable=(x:Link|null)=>!!x&&!x.revoked&&(!x.origin||x.origin===origin);
 // PIN configuration is owner-only; anonymous login can issue a mobile credential, never an Identity session.
 const expired242=(l:Link|null)=>!!l?.expires242&&Date.now()>=l.expires242;
 if(b.action==='app-link-login230'){
  if(req.headers.get('Origin')&&req.headers.get('Origin')!==origin)return fail('Origem inválida.',403);
  if(await pinConfig())return fail('PIN obrigatório.',403);
  const supplied=req.headers.get('Authorization')?.replace(/^Bearer /,'')||'',prior=idOk(supplied)?await get<Link>('link/'+await hex(supplied)):null;
  if(!prior||expired242(prior)||!usable(prior)||prior.parentId&&!usable(await get<Link>('link/'+prior.parentId)))return fail('Convite revogado ou inválido.',401);
  if(!prior.invitation)return json({ok:true,token:supplied,origin,version:APP_VERSION});
  if(!idOk(b.deviceToken230))return fail('Identificador de dispositivo inválido.');
  const token=b.deviceToken230,id=await hex(token),old=await get<Link>('link/'+id);
  if(old){if(!usable(old)||old.invitation||old.parentId!==prior.id)return fail('Dispositivo incompatível.',409);return json({ok:true,token,origin,version:APP_VERSION});}
  const value:Link={id,origin,name:text(b.name,100)||'Dispositivo móvel',revoked:false,createdAt:new Date().toISOString(),parentId:prior.id};
  await store.setJSON('link/'+id,value);return json({ok:true,token,origin,version:APP_VERSION});
 }
 if(['app-pin-status142','app-pin-login142','app-pin-admin142','app-link-status143'].includes(b.action)){
  if(req.headers.get('Origin')&&req.headers.get('Origin')!==new URL(req.url).origin)return fail('Origem inválida.',403);
  if(b.action==='app-pin-admin142'){
   const denied=await authorize(req);if(denied)return denied;
   if(b.op==='set'){if(!validPin142(b.pin))return fail('Use de 4 a 12 dígitos.');const record=await makePin142(b.pin);await pins.setJSON('config',record);if((await pinConfig())?.salt!==record.salt)return fail('PIN não confirmado na nuvem. Tente novamente.',503);}
   else if(b.op==='remove'){await pins.delete('config');if(await pinConfig())return fail('Desativação não confirmada.',503);}else if(b.op!=='status')return fail('Operação inválida.');
   return json({ok:true,enabled:!!await pinConfig()});
  }
  if(b.action==='app-link-status143'){const supplied=req.headers.get('Authorization')?.replace(/^Bearer /,'')||'';const x=idOk(supplied)?await get<Link>('link/'+await hex(supplied)):null;if(!x||!usable(x)||(x.parentId&&!usable(await get<Link>('link/'+x.parentId))))return fail('Link revogado ou inválido. Solicite um novo acesso.',401);return json({ok:true});}
  const config=await pinConfig();
  if(b.action==='app-pin-status142')return json({ok:true,enabled:!!config});
  if(!config)return fail('PIN ainda não definido na Central.',403);
  if(!validPin142(b.pin))return fail('Informe de 4 a 12 dígitos.',400);
  if(!await reservePinAttempt142(pins))return fail('Limite de tentativas atingido. Tente novamente em até 15 minutos.',429);
  if(!await verifyPin142(b.pin,config))return fail('PIN incorreto.',401);
  if((await pinConfig())?.salt!==config.salt)return fail('PIN alterado durante o acesso. Tente novamente.',409);
  // Preserve an already-issued device token, including its notification subscription.
  const supplied=req.headers.get('Authorization')?.replace(/^Bearer /,'')||'';
  const prior=idOk(supplied)?await get<Link>('link/'+await hex(supplied)):null;
  const parent=prior?.parentId?await get<Link>('link/'+prior.parentId):null;
  if(expired242(prior))return fail("Convite expirado.",401);
  if(b.viaLink===true&&(!prior||!usable(prior)||prior.parentId&&!usable(parent)))return fail('Link revogado ou inválido.',401);
  if(prior&&usable(prior)&&!prior.invitation&&b.viaLink!==true&&(!prior.parentId||usable(parent))){await store.setJSON('link/'+prior.id,{...prior,pinStamp:config.salt});return json({ok:true,token:supplied,origin,version:APP_VERSION});}
  const token=random(),id=await hex(token),value:Link={id,origin,name:text(b.name,100)||'Dispositivo PIN',revoked:false,createdAt:new Date().toISOString(),pinStamp:config.salt,...(prior&&usable(prior)&&(prior.invitation||b.viaLink===true)?{parentId:prior.parentId||prior.id}:{})};
  await store.setJSON('link/'+id,value);return json({ok:true,token,origin,version:APP_VERSION});
 }
 let link:Link|null=null;
 if(mobile){const token=req.headers.get('Authorization')?.replace(/^Bearer /,'')||'';if(!idOk(token))return fail('Acesso inválido.',401);link=await get<Link>('link/'+await hex(token));if(!link||expired242(link)||!usable(link)||(link.parentId&&!usable(await get<Link>('link/'+link.parentId))))return fail('Acesso revogado ou inválido.',401);const config=await pinConfig();if(config&&(link.invitation||link.pinStamp!==config.salt))return fail('PIN necessário. Entre novamente no aplicativo.',401);}else{const denied=await authorize(req);if(denied)return denied;}
 
 if(['sharing-v283','mobile-sharing-v283'].includes(b.action)){if(link?.invitation)return fail('Autorize o dispositivo primeiro.',403);return await sharingOwner283(b);}
 if(['remote236','mobile-remote236'].includes(b.action)){if(link?.invitation)return fail('Autorize o dispositivo primeiro.',403);return await remote236(b,store,mobile?link:null);}
 if(['question-audio226','mobile-question-audio226'].includes(b.action))return json({ok:true,...await routeQuestionAudio226(b,store)});
 if(['aula225','mobile-aula225'].includes(b.action))return json({ok:true,...await routeAula225(b,store)});
 if(['audio182','mobile-audio182'].includes(b.action))return await audio182(b,mobile);
 if(['video206','mobile-video206'].includes(b.action))return await video206(b,mobile);
 if(['mobile-pedagogical158','pedagogical158'].includes(b.action))return json({ok:true,...await route158(b,store)});
 if(mobile&&b.action==='mobile-device-check142')return json({ok:true,version:APP_VERSION});
 if(!mobile&&['weekly-backup135','weekly-restore135'].includes(b.action))return await weeklyBackup135(b);
 if(mobile&&b.action==='mobile-student-note233')return await writeStudentNote233(b);
 if(mobile&&b.action==='mobile-school-list135'){const aux=getStore({name:'marks-class-aux-v8',consistency:'strong'});const row=await aux.get('school-v135/school-v135',{type:'json'});return json({ok:true,school:row?.item?cleanSchool135(row.item):null});}
 if((mobile&&b.action==='mobile-weekly-list127')||(!mobile&&['weekly-list127','weekly-add127','weekly-remove127'].includes(b.action)))return await weekly127(b,mobile);
 if(mobile&&['mobile-acervo-list126','mobile-acervo-item126'].includes(b.action))return await mobileAcervo126(b,store);
 if(b.action==='register'){const p=cleanPrint(b.snapshot);if(!p)return fail('Versão de prova inválida.');const id=await hex(JSON.stringify(p));const previous=await get<Print>('print/'+id);const print={...p,id,registeredAt:previous?.registeredAt||new Date().toISOString()};if(!previous)await store.setJSON('print/'+id,print);const verified=await get<Print>('print/'+id);if(!verified||verified.id!==id)return fail('Registro não confirmado.',503);return json({ok:true,print:{id,documentCode:p.documentCode,title:p.title,pageCount:p.pageCount}});}
 // V79: create new scoring revisions for compatible previous print records; never rewrite old QR/result records.
 if(b.action==='update-scores-v79'){
  if(mobile||typeof b.documentCode!=='string'||!Array.isArray(b.versions)||b.versions.length>100)return fail('Atualização de valores inválida.');
  const existing=(await list<Print>('print/')).filter(p=>p.documentCode===b.documentCode);let updated=0;const pending:string[]=[];
  for(const v of b.versions){const desired=cleanPrint({documentCode:b.documentCode,title:v?.title,printedCode:v?.printedCode,pageCount:1,questions:v?.questions});if(!desired||!desired.questions.length||desired.questions.some(q=>q.points===null)){pending.push(text(v?.title,300));continue;}
   const compatible=(old:Print)=>old.title===desired.title&&(!old.printedCode||old.printedCode===desired.printedCode)&&old.questions.length===desired.questions.length&&old.questions.every((q,i)=>{const n=desired.questions[i];return q.id===n.id&&q.number===n.number&&q.correct===n.correct&&(q.correct||q.expected.trim()===n.expected.trim());});
   const latest=existing.filter(compatible).sort((a,z)=>Number(!!z.opticalSheets?.length)-Number(!!a.opticalSheets?.length)||(z.registeredAt||'').localeCompare(a.registeredAt||''))[0];if(!latest){pending.push(desired.title);continue;}
   if(latest.questions.every((q,i)=>q.points===desired.questions[i].points)){updated++;continue;}
   const {id:oldId,registeredAt:_,...base}=latest;const questions=latest.questions.map((q,i)=>({...q,points:desired.questions[i].points}));const revision=await hex(JSON.stringify({oldId,questions:questions.map(q=>q.points)}));const payload={...base,questions,revision,scoreRevisionV79:true};const id=await hex(JSON.stringify(payload));const prior=await get<Print>('print/'+id);if(!prior)await store.setJSON('print/'+id,{...payload,id,registeredAt:new Date().toISOString()});const verified=await get<Print>('print/'+id);if(verified?.id===id)updated++;else pending.push(desired.title);
  }return json({ok:true,updated,pending});
 }
 // V117: one canonical record with explicit library membership. Old keys remain where they were.
 const validKeyPrint=(p:Print|null):p is Print=>!!p&&!!p.title.trim()&&p.questions.length>0&&p.questions.length<=300&&!p.questions.some(q=>q.points===null||!q.number.trim()||!q.correct&&(!q.expected.trim()||/resposta não cadastrada/i.test(q.expected)))&&new Set(p.questions.map(q=>q.number)).size===p.questions.length;
 const belongs=(k:AppKey)=>k.inLibrary!==false;
 // Deleting a legacy activity key is a separate operation: never register or validate answers to trash it.
 if(b.action==='app-legacy-delete'){
  const raw=b.snapshot;const version=text(b.version,40);const p=cleanPrint(raw);
  if(!p||!p.documentCode.startsWith('MCS-D-')||!p.printedCode||!/^V[1-9]\d*$/.test(version))return fail('Identificação do gabarito anterior inválida.');
  const matches=(await Promise.all((await list<AppKey>('app-key/')).filter(k=>k.version===version).map(async k=>({k,p:await get<Print>('print/'+k.printId)})))).filter(x=>x.p?.documentCode===p.documentCode&&x.p?.printedCode===p.printedCode);
  if(matches.some(x=>!x.k.deletedAt))return fail('Este gabarito já está cadastrado. Reabra o acervo e exclua o registro correspondente.',409);
  if(matches.length)return json({ok:true,skipped:true});
  if((await list<PurgedKey>('app-purged/')).some(k=>k.documentCode===p.documentCode&&k.printedCode===p.printedCode&&k.version===version))return json({ok:true,skipped:true});
  const printId=await hex(JSON.stringify(p)),id=await hex(JSON.stringify([p.documentCode,p.printedCode,version]));const now=new Date().toISOString();
  if(!await get<Print>('print/'+printId))await store.setJSON('print/'+printId,{...p,id:printId,registeredAt:now});
  const year=text(b.year,4);const k:AppKey={id,printId,year:/^20\d{2}$/.test(year)?year:String(new Date().getFullYear()),term:text(b.term,1),className:text(b.className,100),version,archived:false,linked:true,inLibrary:false,legacyDraft:true,deletedAt:now,updatedAt:now,wasActive:false};
  await store.setJSON('app-key/'+id,k);const check=await get<AppKey>('app-key/'+id);if(!check?.deletedAt||check.printId!==printId)return fail('Exclusão não confirmada.',503);return json({ok:true,key:k});
 }
 if(b.action==='app-library-copy'||b.action==='app-library-remove'){
  if(!idOk(b.id))return fail('Gabarito inválido.');const k=await get<AppKey>('app-key/'+b.id);if(!k||k.deletedAt)return fail('Gabarito não encontrado.',404);
  const copy=b.action==='app-library-copy';if(copy&&(k.archived||k.legacyDraft||!validKeyPrint(await get<Print>('print/'+k.printId))))return fail('Revise as respostas e os pontos antes de enviar à biblioteca.');
  const next={...k,inLibrary:copy,updatedAt:new Date().toISOString()};await store.setJSON('app-key/'+k.id,next);const check=await get<AppKey>('app-key/'+k.id);if(!check||check.inLibrary!==copy)return fail('Alteração não confirmada.',503);
  if(!copy){await store.delete('app-active/'+k.id);if(await get<AppKey>('app-active/'+k.id))return fail('Retirada dos ativos não confirmada.',503);}return json({ok:true,key:next});
 }
 // Active copies retain membership only. Legacy active-only backups remain readable.
 const activeKeys=async()=>{const keys=await list<AppKey>('app-active/');return (await Promise.all(keys.map(async k=>await get<AppKey>('app-key/'+k.id)||k))).filter(k=>!k.deletedAt&&!k.archived&&belongs(k)&&!k.legacyDraft);};
 // V118: universal QR binds an immutable roster to exact active print revisions.
 type UniversalMember118={code:string;keyId:string;printId:string};
 type Universal118={id:string;members:UniversalMember118[];sheets:OpticalSheet[]};
 const code118=(v:unknown):v is string=>typeof v==='string'&&/^\d{4}$/.test(v)&&v!=='0000';
 if(b.action==='universal-register118'){
  if(mobile||!Array.isArray(b.members)||!b.members.length||b.members.length>9999)return fail('Seleção de versões inválida.');
  const members:UniversalMember118[]=b.members.map((m:any)=>({code:m?.code,keyId:m?.keyId,printId:m?.printId}));
  if(members.some(m=>!code118(m.code)||!idOk(m.keyId)||!idOk(m.printId))||new Set(members.map(m=>m.code)).size!==members.length||new Set(members.map(m=>m.keyId)).size!==members.length)return fail('Códigos ou gabaritos duplicados/inválidos.');
  let first:Print|undefined;const structure=(p:Print)=>JSON.stringify([p.documentCode,p.questions.map(q=>[q.number,!!q.correct]),(p.opticalSheets||[]).map(sh=>sh.bubbles.map(x=>[x.number,x.letter]))]);
  for(const m of members){const active=await get<AppKey>('app-active/'+m.keyId),key=await get<AppKey>('app-key/'+m.keyId),p=await get<Print>('print/'+m.printId);if(!active||active.printId!==m.printId||!key||key.printId!==m.printId||key.archived||key.deletedAt||!belongs(key)||key.legacyDraft||!validKeyPrint(p)||String(p.printedCode||'').padStart(4,'0')!==m.code||!p.opticalSheets?.length)return fail('Gabarito não ativo ou incompatível: '+m.code,409);if(!first)first=p;else if(structure(first)!==structure(p))return fail('Estruturas distintas; gere grupos separados.',409);}
  const sheets:OpticalSheet[]=first!.opticalSheets!.map((sh,index)=>{const nums=[...new Set(sh.bubbles.map(x=>x.number))];return {layout:'v97',index,copy:0,qr:{x:72/94,y:110/132,w:18/94,h:18/132},marker:{rx:.35/94,ry:.35/132},bubbles:nums.flatMap((n,i)=>sh.bubbles.filter(x=>x.number===n).map(x=>({...x,x:((b.layout121===true||b.layout120===true)?25+(x.letter.charCodeAt(0)-65)*10:15+(x.letter.charCodeAt(0)-65)*7.3)/94,y:(b.layout121===true?74+i*5.5:b.layout120===true?79+i*4.65:(b.layout119===true?49:45)+i*(b.layout119===true?6:7.1))/132,rx:(b.layout121===true?2.3:b.layout120===true?1.95:2.5)/94,ry:(b.layout121===true?2.3:b.layout120===true?1.95:2.5)/132})))};});
  if(sheets.some(sh=>sh.bubbles.some(x=>!/^[A-E]$/.test(x.letter))||new Set(sh.bubbles.map(x=>x.number)).size>10))return fail('Modelo óptico incompatível.');
  const id=await hex(JSON.stringify({members,sheets}));const group:Universal118={id,members,sheets};if(!await get<Universal118>('universal118/'+id))await store.setJSON('universal118/'+id,group);if((await get<Universal118>('universal118/'+id))?.id!==id)return fail('Grupo não confirmado.',503);return json({ok:true,id});
 }
 if(b.action==='mobile-universal118'||b.action==='mobile-universal-resolve118'){
  if(!mobile||!idOk(b.group)||!Number.isSafeInteger(b.block)||b.block<0)return fail('QR universal inválido.');const group=await get<Universal118>('universal118/'+b.group);if(!group||!group.sheets[b.block])return fail('Cartão universal não registrado.',404);
  if(b.action==='mobile-universal118')return json({ok:true,sheet:group.sheets[b.block]});
  if(!code118(b.code))return fail('Código inválido: use quatro dígitos.');const m=group.members.find(m=>m.code===b.code);if(!m)return fail('Código não pertence a esta avaliação.',404);const active=await get<AppKey>('app-active/'+m.keyId),k=await get<AppKey>('app-key/'+m.keyId);if(!active||active.printId!==m.printId||!k||k.printId!==m.printId||k.deletedAt||k.archived||!belongs(k)||k.legacyDraft)return fail('Gabarito deste caderno não está ativo ou foi alterado. Confira a central.',409);return json({ok:true,target:{id:m.keyId,printId:m.printId,block:b.block},sheets:group.sheets});
 }
 // V117: count current records, not old answer text embedded in saved activities.
 if(b.action==='app-counts-v112'){
  const [keys,active]=await Promise.all([list<AppKey>('app-key/'),list<AppKey>('app-active/')]);
  const byId=new Map(keys.map(k=>[k.id,k]));const live=[...byId.values()].filter(k=>!k.deletedAt&&!k.archived);const archived=[...byId.values()].filter(k=>!k.deletedAt&&k.archived);
  const activeIds=new Set(active.map(k=>byId.get(k.id)||k).filter(k=>!k.deletedAt&&!k.archived&&belongs(k)&&!k.legacyDraft).map(k=>k.id));
  const bySubject131={english:0,'life-project':0,other:0};const printIds=[...new Set(live.map(k=>k.printId))],subjects=new Map<string,ReturnType<typeof subject131>>();for(let i=0;i<printIds.length;i+=16)await Promise.all(printIds.slice(i,i+16).map(async id=>{subjects.set(id,subject131((await get<Print>('print/'+id))?.component));}));for(const k of live)bySubject131[subjects.get(k.printId)||'other']++;return json({ok:true,counts:{bySubject131,teacher:live.length,library:live.filter(belongs).length,active:activeIds.size,trash:[...byId.values()].filter(k=>!!k.deletedAt).length,archivedTeacher:archived.length,archivedLibrary:archived.filter(belongs).length}});
 }
 if(b.action==='app-reset-v122'){
  if(b.confirm!==true)return fail('Confirmação obrigatória.');
  const path='migration/reset-keys-v122';let state=await get<{ids:string[];done:boolean}>(path);
  if(state?.done)return json({ok:true,skipped:true});
  if(!state){state={ids:[...new Set([...(await list<AppKey>('app-key/')),...(await list<AppKey>('app-active/'))].map(k=>k.id))],done:false};await store.setJSON(path,state);}
  for(const id of state.ids){if(!idOk(id))continue;await store.setJSON('app-purged/'+id,{id,documentCode:'',printedCode:'',version:'',purgedAt:new Date().toISOString()});await store.delete('app-active/'+id);await store.delete('app-key/'+id);if(await get<AppKey>('app-key/'+id)||await get<AppKey>('app-active/'+id))return fail('Limpeza pendente.',503);}
  await store.setJSON(path,{...state,done:true});return json({ok:true});
 }
 if(b.action==='app-keys-list'||b.action==='app-active-list'||b.action==='app-trash-list'){
  const keys=b.action==='app-active-list'?await activeKeys():(await list<AppKey>('app-key/')).filter(k=>b.action==='app-trash-list'?!!k.deletedAt:!k.deletedAt&&(b.scope!=='library'||belongs(k)));return json({ok:true,...(b.action==='app-keys-list'?{reset122Done:!!(await get<{done:boolean}>('migration/reset-keys-v122'))?.done}:{}),...(b.action==='app-trash-list'?{purged:[]}:{ }),keys:(await Promise.all(keys.map(async k=>({...k,wasActive:b.action==='app-trash-list'?(k.wasActive||!!await get<AppKey>('app-active/'+k.id)):undefined,print:await get<Print>('print/'+k.printId)})))).filter(k=>k.print)});
 }
 // V117: permanent deletion is only permitted from the trash, never from a live key.
 if(b.action==='app-keys-purge'){
  if(!idOk(b.id))return fail('Gabarito inválido.');const k=await get<AppKey>('app-key/'+b.id);
  if(!k){if(await get<PurgedKey>('app-purged/'+b.id))return json({ok:true,skipped:true});return fail('Gabarito não encontrado.',404);}
  if(!k.deletedAt)return fail('Envie o gabarito à lixeira antes de excluir definitivamente.',409);
  if(b.confirm!==true||b.expectedUpdatedAt!==k.updatedAt)return fail('Confirme a exclusão do registro atual. Reabra a lixeira.',409);
  const marker:PurgedKey={id:k.id,documentCode:'',printedCode:'',version:'',purgedAt:new Date().toISOString()};
  await store.setJSON('app-purged/'+k.id,marker);if(!(await get<PurgedKey>('app-purged/'+k.id)))return fail('Exclusão não confirmada.',503);
  await store.delete('app-active/'+k.id);if(await get<AppKey>('app-active/'+k.id))return fail('Retirada dos ativos não confirmada.',503);
  const current=await get<AppKey>('app-key/'+k.id);if(!current?.deletedAt||current.updatedAt!==k.updatedAt)return fail('Gabarito alterado. Reabra a lixeira.',409);
  await store.delete('app-key/'+k.id);if(await get<AppKey>('app-key/'+k.id))return fail('Exclusão não confirmada.',503);
  // Preserve immutable print snapshots: they can be shared by other keys, old QR cards and results.
  return json({ok:true});
 }
 if(b.action==='app-keys-delete'||b.action==='app-keys-restore'){
  if(!idOk(b.id))return fail('Gabarito inválido.');const k=await get<AppKey>('app-key/'+b.id);if(!k)return fail('Gabarito não encontrado.',404);
  const next={...k,updatedAt:new Date().toISOString()};if(b.action==='app-keys-delete'){next.deletedAt=next.deletedAt||next.updatedAt;next.wasActive=next.wasActive||!!await get<AppKey>('app-active/'+k.id);}else {const p=await get<Print>('print/'+k.printId);if(!p)return fail('Conteúdo do gabarito indisponível.',404);if(k.linked||p.documentCode.startsWith('MCS-D-')){for(const other of await list<AppKey>('app-key/')){if(other.id===k.id||other.deletedAt||other.version!==k.version)continue;const op=await get<Print>('print/'+other.printId);if(op?.documentCode===p.documentCode&&op?.printedCode===p.printedCode)return fail('Já existe um gabarito para esta versão. Exclua o atual antes de restaurar o anterior.',409);}}delete next.deletedAt;}
  await store.setJSON('app-key/'+k.id,next);const check=await get<AppKey>('app-key/'+k.id);if(!check||!!check.deletedAt!==!!next.deletedAt)return fail('Alteração não confirmada.',503);if(b.action==='app-keys-delete'){await store.delete('app-active/'+k.id);}else if(next.wasActive&&belongs(next)&&!next.legacyDraft){await store.setJSON('app-active/'+k.id,{...next,wasActive:undefined});delete next.wasActive;await store.setJSON('app-key/'+k.id,next);}return json({ok:true,key:next});
 }
 if(b.action==='app-active-copy'){
  if(!idOk(b.id))return fail('Gabarito inválido.');const k=await get<AppKey>('app-key/'+b.id);if(!k||k.archived||k.deletedAt||!belongs(k)||k.legacyDraft)return fail('Envie um gabarito válido à biblioteca antes de ativar.');if(!validKeyPrint(await get<Print>('print/'+k.printId)))return fail('Revise as respostas e os pontos antes de ativar.');const copy={...k,archived:false,updatedAt:new Date().toISOString()};await store.setJSON('app-active/'+k.id,copy);const verified=await get<AppKey>('app-active/'+k.id);if(verified?.printId!==copy.printId)return fail('Cópia não confirmada.',503);return json({ok:true});
 }
 if(b.action==='app-active-remove'){if(!idOk(b.id))return fail('Gabarito inválido.');await store.delete('app-active/'+b.id);if(await get<AppKey>('app-active/'+b.id))return fail('Remoção não confirmada.',503);return json({ok:true});}
 if(b.action==='app-active-restore'){
  if(!idOk(b.id))return fail('Gabarito inválido.');if(await get<PurgedKey>('app-purged/'+b.id))return json({ok:true,skipped:true});if(await get<AppKey>('app-active/'+b.id))return json({ok:true,skipped:true});const canonical=await get<AppKey>('app-key/'+b.id);if(canonical&&(canonical.deletedAt||canonical.archived||!belongs(canonical)||canonical.legacyDraft))return json({ok:true,skipped:true});const p=cleanPrint(b.snapshot);if(!p)return fail('Backup ativo inválido.');const id=await hex(JSON.stringify(p));if(!await get<Print>('print/'+id))await store.setJSON('print/'+id,{...p,id,registeredAt:new Date().toISOString()});const k:AppKey={id:b.id,printId:id,year:text(b.year,4),term:text(b.term,1),className:text(b.className,100),version:text(b.version,40),archived:false,updatedAt:new Date().toISOString()};await store.setJSON('app-active/'+k.id,k);if(!(await get<AppKey>('app-active/'+k.id)))return fail('Cópia não confirmada.',503);return json({ok:true});
 }
 if(b.action==='app-keys-save'){
  if(b.source==='backup'&&idOk(b.restoreId)&&await get<PurgedKey>('app-purged/'+b.restoreId))return json({ok:true,skipped:true});
  let existing=idOk(b.keyId)?await get<AppKey>('app-key/'+b.keyId):null;
  if(existing?.deletedAt)return fail('Gabarito na lixeira. Restaure antes de editar.',409);
  if(existing&&b.expectedUpdatedAt&&existing.updatedAt!==b.expectedUpdatedAt)return fail('Gabarito alterado em outro dispositivo. Reabra antes de salvar.',409);
  if(b.keyId&&!existing)return fail('Gabarito não encontrado.',404);
  let print:Print|null=null;
  if(idOk(b.printId))print=await get<Print>('print/'+b.printId);
  else{const p=cleanPrint(b.snapshot);if(!p)return fail('Gabarito inválido.');const id=await hex(JSON.stringify(p));print={...p,id,registeredAt:new Date().toISOString()};if(!await get<Print>('print/'+id))await store.setJSON('print/'+id,print);}
  if(!print||(!(b.source==='backup'&&b.legacyDraft===true)&&!validKeyPrint(print)))return fail('Confira numeração, respostas esperadas e valores de todas as questões.');
  const year=text(b.year,4),term=text(b.term,1),className=text(b.className,100),version=text(b.version,40)||'Original';if(!/^20\d{2}$/.test(year)||!['1','2','3',''].includes(term))return fail('Ano letivo ou trimestre inválido.');
  // Match the stable printed identity, not the hash of the mutable answers.
  const linked=b.source==='activity'||existing?.linked===true||print.documentCode.startsWith('MCS-D-');if(existing&&linked){const old=await get<Print>('print/'+existing.printId);if(!old||old.documentCode!==print.documentCode||old.printedCode!==print.printedCode||existing.version!==version)return fail('Não altere a identidade de uma versão vinculada.',409);}
  if(linked&&!existing&&b.source!=='backup'){
   const candidates=(await Promise.all((await list<AppKey>('app-key/')).filter(k=>!k.deletedAt).map(async k=>({k,p:await get<Print>('print/'+k.printId)})))).filter(x=>x.p?.documentCode===print!.documentCode&&x.p?.printedCode===print!.printedCode&&x.k.version===version);
   const live=candidates.filter(x=>!x.k.deletedAt);if(live.length>1)return fail('Existem gabaritos duplicados desta versão. Exclua os excedentes pela biblioteca antes de importar.',409);
   existing=live[0]?.k||null;

   if(existing&&!existing.deletedAt&&!b.replaceExisting&&!existing.legacyDraft){
    if(b.inLibrary===true&&!belongs(existing)){if(existing.archived||!validKeyPrint(await get<Print>('print/'+existing.printId)))return fail('Revise ou desarquive o gabarito antes de enviar à biblioteca.');existing={...existing,inLibrary:true,updatedAt:new Date().toISOString()};await store.setJSON('app-key/'+existing.id,existing);if((await get<AppKey>('app-key/'+existing.id))?.inLibrary!==true)return fail('Envio à biblioteca não confirmado.',503);}
    return json({ok:true,key:existing,skipped:true});
   }
  }
  let id=existing?.id||(b.source==='backup'&&idOk(b.restoreId)?b.restoreId:random());
  // New registrations use fresh IDs; no deleted-record lookup is needed.
  if(b.source==='backup'&&await get<AppKey>('app-key/'+id))return json({ok:true,skipped:true});const previous=existing?await get<Print>('print/'+existing.printId):null;
  // Old printed cards remain valid only if the optical geometry is identical.
  const compatible=!!previous&&JSON.stringify(previous.opticalSheets||[])===JSON.stringify(print.opticalSheets||[])&&previous.documentCode===print.documentCode&&previous.printedCode===print.printedCode;
  const qrAliases=compatible?[...new Set([...(existing?.qrAliases||[]),previous!.id].filter(x=>x!==print!.id))].slice(-100):[];
  const key:AppKey={id,printId:print.id,year,term,className,version,linked,inLibrary:b.source==='backup'?b.inLibrary!==false:b.inLibrary===true?true:existing?belongs(existing):b.inLibrary===false?false:b.source!=='activity',...(b.source==='backup'&&b.legacyDraft===true?{legacyDraft:true}:{}),qrAliases:b.source==='backup'&&Array.isArray(b.qrAliases)?b.qrAliases.filter(idOk).slice(-100):qrAliases,archived:b.source==='backup'?b.archived===true:existing?.archived||false,...(b.source==='backup'&&typeof b.deletedAt==='string'?{deletedAt:b.deletedAt,wasActive:b.wasActive===true}:{}),updatedAt:new Date().toISOString()};await store.setJSON('app-key/'+id,key);const verified=await get<AppKey>('app-key/'+id);if(verified?.printId!==print.id)return fail('Gabarito não confirmado.',503);if(!key.deletedAt&&belongs(key)&&!key.legacyDraft&&await get<AppKey>('app-active/'+id))await store.setJSON('app-active/'+id,{...key,archived:false});return json({ok:true,key});
 }
 if(b.action==='app-keys-archive'){if(!idOk(b.id))return fail('Gabarito inválido.');const k=await get<AppKey>('app-key/'+b.id);if(!k||k.deletedAt)return fail('Gabarito não encontrado.',404);await store.setJSON('app-key/'+b.id,{...k,archived:b.archived===true,updatedAt:new Date().toISOString()});return json({ok:true});}
 if(b.action==='create-link'){if(b.expectedVersion!==undefined&&b.expectedVersion!==APP_VERSION)return fail('Versão do Scanner diferente da Central. Atualize a página.',409);const config=await pinConfig();const requested=b.invitation!==true&&idOk(b.deviceToken230)?b.deviceToken230:null;const token=requested||random(),id=await hex(token);if(requested){const old=await get<Link>('link/'+id);if(old){if(!usable(old)||old.invitation||old.parentId)return json({ok:false,error:'Dispositivo incompatível.',code:'device-conflict230'},409);await store.setJSON('link/'+id,{...old,pinStamp:config?.salt||''});return json({ok:true,token,id,origin,version:APP_VERSION});}}const value:Link={id,origin,name:text(b.name,100)||'Acesso móvel',revoked:false,createdAt:new Date().toISOString(),...(b.invitation===true?{invitation:true,expires242:Date.now()+600000}:config?{pinStamp:config.salt}:{})};await store.setJSON('link/'+id,value);return json({ok:true,token,id,origin:value.origin,version:APP_VERSION});}
 if(b.action==='authorize-device143'){const supplied=text(b.token,64),prior=idOk(supplied)?await get<Link>('link/'+await hex(supplied)):null;if(!prior||!usable(prior)||prior.invitation||prior.parentId&&!usable(await get<Link>('link/'+prior.parentId)))return fail('Dispositivo inválido.',404);const config=await pinConfig();await store.setJSON('link/'+prior.id,{...prior,pinStamp:config?.salt||''});return json({ok:true,token:supplied,origin,version:APP_VERSION});}
 if(b.action==='links')return json({ok:true,links:(await list<Link>('link/')).map(({pinStamp,...row})=>row),version:APP_VERSION});
 if(b.action==='revoke'||b.action==='delete-link'){if(!idOk(b.id))return fail('Link inválido.');const old=await get<Link>('link/'+b.id);if(old){if(b.action==='delete-link')await store.delete('link/'+b.id);else await store.setJSON('link/'+b.id,{...old,revoked:true});}return json({ok:true});}
 if(b.action==='results')return json({ok:true,results:await list('result/')});

 if(b.action==='mobile-list'){
  const keys=await activeKeys();const rows=await Promise.all(keys.map(async k=>{const p=await get<Print>('print/'+k.printId);return p?{id:k.id,printId:p.id,appKey:k,title:p.title,grade:p.grade,component:p.component,printedCode:p.printedCode||'',opticalCount:p.opticalSheets?.length||0,totalPoints:p.questions.reduce((a,q)=>a+(q.points??0),0)}:null;}));return json({ok:true,prints:rows.filter(Boolean),version:APP_VERSION});
 }
 if(!mobile||!idOk(b.id))return fail('Avaliação inválida.');const member=await get<AppKey>('app-active/'+b.id);const appKey=member&&(await get<AppKey>('app-key/'+b.id)||member);if(!appKey||appKey.archived||appKey.deletedAt||!belongs(appKey)||appKey.legacyDraft)return fail('Gabarito não está ativo. Atualize a lista.',404);const print=await get<Print>('print/'+appKey.printId);if(!print)return fail('Gabarito não encontrado.',404);
 if(b.action==='mobile-rubric')return json({ok:true,questions:print.questions,opticalSheets:print.opticalSheets||[],printId:print.id,qrAliases:appKey.qrAliases||[],printedCode:print.printedCode||''});
 if(b.action==='mobile-save')return fail('Correção temporária: o aplicativo não armazena novos resultados de alunos.',410);
 return fail('Ação inválida.');
 }catch(e){return fail(e instanceof Error?e.message:'Falha no corretor.',500);}};
