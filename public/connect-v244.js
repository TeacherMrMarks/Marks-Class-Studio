(()=>{
'use strict'
const el=(tag,text)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;return e}
const mobile=()=>!!document.querySelector('#home126'),remote=()=>window.mksRemote236
let panel,status,screen,library,pc,channel,sender,camera,recorder,view,watch,transfer,waiting,sending=false,light,previewURL
const note=t=>{if(status)status.textContent=t}
function button(t,fn){const b=el('button',t);b.type='button';b.onclick=async()=>{try{await fn(b)}catch(e){note(explain(e))}};return b}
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
 if(!window.JSZip)await new Promise((ok,no)=>{const js=el('script');js.src='/zip-v244.js?release=V245';js.onload=ok;js.onerror=()=>no(Error('Leitor ZIP indisponível.'));document.head.append(js)})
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
 cameraRequest++
 if(recorder?.state==='recording')recorder.stop()
 camera?.getTracks().forEach(t=>t.stop());camera=null
 sender?.replaceTrack(null).catch(()=>{})
 if(mobile()&&screen)screen.srcObject=null
 if(mobile()&&remote()?.direct244())signal({stop:true})
}
function reset(closing=false){
 const old=pc;pc=null;channel=null;sender=null;transfer=null
 waiting?.reject(Error('Transferência interrompida. Confira a Central antes de reenviar.'))
 if(closing||!mobile())stopCamera();old?.close()
 if(screen&&(closing||!mobile()))screen.srcObject=null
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
 if(!remote().direct244()){note('Pareie o controle nos dois aparelhos. Aguarde a conexão direta e volte a Marks Connect. Use a mesma rede Wi-Fi.');return}
 if(channel?.readyState==='open')return note('Conectado.')
 reset();note('Abra Marks Connect também na Central. Conectando…')
 const peer=setup();sender=peer.addTransceiver('video',{direction:'sendonly'}).sender
 bind(peer.createDataChannel('files244'));await describe(peer);setTimeout(()=>{if(pc===peer&&channel?.readyState!=='open'){reset();note('Não foi possível abrir o canal. Confira a rede e tente Conectar novamente.')}},18000)
}
async function receive(m){
 if(!panel?.open){if(!mobile()&&m.description)signal({missing:true});return}
 if(m.missing&&mobile()){reset();note('Abra Marks Connect na Central e toque em Conectar.');return}
 if(m.playing&&!mobile()&&pc){const t=pc.getReceivers().find(r=>r.track?.kind==='video')?.track;if(t){screen.srcObject=new MediaStream([t]);screen.play().catch(()=>note('Toque em Retomar.'));note('Câmera do celular conectada.')}return}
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
 ch.onopen=()=>note(mobile()?'Conexão direta ativa. Toque em Transmitir ou Enviar pendentes.':'Conexão direta ativa. Aguardando o celular.')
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
const pending245=new Set()
let cameraRequest=0,recordBusy=false
const ready=()=>channel?.readyState==='open'&&remote()?.direct244()
function explain(e){
 const reasons={NotAllowedError:'Permissão negada. Libere câmera ou microfone nas permissões deste site e tente de novo.',NotFoundError:'Câmera ou microfone não encontrado.',NotReadableError:'Câmera ou microfone ocupado. Feche outros aplicativos que estejam usando o dispositivo.',SecurityError:'Abra a página publicada em HTTPS e permita o acesso à câmera.'}
 return reasons[e?.name]||e?.message||String(e)
}
function pendingList(){
 if(!mobile()||!library)return
 library.replaceChildren()
 if(!pending245.size)return
 library.append(el('strong','Aguardando envio · '+pending245.size),el('small','Temporário neste app. Salve no celular antes de recarregar ou sair.'))
 library.append(button('Enviar pendentes',()=>deliver([...pending245])))
 for(const file of pending245){
 const row=el('div');row.append(el('span',file.name),button('Salvar no celular',()=>download(file)),button('Retirar',()=>{if(!sending&&confirm('Retirar da fila? Uma captura sem outra cópia será perdida.')){pending245.delete(file);pendingList()}}));library.append(row)
 }
}
async function deliver(files){
 for(const file of files)pending245.add(file)
 pendingList()
 if(!ready()){note('Arquivos na fila. Pareie o controle e toque em Conectar. Depois use Enviar pendentes.');return}
 if(sending){note('Envio em andamento. Confira os pendentes ao terminar.');return}
 for(const file of files){
 if(!pending245.has(file))continue
 try{await send([file]);pending245.delete(file);pendingList()}
 catch(err){note(explain(err)+' Confira os pendentes.');return}
 }
}
function nativeCapture(type){
 const input=el('input');input.type='file';input.accept=type+'/*';input.setAttribute('capture','environment')
 input.onchange=()=>{if(input.files.length)deliver([...input.files])}
 note('Escolha uma captura ou um arquivo do celular.');input.click()
}
function checkMedia(){
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia)throw Error('Abra o site em HTTPS no Safari ou Chrome. Também é possível usar a captura do celular.')
}
async function transmit(){
 if(!ready())throw Error('Conecte à Central para transmitir. A câmera local continua disponível.')
 if(!camera)await useCamera(false,false)
 if(!camera||!ready())return
 await sender.replaceTrack(camera.getVideoTracks()[0])
 signal({playing:true});note('Transmitindo vídeo ao vivo, sem som. Use Desligar câmera para parar.')
}
async function useCamera(front,live=true){
 if(recorder?.state==='recording')throw Error('Pare a gravação antes de trocar a câmera.')
 checkMedia();stopCamera()
 const ticket=++cameraRequest,owner=panel
 note('Abrindo câmera… Autorize o acesso se solicitado.')
 let stream
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:front?'user':'environment'},width:{ideal:1280}},audio:false})}
 catch(e){if(!['OverconstrainedError','TypeError'].includes(e.name))throw e;stream=await navigator.mediaDevices.getUserMedia({video:true,audio:false})}
 if(!owner.open||ticket!==cameraRequest){stream.getTracks().forEach(t=>t.stop());return}
 camera=stream;screen.srcObject=stream;await screen.play()
 if(camera!==stream)return
 if(live&&ready())await transmit()
 else note('Câmera local ativa. Para exibir na Central, conecte e toque em Transmitir.')
}
async function capture(f){
 if(!f.size)throw Error('Captura vazia. Tente novamente.')
 if(!mobile())return store(f)
 await deliver([f])
}
async function photo(){
 if(mobile()&&!camera){
 if(!navigator.mediaDevices?.getUserMedia)return nativeCapture('image')
 await useCamera(false,false)
 note('Enquadre a imagem e toque em Foto novamente.');return
 }
 if(!screen.videoWidth)throw Error('Aguarde a imagem da câmera e toque em Foto.')
 const c=el('canvas');c.width=screen.videoWidth;c.height=screen.videoHeight;c.getContext('2d').drawImage(screen,0,0)
 const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.94))
 if(!blob)throw Error('Não foi possível capturar. Use Foto do celular.')
 await capture(new File([blob],'Foto-'+Date.now()+'.jpg',{type:blob.type}))
}
async function record(audio){
 if(recordBusy||recorder?.state==='recording')throw Error('Finalize a gravação atual.')
 if(!window.MediaRecorder||!navigator.mediaDevices?.getUserMedia)return nativeCapture(audio?'audio':'video')
 const owner=panel;recordBusy=true
 let source
 try{
 if(!audio&&!camera)await useCamera(false,false)
 if(!owner.open)return
 note(audio?'Abrindo microfone…':'Iniciando vídeo…')
 source=audio?await navigator.mediaDevices.getUserMedia({audio:true}):camera
 if(!source)return
 if(!owner.open){source.getTracks().forEach(t=>t.stop());return}
 const chunks=[];let size=0
 const formats=audio?['audio/mp4','audio/webm;codecs=opus','audio/webm']:['video/mp4','video/webm']
 const mimeType=formats.find(t=>MediaRecorder.isTypeSupported?.(t))
 const r=recorder=new MediaRecorder(source,mimeType?{mimeType}:undefined)
 r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);size+=e.data.size;if(size>90*1024*1024&&r.state==='recording')r.stop()}
 r.onerror=e=>{if(audio)source.getTracks().forEach(t=>t.stop());note(explain(e.error))}
 r.onstop=()=>{
 if(audio)source.getTracks().forEach(t=>t.stop())
 const type=(r.mimeType||chunks[0]?.type||mimeType||'').split(';')[0],ext=type.includes('mp4')?(audio?'m4a':'mp4'):type.includes('ogg')?'ogg':'webm'
 capture(new File(chunks,(audio?'Áudio-':'Vídeo-')+Date.now()+'.'+ext,{type})).catch(e=>note(explain(e)))
 }
 r.start(1000);note((audio?'🔴 Gravando áudio.':'🔴 Gravando vídeo sem som.')+' Toque em Parar gravação para finalizar.')
 }catch(e){if(audio)source?.getTracks().forEach(t=>t.stop());throw e}finally{recordBusy=false}
}
function open(){
 if(panel?.open)return
 clearInterval(watch);const d=panel=el('dialog'),header=el('header'),tools=el('div')
 d.className='connect244';status=el('p');screen=el('video');screen.playsInline=true;screen.autoplay=true;screen.muted=true;library=el('section')
 header.append(el('strong','Marks Connect'),button('Fechar',()=>{if(!(sending||recorder?.state==='recording')||confirm('Encerrar e interromper a transferência ou gravação?'))d.close()}))
 tools.append(button('Parear controle',()=>{if(mobile()&&document.querySelector('.mks-remote236[open]')){d.close();return}d.close();remote().open()}))
 if(mobile()){
 const picker=el('input');picker.type='file';picker.multiple=true;picker.onchange=()=>{const files=[...picker.files];picker.value='';if(files.length)deliver(files).catch(e=>note(explain(e)))}
 tools.append(button('Conectar',connect),button('Transmitir',transmit),button('Câmera traseira',()=>useCamera(false)),button('Frontal',()=>useCamera(true)),button('Desligar câmera',()=>{stopCamera();note('Câmera desligada.')}),button('Foto',photo),button('Gravar vídeo',()=>record(false)),button('Gravar áudio',()=>record(true)),button('Parar gravação',()=>{if(recorder?.state==='recording'){recorder.stop();note('Finalizando captura…')}else note('Não há gravação em andamento.')}),button('Enviar arquivos',()=>{note('Selecione os arquivos no celular.');picker.click()}),button('Foto do celular',()=>nativeCapture('image')),button('Vídeo do celular',()=>nativeCapture('video')),button('Manter tela ligada',async()=>{if(!navigator.wakeLock)throw Error('Indisponível neste aparelho.');light=await navigator.wakeLock.request('screen');note('Tela ativa enquanto o navegador permitir.')}))
 }else tools.append(button('Congelar',()=>screen.pause()),button('Retomar',()=>screen.play()),button('Foto',photo),button('Tela cheia',()=>document.fullscreenElement?document.exitFullscreen():screen.requestFullscreen()),button('Diagnóstico',diagnose))
 d.oncancel=e=>{if((sending||recorder?.state==='recording')&&!confirm('Encerrar e interromper a transferência ou gravação?'))e.preventDefault()}
 status.setAttribute('role','status');pendingList();d.append(header,status,tools,screen,library);document.body.append(d);d.showModal()
 note(mobile()?'Foto, vídeo e áudio funcionam localmente. Para enviar, pareie o controle e abra Marks Connect na Central.':'Aguardando o celular. Use o controle remoto pareado na mesma rede.')
 refresh().catch(e=>note(e.message))
 watch=setInterval(()=>{if(pc&&!remote().direct244())reset()},1500)
 d.onclose=()=>{if(panel!==d){d.remove();return}clearInterval(watch);light?.release();if(pc&&remote().direct244())signal({end:true});reset(true);d.remove()}
}
async function diagnose(){
 const stats=await navigator.storage?.estimate?.()
 note('V245 · '+(navigator.onLine?'Rede disponível':'Sem rede')+' · '+(remote().direct244()?'Controle direto':'Sem controle direto')+' · '+(stats?.quota?Math.round(stats.usage/1048576)+' MB de '+Math.round(stats.quota/1048576)+' MB usados no navegador':'Espaço desconhecido')+' · '+(window.diagnostics244?.()||'')+' · Consulte Conferência da nuvem para validar a sincronização.')
}
window.connect244={open,receive,reset}
window.addEventListener('pagehide',()=>{if(panel?.open)panel.close();reset(true)})
const style=el('style');style.textContent=`
.connect244{background:#f4f8fc;color:#153654;width:min(850px,96vw);box-sizing:border-box;max-height:94dvh;padding:14px;border:0;border-radius:16px;font:15px/1.4 system-ui;overflow:auto}
.connect244 header,.connect244 div{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.connect244 header{justify-content:space-between;font-size:20px}
.connect244 button{background:#155581;color:white;font:600 14px system-ui;border:0;padding:10px;border-radius:9px;cursor:pointer}
.connect244 button:hover{background:#087964}
.connect244 video{width:100%;height:40dvh;object-fit:contain;background:#081c2b;border-radius:10px;margin:12px 0}
.connect244 video:fullscreen{height:100%;border-radius:0}
.connect244 section{display:grid;gap:8px}.connect244 label{flex:1;overflow-wrap:anywhere;min-width:140px}.connect244 p{overflow-wrap:anywhere;position:sticky;top:0;z-index:3;background:#e3f3ff;color:#113960;font:bold 14px/1.4 system-ui;padding:9px;border-radius:8px;margin:8px 0}.connect244 section button{margin:3px}
`;document.head.append(style)
})()
