import {getStore} from '@netlify/blobs-push';
import {diagnosePush147,hash136,id136,cleanSubscription136,prefs136,send136,type Device136} from '../shared/push-v136.mjs';
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer'}});
const fail=(error:string,status=400)=>json({ok:false,error},status);
export default async(req:Request)=>{
 if(req.method!=='POST')return fail('Método inválido.',405);
 try{
  const token=req.headers.get('Authorization')?.replace(/^Bearer /,'')||'',origin=new URL(req.url).origin;
  if(!id136(token))return fail('Abra o link privado original.',401);
  if(req.headers.get('Origin')&&req.headers.get('Origin')!==origin)return fail('Origem inválida.',403);
  const scanner=getStore({name:'marks-class-studio-scanner-v68',consistency:'strong'}),linkId=hash136(token),link=await scanner.get('link/'+linkId,{type:'json'});
  if(!link||link.revoked||(link.origin&&link.origin!==origin))return fail('Acesso revogado ou inválido.',401);
  const parent=link.parentId?await scanner.get('link/'+link.parentId,{type:'json'}):null;if(link.parentId&&(!parent||parent.revoked||(parent.origin&&parent.origin!==origin)))return fail('Link revogado ou inválido.',401);
  const pin=await getStore({name:'marks-class-studio-app-pin-v142',consistency:'strong'}).get('config',{type:'json'});if(pin&&(link.invitation||link.pinStamp!==pin.salt))return fail('Valide o PIN do aplicativo novamente.',401);
  const raw=await req.text();if(raw.length>12000)return fail('Solicitação muito grande.',413);let b:any;try{b=JSON.parse(raw);}catch{return fail('Solicitação inválida.');}
  const store=getStore({name:'marks-class-studio-push-v136',consistency:'strong'}),diagnostic=diagnosePush147(),config=diagnostic.config;
  if(b.action==='config')return json({ok:true,configured:!!config,diagnostic:diagnostic.code,publicKey:config?.publicKey||'',timeZone:'America/Sao_Paulo'});
  if(!id136(b.id))return fail('Dispositivo inválido.');
  const key='device/'+b.id,old=await store.get(key,{type:'json'}) as Device136|null;
  if(old&&(old.linkId!==linkId||old.origin!==origin))return fail('Dispositivo vinculado a outro acesso. Remova a assinatura do navegador e ative novamente.',409);
  if(b.action==='status')return json({ok:true,active:!!old&&!!config,registered:!!old,prefs:old?.prefs||prefs136(null),configured:!!config,lastTest:old?.lastTest||0});
  if(b.action==='disable'){if(old)await store.delete(key);return json({ok:true});}
  if(!config)return fail('Configure as chaves MCS_PUSH_PUBLIC_KEY e MCS_PUSH_PRIVATE_KEY no Netlify.',503);
  if(b.action==='subscribe'){
   const subscription=cleanSubscription136(b.subscription);if(!subscription||hash136(subscription.endpoint)!==b.id)return fail('Assinatura Push inválida ou não suportada.');
   if(!old){const rows=await store.list({prefix:'device/'});if(rows.blobs.length>=20)return fail('Limite de 20 dispositivos. Desative os antigos.',409);}
   const row:Device136={id:b.id,linkId,origin,subscription,prefs:prefs136(b.prefs),createdAt:old?.createdAt||Date.now(),updatedAt:Date.now(),lastTest:old?.lastTest};
   await store.setJSON(key,row);const checked=await store.get(key,{type:'json'});if(checked?.updatedAt!==row.updatedAt||checked?.prefs?.schedule!==row.prefs.schedule||checked?.prefs?.birthdays!==row.prefs.birthdays||checked?.prefs?.showNames!==row.prefs.showNames)return fail('Registro não confirmado.',503);return json({ok:true,prefs:checked.prefs});
  }
  if(!old)return fail('Ative as notificações neste dispositivo primeiro.',409);
  if(b.action==='test'){
   if(Date.now()-(old.lastTest||0)<30000)return fail('Aguarde 30 segundos entre testes.',429);
   await store.setJSON(key,{...old,lastTest:Date.now()});
   try{await send136(old.subscription,{title:'Marks Class Studio',body:'Teste V152 • Exemplo: 07:00 · Língua Inglesa · 1º Ano EM. Este não é um compromisso real.',tag:'mcs-test-'+Date.now(),kind:'test'},config);return json({ok:true,accepted:true});}catch(e){const code=Number((e as {statusCode?:number}).statusCode);if(code===404||code===410){await store.delete(key);return fail('Assinatura expirada. Ative novamente.',410);}if(code===401||code===403)return fail('O serviço Push rejeitou a autorização (HTTP '+code+'). Verifique se as chaves atuais são as mesmas da assinatura deste dispositivo; se mudou o par, desative e ative novamente.',502);if(code===429)return fail('Serviço Push temporariamente limitado. Tente novamente mais tarde.',429);return fail('O serviço Push não confirmou o teste. Confira a conexão e tente novamente.',502);}
  }
  return fail('Ação inválida.');
 }catch{return fail('Não foi possível concluir a operação de notificações.',500);}
};
