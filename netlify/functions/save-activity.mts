import { authorize } from '../shared/auth.mjs';
import { getStore } from '@netlify/blobs';

const handler = async (req: Request) => {
  const denied=await authorize(req);if(denied)return denied;
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  try {
    const body = await req.json();
    const id = String(body.id || 'default');
    const store = getStore({name:'marks-class-activities',consistency:'strong'});
    const tombstones=getStore({name:'marks-class-activity-deletions',consistency:'strong'});
    if(await tombstones.get(id,{type:'json'}))return Response.json({ok:false,error:'Atividade excluída'}, {status:410});
    const old=await store.get(id,{type:'json'});
    if(old&&String(old.updatedAt||'')>String(body.updatedAt||''))return Response.json({ok:false,error:'Existe uma versão mais recente na nuvem. A cópia local continua pendente.'},{status:409});
    await store.setJSON(id, body);
    return Response.json({ ok: true, id });
  } catch (error) {
    return Response.json({ ok: false, error: String(error) }, { status: 500 });
  }
};

export default async (req:Request)=>{const response=await handler(req);response.headers.set('Cache-Control','private, no-store');return response;};
