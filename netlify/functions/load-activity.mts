import {createHash} from 'node:crypto';
import { authorize } from '../shared/auth.mjs';
import { getStore } from '@netlify/blobs';

const handler = async (req: Request) => {
  const denied=await authorize(req);if(denied)return denied;
  const url = new URL(req.url);
  const id = url.searchParams.get('id');
  if (!id) return Response.json({ ok: false, error: 'id obrigatório' }, { status: 400 });
  try {
    const store = getStore({name:'marks-class-activities',consistency:'strong'});
    if(await getStore({name:'marks-class-activity-deletions',consistency:'strong'}).get(id,{type:'json'}))return Response.json({ok:false,error:'Atividade excluída'},{status:404});
    const data = await store.get(id, { type: 'json' });
    if (!data) return Response.json({ ok: false, error: 'não encontrado' }, { status: 404 });
    if(url.searchParams.has('offset')){const raw=JSON.stringify(data),digest=createHash('sha256').update(raw,'utf8').digest('hex'),offset=Number(url.searchParams.get('offset'));if(digest!==url.searchParams.get('digest'))return Response.json({ok:false,error:'Atividade mudou durante a consulta.'},{status:409});if(!Number.isSafeInteger(offset)||offset<0||offset>=raw.length)return Response.json({ok:false,error:'Posição inválida.'},{status:400});let end=Math.min(offset+480000,raw.length);if(end<raw.length&&/[\uD800-\uDBFF]/.test(raw[end-1]))end--;return Response.json({ok:true,digest,part:raw.slice(offset,end),next:end===raw.length?null:end});}
    return Response.json({ ok: true, data });
  } catch (error) {
    return Response.json({ ok: false, error: String(error) }, { status: 500 });
  }
};

export default async (req:Request)=>{const response=await handler(req);response.headers.set('Cache-Control','private, no-store');return response;};
