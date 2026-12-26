import {sharingGuest283} from '../shared/sharing-v283.mjs';
const esc=(s:unknown)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]||c));
export default async(req:Request)=>{
 if(req.method!=='GET'&&req.method!=='HEAD')return new Response('Method not allowed',{status:405});
 const u=new URL(req.url),kind=u.searchParams.get('kind'),id=u.searchParams.get('id');
 if(!id||!/^[a-f0-9]{48}$/.test(id)||!['meet','music'].includes(kind||''))return new Response('Convite inválido.',{status:404});
 const r=await sharingGuest283({op:kind==='meet'?'room-info':'music-info',id});if(!r.ok)return new Response('Convite indisponível.',{status:404});
 const data=await r.json(),title=(kind==='meet'?'Marks Meet — ':'Marks Music — ')+(kind==='meet'?data.title:data.item.title),desc=kind==='meet'?'Convite especial de Prof. Marks para uma reunião.':'Playlist compartilhada por Teacher Marks.';
 const path='/sharing-v283/index.html#'+kind+'/'+id;
 return new Response(req.method==='HEAD'?null:`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="website"><meta name="description" content="${esc(desc)}"><meta name="referrer" content="no-referrer"></head><body style="font-family:system-ui;background:#152a40;color:white;padding:2rem"><h1>${esc(title)}</h1><p>${esc(desc)}</p><a style="color:#f4d28d" href="${esc(path)}">Abrir convite</a><script>location.replace(${JSON.stringify(path)})</script></body></html>`,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow','Referrer-Policy':'no-referrer'}});
};
