// Web Push transport and schedule. No student data or access tokens in logs.
import {createHash,createECDH} from 'node:crypto';
import {cleanSchool135,schoolEvents135} from './school-v135.mjs';
export const hash136=s=>createHash('sha256').update(s).digest('hex');
export const id136=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
export function diagnosePush147(env=process.env){
 const normalize=v=>String(v||'').trim().replace(/^(["'])(.*)\1$/,'$2').trim().replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 const publicKey=normalize(env.MCS_PUSH_PUBLIC_KEY),privateKey=normalize(env.MCS_PUSH_PRIVATE_KEY);
 const rawSubject=String(env.MCS_PUSH_SUBJECT||'').trim().replace(/^(["'])(.*)\1$/,'$2');const owner=String(env.MCS_OWNER_EMAIL||'').trim();
 const subject=rawSubject?(rawSubject.includes(':')?rawSubject:'mailto:'+rawSubject):'mailto:'+owner;
 if(!publicKey||!privateKey)return {code:!publicKey&&!privateKey?'missing_both':!publicKey?'missing_public':'missing_private',config:null};
 if(!/^[-_A-Za-z0-9]{87}$/.test(publicKey)||!/^[-_A-Za-z0-9]{43}$/.test(privateKey))return {code:'invalid_format',config:null};
 if(!/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/.test(subject)&&!/^https:\/\/[^\s]+$/.test(subject))return {code:'invalid_subject',config:null};
 try{const e=createECDH('prime256v1');e.setPrivateKey(Buffer.from(privateKey,'base64url'));if(e.getPublicKey().toString('base64url')!==publicKey)return {code:'key_mismatch',config:null};return {code:'ready',config:{publicKey,privateKey,subject}};}catch{return {code:'invalid_format',config:null};}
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
export function payload136(group,prefs){const schedule=group.events.filter(e=>!e.id.includes(':birthday:')&&prefs.schedule),birthdays=group.events.filter(e=>e.id.includes(':birthday:')&&prefs.birthdays);if(!schedule.length&&!birthdays.length)return null;const lines=[...schedule.map(e=>e.detail),...birthdays.map(e=>prefs.showNames?e.title+': '+e.detail:e.title+' — consulte o app')];return {title:schedule.length&&birthdays.length?'Lembretes escolares':schedule.length?'Horário escolar':birthdays.length===1?birthdays[0].title:'Lembretes de aniversário',body:lines.join('\n').slice(0,700),tag:'mcs-'+group.id,kind:schedule.length?'schedule':'birthdays'};}
export async function send136(subscription,payload,config){const {default:push}=await import('web-push');return push.sendNotification(subscription,JSON.stringify(payload),{vapidDetails:config,TTL:120,urgency:'high',timeout:7000,topic:hash136(payload.tag).slice(0,32)});}
