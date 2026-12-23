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
 if(d.classList.contains('mks182-audio'))return 'audio';if(d.classList.contains('mks206-library'))return 'video';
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
function safeActions(d){
 actions=new Map();if(!d)return [];
 const out=[];
 for(const b of d.querySelectorAll('button')){const label=labelOf(b);if(!visible(b)||!(safeLabel(label)||dialogNav266(b,d)||(d.classList.contains('a231-preview')&&label==='Selecionar')))continue;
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
 if(el&&protectedPointer279(el))throw Error('Esta ação exige interação local na Central.');
 if(el&& !el.dispatchEvent(new MouseEvent('contextmenu',{clientX:x,clientY:y,bubbles:true,cancelable:true,button:2,view:window})))return;
 const menu=menu241=document.createElement('div');menu.className='context241';menu.setAttribute('role','menu');
 function action(label,fn){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>{dismiss241();fn();};menu.append(b);}
 const target=scrollHost241(el,0,1);
 const folder=el?.closest('button');if((folder246(folder)&&safe246(folder)&&(!d||d.contains(folder)))||(folder?.matches('.a228-folder')&&aulaNav279(folder,d)))action('Abrir pasta',()=>folder.click())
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
const editor242='[data-editor-page][contenteditable=true],.textbox-content[contenteditable=true],.answer-key-editor[contenteditable=true],input[type=search],input[type=text]:not([readonly]),input:not([type]):not([readonly]),textarea:not([readonly])'
function allowed242(e,d){return e?.matches(editor242)&&(!d||d.contains(e))&&!e.closest('.mks-remote236,[inert],form,[hidden],[autocomplete=one-time-code],[autocomplete=current-password],[autocomplete=new-password],[inputmode=numeric]')&&!e.disabled&&!e.readOnly&&!/(senha|password|pin|token|secret|otp)/i.test([e.id,e.name,e.autocomplete].join(' '))&&e.getClientRects().length}
function folder246(b){
 return !!b?.matches('.mks206-folder,.mks188-foldername,.mks209-folderline button:first-child,.mks182-folders button[aria-expanded],[role=treeitem],button[data-folder],button[data-path]')
}
function safe246(el){
 return visible(el)&&!el.closest('form,[inert],.danger,[aria-disabled=true],.mks-remote236')&&!el.matches(':disabled')&&!/excluir|remover|revogar|excluir|apagar|substituir|salvar|exclusão|autorizar|desconectar|enviar|pagamento|senha|baixar|exportar|importar|permanente/i.test([el.id,el.title,el.getAttribute('aria-label'),el.textContent].join(' '))
}
// V266 — navigation actions must be recognized even with bilingual labels or decorative arrows.
function cleanNavLabel266(value){return String(value||'').trim().replace(/^[\s‹«←→×✕✖❮❯]+|[\s›»←→×✕✖❮❯]+$/g,'').trim();}
function closeLabel266(value){const raw=String(value||'').trim();return /^(?:×|✕|✖|‹|←)$/.test(raw)||/^(?:fechar|close|voltar|back|cancelar|cancel)(?: (?:biblioteca|janela|prévia|visualização|menu|para atividades|à lista))?$/i.test(cleanNavLabel266(raw));}
// V279 — only the explicit, non-destructive Aula navigation controls.
function aulaNav279(b,d){
 if(!d?.matches?.('.a225-dialog,.a225-picker')||!b||b.closest('dialog')!==d||!d.contains(b)||!visible(b)||b.matches(':disabled,[aria-disabled=true],[data-delete],[data-remove]')||b.closest('form,[inert],.danger,[hidden],[aria-disabled=true],.mks-remote236'))return false;
 if(b.matches('.a225-grid > button.a225-tile,.a228-media-list > button.a228-folder,.a228-crumb > button,button.a231-preview-btn'))return true;
 return b.matches('.a225-row > button.a225-primary,.a231-preview-footer > button.a225-primary')&&/^(Selecionar|Projetar)$/.test(norm(b.textContent));
}
function dialogNav266(b,d){
 if(aulaNav279(b,d))return true;
 if(!d||!d.contains(b)||!safe246(b)||b.closest('dialog')!==d)return false;
 const caption=norm(b.textContent),name=labelOf(b);
 if(closeLabel266(name)||closeLabel266(caption)||b.matches('.p160-back,.tm109-head button[id$="Close"],.top170 button[aria-label="Fechar"]'))return true;
 if(b.matches('.shortcut170')&&b.closest('.p158-dialog,.popup170')&&/^(?:Turma|Convidados|Participantes|Ajustes|Áudio|Histórico|Meus bingos|Conteúdo|Cartelas|Conferir bingo)$/i.test(cleanNavLabel266(caption)))return true;
 return /^(?:atualizar|reiniciar|tela cheia|reduzir|full-screen projection|pdf preview|ouvir novamente|gerenciar|selecionar|escolher|anterior|próxima|próximo|voltar|back|close|fechar)(?:[\s:]+[^<>]{1,65})?$/i.test(cleanNavLabel266(name))&& !/senha|conta|token|dispositivo|permanente|excluir|apagar|revogar|substituir|salvar/i.test(name+' '+caption);
}
async function escape266(d){
 if(shade244?.isConnected){shade244.remove();return;}
 if(d){if(d.matches('#settingsDialog,[id*=auth i],[id*=login i]'))throw Error('Feche esta janela na Central.');await safeClose(d);return;}
 const fly=document.querySelector('.mks-fly135:not([hidden])');if(fly){fly.querySelector('.dismiss161')?.click();return;}
 const nav=document.getElementById('v45Nav');if(nav&&!nav.hidden){document.getElementById('v45NavToggle')?.click();return;}
 if(window.mksCentralRemote237?.board()){await window.mksWhiteboard228?.close();return;}
 if(window.mksAula225?.remoteState236()?.view!=='closed'&&window.mksAula225){await window.mksAula225.remoteClose237();return;}
 const field=document.activeElement;if(allowed242(field,null))field.blur();
}
// V279 — touchpad clicks use actual DOM hit-testing, not a list of button names.
// Only the paired/approved remote session reaches this handler. Browser-native
// authentication, pairing and file/permission dialogs still require local interaction.
function protectedPointer279(el){
 return !!el.closest('.mks-remote236,#passwordDialog,[id*=auth i][role=dialog],dialog[id*=login i],input[type=password],input[autocomplete=one-time-code],input[type=file],[inert],[hidden],[aria-disabled=true],:disabled');
}
function pointerHit279(){
 const x=px239*innerWidth,y=py239*innerHeight;
 let el=document.elementFromPoint(x,y);
 if(el?.shadowRoot?.elementFromPoint){const inner=el.shadowRoot.elementFromPoint(x,y);if(inner)el=inner;}
 return {el,x,y};
}
function selectPointer279(select,x,y){
 dismiss241();
 const menu=menu241=document.createElement('div');menu.className='context241';menu.setAttribute('role','listbox');menu.setAttribute('aria-label',select.getAttribute('aria-label')||'Escolher opção');
 menu.style.cssText='max-height:min(60vh,340px);overflow:auto;min-width:180px';
 for(const opt of select.options){
  const b=document.createElement('button');b.type='button';b.textContent=(opt.selected?'✓  ':'')+opt.textContent;b.disabled=opt.disabled||!!opt.closest('optgroup[disabled]');b.onclick=()=>{
   dismiss241();if(!select.isConnected||select.disabled||b.disabled)return;
   if(select.multiple)opt.selected=!opt.selected;else select.selectedIndex=opt.index;
   select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));
  };menu.append(b);
 }
 const close=document.createElement('button');close.type='button';close.textContent='Cancelar';close.onclick=dismiss241;menu.append(close);
 (select.closest('dialog')||document.fullscreenElement||document.body).append(menu);
 menu.style.left=Math.max(0,Math.min(x,innerWidth-menu.offsetWidth-8))+'px';menu.style.top=Math.max(0,Math.min(y,innerHeight-menu.offsetHeight-8))+'px';
}
let lastPointer279=null;
function click239(d){
 const {el,x,y}=pointerHit279();if(!el)return;
 if(menu241){const b=el.closest('button');if(b&&menu241.contains(b)&&!b.disabled)b.click();else dismiss241();return;}
 if(el.id==='clock245'&&!d){el.shadowRoot?.querySelector('button')?.click();return;}
 if(protectedPointer279(el))throw Error('Esta ação exige interação local na Central.');
 // Hit testing already respects modal top layers; do not reject a visible
 // element based on the order in which dialogs were observed.
 const fly=document.querySelector('.mks-fly135:not([hidden])');
 if(!d&&fly&&!fly.contains(el)&&!el.closest('[aria-controls$="-fly135"]'))fly.querySelector('.dismiss161')?.click();
 if(!el.isConnected)return;
 const select=el.closest('select');if(select){select.focus();selectPointer279(select,x,y);return;}
 const input=el.closest('input,textarea,[contenteditable=true]');
 if(input?.matches('input[type=range]')){
  const r=input.getBoundingClientRect(),min=Number(input.min||0),max=Number(input.max||100),step=input.step==='any'?0:Number(input.step||1),rtl=getComputedStyle(input).direction==='rtl';
  let f=Math.max(0,Math.min(1,(x-r.left)/Math.max(1,r.width)));if(rtl)f=1-f;
  let v=min+f*(max-min);if(step>0)v=min+Math.round((v-min)/step)*step;input.value=String(Math.max(min,Math.min(max,v)));input.focus({preventScroll:true});
  input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));return;
 }
 const control=el.closest('button,a[href],input,textarea,summary,[tabindex],[contenteditable=true]');
 const event=(type,buttons=0,detail=1)=>new MouseEvent(type,{clientX:x,clientY:y,button:0,buttons,bubbles:true,cancelable:true,composed:true,view:window,detail});
 const pointerEvent=(type,buttons)=>new PointerEvent(type,{pointerId:279,pointerType:'mouse',isPrimary:true,clientX:x,clientY:y,button:0,buttons,bubbles:true,cancelable:true,composed:true,view:window});
 const down=typeof PointerEvent!=='function'||el.dispatchEvent(pointerEvent('pointerdown',1));
 if(!el.isConnected)return;
 if(down&&el.dispatchEvent(event('mousedown',1))){if(control?.focus)control.focus({preventScroll:true});else if(input?.focus)input.focus({preventScroll:true});}
 if(input?.isContentEditable){const pos=document.caretPositionFromPoint?.(x,y),r=document.caretRangeFromPoint?.(x,y),node=pos?.offsetNode||r?.startContainer;if(node&&input.contains(node))getSelection().collapse(node,pos?.offset??r.startOffset);}
 if(!el.isConnected)return;
 if(typeof PointerEvent==='function')el.dispatchEvent(pointerEvent('pointerup',0));if(!el.isConnected)return;
 if(down)el.dispatchEvent(event('mouseup'));if(!el.isConnected)return;
 // A coordinate-bearing click bubbles from the exact child, as with a mouse.
 // Its default behavior activates labels, links, checkboxes, buttons and details.
 el.dispatchEvent(event('click'));lastPointer279={el,x,y};
}
function doublePointer279(){
 const {el,x,y}=pointerHit279();
 if(!el||protectedPointer279(el)||!lastPointer279||lastPointer279.el!==el||!el.isConnected)return;
 if(!el.closest('button,a,input,textarea,select,summary,[role=button],[contenteditable=true]')&&el.closest('.a225-material'))return window.mksAula225.remoteCommand236({command:'plus'});
 el.dispatchEvent(new MouseEvent('dblclick',{clientX:x,clientY:y,button:0,bubbles:true,cancelable:true,composed:true,view:window,detail:2}));
}
async function full239(){if(document.fullscreenElement){await document.exitFullscreen();return;}if(fullWanted239&&fullPrompt239?.isConnected){fullPrompt239.remove();fullWanted239=false;return;}try{await document.documentElement.requestFullscreen();return;}catch{}fullWanted239=true;const b=document.createElement('button');fullPrompt239=b;b.className='remote-full-prompt239';b.textContent='Controle remoto: clique aqui para entrar em tela cheia';b.onclick=async()=>{try{await document.documentElement.requestFullscreen();}catch{b.textContent='Use F11 no Chromebook para ativar tela cheia.';}finally{fullWanted239=false;setTimeout(()=>b.remove(),1500);}};pointerTarget239().append(b);throw Error('O navegador exige um clique na Central para entrar em tela cheia. Solicitação exibida no Chromebook.');}
async function home239(){for(let i=0;i<8;i++){const d=top();if(d&&!d.classList.contains('a225-dialog')){await safeClose(d);continue;}if(window.mksCentralRemote237?.board()){if(!await window.mksWhiteboard228.close())throw Error('Confirme o quadro na Central.');continue;}if(window.mksAula225&&window.mksAula225.remoteState236().view!=='closed'){await window.mksAula225.remoteClose237();continue;}if(!d)break;await safeClose(d);}if(top()||window.mksCentralRemote237?.board())throw Error('Finalize a janela atual na Central.');document.getElementById('v45Editor')?.click();current='';lastDialog=null;catalog=[];catalogKind='';generation++;}
function state(){const d=syncContext(),aula=window.mksAula225?.remoteState236()||{},base={module:current,screen:rawTitle(d)||modules[current]?.[1]||'General Menu',view:current?'native':'menu',full:!!document.fullscreenElement,fullPending:fullWanted239&&!!fullPrompt239?.isConnected,menu:menu(),actions:safeActions(d),searchable:!!searchBox(d)};
 if(window.mksCentralRemote237?.board()&&!d){return {...base,...window.mksWhiteboard228.remoteState239(),module:'whiteboard',screen:'Quadro branco',board:true,view:'board'};}
 if((current==='bingo'||current==='draw')&&window.mksPed158?.remoteState239()){return {...base,...window.mksPed158.remoteState239(),view:'game'};}
 if(current==='audio'){const m=window.mksAudio182?.remoteState237();if(m&&d?.classList.contains('mks182-audio'))return {...base,...m};}
 if(current==='video'){const m=window.mksVideo206?.remoteState237();if(m&&d?.classList.contains('mks206-library'))return {...base,...m};}
 if(current==='aula'||aula.board){const nested=d&&!d.classList.contains('a225-dialog');return {...base,...aula,full:!!document.fullscreenElement,module:'aula',screen:nested?rawTitle(d)||aula.screen:aula.screen,view:aula.board?'projection':nested?'native':aula.view};}
 if(catalogs.has(current)&&d&&(d.id==='questionsDialog'||d.id==='libraryDialog'||current==='keys'||current==='weekly'))return {...base,view:'catalog',choicesKind:catalogKind,choices:catalog};
 return base;
}
async function safeClose(d){if(!d||!d.open)return;if(d.id==='questionsDialog'&&document.querySelector('#questionsDialog .qb-identification')?.getClientRects().length&&document.querySelector('#qbSave')?.getClientRects().length)throw Error('Finalize a edição na Central antes de trocar.');
 const close=[...d.querySelectorAll(':scope > header button,:scope > .modal-head button,:scope > .tm109-head button,:scope > .top170 button,:scope > button')].find(b=>visible(b)&&b.closest('dialog')===d&&safe246(b)&&(closeLabel266(labelOf(b))||closeLabel266(b.textContent)));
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
 if(c.text==='\x1b'){await escape266(d);return;}
 let field=document.activeElement
 if(!allowed242(field,d)&&!d&&window.mksCentralRemote237?.board())field=document.querySelector('[data-editor-page][contenteditable=true]')
 if(!allowed242(field,d))throw Error('Clique primeiro na área de texto da Central.')
 field.focus()
 for(const t of c.text.split(/([\b\n\t\x11-\x14\x1b\x7f])/).filter(Boolean)){
 if(t==='\x1b'){await escape266(top());return}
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
 if(c.command==='touchDouble')return doublePointer279();
 if(c.command==='touchClick'){showPointer239();return click239(d);}
 if(['gameAction','gameField','gameNumber'].includes(c.command)){if(!['bingo','draw'].includes(current))throw Error('Abra o jogo primeiro.');return window.mksPed158.remoteCommand239(c);}
 if(['boardAction','boardText'].includes(c.command)){if(d||!window.mksCentralRemote237?.board())throw Error('Feche a janela atual e abra o quadro branco.');return window.mksWhiteboard228.remoteCommand239(c);}
 if(c.command==='module'){await activate(c.module);return;}
 if(c.command==='native'){const b=actions.get(c.item);if(!b||!d?.contains(b)||!visible(b)||!(safeLabel(labelOf(b))||dialogNav266(b,d)||(d.classList.contains('a231-preview')&&labelOf(b)==='Selecionar')))throw Error('Tela mudou. Aguarde a atualização.');b.click();return;}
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
window.mksRemoteContext237={state,command,clear241:()=>{clear244();dismiss241();pointer239?.remove();fullPrompt239?.remove();fullWanted239=false;}};
})();
