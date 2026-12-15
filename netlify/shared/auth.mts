import { getUser, verifyRequestOrigin } from '@netlify/identity';
export async function authorize(req:Request):Promise<Response|null>{
 try{
  if(!['GET','HEAD'].includes(req.method)){try{verifyRequestOrigin(req);}catch{return Response.json({ok:false,error:'Origem não autorizada.'},{status:403});}}
  const owner=process.env.MCS_OWNER_EMAIL?.trim().toLowerCase();
  if(!owner)return Response.json({ok:false,error:'Configure MCS_OWNER_EMAIL nas variáveis do Netlify.'},{status:503});
  const user=await getUser();
  if(!user)return Response.json({ok:false,error:'Sessão expirada ou ausente. Renove o acesso no mesmo endereço.'},{status:401});
  if(user.email?.trim().toLowerCase()!==owner)return Response.json({ok:false,error:'Conta diferente do proprietário configurado.'},{status:403});
  return null;
 }catch{return Response.json({ok:false,error:'Sessão inválida ou origem não autorizada.'},{status:401});}
}
