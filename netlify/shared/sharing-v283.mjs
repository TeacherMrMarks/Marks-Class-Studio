// V283: separate stores and public capability-based endpoints. Never expose legacy owner APIs.
import {getStore} from '@netlify/blobs-push';
import {randomBytes,createHash} from 'node:crypto';
const tok=()=>randomBytes(24).toString('hex'), hash=x=>createHash('sha256').update(String(x)).digest('hex');
const idOK=x=>typeof x==='string'&&/^[a-f0-9]{48}$/.test(x), uuid=x=>typeof x==='string'&&/^[a-f0-9-]{36}$/i.test(x);
const str=(x,n)=>typeof x==='string'?x.trim().slice(0,n):'', phone=x=>String(x??'').replace(/\D/g,'');
const now=()=>Date.now(), reply=(x,status=200)=>Response.json({ok:true,...x},{status,headers:{'Cache-Control':'private, no-store','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'}});
const err=(message,status=400)=>Object.assign(Error(message),{status});
const safe=async(fn)=>{try{return await fn()}catch(e){return Response.json({ok:false,error:e.status?e.message:'Não foi possível concluir. Tente novamente.'},{status:e.status||500,headers:{'Cache-Control':'no-store'}})}};
const store=()=>getStore({name:'marks-sharing-v283',consistency:'strong'});
const audio=()=>getStore({name:'mks-audio-v182',consistency:'strong'});
const get=(s,k)=>s.get(k,{type:'json'});
const insert=async(s,k,v)=>{if(!(await s.setJSON(k,v,{onlyIfNew:true})).modified)throw err('Registro já existe.',409);return v};
async function mutate(s,k,fn){for(let i=0;i<8;i++){const old=await s.getWithMetadata(k,{type:'json'});if(!old?.data||!old.etag)throw err('Registro não encontrado.',404);const result=fn(old.data);if(result===false)return old.data;if((await s.setJSON(k,old.data,{onlyIfMatch:old.etag})).modified)return old.data;}throw err('Alterações simultâneas. Tente novamente.',409)}
const list=async(s,prefix)=>{const out=[];for await(const page of s.list({prefix,paginate:true})){for(const x of page.blobs){const v=await get(s,x.key);if(v)out.push(v);}}return out};
const key=(kind,id)=>{if(!idOK(id))throw err('Link inválido.',404);return kind+'/'+id};
const cap=(a,b)=>idOK(a)&&hash(a)===b;
const limitText=(x,n)=>{if(typeof x!=='string'||x.length>n)throw err('Texto inválido ou muito longo.');return x};
const blockView=b=>({id:b.id,author:b.author,name:b.name,text:b.text,revision:b.revision,created:b.created});
const docView=(d,owner,participant)=>({id:d.id,title:d.title,closed:d.closed,blocks:d.blocks.map(blockView),me:owner?'owner':participant.id,participants:owner?d.participants.filter(p=>!p.removed).map(p=>({id:p.id,name:p.name,phone:p.phone,allowed:p.allowed,online:p.allowed&&now()-(p.seen||0)<45000})):undefined});
function guestDoc(d,b){const p=d.participants.find(p=>p.allowed&&p.phone===phone(b.phone)&&cap(b.code,p.codeHash));if(!p)throw err('Número ou código não autorizado.',403);return p}
function editBlock(d,b,author,name,owner){
 if(d.closed&&!owner)throw err('Colaboração encerrada.',403);
 if(!idOK(b.block))throw err('Identificação de contribuição inválida.');const text=limitText(b.text,12000),found=d.blocks.find(x=>x.id===b.block);
 if(found){if(!owner&&found.author!==author)throw err('Somente o autor pode modificar esta contribuição.',403);if(found.text===text)return false;if(b.revision!==found.revision)throw err('Contribuição mudou em outro dispositivo. Atualize antes de editar.',409);found.text=text;found.revision++;return}
 if(b.revision!==0||d.blocks.length>=300)throw err('Limite de contribuições ou revisão inválida.',409);
 d.blocks.push({id:b.block,author,name,text,revision:1,created:now()});
}
const roomStarted=r=>r.startedAt!==0;
const roomAlive=r=>!r.closed&&now()<(roomStarted(r)?r.expires:r.lobbyExpires);
const roomActive=r=>roomAlive(r)&&roomStarted(r);
const members=r=>r.members.filter(m=>m.status==='admitted');
function pruneRoom(r){const time=now();for(const m of r.members)if(m.status==='admitted'&&time-m.seen>75000||m.status==='waiting'&&time-m.seen>600000)m.status='left';r.signals=r.signals.filter(x=>time-x.at<120000).slice(-400);if(!roomAlive(r))r.closed=true;if(r.presentation&&!members(r).some(m=>m.id===r.presentation.by)&&r.presentation.by!=='host')r.presentation=null;}
function guestRoom(r,b){const m=r.members.find(m=>m.id===b.member&&cap(b.token,m.tokenHash));if(!m)throw err('Convite pessoal inválido.',403);return m}
function roomView(r,owner,m,since=0){
 const admitted=owner||m.status==='admitted';const me=owner?'host':m.id;
 const visible=admitted?members(r).map(x=>({id:x.id,name:x.name,mic:x.mic,cam:x.cam,hand:x.hand,control:x.control||0})):undefined;
 return {id:r.id,title:r.title,expires:r.expires,started:roomStarted(r),minutes:r.minutes||Math.round((r.expires-r.created)/60000),closed:!roomAlive(r),recording:r.recording,presentation:admitted?r.presentation||null:undefined,host:r.host,me,status:owner?'admitted':m.status,memberCount:members(r).length+1,max:r.max,
 members:visible,waiting:owner?r.members.filter(x=>x.status==='waiting').map(x=>({id:x.id,name:x.name})):undefined,messages:admitted?r.messages.slice(-100):undefined,signals:admitted?r.signals.filter(x=>x.to===me&&x.seq>since).map(({seq,from,data})=>({seq,from,data})):undefined};
}
const roomOps=new Set(['room-poll','room-status','room-signal','room-chat','room-leave','room-present-start','room-present-ready','room-present-stop','room-present-state']);
function updateRoom(r,b,owner,m){
 pruneRoom(r);if(!roomAlive(r))throw err('Reunião encerrada.',410);const id=owner?'host':m.id;
 if(!owner&&m.status!=='admitted')throw err('Aguarde autorização do professor.',403);
 if(!owner)m.seen=now();else r.host.seen=now();
 if(b.op==='room-status'){const x=owner?r.host:m;for(const k of ['mic','cam','hand'])if(typeof b[k]==='boolean'&&(k==='hand'||owner||(b.control||0)===(x.control||0)))x[k]=b[k];return}
 if(b.op==='room-present-start'){if(!roomActive(r))throw err('Inicie a reunião primeiro.',409);if(r.presentation)throw err('Já existe uma apresentação.',409);const type=str(b.type,80),size=Number(b.size||0);if(b.mode!=='screen'&&(!/^(image\/(png|jpeg|webp|gif)|application\/pdf|video\/(mp4|webm|quicktime)|audio\/(mpeg|mp4|wav|ogg|webm|aac|x-m4a))$/.test(type)||!Number.isInteger(size)||size<=0||size>12*1024*1024))throw err('Arquivo incompatível ou maior que 12 MB.');r.presentation={id:tok(),by:id,name:owner?r.host.name:m.name,mode:b.mode==='screen'?'screen':'file',title:str(b.title,120)||'Apresentação',type,size,ready:b.mode==='screen',page:1,playing:false,position:0,at:now()};return}
 if(b.op==='room-present-stop'||b.op==='room-present-ready'||b.op==='room-present-state'){const p=r.presentation;if(!p||p.id!==b.presentation||(!owner&&p.by!==id))throw err('Apresentação não autorizada.',403);if(b.op==='room-present-stop')r.presentation=null;else if(b.op==='room-present-ready'){if(p.by!==id)throw err('Somente o apresentador.',403);p.ready=true;}else{if(p.by!==id)throw err('Somente o apresentador.',403);if(Number.isInteger(b.page)&&b.page>0&&b.page<2000)p.page=b.page;if(typeof b.playing==='boolean')p.playing=b.playing;if(Number.isFinite(b.position)&&b.position>=0&&b.position<86400)p.position=b.position;p.at=now();}return}

 if(b.op==='room-signal'){
  const to=b.to;if(to===id||to!=='host'&&!members(r).some(x=>x.id===to))throw err('Participante não está na sala.',409);
  const data=b.data;if(!data||!['offer','answer','candidate'].includes(data.type)||JSON.stringify(data).length>70000)throw err('Sinal inválido.');
  r.signals.push({seq:++r.seq,from:id,to,data,at:now()});r.signals=r.signals.slice(-400);return;
 }
 if(b.op==='room-chat'){const text=str(b.text,1000);if(!text)throw err('Mensagem vazia.');r.messages.push({id:tok(),name:owner?r.host.name:m.name,text,at:now()});r.messages=r.messages.slice(-100);return}
 if(b.op==='room-leave'){if(owner){r.closed=true;r.recording=false;r.presentation=null;}else {m.status='left';if(r.presentation?.by===m.id)r.presentation=null;}return}
}
async function purgeFile(s,r,p){if(!p||typeof s.delete!=='function')return;for(let i=0;i<Math.ceil(p.size/fileChunk);i++)await s.delete('presentation/'+r.id+'/'+p.id+'/'+i).catch(()=>{});}
async function roomMutation(s,k,b,owner){const prior=await get(s,k);if(!prior)throw err('Reunião não encontrada.',404);
 if(b.op==='room-present-ready'){const p=prior.presentation;if(!owner&&guestRoom(prior,b).status!=='admitted')throw err('Aguarde autorização.',403);if(!p||p.id!==b.presentation||p.by!==(owner?'host':guestRoom(prior,b).id))throw err('Apresentação indisponível.',404);for(let i=0;i<Math.ceil(p.size/fileChunk);i++)if(!await get(s,'presentation/'+prior.id+'/'+p.id+'/'+i))throw err('Envio incompleto.',409);}
 const r=await mutate(s,k,r=>updateRoom(r,b,owner,owner?null:guestRoom(r,b)));
 if(prior.presentation&&(!r.presentation||r.closed))await purgeFile(s,r,prior.presentation);
 return r;
}
async function ownerRoute(b){const s=store();switch(b.op){
 case 'music-create':{
  if(b.rights!==true||!uuid(b.playlist))throw err('Confirme a autorização de compartilhamento.');
  const a=audio(),p=await get(a,'playlist185/'+b.playlist);if(!p||!Array.isArray(p.ids)||!p.ids.length||p.ids.length>200)throw err('Playlist vazia ou acima de 200 faixas.');
  const tracks=[];for(const id of p.ids){if(!uuid(id))throw err('Faixa inválida.');const t=await get(a,'meta/'+id);if(!t)throw err('Publique todos os áudios da playlist antes de compartilhar.');tracks.push({id:t.id,name:t.name,size:t.size,type:t.type,duration:t.duration});}
  const item={id:tok(),playlist:b.playlist,title:p.name,tracks,created:now(),revoked:false};await insert(s,'music/'+item.id,item);return reply({item});
 }
 case 'music-list':return reply({items:(await list(s,'music/')).filter(x=>!x.revoked&&(!b.playlist||x.playlist===b.playlist))});
 case 'music-revoke':await mutate(s,key('music',b.id),d=>{d.revoked=true});return reply({});
 case 'doc-create':{const title=str(b.title,150);if(!title)throw err('Informe o nome.');const d={id:tok(),title,created:now(),closed:false,blocks:[],participants:[]};await insert(s,'doc/'+d.id,d);return reply({doc:docView(d,true)});}
 case 'doc-list':return reply({items:(await list(s,'doc/')).map(d=>({id:d.id,title:d.title,closed:d.closed,created:d.created,count:d.participants.filter(p=>p.allowed).length}))});
 case 'doc-poll':{const d=await get(s,key('doc',b.id));if(!d)throw err('Documento não encontrado.',404);return reply({doc:docView(d,true)});}
 case 'doc-add':{const name=str(b.name,120),number=phone(b.phone);if(!name||number.length<10||number.length>15)throw err('Informe nome e WhatsApp com DDD.');const code=tok();const d=await mutate(s,key('doc',b.id),d=>{const previous=d.participants.find(p=>p.phone===number);if(previous){previous.allowed=true;previous.removed=false;previous.name=name;previous.codeHash=hash(code)}else{if(d.participants.length>=100)throw err('Limite de participantes.');d.participants.push({id:tok(),name,phone:number,codeHash:hash(code),allowed:true})}});return reply({code,doc:docView(d,true)});}
 case 'doc-allow':case 'doc-remove':{const d=await mutate(s,key('doc',b.id),d=>{const p=d.participants.find(x=>x.id===b.participant&&!x.removed);if(!p)throw err('Participante não encontrado.');p.allowed=b.op==='doc-allow'&&b.allowed===true;if(b.op==='doc-remove')p.removed=true;});return reply({doc:docView(d,true)});}
 case 'doc-close':{const d=await mutate(s,key('doc',b.id),d=>{d.closed=b.closed!==false;});return reply({doc:docView(d,true)});}
 case 'doc-edit':{const d=await mutate(s,key('doc',b.id),d=>editBlock(d,b,'owner','Prof. Marks',true));return reply({doc:docView(d,true)});}
 case 'room-create':{const minutes=Number(b.minutes),title=str(b.title,120);if(!title||![15,20,30,45,60].includes(minutes))throw err('Título ou duração inválida.');const r={id:tok(),title,created:now(),minutes,startedAt:0,expires:null,lobbyExpires:now()+24*3600000,max:10,closed:false,recording:false,host:{id:'host',name:'Prof. Marks',seen:now(),mic:false,cam:false,hand:false},members:[],messages:[],signals:[],seq:0};await insert(s,'room/'+r.id,r);return reply({room:roomView(r,true,null)});}
 case 'room-list':return reply({items:(await list(s,'room/')).map(r=>({id:r.id,title:r.title,created:r.created,expires:r.expires,started:roomStarted(r),closed:!roomAlive(r)}))});
 case 'room-delete':{
  // V285: only completed/expired rooms, owner route only. Never remove recordings or other stores.
  if(!Array.isArray(b.ids)||!b.ids.length||b.ids.length>50||!b.ids.every(idOK))throw err('Selecione até 50 reuniões válidas.');
  const removed=[],failed=[];
  for(const id of new Set(b.ids)){
   const k=key('room',id);
   try{
    const room=await get(s,k);
    if(!room){removed.push(id);continue;}
    if(roomAlive(room)){failed.push({id,error:'Reunião ainda aberta. Encerre primeiro.'});continue;}
    // Closed rooms cannot reopen; remove any abandoned presentation parts before deleting the room record.
    const keys=[];for await(const page of s.list({prefix:'presentation/'+id+'/',paginate:true}))for(const part of page.blobs)keys.push(part.key);
    for(const part of keys)await s.delete(part);
    await s.delete(k);
    if(await get(s,k))throw Error('Exclusão não confirmada.');
    removed.push(id);
   }catch{failed.push({id,error:'Não foi possível confirmar a exclusão. Tente novamente.'});}
  }
  return reply({removed,failed});
 }
 case 'room-start':{const r=await mutate(s,key('room',b.id),r=>{pruneRoom(r);if(!roomAlive(r))throw err('Sala encerrada.',410);if(roomStarted(r))return false;r.startedAt=now();r.expires=r.startedAt+r.minutes*60000;});return reply({room:roomView(r,true,null)});}
 case 'room-chat-clear':{const r=await mutate(s,key('room',b.id),r=>{r.messages=[]});return reply({room:roomView(r,true,null)});}
 case 'room-file-put':case 'room-file-get':return fileRoute(s,b,true);
 case 'room-admit':{const r=await mutate(s,key('room',b.id),r=>{pruneRoom(r);if(!roomAlive(r))throw err('Reunião encerrada.',410);const m=r.members.find(x=>x.id===b.member);if(!m)throw err('Solicitação não encontrada.');if(b.allow){if(m.status!=='waiting')throw err('Solicitação não está aguardando.');if(members(r).length>=r.max-1)throw err('Sala lotada.',409);m.status='admitted';m.seen=now()}else m.status='denied'});return reply({room:roomView(r,true,null)});}
 case 'room-record':{const r=await mutate(s,key('room',b.id),r=>{if(!roomAlive(r)||b.recording===true&&!roomActive(r))throw err('Inicie a reunião primeiro.',409);r.recording=b.recording===true});return reply({room:roomView(r,true,null)});}
 case 'room-mute':case 'room-camera-off':{const r=await mutate(s,key('room',b.id),r=>{if(!roomAlive(r))throw err('Sala encerrada.',410);for(const m of members(r))if(!b.member||m.id===b.member){m[b.op==='room-mute'?'mic':'cam']=false;m.control=(m.control||0)+1;}});return reply({room:roomView(r,true,null)});}
 default:if(roomOps.has(b.op)){const k=key('room',b.id);let r=await get(s,k);if(!r)throw err('Reunião não encontrada.',404);if(b.op==='room-poll'){if(!roomAlive(r)&&r.presentation){const p=r.presentation;r=await mutate(s,k,r=>{r.closed=true;r.presentation=null});await purgeFile(s,r,p);}if(roomAlive(r)&&now()-r.host.seen>15000)r=await mutate(s,k,r=>{pruneRoom(r);r.host.seen=now()});}else r=await roomMutation(s,k,b,true);return reply({room:roomView(r,true,null,Number(b.since)||0)});}throw err('Operação não autorizada.',403);
}}
const fileChunk=384*1024;
async function fileRoute(s,b,owner){const r=await get(s,key('room',b.id));if(!r||!roomActive(r))throw err('Apresentação indisponível.',410);const m=owner?null:guestRoom(r,b);if(!owner&&m.status!=='admitted')throw err('Aguarde autorização.',403);const p=r.presentation;if(!p||p.mode!=='file'||p.id!==b.presentation||!Number.isInteger(b.index)||b.index<0||b.index>=Math.ceil(p.size/fileChunk))throw err('Arquivo indisponível.',404);const k='presentation/'+r.id+'/'+p.id+'/'+b.index;
 if(b.op==='room-file-put'){if(p.by!==(owner?'host':m.id)||p.ready)throw err('Envio não autorizado.',403);const bytes=Buffer.from(limitText(b.data,Math.ceil(fileChunk/3)*4),'base64');if(bytes.length!==Math.min(fileChunk,p.size-b.index*fileChunk))throw err('Trecho inválido.');await s.setJSON(k,{data:bytes.toString('base64')});return reply({});}
 if(!p.ready)throw err('Aguarde a apresentação.',409);const part=await get(s,k);if(!part)throw err('Trecho indisponível.',404);return reply(part);
}
async function guestRoute(b){const s=store();switch(b.op){
 case 'room-info':{const r=await get(s,key('room',b.id));if(!r||!roomAlive(r))throw err('Reunião indisponível.',404);return reply({title:r.title,started:roomStarted(r)});}
 case 'room-file-put':case 'room-file-get':return fileRoute(s,b,false);
 case 'music-info':case 'music-read':{const p=await get(s,key('music',b.id));if(!p||p.revoked)throw err('Playlist indisponível.',404);if(b.op==='music-info')return reply({item:{id:p.id,title:p.title,tracks:p.tracks}});const t=p.tracks.find(t=>t.id===b.track);if(!t||!Number.isInteger(b.index)||b.index<0||b.index>=Math.ceil(t.size/786432))throw err('Faixa ou trecho inválido.',404);const a=audio(),m=await get(a,'meta/'+t.id);if(!m)throw err('Áudio removido.',404);const bytes=await a.get('data/'+t.id+'/'+b.index,{type:'arrayBuffer'});if(!bytes)throw err('Trecho indisponível.',404);return new Response(bytes,{headers:{'Content-Type':'application/octet-stream','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});}
 case 'doc-poll':{const k=key('doc',b.id);let d=await get(s,k);if(!d)throw err('Documento não encontrado.',404);const p=guestDoc(d,b);if(now()-(p.seen||0)>20000)d=await mutate(s,k,d=>{guestDoc(d,b).seen=now()});return reply({doc:docView(d,false,guestDoc(d,b))});}
 case 'doc-edit':{const d=await mutate(s,key('doc',b.id),d=>{const p=guestDoc(d,b);p.seen=now();return editBlock(d,b,p.id,p.name,false)});return reply({doc:docView(d,false,guestDoc(d,b))});}
 case 'room-request':{const name=str(b.name,80);if(!name)throw err('Informe seu nome.');const id=tok(),token=tok();const r=await mutate(s,key('room',b.id),r=>{pruneRoom(r);if(!roomAlive(r))throw err('Reunião encerrada.',410);if(r.members.filter(x=>x.status==='waiting').length>=25||r.members.length>=150)throw err('Sala de espera cheia.',409);r.members.push({id,name,tokenHash:hash(token),status:'waiting',seen:now(),mic:false,cam:false,hand:false})});return reply({member:id,token,room:roomView(r,false,r.members.find(x=>x.id===id))});}
 default:if(roomOps.has(b.op)){const k=key('room',b.id);let r=await get(s,k);if(!r)throw err('Reunião não encontrada.',404);let m=guestRoom(r,b);if(b.op==='room-poll'){if(!roomAlive(r)&&r.presentation){const p=r.presentation;r=await mutate(s,k,r=>{r.closed=true;r.presentation=null});await purgeFile(s,r,p);}if(roomAlive(r)&&['admitted','waiting'].includes(m.status)&&now()-m.seen>15000)r=await mutate(s,k,r=>{pruneRoom(r);const p=guestRoom(r,b);if(['admitted','waiting'].includes(p.status))p.seen=now()});}else r=await roomMutation(s,k,b,false);m=guestRoom(r,b);return reply({room:roomView(r,false,m,Number(b.since)||0)});}throw err('Operação não autorizada.',403);
}}
export const sharingOwner283=b=>safe(()=>ownerRoute(b));
export const sharingGuest283=b=>safe(()=>guestRoute(b));
