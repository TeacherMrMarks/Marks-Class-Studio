// V63 — presentation of linked teacher keys; never changes the student sheet.
export type LinkedKeyV63={label:string;answer:string;commented:string;answerHtml?:string;commentedHtml?:string};
const esc=(s:string)=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const plain=(s:string)=>s.split(/\r?\n/).map(x=>'<p>'+esc(x)+'</p>').join('');
export function linkedKeyHtmlV63(rows:readonly LinkedKeyV63[],mode:'simple'|'commented',sanitize:(html:string)=>string):string{
 return rows.map(q=>{
  const letter=q.answer.match(/^\s*([A-J])\)\s*/i)?.[1]?.toUpperCase();
  let content=mode==='simple'&&letter?'<p><strong>'+letter+')</strong></p>':sanitize((mode==='simple'?q.answerHtml:q.commentedHtml)||plain(mode==='simple'?q.answer:q.commented));
  if(!content.trim())content=plain('Resposta não cadastrada.');
  // Put the answer label and first text paragraph on the same line, if possible.
  const root=document.createElement('div');root.innerHTML=content;for(const block of root.querySelectorAll<HTMLElement>('p,div,li,blockquote'))if(!block.closest('table')){block.style.textAlign='justify';block.removeAttribute('align');}
  for(const why of root.querySelectorAll<HTMLElement>('.mks-v57-key-why')){const label=document.createElement('strong');label.className='mks-v63-why-label';label.textContent='Justificativa: ';const first=why.firstElementChild;if(first?.tagName==='P')first.prepend(label);else why.prepend(label);}
  const first=root.firstElementChild;if(first?.tagName==='STRONG'&&/^\s*[A-J]\)\s*$/i.test(first.textContent||'')){
   let next=first.nextSibling;while(next?.nodeType===Node.TEXT_NODE&&!next.textContent?.trim()){const n=next;next=next.nextSibling;n.remove();}
   if(next instanceof HTMLElement&&next.tagName==='P'){next.prepend(first,document.createTextNode(' '));}
   else{const p=document.createElement('p');first.before(p);p.append(first);}
  }
  return `<div class="mks-v63-key-entry"><strong class="mks-v63-key-number">${esc(q.label)}.</strong><div class="mks-v63-key-response">${root.innerHTML}</div></div>`;
 }).join('');
}
// A single archive section, derived from saved activities instead of duplicating records.
export type ArchiveRowV63={id:string;title:string;updatedAt:string;component?:string;grade?:string};
export function setupAutomaticArchiveV63<T extends ArchiveRowV63>(options:{rows:()=>T[];decorate:(card:HTMLElement,info:HTMLElement,row:T)=>void;edit:(id:string)=>void;preview:(id:string)=>void;pdf:(id:string)=>void;pending:(id:string)=>boolean}):{refresh:()=>void;isOpen:()=>boolean}{
 const fold=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 const find=()=>[...document.querySelectorAll<HTMLDialogElement>('dialog[open]')].find(d=>d.id!=='answerKeyDialog'&&fold(d.querySelector(':scope > .modal-head strong')?.textContent||'')==='gabarito'&&[...d.querySelectorAll('button')].some(b=>fold(b.textContent||'')==='gabaritos automaticos'));
 let lastHost:HTMLDialogElement|undefined,lastSignature='';
 const refresh=()=>{const host=find();if(!host){lastHost=undefined;lastSignature='';return;}let section=host.querySelector<HTMLElement>(':scope > .mks-v63-archive');
  if(!section){section=document.createElement('section');section.className='mks-v63-archive';section.innerHTML='<div class="mks-v63-archive-head"><strong>Gabaritos automáticos</strong><small>Vinculados às atividades salvas</small></div><div class="mks-v63-archive-list"></div>';host.append(section);lastSignature='';}
  const search=host.querySelector<HTMLInputElement>('input[placeholder*="Pesquisar"]');const order=host.querySelector<HTMLSelectElement>('[data-v56-manual-order] select')?.value||'recent';const q=fold(search?.value||'');const all=options.rows();const rows=all.filter(r=>fold(r.title).includes(q));rows.sort((a,b)=>order==='recent'?(b.updatedAt.localeCompare(a.updatedAt)||a.title.localeCompare(b.title,'pt-BR')):a.title.localeCompare(b.title,'pt-BR',{numeric:true,sensitivity:'base'})*(order==='za'?-1:1));
  const signature=JSON.stringify([all.length,order,q,rows.map(r=>[r.id,r.title,r.updatedAt,r.component,r.grade,options.pending(r.id)])]);if(lastHost===host&&lastSignature===signature)return;lastHost=host;lastSignature=signature;
  const list=section.querySelector('.mks-v63-archive-list')!;section.querySelector('small')!.textContent=all.length+' vinculado(s) às atividades salvas';list.replaceChildren();
  for(const row of rows){const card=document.createElement('article');card.className='library-card mks-v63-auto-card';const info=document.createElement('div');info.className='activity-list-label';const title=document.createElement('strong');title.textContent=row.title;const meta=document.createElement('small');meta.textContent='Automático • '+(options.pending(row.id)?'Sincronização pendente':'Vinculado à atividade');info.append(title,meta);options.decorate(card,info,row);const actions=document.createElement('div');actions.className='card-actions';for(const [name,action] of [['Visualizar',options.preview],['Editar',options.edit],['PDF',options.pdf]] as const){const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>action(row.id);actions.append(b);}card.append(info,actions);list.append(card);}
  if(!rows.length){const p=document.createElement('p');p.className='mks-v63-empty';p.textContent=q?'Nenhum gabarito automático encontrado.':'Nenhum gabarito automático salvo.';list.append(p);}
 };
 let queued=false;const schedule=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;refresh();});};
 new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});document.addEventListener('input',schedule);document.addEventListener('change',schedule);window.setInterval(()=>{if(find())refresh();},1500);schedule();return {refresh,isOpen:()=>!!find()};
}

// Independent rich-text toolbar. Selection is never transferred to the main activity.
export function setupKeyFormattingV63(editor:HTMLElement, changed:()=>void){
 const toolbar=document.createElement('div');toolbar.className='mks-v63-key-tools';toolbar.setAttribute('role','toolbar');toolbar.setAttribute('aria-label','Formatação do gabarito');editor.before(toolbar);
 let range:Range|null=null;let states=[editor.innerHTML],cursor=0;let copied:Record<string,string>|null=null;
 const capture=()=>{const s=getSelection();if(s?.rangeCount&&editor.contains(s.getRangeAt(0).commonAncestorContainer))range=s.getRangeAt(0).cloneRange();};
 const restore=()=>{if(editor.contentEditable!=='true')return false;editor.focus({preventScroll:true});const s=getSelection();if(!s)return false;if(!range||!editor.contains(range.commonAncestorContainer)){range=document.createRange();range.selectNodeContents(editor);range.collapse(false);}s.removeAllRanges();s.addRange(range);return true;};
 const record=()=>{if(states[cursor]!==editor.innerHTML){states=states.slice(0,cursor+1);states.push(editor.innerHTML);cursor++;changed();}capture();};
 const undo=(redo=false)=>{if(editor.contentEditable!=='true')return;const next=cursor+(redo?1:-1);if(next<0||next>=states.length)return;cursor=next;editor.innerHTML=states[cursor];range=null;restore();changed();};
 const exec=(cmd:string,value?:string)=>{if(!restore())return;document.execCommand(cmd,false,value);record();};
 const button=(label:string,tip:string,fn:()=>void)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.title=tip;b.setAttribute('aria-label',tip);b.onpointerdown=e=>{capture();e.preventDefault();};b.onclick=fn;toolbar.append(b);return b;};
 const select=(label:string,values:string[],fn:(s:string)=>void,initial?:string)=>{const s=document.createElement('select');s.title=label;s.setAttribute('aria-label',label);for(const val of values){const o=document.createElement('option');o.value=val;o.textContent=val;s.append(o);}if(initial)s.value=initial;s.onpointerdown=capture;s.onchange=()=>fn(s.value);toolbar.append(s);return s;};
 const blocks=()=>{if(!restore()||!range)return [];const r=range;const sel='p,li,h1,h2,h3,h4,h5,h6,blockquote,td,th,div:not(.mks-v63-key-entry)';return [...editor.querySelectorAll<HTMLElement>(sel)].filter(el=>r.intersectsNode(el)&&![...el.querySelectorAll(sel)].some(child=>r.intersectsNode(child)));};
 const style=(key:string,value:string)=>{for(const b of blocks())b.style.setProperty(key,value);record();};
 button('↶','Desfazer',()=>undo());button('↷','Refazer',()=>undo(true));
 select('Fonte',['Arial','Calibri','Times New Roman','Georgia','Verdana','Tahoma','Courier New'],v=>exec('fontName',v),'Arial');
 const sizes=['8','9','10','11','12','14','16','18','20','24','28','32','36','48'];
 const resize=(v:string)=>{if(!restore())return;document.execCommand('fontSize',false,'7');for(const f of editor.querySelectorAll<HTMLElement>('font[size="7"]')){f.removeAttribute('size');f.style.fontSize=v+'pt';}record();};
 const size=select('Tamanho em pontos',sizes,resize,'12');button('A+','Aumentar fonte',()=>{size.selectedIndex=Math.min(sizes.length-1,size.selectedIndex+1);resize(size.value);});button('A−','Diminuir fonte',()=>{size.selectedIndex=Math.max(0,size.selectedIndex-1);resize(size.value);});
 for(const [label,tip,cmd] of [['B','Negrito','bold'],['I','Itálico','italic'],['U','Sublinhado','underline'],['S','Tachado','strikeThrough'],['x₂','Subscrito','subscript'],['x²','Sobrescrito','superscript'],['≡','Alinhar à esquerda','justifyLeft'],['☰','Centralizar','justifyCenter'],['≡→','Alinhar à direita','justifyRight'],['▤','Justificar','justifyFull'],['• Lista','Marcadores','insertUnorderedList'],['1. Lista','Numeração','insertOrderedList'],['←','Diminuir recuo','outdent'],['→','Aumentar recuo','indent'],['Tx','Limpar formatação','removeFormat']])button(label,tip,()=>exec(cmd));
 for(const [label,cmd,initial] of [['Cor do texto','foreColor','#172b43'],['Realce','hiliteColor','#fff29b']]){const wrap=document.createElement('label');wrap.textContent=label;const c=document.createElement('input');c.type='color';c.value=initial;c.title=label;c.setAttribute('aria-label',label);c.onpointerdown=capture;c.onchange=()=>exec(cmd,c.value);wrap.append(c);toolbar.append(wrap);}
 select('Entrelinhas',['Entrelinhas','0.8','1','1.15','1.35','1.5','2','2.5'],v=>{if(v!=='Entrelinhas')style('line-height',v);});
 select('Espaço após parágrafo',['Espaço após','0','3','6','9','12','18'],v=>{if(v!=='Espaço após')style('margin-bottom',v+'pt');});
 button('Pincel','Copiar/aplicar formatação',()=>{if(!copied){capture();const n=range?.startContainer;const el=n instanceof Element?n:n?.parentElement;if(!el||!editor.contains(el))return;const cs=getComputedStyle(el);copied=Object.fromEntries(['font-family','font-size','font-weight','font-style','color','text-decoration-line','background-color','vertical-align'].map(k=>[k,cs.getPropertyValue(k)]));return;}if(!restore())return;const s=getSelection();if(!s?.rangeCount||s.isCollapsed)return;const r=s.getRangeAt(0);const span=document.createElement('span');for(const [k,v] of Object.entries(copied))span.style.setProperty(k,v);span.append(r.extractContents());r.insertNode(span);s.removeAllRanges();r.selectNodeContents(span);s.addRange(r);copied=null;record();});
 document.addEventListener('selectionchange',capture);editor.addEventListener('input',record);editor.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.altKey)return;const key=e.key.toLowerCase();if(['z','y','r'].includes(key)){e.preventDefault();e.stopPropagation();undo(key!=='z'||e.shiftKey);}});
 return {reset(){range=null;copied=null;states=[editor.innerHTML];cursor=0;for(const el of toolbar.querySelectorAll<HTMLButtonElement|HTMLSelectElement|HTMLInputElement>('button,select,input'))el.disabled=editor.contentEditable!=='true';}};
}
