(()=>{
'use strict'
const el=(tag,text)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;return e}
const mobile=()=>!!document.querySelector('#home126'),remote=()=>window.mksRemote236
let panel,status,screen,library,pc,channel,sender,camera,recorder,view,watch,transfer,waiting,sending=false,light,previewURL
const note=t=>{if(status)status.textContent=t}
function button(t,fn){const b=el('button',t);b.type='button';b.onclick=async()=>{try{await fn(b)}catch(e){note(e.message||String(e))}};return b}
const scope=()=>window.mksScope206?.()
async function storage(mode,fn){
 const user=scope()
 if(!user||mobile())throw Error('Entre na Central para acessar os arquivos.')
 const db=await new Promise((ok,no)=>{const q=indexedDB.open('marks-connect-244',2);q.onupgradeneeded=()=>{const files=q.result.objectStoreNames.contains('files')?q.transaction.objectStore('files'):q.result.createObjectStore('files',{keyPath:'id'});if(!files.indexNames.contains('owner'))files.createIndex('owner','owner')};q.onerror=()=>no(q.error);q.onsuccess=()=>ok(q.result)})
 try{return await new Promise((ok,no)=>{const tx=db.transaction('files',mode),q=fn(tx.objectStore('files'),user);tx.oncomplete=()=>ok(q.result);tx.onabort=()=>no(tx.error||Error('Espaço insuficiente.'))})}finally{db.close()}
}
const fileOf=r=>new File([r.blob],r.name,{type:r.blob.type})
async function refresh(){
 if(mobile()||!library)return
 const user=scope(),items=(await storage('readonly',s=>s.index('owner').getAll(user))).filter(r=>r.owner===user).sort((a,b)=>b.time-a.time)
 if(user!==scope())return
 library.replaceChildren(el('strong','Arquivos recebidos e capturas · '+items.length),el('small','Somente neste navegador, fora do backup geral. Exporte o ZIP das cópias marcadas ou de todas se não marcar nenhuma.'))
 const selected=new Set(),tools=el('div');library.append(tools)
 const files=()=>items.filter(r=>selected.has(r.id)).map(fileOf)
 tools.append(button('Exportar ZIP',async()=>{
 if(!items.length||user!==scope())return
 if(!window.JSZip)await new Promise((ok,no)=>{const js=el('script');js.src='/zip-v244.js?release=V244';js.onload=ok;js.onerror=()=>no(Error('Leitor ZIP indisponível.'));document.head.append(js)})
 const zip=new window.JSZip(),list=selected.size?files():items.map(fileOf)
 if(list.reduce((size,file)=>size+file.size,0)>200*1024*1024)throw Error('Selecione até 200 MB por lote ou baixe individualmente.')
 list.forEach((file,i)=>zip.file(String(i+1)+'-'+file.name.replace(/[^a-z0-9áéíóúãõâêôç_. -]/gi,'_'),file))
 const data=await zip.generateAsync({type:'blob'},info=>note('Exportando '+Math.round(info.percent)+'%'))
 if(user===scope())download(new File([data],'Marks-Connect-'+Date.now()+'.zip',{type:'application/zip'}))
 }),button('Copiar para biblioteca',async()=>{
 const list=files();if(!list.length)throw Error('Marque arquivos do mesmo tipo.')
 const kind=list[0].type.split('/')[0]
 if(!list.every(f=>f.type.startsWith(kind+'/')))throw Error('Selecione um tipo por vez.')
 const target={audio:window.mksAudio182,video:window.mksVideo206,image:window.images244}[kind]
 if(!target?.receive244)throw Error('Use Baixar para este formato.')
 await target.receive244(list)
 }))
 for(const r of items){
 const row=el('div'),box=el('input'),label=el('label');box.type='checkbox';box.onchange=()=>box.checked?selected.add(r.id):selected.delete(r.id)
 label.append(box,' '+r.name+' · '+(r.blob.size/1048576).toFixed(2)+' MB');row.append(label)
 if(/^(audio|video|image)\/|^application\/pdf$/.test(r.blob.type))row.append(button('Projetar',()=>window.express242(fileOf(r))))
 row.append(button('Baixar',()=>download(fileOf(r))),button('Excluir',async()=>{if(scope()===r.owner&&confirm('Excluir a cópia local de '+r.name+'?')){await storage('readwrite',s=>s.delete(r.id));await refresh()}}));library.append(row)
 }
}
function download(f){const a=el('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
async function store(f,id=crypto.randomUUID()){
 const owner=scope()
 await storage('readwrite',s=>s.add({owner,id,name:f.name,time:Date.now(),blob:f}))
 await refresh().catch(e=>note(e.message))
}
const signal=data=>remote().signal244(data)
function stopCamera(){
 if(recorder?.state==='recording')recorder.stop()
 camera?.getTracks().forEach(t=>t.stop());camera=null
 sender?.replaceTrack(null).catch(()=>{})
 if(mobile()&&screen)screen.srcObject=null
 if(mobile()&&remote()?.direct244())signal({stop:true})
}
function reset(){
 const old=pc;pc=null;channel=null;sender=null;transfer=null
 waiting?.reject(Error('Transferência interrompida. Confira a Central antes de reenviar.'))
 stopCamera();old?.close()
 if(screen)screen.srcObject=null
 if(panel?.open)note('Canal fechado. Reconecte pelo controle remoto.')
}
function setup(){
 const peer=pc=new RTCPeerConnection({iceServers:[]})
 peer.onconnectionstatechange=()=>{if(peer===pc&&['failed','closed'].includes(peer.connectionState))reset()}
 return peer
}
async function describe(peer){
 await peer.setLocalDescription()
 if(peer.iceGatheringState!=='complete')await new Promise(ok=>{peer.onicegatheringstatechange=()=>{if(peer.iceGatheringState==='complete')ok()};setTimeout(ok,2500)})
 if(peer===pc)signal({description:peer.localDescription.toJSON()})
}
async function connect(){
 if(!remote().direct244())throw Error('Aguarde a conexão direta no Controle Remoto. Use a mesma rede Wi-Fi.')
 if(channel?.readyState==='open')return note('Conectado.')
 reset();note('Abra Marks Connect também na Central. Conectando…')
 const peer=setup();sender=peer.addTransceiver('video',{direction:'sendonly'}).sender
 bind(peer.createDataChannel('files244'));await describe(peer);setTimeout(()=>{if(pc===peer&&channel?.readyState!=='open'){reset();note('Não foi possível abrir o canal. Confira a rede e tente Conectar novamente.')}},18000)
}
async function receive(m){
 if(!panel?.open){if(!mobile()&&m.description)signal({missing:true});return}
 if(m.missing&&mobile()){reset();note('Abra Marks Connect na Central e toque em Conectar.');return}
 if(m.stop&&!mobile()){screen.srcObject=null;note('Câmera desligada.');return}
 if(m.end){reset();return}
 const desc=m.description;if(!desc)return
 if(!mobile()&&desc.type==='offer'){
 reset();const peer=setup()
 peer.ontrack=({track})=>{if(peer!==pc)return;track.onunmute=()=>{if(peer===pc){screen.srcObject=new MediaStream([track]);screen.play().catch(()=>note('Toque em Retomar.'))}}}
 peer.ondatachannel=e=>{if(peer===pc&&e.channel.label==='files244')bind(e.channel)}
 await peer.setRemoteDescription(desc);await describe(peer)
 }else if(mobile()&&pc&&desc.type==='answer')await pc.setRemoteDescription(desc)
}
const cap=100*1024*1024
function bind(ch){
 channel=ch;ch.binaryType='arraybuffer'
 ch.onopen=()=>note('Conexão direta ativa · câmera começa desligada')
 ch.onclose=()=>{if(channel===ch)reset()}
 ch.onmessage=async e=>{
 if(channel!==ch||!remote().direct244())return reset()
 try{
 if(typeof e.data!=='string'){
 if(mobile()||!transfer||e.data.byteLength>16384||(transfer.total+=e.data.byteLength)>transfer.size)throw Error('Bloco inválido.')
 transfer.parts.push(e.data);return
 }
 const m=JSON.parse(e.data)
 if(mobile()){if(waiting&&waiting.id===m.id) m.ok?waiting.resolve():waiting.reject(Error(m.error||'Sem confirmação.'));return}
 if(m.begin){
 if(transfer||!Number.isInteger(m.size)||m.size<1||m.size>cap||typeof m.name!=='string'||typeof m.type!=='string'||!/^[a-f0-9-]{36}$/.test(m.id))throw Error('Arquivo inválido.')
 transfer={id:m.id,name:m.name.slice(0,220),size:m.size,type:m.type.slice(0,100),total:0,parts:[]};note('Recebendo '+transfer.name);return
 }
 const r=transfer
 if(!r||m.id!==r.id||r.total!==r.size)throw Error('Recebimento incompleto.')
 transfer=null
 await store(new File(r.parts,r.name,{type:r.type}),r.id)
 ch.send(JSON.stringify({id:r.id,ok:true}));note('Salvo na Central · '+r.name)
 }catch(err){note(err.message);if(!mobile()&&ch.readyState==='open'){let id=transfer?.id;try{id=id||JSON.parse(e.data).id}catch{}ch.send(JSON.stringify({id,error:err.message}))}transfer=null}
 }
}
async function send(files){
 if(sending)throw Error('Aguarde a transferência atual.')
 sending=true
 try{for(const f of files){
 const ch=channel,id=crypto.randomUUID()
 if(ch?.readyState!=='open')throw Error('Conecte primeiro.')
 if(!f.size||f.size>cap)throw Error('Escolha arquivos de até 100 MB, com conteúdo.')
 ch.send(JSON.stringify({begin:true,id,name:f.name,type:f.type,size:f.size}))
 for(let n=0;n<f.size;n+=16384){
 while(ch.readyState==='open'&&ch.bufferedAmount>524288)await new Promise(r=>setTimeout(r,30))
 if(ch!==channel||!remote().direct244())throw Error('Conexão interrompida.')
 ch.send(await f.slice(n,n+16384).arrayBuffer())
 note(f.name+' · '+Math.round(100*Math.min(n+16384,f.size)/f.size)+'%')
 }
 await new Promise((resolve,reject)=>{const t=setTimeout(()=>reject(Error('Confira o recebimento na Central.')),45000);waiting={id,resolve:()=>{clearTimeout(t);resolve()},reject:e=>{clearTimeout(t);reject(e)}};ch.send(JSON.stringify({id}))}).finally(()=>waiting=null)
 note('Central confirmou · '+f.name)
 }}finally{sending=false}
}
async function useCamera(front){
 if(channel?.readyState!=='open')throw Error('Conecte primeiro.')
 stopCamera()
 const peer=pc,stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:front?'user':'environment'},width:{ideal:1280}},audio:false})
 if(!panel.open||pc!==peer){stream.getTracks().forEach(t=>t.stop());return}
 camera=stream;screen.srcObject=stream;await sender.replaceTrack(stream.getVideoTracks()[0]);await screen.play();note('Transmitindo vídeo sem som.')
}
async function capture(f){
 if(!mobile())return store(f)
 try{await send([f])}catch(e){note(e.message);const b=button('Salvar no celular · '+f.name,()=>download(f));library.append(b);if(!panel.open)download(f)}
}
function photo(){
 if(!screen.videoWidth)throw Error('Ligue a câmera primeiro.')
 const c=el('canvas');c.width=screen.videoWidth;c.height=screen.videoHeight;c.getContext('2d').drawImage(screen,0,0)
 c.toBlob(b=>{if(b)capture(new File([b],'Foto-'+Date.now()+'.jpg',{type:b.type})).catch(e=>note(e.message))},'image/jpeg',.94)
}
async function record(audio){
 if(channel?.readyState!=='open')throw Error('Conecte primeiro.');if(!window.MediaRecorder)throw Error('Gravação indisponível neste navegador.')
 if(recorder?.state==='recording')throw Error('Finalize a gravação atual.')
 if(!audio&&!camera)throw Error('Ligue a câmera primeiro.')
 const source=audio?await navigator.mediaDevices.getUserMedia({audio:true}):camera
 if(!panel.open||!pc){source.getTracks().forEach(t=>t.stop());return}
 const chunks=[];let size=0
 try{
 const r=recorder=new MediaRecorder(source)
 r.ondataavailable=e=>{chunks.push(e.data);size+=e.data.size;if(size>90*1024*1024&&r.state==='recording')r.stop()}
 r.onstop=()=>{if(audio)source.getTracks().forEach(t=>t.stop());const type=r.mimeType.split(';')[0],ext=type.includes('mp4')?(audio?'m4a':'mp4'):type.includes('ogg')?'ogg':'webm';capture(new File(chunks,(audio?'Áudio-':'Vídeo-')+Date.now()+'.'+ext,{type})).catch(e=>note(e.message))}
 r.start(1000);note(audio?'Gravando áudio…':'Gravando vídeo sem som…')
 }catch(e){if(audio)source.getTracks().forEach(t=>t.stop());throw e}
}
function open(){
 if(panel?.open)return
 clearInterval(watch);const d=panel=el('dialog'),header=el('header'),tools=el('div')
 d.className='connect244';status=el('p');screen=el('video');screen.playsInline=true;screen.autoplay=true;screen.muted=true;library=el('section')
 header.append(el('strong','Marks Connect'),button('Fechar',()=>{if(!(sending||recorder?.state==='recording')||confirm('Encerrar e interromper a transferência ou gravação?'))d.close()}))
 tools.append(button('Parear controle',()=>{if(mobile()&&document.querySelector('.mks-remote236[open]')){d.close();return}d.close();remote().open()}))
 if(mobile()){
 const picker=el('input');picker.type='file';picker.multiple=true;picker.onchange=()=>{const files=[...picker.files];picker.value='';send(files).catch(e=>note(e.message))}
 tools.append(button('Conectar',connect),button('Câmera traseira',()=>useCamera(false)),button('Frontal',()=>useCamera(true)),button('Desligar câmera',stopCamera),button('Foto',photo),button('Gravar vídeo',()=>record(false)),button('Gravar áudio',()=>record(true)),button('Parar gravação',()=>{if(recorder?.state==='recording')recorder.stop()}),button('Enviar arquivos',()=>picker.click()),button('Manter tela ligada',async()=>{if(!navigator.wakeLock)throw Error('Indisponível neste aparelho.');light=await navigator.wakeLock.request('screen');note('Tela ativa enquanto o navegador permitir.')}))
 }else tools.append(button('Congelar',()=>screen.pause()),button('Retomar',()=>screen.play()),button('Foto',photo),button('Tela cheia',()=>document.fullscreenElement?document.exitFullscreen():screen.requestFullscreen()),button('Diagnóstico',diagnose))
 d.oncancel=e=>{if((sending||recorder?.state==='recording')&&!confirm('Encerrar e interromper a transferência ou gravação?'))e.preventDefault()}
 d.append(header,status,tools,screen,library);document.body.append(d);d.showModal()
 note(mobile()?'Pareie o controle, abra Marks Connect na Central e toque em Conectar.':'Aguardando o celular. Use o controle remoto pareado na mesma rede.')
 refresh().catch(e=>note(e.message))
 watch=setInterval(()=>{if(pc&&!remote().direct244())reset()},1500)
 d.onclose=()=>{if(panel!==d){d.remove();return}clearInterval(watch);light?.release();if(pc&&remote().direct244())signal({end:true});reset();d.remove()}
}
async function diagnose(){
 const stats=await navigator.storage?.estimate?.()
 note('V244 · '+(navigator.onLine?'Rede disponível':'Sem rede')+' · '+(remote().direct244()?'Controle direto':'Sem controle direto')+' · '+(stats?.quota?Math.round(stats.usage/1048576)+' MB de '+Math.round(stats.quota/1048576)+' MB usados no navegador':'Espaço desconhecido')+' · '+(window.diagnostics244?.()||'')+' · Consulte Conferência da nuvem para validar a sincronização.')
}
window.connect244={open,receive,reset}
window.addEventListener('pagehide',()=>{if(panel?.open)panel.close();reset()})
const style=el('style');style.textContent=`
.connect244{background:#f4f8fc;color:#153654;width:min(850px,96vw);box-sizing:border-box;max-height:94dvh;padding:14px;border:0;border-radius:16px;font:15px/1.4 system-ui;overflow:auto}
.connect244 header,.connect244 div{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.connect244 header{justify-content:space-between;font-size:20px}
.connect244 button{background:#155581;color:white;font:600 14px system-ui;border:0;padding:10px;border-radius:9px;cursor:pointer}
.connect244 button:hover{background:#087964}
.connect244 video{width:100%;height:40dvh;object-fit:contain;background:#081c2b;border-radius:10px;margin:12px 0}
.connect244 video:fullscreen{height:100%;border-radius:0}
.connect244 section{display:grid;gap:8px}.connect244 label{flex:1;overflow-wrap:anywhere;min-width:140px}.connect244 p{overflow-wrap:anywhere}
`;document.head.append(style)
})()
