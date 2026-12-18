(()=>{
'use strict'
const el=(tag,text)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;return e}
const mobile=()=>!!document.querySelector('#home126'),remote=()=>window.mksRemote236
let panel,status,screen,library,pc,channel,sender,camera,recorder,view,watch,transfer,waiting,sending=false,light,previewURL
let noticeTimer
const note=t=>{if(status){status.textContent=t;if(mobile()){clearTimeout(noticeTimer);status.hidden=false;noticeTimer=setTimeout(()=>{if(status)status.hidden=true},4000)}}}
function button(t,fn){const b=el('button',t);b.type='button';b.onclick=async()=>{try{await fn(b)}catch(e){note(explain(e))}};return b}
const scope=()=>window.mksScope206?.()
async function storage(mode,fn){
 const user=scope()
 if(!user||mobile())throw Error('Entre na Central para acessar os arquivos.')
 const db=await new Promise((ok,no)=>{const q=indexedDB.open('marks-connect-244',2);q.onupgradeneeded=()=>{const files=q.result.objectStoreNames.contains('files')?q.transaction.objectStore('files'):q.result.createObjectStore('files',{keyPath:'id'});if(!files.indexNames.contains('owner'))files.createIndex('owner','owner')};q.onerror=()=>no(q.error);q.onsuccess=()=>ok(q.result)})
 try{return await new Promise((ok,no)=>{const tx=db.transaction('files',mode),q=fn(tx.objectStore('files'),user);tx.oncomplete=()=>ok(q.result);tx.onabort=()=>no(tx.error||Error('Espaço insuficiente.'))})}finally{db.close()}
}
const urls246=new Set()
function freeUrls(){for(const url of urls246)URL.revokeObjectURL(url);urls246.clear()}
function previewFile(f){
 if(!mobile()&&window.express242&&/\.(pdf|docx|pptx|txt)$/i.test(f.name))return window.express242(f)
 const kind=f.type.split('/')[0]
 if(!['audio','image','video'].includes(kind))return download(f)
 const d=el('dialog'),v=el(kind==='image'?'img':kind),url=URL.createObjectURL(f)
 d.className='connect244 preview255';v.src=url;v.controls=true;v.playsInline=true;v.style.cssText='width:100%;max-height:70dvh;object-fit:contain';if(kind==='image')d.classList.add('photo255')
 v.onerror=()=>note('Formato não reproduzido. Use Baixar.')
 const controls=el('div');controls.className='preview255-actions'
 if(kind==='image'){
 const full=button('Tela cheia',()=>{const on=d.classList.toggle('preview255-full');full.textContent=on?'Sair da tela cheia':'Tela cheia'})
 controls.append(full);v.ondblclick=()=>full.click()
 d.oncancel=e=>{if(d.classList.contains('preview255-full')){e.preventDefault();full.click()}}
 }
 controls.append(button('Baixar',()=>download(f)),button('Fechar',()=>d.close()))
 d.append(el('strong',f.name),v,controls)
 d.onclose=()=>{v.pause?.();URL.revokeObjectURL(url);d.remove()};document.body.append(d);d.showModal()
}
const glyph249={"x": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-x\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M18 6 6 18\" />  <path d=\"m6 6 12 12\" /></svg>", "scan-line": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-scan-line\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M3 7V5a2 2 0 0 1 2-2h2\" />  <path d=\"M17 3h2a2 2 0 0 1 2 2v2\" />  <path d=\"M21 17v2a2 2 0 0 1-2 2h-2\" />  <path d=\"M7 21H5a2 2 0 0 1-2-2v-2\" />  <path d=\"M7 12h10\" /></svg>", "scan-qr-code": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-scan-qr-code\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M17 12v4a1 1 0 0 1-1 1h-4\" />  <path d=\"M17 3h2a2 2 0 0 1 2 2v2\" />  <path d=\"M17 8V7\" />  <path d=\"M21 17v2a2 2 0 0 1-2 2h-2\" />  <path d=\"M3 7V5a2 2 0 0 1 2-2h2\" />  <path d=\"M7 17h.01\" />  <path d=\"M7 21H5a2 2 0 0 1-2-2v-2\" />  <rect x=\"7\" y=\"7\" width=\"5\" height=\"5\" rx=\"1\" /></svg>", "activity": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-activity\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2\" /></svg>", "maximize": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-maximize\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M8 3H5a2 2 0 0 0-2 2v3\" />  <path d=\"M21 8V5a2 2 0 0 0-2-2h-3\" />  <path d=\"M3 16v3a2 2 0 0 0 2 2h3\" />  <path d=\"M16 21h3a2 2 0 0 0 2-2v-3\" /></svg>", "pause": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-pause\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <rect x=\"14\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\" />  <rect x=\"5\" y=\"3\" width=\"5\" height=\"18\" rx=\"1\" /></svg>", "play": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-play\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\" /></svg>", "camera": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-camera\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\" />  <circle cx=\"12\" cy=\"13\" r=\"3\" /></svg>", "volume-x": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-volume-x\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298z\" />  <path d=\"m16.5 14.5 5-5\" />  <path d=\"m16.5 9.5 5 5\" /></svg>", "volume-2": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-volume-2\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z\" />  <path d=\"M16 9a5 5 0 0 1 0 6\" />  <path d=\"M19.364 18.364a9 9 0 0 0 0-12.728\" /></svg>", "refresh-cw": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-refresh-cw\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8\" />  <path d=\"M21 3v5h-5\" />  <path d=\"M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16\" />  <path d=\"M8 16H3v5\" /></svg>", "rotate-cw": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-rotate-cw\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8\" />  <path d=\"M21 3v5h-5\" /></svg>", "ellipsis": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-ellipsis\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <circle cx=\"12\" cy=\"12\" r=\"1\" />  <circle cx=\"19\" cy=\"12\" r=\"1\" />  <circle cx=\"5\" cy=\"12\" r=\"1\" /></svg>", "file-text": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-file-text\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z\" />  <path d=\"M14 2v5a1 1 0 0 0 1 1h5\" />  <path d=\"M10 9H8\" />  <path d=\"M16 13H8\" />  <path d=\"M16 17H8\" /></svg>", "audio-lines": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-audio-lines\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M2 10v3\" />  <path d=\"M6 6v11\" />  <path d=\"M10 3v18\" />  <path d=\"M14 8v7\" />  <path d=\"M18 5v13\" />  <path d=\"M22 10v3\" /></svg>", "list": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-list\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M3 5h.01\" />  <path d=\"M3 12h.01\" />  <path d=\"M3 19h.01\" />  <path d=\"M8 5h13\" />  <path d=\"M8 12h13\" />  <path d=\"M8 19h13\" /></svg>", "layout-grid": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-layout-grid\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\" />  <rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\" />  <rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\" />  <rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\" /></svg>", "archive": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-archive\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <rect width=\"20\" height=\"5\" x=\"2\" y=\"3\" rx=\"1\" />  <path d=\"M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8\" />  <path d=\"M10 12h4\" /></svg>", "folder-input": "<!-- @license lucide-static v1.94.0 - ISC --><svg  class=\"lucide lucide-folder-input\"  xmlns=\"http://www.w3.org/2000/svg\"  width=\"24\"  height=\"24\"  viewBox=\"0 0 24 24\"  fill=\"none\"  stroke=\"currentColor\"  stroke-width=\"2\"  stroke-linecap=\"round\"  stroke-linejoin=\"round\">  <path d=\"M2 13h8\" />  <path d=\"M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1\" />  <path d=\"m7 16 3-3-3-3\" /></svg>"}
let latest249='',list249=false,revision249=0,health249=null,newFrame249=0,recovered249=false
function button249(icon,label,fn,compact=false){
 const b=button('',fn);b.innerHTML=glyph249[icon];b.title=label;b.setAttribute('aria-label',label)
 if(!compact)b.append(el('span',label))
 return b
}
let refit252=null,pose252=null,lastTime255=-1,recovery255=0,rebind255=false,poseKey256='',lastVideoFrame256=0,blackSince256=0,blackRecovery256=false
function angle255(w,h,pose,turn=0){
 let correction=0
 if(w&&h&&pose&&w!==h&&(w<h)!==pose.portrait){
 const reverse=[270,-90,180,-180].includes(pose.angle)
 correction=(reverse!==!!pose.front)?270:90
 }
 return ((turn+correction)%360+360)%360
}
function frameSize255(w,h,bw,bh,a,fill=false){
 const side=a%180!==0
 const scale=(fill?Math.max:Math.min)(bw/(side?h:w),bh/(side?w:h))
 return {width:w*scale,height:h*scale}
}
function drawPhoto255(c,source,a){
 const w=source.videoWidth,h=source.videoHeight,side=a%180!==0
 c.width=side?h:w;c.height=side?w:h
 const ctx=c.getContext('2d')
 ctx.translate(c.width/2,c.height/2);ctx.rotate(a*Math.PI/180);ctx.drawImage(source,-w/2,-h/2,w,h)
}
function phonePose252(){
 const angle=Number((nativeCameraPose254()?window.orientation:window.screen.orientation?.angle)??window.screen.orientation?.angle??window.orientation??0)
 return {portrait:matchMedia('(orientation: portrait)').matches,angle,front,frameW:screen?.videoWidth||0,frameH:screen?.videoHeight||0}
}
function front249(d,header,tools){
 pose252=null
 async function full252(){
 if(document.fullscreenElement){await document.exitFullscreen();return}
 else if(!d.classList.contains('wide252')){
 try{await box.requestFullscreen();fit249();return}catch{}
 }
 d.classList.toggle('wide252');fit249()
 }

 d.classList.add('desk249')
 const close=header.lastElementChild;close.innerHTML=glyph249.x;close.title='Fechar';close.setAttribute('aria-label','Fechar')
 const pair=tools.firstElementChild;pair.innerHTML=glyph249['scan-qr-code'];pair.title='Parear controle';pair.setAttribute('aria-label',pair.title)
 const title=header.querySelector('strong:not(.feed246)'),badge=header.querySelector('.feed246')
 title.insertAdjacentHTML('afterbegin',glyph249['scan-line'])
 header.replaceChildren(title,badge,pair,button249('activity','Diagnóstico',diagnose,true),button249('maximize','Tela cheia',full252,true),close)
 const still=button249('pause','Congelar',()=>{paused=!paused;if(paused)screen.pause();else playRemote();liveState()})
 still.className='freeze249'
 listen247=button249('volume-x','Ouvir',listenNow247)
 const tray=el('div');tray.className='tray249'
 tools.className='actions249'
 tools.append(still,button249('camera','Foto',photo),listen247,button249('refresh-cw','Atualizar',async()=>{if(screenVideo&&ready()){signal({recover249:true,restart256:true});playRemote()}await refresh()}),tray)
 volume247=range247('Volume da transmissão',35,100,setVolume247)
 volume247.insertAdjacentHTML('afterbegin',glyph249['volume-2'])
 const box=el('div');box.className='box249';const canvas256=el('canvas');canvas256.className='frame256';canvas256.hidden=true;let fill256=true;const source256=screen
 const lamp=el('small');lamp.className='air249';lamp.hidden=true
 const layout=button249('rotate-cw','Girar visualização',()=>{
 const a=(Number(screen.dataset.turn||0)+90)%360;screen.dataset.turn=String(a);fit249()
 },true)
 const exit=button249('maximize','Sair da tela cheia',full252,true)
 exit.className='exit252'
 const expand=button249('maximize','Ampliar vídeo',full252,true);expand.className='expand252'
 const fill=button('Imagem inteira',()=>{fill256=!fill256;fill.textContent=fill256?'Imagem inteira':'Preencher';fill.title=fill256?'Restaurar imagem inteira, sem cortes':'Preencher a tela mantendo proporções (pode cortar as bordas)';fit249()});fill.className='fill256';fill.title='Restaurar imagem inteira, sem cortes'
 box.append(screen,canvas256,lamp,layout,fill,expand,exit)
 box.ondblclick=e=>{if(e.target===screen||e.target===canvas256)void full252()}
 const cancel=e=>{if(d.classList.contains('wide252')){e.preventDefault();d.classList.remove('wide252');fit249()}}
 d.addEventListener('cancel',cancel)

 const under=el('div'),net=el('small');under.className='under249';net.className='net249';under.append(net,volume247)
 d.append(header,tools,box,under,status,library)
 function fit249(){
 if(!d.open||!screen)return
 const w=screen.videoWidth,h=screen.videoHeight
 const a=angle255(w,h,pose252,Number(screen.dataset.turn||0)),side=a%180!==0
 d.classList.toggle('portrait252',!!(w&&h&&screen.srcObject&&(side?w>h:w<h)))
 box.style.setProperty('--ratio252',w&&h?String(side?h/w:w/h):'1.77778')
 screen.dataset.displayAngle255=String(a)
 screen.style.setProperty('transform','translate(-50%,-50%) rotate('+a+'deg)','important')
 const bw=box.clientWidth,bh=box.clientHeight
 const fit=w&&h&&bw&&bh?frameSize255(w,h,bw,bh,a,fill256):null
 screen.style.setProperty('width',fit?fit.width+'px':'100%','important')
 screen.style.setProperty('height',fit?fit.height+'px':'100%','important')
 const cw=side?h:w,ch=side?w:h
 if(cw&&ch&&bw&&bh){
 const cf=frameSize255(cw,ch,bw,bh,0,fill256)
 canvas256.style.width=cf.width+'px';canvas256.style.height=cf.height+'px'
 }
 if(!screenVideo||!d.classList.contains('portrait252'))canvas256.hidden=true
 }
 // Portrait uses a decoded-frame canvas, avoiding rotated-video compositor failures.
 // Keep the original video attached for audio, metadata, recording and full-resolution photos.
 const context256=canvas256.getContext('2d')
 const sample256=el('canvas');sample256.width=8;sample256.height=8
 const sampleCtx256=sample256.getContext('2d',{willReadFrequently:true})
 let frameHandle256=0,frameMode256=false,frameTick256=0,lastSample256=0,fallbackTime256=-1
 function renderFrame256(now){
 if(!d.open||screen!==source256)return
 if(screenVideo&&!paused&&source256.readyState>=2&&source256.videoWidth&&source256.videoHeight){
 const w=source256.videoWidth,h=source256.videoHeight,a=angle255(w,h,pose252,Number(source256.dataset.turn||0)),side=a%180!==0
 lastVideoFrame256=Date.now()
 if(d.classList.contains('portrait252')&&context256){
 try{
 const cw=side?h:w,ch=side?w:h
 if(canvas256.width!==cw||canvas256.height!==ch){canvas256.width=cw;canvas256.height=ch;fit249()}
 context256.setTransform(1,0,0,1,0,0);context256.clearRect(0,0,cw,ch);context256.translate(cw/2,ch/2);context256.rotate(a*Math.PI/180);context256.drawImage(source256,-w/2,-h/2,w,h);canvas256.hidden=false
 }catch{canvas256.hidden=true}
 if(sampleCtx256&&now-lastSample256>750){
 lastSample256=now
 try{sampleCtx256.drawImage(source256,0,0,8,8);const data=sampleCtx256.getImageData(0,0,8,8).data
 const black=data.every((v,i)=>i%4===3||v<=3)
 if(black){if(!blackSince256)blackSince256=Date.now();if(!blackRecovery256&&ready()&&Date.now()-blackSince256>3000){blackRecovery256=true;signal({recover249:true,restart256:true});note('Imagem vertical sem sinal visual. Recuperando a câmera…')}}
 else{blackSince256=0;blackRecovery256=false}
 }catch{}
 }
 }else canvas256.hidden=true
 }else if(!screenVideo)canvas256.hidden=true
 }
 function step256(now){
 if(!d.open||screen!==source256)return
 if(source256.requestVideoFrameCallback){renderFrame256(now);frameMode256=true;frameHandle256=source256.requestVideoFrameCallback(step256)}
 else{if(now-frameTick256>=50&&source256.currentTime!==fallbackTime256){frameTick256=now;fallbackTime256=source256.currentTime;renderFrame256(now)}frameHandle256=requestAnimationFrame(step256)}
 }
 d.addEventListener('close',()=>{if(frameMode256)source256.cancelVideoFrameCallback?.(frameHandle256);else cancelAnimationFrame(frameHandle256)},{once:true})
 // The callback starts after showModal; a closed dialog must not kill it before opening.
 requestAnimationFrame(()=>{if(d.open&&source256===screen){if(source256.requestVideoFrameCallback){frameMode256=true;frameHandle256=source256.requestVideoFrameCallback(step256)}else frameHandle256=requestAnimationFrame(step256)}})
 refit252=fit249
 const resize255=()=>{fit249();requestAnimationFrame(fit249)}
 document.addEventListener('fullscreenchange',resize255)
 const ro=new ResizeObserver(fit249);ro.observe(box)
 d.addEventListener('close',()=>{ro.disconnect();document.removeEventListener('fullscreenchange',resize255);if(refit252===fit249)refit252=null;revision249++},{once:true})
 screen.onresize=resize255;screen.onloadedmetadata=()=>{fit249();if(!paused&&screenVideo)screen.play().catch(()=>{})}
 screen.onplaying=()=>{liveState();fit249()}
}
function card249(r,grid,update){
 const card=el('article'),kind=compatible(r),thumb=button('',()=>previewFile(fileOf(r))),box=el('input'),top=el('div'),name=el('strong',r.name),meta=el('small'),ops=el('div')
 card.className='file249';thumb.className='thumb249';thumb.title='Visualizar '+r.name;thumb.setAttribute('aria-label','Visualizar')
 const video=kind==='video',audio=kind==='audio'
 if(video||audio||kind==='image'){
 const v=el(video?'video':audio?'audio':'img'),url=URL.createObjectURL(r.blob);urls246.add(url)
 if(audio){thumb.insertAdjacentHTML('beforeend',glyph249['audio-lines']);v.hidden=true}
 if(video||audio){
 v.preload='metadata';v.muted=true;v.playsInline=true;v.onloadedmetadata=()=>{if(Number.isFinite(v.duration)){const time=el('small',Math.floor(v.duration/60)+':'+String(Math.floor(v.duration%60)).padStart(2,'0'));time.className='dur249';thumb.append(time);if(video&&v.duration>.1)try{v.currentTime=.1}catch{}}}
 if(video)thumb.insertAdjacentHTML('beforeend',glyph249.play)
 }
 v.src=url;thumb.append(v)
 }else thumb.innerHTML=glyph249['file-text']
 if(r.id===latest249){card.classList.add('new249');thumb.append(el('b','NOVO'))}
 box.type='checkbox';box.checked=picked.has(r.id);box.setAttribute('aria-label','Selecionar '+r.name)
 box.onchange=()=>{box.checked?picked.add(r.id):picked.delete(r.id);update()}
 name.title=r.name;ops.className='ops249';ops.hidden=true
 top.append(name,button249('ellipsis','Ações do arquivo',()=>{ops.hidden=!ops.hidden},true))
 meta.textContent=(r.blob.size/1048576).toFixed(2)+' MB · '+(r.status||'Local');meta.title=meta.textContent
 if(r.confirmed)meta.style.color='#087969'
 ops.append(button('Visualizar',()=>previewFile(fileOf(r))),button('Renomear',async()=>{
 const ext=r.name.match(/\.[^.]+$/)?.[0]||'',n=prompt('Nome sem extensão',r.name.slice(0,r.name.length-ext.length))?.trim()
 if(!n)return;if(n.length>180||/[\\/]/.test(n))throw Error('Escolha outro nome.')
 await patchRecord(r,{name:n+ext});await refresh()
 }),button249('folder-input','Copiar para biblioteca',()=>chooseLibrary([r])),button('Baixar',()=>download(fileOf(r))),button('Excluir',async()=>{
 if(scope()===r.owner&&confirm('Excluir a cópia local de '+r.name+'?')){await storage('readwrite',s=>s.delete(r.id));picked.delete(r.id);await refresh()}
 }))
 card.append(thumb,box,top,meta,ops);grid.append(card)
}

async function patchRecord(r,patch){
 if(r.owner!==scope())throw Error('A conta mudou.')
 await storage('readwrite',s=>{const get=s.get(r.id);get.onsuccess=()=>{if(get.result?.owner===r.owner)s.put({...get.result,...patch})};return get})
 Object.assign(r,patch)
}
const compatible=r=>/\.(pdf|docx|mcs)$/i.test(r.name)?'doc':r.blob.type.split('/')[0]
function bridge(kind){return ({audio:window.mksAudio182,video:window.mksVideo206,image:window.images244,doc:window.documents246})[kind]}
let copying=false
async function chooseLibrary(rows){
 if(copying)throw Error('Aguarde a cópia atual.')
 if(!rows.length)throw Error('Marque os arquivos que deseja copiar.')
 const d=el('dialog'),box=el('section'),message=el('p'),cancel=button('Cancelar',()=>d.close()),menu=el('div')
 d.className='connect244';d.style.width='min(510px,95vw)'
 d.append(el('h2','Copiar para biblioteca'),el('p',rows.length+' selecionado(s) · Os originais permanecem nos recebidos.'),menu,box,message,cancel)
 d.onclose=()=>d.remove();d.oncancel=e=>{if(copying)e.preventDefault()}
 const names={image:'Biblioteca de Imagens',video:'Biblioteca de Vídeos',audio:'Biblioteca de Áudios',doc:'Documentos'}
 let stamp=0
 for(const [kind,title] of Object.entries(names)){
 const group=rows.filter(r=>compatible(r)===kind),target=bridge(kind)
 const b=button(title+' ('+group.length+')',async()=>{
 const current=++stamp;message.textContent='Carregando pastas…';box.replaceChildren()
 try{
 const dirs=await target.paths246()
 if(current!==stamp||!d.open)return
 const list=el('select');list.style.cssText='width:100%;padding:12px;border:1px solid #b4c8db;border-radius:8px';list.setAttribute('aria-label','Destino')
 const add=p=>list.add(new Option(p.join(' › ')||'Raiz',JSON.stringify(p)))
 for(const p of dirs)add(p)
 if(kind!=='doc'&&kind!=='image')list.add(new Option('Escolha a pasta','',true,true),0)
 const create=button('Criar pasta ou subpasta',()=>{
 const name=prompt('Nome da nova pasta no destino selecionado')?.trim()
 if(!name)return
 const path=JSON.parse(list.value||'[]').concat(name)
 if(name.includes('/')||name.length>80||kind!=='image'&&path.length>8){message.textContent='Nome ou profundidade inválida.';return}
 if(!Array.from(list.options).some(o=>o.value===JSON.stringify(path)))add(path)
 list.value=JSON.stringify(path)
 })
 const go=button('Confirmar cópia',async()=>{
 if(!list.value){message.textContent='Selecione ou crie uma pasta.';return}
 if(copying)return
 copying=true;for(const x of d.querySelectorAll('button,select'))x.disabled=true
 const dest=JSON.parse(list.value),choose=window.batch242()
 let done=0
 try{for(const r of group){
 const label=title+' / '+(dest.join(' / ')||'Raiz')
 try{
 if(r.owner!==scope())throw Error('A conta mudou.')
 message.textContent='Sincronizando · '+r.name
 await patchRecord(r,{status:'Sincronizando · '+label});await refresh()
 const response=await target.copy246(fileOf(r),dest,choose)
 if(!response){await patchRecord(r,{status:'Cópia cancelada'});continue}
 const state=response.ok?'Sincronizado':response.failed?'Falha na sincronização':'Aguardando sincronização'
 await patchRecord(r,{status:state+' · '+label,copyId:response.id,copyKind:kind,confirmed:response.ok})
 if(response.ok)done++
 }catch(e){await patchRecord(r,{status:'Falha · '+explain(e)}).catch(()=>{})}
 }
 }finally{copying=false;await refresh();d.close();note(done+' de '+group.length+' cópia(s) confirmadas na nuvem. Confira os indicadores.')}
 })
 box.append(el('strong',title),list);if(kind!=='doc')box.append(create);box.append(go)
 message.textContent=kind==='doc'?'PDF, DOCX ou MCS compatível. A importação para o editor pode alterar o layout.':'Serão copiados apenas os '+group.length+' arquivos compatíveis.'
 }catch(e){message.textContent=explain(e)}
 })
 b.disabled=!group.length||!target?.paths246;b.style.opacity=b.disabled?'.4':'1';menu.append(b)
 }
 document.body.append(d);d.showModal()
}

const fileOf=r=>new File([r.blob],r.name,{type:r.blob.type})
async function refresh(){
 if(mobile()||!library)return
 const rev=++revision249,user=scope(),items=(await storage('readonly',s=>s.index('owner').getAll(user))).filter(r=>r.owner===user).sort((a,b)=>b.time-a.time)
 if(rev!==revision249||user!==scope()||!panel?.open)return
 const selected=picked,tools=panel.querySelector('.tray249')
 if(!tools)return
 const ids=new Set(items.map(x=>x.id))
 for(const id of selected)if(!ids.has(id))selected.delete(id)
 freeUrls();tools.replaceChildren()
 const bar=el('div'),grid=el('div'),count=el('small')
 bar.className='bar249';grid.className='gallery249'+(list249?' rows249':'')
 const update=()=>{count.textContent=selected.size?selected.size+' selecionado(s)':'Mais recentes primeiro';all.textContent=selected.size&&selected.size===items.length?'Limpar seleção':'Selecionar todos'}
 const all=button('Selecionar todos',()=>{const on=selected.size!==items.length;selected.clear();if(on)items.forEach(x=>selected.add(x.id));grid.querySelectorAll('input').forEach(x=>x.checked=on);update()})
 const view=button249('list','Alternar lista e grade',()=>{list249=!list249;grid.classList.toggle('rows249',list249);view.innerHTML=glyph249[list249?'layout-grid':'list']},true)
 view.innerHTML=glyph249[list249?'layout-grid':'list'];bar.append(el('strong','Recebidos e capturas · '+items.length),count,all,view);update()
 library.replaceChildren(bar,grid,el('small','Arquivos locais, fora do backup geral. Copie para a biblioteca para sincronizar.'))
  const files=()=>items.filter(r=>selected.has(r.id)).map(fileOf)
 tools.append(button249('archive','Exportar ZIP',async()=>{
 if(!items.length||user!==scope())return
 if(!window.JSZip)await new Promise((ok,no)=>{const js=el('script');js.src='/zip-v244.js?release=V257';js.onload=ok;js.onerror=()=>no(Error('Leitor ZIP indisponível.'));document.head.append(js)})
 const zip=new window.JSZip(),list=selected.size?files():items.map(fileOf)
 if(list.reduce((size,file)=>size+file.size,0)>200*1024*1024)throw Error('Selecione até 200 MB por lote ou baixe individualmente.')
 list.forEach((file,i)=>zip.file(String(i+1)+'-'+file.name.replace(/[^a-z0-9áéíóúãõâêôç_. -]/gi,'_'),file))
 const data=await zip.generateAsync({type:'blob'},info=>note('Exportando '+Math.round(info.percent)+'%'))
 if(user===scope())download(new File([data],'Marks-Connect-'+Date.now()+'.zip',{type:'application/zip'}))
 }),button249('folder-input','Copiar para biblioteca',async()=>{
 await chooseLibrary(items.filter(r=>selected.has(r.id)))
 }))
 for(const r of items){
 if(rev!==revision249||user!==scope())return
 if(!r.confirmed&&r.copyId&&bridge(r.copyKind)?.confirmed246&&await Promise.resolve(bridge(r.copyKind).confirmed246(r.copyId)).catch(()=>false))await patchRecord(r,{confirmed:true,status:'Sincronizado · '+r.name})
 if(rev!==revision249||user!==scope())return
 card249(r,grid,update)
 }
}
function download(f){const a=el('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
async function store(f,id=crypto.randomUUID()){
 const owner=scope()
 const prior=await storage('readonly',s=>s.get(id))
 if(prior){if(prior.owner!==owner||prior.blob.size!==f.size)throw Error('Conflito de identificador.')}
 else {await storage('readwrite',s=>s.add({owner,id,name:f.name,time:Date.now(),blob:f}));latest249=id}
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
 if(!mobile())silence247();if(closing)endTest247()
 health249=null;recovered249=false;newFrame249=0;lastTime255=-1;recovery255=0;lastVideoFrame256=0;blackSince256=0;blackRecovery256=false;const old=pc;pc=null;channel=null;sender=null;transfer=null
 retryTime=Date.now()+4000;live=false;screenVideo=false;paused=false;voiceSender=null;voiceStream?.getTracks().forEach(t=>t.stop());voiceStream=null;sendAudio=false
 if(closing){autoRetry=false;privateMode=false}
 if(closing&&nowPlaying())recorder.stop()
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
 const peer=setup();sender=peer.addTransceiver('video',{direction:'sendonly'}).sender;voiceSender=peer.addTransceiver('audio',{direction:'sendonly'}).sender
 bind(peer.createDataChannel('files244'));await describe(peer);setTimeout(()=>{if(pc===peer&&channel?.readyState!=='open'){reset();note('Não foi possível abrir o canal. Confira a rede e tente Conectar novamente.')}},18000)
}
async function receive(m){
 if(!panel?.open){if(!mobile()&&m.description)signal({missing:true});return}
 if(m.missing&&mobile()){autoRetry=false;reset();note('Abra Marks Connect na Central e toque em Conectar.');return}
 if(!mobile()&&typeof m.pose252?.portrait==='boolean'){
 if(pose252&&(pose252.portrait!==m.pose252.portrait||pose252.angle!==m.pose252.angle)&&screen)screen.dataset.turn='0'
 pose252=m.pose252;refit252?.()
 }
 if(m.playing&&!mobile()&&pc){if(!screenVideo||m.rotated){lastTime255=-1;recovery255=0;newFrame249=Date.now();lastVideoFrame256=Date.now();blackSince256=0;blackRecovery256=false}screenVideo=true;playRemote();refit252?.();liveState();return}
 if(m.sound!==undefined&&!mobile()){if(m.sound){strong247=!!m.strong247;playRemote();note('Áudio disponível. Toque em Ouvir.')}else silence247();return}
 if(m.stop&&!mobile()){screenVideo=false;paused=false;screen.srcObject=null;screen.dataset.turn='0';pose252=null;refit252?.();silence247();liveState();return}
 if(m.end){autoRetry=false;reset();return}
 if(!mobile()&&m.health249){health249=m.health249;return}
 if(m.recover249&&mobile()&&live&&ready()&&camera&&sender){
 await recoverVideo255(!!m.restart256);return}
 const desc=m.description;if(!desc)return
 if(!mobile()&&desc.type==='offer'){
 reset();const peer=setup()
 peer.ontrack=({track,receiver})=>{
 if(peer!==pc)return
 try{if('jitterBufferTarget' in receiver)receiver.jitterBufferTarget=25}catch{}
 track.onunmute=()=>{if(peer===pc)playRemote()}
 playRemote()
 }
 peer.ondatachannel=e=>{if(peer===pc&&e.channel.label==='files244')bind(e.channel)}
 await peer.setRemoteDescription(desc);await describe(peer)
 }else if(mobile()&&pc&&desc.type==='answer')await pc.setRemoteDescription(desc)
}
const cap=100*1024*1024
function bind(ch){
 channel=ch;ch.binaryType='arraybuffer'
 ch.onopen=()=>{if(channel!==ch)return
 note('Conexão direta ativa.');paintPhone();liveState()
 if(mobile()){for(const j of jobs.values())if(!j.sent){j.tries=0;j.next=0}
 if(camera&&autoLive&&!privateMode)transmit().catch(e=>note(explain(e)))
 pump()}
 }
 ch.onclose=()=>{if(channel===ch)reset()}
 ch.onmessage=async e=>{
 if(channel!==ch||!remote().direct244())return reset()
 try{
 if(typeof e.data!=='string'){
 if(mobile()||!transfer||e.data.byteLength>16384||(transfer.total+=e.data.byteLength)>transfer.size)throw Error('Bloco inválido.')
 transfer.parts.push(e.data)
 const pct=Math.floor(100*transfer.total/transfer.size)
 if(pct!==transfer.pct){transfer.pct=pct;note('Recebendo '+transfer.name+' · '+pct+'%')}return
 }
 const m=JSON.parse(e.data)
 if(mobile()){if(waiting&&waiting.id===m.id) m.ok?waiting.resolve():waiting.reject(Error(m.error||'Sem confirmação.'));return}
 if(m.cancel){if(m.cancel===transfer?.id)transfer=null;return}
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
const jobs=new Map(),picked=new Set()
let vault,ownerKey,restored=false,working=false,activeId='',speed=0,retryAfter=0
const sleep=n=>new Promise(ok=>setTimeout(ok,n))
async function initVault(){
 if(vault)return vault
 const token=window.MKSDevice142?.token
 if(!token)throw Error('Dispositivo não identificado. Salve as capturas antes de sair.')
 ownerKey=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token)))).join('-')
 vault=new Promise((ok,no)=>{const r=indexedDB.open('mks-connect-mobile-246',1);r.onupgradeneeded=()=>r.result.createObjectStore('queue',{keyPath:'id'}).createIndex('owner','owner');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})
 return vault
}
async function vaultOp(action){
 const db=await initVault()
 return new Promise((ok,no)=>{const tx=db.transaction('queue','readwrite'),r=action(tx.objectStore('queue'));tx.oncomplete=()=>ok(r.result);tx.onabort=()=>no(tx.error)})
}
async function keep(j){
 try{await vaultOp(s=>s.put({owner:ownerKey,id:j.id,blob:j.file,name:j.file.name,at:j.at,sent:j.sent,held:j.held}));j.temp=false}
 catch{j.temp=true;note('Sem espaço local. Salve a captura no celular antes de sair.')}
}
async function restore(){
 if(restored)return
 try{const rows=await vaultOp(s=>s.index('owner').getAll(ownerKey))
 for(const r of rows.sort((a,b)=>a.at-b.at))if(!jobs.has(r.id))jobs.set(r.id,{...r,file:fileOf(r),pct:r.sent?100:0,state:r.sent?'Recebido':r.held?'Privado':'Aguardando',tries:0})
 restored=true;paintJobs();pump()
 }catch{note('Fila temporária. Salve as capturas antes de sair.')}
}
async function deliver(files,manual=false){
 for(let f of files){
 if(!f.type||f.type==='application/octet-stream'){
 const mime=({mp4:'video/mp4',mov:'video/quicktime',m4a:'audio/mp4',mp3:'audio/mpeg',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',pdf:'application/pdf'})[f.name.split('.').pop().toLowerCase()]
 if(typeof mime==='string')f=new File([f],f.name,{type:mime,lastModified:f.lastModified})
 }
 if(!f.size){note('Arquivo vazio. Grave novamente.');continue}
 const held=!manual&&privateMode
 const j={id:crypto.randomUUID(),at:Date.now(),file:f,held,sent:false,pct:0,state:held?'Privado':'Aguardando',tries:0,preparing:true}
 jobs.set(j.id,j);paintJobs();await keep(j);j.preparing=false;paintJobs()
 }
 if(!ready())note('Captura na galeria. Conecte para enviar.')
 else if(!manual&&privateMode)note('Captura privada. Use Envios para compartilhar.')
 pump()
}
function updateProgress(j,pct,state){
 j.pct=pct;j.state=state
 const row=root?.getElementById('job-'+j.id)
 if(row){row.querySelector('progress').value=pct;row.querySelector('small').textContent=jobLabel(j)}
}
async function pump(){
 if(!mobile()||working||!ready()||!panel?.open)return
 working=true
 try{
 while(ready()&&panel?.open){
 const j=[...jobs.values()].find(x=>!x.sent&&!x.held&&!x.preparing&&x.tries<3&&(!x.next||Date.now()>=x.next))
 if(!j)break
 activeId=j.id
 try{
 await sendOne(j)
 j.sent=true;updateProgress(j,100,'Central confirmou');await keep(j);note('Recebido · '+j.file.name)
 }catch(e){
 j.tries++;j.next=Date.now()+j.tries*3000
 if(j.file.size>cap)j.tries=3
 updateProgress(j,0,j.tries>=3?'Falha · toque para reenviar':'Nova tentativa em breve')
 note(explain(e))
 }finally{activeId='';paintJobs()}
 }
 }finally{working=false}
}
async function sendOne(j){
 const f=j.file,ch=channel,id=j.id
 if(!f.size||f.size>cap)throw Error('Limite de 100 MB por arquivo. Salve ou envie uma versão menor.')
 sending=true
 let begun=false,finished=false
 try{
 updateProgress(j,0,'Enviando')
 ch.send(JSON.stringify({begin:true,id,name:f.name,type:f.type,size:f.size}));begun=true
 const start=performance.now()
 for(let n=0;n<f.size;n+=16384){
 const deadline=Date.now()+18000
 while(ch.readyState==='open'&&ch.bufferedAmount>(live?98304:393216)){
 if(Date.now()>deadline)throw Error('Canal congestionado.')
 await sleep(22)
 }
 if(ch!==channel||!ready())throw Error('Conexão interrompida.')
 const bytes=await f.slice(n,n+16384).arrayBuffer()
 ch.send(bytes)
 const count=n+bytes.byteLength,pct=Math.min(99,Math.floor(100*count/f.size))
 if(pct!==j.pct){speed=count/Math.max(1,performance.now()-start);updateProgress(j,pct,'Enviando '+pct+'%')}
 }
 updateProgress(j,99,'Confirmando na Central')
 await new Promise((resolve,reject)=>{
 const timer=setTimeout(()=>reject(Error('Confirmação pendente.')),45000)
 waiting={id,resolve:()=>{clearTimeout(timer);resolve()},reject:e=>{clearTimeout(timer);reject(e)}}
 ch.send(JSON.stringify({id}));finished=true
 })
 }finally{
 if(begun&&!finished&&ch===channel&&ch.readyState==='open')try{ch.send(JSON.stringify({cancel:id}))}catch{}
 waiting=null;sending=false
 }
}
function jobLabel(j){return (j.file.size/1048576).toFixed(2)+' MB · '+j.state+(j.temp?' · só na memória':'')}
function paintJobs(){
 if(!root)return
 const openJobs=[...jobs.values()].filter(x=>!x.sent)
 root.getElementById('count').textContent=openJobs.length
 if(!library?.isConnected)return
 library.replaceChildren()
 if(!jobs.size)library.append(el('small','Suas fotos, vídeos e áudios aparecerão aqui.'))
 for(const j of [...jobs.values()].reverse()){
 const row=el('article'),text=el('div'),bar=el('progress');row.id='job-'+j.id
 bar.max=100;bar.value=j.pct
 text.append(el('b',j.file.name),el('small',jobLabel(j)),bar)
 const ops=el('div');ops.className='ops'
 ops.append(iconButton('play','Visualizar',()=>previewFile(j.file)),iconButton('download','Salvar',()=>download(j.file)))
 if(!j.sent&&j.id!==activeId)ops.append(iconButton('send','Enviar',async()=>{j.held=false;j.next=0;j.tries=0;j.state='Aguardando';await keep(j);paintJobs();if(!ready())note('Conecte à Central.');pump()}))
 if(j.id!==activeId&&!j.preparing)ops.append(iconButton('trash-2','Excluir do celular',async()=>{
 if(j.id===activeId||!confirm('Excluir do celular? A cópia recebida na Central será preservada.'))return
 if(!j.temp)await vaultOp(s=>s.delete(j.id));jobs.delete(j.id);paintJobs()
 }))
 row.append(text,ops);library.append(row)
 }
}


function explain(e){
 const reasons={NotAllowedError:'Permissão negada. Libere câmera ou microfone nas permissões deste site e tente de novo.',NotFoundError:'Câmera ou microfone não encontrado.',NotReadableError:'Câmera ou microfone ocupado. Feche outros aplicativos que estejam usando o dispositivo.',SecurityError:'Abra a página publicada em HTTPS e permita o acesso à câmera.'}
 return reasons[e?.name]||e?.message||String(e)
}

function nativeCapture(type){
 const input=el('input');input.type='file';input.accept=type+'/*';input.setAttribute('capture','environment')
 input.onchange=()=>{if(input.files.length)deliver([...input.files])}
 note('Escolha uma captura ou um arquivo do celular.');input.click()
}
function checkMedia(){
 if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia)throw Error('Abra o site em HTTPS no Safari ou Chrome. Também é possível usar a captura do celular.')
}
let root,mode=0,live=false,privateMode=false,autoLive=true,autoRetry=false,front=false,quality=720,automatic=true,sendAudio=false,videoAudio=true,voiceSender,voiceStream,recSource,recTime=0,micTrack,retryTime=0,rtt=null,screenVideo,paused=false,sessionKey='',lastAdjust=0
const nowPlaying=()=>recorder?.state==='recording'
const ready=()=>channel?.readyState==='open'&&remote()?.direct244()
let cameraRequest=0,recordBusy=false
// Request only ideal dimensions, and avoid forcing reconfiguration on WebKit rotation.
const nativeCameraPose254=()=>/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
function options246(h=quality){
 const portrait=phonePose252().portrait,long=Math.round(h*16/9)
 // On WebKit use the sensor's landscape-native ideal resolution even when held
 // vertically; orientation is carried by the decoded frame and pose.
 const native=nativeCameraPose254()
 return {width:{ideal:portrait&&!native?h:long},height:{ideal:portrait&&!native?long:h},aspectRatio:{ideal:portrait&&!native?9/16:16/9},frameRate:{ideal:24,max:30},facingMode:{ideal:front?'user':'environment'}}
}
async function cameraStream256(){
 try{return await navigator.mediaDevices.getUserMedia({video:options246(),audio:false})}
 catch(e){if(!['OverconstrainedError','TypeError'].includes(e.name))throw e
 try{return await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:front?'user':'environment'}},audio:false})}
 catch(e){if(!['OverconstrainedError','TypeError'].includes(e.name))throw e;return navigator.mediaDevices.getUserMedia({video:true,audio:false})}}
}
async function recoverVideo255(restart=false){
 if(rebind255||!camera||!panel?.open)return
 const old=camera,t=old.getVideoTracks()[0],send=sender,ticket=cameraRequest,owner=panel,video=screen
 if(!t)return
 rebind255=true
 try{
 if(restart&&!recordBusy&&!nowPlaying()){
 // WebKit can leave the encoder on the old orientation. Reopen only video;
 // preserve connection, audio sender and any local recording in progress.
 old.getVideoTracks().forEach(track=>track.stop())
 const fresh=await cameraStream256()
 if(ticket!==cameraRequest||panel!==owner||!owner.open||camera!==old){fresh.getTracks().forEach(track=>track.stop());return}
 camera=fresh;video.srcObject=fresh;await video.play().catch(()=>{})
 if(ticket!==cameraRequest||camera!==fresh)return
 if(live&&ready()&&send===sender){await send.replaceTrack(fresh.getVideoTracks()[0]);signal({pose252:phonePose252(),playing:true});await tune(quality)}
 paintPhone();return
 }
 if(t.readyState==='live'&&live&&ready()&&send===sender){
 if(!nativeCameraPose254())await send.replaceTrack(null)
 if(live&&ready()&&send===sender&&ticket===cameraRequest&&camera===old){await send.replaceTrack(t);signal({pose252:phonePose252(),playing:true})}
 }
 }catch(e){note('Não foi possível recuperar a câmera. Toque em câmera para reabrir.');if(camera===old&&t.readyState!=='live'){camera=null;if(video===screen)video.srcObject=null;paintPhone()}}
 finally{rebind255=false}
}
async function tune(h){
 if(!camera)return
 const track=camera.getVideoTracks()[0]
 try{track.contentHint='motion';if(!nativeCameraPose254())await track.applyConstraints(options246(h))}catch{}
 if(sender?.track){
 try{const p=sender.getParameters();if(p.encodings?.length){p.encodings[0].maxBitrate=h===480?650000:h===720?1600000:3000000;p.degradationPreference='maintain-framerate';await sender.setParameters(p)}}catch{}
 }
}
let rotateTimer249,healthAt249=0
const rotation249=()=>{clearTimeout(rotateTimer249);rotateTimer249=setTimeout(async()=>{
 if(!mobile()||!camera||!panel?.open)return
 const pose=phonePose252(),key=String(pose.portrait)
 const changed=poseKey256!==key;poseKey256=key
 if(live&&ready())signal({pose252:pose,playing:true,rotated:changed})
 if(changed&&nativeCameraPose254()&&!nowPlaying())await recoverVideo255(true)
 else if(!nowPlaying()&&!nativeCameraPose254())await tune(quality)
},400)}
window.addEventListener('orientationchange',rotation249)
window.screen.orientation?.addEventListener?.('change',rotation249)
window.matchMedia('(orientation: portrait)').addEventListener?.('change',rotation249)
async function metrics(){
 if(!pc||!ready())return
 if(mobile()&&Date.now()-healthAt249>3500){healthAt249=Date.now()
 const t=camera?.getVideoTracks()[0]?.getSettings()
 signal({pose252:phonePose252(),health249:{camera:t?(front?'Frontal':'Traseira'):'Desligada',size:t?t.width+' × '+t.height:'—',mic:!!sendAudio,queue:[...jobs.values()].filter(x=>!x.sent&&!x.held).length}})
 }
 const report=await pc.getStats()
 report.forEach(s=>{
 if(s.type==='candidate-pair'&&s.state==='succeeded'&&s.nominated){
 if(Number.isFinite(s.currentRoundTripTime))rtt=Math.round(s.currentRoundTripTime*1000)
 if(mobile()&&live&&automatic&&Date.now()-lastAdjust>10000){
 const desired=rtt>180||s.availableOutgoingBitrate<1100000?480:720
 if(desired!==quality){quality=desired;lastAdjust=Date.now();tune(quality)}
 }
 }
 })
}
const profiles247=['Entrevista','Ambiente natural','Antimicrofonia']
let profile247=0,input247='',gain247=1,hub247,pending247,test247,meter247
const context247=()=>new (window.AudioContext||window.webkitAudioContext)()
function endTest247(){test247?.getTracks().forEach(t=>t.stop());test247=null;clean247()}
function clean247(){
 const h=hub247
 if(!h)return
 for(const t of h.users)if(t.readyState==='ended')h.users.delete(t)
 if(h.users.size)return
 clearInterval(h.timer);hub247=null
 h.raw.getTracks().forEach(t=>t.stop());h.out?.stream.getTracks().forEach(t=>t.stop());h.ctx?.close().catch(()=>{})
 if(meter247)meter247.value=0
}
async function start247(){
 const h={users:new Set()},speech=profile247!==1
 try{h.ctx=context247();h.ctx.resume().catch(()=>{})}catch{}
 try{
 h.raw=await navigator.mediaDevices.getUserMedia({audio:{...(input247?{deviceId:{exact:input247}}:{}),echoCancellation:speech,noiseSuppression:speech,autoGainControl:false,channelCount:{ideal:speech?1:2}}})
 }catch(e){h.ctx?.close().catch(()=>{});if(input247&&['OverconstrainedError','NotFoundError'].includes(e.name))throw Error('Microfone indisponível. Atualize as entradas ou escolha Automático.');throw e}
 const c=h.ctx
 try{
 if(!c||c.state!=='running')throw Error()
 const source=c.createMediaStreamSource(h.raw),g=h.g=c.createGain(),a=h.a=c.createAnalyser(),lim=c.createDynamicsCompressor()
 g.gain.value=gain247;a.fftSize=512;h.buf=new Float32Array(512)
 if(speech){
 const hp=c.createBiquadFilter();hp.type='highpass';hp.frequency.value=profile247===2?130:85;source.connect(hp).connect(g)
 }else source.connect(g)
 lim.threshold.value=profile247===2?-14:-6;lim.ratio.value=15;lim.knee.value=3;lim.attack.value=.003;lim.release.value=.16
 h.out=c.createMediaStreamDestination();g.connect(lim).connect(a).connect(h.out)
 }catch{h.out=null;h.a=null;note('Áudio direto do aparelho. Medidor e ganho indisponíveis.')}
 h.raw.getAudioTracks()[0].onended=()=>{for(const t of h.users)t.stop();if(sendAudio)voice(false);if(nowPlaying()&&micTrack)recorder.stop();clean247();note('Microfone desconectado. Confira a entrada de áudio.')}
 h.timer=setInterval(()=>{
 clean247()
 if(h===hub247&&h.a&&meter247?.isConnected){
 h.a.getFloatTimeDomainData(h.buf);let peak=0
 for(const x of h.buf)peak=Math.max(peak,Math.abs(x))
 meter247.value=Math.min(1,Math.sqrt(peak))
 }
 },80)
 return hub247=h
}
async function audio247(){
 const owner=panel
 if(!hub247){pending247??=start247().finally(()=>pending247=null);await pending247}
 const h=hub247
 if(!owner?.open||owner!==panel||!h){clean247();throw Error('Painel fechado.')}
 const t=(h.out?.stream||h.raw).getAudioTracks()[0].clone()
 h.users.add(t);return new MediaStream([t])
}
function range247(label,value,max,update){
 const row=el('label'),txt=el('span'),r=el('input')
 r.type='range';r.min=0;r.max=max;r.value=value;r.style.cssText='width:115px;vertical-align:middle;touch-action:pan-y'
 r.oninput=()=>{txt.textContent=label+' '+r.value+'% ';update(+r.value)}
 txt.textContent=label+' '+value+'% ';row.append(txt,r);return row
}
function audioMenu247(){
 const sel=el('select'),device=el('select'),info=el('small','Fale perto do microfone. O teste dura 8 segundos, sem reprodução.')
 profiles247.forEach((s,i)=>sel.add(new Option(s,i)));sel.value=profile247
 const field=(name,x)=>{const l=el('label',name);x.style.cssText='display:block;width:100%;font:inherit;padding:9px;border-radius:9px;background:white;color:#12324a';l.append(x);return l}
 const busy=()=>{if(sendAudio||micTrack||pending247||recordBusy){note('Desligue o som ao vivo e finalize a gravação para trocar a entrada ou modo.');return true}endTest247();return false}
 sel.onchange=()=>{if(busy())sel.value=profile247;else profile247=+sel.value}
 device.onchange=()=>{if(busy())device.value=input247;else input247=device.value}
 async function list(){
 device.replaceChildren(new Option('Automático · sistema',''))
 const items=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==='audioinput'&&d.deviceId)
 items.forEach((d,i)=>device.add(new Option(d.label||'Entrada '+(i+1),d.deviceId)))
 if(input247&&!items.some(d=>d.deviceId===input247))device.add(new Option('Entrada indisponível',input247))
 device.value=input247
 }
 meter247=el('progress');meter247.max=1;meter247.value=0;meter247.style.cssText='width:100%;accent-color:#03ad91'
 sheet('Microfone',field('Modo',sel),field('Entrada',device),opt('Atualizar entradas',list),
 range247('Ganho',Math.round(100*gain247),150,v=>{gain247=v/100;if(hub247?.g)hub247.g.gain.setTargetAtTime(gain247,hub247.ctx.currentTime,.02)}),meter247,info,
 opt('Testar microfone · 8 s',async()=>{
 if(sendAudio||micTrack)return note('O medidor já mostra a captação ativa.')
 endTest247();const s=await audio247()
 if(!info.isConnected||q('sheet')?.hidden){s.getTracks().forEach(t=>t.stop());clean247();return}
 test247=s;info.textContent=hub247.a?'Captando · '+hub247.raw.getAudioTracks()[0].label:'Captação direta sem medidor.'
 setTimeout(()=>{if(test247===s){endTest247();info.textContent='Teste concluído.'}},8000);await list()
 }),opt('Voltar',()=>{endTest247();settings()}))
 list().catch(()=>{info.textContent='Use a entrada padrão do aparelho.'})
}
let guard247,volume247,listen247,strong247=false
function silence247(){
 if(screen)screen.muted=true
 if(listen247)listen247.innerHTML=glyph249['volume-x']+'<span>Ouvir</span>';if(listen247){listen247.title='Ouvir';listen247.setAttribute('aria-label','Ouvir')}
 if(guard247){clearInterval(guard247.timer);guard247.ctx.close().catch(()=>{});guard247=null}
}
function setVolume247(v){
 screen.volume=v/100;volume247.querySelector('input').value=v;volume247.querySelector('span').textContent='Volume da transmissão '+v+'% '
}
async function listenNow247(){
 if(!screen.muted||guard247)return silence247()
 const track=screen.srcObject?.getAudioTracks()[0]
 if(!track||!screenVideo)return note('Ative a transmissão e o som ao vivo no celular.')
 try{
 const ctx=context247(),g=guard247={ctx},a=ctx.createAnalyser()
 a.fftSize=2048;a.smoothingTimeConstant=.25
 g.src=ctx.createMediaStreamSource(new MediaStream([track]));g.src.connect(a)
 await ctx.resume();if(guard247!==g)return
 if(strong247&&screen.volume>.3)setVolume247(30)
 screen.muted=false;listen247.innerHTML=glyph249['volume-2']+'<span>Silenciar</span>';listen247.title='Silenciar';listen247.setAttribute('aria-label','Silenciar');await screen.play()
 if(guard247!==g)return
 const bins=new Float32Array(a.frequencyBinCount)
 let last=-99,hits=0
 g.timer=setInterval(()=>{
 a.getFloatFrequencyData(bins)
 let top=-Infinity,index=0,total=0
 for(let i=Math.ceil(280*a.fftSize/ctx.sampleRate);i<Math.min(bins.length,9000*a.fftSize/ctx.sampleRate);i++){
 const db=bins[i];total+=10**(db/10);if(db>top){top=db;index=i}
 }
 const tone=top>(strong247?-40:-30)&&10**(top/10)>total*(strong247?.22:.34)
 hits=tone?(Math.abs(index-last)<=2?hits+1:1):0;last=index
 if(hits>=(strong247?4:7)&&screen.volume>0){
 hits=0;setVolume247(screen.volume<.11?0:Math.floor(screen.volume*45))
 note('Possível microfonia. Volume reduzido. Afaste o celular das caixas.')
 }
 },60)
 }catch{silence247();note('Não foi possível ativar a proteção. Som desligado.')}
}

async function voice(on){
 if(!on){
 voiceStream?.getTracks().forEach(t=>t.stop());voiceStream=null;sendAudio=false
 await voiceSender?.replaceTrack(null).catch(()=>{})
 if(ready())signal({sound:false});return
 }
 if(!live||!ready())throw Error('Inicie a transmissão para ativar o som ao vivo.')
 const stream=await audio247()
 if(!live||!ready()){stream.getTracks().forEach(t=>t.stop());return}
 try{await voiceSender.replaceTrack(stream.getAudioTracks()[0]);voiceStream=stream;sendAudio=true;signal({sound:true,strong247:profile247===2});note('Som enviado. Ative Ouvir na Central.')}catch(e){stream.getTracks().forEach(t=>t.stop());throw e}
}
async function stopLive(){
 live=false;voice(false);if(ready())signal({stop:true})
 await sender?.replaceTrack(null).catch(()=>{})
 paintPhone()
}
function stopCamera(){
 cameraRequest++
 if(nowPlaying()&&recSource?.getVideoTracks().length)recorder.stop()
 stopLive();camera?.getTracks().forEach(t=>t.stop());camera=null
 if(mobile()&&screen)screen.srcObject=null
 paintPhone()
}
async function transmit(){
 if(!ready())throw Error('Toque em Conectar após parear o controle.')
 if(!camera)await useCamera(front,false)
 if(!camera||!ready())return
 privateMode=false
 const track=camera.getVideoTracks()[0]
 await sender.replaceTrack(track)
 live=true;signal({pose252:phonePose252(),playing:true});paintPhone();note('Transmissão iniciada.');await tune(quality)
}
async function useCamera(selfie,allow=true){
 if(nowPlaying()&&recSource?.getVideoTracks().length)throw Error('Finalize o vídeo antes de trocar a câmera.')
 checkMedia();const resume=live;stopCamera();front=selfie
 const ticket=++cameraRequest,owner=panel
 note('Abrindo câmera…')
 poseKey256=String(phonePose252().portrait)
 const stream=await cameraStream256()
 if(!owner.open||ticket!==cameraRequest){stream.getTracks().forEach(t=>t.stop());return}
 camera=stream;screen.srcObject=stream;await screen.play()
 if(camera!==stream)return
 if(allow&&ready()&&!privateMode&&(autoLive||resume))await transmit()
 else note('Câmera local ativa.')
 paintPhone()
}
async function record(audio){
 if(recordBusy||nowPlaying())return
 if(!window.MediaRecorder||!navigator.mediaDevices?.getUserMedia)return nativeCapture(audio?'audio':'video')
 const owner=panel;recordBusy=true
 let sound
 try{
 if(!audio&&!camera)await useCamera(front)
 if(!owner.open)return
 if(audio||videoAudio){
 try{sound=await audio247()}
 catch(e){if(audio||!confirm('Microfone indisponível. Gravar vídeo sem som?'))throw e}
 }
 if(!owner.open){sound?.getTracks().forEach(t=>t.stop());return}
 const tracks=audio?[]:[camera.getVideoTracks()[0].clone()]
 micTrack=sound?.getAudioTracks()[0];if(micTrack)tracks.push(micTrack)
 const stream=recSource=new MediaStream(tracks),chunks=[]
 let size=0
 const formats=audio?['audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg']:['video/mp4','video/webm;codecs=vp8,opus','video/webm']
 const type=formats.find(t=>MediaRecorder.isTypeSupported?.(t))
 const r=recorder=new MediaRecorder(stream,type?{mimeType:type}:undefined)
 r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);size+=e.data.size;if(size>90*1024*1024&&r.state==='recording'){note('Limite próximo. Finalizando…');r.stop()}}
 r.onerror=e=>{stream.getTracks().forEach(t=>t.stop());note(explain(e.error));paintPhone()}
 r.onstop=async()=>{
 stream.getTracks().forEach(t=>t.stop());if(recorder===r){micTrack=null;recSource=null;paintPhone()}
 const mime=(r.mimeType||chunks[0]?.type||type||'').split(';')[0],ext=mime.includes('mp4')?(audio?'m4a':'mp4'):mime.includes('ogg')?'ogg':'webm'
 try{
 const blob=new Blob(chunks,{type:mime})
 if(!blob.size)throw Error('Gravação vazia. Use a captura nativa em Mais.')
 const file=new File([blob],(audio?'Áudio-':'Vídeo-')+Date.now()+'.'+ext,{type:mime})
 await capture(file)
 }catch(e){note(explain(e))}
 }
 r.start(1000);recTime=Date.now();paintPhone();note(audio?'Gravando áudio':micTrack?'Gravando vídeo com áudio':'Gravando vídeo sem som')
 }catch(e){sound?.getTracks().forEach(t=>t.stop());recSource?.getTracks().forEach(t=>t.stop());throw e}finally{recordBusy=false}
}
function playRemote(){
 if(mobile()||!pc||!screen||!screenVideo||paused)return
 const tracks=pc.getReceivers().map(r=>r.track).filter(t=>t&&t.readyState==='live')
 if(!tracks.some(t=>t.kind==='video'))return
 if(!screen.srcObject||!tracks.every(t=>screen.srcObject.getTracks().includes(t)))screen.srcObject=new MediaStream(tracks)
 screen.play().catch(()=>note('Toque em Retomar para iniciar a reprodução.'))
}
function liveState(){
 if(mobile())return
 const badge=panel?.querySelector('.feed246')
 const net=panel?.querySelector('.net249'),lamp=panel?.querySelector('.air249'),still=panel?.querySelector('.freeze249')
 if(net)net.textContent=remote()?.direct244()?'Conexão direta'+(rtt!=null?' · '+rtt+' ms':''):'Sem conexão direta'
 if(lamp){lamp.hidden=!screenVideo;lamp.textContent=paused?'CONGELADO':screen.videoWidth&&screen.readyState>=2?'🔴 AO VIVO':'CONECTANDO'}
 if(still&&still.title!==(paused?'Retomar':'Congelar')){still.title=paused?'Retomar':'Congelar';still.setAttribute('aria-label',still.title);still.innerHTML=glyph249[paused?'play':'pause'];still.append(el('span',still.title))}
 
 if(badge)badge.textContent=paused?'🔵 Imagem congelada':screenVideo&&screen.videoWidth&&!screen.paused?'🟢 Ao vivo':screenVideo?'🟡 Conectando câmera':ready()?'🟢 Conectado':remote()?.direct244()?'🟢 Pareado':'Aguardando conexão'
}

async function capture(f){
 if(!f.size)throw Error('Captura vazia. Tente novamente.')
 if(!mobile())return store(f)
 await deliver([f])
}
async function photo(){
 if(mobile()&&!camera){
 if(!navigator.mediaDevices?.getUserMedia)return nativeCapture('image')
 await useCamera(front)
 note('Enquadre a imagem e toque em Foto novamente.');return
 }
 if(!screen.videoWidth)throw Error('Aguarde a imagem da câmera e toque em Foto.')
 const c=el('canvas'),a=mobile()?angle255(screen.videoWidth,screen.videoHeight,phonePose252()):angle255(screen.videoWidth,screen.videoHeight,pose252,Number(screen.dataset.turn||0));drawPhoto255(c,screen,a)
 const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.94))
 if(!blob)throw Error('Não foi possível capturar. Use Foto do celular.')
 await capture(new File([blob],'Foto-'+Date.now()+'.jpg',{type:blob.type}))
}

const icons={"scan-line": "<svg class=\"lucide lucide-scan-line\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M3 7V5a2 2 0 0 1 2-2h2\" /> <path d=\"M17 3h2a2 2 0 0 1 2 2v2\" /> <path d=\"M21 17v2a2 2 0 0 1-2 2h-2\" /> <path d=\"M7 21H5a2 2 0 0 1-2-2v-2\" /> <path d=\"M7 12h10\" /> </svg>", "monitor": "<svg class=\"lucide lucide-monitor\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <rect width=\"20\" height=\"14\" x=\"2\" y=\"3\" rx=\"2\" /> <line x1=\"8\" x2=\"16\" y1=\"21\" y2=\"21\" /> <line x1=\"12\" x2=\"12\" y1=\"17\" y2=\"21\" /> </svg>", "radio": "<svg class=\"lucide lucide-radio\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M16.247 7.761a6 6 0 0 1 0 8.478\" /> <path d=\"M19.075 4.933a10 10 0 0 1 0 14.134\" /> <path d=\"M4.925 19.067a10 10 0 0 1 0-14.134\" /> <path d=\"M7.753 16.239a6 6 0 0 1 0-8.478\" /> <circle cx=\"12\" cy=\"12\" r=\"2\" /> </svg>", "settings-2": "<svg class=\"lucide lucide-settings-2\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M14 17H5\" /> <path d=\"M19 7h-9\" /> <circle cx=\"17\" cy=\"17\" r=\"3\" /> <circle cx=\"7\" cy=\"7\" r=\"3\" /> </svg>", "x": "<svg class=\"lucide lucide-x\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M18 6 6 18\" /> <path d=\"m6 6 12 12\" /> </svg>", "camera": "<svg class=\"lucide lucide-camera\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z\" /> <circle cx=\"12\" cy=\"13\" r=\"3\" /> </svg>", "mic": "<svg class=\"lucide lucide-mic\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M12 19v3\" /> <path d=\"M19 10v2a7 7 0 0 1-14 0v-2\" /> <rect x=\"9\" y=\"2\" width=\"6\" height=\"13\" rx=\"3\" /> </svg>", "mic-off": "<svg class=\"lucide lucide-mic-off\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M12 19v3\" /> <path d=\"M15 9.34V5a3 3 0 0 0-5.68-1.33\" /> <path d=\"M16.95 16.95A7 7 0 0 1 5 12v-2\" /> <path d=\"M18.89 13.23A7 7 0 0 0 19 12v-2\" /> <path d=\"m2 2 20 20\" /> <path d=\"M9 9v3a3 3 0 0 0 5.12 2.12\" /> </svg>", "video": "<svg class=\"lucide lucide-video\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m16 13 5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5\" /> <rect x=\"2\" y=\"6\" width=\"14\" height=\"12\" rx=\"2\" /> </svg>", "video-off": "<svg class=\"lucide lucide-video-off\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M10.66 6H14a2 2 0 0 1 2 2v2.5l5.248-3.062A.5.5 0 0 1 22 7.87v8.196\" /> <path d=\"M16 16a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2\" /> <path d=\"m2 2 20 20\" /> </svg>", "maximize": "<svg class=\"lucide lucide-maximize\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M8 3H5a2 2 0 0 0-2 2v3\" /> <path d=\"M21 8V5a2 2 0 0 0-2-2h-3\" /> <path d=\"M3 16v3a2 2 0 0 0 2 2h3\" /> <path d=\"M16 21h3a2 2 0 0 0 2-2v-3\" /> </svg>", "switch-camera": "<svg class=\"lucide lucide-switch-camera\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M11 19H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h5\" /> <path d=\"M13 5h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-5\" /> <circle cx=\"12\" cy=\"12\" r=\"3\" /> <path d=\"m18 22-3-3 3-3\" /> <path d=\"m6 2 3 3-3 3\" /> </svg>", "folder-up": "<svg class=\"lucide lucide-folder-up\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z\" /> <path d=\"M12 10v6\" /> <path d=\"m9 13 3-3 3 3\" /> </svg>", "ellipsis": "<svg class=\"lucide lucide-ellipsis\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <circle cx=\"12\" cy=\"12\" r=\"1\" /> <circle cx=\"19\" cy=\"12\" r=\"1\" /> <circle cx=\"5\" cy=\"12\" r=\"1\" /> </svg>", "arrow-up-from-line": "<svg class=\"lucide lucide-arrow-up-from-line\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"m18 9-6-6-6 6\" /> <path d=\"M12 3v14\" /> <path d=\"M5 21h14\" /> </svg>", "play": "<svg class=\"lucide lucide-play\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z\" /> </svg>", "download": "<svg class=\"lucide lucide-download\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M12 15V3\" /> <path d=\"M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4\" /> <path d=\"m7 10 5 5 5-5\" /> </svg>", "send": "<svg class=\"lucide lucide-send\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M10.03 15.76a3 3 0 0 0-1.8-1.8l-5.71-2.08a1 1 0 0 1 .1-1.8l17-7a1 1 0 0 1 1.3 1.3l-7 17a1 1 0 0 1-1.86-.04z\" /> <path d=\"M20.7 3.3 9.34 14.66\" /> </svg>", "trash-2": "<svg class=\"lucide lucide-trash-2\" xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" > <path d=\"M10 11v6\" /> <path d=\"M14 11v6\" /> <path d=\"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6\" /> <path d=\"M3 6h18\" /> <path d=\"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2\" /> </svg>"}
function iconButton(id,label,fn,show=false){
 const b=button('',fn);b.innerHTML=icons[id];b.title=label;b.setAttribute('aria-label',label)
 if(show)b.append(el('span',label))
 return b
}
const q=id=>root?.getElementById(id)
function paintPhone(){
 if(!mobile()||!root)return
 const connected=ready(),rec=nowPlaying()
 const set=(id,t)=>{const x=q(id);if(x&&x.textContent!==t)x.textContent=t}
 set('pairLabel',remote()?.direct244()?'Controle':'Parear')
 set('connLabel',connected?'Conectado':pc?'Aguarde':'Conectar')
 set('liveLabel',live?'Parar':'Transmitir')
 q('broadcast').classList.toggle('active',live)
 set('state',live?'● AO VIVO':privateMode?'PRIVADO':camera?'LOCAL':'CÂMERA OFF')
 q('state').style.color=live?'#ff9f9f':'#fff'
 set('quality',(automatic?'Auto · ':'')+quality+'p')
 set('caption',rec?'● '+new Date(Date.now()-recTime).toISOString().slice(11,19):mode===2?'Só áudio':mode===1?(videoAudio?'Vídeo + som':'Sem som'):'Foto')
 const snap=q('snap');snap.setAttribute('aria-label',rec?'Parar gravação':['Tirar foto','Gravar vídeo','Gravar áudio'][mode])
 snap.className=rec?'stop':mode?'red':''
 root.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('sel',i===mode))
 const micOn=mode===1?(rec?micTrack?.enabled:videoAudio):sendAudio
 const mic=q('mic');mic.innerHTML=icons[micOn?'mic':'mic-off'];mic.setAttribute('aria-label',mode===1?'Som da gravação':'Som ao vivo')
 q('power').innerHTML=icons[camera?'video':'video-off']
 q('empty').hidden=!!camera;if(screen)screen.hidden=!camera
}
function hideSheet(){endTest247();if(q('sheet'))q('sheet').hidden=true}
function sheet(title,...items){
 const box=q('sheet'),line=el('div');line.className='row';line.append(el('h3',title),iconButton('x','Fechar painel',hideSheet))
 box.replaceChildren(line,...items);box.hidden=false;box.scrollTop=0
}
function opt(text,fn){const b=button(text,fn);b.className='item';return b}
function settings(){
 const levels=[0,480,720,1080].map(h=>opt(((!h&&automatic)||(!automatic&&quality===h)?'✓ ':'')+(h?h+'p · '+({480:'Ultra rápido',720:'Equilibrado',1080:'Alta qualidade'})[h]:'Automático'),async()=>{automatic=!h;quality=h||720;await tune(quality);settings();paintPhone()}))
 sheet('Transmissão',opt('Microfone · '+profiles247[profile247],audioMenu247),...levels,opt('Transmitir ao abrir a câmera · '+(autoLive?'Sim':'Não'),()=>{autoLive=!autoLive;settings()}),
 opt('Som ao vivo · '+(sendAudio?'Ativo':'Desativado'),async()=>{await voice(!sendAudio);settings()}),
 opt('Vídeo com áudio · '+(videoAudio?'Sim':'Não'),()=>{if(nowPlaying())return note('Use o microfone no visor.');videoAudio=!videoAudio;settings();paintPhone()}),
 opt('Diagnóstico da conexão',diagnostics))
}
function diagnostics(){
 sheet('Conexão',el('p',ready()?'Conexão WebRTC direta':remote()?.direct244()?'Controle pareado · conecte o Marks Connect':'Pareie o controle nos dois aparelhos.'),
 el('p','Resposta da rede (ida e volta) · '+(rtt===null?'aguardando dados':rtt+' ms')),
 el('p','Último envio · '+(speed?speed.toFixed(0)+' kB/s':'sem dados')),
 el('small','O tempo de rede não mede o atraso da imagem. Use a mesma rede ou o acesso pessoal do celular. Redes isoladas podem impedir a conexão.'),
 opt('Atualizar',async()=>{await metrics();diagnostics()}))
}
function more(){
 sheet('Mais opções',opt('Modo Professor',()=>{hideSheet();if(remote()?.direct244())remote().prof249();else note('Pareie o controle primeiro.')}),opt('Foto do celular',()=>{hideSheet();nativeCapture('image')}),opt('Vídeo do celular',()=>{hideSheet();nativeCapture('video')}),
 opt(light&&!light.released?'Liberar tela':'Manter tela ligada',async()=>{if(!navigator.wakeLock)throw Error('Indisponível neste aparelho.');if(light&&!light.released)await light.release();else light=await navigator.wakeLock.request('screen');more()}),
 opt('Qualidade da transmissão',settings),opt('Diagnóstico da conexão',diagnostics),
 opt(privateMode?'Sair do modo privado':'Modo privado · só no celular',async()=>{if(nowPlaying())throw Error('Pare a gravação primeiro.');privateMode=!privateMode;if(privateMode)await stopLive();hideSheet();paintPhone();note(privateMode?'Novas capturas ficam no celular.':'Envio automático ativado.')}),opt('Desconectar dispositivo',()=>{autoRetry=false;if(ready())signal({end:true});reset(true);hideSheet();remote().end246?.()}))
}
function showJobs(){
 sheet('Envios e capturas',el('small','A galeria é local. Salve os arquivos importantes antes de limpar o navegador.'),library,
 opt('Reenviar pendentes',()=>{for(const j of jobs.values())if(!j.sent&&!j.held){j.tries=0;j.next=0}pump();if(!ready())note('Conecte à Central primeiro.')}))
 paintJobs()
}
function phone(d){
 d.classList.add('phone246')
 const host=el('div');d.append(host);root=host.attachShadow({mode:'open'})
 root.innerHTML='<style>'+phoneCSS+'</style><main><header></header><section id="view"><div id="empty"></div><div class="row"><span class="badge" id="state"></span><span class="badge" id="quality"></span></div><div class="row bottom"></div></section><nav></nav><div class="capture"></div><footer></footer><section id="sheet" hidden></section></main>'
 const get=sel=>root.querySelector(sel)
 const pair=iconButton('scan-line','Parear',()=>{if(nowPlaying()||sending)throw Error('Finalize o envio ou a gravação antes de parear.');d.close();if(!document.querySelector('.mks-remote236[open]'))remote().open()},true)
 const conn=iconButton('monitor','Conectar',async()=>{if(ready())return diagnostics();if(pc)return note('Conexão em andamento…');if(!remote()?.direct244())return note('Toque em Parear e aguarde a conexão direta.');autoRetry=true;await connect()},true)
 const broadcast=iconButton('radio','Transmitir',async()=>{if(live){privateMode=true;await stopLive();note('Modo privado. As próximas capturas ficam no celular.')}else await transmit()},true)
 pair.lastChild.id='pairLabel';conn.lastChild.id='connLabel';broadcast.lastChild.id='liveLabel';broadcast.id='broadcast'
 get('header').append(pair,conn,broadcast,iconButton('settings-2','Configurações',settings),iconButton('x','Fechar',()=>{if(!(sending||nowPlaying())||confirm('Fechar e interromper a operação atual?'))d.close()}))
 screen.setAttribute('playsinline','');screen.setAttribute('webkit-playsinline','');const localView=q('view'),localVideo=screen
 function fitLocal255(){
 const w=localVideo.videoWidth,h=localVideo.videoHeight,a=angle255(w,h,phonePose252())
 const fit=w&&h&&localView.clientWidth&&localView.clientHeight?frameSize255(w,h,localView.clientWidth,localView.clientHeight,a):null
 localVideo.style.setProperty('width',fit?fit.width+'px':'100%','important')
 localVideo.style.setProperty('height',fit?fit.height+'px':'100%','important')
 localVideo.style.setProperty('transform','translate(-50%,-50%) rotate('+a+'deg)','important')
 }
 localVideo.onresize=()=>{fitLocal255();if(live&&ready())signal({pose252:phonePose252()})};localVideo.onloadedmetadata=fitLocal255
 localView.prepend(localVideo);const localObserver=new ResizeObserver(fitLocal255);localObserver.observe(localView)
 const localRotate=()=>requestAnimationFrame(fitLocal255)
 window.addEventListener('orientationchange',localRotate);window.screen.orientation?.addEventListener?.('change',localRotate)
 d.addEventListener('close',()=>{localObserver.disconnect();window.removeEventListener('orientationchange',localRotate);window.screen.orientation?.removeEventListener?.('change',localRotate)},{once:true})
 q('empty').append(iconButton('camera','Ligar câmera',()=>useCamera(front),true))
 const mic=iconButton('mic-off','Microfone',async()=>{
 if(mode===1){
 if(nowPlaying()){if(!micTrack)throw Error('Ative o áudio antes de iniciar a gravação.');micTrack.enabled=!micTrack.enabled;note(micTrack.enabled?'Gravação com som':'Gravação silenciada')}
 else videoAudio=!videoAudio
 }else await voice(!sendAudio)
 paintPhone()
 });mic.id='mic'
 const power=iconButton('video','Ligar ou desligar câmera',()=>camera?stopCamera():useCamera(front));power.id='power'
 const caption=el('b');caption.id='caption'
 get('.bottom').append(mic,power,caption,iconButton('maximize','Ampliar visor',()=>q('view').classList.toggle('zoom')),iconButton('switch-camera','Trocar câmera',()=>useCamera(!front)))
 for(const [i,name] of ['Foto','Vídeo','Áudio'].entries())get('nav').append(button(name,()=>{if(nowPlaying())return note('Finalize a gravação.');mode=i;paintPhone()}))
 const snap=button('',async()=>{
 if(nowPlaying()){recorder.stop();note('Finalizando gravação…');return}
 if(mode===0)await photo();else await record(mode===2)
 });snap.id='snap';snap.append(el('span'))
 const picker=el('input');picker.type='file';picker.multiple=true;picker.hidden=true;picker.onchange=()=>{const fs=[...picker.files];picker.value='';if(fs.length)deliver(fs,true).catch(e=>note(explain(e)))}
 const browse=()=>picker.click()
 get('.capture').append(iconButton('folder-up','Enviar arquivos',browse),snap,iconButton('ellipsis','Mais opções',more))
 const jobsBtn=iconButton('arrow-up-from-line','Envios',showJobs,true),count=el('em','0');count.id='count';jobsBtn.append(count)
 get('footer').append(iconButton('folder-up','Arquivos',browse,true),jobsBtn,iconButton('ellipsis','Mais',more,true),picker)
 get('main').append(status);status.id='toast';status.hidden=true
 library=el('section');paintPhone();paintJobs();restore()
}
const phoneCSS="\n*{box-sizing:border-box}body{margin:0;color:#f5f9ff;background:#dae4ef;font:14px system-ui;display:grid;place-items:center;height:100dvh}main{width:min(100%,438px);height:min(100dvh,880px);background:#0a192b;display:flex;flex-direction:column;position:relative;overflow:hidden;padding:max(8px,env(safe-area-inset-top)) 0 max(10px,env(safe-area-inset-bottom))}button{background:none;border:0;color:inherit;cursor:pointer;font:inherit;display:inline-flex;justify-content:center;align-items:center;gap:6px;min-height:42px;min-width:42px;border-radius:14px}button:active{opacity:.65}svg{width:22px;height:22px;stroke-width:1.8;flex:none}header,footer,nav,.row,.capture{display:flex;align-items:center}header{padding:3px 12px 11px 18px;gap:7px}header strong{font-size:18px;letter-spacing:-.65px;margin-right:auto}strong span,.mint{color:#55e4cb}header>svg{color:#55e4cb;width:26px;height:26px}header button{background:#1b2d44;border-radius:50%}\n#view{position:relative;flex:1;min-height:0;overflow:hidden;border-radius:18px;margin:0 10px;background:repeating-linear-gradient(98deg,#ba8c62 0px,#c7996f 5px,#bf946d 7px,#cfaa83 46px);isolation:isolate}\n#view:after{content:\"\";position:absolute;inset:0;pointer-events:none;background:linear-gradient(#07132275,transparent 24%,transparent 77%,#06162799);z-index:-1}\n.row{justify-content:space-between;padding:14px}.badge{display:flex;align-items:center;gap:7px;background:#09192be8;color:white;font-size:12px;border-radius:20px;padding:8px 12px;font-weight:600}.badge svg{width:16px;height:16px}.dot{width:8px;height:8px;border-radius:50%;background:#ff535b}.bottom{position:absolute;bottom:0;width:100%;color:white;font-size:12px}.bottom button{background:#0c192bc9;border-radius:50%}\n#focus{position:absolute;inset:35% 33%;border:2px solid #eeb92a;border-radius:14px;mask:linear-gradient(#000 0 0) center/100% 100%,linear-gradient(#000 0 0) center/63% 100%,linear-gradient(#000 0 0) center/100% 63%;mask-composite:subtract}\nnav,.capture,footer{justify-content:space-evenly}nav{margin:8px 12px 2px;color:#aec1d6;font-weight:600}nav button{padding:0 16px}nav .sel{color:#65ead5;background:#19394a}.capture{padding:9px 0 15px}.capture button{width:50px;height:50px;border-radius:50%;background:#1d324a}#snap{width:74px;height:74px;background:transparent;border:3px solid white}#snap span{width:60px;height:60px;background:white;border-radius:50%}footer{border-top:1px solid #283a50;margin:0 12px;padding-top:7px;justify-content:space-between}footer button{font-size:13px;padding:0 9px;font-weight:600}footer svg{width:18px}#live{background:#53e4c8;color:#082c31;padding:0 15px}em{font:600 11px system-ui;padding:2px 6px;background:#28435e;border-radius:9px}\n#sheet{position:absolute;inset:auto 0 0;max-height:87%;overflow:auto;background:#12263e;padding:12px 20px 26px;border-radius:24px 24px 0 0;box-shadow:0 0 0 120vh #020b1899;z-index:4}#sheet .row{padding:7px 0}#sheet .item{padding:15px 0;border-top:1px solid #ffffff16;display:flex;align-items:center;gap:12px}#sheet .item div{flex:1}small{color:#afc5da;display:block;margin-top:4px}#sheet h3{margin:0;font-size:18px}#sheet .item>svg{color:#63e6cc}.meter{background:#314962;height:4px;margin-top:8px;border-radius:4px;overflow:hidden}.meter div{background:#50dfc6;height:100%}#toast{position:absolute;bottom:34%;align-self:center;border-radius:18px;background:#08192bec;padding:10px 16px;z-index:6;max-width:86%;text-align:center}#start{display:none}main.closed>*{display:none!important}main.closed #start{display:flex!important;margin:auto}\n@media(min-width:500px) and (min-height:600px){main{border-radius:28px;box-shadow:0 16px 45px #12345833}}\n@media(orientation:landscape) and (max-height:599px){main{width:100%;max-width:none;display:grid;grid-template-columns:1fr 240px;grid-template-rows:auto 1fr auto auto}#view{grid-area:1/1/5/2}header{padding:4px}header strong{font-size:15px}header>svg{display:none}nav button{padding:0 8px}footer{flex-wrap:wrap}#sheet{left:auto;width:360px}#toast{left:12px}#paper{padding-top:26px}.capture{padding:4px 0}}\n\n\nheader{justify-content:space-evenly;gap:3px;padding:1px 8px 10px}header button{background:transparent;flex-direction:column;font-size:11px;gap:4px;border-radius:12px;font-weight:600;min-height:55px;flex:1}header button:nth-child(n+4){flex:0;background:#182c43;min-height:40px;min-width:40px;border-radius:50%}header #broadcast{background:#50e2c6;color:#082a34;flex:1.24}header #broadcast.active{background:#fa5662;color:white}header .ok{color:#58e7ca}header button svg{width:23px;height:23px}#caption{font-size:11px;max-width:84px;text-align:center}footer{justify-content:space-around}#view.off #paper,#view.off #pen,#view.off #focus{display:none}#view.off{background:#132941}#view.off:before{content:'C\u00e2mera desligada';position:absolute;top:45%;width:100%;text-align:center}#view.zoom{position:absolute;inset:0;z-index:2;margin:0}.bottom{gap:4px}#sheet .item{width:100%;justify-content:flex-start}#view .badge{font-size:11px}#sheet{padding-bottom:25px}#sheet .item svg{flex:none}#sheet small{font-size:12px}\n@media(max-width:365px){header button:nth-child(n+4){min-width:33px;min-height:33px}footer button{padding:0 3px}header button{font-size:10px}}\n@media(orientation:landscape) and (max-height:599px){main{grid-template-columns:1fr 308px}header{padding:1px}header button:nth-child(n+4){min-width:32px;min-height:32px}footer button{padding:0 3px}#view{min-width:0}.bottom{padding:8px}}\n\n:host{display:block;width:100%;height:100%;font:14px system-ui;color:white}main{height:100%;width:100%;max-height:none;border-radius:0}#view{background:#112841;isolation:isolate}#view video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;z-index:-2;background:#071321}#view:after{pointer-events:none}\n#empty{position:absolute;inset:36% 0 auto;text-align:center}#empty button{flex-direction:column;background:#20364f;padding:13px 22px}#snap.red span{background:#ff535b}#snap.stop span{width:29px;height:29px;border-radius:7px;background:#ff535b}\n#state{font-weight:700}#sheet .item{border-radius:0;text-align:left}article{display:flex;align-items:center;border-bottom:1px solid #38506a;padding:10px 0}article div:first-child{min-width:0;flex:1;overflow-wrap:anywhere}article .ops{display:grid;grid-template-columns:repeat(2,40px)}progress{height:6px;width:100%;accent-color:#55e4cb}#toast{bottom:31%;margin:0;pointer-events:none;left:50%;transform:translateX(-50%);width:max-content;max-width:90%;font-size:13px}#sheet{padding-bottom:max(20px,env(safe-area-inset-bottom))}#view.zoom{z-index:2}button{touch-action:manipulation}nav{margin:4px 6px}.capture{padding:4px 0 8px}\n@media(max-width:380px){header button{font-size:10px;min-width:30px}#caption{max-width:58px}footer{margin:0 5px}}\n@media(orientation:landscape) and (max-height:599px){main{grid-template-rows:auto 1fr auto auto}#view.zoom{grid-area:1/1/-1/-1}#sheet{max-height:96%}#toast{left:50%}}\n#view,#view.zoom{isolation:isolate}#view video,#view.zoom video{z-index:0!important;object-fit:contain!important;position:absolute!important;inset:auto!important;top:50%!important;left:50%!important;transform:translate(-50%,-50%);width:100%;height:100%;max-width:none!important;max-height:none!important}#view video[hidden]{display:none!important}#view:after{z-index:1;pointer-events:none}#view .row{position:relative;z-index:2}#view .bottom{position:absolute;bottom:0}#empty{z-index:3}"

function open(){
 if(panel?.open)return
 clearInterval(watch);const d=panel=el('dialog'),header=el('header'),tools=el('div')
 d.className='connect244';status=el('p');screen=el('video');screen.playsInline=true;screen.autoplay=true;screen.defaultMuted=true;screen.muted=true;library=el('section')
 header.append(el('strong','Marks Connect'),button('Fechar',()=>{if(!(sending||recorder?.state==='recording')||confirm('Encerrar e interromper a transferência ou gravação?'))d.close()}))
 tools.append(button('Parear controle',()=>{if(mobile()&&document.querySelector('.mks-remote236[open]')){d.close();return}remote().open()}))
 if(mobile())phone(d)
 else{
 const badge=el('strong','Aguardando conexão');badge.className='feed246';header.prepend(badge)
 screen.volume=.35
 const hotkey=e=>{if((document.fullscreenElement===screen||document.fullscreenElement?.contains(screen)||panel?.classList.contains('wide252'))&&e.key.toLowerCase()==='m'&&!e.repeat){e.preventDefault();silence247()}}
 document.addEventListener('keydown',hotkey);d.addEventListener('close',()=>document.removeEventListener('keydown',hotkey),{once:true})
 front249(d,header,tools)
 }
  d.oncancel=e=>{if((sending||recorder?.state==='recording')&&!confirm('Encerrar e interromper a transferência ou gravação?'))e.preventDefault()}
 status.setAttribute('role','status');document.body.append(d);d.showModal()
 if(!mobile())note('Aguardando o celular. Use o controle remoto pareado na mesma rede.')
 refresh().catch(e=>note(e.message))
 watch=setInterval(()=>{
 if(pc&&!remote().direct244())reset()
 if(mobile()){
 if(autoRetry&&!pc&&remote()?.direct244()&&Date.now()>=retryTime)connect().catch(e=>{reset();note(explain(e))})
 paintPhone();pump()
 }else{liveState();if(screenVideo&&!paused){
 if(screen.paused&&screen.muted)playRemote()
 const frames=screen.getVideoPlaybackQuality?.().totalVideoFrames
 const value=typeof frames==='number'&&frames>0?frames:screen.currentTime
 if(screen.videoWidth&&screen.readyState>=2&&((screen.requestVideoFrameCallback&&lastVideoFrame256&&Date.now()-lastVideoFrame256<2500)||(!screen.requestVideoFrameCallback&&value!==lastTime255))){lastTime255=value;newFrame249=Date.now();recovery255=0}
 else if(ready()&&newFrame249&&Date.now()-newFrame249>4500&&recovery255<2){recovery255++;newFrame249=Date.now();signal({recover249:true,restart256:recovery255===2||!!pose252?.portrait});playRemote();note('Aguardando vídeo. Tentando recuperar a imagem…')}
 }}
 metrics().catch(()=>{})
 },1000)
 d.onclose=()=>{if(panel!==d){d.remove();return}clearInterval(watch);light?.release();if(pc&&remote().direct244())signal({end:true});reset(true);root=null;freeUrls();picked.clear();d.remove()}
}
async function diagnose(){
 const d=el('dialog'),h=health249
 d.className='connect244';d.style.width='min(420px,94vw)'
 d.append(el('h3','Diagnóstico · Marks Connect'))
 for(const item of ['Controle · '+(remote().direct244()?'Direto':'Sem conexão direta'),'Canal de mídia · '+(ready()?'Conectado':'Desconectado'),'Latência · '+(rtt==null?'Indisponível':rtt+' ms · '+(rtt<80?'Boa':rtt<180?'Moderada':'Alta')),'Câmera · '+(h?.camera||'Sem dados')+' · '+(h?.size||'—'),'Vídeo recebido · '+(screenVideo&&screen.videoWidth?screen.videoWidth+' × '+screen.videoHeight:'Sem imagem'),'Som ao vivo · '+(!h?'Sem dados':h.mic?'Ativo':'Desativado'),'Envios pendentes · '+(h?.queue??'—')])d.append(el('p',item))
 d.append(button('Fechar',()=>d.close()));d.onclose=()=>d.remove();document.body.append(d);d.showModal()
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
.connect244.phone246{width:100vw!important;height:100dvh!important;max-width:none!important;max-height:none!important;border:0!important;padding:0!important;margin:0!important;border-radius:0!important;overflow:hidden!important}.connect244.phone246>div{display:block;width:100%;height:100%}.feed246{font-size:13px}.connect244 .receipt{padding:10px 0;border-bottom:1px solid #dce6ee}.connect244 .receipt img{width:60px;height:48px;object-fit:cover;border-radius:6px}

dialog.connect244.desk249{width:min(1160px,97vw);max-height:96dvh;max-width:97vw;padding:0;background:#f6f9fc;color:#173652;font:14px/1.4 system-ui;overflow:auto}
.desk249 *{box-sizing:border-box}.desk249 svg{width:18px;height:18px;flex:none;vertical-align:middle}
.desk249 button{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:36px;padding:6px 9px;font:600 13px system-ui;background:transparent;color:inherit;border:0;white-space:nowrap}
.desk249 button:hover{background:#dceaf6}.desk249 div{flex-wrap:nowrap}
.desk249 header{background:linear-gradient(110deg,#0c2946,#174765);color:white;padding:12px 17px;justify-content:start;flex-wrap:nowrap}
.desk249 header strong:first-child{display:flex;align-items:center;gap:9px}.desk249 header strong:first-child svg{color:#70e2d2;width:25px;height:25px}.desk249 header .feed246{margin-right:auto;background:#ffffff16;border-radius:20px;font-size:12px;padding:5px 10px}
.desk249 header button:hover,.desk249 .box249 button:hover{background:#ffffff25}
.desk249 .actions249{background:white;border-bottom:1px solid #dce6ef;gap:4px;padding:9px 14px;overflow:auto}
.desk249 .tray249{margin-left:auto}.desk249 .tray249 button{border:1px solid #dae6ef}.desk249 .tray249 button:last-child{background:#08796b;color:white}
.desk249 .box249{display:block;margin:14px 17px 0;position:relative;height:clamp(210px,42dvh,500px);overflow:hidden;border-radius:13px;background:#0b2035}
.desk249 .box249 video{display:block;margin:0;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);object-fit:contain;width:100%;height:100%;background:transparent}

.desk249 .box249{height:min(62dvh,calc(52vw));width:min(calc(100% - 34px),calc(62dvh * var(--ratio252,1.778)));margin:12px auto 0;background:#050709}
.desk249.portrait252 .box249{height:min(66dvh,115vw);width:min(calc(100% - 24px),calc(66dvh * var(--ratio252)))}
@media(min-width:880px){
 dialog.connect244.desk249.portrait252[open]:not(.wide252){display:grid;grid-template-columns:minmax(0,42%) minmax(0,1fr);grid-template-rows:auto auto auto auto auto;align-items:start}
 .desk249.portrait252> *{grid-column:1/-1;min-width:0}
 .desk249.portrait252>.box249{grid-column:1;grid-row:3;height:65dvh;width:min(calc(100% - 20px),calc(65dvh * var(--ratio252)))}
 .desk249.portrait252 .gallery249:not(.rows249){grid-template-columns:repeat(2,minmax(0,1fr))}
 .desk249.portrait252>.box249+*+*+*{grid-column:2;grid-row:3;max-height:65dvh;overflow:auto;margin-top:12px}
}
dialog.connect244.desk249.wide252[open]{position:fixed;inset:0;width:100vw;max-width:none;height:100dvh;max-height:none;border:0;border-radius:0;margin:0;overflow:hidden;background:black}
.desk249.wide252>*:not(.box249){display:none!important}
.desk249 .box249:fullscreen,.desk249.wide252 .box249{width:100vw!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;border-radius:0;background:black}
.desk249 .box249 video{max-height:none!important;max-width:none!important;border-radius:0}
.desk249 .box249 button:is(.exit252,.expand252){top:auto;bottom:12px;right:12px}
.desk249 .box249 .exit252,.desk249.wide252 .box249 .expand252,.desk249 .box249:fullscreen .expand252{display:none}
.desk249.wide252 .box249 .exit252,.desk249 .box249:fullscreen .exit252{display:inline-flex}

.desk249 .box249 button,.desk249 .air249{position:absolute;top:12px;right:12px;background:#07192cbf;color:white}
.desk249 .air249{left:12px;right:auto;padding:7px 10px;letter-spacing:.6px;border-radius:7px;font-weight:700}
.desk249 .under249{margin:0 17px;justify-content:space-between;min-height:47px;flex-wrap:wrap;color:#476781}
.desk249 .under249 label{display:flex;gap:8px;align-items:center;font-size:12px;flex:none;margin-left:auto}.desk249 input{accent-color:#08796b}
.desk249>p{margin:0 17px;font-size:12px;overflow-wrap:anywhere}.desk249 section{display:block;margin:8px 17px 16px;border-top:1px solid #d9e4ef;padding-top:6px}
.desk249 .gallery249{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;align-items:start;max-height:46dvh;overflow:auto;padding:3px;scrollbar-gutter:stable}
.desk249 .file249{border-radius:13px;padding:8px;background:white;border:1px solid #d8e3ed;position:relative;min-width:0}
.desk249 .new249{border-color:#13a691;box-shadow:0 0 0 1px #13a691}.desk249 .file249:has(input:checked){background:#eaf5ff;border-color:#1683bd}
.desk249 .thumb249{overflow:hidden;position:relative;width:100%;height:104px;padding:0;background:#d9ebf6;color:#19688a}
.desk249 .thumb249 :is(img,video){width:100%;height:100%;margin:0;object-fit:cover;border-radius:0}
.desk249 .thumb249 svg{position:absolute;width:38px;height:38px}.desk249 .thumb249 svg:has(+video){background:#092540ac;padding:8px;border-radius:50%;color:white}
.desk249 .thumb249 b,.desk249 .dur249{position:absolute;top:6px;right:6px;color:white;background:#08796b;padding:4px 7px;border-radius:6px;font-size:10px}.desk249 .dur249{top:auto;bottom:6px;background:#102a43cc}
.desk249 .file249 input{position:absolute;top:15px;left:15px;width:18px;height:18px;margin:0}.desk249 .file249 strong,.desk249 .file249>small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px}
.desk249 .file249>small{font-size:11px;color:#52708d}.desk249 .file249>div{justify-content:space-between}
.desk249 .file249 .ops249{flex-wrap:wrap;gap:2px}.desk249 .ops249 button{font-size:12px;padding:4px;min-height:30px}
.desk249 .gallery249.rows249{grid-template-columns:1fr}.desk249 .rows249 article{display:grid;grid-template-columns:120px minmax(0,1fr);column-gap:10px}.desk249 .rows249 .thumb249{grid-row:span 2;height:64px}.desk249 .rows249 .ops249{grid-column:1/-1}
.desk249 [hidden]{display:none!important}.desk249 .bar249{flex-wrap:wrap;margin:4px 0 8px}.desk249 .bar249 strong{font-size:16px}.desk249 .bar249 small{margin-left:auto}
@media(max-width:960px){.desk249 .gallery249{grid-template-columns:repeat(3,minmax(0,1fr))}.desk249 .actions249>button span{display:none}}
@media(max-width:700px){.desk249 .gallery249{grid-template-columns:repeat(2,minmax(0,1fr))}.desk249 header{font-size:16px;padding:7px;gap:2px}.desk249 .tray249 span{display:none}.desk249 header .feed246{font-size:10px;padding:3px}.desk249 button{padding:5px}.desk249 .actions249{padding:6px}.desk249 .under249 label{flex-wrap:wrap}.desk249 .under249 label input{max-width:70px}}

/* V255: keep the rotated video rectangle inside the actual visible area. */
.desk249 .box249{padding:0!important;border:0!important;min-width:0!important;min-height:0!important}
.desk249 .box249 video{position:absolute!important;inset:auto!important;left:50%!important;top:50%!important;object-fit:contain!important;max-width:none!important;max-height:none!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;display:block!important;visibility:visible!important;opacity:1!important;z-index:0}
.desk249 .box249 button,.desk249 .air249{z-index:2}
dialog.connect244.desk249.wide252[open]{padding:0!important}
.desk249 .box249:fullscreen,.desk249.wide252 .box249{position:fixed!important;inset:0!important;width:100%!important;height:100%!important;max-width:none!important;max-height:none!important;margin:0!important;padding:0!important;border:0!important}
.desk249 .thumb249 img,.connect244 .receipt img{object-fit:contain!important}
dialog.connect244.preview255.photo255[open]{width:min(1050px,96vw);display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:8px;overflow:hidden}
.preview255.photo255 img{display:block;width:100%!important;height:auto;max-width:100%!important;max-height:70dvh!important;object-fit:contain!important;margin:auto!important}
.preview255-actions{justify-content:center}
dialog.connect244.preview255.photo255.preview255-full[open]{position:fixed;inset:0;width:100vw!important;height:100dvh!important;max-width:none!important;max-height:none!important;margin:0!important;padding:8px!important;border-radius:0;background:#050709;color:white}
.preview255.photo255.preview255-full img{height:100%!important;max-height:100%!important;min-height:0}

.desk249 .frame256{position:absolute!important;left:50%!important;top:50%!important;transform:translate(-50%,-50%);max-width:none!important;max-height:none!important;border:0!important;margin:0!important;background:#050709;z-index:1;object-fit:contain}
.desk249 .frame256[hidden]{display:none!important}
.desk249 .box249 .fill256{right:52px;top:12px;min-height:36px}
.desk249 .box249 video{background:#050709}
`;document.head.append(style)
})()

/*ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/
