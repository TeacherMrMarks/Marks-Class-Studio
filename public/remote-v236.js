(()=>{'use strict';if(window.mksRemote236)return;
const isMobile=()=>!!document.querySelector('#home126'),E=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const B=(text,fn,cls)=>{const b=E('button',text,cls);b.type='button';b.onclick=()=>Promise.resolve().then(fn).catch(e=>message(e.message||String(e)));return b;};
const api=body=>{const a=window.mksAulaAdapter225;if(!a?.remote236)throw Error('Aguarde o carregamento do aplicativo.');return a.remote236(body);};
let dialog,content,summary,status,controls,choices,session=null,loop=0,flight=false,ack='',outcome='',success=false,connected=false,pending=null,deviceName='',snapshot=null,busy=false,waitId='',waitUntil=0,online=false,choiceStamp='',pollCount=0;
const message=t=>same241(status,t);
const stopLoop=()=>{clearTimeout(loop);loop=0;};
const schedule=ms=>{stopLoop();if(session)loop=setTimeout(poll,ms);};
const validate241=(()=>{const commands=new Set('open browse select prev next stepPrev stepNext minus plus width page zoom pan play back10 next10 speed reveal answer keys nextQuestion curtain board timerStart timerPause timerAdd timerOff mediaWide docWide split layout hand pen highlight erase clear back full previewAula module native laser244 shade244 type242 nativeSearch resourceBrowse resourcePreview resourceProject libraryItem libraryFolder libraryPlaylist libraryRoot libraryQueue libraryStop libraryNext libraryPrev libraryVolume librarySeek libraryRepeat libraryShuffle home fullToggle touchMove touchScroll touchClick touchRight touchDouble touchDrag gameAction gameField gameNumber boardAction boardText'.split(' '));
const modules=new Set('aula audio video questions activities documents keys agenda performance draw bingo notes schedule classes birthdays maps plan skills images organize mount editor whiteboard weekly'.split(' '));
const kinds=new Set(['route','favorite','recent','activities','questions','keys','weekly','audio','video']);
const hex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>v.toString(16).padStart(2,'0')).join('');
const codeOk=v=>typeof v==='string'&&/^[a-f0-9]{12}$/.test(v);
const idOk=v=>typeof v==='string'&&/^[\w-]{1,150}$/.test(v);
const str=(v,n=180)=>typeof v==='string'?v.slice(0,n):'';
const num=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):min;
function cleanCommand(b){
 if(!commands.has(b.command)||!idOk(b.id))return null;
 const c={id:b.id,command:b.command};
 if(c.command==='module'){if(!modules.has(b.module))return null;c.module=b.module;}
 if(['native','resourcePreview','resourceProject','libraryItem','libraryFolder','libraryPlaylist'].includes(c.command)){if(!idOk(b.item))return null;c.item=b.item;}
 if(c.command==='type242'){if(typeof b.text!=='string'||!b.text.length||b.text.length>1000)return null;c.text=b.text;}
 if(c.command==='nativeSearch')c.query=str(b.query,150);
 if(c.command==='resourceProject'||c.command==='resourcePreview')c.version=Math.round(num(b.version,1,10000));
 if(c.command==='resourceBrowse'){if(!kinds.has(b.kind)&&b.kind!=='documents')return null;c.kind=b.kind;}
 if(c.command==='libraryVolume'||c.command==='librarySeek')c.value=num(b.value,0,100);

 if(['browse','select','previewAula'].includes(c.command)){if(!kinds.has(b.kind))return null;c.kind=b.kind;if(c.command!=='browse'){if(!idOk(b.item))return null;c.item=b.item;c.version=Math.round(num(b.version,1,10000));c.combine=b.combine===true;}}
 if(c.command==='zoom')c.value=num(b.value,25,350);
 if(c.command==='speed')c.value=num(b.value,.5,2);
 if(c.command==='timerStart')c.value=num(b.value,0,720);
 if(['pan','touchMove','touchScroll','touchDrag'].includes(c.command)){if(typeof b.x!=='number'||typeof b.y!=='number'||!Number.isFinite(b.x)||!Number.isFinite(b.y))return null;c.x=num(b.x,-1,1);c.y=num(b.y,-1,1);}
 if(['gameAction','gameField','boardAction'].includes(c.command)){if(!idOk(b.item))return null;c.item=b.item;}
 if(c.command==='gameField'){if(!idOk(b.option))return null;c.option=b.option;}
 if(c.command==='gameNumber')c.value=Math.round(num(b.value,1,3600));
 if(c.command==='boardText'){c.text=str(b.text,2000);if(!c.text.trim())return null;}
 return c;
}
return cleanCommand;})();
let peer241=null,wire241=null,ticket241='',auth241=0,retryAt241=0,seen241='',rtt241=null,lastPing241=0,pong241=0,quick241=false,rtcBusy241=false;
const live241=()=>!!session&&connected&&online&&Date.now()-auth241<16000&&wire241?.readyState==='open';
function reset241(){
 const old=peer241;peer241=null;wire241=null;ticket241='';rtt241=null;lastPing241=pong241=0;if(old)retryAt241=Date.now()+15000;
 if(old){old.close();window.connect244?.reset()}
}
function linkLabel241(){
 if(!live241())return 'Via servidor';
 if(rtt241===null)return 'Conexão direta';
 return 'Direta · '+rtt241+' ms · '+(rtt241<100?'Excelente':rtt241<300?'Regular':'Lenta');
}
function wireUp241(pc,ch){
 if(pc!==peer241||ch.label!=='mcs241'||wire241){ch.close();return;}
 wire241=ch;
 ch.onclose=()=>{if(pc===peer241)reset241();};
 ch.onopen=()=>{if(pc!==peer241)return;pong241=Date.now();if(isMobile()){paintMobile();ping241();}};
 ch.onmessage=async e=>{
  if(pc!==peer241||!live241()||typeof e.data!=='string'||e.data.length>12000)return;
  let m;try{m=JSON.parse(e.data);}catch{return;}if(!m||typeof m!=='object')return;
  if(m.type==='connect244'){try{await window.connect244?.receive(m)}catch{window.connect244?.reset()}return}
  if(isMobile()){
   if(m.type==='notice'){message(String(m.error||'').slice(0,250));return;}
   if(m.type==='pong'&&m.time===lastPing241){pong241=Date.now();rtt241=Math.max(0,pong241-lastPing241);paintMobile();}
   if(m.type==='result'&&waitId&&m.id===waitId){if(vibrate244&&m.ok)navigator.vibrate?.(18);receipt244(m.ok);waitId='';busy=false;message(m.ok?'':String(m.error||'Comando indisponível.'));paintMobile();schedule(180);}
   return;
  }
  if(m.type==='ping'){ch.send(JSON.stringify({type:'pong',time:m.time}));return;}
  const c=validate241(m);if(!c)return;
  const gesture=['touchMove','touchScroll','touchDrag','touchRight','touchDouble','touchClick','zoom'].includes(c.command)&&m.gesture===true;
  if(!gesture&&rtcBusy241){ch.send(JSON.stringify({type:'result',id:c.id,error:'Aguarde a ação anterior.'}));return;}
  if(!gesture)rtcBusy241=true;
  try{
   await window.mksRemoteContext237.command(c);
   if(!gesture&&pc===peer241&&live241())ch.send(JSON.stringify({type:'result',id:c.id,ok:true}));
  }catch(err){if(pc===peer241&&live241())ch.send(JSON.stringify({type:gesture?'notice':'result',id:c.id,error:String(err.message).slice(0,250)}));}
  finally{if(!gesture){rtcBusy241=false;quick241=true;if(!flight)schedule(0);}}
 };
}
function ping241(){
 if(!isMobile()||!live241()||!dialog?.open)return;
 if(Date.now()-pong241>9000&&lastPing241>pong241){reset241();return;}
 lastPing241=Date.now();wire241.send(JSON.stringify({type:'ping',time:lastPing241}));
}
async function negotiate241(s,signal){
 if(!window.RTCPeerConnection||!connected||!online||session!==s)return;
 const mobile=isMobile();
 if(mobile&&peer241&&signal&&signal.ticket===ticket241&&!peer241.remoteDescription&&peer241.signalingState==='have-local-offer'){
  const pc=peer241;try{await pc.setRemoteDescription({type:'answer',sdp:signal.sdp});}catch{if(peer241===pc)reset241();}return;
 }
 if(mobile&&(peer241||Date.now()<retryAt241||!dialog?.open))return;
 if(!mobile&&(!signal||signal.ticket===seen241))return;
 if(!mobile){seen241=signal.ticket;reset241();}
 const pc=peer241=new RTCPeerConnection({iceServers:[]});
 ticket241=mobile?crypto.randomUUID():signal.ticket;
 const ticket=ticket241;
 pc.onconnectionstatechange=()=>{if(pc===peer241&&['failed','closed'].includes(pc.connectionState))reset241();};
 setTimeout(()=>{if(peer241===pc&&wire241?.readyState!=='open')reset241();},15000);
 try{
  if(mobile)wireUp241(pc,pc.createDataChannel('mcs241',{ordered:true}));
  else{pc.ondatachannel=e=>wireUp241(pc,e.channel);await pc.setRemoteDescription({type:'offer',sdp:signal.sdp});}
  await pc.setLocalDescription(mobile?await pc.createOffer():await pc.createAnswer());
  if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{pc.onicegatheringstatechange=()=>{if(pc.iceGatheringState==='complete')resolve();};setTimeout(resolve,2500);});
  if(pc!==peer241||s!==session)return;
  await api({...s,op:'signal241',ticket,sdp:pc.localDescription.sdp});
 }catch{if(pc===peer241)reset241();}
}
function same241(el,t){if(el&&el.textContent!==t)el.textContent=t;}
function summary241(h,p,extra){
 if(!summary.firstChild)summary.append(E('h3'),E('p'),E('small'),E('small',null,'speed241'));
 [h,p,extra,connected&&online?linkLabel241():''].forEach((v,i)=>same241(summary.children[i],v));
}
function direct241(command,args,gesture=false){
 if(!live241())return false;
 try{
  if(gesture&&wire241.bufferedAmount>32768&&['touchMove','touchDrag','touchScroll','zoom'].includes(command))return false;
  wire241.send(JSON.stringify({command,...args,id:gesture?crypto.randomUUID():waitId,gesture}));return true;
 }catch{reset241();return false;}
}
async function end(){
 reset241();window.mksRemoteContext237?.clear241();
 const old=session;seen241='';retryAt241=0;delta239=[];clearTimeout(flush239);flush239=0;session=null;stopLoop();connected=false;online=false;pending=null;snapshot=null;busy=false;waitId='';ack='';outcome='';success=false;
 if(old)try{await api({...old,op:isMobile()?'disconnect':'end'});}catch(e){message('Sessão encerrada neste dispositivo; a autorização remota expira automaticamente. '+e.message);}
 if(dialog?.open)render();
}
async function poll(){
 if(!session||flight)return;const s=session;flight=true;
 try{
  if(isMobile()){
   if(!dialog?.open)return;
   const j=await api({...s,op:'status',negotiate241:!live241()});if(session!==s)return;
   connected=j.approved;online=j.online;if(!connected)snapshot=null;if(j.state)snapshot=j.state;if(connected&&online){auth241=Date.now();void negotiate241(s,j.signal241).catch(()=>reset241());ping241();}else reset241();
   if(waitId&&snapshot?.ack===waitId){receipt244(snapshot.success);if(!gesture239||!snapshot.success)message(snapshot.success?'Comando confirmado pela Central.':snapshot.result||'Comando não executado.');gesture239=false;waitId='';busy=false;}
   if(waitId&&Date.now()>waitUntil){receipt244(false);delta239=[];waitId='';busy=false;message('Confirmação não recebida. Confira a tela antes de repetir.');}
   paintMobile();
  }else{
   const state={...(window.mksRemoteContext237?.state()||window.mksAula225?.remoteState236()),ack,result:outcome,success};
   const j=await api({...s,op:'poll',state,negotiate241:true});if(session!==s)return;
   connected=j.connected;online=true;if(connected){auth241=Date.now();void negotiate241(s,j.signal241).catch(()=>reset241());}pending=j.pending;deviceName=j.name;paintCentral();
   if(j.command&&j.command.id!==ack){quick241=true;ack=j.command.id;success=false;outcome='';try{await (window.mksRemoteContext237?window.mksRemoteContext237.command(j.command):window.mksAula225.remoteCommand236(j.command));success=true;outcome='Comando executado';}catch(e){outcome=e.message||String(e);}if(session!==s)return;paintCentral();}
  }
 }catch(e){if(session!==s)return;online=false;reset241();message(e.message||String(e));if(e.status===410||/Sessão encerrada ou expirada/.test(e.message)){window.mksRemoteContext237?.clear241();session=null;connected=false;busy=false;waitId='';if(dialog?.open)render();return;}if(isMobile())paintMobile();else paintCentral();}
 finally{flight=false;if(session===s&&(!isMobile()||dialog?.open)){schedule(quick241?35:connected?(live241()?1250:waitId?340:800):1800);quick241=false;}else if(session&&session!==s)schedule(300);}
}
async function scan242(input,connect){
 const d=E('dialog'),v=E('video'),canvas=E('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
 let stream
 d.style.cssText='padding:12px;border:0;border-radius:16px;max-width:92vw'
 v.playsInline=true;v.muted=true;v.style.width='min(76vw,390px)'
 d.append(E('p','Aponte para o QR do controle remoto'),v,B('Cancelar',()=>d.close()))
 document.body.append(d);d.showModal()
 const stop=()=>stream?.getTracks().forEach(t=>t.stop())
 const parent=dialog
 parent.addEventListener('close',()=>d.close(),{once:true})
 d.onclose=()=>{stop();d.remove()}
 try{
 if(typeof window.jsQR!=='function')throw Error()
 try{stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}})}
 catch(err){if(!d.open||!['OverconstrainedError','NotFoundError','TypeError'].includes(err.name))throw err
 stream=await navigator.mediaDevices.getUserMedia({video:true})}
 if(!d.open)return stop()
 v.srcObject=stream;await v.play()
 while(d.open){
 if(v.videoWidth){
 canvas.width=Math.min(720,v.videoWidth);canvas.height=canvas.width*v.videoHeight/v.videoWidth
 ctx.drawImage(v,0,0,canvas.width,canvas.height)
 const code=window.jsQR(ctx.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height)?.data
 if(/^MKS242:[a-f0-9]{12}$/i.test(code)){input.value=code.slice(7);stop();d.close();connect.click();return}
 }
 await new Promise(r=>setTimeout(r,150))
 }
 }catch{stop();d.close();message('Câmera indisponível. Informe o código manualmente.')}
}
let typing244=null,vibrate244=false
function receipt244(ok){
 if(!typing244||typing244.id!==waitId)return
 const pending=typing244;typing244=null;pending.done(ok)
}
function keyboard242(){
 const old=dialog.querySelector('.keys242')
 if(old){old.remove();return}
 if(!connected||!online)return message('Conecte à Central primeiro.')
 const panel=E('section',null,'keys242'),field=E('textarea'),owner=dialog,link=session
 panel.style.cssText='position:fixed;z-index:100;top:64px;left:3vw;width:94vw;max-width:480px;box-sizing:border-box;background:#173a60;padding:10px;border-radius:14px;box-shadow:0 8px 32px #0004;display:flex;gap:6px;flex-wrap:wrap'
 field.style.cssText='width:100%;font-size:17px;padding:8px;box-sizing:border-box';field.rows=2;field.placeholder='Selecione o campo na Central e digite'
 let queue='',timer,composing=false
 function flush(){
 if(!queue||!owner.open||session!==link)return
 if(!connected||!online){field.value=queue+field.value;queue='';message('Sem conexão. Confira o campo antes de reenviar.');return}
 if(busy){timer=setTimeout(flush,100);return}
 const esc=queue.indexOf('\x1b');const text=esc===0?'\x1b':Array.from(esc>0?queue.slice(0,esc):queue).slice(0,480).join('');queue=queue.slice(text.length)
 send('type242',{text})
 if(waitId)typing244={id:waitId,done:ok=>{if(ok){if(queue)timer=setTimeout(flush,120);return}
 clearTimeout(timer);field.value=text+queue+field.value;queue='';if(!panel.isConnected&&owner.open)owner.append(panel);field.title='Texto sem confirmação. Confira a Central antes de reenviar.'}}
 else field.value=text+field.value
 }
 function push(t){queue+=t;clearTimeout(timer);timer=setTimeout(flush,90)}
 field.oncompositionstart=()=>composing=true
 field.oncompositionend=()=>{composing=false;setTimeout(()=>{if(!composing&&field.value){push(field.value);field.value=''}},0)}
 field.onkeydown=e=>{if(!composing&&!e.isComposing&&e.key==='Backspace'){e.preventDefault();push('\b')}}
 field.onbeforeinput=e=>{if(!composing&&e.inputType==='deleteContentBackward'){e.preventDefault();push('\b')}}
 field.oninput=e=>{if(!e.isComposing&&!composing&&field.value){push(field.value);field.value=''}}
 panel.append(field)
 for(const [label,t] of [['Espaço',' '],['Enter','\n'],['⌫','\b']])panel.append(B(label,()=>{push(t);field.focus()}))
 panel.style.maxHeight='55dvh';panel.style.overflow='auto'
 for(const [label,t] of [['Del','\x7f'],['Tab','\t'],['←','\x11'],['↑','\x12'],['→','\x13'],['↓','\x14']])panel.append(B(label,()=>{push(t);field.focus()}))
 panel.append(B('Esc',()=>{push('\x1b');panel.remove()}),B('Recolher',()=>panel.remove()));owner.append(panel);field.focus()
}

function open(){if(dialog?.open)return;dialog=E('dialog',null,'mks-remote236');const header=E('header');header.append(E('strong','Controle Remoto'));const headActions=E('div',null,'remote-head-actions239');if(isMobile()){headerFull239=headerButton239('fullscreen','Tela cheia da Central',()=>send('fullToggle'));headerHome239=headerButton239('home','Voltar à tela inicial da Central',()=>{home237=false;return send('home');});const key=E('button','⌨','remote-head239');key.type='button';key.title='Teclado remoto';key.setAttribute('aria-label',key.title);key.style.fontSize='21px';key.onclick=keyboard242;headActions.append(key,headerFull239,headerHome239);}headActions.append(headerButton239('close','Fechar controle remoto',()=>dialog.close()));header.append(headActions);content=E('main');dialog.append(header,content);document.body.append(dialog);
 dialog.addEventListener('close',()=>{typing244=null;delta239=[];clearTimeout(flush239);flush239=0;dialog.remove();dialog=null;content=null;status=null;summary=null;controls=null;choices=null;if(isMobile()){stopLoop();reset241();retryAt241=0;waitId='';busy=false;}});
 render();dialog.showModal();if(session)schedule(10);
}
function render(){if(!dialog)return;content.replaceChildren();summary=E('div',null,'remote-summary236');status=E('p','','remote-status236');status.setAttribute('role','status');controls=E('div');choices=E('div');choiceStamp='';content.append(summary,status);if(window.connect244)content.append(B('Marks Connect',()=>{if(!isMobile())dialog.close();window.connect244.open()}));if(isMobile()&&session){
 const bar=E('div');bar.style.cssText='display:flex;gap:6px;flex-wrap:wrap'
 for(const [name,command] of [['Laser','laser244'],['Escurecer / voltar','shade244']])bar.append(B(name,()=>send(command)))
 if(navigator.vibrate)bar.append(B('Vibração',()=>{vibrate244=!vibrate244;message(vibrate244?'Vibração ativa':'Vibração desativada');if(vibrate244)navigator.vibrate(25)}))
 content.append(bar,trackpad239())}content.append(controls,choices);if(isMobile())renderMobile();else renderCentral();}
function renderCentral(){
 if(!session){summary.append(E('h3','Controlar esta Central pelo celular'),E('p','Ative uma sessão temporária e autorize o celular com o código abaixo. A sessão dura até duas horas.'));controls.append(B('Ativar controle remoto',async()=>{if(busy)return;busy=true;try{const j=await api({op:'create',state:(window.mksRemoteContext237?.state()||window.mksAula225?.remoteState236())});session={code:j.code,secret:j.secret};ack='';outcome='';success=false;online=true;render();schedule(0);}finally{busy=false;}},'remote-primary236'));return;}
 paintCentral();controls.append(B('Fechar janela e manter controle',()=>dialog.close()),B('Encerrar controle',end,'remote-danger236'));
}
function paintCentral(){if(!dialog?.open||!summary||!session)return;const key=JSON.stringify([connected,online,pending?.device,deviceName,session.code,outcome]);if(summary.dataset.key===key)return;summary.dataset.key=key;summary.replaceChildren(E('h3',connected?'Dispositivo conectado':'Código de pareamento'),E('strong',session.code.toUpperCase().match(/.{1,4}/g).join(' - '),'remote-code236'),E('p',connected?deviceName:'No Android ou iPhone, abra Controle Remoto e toque em Ler QR Code ou digite o código.'),E('small',online?'Central disponível':'Conexão interrompida — não execute comandos até reconectar.'));
 if(!connected&&window.qr242){const img=E('img');img.alt='QR de pareamento';img.style.cssText='display:block;width:164px;margin:auto';summary.append(img);window.qr242('MKS242:'+session.code).then(url=>img.src=url).catch(()=>img.remove())}
 if(pending&&!connected){const p=pending;summary.append(E('p','Solicitação de: '+p.name),B('Autorizar dispositivo',async()=>{await api({...session,op:'approve',device:p.device});pending=null;connected=true;deviceName=p.name;paintCentral();schedule(0);},'remote-primary236'));}
 if(outcome)message((success?'✓ ':'')+outcome);
}
let panelKey237='',home237=false,search237='',grade237='',subject237='',filterStamp237='',mediaSelect237=false;
const moduleIcons237={agenda:'calendar',birthdays:'cake',notes:'note',activities:'folder',questions:'book',audio:'headphones',video:'video',bingo:'grid',performance:'chart',documents:'file',editor:'note',keys:'check',skills:'target',schedule:'clock',images:'image',maps:'grid',aula:'monitor',mount:'folder',organize:'list',plan:'calendar',whiteboard:'board',draw:'shuffle',classes:'users',weekly:'calendar'};
const paths237={calendar:'M3 5h18v16H3zM7 3v5m10-5v5M3 10h18M7 14h4m2 0h4m-10 4h4',cake:'M4 14h16v7H4zM5 14v-4h14v4M8 10V7m4 3V5m4 5V7',note:'M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5',folder:'M3 7V5h7l2 3h9v12H3z',book:'M12 5C8 3 5 3 3 4v16c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1v16',headphones:'M3 13v-1a9 9 0 0 1 18 0v1M3 13h4v8H3zm14 0h4v8h-4z',video:'M3 6h13v12H3zm13 4 5-3v10l-5-3',grid:'M3 3h18v18H3zm6 0v18m6-18v18M3 9h18M3 15h18',chart:'M4 20h16M7 17V9m5 8V4m5 13v-5',file:'M5 3h10l4 4v14H5zm3 9h8m-8 4h8M15 3v5h4',check:'M5 3h14v18H5zm3 9 3 3 5-6',target:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18zm0 5a4 4 0 1 0 0 8 4 4 0 1 0 0-8z',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18zm0 4v5l4 2',image:'M3 4h18v16H3zm2 13 5-5 4 4 3-3 3 4M7 8h1',monitor:'M3 4h18v13H3zm9 13v4m-5 0h10',list:'M4 6h2m3 0h11M4 12h2m3 0h11M4 18h2m3 0h11',board:'M3 4h18v15H3zm5 17 4-2 4 2',shuffle:'M3 7h4l10 10h4m-4-4 4 4-4 4M3 17h4l10-10h4m-4-4 4 4-4 4',users:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-6 9v-3a6 6 0 0 1 12 0v3m2-16a4 4 0 0 1 0 8m1 2c3 1 3 3 3 6'};
function icon237(name){const n=document.createElementNS('http://www.w3.org/2000/svg','svg');n.setAttribute('viewBox','0 0 24 24');n.setAttribute('fill','none');n.setAttribute('stroke','currentColor');n.setAttribute('stroke-width','1.8');n.setAttribute('stroke-linecap','round');n.setAttribute('stroke-linejoin','round');n.setAttribute('aria-hidden','true');const p=document.createElementNS(n.namespaceURI,'path');p.setAttribute('d',paths237[name]||paths237.note);n.append(p);return n;}
const iconsAula239={
 prev:'<path d="m14 6-6 6 6 6"/>',next:'<path d="m10 6 6 6-6 6"/>',
 minus:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5M7 10h6"/>',plus:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5M7 10h6m-3-3v6"/>',
 width:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m7 9-3 3 3 3m10-6 3 3-3 3M4 12h16"/>',
 page:'<rect x="6" y="3" width="12" height="18" rx="1"/><path d="M9 7h6m-6 4h6m-6 4h6"/>',
 zoom:'<circle cx="9" cy="9" r="6"/><path d="m14 14 6 6M6 11l6-4"/><circle cx="6.5" cy="7" r=".8"/><circle cx="11.5" cy="11" r=".8"/>',
 hand:'<path d="M8 13V5a1.5 1.5 0 0 1 3 0v6-8a1.5 1.5 0 0 1 3 0v8-6a1.5 1.5 0 0 1 3 0v7-4a1.5 1.5 0 0 1 3 0v7a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-3l-3-5a1.5 1.5 0 0 1 2-2l2 1Z"/>',
 pen:'<path d="m4 20 2-6L17 3l4 4L10 18l-6 2Zm10-14 4 4"/>',
 highlight:'<path d="m4 17 5-5 4 4-5 5H4v-4Zm5-5 8-9 4 4-8 9M3 22h14"/>',
 erase:'<path d="m5 12 9-9a2 2 0 0 1 3 0l4 4a2 2 0 0 1 0 3L10 21H8l-3-3a4 4 0 0 1 0-6Zm6-6 8 8M10 21h11"/>',
 trash:'<path d="M3 6h18M9 6V3h6v3m4 0-1 15H6L5 6m5 4v7m4-7v7"/>',
 eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 check:'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
 keys:'<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="m8 11 2 2 4-4m-6 7h8"/>',
 question:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2.3c-1.5 1-2 1.5-2 3M12 17h.01"/>',
 nextQuestion:'<path d="M4 5h10v14H4zM7 9h4m-4 4h4m5-1h6m-3-3 3 3-3 3"/>',
 timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6m3 3 2-2"/>',
 board:'<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M12 17v4m-5 1 5-5 5 5M7 9h10m-10 4h7"/>',
 curtain:'<path d="M3 3h18M5 4v16l4-2 3 2 3-2 4 2V4M9 4v14m6-14v14"/>',
 material:'<path d="M5 3h10l4 4v14H5zM15 3v5h4M8 12h8m-8 4h8"/>',
 media:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 8 6 4-6 4z"/>',
 mediaWide:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="m10 8 6 4-6 4zM3 4l3 3m15 13-3-3"/>',
 docWide:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10m-10 4h10m-10 4h10"/>',
 split:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16m-6-10h3m6 0h3"/>',
 layout:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M11 10v10"/>',
 adjust:'<path d="M4 7h16M4 12h16M4 17h16"/><circle cx="9" cy="7" r="2" fill="white"/><circle cx="15" cy="12" r="2" fill="white"/><circle cx="8" cy="17" r="2" fill="white"/>',
 star:'<path d="m12 3 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>',
 monitor:'<rect x="2" y="4" width="18" height="13" rx="2"/><path d="M11 17v4m-5 0h10m6-11v10"/>',
 play:'<path d="m5 5 9 7-9 7zM17 6v12m4-12v12"/>',
 back10:'<path d="M5 8a8 8 0 1 1-1 7M5 3v5h5"/><path d="M9 11v5m4-5h3v5h-3z"/>',
 next10:'<path d="M19 8a8 8 0 1 0 1 7m-1-12v5h-5"/><path d="M8 11v5m4-5h3v5h-3z"/>',
 speed:'<path d="M3 18a9 9 0 1 1 18 0M12 15l5-7"/><circle cx="12" cy="15" r="1.5"/>',
 audio:'<path d="M3 7v10h4l5 4V3L7 7zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 steps:'<path d="M8 5h13M8 12h13M8 19h13M3 5h.01M3 12h.01M3 19h.01"/>',
 fullscreen:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',collapse:'<path d="m7 6 6 6-6 6m7-12 6 6-6 6"/>',expand:'<path d="m17 6-6 6 6 6M10 6l-6 6 6 6"/>'
};
const iconMap239={stepPrev:'prev',stepNext:'next',clear:'trash',reveal:'eye',answer:'check',timerStart:'timer',timerPause:'timer',timerAdd:'timer',timerOff:'timer',full:'fullscreen',fullToggle:'fullscreen',home:'board',touchMove:'hand',libraryRoot:'material',libraryQueue:'play',libraryStop:'close',libraryNext:'next',libraryPrev:'prev',libraryRepeat:'back10',libraryShuffle:'layout'};
const tone239={pen:'draw',highlight:'yellow',erase:'pink',clear:'red',answer:'green',keys:'green',reveal:'teal',curtain:'slate',timerStart:'orange',timerPause:'orange',timerAdd:'orange',timerOff:'orange',mediaWide:'teal',docWide:'teal',layout:'teal',split:'teal',play:'green',speed:'purple',board:'nav'};
function toolIcon239(name){if(name==='home'){const w=E('span',null,'remote-tool-icon239');w.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="m3 10 9-7 9 7v10H3zM9 20v-7h6v7"/></svg>';return w;}if(iconsAula239[name]){const wrap=E('span',null,'remote-tool-icon239');wrap.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+iconsAula239[name]+'</svg>';return wrap;}return icon237(name);}
let pad239,gesture239=null,delta239=[],flush239=0,headerFull239,headerHome239;
function queue239(cmd,x=0,y=0){if(live241()&&!delta239.length&&direct241(cmd,cmd==='zoom'?{value:x}:{x,y},true))return;const last=delta239.at(-1);if(last&&last.cmd===cmd&&cmd==='zoom'){last.x=x;}else if(last&&last.cmd===cmd&&['touchDrag','touchScroll','touchMove'].includes(cmd)){last.x+=x;last.y+=y;}else if(delta239.length<20)delta239.push({cmd,x,y});drain239();}
function drain239(){if(flush239)return;if(!dialog?.open||!session||!connected||!online){delta239=[];return;}if(busy||!delta239.length)return;flush239=setTimeout(()=>{flush239=0;if(busy||!delta239.length)return;const p=delta239[0];if(p.cmd==='zoom'){delta239.shift();void send('zoom',{value:p.x});return;}const x=Math.max(-1,Math.min(1,p.x)),y=Math.max(-1,Math.min(1,p.y));p.x-=x;p.y-=y;if(Math.abs(p.x)<.0001&&Math.abs(p.y)<.0001)delta239.shift();void send(p.cmd,p.cmd==='touchClick'?{}:{x,y});},45);}
function trackpad239(){
 const details=E('details',null,'remote-track239'),title=E('summary');
 title.append(toolIcon239('hand'),E('span','Touchpad do Chromebook'));details.append(title);
 const pad=pad239=E('div',null,'remote-pad239');pad.tabIndex=0;
 pad.setAttribute('aria-label','Touchpad virtual');
 const hint=E('strong','Deslize para mover · toque para clicar');
 pad.append(toolIcon239('hand'),hint,E('small','Dois dedos para rolar · mantenha pressionado para arrastar'));
 const bar=E('div',null,'mouse241'),speed=E('input'),label=E('label','Sensibilidade');
 speed.type='range';speed.min='.3';speed.max='2';speed.step='.1';speed.value='1';label.append(speed);
 let locked=false,held=false,longTimer,origin,mode='',moved=false,startDistance=0,startZoom=100,lastZoom=0,tapTime=0;
 const points=new Map(),center=()=>{const a=[...points.values()];return {x:a.reduce((v,p)=>v+p.x,0)/a.length,y:a.reduce((v,p)=>v+p.y,0)/a.length};};
 const distance=()=>{const [a,b]=points.values();return Math.hypot(a.x-b.x,a.y-b.y);};
 const hold=B('Segurar',()=>{locked=!locked;paintHold();});
 function paintHold(){hold.setAttribute('aria-pressed',String(locked));same241(hold,locked?'Soltar':'Segurar');same241(hint,held||locked?'Mão ativa · arraste a página':'Deslize para mover · toque para clicar');}
 bar.append(B('Esquerdo',()=>queue239('touchClick')),hold,B('Direito',()=>queue239('touchRight')));
 details.append(pad,bar,label);
 pad.oncontextmenu=e=>e.preventDefault();
 pad.onpointerdown=e=>{
  if(!connected||!online||points.size>=2)return;
  e.preventDefault();pad.setPointerCapture(e.pointerId);pad.classList.add('active');
  points.set(e.pointerId,{x:e.clientX,y:e.clientY});origin=center();clearTimeout(longTimer);
  if(points.size===1){
   moved=false;mode='move';held=false;
   longTimer=setTimeout(()=>{if(points.size===1&&!moved){held=true;paintHold();}},380);
  }else{mode='two';moved=true;held=false;paintHold();startDistance=distance();startZoom=snapshot?.zoom||100;lastZoom=startZoom;}
 };
 pad.onpointermove=e=>{
  if(!points.has(e.pointerId))return;
  e.preventDefault();points.set(e.pointerId,{x:e.clientX,y:e.clientY});if(mode==='finish')return;
  const now=center(),dx=now.x-origin.x,dy=now.y-origin.y;
  if(mode==='two'){
   if(snapshot?.active&&startDistance>20&&Math.abs(distance()-startDistance)>9)mode='pinch';
   else if(Math.hypot(dx,dy)>4)mode='scroll';else return;
  }
  if(mode==='pinch'){
   const value=Math.max(25,Math.min(350,Math.round(startZoom*distance()/startDistance)));
   if(Math.abs(value-lastZoom)>=2){lastZoom=value;queue239('zoom',value,0);}return;
  }
  if(!moved&&Math.hypot(dx,dy)<4)return;
  clearTimeout(longTimer);moved=true;origin=now;
  const scroll=mode==='scroll',drag=locked||held;
  const factor=Number(speed.value);
  queue239(scroll?'touchScroll':drag?'touchDrag':'touchMove',dx/Math.max(120,pad.clientWidth)*factor*(scroll?1:1.35),dy/Math.max(100,pad.clientHeight)*factor*.9);
 };
 const finish=e=>{
  if(!points.delete(e.pointerId))return;clearTimeout(longTimer);
  if(points.size){mode='finish';return;}
  pad.classList.remove('active');
  if(e.type==='pointerup'&&!moved&&!held&&!locked){
   const now=Date.now();if(now-tapTime<290){queue239('touchDouble');tapTime=0;}else{queue239('touchClick');tapTime=now;}
  }
  held=false;paintHold();
 };
 pad.onpointerup=finish;pad.onpointercancel=finish;pad.onlostpointercapture=finish;
 details.ontoggle=()=>{if(!details.open){locked=held=false;clearTimeout(longTimer);paintHold();}};
 return details;
}
function headerButton239(name,label,fn){const b=B('',fn,'remote-head239');b.title=label;b.setAttribute('aria-label',label);b.append(toolIcon239(name));return b;}
function renderMobile(){
 panelKey237='';home237=false;choiceStamp='';filterStamp237='';search237='';grade237='';subject237='';
 if(!session){if(headerFull239)headerFull239.disabled=true;if(headerHome239)headerHome239.disabled=true;summary.append(E('h3','Conectar ao Chromebook'),E('p','Ative Controle Remoto na Central e informe o código.'));const input=E('input');input.placeholder='XXXX-XXXX-XXXX';input.autocapitalize='characters';input.maxLength=18;input.setAttribute('aria-label','Código de pareamento');controls.append(input,B('Conectar',async()=>{if(busy)return;const code=input.value.toLowerCase().replace(/[^a-f0-9]/g,'');if(code.length!==12)throw Error('Digite os 12 caracteres do código.');busy=true;try{const j=await api({op:'pair',code});session={code};connected=j.approved;online=true;render();schedule(0);}finally{busy=false;}},'remote-primary236'));const connect=controls.lastElementChild;controls.prepend(B('📷 Ler QR Code',()=>scan242(input,connect)));return;}
 paintMobile();
}
const formatTime237=n=>Math.floor((n||0)/60)+':'+String(Math.floor((n||0)%60)).padStart(2,'0');
function commandGrid237(items){const grid=E('div',null,'remote-grid236');for(const [label,cmd,arg={},color='nav',icon,enabled=true] of items){const b=B('',()=>send(cmd,arg),'remote-tool236 '+(tone239[cmd]||color));b.append(toolIcon239(icon||iconMap239[cmd]||cmd),E('span',label));b.dataset.cmd=cmd;if(!enabled)b.dataset.unavailable='1';b.title=label;grid.append(b);}return grid;}
function menu237(s){const grid=E('div',null,'remote-menu237');for(const r of s?.menu||[]){const b=B('',()=>{home237=false;panelKey237='';return send('module',{module:r.id});},'remote-card237');b.dataset.cmd='module';b.dataset.tone=['audio','video','draw','bingo'].includes(r.id)?'purple':['agenda','plan','schedule','documents'].includes(r.id)?'amber':['classes','birthdays'].includes(r.id)?'rose':['keys','performance'].includes(r.id)?'green':'blue';b.append(icon237(moduleIcons237[r.id]),E('span',r.title));grid.append(b);}controls.append(grid);}
function aulaPanel237(s){const cat=[['Roteiros','route'],['Atividades','activities'],['Questões','questions'],['Gabaritos','keys'],['Áudios','audio'],['Vídeos','video'],['Favoritos','favorite'],['Recentes','recent'],['Atividades da semana','weekly']];const grid=E('div',null,'remote-menu237');
 for(const [l,k] of cat){const b=B('',()=>send('browse',{kind:k}),'remote-card237');b.dataset.cmd='browse';b.append(icon237(moduleIcons237[k]||'list'),E('span',l));grid.append(b);}
 controls.append(E('h3',s.active?'Trocar ou combinar material':'Escolher recurso do Modo Aula'),grid);
 if(!s.active){controls.append(commandGrid237([['Quadro branco','board']]));return;}
 const p=commandGrid237([['‹ Etapa','stepPrev'],['Etapa ›','stepNext'],['‹ Página','prev'],['Página ›','next'],['Próx. questão','nextQuestion'],['− Zoom','minus'],['+ Zoom','plus'],['Ajustar largura','width'],['Página inteira','page'],['← Mover','pan',{x:-1,y:0}],['Mover →','pan',{x:1,y:0}],['↑ Mover','pan',{x:0,y:-1}],['↓ Mover','pan',{x:0,y:1}],['Mão','hand'],['Caneta','pen',{},'draw'],['Marca-texto','highlight',{},'draw'],['Borracha','erase',{},'draw'],['Limpar marcas','clear',{},'draw'],['Revelar parte','reveal',{},'green'],['Resposta','answer',{},'green'],['Gabarito','keys',{},'green'],['Cortina','curtain',{},'draw'],['Quadro branco','board',{},'draw'],['Material maior','docWide'],['Mídia maior','mediaWide'],['Dividir tela','split'],['Disposição','layout'],['−10 s','back10',{},'green'],['▶ / II','play',{},'green'],['+10 s','next10',{},'green'],['Tela cheia','fullToggle']]);
 const timer=E('div',null,'remote-inline236'),mins=E('input');mins.type='number';mins.min='0';mins.max='720';mins.value='5';mins.setAttribute('aria-label','Minutos do cronômetro');timer.append(mins,B('Iniciar timer',()=>send('timerStart',{value:Number(mins.value)})),B('Pausar',()=>send('timerPause')),B('+1 min',()=>send('timerAdd')),B('Desativar',()=>send('timerOff')));
 // Projection tools live after material selection, not before it.
 choices.append(E('h3','Comandos da projeção'),p,E('h3','Cronômetro'),timer);
}
function libraryPanel237(s){controls.append(E('h3',s.libraryPath||'Pastas'),commandGrid237([['Todas as pastas','libraryRoot'],['Tocar lista','libraryQueue'],['Parar','libraryStop'],['Anterior','libraryPrev'],['▶ / II','play'],['Próxima','libraryNext'],['−10 s','back10'],['+10 s','next10'],...(s.module==='audio'?[['Repetir','libraryRepeat'],['Aleatório','libraryShuffle']]:[])]));
 const media=E('div',null,'remote-media237'),t=E('strong',s.title||'Selecione uma mídia');t.dataset.live='mediaTitle';const progress=E('input');progress.type='range';progress.min='0';progress.max='100';progress.value=s.duration?Math.round(s.position/s.duration*100):0;progress.setAttribute('aria-label','Posição da mídia');progress.dataset.live='position';progress.onchange=()=>send('librarySeek',{value:Number(progress.value)});const vol=E('input');vol.type='range';vol.min='0';vol.max='100';vol.value=s.volume;vol.setAttribute('aria-label','Volume');vol.onchange=()=>send('libraryVolume',{value:Number(vol.value)});const speed=E('select');for(const x of [.5,.75,1,1.25,1.5,2])speed.append(new Option(x+'×',x));speed.onchange=()=>send('speed',{value:Number(speed.value)});media.append(t,progress,E('label','Volume'),vol,E('label','Velocidade'),speed);controls.append(media);
}
function paintChoices237(s,host){
 const kind=s.choicesKind||'',rows=s.choices||[];if(!kind)return;
 const area=E('section',null,'remote-catalog237'),search=E('input');search.type='search';search.placeholder='Pesquisar material…';search.value=search237;area.append(search);
 const library=s.view==='library',aula=s.module==='aula',combine=E('input');combine.type='checkbox';combine.checked=mediaSelect237;combine.onchange=()=>mediaSelect237=combine.checked;
 const grade=E('select'),subject=E('select');grade.append(new Option('Todas as séries',''));subject.append(new Option('Todas as disciplinas',''));for(const v of [...new Set(rows.map(r=>r.grade).filter(Boolean))])grade.append(new Option(v,v));for(const v of [...new Set(rows.map(r=>r.component).filter(Boolean))])subject.append(new Option(v,v));grade.value=grade237;subject.value=subject237;
 if(!library){const filters=E('div',null,'remote-inline236');filters.append(grade,subject);area.append(filters);}
 if(aula&&s.active){const l=E('label','Combinar com o material/mídia em projeção');l.prepend(combine);area.append(l);}
 const list=E('div',null,'remote-list237');area.append(list);
 const paint=()=>{list.replaceChildren();const q=search.value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');for(const r of rows.filter(r=>(r.title+' '+r.folder+' '+r.grade+' '+r.component).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').includes(q)&&(!grade.value||r.grade===grade.value)&&(!subject.value||r.component===subject.value))){
 const card=E('article',null,'remote-material237'),info=E('div');info.append(E('strong',r.title));const meta=[r.grade,r.component,r.folder].filter(Boolean).join(' · ');if(meta)info.append(E('small',meta));card.append(info);
 if(library){const cmd=r.type==='folder'?'libraryFolder':r.type==='playlist'?'libraryPlaylist':'libraryItem';const b=B(r.type==='track'?'▶ Tocar':'Abrir ›',()=>send(cmd,{item:r.id}),'remote-primary236');b.dataset.cmd=cmd;card.append(b);}
 else{const bar=E('div',null,'remote-inline236');const version=E('select');for(const v of r.versions?.length?r.versions:[r.version||1])version.append(new Option('V'+v,v));version.value=String(r.version||1);if(version.options.length>1)bar.append(version);
 if(!aula||!['route','favorite','recent'].includes(kind)){const cmd=aula?'previewAula':'resourcePreview';const b=B('Visualizar',()=>send(cmd,{kind,item:r.id,version:Number(version.value),combine:combine.checked}));b.dataset.cmd=cmd;bar.append(b);}
 const b=B(aula?'Projetar / selecionar':'Projetar',()=>send(aula?'select':'resourceProject',{kind,item:r.id,version:Number(version.value),combine:combine.checked}),'remote-primary236');b.dataset.cmd=aula?'select':'resourceProject';bar.append(b);card.append(bar);}
 list.append(card);}
 if(!list.children.length)list.append(E('p','Nenhum material nesta lista.'));updateDisabled237();};
 search.oninput=()=>{search237=search.value;paint();};grade.onchange=()=>{grade237=grade.value;paint();};subject.onchange=()=>{subject237=subject.value;paint();};host.append(area);paint();
}
function boardPanel239(s){controls.append(E('h3','Quadro branco · '+s.page+'/'+s.pages),commandGrid237([['Página anterior','boardAction',{item:'prev'},'nav','prev',s.page>1],['Página seguinte','boardAction',{item:'next'},'nav','next',s.page<s.pages],['Adicionar página','boardAction',{item:'add'},'green','plus'],['Ferramentas','boardAction',{item:'tools'},'purple','adjust'],['Desfazer','boardAction',{item:'undo'},'nav','back10'],['Refazer','boardAction',{item:'redo'},'nav','next10'],['Salvar em Documentos','boardAction',{item:'save'},'green','material'],['Gerar PDF','boardAction',{item:'pdf'},'orange','page'],['Compartilhar PDF','boardAction',{item:'share'},'teal','media'],['Voltar do quadro','boardAction',{item:'exit'},'slate','close']]));const box=E('textarea');box.placeholder='Escreva no quadro branco…';box.rows=3;box.maxLength=2000;const write=B('Inserir texto no quadro',()=>{if(box.value.trim()){const value=box.value;return send('boardText',{text:value});}},'remote-primary236');controls.append(box,write);}
function gamePanel239(s){const game=s.game;controls.append(E('h3',game==='bingo'?'Controles do bingo':'Controles da roleta'));const live=E('p',s.gameStatus);live.dataset.live='gameStatus';controls.append(live);for(const f of s.gameFields||[]){const select=E('select');for(const o of f.options)select.append(new Option(o.title,o.id));select.value=f.value;select.onchange=()=>send('gameField',{item:f.id,option:select.value});const l=E('label',f.title);l.append(select);controls.append(l);}if(s.gameNumber>0){const num=E('input');num.type='number';num.min=1;num.max=game==='bingo'?3600:500;num.value=s.gameNumber;const b=B('Aplicar',()=>send('gameNumber',{value:Number(num.value)}));const row=E('div',null,'remote-inline236');row.append(E('label',game==='bingo'?'Intervalo (segundos)':'Quantidade'),num,b);controls.append(row);}if(game==='bingo'){const timer=E('p',s.gameTimer);timer.dataset.live='gameTimer';controls.append(timer);}const map={next:'next',spin:'shuffle',repeat:'audio',reveal:'eye',timer:'timer',full:'fullscreen',exit:'close',project:'monitor',audio:'audio',history:'back10',participants:'users',settings:'adjust'};controls.append(commandGrid237((s.gameActions||[]).map(a=>[a.title,'gameAction',{item:a.id},a.id==='next'||a.id==='spin'?'green':a.id==='timer'?'orange':'purple',map[a.id],a.enabled])));if(s.actions?.length)nativePanel237(s);}
function nativePanel237(s){if(s.searchable){const input=E('input');input.type='search';input.placeholder='Pesquisar na janela da Central';const b=B('Pesquisar',()=>send('nativeSearch',{query:input.value}));controls.append(input,b);}const wrap=E('div',null,'remote-native237');for(const a of s.actions||[]){const b=B(a.detail?a.detail+' — '+a.title:a.title,()=>send('native',{item:a.id}));b.dataset.cmd='native';wrap.append(b);}if(!wrap.children.length)wrap.append(E('p','Esta janela ainda não possui comandos específicos. Utilize Voltar para escolher outro recurso.'));controls.append(wrap);}
function updateDisabled237(){if(!controls||!choices)return;for(const b of [...controls.querySelectorAll('button'),...choices.querySelectorAll('button')])if(!b.dataset.local&&!b.classList.contains('remote-danger236'))b.disabled=!connected||!online||(busy&&!live241()&&!gesture239)||b.dataset.unavailable==='1';}
function paintMobile(){if(!dialog?.open||!summary||!session)return;const s=snapshot;summary241(!connected?'Aguardando autorização':online?'Central conectada':'Central sem resposta',!connected?'Confirme a solicitação no Chromebook.':s?.screen||'General Menu',s?.active?'Etapa '+s.step+'/'+s.steps+' · Página '+s.page+'/'+s.pages+' · Zoom '+s.zoom+'%'+(s.curtain?' · Cortina fechada':'')+' · Tempo '+formatTime237(s.timer):s?.media?(s.playing?'▶ Reproduzindo':'Ⅱ Pausado')+' · '+formatTime237(s.position)+' / '+formatTime237(s.duration):'');
 if(headerFull239){headerFull239.disabled=!connected||!online;headerFull239.classList.toggle('is-full239',!!s?.full);headerFull239.title=s?.full?'Sair da tela cheia':s?.fullPending?'Cancelar solicitação de tela cheia':'Tela cheia da Central';headerFull239.setAttribute('aria-label',headerFull239.title);}if(headerHome239)headerHome239.disabled=!connected||!online;const k=JSON.stringify([connected,s?.module,s?.view,s?.choicesKind,home237,['native','game'].includes(s?.view)||s?.module==='keys'?s?.actions?.map(a=>[a.id,a.title,a.detail]):null,s?.libraryPath,s?.active,s?.game,s?.gameActions,s?.gameFields,s?.gameNumber,s?.board?s?.page:0,s?.board?s?.pages:0]);const stamp=JSON.stringify(s?.choices||[]);
 if(k!==panelKey237||stamp!==choiceStamp){const prev=panelKey237;panelKey237=k;choiceStamp=stamp;controls.replaceChildren();choices.replaceChildren();
 const nav=E('div',null,'remote-nav237');const home=B('⌂ Menu',()=>{home237=true;panelKey237='';paintMobile();});home.dataset.local='1';const back=B('‹ Voltar',()=>{if(home237){home237=false;panelKey237='';paintMobile();}else if(s?.module)return send('back');});back.dataset.local='1';const resume=B('Recurso atual',()=>{home237=false;panelKey237='';paintMobile();});resume.dataset.local='1';nav.append(home,back,resume,B('Desconectar',end,'remote-danger236'));controls.append(nav);
 if(connected&&s){if(home237||!s.module)menu237(s);else if(s.module==='aula'&&s.view!=='native'){aulaPanel237(s);if(s.choicesKind){const catalogHost=E('div');paintChoices237(s,catalogHost);choices.prepend(catalogHost);}}else if(s.view==='board'){boardPanel239(s);}else if(s.view==='game'){gamePanel239(s);}else if(s.view==='library'){libraryPanel237(s);paintChoices237(s,choices);}else if(s.view==='catalog'){paintChoices237(s,choices);if(s.actions?.length&&s.module==='keys')nativePanel237(s);}else nativePanel237(s);}
 }
 const t=controls.querySelector('[data-live=mediaTitle]');same241(t,s?.title||'Selecione uma mídia');const pos=controls.querySelector('[data-live=position]');if(pos&&document.activeElement!==pos)pos.value=s?.duration?Math.round(s.position/s.duration*100):0;
 const gameStatus=controls.querySelector('[data-live=gameStatus]');same241(gameStatus,s?.gameStatus||'');const gameTimer=controls.querySelector('[data-live=gameTimer]');same241(gameTimer,s?.gameTimer||'');updateDisabled237();drain239();
}
async function send(command,args={}){
 if(!session||!connected||!online||busy)return;
 if(live241()){waitId=crypto.randomUUID();waitUntil=Date.now()+12000;busy=true;if(direct241(command,args))return;busy=false;waitId='';}
 gesture239=command.startsWith('touch')||command==='zoom';busy=true;waitId=crypto.randomUUID();waitUntil=Date.now()+16000;if(!gesture239){paintMobile();message('Enviando comando…');}const id=waitId;
 try{await api({...session,op:'send',id,command,...args});if(!gesture239)message('Aguardando confirmação da Central…');}
 catch(e){receipt244(false);delta239=[];waitId='';busy=false;message('Comando não confirmado: '+e.message+' Confira a tela antes de repetir.');paintMobile();}
 schedule(250);
}
function mount(){if(new URLSearchParams(location.search).has('quadroAula'))return true;const nav=document.querySelector(isMobile()?'#home126 .home-grid126':'#v45Nav');if(!nav)return false;const mobile=isMobile(),existing=document.getElementById('remote236Menu');if(!mobile&&document.getElementById('connect244Menu')){existing?.remove();return true;}if(mobile&&existing&&document.getElementById('connect244Menu'))return true;const b=B('',open,mobile?'sc137-home-tile':'');b.id='remote236Menu';const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');icon.setAttribute('stroke-width','1.65');icon.setAttribute('stroke-linecap','round');icon.setAttribute('stroke-linejoin','round');icon.setAttribute('aria-hidden','true');const path=document.createElementNS(icon.namespaceURI,'path');path.setAttribute('d','M4 3h9a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm4.5 4v6m-3-3h6M7 17h3m8-11a6 6 0 0 1 4 6m-4-3a3 3 0 0 1 1.5 3');icon.append(path);if(isMobile()){const holder=E('span',null,'sc137-icon remote-menu-icon238');holder.append(icon);b.append(holder);}else{icon.setAttribute('class','ui-icon v471-nav-icon remote-menu-icon238');b.append(icon);}b.append(E('span','Controle Remoto'));const before=[...nav.children].find(x=>x.tagName==='BUTTON'&&x.textContent.trim().localeCompare('Controle Remoto','pt-BR')>0);if(!existing&&(mobile||!window.connect244))nav.insertBefore(b,before||null);
 if(window.connect244&&!document.getElementById('connect244Menu')){
 const tile=b.cloneNode(true);tile.id='connect244Menu';tile.lastElementChild.textContent='Marks Connect';tile.querySelector('path').setAttribute('d','M3 5h12v14H3z M15 10l6-4v12l-6-4z');tile.onclick=()=>window.connect244.open()
 nav.insertBefore(tile,[...nav.children].find(x=>x.tagName==='BUTTON'&&x.textContent.trim().localeCompare('Marks Connect','pt-BR')>0)||null)}
 if(!mobile&&document.getElementById('connect244Menu'))document.getElementById('remote236Menu')?.remove();
 return !!document.getElementById('connect244Menu')||mobile;}
window.mksRemote236={open,mount,end246:end,direct244:live241,signal244:data=>{if(live241())wire241.send(JSON.stringify({...data,type:'connect244'}))}};
if(!mount()){const ob=new MutationObserver(()=>{if(mount())ob.disconnect();});ob.observe(document.body,{childList:true,subtree:true});}
window.addEventListener('online',()=>{if(session&&(!isMobile()||dialog?.open))schedule(0);});
window.addEventListener('pagehide',()=>{stopLoop();reset241();});window.addEventListener('pageshow',()=>{if(session)schedule(0);});
})();
