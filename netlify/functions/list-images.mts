import {createHash} from 'node:crypto';
import { authorize } from '../shared/auth.mjs';
import { getStore } from '@netlify/blobs';

const handler = async (req: Request) => {
  const denied=await authorize(req);if(denied)return denied;
  try {
    const store = getStore('marks-class-images');
    const url=new URL(req.url);if(url.searchParams.has('item218')){const id=url.searchParams.get('item218')||'';if(!/^[\w-]{1,200}$/.test(id))return Response.json({ok:false,error:'ID inválido'},{status:400});const data=await store.get(id,{type:'json'});return data?Response.json({ok:true,data}):Response.json({ok:false,error:'Imagem não encontrada'},{status:404});}
    const result = await store.list();
    const items = await Promise.all(result.blobs.map(async blob => store.get(blob.key, { type: 'json' })));
    const valid = items.filter(Boolean).sort((a: any, b: any) => String(b?.createdAt || '').localeCompare(String(a?.createdAt || '')));
    return Response.json({ok:true,data:url.searchParams.has('manifest218')?valid.map((r:any)=>({id:r.id,digest:createHash('sha256').update(JSON.stringify(r),'utf8').digest('hex'),deferred218:true})):valid});
  } catch (error) {
    return Response.json({ ok: false, error: String(error) }, { status: 500 });
  }
};

export default async (req:Request)=>{const response=await handler(req);response.headers.set('Cache-Control','private, no-store');return response;};
