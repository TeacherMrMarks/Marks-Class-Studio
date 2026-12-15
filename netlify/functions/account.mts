import { authorize } from '../shared/auth.mjs';
import { login, verifyRequestOrigin, refreshSession } from '@netlify/identity';
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
export default async(req:Request)=>{
 if(req.method==='POST'){
  try{verifyRequestOrigin(req);}catch{return json({ok:false,error:'Origem não autorizada. Abra a central no endereço correto.'},403);}
  const owner=process.env.MCS_OWNER_EMAIL?.trim().toLowerCase();if(!owner)return json({ok:false,error:'MCS_OWNER_EMAIL não configurado neste deploy.'},503);
  try{const b=await req.json();if(b?.action==='refresh-v204'){try{const renewed=await refreshSession();if(!renewed)return json({ok:false,error:'Renovação não confirmada pelo Identity.'},401);return json({ok:true});}catch{return json({ok:false,error:'Identity não confirmou a renovação.'},401);}}if(typeof b.email!=='string'||b.email.trim().toLowerCase()!==owner||typeof b.password!=='string'||!b.password||b.password.length>256)return json({ok:false,error:'Conta ou senha inválida.'},401);
   await login(owner,b.password);return json({ok:true,email:owner});
  }catch{return json({ok:false,error:'Identity não confirmou o login. Verifique a senha e se o Identity está habilitado neste endereço.'},401);}
 }
 if(req.method!=='GET')return json({ok:false,error:'Método inválido.'},405);
 const denied=await authorize(req);if(denied){denied.headers.set('Cache-Control','private, no-store');return denied;}return json({ok:true,email:process.env.MCS_OWNER_EMAIL});
};
