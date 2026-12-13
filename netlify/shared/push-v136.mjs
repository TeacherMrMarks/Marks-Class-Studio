// Web Push transport and schedule. No student data or access tokens in logs.
import {createHash,createECDH,ECDH} from 'node:crypto';
import {cleanSchool135,schoolEvents135} from './school-v135.mjs';
export const hash136=s=>createHash('sha256').update(s).digest('hex');
export const id136=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
// V152: accept a copied assignment, quoted or wrapped Base64, and canonicalize
// to the raw P-256 VAPID keys required by web-push. Never return secret diagnostics.
function readKey152(raw,name,length){
 let value=String(raw??'').trim();
 if(!value)return {missing:true,key:null};
 value=value.replace(/^(?:export\s+)?[A-Z_][A-Z0-9_]*\s*=\s*/,prefix=>prefix.replace(/^export\s+/,'').split('=')[0].trim()===name?'':prefix).trim();
 if((value.startsWith('"')&&value.endsWith('"'))||(value.startsWith("'")&&value.endsWith("'")))value=value.slice(1,-1).trim();
 value=value.replace(/\s+/g,'');
 if(!value)return {missing:true,key:null};
 if(!/^[A-Za-z0-9+/_-]+={0,2}$/.test(value))return {missing:false,key:null};
 const bytes=Buffer.from(value.replace(/-/g,'+').replace(/_/g,'/'),'base64');
 if(bytes.length!==length||bytes.toString('base64').replace(/=+$/,'')!==value.replace(/-/g,'+').replace(/_/g,'/').replace(/=+$/,''))return {missing:false,key:null};
 return {missing:false,key:bytes};
}
export function diagnosePush147(env=process.env){
 const pub=readKey152(env.MCS_PUSH_PUBLIC_KEY,'MCS_PUSH_PUBLIC_KEY',65),priv=readKey152(env.MCS_PUSH_PRIVATE_KEY,'MCS_PUSH_PRIVATE_KEY',32);
 const strip=v=>String(v||'').trim().replace(/^(?:["'])(.*)["']$/,'$1').trim();
 const rawSubject=strip(env.MCS_PUSH_SUBJECT),owner=strip(env.MCS_OWNER_EMAIL);
 const subject=rawSubject?(rawSubject.includes(':')?rawSubject:'mailto:'+rawSubject):'mailto:'+owner;
 const fail=code=>({code,config:null});
 if(pub.missing||priv.missing)return fail(pub.missing&&priv.missing?'missing_both':pub.missing?'missing_public':'missing_private');
 let publicOk=!!pub.key&&pub.key[0]===4,privateOk=!!priv.key,derived;
 if(publicOk)try{ECDH.convertKey(pub.key,'prime256v1',undefined,undefined,'uncompressed');}catch{publicOk=false;}
 if(privateOk)try{const e=createECDH('prime256v1');e.setPrivateKey(priv.key);derived=e.getPublicKey();}catch{privateOk=false;}
 if(!publicOk||!privateOk)return fail(!publicOk&&!privateOk?'invalid_both':!publicOk?'invalid_public':'invalid_private');
 if(!derived.equals(pub.key))return fail('key_mismatch');
 if(!/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(subject)&&!/^https:\/\/[^\s]+$/.test(subject))return fail('invalid_subject');
 return {code:'ready',config:{publicKey:pub.key.toString('base64url'),privateKey:priv.key.toString('base64url'),subject}};
}
export function config136(env=process.env){return diagnosePush147(env).config;}
export function cleanSubscription136(raw){
 if(!raw||typeof raw.endpoint!=='string'||raw.endpoint.length>2048)return null;
 try{const u=new URL(raw.endpoint);const h=u.hostname;const allowed=h==='web.push.apple.com'||h.endsWith('.push.apple.com')||h==='fcm.googleapis.com'||h==='updates.push.services.mozilla.com'||h==='push.services.mozilla.com'||h.endsWith('.notify.windows.com');if(u.protocol!=='https:'||u.port||u.username||u.password||u.hash||!allowed)return null;const p=raw.keys?.p256dh,a=raw.keys?.auth;if(typeof p!=='string'||typeof a!=='string'||!/^[-_\w]{87}$/.test(p)||!/^[-_\w]{22}$/.test(a)||Buffer.from(p,'base64url').length!==65||Buffer.from(p,'base64url')[0]!==4||Buffer.from(a,'base64url').length!==16)return null;return {endpoint:u.href,keys:{p256dh:p,auth:a}};}catch{return null;}
}
export const prefs136=b=>({schedule:b?.schedule!==false,birthdays:b?.birthdays!==false,showNames:b?.showNames===true});
export function localClock136(instant){const f=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Sao_Paulo',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});const p=Object.fromEntries(f.formatToParts(instant).map(x=>[x.type,x.value]));return {date:new Date(+p.year,+p.month-1,+p.day,+p.hour,+p.minute),day:p.year+'-'+p.month+'-'+p.day,time:p.hour+':'+p.minute};}
export function due136(raw,instant=new Date()){
 const s=cleanSchool135(raw),groups=[];
 // A short catch-up window covers modest cron jitter, without replaying old lessons.
 for(let ago=1;ago>=0;ago--){const at=new Date(instant.getTime()-ago*60000),clock=localClock136(at);const events=schoolEvents135(s,clock.date).filter(e=>e.time===clock.time);if(events.length)groups.push({id:clock.day+':'+clock.time,at:Math.floor(at.getTime()/60000)*60000,events});}
 return groups;
}
// Keep the configured alert time and original class label; expand only known subject abbreviations.
function eventLine152(e){
 if(e.id.includes(':break:')){
  const text=e.detail.replace(/^Morning break/i,'Intervalo da manhã').replace(/^Afternoon break/i,'Intervalo da tarde').replace(/^Evening break/i,'Intervalo da noite').replace(/^Lunch break/i,'Intervalo para almoço').replace(/^Interval between shifts/i,'Intervalo entre turnos');
  return text;
 }
 return e.detail.replace(/\s*(?:\/|·)\s*LI\s*$/i,' · Língua Inglesa').replace(/\s*(?:\/|·)\s*PV\s*$/i,' · Projeto de Vida');
}
export function payload136(group,prefs){
 const schedule=group.events.filter(e=>!e.id.includes(':birthday:')&&prefs.schedule),birthdays=group.events.filter(e=>e.id.includes(':birthday:')&&prefs.birthdays);
 if(!schedule.length&&!birthdays.length)return null;
 const title=schedule.length&&birthdays.length?'Lembretes escolares':schedule.length?(schedule.every(e=>e.id.includes(':break:'))?'Horário de intervalo':'Horário escolar'):birthdays.length===1?birthdays[0].title:'Lembretes de aniversário';
 const lines=[...schedule.map(eventLine152),...birthdays.map(e=>prefs.showNames?(birthdays.length===1&&!schedule.length?e.detail:e.title+': '+e.detail):e.title+' — consulte o app')];
 return {title,body:lines.join('\n').slice(0,700),tag:'mcs-'+group.id,kind:schedule.length?'schedule':'birthdays'};
}
export async function send136(subscription,payload,config){const {default:push}=await import('web-push');return push.sendNotification(subscription,JSON.stringify(payload),{vapidDetails:config,TTL:120,urgency:'high',timeout:7000,topic:hash136(payload.tag).slice(0,32)});}
