import {agendaDue158} from '../shared/pedagogical-v158.mjs';
import {getStore} from '@netlify/blobs-push';
import {config136,due136,payload136,send136,hash136,type Device136} from '../shared/push-v136.mjs';
// Scheduled function: runs only on the production deployment, not in the browser.
export const config={schedule:'* * * * *'};
export default async()=>{
 const keys=config136();if(!keys)return new Response('Push não configurado.',{status:200});
 const store=getStore({name:'marks-class-studio-push-v136',consistency:'strong'});
 try{
  const aux=getStore({name:'marks-class-aux-v8',consistency:'strong'}),row=await aux.get('school-v135/school-v135',{type:'json'});
  const now=new Date(),groups:any[]=row?.item?due136(row.item,now):[];try{groups.push(...await agendaDue158(now));}catch{/* agenda failure must not block existing reminders */}
  // Remove only old delivery reservations (never school data), once per UTC day.
  if(now.getUTCHours()===4&&now.getUTCMinutes()===0){const before=new Date(now.getTime()-3*86400000).toISOString().slice(0,10);const receipts=await store.list({prefix:'sent/'});for(const r of receipts.blobs.filter(x=>x.key.split('/')[1]<before).slice(0,2000))await store.delete(r.key);}
  if(!groups.length)return new Response('Sem lembretes neste minuto.');
  const pin=await getStore({name:'marks-class-studio-app-pin-v142',consistency:'strong'}).get('config',{type:'json'});const scanner=getStore({name:'marks-class-studio-scanner-v68',consistency:'strong'}),rows=await store.list({prefix:'device/'});let sent=0,failed=0;
  await Promise.all(rows.blobs.slice(0,20).map(async x=>{
   try{const device=await store.get(x.key,{type:'json'}) as Device136|null;if(!device)return;
    const link=await scanner.get('link/'+device.linkId,{type:'json'});if(!link||link.revoked||(link.origin&&link.origin!==device.origin)){await store.delete(x.key);return;}const parent=link.parentId?await scanner.get('link/'+link.parentId,{type:'json'}):null;if(link.parentId&&(!parent||parent.revoked||(parent.origin&&parent.origin!==device.origin))){await store.delete(x.key);return;}if(pin&&(link.invitation||link.pinStamp!==pin.salt))return;
    for(const group of groups){if(group.at+60000<device.createdAt)continue;const payload=group.agenda||payload136(group,device.prefs);if(!payload)continue;
     const receipt='sent/'+group.id.slice(0,10)+'/'+device.id+'/'+hash136(group.id);
     // Reserve before send; concurrent cron retries cannot send twice. On ambiguous failures do not replay.
     const reservation=crypto.randomUUID();const claimed=await store.set(receipt,reservation,{onlyIfNew:true});if(!claimed.modified||await store.get(receipt,{type:'text'})!==reservation)continue;
     const fresh=await store.get(x.key,{type:'json'}) as Device136|null;if(!fresh||fresh.updatedAt!==device.updatedAt)continue;
     try{await send136(device.subscription,payload,keys);sent++;}catch(e){failed++;const status=Number((e as {statusCode?:number}).statusCode);if(status===404||status===410){await store.delete(x.key);break;}}
    }
   }catch{failed++;}
  }));return new Response('Push: '+sent+' aceito(s), '+failed+' falha(s).');
 }catch{return new Response('Falha na rotina Push.',{status:500});}
};
