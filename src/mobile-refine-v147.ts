// Move actual controls, not cloned buttons. Desktop DOM is restored on media changes.
export function setupMobileRefine147(capture:()=>void){
 const media=matchMedia('(max-width: 700px), (max-width: 1100px) and (pointer: coarse)');
 const chrome=document.querySelector<HTMLElement>('.v84-chrome')!,original=chrome.querySelector<HTMLElement>('.v84-tools')!,rail=chrome.querySelector<HTMLElement>('.v84-rail-switch')!;
 const toolbar=document.createElement('div');toolbar.className='mks-toolbar147';toolbar.setAttribute('role','toolbar');toolbar.setAttribute('aria-label','Ferramentas de edição');
 const rows=Array.from({length:3},()=>{const r=document.createElement('div');r.className='mks-row147';toolbar.append(r);return r;});rail.before(toolbar);
 const entries:{node:HTMLElement;marker:Comment;row:HTMLElement}[]=[];
 const add=(row:number,node:HTMLElement|null)=>{if(!node)return;const marker=document.createComment('mks147-control');node.before(marker);entries.push({node,marker,row:rows[row]});};
 const find=(s:string)=>original.querySelector<HTMLElement>(s);
 const command=(s:string)=>find('[data-cmd="'+s+'"]');
 for(const s of ['#fontName','#fontSize','#fontPalette198','#fontColor','[data-font-step="-1"]','[data-font-step="1"]'])add(0,find(s));
 add(0,command('undo'));add(0,command('redo'));
 for(const c of ['bold','italic','underline','strikeThrough','justifyLeft','justifyCenter','justifyRight','justifyFull'])add(1,command(c));
 for(const title of ['Imagem','Tabela','Caixa de texto','Formas','Linhas de resposta'])add(2,original.querySelector<HTMLElement>('.v84-direct button[aria-label="'+title+'"]'));
 const action=(text:string,label:string,fn:()=>void)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.title=label;b.setAttribute('aria-label',label);b.onpointerdown=e=>{capture();e.preventDefault();};b.onclick=fn;rows[2].append(b);return b;};
 action('1.','Inserir número de questão',()=>document.getElementById('insertQuestionNumber123')?.click());
 action('⋯','Mais ferramentas',()=>rail.querySelectorAll<HTMLButtonElement>('button')[1]?.click());
 action('💾','Salvar / Salvar como',()=>document.getElementById('quickSave195')?.click()).classList.add('mks-save147');
 // Secondary controls are grouped into compact tabs, rather than a long scrolling toolbox.
 const secondary=document.createElement('div');secondary.className='mks-secondary-tabs147';secondary.hidden=true;original.before(secondary);
 const categories=[...original.querySelectorAll<HTMLElement>(':scope > .format-group,:scope > .quick-history')];
 function setupCategories(){secondary.replaceChildren();const available=categories.filter(g=>[...g.querySelectorAll<HTMLElement>('button,select,input')].some(x=>!x.hidden&&x.style.display!=='none'));const select=(g:HTMLElement)=>{for(const c of categories)c.classList.toggle('mks-secondary-hidden147',c!==g);for(const b of secondary.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.group===String(categories.indexOf(g))));};for(const g of available){const b=document.createElement('button');b.type='button';b.textContent=g.querySelector('.v84-tool-label')?.textContent||'Ferramentas';b.dataset.group=String(categories.indexOf(g));b.onpointerdown=e=>{capture();e.preventDefault();};b.onclick=()=>select(g);secondary.append(b);}if(available.length)select(available[0]);secondary.hidden=false;}
 const status=document.getElementById('saveStatus');const indicator=document.createElement('small');indicator.className='mks-local-status147';indicator.setAttribute('aria-live','polite');rail.append(indicator);
 const paintStatus=()=>{const text=status?.textContent||'';indicator.textContent=/^Sincronizado/i.test(text)?'Sincronizado':/^Salvo localmente/i.test(text)?'Salvo local':/falha|cheio/i.test(text)?'Falha ao salvar':/pendente|aguardando|salvamento/i.test(text)?'Pendente':'Estado local';indicator.title=text;indicator.dataset.error=String(/falha|cheio/i.test(text));};if(status){new MutationObserver(paintStatus).observe(status,{childList:true,subtree:true,characterData:true});paintStatus();}else indicator.hidden=true;
 const viewport=document.querySelector<HTMLMetaElement>('meta[name=viewport]');const originalViewport=viewport?.content||'width=device-width, initial-scale=1.0, viewport-fit=cover';
 // Custom editor pinch is retained; prevent native input-focus zoom where the browser honors it.

 const sync=()=>{if(media.matches&&!document.documentElement.classList.contains('board197')){entries.forEach(({node,row})=>{if(node.parentElement!==row){if(row===rows[2])row.insertBefore(node,row.querySelector('button[aria-label="Inserir número de questão"]'));else row.append(node);}});toolbar.hidden=false;setupCategories();if(viewport)viewport.content=originalViewport+', maximum-scale=1';}else{entries.forEach(({node,marker})=>{if(node.previousSibling!==marker)marker.after(node);});toolbar.hidden=true;secondary.hidden=true;for(const {node} of entries)if(node.matches('[data-cmd=bold],[data-cmd=italic],[data-cmd=underline],[data-cmd=strikeThrough],[data-cmd^=justify]'))node.removeAttribute('aria-pressed');categories.forEach(g=>g.classList.remove('mks-secondary-hidden147'));if(viewport)viewport.content=originalViewport;}};
 sync();media.addEventListener('change',sync);let board=document.documentElement.classList.contains('board197');new MutationObserver(()=>{const now=document.documentElement.classList.contains('board197');if(now!==board){board=now;sync();}}).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 toolbar.addEventListener('pointerdown',e=>{capture();if((e.target as Element).closest('button'))e.preventDefault();});
 const active=()=>{if(!media.matches)return;const selection=getSelection();if(!selection?.rangeCount||!document.getElementById('pagesMount')?.contains(selection.anchorNode))return;for(const c of ['bold','italic','underline','strikeThrough','justifyLeft','justifyCenter','justifyRight','justifyFull']){const b=toolbar.querySelector('[data-cmd="'+c+'"]');if(b)try{b.setAttribute('aria-pressed',String(document.queryCommandState(c)));}catch{}}};
 document.addEventListener('selectionchange',active);toolbar.addEventListener('click',()=>requestAnimationFrame(active));
}
