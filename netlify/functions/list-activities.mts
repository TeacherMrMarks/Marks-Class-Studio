import {createHash} from 'node:crypto';
import { authorize } from '../shared/auth.mjs';
import { getStore } from '@netlify/blobs';

const handler = async (req: Request) => {
  const denied=await authorize(req);if(denied)return denied;
  try {
    const store = getStore({name:'marks-class-activities',consistency:'strong'});
    const result = await store.list();
    const deletedIds=(await getStore({name:'marks-class-activity-deletions',consistency:'strong'}).list()).blobs.map(b=>b.key);
    const deleted=new Set(deletedIds);const url=new URL(req.url);if(url.searchParams.has('cursor')){const cursor=url.searchParams.get('cursor')||'';const keys=result.blobs.map(b=>b.key).filter(k=>k>cursor&&!deleted.has(k)).sort();const data:unknown[]=[];let next=cursor,size=0;for(const k of keys.slice(0,12)){const row=await store.get(k,{type:'json'});const raw=row?JSON.stringify(row):'';let bytes=new TextEncoder().encode(raw).length;let result=row;if(url.searchParams.get('transport')==='218'||url.searchParams.get('transport')==='92'&&bytes>1400000){result={deferredV92:true,id:k,digest:createHash('sha256').update(raw,'utf8').digest('hex'),updatedAt:row?.updatedAt};bytes=200;}if(data.length&&size+bytes>2000000)break;if(row)data.push(result);size+=bytes;next=k;}return Response.json({ok:true,data,deletedIds,next:keys.some(k=>k>next)?next:null});}
    const items = await Promise.all(
      result.blobs.filter(b=>!deleted.has(b.key)).map(async (blob) => {
        const data = await store.get(blob.key, { type: 'json' });
        return data;
      })
    );
    const valid = items.filter(Boolean).sort((a: any, b: any) =>
      String(b?.updatedAt || '').localeCompare(String(a?.updatedAt || ''))
    );
    return Response.json({ ok: true, data: valid, deletedIds });
  } catch (error) {
    return Response.json({ ok: false, error: String(error) }, { status: 500 });
  }
};

export default async (req:Request)=>{const response=await handler(req);response.headers.set('Cache-Control','private, no-store');return response;};
