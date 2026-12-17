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
   const state={...window.mksAula225?.remoteState236(),ack,result:outcome,success};
   const j=await api({...s,op:'poll',state});if(session!==s)return;
   connected=j.connected;online=true;pending=j.pending;deviceName=j.name;paintCentral();
   if(j.command&&j.command.id!==ack){ack=j.command.id;success=false;outcome='';try{await window.mksAula225.remoteCommand236(j.command);success=true;outcome='Comando executado';}catch(e){outcome=e.message||String(e);}if(session!==s)return;paintCentral();}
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
 if(!session){summary.append(E('h3','Controlar esta Central pelo celular'),E('p','Ative uma sessão temporária e autorize o iPhone com o código abaixo. A sessão dura até duas horas.'));controls.append(B('Ativar controle remoto',async()=>{if(busy)return;busy=true;try{const j=await api({op:'create',state:window.mksAula225?.remoteState236()});session={code:j.code,secret:j.secret};ack='';outcome='';success=false;online=true;render();schedule(0);}finally{busy=false;}},'remote-primary236'));return;}
 paintCentral();controls.append(B('Fechar janela e manter controle',()=>dialog.close()),B('Encerrar controle',end,'remote-danger236'));
}
function paintCentral(){if(!dialog?.open||!summary||!session)return;summary.replaceChildren(E('h3',connected?'Dispositivo conectado':'Código de pareamento'),E('strong',session.code.toUpperCase().match(/.{1,4}/g).join(' - '),'remote-code236'),E('p',connected?deviceName:'No iPhone, abra Controle Remoto e informe este código.'),E('small',online?'Central disponível':'Conexão interrompida — não execute comandos até reconectar.'));
 if(pending&&!connected){const p=pending;summary.append(E('p','Solicitação de: '+p.name),B('Autorizar dispositivo',async()=>{await api({...session,op:'approve',device:p.device});pending=null;connected=true;deviceName=p.name;paintCentral();schedule(0);},'remote-primary236'));}
 if(outcome)message((success?'✓ ':'')+outcome);
}
function renderMobile(){
 if(!session){summary.append(E('h3','Conectar ao Chromebook'),E('p','Ative Controle Remoto na Central e informe o código.'));const input=E('input');input.placeholder='XXXX-XXXX-XXXX';input.autocapitalize='characters';input.maxLength=18;input.setAttribute('aria-label','Código de pareamento');controls.append(input,B('Conectar',async()=>{if(busy)return;const code=input.value.toLowerCase().replace(/[^a-f0-9]/g,'');if(code.length!==12)throw Error('Digite os 12 caracteres do código.');busy=true;try{const j=await api({op:'pair',code});session={code};connected=j.approved;online=true;render();schedule(0);}finally{busy=false;}},'remote-primary236'));return;}
 controls.append(B('Desconectar',end,'remote-danger236'));
 const grid=E('div',null,'remote-grid236');
 const add=(label,command,group='nav',arg={})=>{const b=B(label,()=>send(command,arg),'remote-tool236 '+group);b.dataset.cmd=command;grid.append(b);return b;};
 add('▶ Modo Aula','open');add('‹ Etapa','stepPrev');add('Etapa ›','stepNext');add('‹ Página','prev');add('Página ›','next');add('Próx. questão','nextQuestion');add('− Zoom','minus');add('+ Zoom','plus');add('Ajustar largura','width');add('Página inteira','page');add('← Mover','pan','nav',{x:-1,y:0});add('Mover →','pan','nav',{x:1,y:0});add('↑ Mover','pan','nav',{x:0,y:-1});add('↓ Mover','pan','nav',{x:0,y:1});add('Mão','hand');add('Caneta','pen','draw');add('Marca-texto','highlight','draw');add('Borracha','erase','draw');add('Limpar marcas','clear','draw');add('Revelar parte','reveal','green');add('Resposta','answer','green');add('Gabarito','keys','green');add('Cortina','curtain','draw');add('Quadro branco','board','draw');add('Material maior','docWide');add('Mídia maior','mediaWide');add('Dividir tela','split');add('Disposição','layout');add('−10 s','back10','green');add('▶ / II','play','green');add('+10 s','next10','green');add('Voltar à tela','back');add('Sair tela cheia','full');
 const media=E('div',null,'remote-inline236'),speed=E('select');for(const v of [.5,.75,1,1.25,1.5,2])speed.append(new Option(v+'×',v));speed.value='1';media.append(speed,B('Velocidade',()=>send('speed',{value:Number(speed.value)})));const timer=E('div',null,'remote-inline236'),mins=E('input');mins.type='number';mins.min='0';mins.max='720';mins.value='5';mins.setAttribute('aria-label','Minutos do cronômetro');timer.append(mins,B('Iniciar timer',()=>send('timerStart',{value:Number(mins.value)})),B('Pausar',()=>send('timerPause')),B('+1 min',()=>send('timerAdd')),B('Desativar',()=>send('timerOff')));
 const cat=E('select');cat.setAttribute('aria-label','Categoria de material');for(const [v,l] of [['route','Roteiros'],['favorite','Favoritos'],['recent','Recentes'],['activities','Atividades'],['questions','Questões'],['keys','Gabaritos'],['weekly','Atividades da semana'],['audio','Áudios'],['video','Vídeos']])cat.append(new Option(l,v));
 const browse=E('div',null,'remote-inline236');browse.append(cat,B('Listar na Central',()=>send('browse',{kind:cat.value}),'remote-primary236'));
 controls.append(E('h3','Selecionar material'),browse,E('h3','Comandos da projeção'),grid,E('h3','Mídia e cronômetro'),media,timer);paintMobile();
}
function paintMobile(){if(!dialog?.open||!summary||!session)return;const s=snapshot;summary.replaceChildren(E('h3',!connected?'Aguardando autorização':online?'Central conectada':'Central sem resposta'),E('p',!connected?'Confirme a solicitação na tela do Chromebook.':s?.active?s.title||'Modo Aula aberto':'Nenhuma projeção ativa'),E('small',s?.active?'Etapa '+s.step+'/'+s.steps+' · Página '+s.page+'/'+s.pages+' · Zoom '+s.zoom+'%'+(s.board?' · Quadro branco':'')+(s.curtain?' · Cortina fechada':'')+(s.media?(s.playing?' · Reproduzindo':' · Pausado'):'')+' · Timer '+Math.floor(s.timer/60)+':'+String(s.timer%60).padStart(2,'0'):''));
 for(const b of controls.querySelectorAll('button'))if(!b.classList.contains('remote-danger236'))b.disabled=!connected||!online||busy||(b.dataset.cmd&& !['open'].includes(b.dataset.cmd)&&(!s?.active||(s.board&&b.dataset.cmd!=='board')));
 const stamp=JSON.stringify([s?.choicesKind,s?.choices]);if(stamp!==choiceStamp){choiceStamp=stamp;choices.replaceChildren();if(s?.choicesKind){choices.append(E('h3','Materiais disponíveis'));const search=E('input');search.type='search';search.placeholder='Pesquisar material…';const combine=E('input');combine.type='checkbox';const label=E('label','Combinar com material/mídia em projeção');label.prepend(combine);const list=E('div',null,'remote-list236');const paint=()=>{list.replaceChildren();for(const r of (s.choices||[]).filter(r=>(r.title+' '+r.folder).toLowerCase().includes(search.value.toLowerCase()))){const b=B(r.title+(r.folder?' · '+r.folder:''),()=>send('select',{kind:s.choicesKind,item:r.id,version:r.version,combine:combine.checked}));b.disabled=!connected||!online||busy;list.append(b);}if(!list.children.length)list.append(E('p','Nenhum material encontrado.'));};search.oninput=paint;choices.append(search,label,list);paint();}}
 for(const b of choices.querySelectorAll('button'))b.disabled=!connected||!online||busy;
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
