import {sharingGuest283} from '../shared/sharing-v283.mjs';
export default async(req:Request)=>{
 if(req.method!=='POST')return new Response('Method not allowed',{status:405});
 if(req.headers.get('Origin')&&req.headers.get('Origin')!==new URL(req.url).origin)return new Response('Forbidden',{status:403});
 try{const raw=await req.text();if(raw.length>550000)return new Response('Too large',{status:413});const body=JSON.parse(raw);if(raw.length>100000&&body.op!=='room-file-put')return new Response('Too large',{status:413});return await sharingGuest283(body);}catch{return Response.json({ok:false,error:'Solicitação inválida.'},{status:400});}
};
