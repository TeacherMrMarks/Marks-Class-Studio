// V237 context bridge for existing Central modules. Only explicit menu IDs and reviewed non-destructive actions.
(()=>{'use strict';if(window.mksRemoteContext237)return;
const modules={
 agenda:['ped158-agenda','Agenda do professor'],birthdays:['schoolBirthdays135','Aniversariantes'],notes:['v53Notes','Anotações'],activities:['myActivitiesBtn','Atividades'],questions:['bankTopBtn','Banco de questões'],audio:['','Biblioteca de Áudios'],video:['','Biblioteca de Vídeos'],bingo:['ped158-bingo','Bingos'],performance:['ped158-performance','Desempenho pedagógico'],documents:['myDocumentsV66','Documentos'],editor:['v45Editor','Editor principal'],keys:['answerKeyBtn','Gabaritos'],skills:['curriculumBtn','Habilidades e Competências'],schedule:['schoolSchedule135','Horários'],images:['imageBankBtn','Biblioteca de Imagens'],maps:['schoolMaps181','Mapa de Salas'],aula:['aula225Menu','Modo Aula'],mount:['v45Mount','Montar atividade'],organize:['organizeQuestionsV39','Organizar questões'],plan:['lessonPlanBtn','Plano de aula'],whiteboard:['whiteboard197','Quadro branco'],draw:['ped158-draw','Sorteador de alunos'],classes:['schoolClasses135','Turmas']};
const catalogs=new Set(['questions','activities','documents','keys','weekly']);
let current='',catalogKind='',catalog=[],catalogLoading='',generation=0,lastDialog=null,serial=0;
const opened=new WeakMap(),contexts=new WeakMap(),actionIds=new WeakMap();let actions=new Map();
const norm=s=>String(s||'').trim().replace(/\s+/g,' ');
const rawTitle=d=>norm(d?.querySelector(':scope > header strong,:scope > header h2,:scope > .modal-head strong,:scope > h2,:scope > h3')?.textContent||d?.getAttribute('aria-label')||'');
function detect(d){
 if(!d)return window.mksCentralRemote237?.board()?'whiteboard':'';
 if(d.classList.contains('mks-remote236'))return '';
 if(d.classList.contains('a225-dialog')||d.classList.contains('a225-picker')||d.classList.contains('a231-preview'))return 'aula';
 if(d.classList.contains('mks182-audio')||d.classList.contains('mks-dj254'))return 'audio';if(d.classList.contains('mks206-library'))return 'video';
 if(d.id==='questionsDialog')return 'questions';
 if(d.id==='libraryDialog')return /documentos/i.test(rawTitle(d))?'documents':'activities';
 if(d.id==='answerKeyDialog')return 'keys';
 const t=rawTitle(d).toLowerCase();for(const [k,[,label]] of Object.entries(modules))if(t&&t.includes(label.toLowerCase()))return k;
 return contexts.get(d)||'';
}
function snapshotDialogs(){for(const d of document.querySelectorAll('dialog[open]'))if(!opened.has(d)){opened.set(d,++serial);if(current)contexts.set(d,current);}}
const obs=new MutationObserver(records=>{for(const r of records)if(r.type==='attributes'&&r.target.tagName==='DIALOG'){if(r.target.open){opened.set(r.target,++serial);if(current)contexts.set(r.target,current);}else opened.delete(r.target);}snapshotDialogs();});obs.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
function top(){snapshotDialogs();return [...document.querySelectorAll('dialog[open]')].filter(d=>!d.classList.contains('mks-remote236')).sort((a,b)=>(opened.get(b)||0)-(opened.get(a)||0))[0]||null;}
function menu(){return Object.entries(modules).map(([id,[key,label]])=>({id,title:norm(document.getElementById(key)?.querySelector('strong,span:not(.sc140-home-count)')?.textContent)||label})).sort((a,b)=>a.title.localeCompare(b.title,'pt-BR'));}
function visible(el){return !!el&&el.isConnected&&!el.disabled&&!el.hidden&&el.getClientRects().length>0&&getComputedStyle(el).visibility!=='hidden'&&!el.closest('[hidden]');}
function labelOf(b){return norm(b.getAttribute('aria-label')||b.title||b.textContent);}
const safeLabel=t=>/^(?:visualizar(?:\s+.{1,70})?|ver(?:\s+.{1,70})?|projetar(?:\s+.{1,50})?|abrir(?:\s+.{1,50})?|jogar(?:\s+.{1,40})?|sortear(?:\s+(?:próxima|aluno|novamente|número|mais um))?|iniciar(?:\s+(?:bingo|sorteio|jogo|automático))?|pausar(?:\s+(?:sorteio|jogo|bingo))?|continuar(?:\s+(?:sorteio|jogo|bingo))?|próximo|próxima|anterior|página anterior|página seguinte|próxima página|voltar(?:\s+(?:ao banco|à aula|à lista|para a lista))?|fechar(?:\s+(?:visualização|janela|turma|prévia|biblioteca))?|parar automático|ouvir novamente|girar roleta|girar novamente|retomar|pausar|timer|revelar resposta|revelar|revelar número|todos|este mês|próximos 30 dias|‹|›|←|→|×|✕)$/i.test(t)&&!/(?:externo|link|whatsapp|configura|edição|editor|excluir|apagar|conta|novo|nova|download|baixar|salvar|compartilhar|imprimir|importar|exportar)/i.test(t);
const djAction254=(d,b)=>!!b?.matches('button[data-dj254]')&&(d?.classList.contains('mks-dj254')||d?.classList.contains('mks182-audio'));
function safeActions(d){
 actions=new Map();if(!d)return [];
 const out=[];
 for(const b of d.querySelectorAll('button')){const label=labelOf(b);if(!visible(b)||!(djAction254(d,b)||safeLabel(label)||(d.classList.contains('a231-preview')&&label==='Selecionar')))continue;
  let id=actionIds.get(b);if(!id){id='a'+(++serial);actionIds.set(b,id);}actions.set(id,b);
  const row=b.closest('article,.school-row135,.school-class-row138,.qb-row,.library-item,.v56-library-row,.p158-row,.p158-card,.p158-inner,li,tr');
  const detail=norm(row?.querySelector('strong,h3,h4')?.textContent||'');out.push({id,title:label,detail});
  if(out.length>=250)break;
 }return out;
}
function searchBox(d){return d&&[...d.querySelectorAll('input[type=search],#qbSearch,#librarySearch')].find(visible);}
async function loadCatalog(kind){if(!catalogs.has(kind))return;const stamp=++generation;catalogLoading=kind;try{const arr=await window.mksCentralRemote237.catalog(kind);if(stamp!==generation)return;catalogKind=kind;catalog=arr.filter(r=>r?.id).map(r=>({id:r.id,title:r.title||r.name||'Material',grade:r.grade||'',component:r.component||'',version:r.version||1,versions:r.versions||[]})).slice(0,1000);}finally{if(stamp===generation)catalogLoading='';}}
function syncContext(){const d=top(),aula=window.mksAula225?.remoteState236(),found=detect(d);
 if(d!==lastDialog){lastDialog=d;if(found){if(found!==current){current=found;generation++;catalogLoading='';catalogKind='';catalog=[];}contexts.set(d,found);}else if(!d&&!aula?.active){current=window.mksCentralRemote237?.board()?'whiteboard':'';catalogKind='';catalog=[];generation++;catalogLoading='';}}
 if(!d&&window.mksCentralRemote237?.board())current=aula?.board?'aula':'whiteboard';
 if(d&&catalogs.has(current)&&catalogKind!==current&&catalogLoading!==current)void loadCatalog(current).catch(()=>{catalogKind=current;catalog=[];});
 return d;
}
let pointer239=null,px239=.5,py239=.5,fullPrompt239=null,fullWanted239=false;
function pointerTarget239(){return top()||document.fullscreenElement||document.body;}
function showPointer239(){const host=pointerTarget239();if(!pointer239){pointer239=document.createElement('div');pointer239.className='remote-pointer239';pointer239.setAttribute('aria-hidden','true');pointer239.innerHTML='<svg viewBox="0 0 32 32"><path d="M4 2v25l7-7 5 10 5-2-5-10 10-1Z" fill="#2563eb" stroke="white" stroke-width="2"/></svg>';}if(pointer239.parentElement!==host)host.append(pointer239);pointer239.style.left=(px239*innerWidth)+'px';pointer239.style.top=(py239*innerHeight)+'px';pointer239.hidden=false;clearTimeout(pointer239.timer);pointer239.timer=setTimeout(()=>pointer239.hidden=true,4500);}
let menu241=null;
function dismiss241(){menu241?.remove();menu241=null;}
function right241(d){
 dismiss241();showPointer239();
 const x=px239*innerWidth,y=py239*innerHeight,el=document.elementFromPoint(x,y);
 if(el&& !el.dispatchEvent(new MouseEvent('contextmenu',{clientX:x,clientY:y,bubbles:true,cancelable:true,button:2,view:window})))return;
 const menu=menu241=document.createElement('div');menu.className='context241';menu.setAttribute('role','menu');
 function action(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{dismiss241();fn();};menu.append(b);}
 const target=scrollHost241(el,0,1);
 const folder=el?.closest('button');if(folder246(folder)&&safe246(folder)&&(!d||d.contains(folder)))action('Abrir pasta',()=>folder.click())
 if(target){action('Início da página',()=>target.scrollTop=0);action('Fim da página',()=>target.scrollTop=target.scrollHeight);}
 if(d?.classList.contains('a225-dialog')&&window.mksAula225?.remoteState236().active){
  for(const [label,id] of [['Ajustar à largura','width'],['Página inteira','page'],['Mão','hand']])action(label,()=>d.querySelector('[data-tool="'+id+'"]')?.click());
 }
 action('Centralizar ponteiro',()=>{px239=py239=.5;showPointer239();});action('Fechar',()=>{});
 pointerTarget239().append(menu);
 menu.style.left=Math.max(0,Math.min(x,innerWidth-menu.offsetWidth-8))+'px';menu.style.top=Math.max(0,Math.min(y,innerHeight-menu.offsetHeight-8))+'px';
}
function scrollHost241(el,dx,dy){
 while(el){const st=getComputedStyle(el);
 if((dx&&/(auto|scroll)/.test(st.overflowX)&&el.scrollWidth>el.clientWidth)||(dy&&/(auto|scroll)/.test(st.overflowY)&&el.scrollHeight>el.clientHeight))return el;
 el=el.parentElement;}
 const d=top();return d?.querySelector('.a225-material')||(!d&&(document.getElementById('documentWrap')||document.scrollingElement))||null;
}
function scroll239(x,y,drag=false){
 const el=scrollHost241(document.elementFromPoint(px239*innerWidth,py239*innerHeight),x,y);
 if(!el)return;
 const r=el.getBoundingClientRect(),barY=drag&&px239*innerWidth>=r.right-18,barX=drag&&py239*innerHeight>=r.bottom-18;
 el.scrollBy({left:barX?x*el.scrollWidth:-x*innerWidth,top:barY?y*el.scrollHeight:-y*innerHeight,behavior:'instant'});
}
const editor242='[contenteditable=true],input:not([type]),input[type=text],input[type=search],input[type=email],input[type=url],input[type=tel],textarea';
function protected253(e){return !!e?.closest('.mks-remote236,[inert],[hidden],[aria-disabled=true],#settingsDialog,[id*=auth i],[id*=login i],[id*=security i],[autocomplete=one-time-code],[autocomplete=current-password],[autocomplete=new-password]')||/(senha|password|token|secret|otp|revogar|encerrar sessão|exclusão permanente)/i.test([e?.id,e?.name,e?.title,e?.getAttribute('aria-label')].join(' '));}
function allowed242(e,d){return !!e?.matches(editor242)&&(!d||d.contains(e))&&!protected253(e)&&!e.disabled&&!e.readOnly&&visible(e);}
function target253(e,d){if(!e||protected253(e)||d&&!d.contains(e))return null;const t=e.closest('button,input,select,textarea,label,summary,a[href],[role=button],[role=tab],[role=checkbox],[role=radio],[role=treeitem],[contenteditable=true]');if(!t||!visible(t)||protected253(t)||t.matches(':disabled')||d&&!d.contains(t))return null;return t;}
function activate253(t){if(t.matches('input[type=file],input[type=password],a[href^="http"],a[target="_blank"]')||t.closest('.danger,[data-delete],[data-remove]')||/^(excluir|apagar|remover|revogar|desconectar)(\s|$)/i.test(labelOf(t)))throw Error('Esta ação requer confirmação local na Central.');if(t.matches(editor242)){t.focus();return;}if(t.matches('select,input:not([type=checkbox]):not([type=radio])'))t.focus();t.click();}
function folder246(b){
 return !!b?.matches('.mks206-folder,.mks188-foldername,.mks209-folderline button:first-child,.mks182-folders button[aria-expanded],[role=treeitem],button[data-folder],button[data-path]')
}
function safe246(el){
 return visible(el)&&!el.closest('form,[inert],.danger,[aria-disabled=true],.mks-remote236')&&!el.matches(':disabled')&&!/excluir|remover|revogar|excluir|apagar|substituir|salvar|exclusão|autorizar|desconectar|enviar|pagamento|senha|baixar|exportar|importar|permanente/i.test([el.id,el.title,el.getAttribute('aria-label'),el.textContent].join(' '))
}
function click239(d){const el=document.elementFromPoint(px239*innerWidth,py239*innerHeight),b=el?.closest('button');if(menu241){if(b&&menu241.contains(b))b.click();else dismiss241();return;}if(el?.id==='clock245'&&!d){el.shadowRoot?.querySelector('button')?.click();return}
 const fly=document.querySelector('.mks-fly135:not([hidden])')
 if(!d&&fly&&!fly.contains(el)&&!el?.closest('[aria-controls$="-fly135"]'))fly.querySelector('.dismiss161')?.click()
 if(!b&&el&&(!d||d.contains(el))){
 const box=el.closest('label')?.control||el.closest('input[type=checkbox],input[type=radio],[role=checkbox],[role=treeitem],[role=tab],summary')
 if(box&&box.matches('input[type=checkbox],input[type=radio],[role=checkbox],[role=treeitem],[role=tab],summary')&&(!d||d.contains(box))&&safe246(box)&&!box.closest('#settingsDialog,[id*=auth i],[id*=login i]')){box.click();return}
 const card=el.closest('.a225-card,.a225-row,.image-card')
 if(card&&d?.contains(card)&&!el.closest('input,select,textarea,a,label,[contenteditable=true]')){
 const target=card.querySelector('button.a225-primary,button[data-view249]')
 if(target&&safe246(target)&&/^(selecionar|projetar|visualizar)$/i.test(target.textContent.trim())){target.click();return}
 }
 const row=el.closest('.mks209-folderline,.mks188-folderheading')
 const target=row?.querySelector('.mks206-folder,.mks188-foldername')
 if(target&&safe246(target)){target.click();return}
 }
 if(!b){const general=target253(el,d);if(general&&!general.matches(editor242)){activate253(general);return;}const field=el?.closest(editor242);if(allowed242(field,d)){
 const x=px239*innerWidth,y=py239*innerHeight,pos=document.caretPositionFromPoint?.(x,y),r=document.caretRangeFromPoint?.(x,y)
 field.focus();const node=pos?.offsetNode||r?.startContainer
 if(field.isContentEditable&&node&&field.contains(node))getSelection().collapse(node,pos?.offset??r.startOffset)
 }else if(!fly)throw Error('Aponte para um botão ou campo da Central.');return}const name=labelOf(b).trim(),caption=norm(b.textContent)
 const nav245=b.matches('.mks-fly135 .dismiss161,.mks-fly135 .mks-subject-child131,#v45Nav [aria-controls$="-fly135"],#connect244Menu,#toggleRuler,#toggleSidebar')||
 (d?.contains(b)&&!b.matches('.danger,[data-delete],[data-remove]')&&!/excluir|apagar|encerrar sessão|revogar|substituir|confirmar|enviar|salvar|remover/i.test(name+' '+caption)&&
 (b.hasAttribute('data-close')||b.formMethod==='dialog'||safeLabel(name)||/^(fechar|voltar|cancelar|recolher|anterior|próxima|abrir|sair|ocultar|mostrar|retomar|congelar|limpar filtros|grade|lista|projetar|apresentar|pausar|automático|mais|menos|expandir|minimizar|restaurar|×|✕|✖|‹|›)\s*[×✕✖]?$/i.test(caption)))
 const extra246=safe246(b)&&(folder246(b)||b.matches('button[role=tab],button[aria-expanded][aria-controls],button[role=checkbox]')||d&&(/^(fechar|voltar|cancelar|recolher|ocultar|expandir|reproduzir|próxim[ao]|anterior|retomar|pausar|congelar|selecionar tod[ao]s|desmarcar tod[ao]s|visualizar)(\s|$)/i.test(name)||/^[✕✖×x]$/i.test(caption)||b.matches('.close,.btn-close,.mcs185-close,.mks-close,[data-dismiss]')))
 const aula249=d?.matches('.a225-dialog,.a225-picker,.a231-preview')&&b.closest('.a225-body,.a225-head,.a225-picker,.a231-preview,.a229-popup')&&safe246(b)&&(b.matches('.a225-tile,.a231-preview-btn')||/^(selecionar|assistir|ouvir|projetar|usar|abrir|visualizar|próxima|voltar|etapa|página|reproduzir|retomar|anterior|pausar)( |$)/i.test(caption))
 const library249=safe246(b)&&(b.matches('[data-nav249]')||d?.matches('#libraryDialog,#questionsDialog,#imageBankDialog,.mks182-audio,.mks206-library,.connect244')&&/^(abrir|projetar|visualizar|apresentar|tocar|grade|lista|ouvir|selecionar|pausar|retomar|congelar|ampliar|reduzir|silenciar|diagnóstico)( |$)/i.test(caption))
 const known=aula249||library249||extra246||nav245||b.closest('.mks182-transport,.mks182-mini,.express242')&&!['Trocar'].includes(b.textContent)||b.matches('.mks182-play,[data-play="1"]')||b.closest('.mks182-audio,.mks206-library,.mks206-player')&&/^(Reproduzir|Pausar|Tocar|Repetir|Aleatório|Próxim|Anterior|Parar|▶|Ⅱ|⏮|⏭|■|[+−-]10)/i.test(labelOf(b))||(d?.matches('.mks182-audio,.mks206-library')&&(b.matches('.mks188-foldername,.play-small')||/^(Reproduzir |Pausar |📁 |Mostrar ou ocultar )/.test(labelOf(b))))||([...actions.values()].includes(b)&&safeLabel(labelOf(b)))||Object.values(modules).some(([id])=>id&&b.id===id)||b.id==='v45NavToggle'||(b.closest('.a229-rail')&&['prev','next','steps','minus','plus','width','page','hand','pen','highlight','erase','reveal','answer','keys','nextQuestion','question','board','curtain','timer','material','media','play','back10','next10','mediaWide','docWide','split','layout','adjust'].includes(b.dataset.tool))||(b.closest('.board197,#boardHeader197')&&['boardPrev197','boardNext197','boardTools197','boardAdd197','boardExit197'].includes(b.id));if(!known){const general=target253(b,d);if(!general)throw Error('Ação indisponível nesta janela.');activate253(general);return;}if(b.matches(':disabled,[aria-disabled=true]')||!visible(b)||(d&&!d.contains(b)))throw Error('Use o comando específico para esta ação.');b.click();}
let immersion249=null
function leave249(){immersion249?.classList.remove('immersive249');immersion249=null}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&immersion249){e.preventDefault();leave249()}},true)
document.addEventListener('close',e=>{if(e.target===immersion249)leave249()},true)
async function full239(){if(immersion249){leave249();return}if(document.fullscreenElement){await document.exitFullscreen();return;}if(fullWanted239&&fullPrompt239?.isConnected){fullPrompt239.remove();fullWanted239=false;return;}try{await document.documentElement.requestFullscreen();return;}catch{}const host=top()||document.documentElement;immersion249=host;host.classList.add('immersive249')
 if(!host.querySelector('.leave249')){const b=document.createElement('button');b.className='leave249';b.textContent='Sair do modo imersivo';b.onclick=leave249;(host===document.documentElement?document.body:host).append(b)}
}
async function home239(){for(let i=0;i<8;i++){const d=top();if(d&&!d.classList.contains('a225-dialog')){await safeClose(d);continue;}if(window.mksCentralRemote237?.board()){if(!await window.mksWhiteboard228.close())throw Error('Confirme o quadro na Central.');continue;}if(window.mksAula225&&window.mksAula225.remoteState236().view!=='closed'){await window.mksAula225.remoteClose237();continue;}if(!d)break;await safeClose(d);}if(top()||window.mksCentralRemote237?.board())throw Error('Finalize a janela atual na Central.');document.getElementById('v45Editor')?.click();current='';lastDialog=null;catalog=[];catalogKind='';generation++;}
function state(){const d=syncContext(),aula=window.mksAula225?.remoteState236()||{},base={module:current,screen:rawTitle(d)||modules[current]?.[1]||'General Menu',view:current?'native':'menu',full:!!document.fullscreenElement||!!immersion249,fullPending:fullWanted239&&!!fullPrompt239?.isConnected,menu:menu(),actions:safeActions(d),searchable:!!searchBox(d)};
 if(window.mksCentralRemote237?.board()&&!d){return {...base,...window.mksWhiteboard228.remoteState239(),module:'whiteboard',screen:'Quadro branco',board:true,view:'board'};}
 if((current==='bingo'||current==='draw')&&window.mksPed158?.remoteState239()){return {...base,...window.mksPed158.remoteState239(),view:'game'};}
 if(current==='audio'){const m=window.mksAudio182?.remoteState237();if(m&&d?.classList.contains('mks182-audio'))return {...base,...m};}
 if(current==='video'){const m=window.mksVideo206?.remoteState237();if(m&&d?.classList.contains('mks206-library'))return {...base,...m};}
 if(current==='aula'||aula.board){const nested=d&&!d.classList.contains('a225-dialog');return {...base,...aula,full:!!document.fullscreenElement||!!immersion249,module:'aula',screen:nested?rawTitle(d)||aula.screen:aula.screen,view:aula.board?'projection':nested?'native':aula.view};}
 if(catalogs.has(current)&&d&&(d.id==='questionsDialog'||d.id==='libraryDialog'||current==='keys'||current==='weekly'))return {...base,view:'catalog',choicesKind:catalogKind,choices:catalog};
 return base;
}
async function safeClose(d){if(!d||!d.open)return;if(d.id==='questionsDialog'&&document.querySelector('#questionsDialog .qb-identification')?.getClientRects().length&&document.querySelector('#qbSave')?.getClientRects().length)throw Error('Finalize a edição na Central antes de trocar.');
 const close=[...d.querySelectorAll(':scope > header button,:scope > .modal-head button,:scope > button')].find(b=>visible(b)&&/^(?:×|✕|fechar|‹ voltar|voltar|←|fechar biblioteca|fechar janela)$/i.test(labelOf(b)));
 if(close)close.click();else if(d.requestClose)d.requestClose();else{const e=new Event('cancel',{cancelable:true});if(d.dispatchEvent(e))d.close();}
 await new Promise(r=>setTimeout(r,80));if(d.open)throw Error('Feche ou confirme a janela atual na Central.');
}
async function activate(k){
 if(!modules[k]&&k!=='weekly')throw Error('Recurso indisponível.');
 const old=syncContext();if(current===k&&old)return;
 if(window.mksCentralRemote237?.board()){if(!await window.mksWhiteboard228?.close())throw Error('Confirme o quadro branco na Central.');}
 if(current==='aula'&&window.mksAula225?.remoteState236().view!=='closed')await window.mksAula225.remoteClose237();
 else if(old)await safeClose(old);
 current=k;catalogKind='';catalog=[];generation++;catalogLoading='';
 if(k==='aula')await window.mksAula225.open();
 else if(k==='audio')await window.mksAudio182.open();
 else if(k==='video')await window.mksVideo206.open();
 else if(k==='whiteboard'){if(!await window.mksWhiteboard228.open(()=>{}))throw Error('Quadro branco indisponível.');}
 else if(await window.mksCentralRemote237?.open(k)){}
 else{const b=document.getElementById(modules[k]?.[0]);if(!b||b.disabled)throw Error('Menu não disponível nesta Central.');b.click();}
 const d=top();if(d){contexts.set(d,k);lastDialog=d;}if(catalogs.has(k))await loadCatalog(k);
}
let shade244,laser244=false
function clear244(){shade244?.remove();laser244=false;pointer239?.classList.remove('laser244')}
async function command(c){
 const d=syncContext();
 if(menu241&&!c.command.startsWith('touch'))dismiss241();if(c.command==='home')return home239();
 if(c.command==='laser244'){laser244=!laser244;showPointer239();pointer239.classList.toggle('laser244',laser244);return}
 if(c.command==='shade244'){
 if(shade244?.isConnected){shade244.remove();return}
 const cover=shade244=document.createElement('div');cover.style.cssText='position:fixed;inset:0;background:black;z-index:2147483647;cursor:pointer';cover.title='Clique para voltar';cover.onclick=()=>cover.remove();pointerTarget239().append(cover);return}
 if(c.command==='type242'){
 let field=document.activeElement
 if(!allowed242(field,d)&&!d&&window.mksCentralRemote237?.board())field=document.querySelector('[data-editor-page][contenteditable=true]')
 if(!allowed242(field,d))throw Error('Clique primeiro na área de texto da Central.')
 field.focus()
 for(const t of c.text.split(/([\b\n\t\x11-\x14\x1b\x7f])/).filter(Boolean)){
 if(t==='\x1b'){field.blur();return}
 if(t==='\x7f'){document.execCommand('forwardDelete');continue}
 if(t==='\t'){const all=[...(d||document).querySelectorAll(editor242)].filter(e=>allowed242(e,d));field=all[(all.indexOf(field)+1)%all.length];field?.focus();continue}
 const direction=t.charCodeAt(0)-17
 if(direction>=0&&direction<4){
 const back=direction<2,vertical=direction===1||direction===3
 if(field.isContentEditable)getSelection().modify?.('move',back?'backward':'forward',vertical?'line':'character')
 else{const v=field.value,start=field.selectionStart||0,col=start-v.lastIndexOf('\n',start-1)-1,begin=start-col,end=v.indexOf('\n',start),prev=v.lastIndexOf('\n',begin-2)+1,next=end<0?v.length:end+1,last=v.indexOf('\n',next)
 const n=vertical?(back?Math.min(Math.max(0,begin-1),prev+col):Math.min(last<0?v.length:last,next+col)):Math.max(0,start+(back?-1:1))
 field.setSelectionRange(n,n)}
 continue
 }
 const op=t==='\b'?'delete':t==='\n'?'insertLineBreak':'insertText'
 if(!document.execCommand(op,false,op==='insertText'?t:undefined)&&op!=='delete')throw Error('Campo incompatível com esta tecla.')
 }return}
 if(c.command==='fullToggle')return full239();
 if(c.command==='touchMove'){px239=Math.max(.01,Math.min(.98,px239+c.x));py239=Math.max(.01,Math.min(.98,py239+c.y));showPointer239();return;}
 if(c.command==='touchScroll'||c.command==='touchDrag'){scroll239(c.x,c.y,c.command==='touchDrag');return;}
 if(c.command==='touchRight')return right241(d);
 if(c.command==='touchDouble'){const el=document.elementFromPoint(px239*innerWidth,py239*innerHeight);if(folder246(el?.closest('button')))return
 if(el?.closest('.a225-material'))return window.mksAula225.remoteCommand236({command:'plus'});return;}
 if(c.command==='touchClick'){showPointer239();return click239(d);}
 if(['gameAction','gameField','gameNumber'].includes(c.command)){if(!['bingo','draw'].includes(current))throw Error('Abra o jogo primeiro.');return window.mksPed158.remoteCommand239(c);}
 if(['boardAction','boardText'].includes(c.command)){if(d||!window.mksCentralRemote237?.board())throw Error('Feche a janela atual e abra o quadro branco.');return window.mksWhiteboard228.remoteCommand239(c);}
 if(c.command==='module'){await activate(c.module);return;}
 if(c.command==='native'){const b=actions.get(c.item);if(!b||!d?.contains(b)||!visible(b)||!(djAction254(d,b)||safeLabel(labelOf(b))||(d.classList.contains('a231-preview')&&labelOf(b)==='Selecionar')))throw Error('Tela mudou. Aguarde a atualização.');b.click();return;}
 if(c.command==='nativeSearch'){const input=searchBox(d);if(!input)throw Error('Pesquisa indisponível.');input.value=c.query;input.dispatchEvent(new Event('input',{bubbles:true}));return;}
 if(c.command==='resourceBrowse'){await loadCatalog(c.kind);return;}
 if(c.command==='resourcePreview'||c.command==='resourceProject'){
  const kind=catalogKind,r=catalog.find(r=>r.id===c.item);if(!r||kind!==current)throw Error('Selecione o material nesta lista.');const version=r.versions.includes(c.version)?c.version:r.version;
  if(c.command==='resourcePreview'&&await window.mksCentralRemote237.preview(kind,r.id,version))return;
  if(kind==='documents'){if(await window.mksCentralRemote237.preview(kind,r.id,version))return;}
  await activate('aula');await window.mksAula225.remoteProject237(kind,r,version);return;
 }
 if(c.command==='back'&&current==='aula'&&d&&!d.classList.contains('a225-dialog')){await safeClose(d);return;}
 if(c.command==='back'&&current!=='aula'){if(current==='whiteboard'&&window.mksCentralRemote237.board()){await window.mksWhiteboard228.close();current='';return;}if(d){await safeClose(d);return;}current='';return;}
 if(current==='audio'&&d?.classList.contains('mks182-audio'))return window.mksAudio182.remoteCommand237(c);
 if(current==='video'&&d?.classList.contains('mks206-library'))return window.mksVideo206.remoteCommand237(c);
 if(current==='aula'||c.command==='open'){if(c.command==='open'&&current!=='aula')return activate('aula');return window.mksAula225.remoteCommand236(c);}
 throw Error('Comando não disponível neste recurso.');
}
document.addEventListener('click',e=>{const b=e.target.closest?.('button[id]');if(!b)return;const k=Object.keys(modules).find(k=>modules[k][0]===b.id||b.id.startsWith(modules[k][0]+'-')&&modules[k][0]);if(k){current=k;generation++;catalogKind='';catalog=[];catalogLoading='';}},true);
window.mksRemoteContext237={state,command,clear241:()=>{clear244();dismiss241();pointer239?.remove();leave249();fullPrompt239?.remove();fullWanted239=false;}};
})();
