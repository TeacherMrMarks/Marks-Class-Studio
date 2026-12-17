import {getStore} from '@netlify/blobs';
const chunk=768*1024,max=500*1024*1024, idOK=x=>typeof x==='string'&&/^[a-f0-9-]{36}$/i.test(x);
const types=new Set(['video/mp4','video/webm','video/quicktime']);
const response=(x,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
function clean(x){if(!x||!idOK(x.id)||typeof x.name!=='string'||!x.name.trim()||x.name.length>200||!types.has(x.type)||!Number.isInteger(x.size)||x.size<1||x.size>max||!Array.isArray(x.folder)||x.folder.length>8||x.folder.some(v=>typeof v!=='string'||!v.trim()||v.length>80)||!Number.isFinite(x.duration)||x.duration<0||x.duration>86400)throw Error('Dados de vídeo inválidos.');return {id:x.id,name:x.name,folder:x.folder,type:x.type,size:x.size,duration:x.duration,bpm:Number.isFinite(x.bpm)&&x.bpm>=20&&x.bpm<=300?x.bpm:null};}
export async function video206(b,mobile){try{const store=getStore({name:'mks-video-v206',consistency:'strong'});const get=id=>store.get('meta/'+id,{type:'json'});const list=async()=>{
 const {blobs}=await store.list({prefix:'meta/'});
 const keys=blobs.map(x=>x.key).sort();
 const paged=b.page240===true;
 const start=paged&&b.after240?keys.findIndex(k=>k>'meta/'+b.after240):0;
 const part=start<0?[]:keys.slice(start,paged?start+100:undefined);
 const tracks=[];
 for(let i=0;i<part.length;i+=16){
  const rows=await Promise.all(part.slice(i,i+16).map(k=>store.get(k,{type:'json'})));
  tracks.push(...rows.filter(Boolean).map(clean));
 }
 return {tracks,next240:paged&&part.length&&start+part.length<keys.length?part.at(-1).slice(5):''};
};
const validFolder=f=>Array.isArray(f)&&f.length>0&&f.length<=8&&f.every(x=>typeof x==='string'&&x.trim()&&x.length<=80&&!x.includes('/'));
const cleanPlaylist=x=>{if(!x||!idOK(x.id)||typeof x.name!=='string'||!x.name.trim()||x.name.length>100||!Array.isArray(x.ids)||x.ids.length>1000||x.ids.some(id=>!idOK(id)))throw Error('Playlist inválida.');return {id:x.id,name:x.name,ids:[...new Set(x.ids)]};};
const playlists=async()=>{const r=await store.list({prefix:'playlist185/'});return (await Promise.all(r.blobs.map(x=>store.get(x.key,{type:'json'})))).filter(Boolean).map(cleanPlaylist);};
if(b.op==='list'){if(b.after240&&!idOK(b.after240))throw Error('Página inválida.');if(b.page240===true&&b.after240)return response({ok:true,...await list()});const catalog=await store.get('folders185',{type:'json'});return response({ok:true,...await list(),folderCatalog:!!catalog,folders:catalog?.folders||[],playlists:await playlists()});}
if(b.op==='folders-save'){if(mobile)return response({ok:false,error:'Organize pastas pela Central.'},403);if(!Array.isArray(b.folders)||b.folders.length>1000||b.folders.some(f=>!validFolder(f)))throw Error('Catálogo de pastas inválido.');await store.setJSON('folders185',{folders:[...new Map(b.folders.map(f=>[JSON.stringify(f),f])).values()]});return response({ok:true});}
if(b.op==='playlist-save'){const p=cleanPlaylist(b.playlist);const old=await store.get('playlist185/'+p.id,{type:'json'});if(!old&&(await playlists()).length>=200)throw Error('Limite de 200 playlists.');await store.setJSON('playlist185/'+p.id,p);return response({ok:true});}
if(b.op==='playlist-delete'){if(!idOK(b.id))throw Error('ID inválido.');await store.delete('playlist185/'+b.id);return response({ok:true});}
if(!idOK(b.id))throw Error('Identificador inválido.');const k='data/'+b.id+'/';
if(b.op==='read'){const m=await get(b.id);if(!m)return response({ok:false,error:'Vídeo não publicado.'},404);if(!Number.isInteger(b.index)||b.index<0||b.index>=Math.ceil(m.size/chunk))throw Error('Trecho inválido.');const bytes=await store.get(m.size>100*1024*1024?k+'large/'+b.index+'-'+Math.min(chunk,m.size-b.index*chunk):k+b.index,{type:'arrayBuffer'});if(!bytes)return response({ok:false,error:'Trecho indisponível.'},404);return new Response(bytes,{headers:{'Content-Type':'application/octet-stream','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});}
if(mobile)return response({ok:false,error:'Edite e publique pela Central.'},403);
if(b.op==='chunk'){if(await get(b.id))throw Error('Vídeo já publicado.');if(!Number.isInteger(b.index)||b.index<0||b.index>=Math.ceil(max/chunk)||typeof b.data!=='string'||b.data.length>Math.ceil(chunk/3)*4||!/^[A-Za-z0-9+/]+={0,2}$/.test(b.data))throw Error('Trecho inválido.');const bytes=Uint8Array.from(atob(b.data),x=>x.charCodeAt(0));if(!bytes.length||bytes.length>chunk)throw Error('Trecho inválido.');await store.set(b.large241===true?k+'large/'+b.index+'-'+bytes.length:k+b.index,bytes.buffer);return response({ok:true});}
if(b.op==='commit'){const m=clean(b.track);if(m.id!==b.id)throw Error('ID incompatível.');const prior=await get(b.id);if(prior)return response({ok:true,track:clean(prior)});if(m.size>100*1024*1024){
 // Each key records the byte length measured by the server, not provided by the client.
 const prefix=k+'large/',keys=new Set((await store.list({prefix})).blobs.map(x=>x.key));
 for(let i=0;i<Math.ceil(m.size/chunk);i++)if(!keys.has(prefix+i+'-'+Math.min(chunk,m.size-i*chunk)))throw Error('Envio incompleto.');
}else for(let i=0;i<Math.ceil(m.size/chunk);i++){const a=await store.get(k+i,{type:'arrayBuffer'});if(!a||a.byteLength!==Math.min(chunk,m.size-i*chunk))throw Error('Envio incompleto.');}await store.setJSON('meta/'+m.id,m);return response({ok:true,track:m});}
if(b.op==='update'){const m=clean(b.track),prior=await get(b.id);if(!prior||m.id!==b.id||m.size!==prior.size||m.type!==prior.type)throw Error('Vídeo não encontrado.');await store.setJSON('meta/'+m.id,m);return response({ok:true,track:m});}
if(b.op==='delete'||b.op==='abort'){if(b.op==='abort'&&await get(b.id))throw Error('Vídeo já publicado.');if(b.op==='delete')await store.delete('meta/'+b.id);const result=await store.list({prefix:k});for(let i=0;i<result.blobs.length;i+=16)await Promise.all(result.blobs.slice(i,i+16).map(x=>store.delete(x.key)));return response({ok:true});}
throw Error('Operação inválida.');}catch(e){return response({ok:false,error:String(e.message||e)},400);}}
