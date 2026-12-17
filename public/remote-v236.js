(()=>{'use strict';if(window.mksRemote236)return;
const isMobile=()=>!!document.querySelector('#home126'),E=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const B=(text,fn,cls)=>{const b=E('button',text,cls);b.type='button';b.onclick=()=>Promise.resolve().then(fn).catch(e=>message(e.message||String(e)));return b;};
const api=body=>{const a=window.mksAulaAdapter225;if(!a?.remote236)throw Error('Aguarde o carregamento do aplicativo.');return a.remote236(body);};
let dialog,content,summary,status,controls,choices,session=null,loop=0,flight=false,ack='',outcome='',success=false,connected=false,pending=null,deviceName='',snapshot=null,busy=false,waitId='',waitUntil=0,online=false,choiceStamp='',pollCount=0;
const message=t=>{if(status)status.textContent=t;};
const stopLoop=()=>{clearTimeout(loop);loop=0;};
const schedule=ms=>{stopLoop();if(session)loop=setTimeout(poll,ms);};
async function end(){
 const old=session;session=null;stopLoop();connected=false;online=false;pending=null;snapshot=null;busy=false;waitId='';ack='';outcome='';success=false;
 if(old)try{await api({...old,op:isMobile()?'disconnect':'end'});}catch(e){message('Sessão encerrada neste dispositivo; a autorização remota expira automaticamente. '+e.message);}
 if(dialog?.open)render();
}
async function poll(){
 if(!session||flight)return;const s=session;flight=true;
 try{
  if(isMobile()){
   if(!dialog?.open)return;
   const j=await api({...s,op:'status'});if(session!==s)return;
   connected=j.approved;online=j.online;snapshot=j.state;
   if(waitId&&snapshot?.ack===waitId){message(snapshot.success?'Comando confirmado pela Central.':snapshot.result||'Comando não executado.');waitId='';busy=false;}
   if(waitId&&Date.now()>waitUntil){waitId='';busy=false;message('Confirmação não recebida. Confira a tela antes de repetir.');}
   paintMobile();
  }else{
   const state={...(window.mksRemoteContext237?.state()||window.mksAula225?.remoteState236()),ack,result:outcome,success};
   const j=await api({...s,op:'poll',state});if(session!==s)return;
   connected=j.connected;online=true;pending=j.pending;deviceName=j.name;paintCentral();
   if(j.command&&j.command.id!==ack){ack=j.command.id;success=false;outcome='';try{await (window.mksRemoteContext237?window.mksRemoteContext237.command(j.command):window.mksAula225.remoteCommand236(j.command));success=true;outcome='Comando executado';}catch(e){outcome=e.message||String(e);}if(session!==s)return;paintCentral();}
  }
 }catch(e){if(session!==s)return;online=false;message(e.message||String(e));if(e.status===410||/Sessão encerrada ou expirada/.test(e.message)){session=null;connected=false;busy=false;waitId='';if(dialog?.open)render();return;}if(isMobile())paintMobile();else paintCentral();}
 finally{flight=false;if(session===s&&(!isMobile()||dialog?.open))schedule(connected?(isMobile()?1500:1100):2400);else if(session&&session!==s)schedule(300);}
}
function open(){if(dialog?.open)return;dialog=E('dialog',null,'mks-remote236');const header=E('header');header.append(E('strong','Controle Remoto'),B('×',()=>dialog.close(),'remote-close236'));content=E('main');dialog.append(header,content);document.body.append(dialog);
 dialog.addEventListener('close',()=>{dialog.remove();dialog=null;content=null;status=null;summary=null;controls=null;choices=null;if(isMobile())stopLoop();});
 render();dialog.showModal();if(session)schedule(10);
}
function render(){if(!dialog)return;content.replaceChildren();summary=E('div',null,'remote-summary236');status=E('p','','remote-status236');status.setAttribute('role','status');controls=E('div');choices=E('div');choiceStamp='';content.append(summary,status,controls,choices);if(isMobile())renderMobile();else renderCentral();}
function renderCentral(){
 if(!session){summary.append(E('h3','Controlar esta Central pelo celular'),E('p','Ative uma sessão temporária e autorize o iPhone com o código abaixo. A sessão dura até duas horas.'));controls.append(B('Ativar controle remoto',async()=>{if(busy)return;busy=true;try{const j=await api({op:'create',state:(window.mksRemoteContext237?.state()||window.mksAula225?.remoteState236())});session={code:j.code,secret:j.secret};ack='';outcome='';success=false;online=true;render();schedule(0);}finally{busy=false;}},'remote-primary236'));return;}
 paintCentral();controls.append(B('Fechar janela e manter controle',()=>dialog.close()),B('Encerrar controle',end,'remote-danger236'));
}
function paintCentral(){if(!dialog?.open||!summary||!session)return;summary.replaceChildren(E('h3',connected?'Dispositivo conectado':'Código de pareamento'),E('strong',session.code.toUpperCase().match(/.{1,4}/g).join(' - '),'remote-code236'),E('p',connected?deviceName:'No iPhone, abra Controle Remoto e informe este código.'),E('small',online?'Central disponível':'Conexão interrompida — não execute comandos até reconectar.'));
 if(pending&&!connected){const p=pending;summary.append(E('p','Solicitação de: '+p.name),B('Autorizar dispositivo',async()=>{await api({...session,op:'approve',device:p.device});pending=null;connected=true;deviceName=p.name;paintCentral();schedule(0);},'remote-primary236'));}
 if(outcome)message((success?'✓ ':'')+outcome);
}
let panelKey237='',home237=false,search237='',grade237='',subject237='',filterStamp237='',mediaSelect237=false;
const moduleIcons237={agenda:'calendar',birthdays:'cake',notes:'note',activities:'folder',questions:'book',audio:'headphones',video:'video',bingo:'grid',performance:'chart',documents:'file',editor:'note',keys:'check',skills:'target',schedule:'clock',images:'image',maps:'grid',aula:'monitor',mount:'folder',organize:'list',plan:'calendar',whiteboard:'board',draw:'shuffle',classes:'users',weekly:'calendar'};
const paths237={calendar:'M3 5h18v16H3zM7 3v5m10-5v5M3 10h18M7 14h4m2 0h4m-10 4h4',cake:'M4 14h16v7H4zM5 14v-4h14v4M8 10V7m4 3V5m4 5V7',note:'M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5',folder:'M3 7V5h7l2 3h9v12H3z',book:'M12 5C8 3 5 3 3 4v16c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1v16',headphones:'M3 13v-1a9 9 0 0 1 18 0v1M3 13h4v8H3zm14 0h4v8h-4z',video:'M3 6h13v12H3zm13 4 5-3v10l-5-3',grid:'M3 3h18v18H3zm6 0v18m6-18v18M3 9h18M3 15h18',chart:'M4 20h16M7 17V9m5 8V4m5 13v-5',file:'M5 3h10l4 4v14H5zm3 9h8m-8 4h8M15 3v5h4',check:'M5 3h14v18H5zm3 9 3 3 5-6',target:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18zm0 5a4 4 0 1 0 0 8 4 4 0 1 0 0-8z',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18zm0 4v5l4 2',image:'M3 4h18v16H3zm2 13 5-5 4 4 3-3 3 4M7 8h1',monitor:'M3 4h18v13H3zm9 13v4m-5 0h10',list:'M4 6h2m3 0h11M4 12h2m3 0h11M4 18h2m3 0h11',board:'M3 4h18v15H3zm5 17 4-2 4 2',shuffle:'M3 7h4l10 10h4m-4-4 4 4-4 4M3 17h4l10-10h4m-4-4 4 4-4 4',users:'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-6 9v-3a6 6 0 0 1 12 0v3m2-16a4 4 0 0 1 0 8m1 2c3 1 3 3 3 6'};
function icon237(name){const n=document.createElementNS('http://www.w3.org/2000/svg','svg');n.setAttribute('viewBox','0 0 24 24');n.setAttribute('fill','none');n.setAttribute('stroke','currentColor');n.setAttribute('stroke-width','1.8');n.setAttribute('stroke-linecap','round');n.setAttribute('stroke-linejoin','round');n.setAttribute('aria-hidden','true');const p=document.createElementNS(n.namespaceURI,'path');p.setAttribute('d',paths237[name]||paths237.note);n.append(p);return n;}
function renderMobile(){
 panelKey237='';home237=false;choiceStamp='';filterStamp237='';search237='';grade237='';subject237='';
 if(!session){summary.append(E('h3','Conectar ao Chromebook'),E('p','Ative Controle Remoto na Central e informe o código.'));const input=E('input');input.placeholder='XXXX-XXXX-XXXX';input.autocapitalize='characters';input.maxLength=18;input.setAttribute('aria-label','Código de pareamento');controls.append(input,B('Conectar',async()=>{if(busy)return;const code=input.value.toLowerCase().replace(/[^a-f0-9]/g,'');if(code.length!==12)throw Error('Digite os 12 caracteres do código.');busy=true;try{const j=await api({op:'pair',code});session={code};connected=j.approved;online=true;render();schedule(0);}finally{busy=false;}},'remote-primary236'));return;}
 paintMobile();
}
const formatTime237=n=>Math.floor((n||0)/60)+':'+String(Math.floor((n||0)%60)).padStart(2,'0');
function commandGrid237(items){const grid=E('div',null,'remote-grid236');for(const [label,cmd,arg={},color='nav'] of items){const b=B(label,()=>send(cmd,arg),'remote-tool236 '+color);b.dataset.cmd=cmd;grid.append(b);}return grid;}
function menu237(s){const grid=E('div',null,'remote-menu237');for(const r of s?.menu||[]){const b=B('',()=>{home237=false;panelKey237='';return send('module',{module:r.id});},'remote-card237');b.dataset.cmd='module';b.dataset.tone=['audio','video','draw','bingo'].includes(r.id)?'purple':['agenda','plan','schedule','documents'].includes(r.id)?'amber':['classes','birthdays'].includes(r.id)?'rose':['keys','performance'].includes(r.id)?'green':'blue';b.append(icon237(moduleIcons237[r.id]),E('span',r.title));grid.append(b);}controls.append(grid);}
function aulaPanel237(s){const cat=[['Roteiros','route'],['Atividades','activities'],['Questões','questions'],['Gabaritos','keys'],['Áudios','audio'],['Vídeos','video'],['Favoritos','favorite'],['Recentes','recent'],['Atividades da semana','weekly']];const grid=E('div',null,'remote-menu237');
 for(const [l,k] of cat){const b=B('',()=>send('browse',{kind:k}),'remote-card237');b.dataset.cmd='browse';b.append(icon237(moduleIcons237[k]||'list'),E('span',l));grid.append(b);}
 controls.append(E('h3',s.active?'Trocar ou combinar material':'Escolher recurso do Modo Aula'),grid);
 if(!s.active){controls.append(commandGrid237([['Quadro branco','board']]));return;}
 const p=commandGrid237([['‹ Etapa','stepPrev'],['Etapa ›','stepNext'],['‹ Página','prev'],['Página ›','next'],['Próx. questão','nextQuestion'],['− Zoom','minus'],['+ Zoom','plus'],['Ajustar largura','width'],['Página inteira','page'],['← Mover','pan',{x:-1,y:0}],['Mover →','pan',{x:1,y:0}],['↑ Mover','pan',{x:0,y:-1}],['↓ Mover','pan',{x:0,y:1}],['Mão','hand'],['Caneta','pen',{},'draw'],['Marca-texto','highlight',{},'draw'],['Borracha','erase',{},'draw'],['Limpar marcas','clear',{},'draw'],['Revelar parte','reveal',{},'green'],['Resposta','answer',{},'green'],['Gabarito','keys',{},'green'],['Cortina','curtain',{},'draw'],['Quadro branco','board',{},'draw'],['Material maior','docWide'],['Mídia maior','mediaWide'],['Dividir tela','split'],['Disposição','layout'],['−10 s','back10',{},'green'],['▶ / II','play',{},'green'],['+10 s','next10',{},'green'],['Sair tela cheia','full']]);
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
function nativePanel237(s){if(s.searchable){const input=E('input');input.type='search';input.placeholder='Pesquisar na janela da Central';const b=B('Pesquisar',()=>send('nativeSearch',{query:input.value}));controls.append(input,b);}const wrap=E('div',null,'remote-native237');for(const a of s.actions||[]){const b=B(a.detail?a.detail+' — '+a.title:a.title,()=>send('native',{item:a.id}));b.dataset.cmd='native';wrap.append(b);}if(!wrap.children.length)wrap.append(E('p','Esta janela ainda não possui comandos específicos. Utilize Voltar para escolher outro recurso.'));controls.append(wrap);}
function updateDisabled237(){if(!controls||!choices)return;for(const b of [...controls.querySelectorAll('button'),...choices.querySelectorAll('button')])if(!b.dataset.local&&!b.classList.contains('remote-danger236'))b.disabled=!connected||!online||busy;}
function paintMobile(){if(!dialog?.open||!summary||!session)return;const s=snapshot;summary.replaceChildren(E('h3',!connected?'Aguardando autorização':online?'Central conectada':'Central sem resposta'),E('p',!connected?'Confirme a solicitação no Chromebook.':s?.screen||'General Menu'),E('small',s?.active?'Etapa '+s.step+'/'+s.steps+' · Página '+s.page+'/'+s.pages+' · Zoom '+s.zoom+'%'+(s.curtain?' · Cortina fechada':'')+' · Tempo '+formatTime237(s.timer):s?.media?(s.playing?'▶ Reproduzindo':'Ⅱ Pausado')+' · '+formatTime237(s.position)+' / '+formatTime237(s.duration):''));
 const k=JSON.stringify([connected,s?.module,s?.view,s?.choicesKind,home237,s?.actions?.map(a=>[a.id,a.title,a.detail]),s?.libraryPath,s?.active]);const stamp=JSON.stringify(s?.choices||[]);
 if(k!==panelKey237||stamp!==choiceStamp){const prev=panelKey237;panelKey237=k;choiceStamp=stamp;controls.replaceChildren();choices.replaceChildren();
 const nav=E('div',null,'remote-nav237');const home=B('⌂ Menu',()=>{home237=true;panelKey237='';paintMobile();});home.dataset.local='1';const back=B('‹ Voltar',()=>{if(home237){home237=false;panelKey237='';paintMobile();}else if(s?.module)return send('back');});back.dataset.local='1';const resume=B('Recurso atual',()=>{home237=false;panelKey237='';paintMobile();});resume.dataset.local='1';nav.append(home,back,resume,B('Desconectar',end,'remote-danger236'));controls.append(nav);
 if(connected&&s){if(home237||!s.module)menu237(s);else if(s.module==='aula'&&s.view!=='native'){aulaPanel237(s);if(s.choicesKind){const catalogHost=E('div');paintChoices237(s,catalogHost);choices.prepend(catalogHost);}}else if(s.view==='library'){libraryPanel237(s);paintChoices237(s,choices);}else if(s.view==='catalog'){paintChoices237(s,choices);if(s.actions?.length&&s.module==='keys')nativePanel237(s);}else nativePanel237(s);}
 }
 const t=controls.querySelector('[data-live=mediaTitle]');if(t)t.textContent=s?.title||'Selecione uma mídia';const pos=controls.querySelector('[data-live=position]');if(pos&&document.activeElement!==pos)pos.value=s?.duration?Math.round(s.position/s.duration*100):0;
 updateDisabled237();
}
async function send(command,args={}){
 if(!session||!connected||!online||busy)return;
 busy=true;waitId=crypto.randomUUID();waitUntil=Date.now()+16000;paintMobile();message('Enviando comando…');const id=waitId;
 try{await api({...session,op:'send',id,command,...args});message('Aguardando confirmação da Central…');}
 catch(e){waitId='';busy=false;message('Comando não confirmado: '+e.message+' Confira a tela antes de repetir.');paintMobile();}
 schedule(250);
}
function mount(){if(new URLSearchParams(location.search).has('quadroAula'))return true;const nav=document.querySelector(isMobile()?'#home126 .home-grid126':'#v45Nav');if(!nav)return false;if(document.getElementById('remote236Menu'))return true;const b=B('',open,isMobile()?'sc137-home-tile':'');b.id='remote236Menu';const icon=E('span','⌁',isMobile()?'sc137-icon':'v471-nav-icon');b.append(icon,E('span','Controle Remoto'));const before=[...nav.children].find(x=>x.tagName==='BUTTON'&&x.textContent.trim().localeCompare('Controle Remoto','pt-BR')>0);nav.insertBefore(b,before||null);return true;}
window.mksRemote236={open,mount};
if(!mount()){const ob=new MutationObserver(()=>{if(mount())ob.disconnect();});ob.observe(document.body,{childList:true,subtree:true});}
window.addEventListener('online',()=>{if(session&&(!isMobile()||dialog?.open))schedule(0);});
window.addEventListener('pagehide',()=>{stopLoop();});
})();
