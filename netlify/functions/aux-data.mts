import {mergeFolderPrefs270} from '../../src/activity-folders-v267';
import {cleanSchool135} from '../shared/school-v135.mjs';
import { getStore } from '@netlify/blobs';
import { authorize } from '../shared/auth.mjs';
const handler = async(req:Request)=>{
 const denied=await authorize(req);if(denied)return denied;
 const store=getStore({name:'marks-class-aux-v8',consistency:'strong'});
 try{
  if(req.method==='GET'){const result=await store.list();const rows=await Promise.all(result.blobs.filter(b=>!b.key.startsWith('history/')).map(b=>store.get(b.key,{type:'json'})));return Response.json({ok:true,data:rows.filter(Boolean)},{headers:{'Cache-Control':'no-store'}});}
  if(req.method==='DELETE'){const result=await store.list();await Promise.all(result.blobs.filter(b=>b.key.startsWith('history/')).map(b=>store.delete(b.key)));return Response.json({ok:true});}
  if(req.method!=='POST')return new Response('Method not allowed',{status:405});
  const body=await req.json();const items=Array.isArray(body.items)?body.items:[body];if(!items.length||items.length>8||items.some((row:any)=>!['model','prefs','manual-key','school-v135'].includes(row.kind)||!row.item||typeof row.item.id!=='string'||! /^[\w-]{1,100}$/.test(row.item.id)))return Response.json({ok:false,error:'Registro inválido.'},{status:400});
  for(const row of items){if(row.kind==='school-v135'){const old=await store.get('school-v135/school-v135',{type:'json'});const next=cleanSchool135({...row.item,...(row.item.links181===undefined&&old?.item?.links181!==undefined?{links181:old.item.links181}:{}),...(row.item.maps181===undefined&&old?.item?.maps181!==undefined?{maps181:old.item.maps181}:{}),...(row.item.settings?{settings:{...row.item.settings,...(row.item.settings.birthdayWeekly271===undefined&&old?.item?.settings?.birthdayWeekly271!==undefined?{birthdayWeekly271:old.item.settings.birthdayWeekly271}:{}),...(row.item.settings.birthdayCard272===undefined&&old?.item?.settings?.birthdayCard272!==undefined?{birthdayCard272:old.item.settings.birthdayCard272}:{})}}:{})});if(old?.item&&(Date.parse(old.item.updatedAt)>Date.parse(next.updatedAt)||old.item.updatedAt===next.updatedAt&&JSON.stringify(cleanSchool135(old.item))!==JSON.stringify(next)))return Response.json({ok:false,error:'Quadro/turmas: versão remota mais nova ou conflitante. Preserve o backup local.'},{status:409});row.item=next;}}
  await Promise.all(items.map(async(row:any)=>{const key=`${row.kind}/${row.item.id}`;if(row.kind==='manual-key'){const item=row.item;if(typeof item.title!=='string'||item.title.length>300||typeof item.text!=='string'||item.text.length>300000||(item.html!==undefined&&(typeof item.html!=='string'||item.html.length>2500000))||typeof item.updatedAt!=='string'||!Number.isFinite(Date.parse(item.updatedAt)))throw new Error('Gabarito inválido');const previous=await store.get(key,{type:'json'});if(previous?.item?.deleted||(!item.deleted&&previous?.item?.updatedAt>item.updatedAt))return;}if(row.kind==='prefs'){
 const previous=await store.get(key,{type:'json'});const old=previous?.item?.values||{},incoming=row.item.values||{};
 row.item={...row.item,values:{...old,...incoming,...mergeFolderPrefs270(old,incoming)}};
 }await store.setJSON(key,row);if(row.kind==='school-v135'){const confirmed=await store.get(key,{type:'json'});if(!confirmed?.item||JSON.stringify(cleanSchool135(confirmed.item))!==JSON.stringify(row.item))throw Error('Quadro não confirmado');}}));return Response.json({ok:true});
 }catch{return Response.json({ok:false,error:'Falha ao sincronizar dados auxiliares.'},{status:500});}
};

export default async (req:Request)=>{const response=await handler(req);response.headers.set('Cache-Control','private, no-store');return response;};
