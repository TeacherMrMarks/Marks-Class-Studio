/* V190: presentation adapter ONLY for the administrative Central on phones.
 * Original controls, data, permissions and event handlers are retained. */
(()=>{'use strict';
const ua=navigator.userAgent||'';
const phone=/iPhone|iPod|Windows Phone|Android.*Mobile/i.test(ua)||navigator.userAgentData?.mobile===true||(navigator.maxTouchPoints>0&&Math.min(screen.width,screen.height)<=600&&matchMedia('(pointer:coarse)').matches&&!/CrOS/i.test(ua));
if(!phone||document.getElementById('home126')||location.pathname.includes('/.netlify/functions/scanner-v68'))return;
const root=document.documentElement;root.classList.add('mks190-phone');
const $=(tag,txt,cls)=>{const e=document.createElement(tag);if(txt)e.textContent=txt;if(cls)e.className=cls;return e;};
const button=(txt,fn)=>{const b=$('button',txt);b.type='button';b.onclick=fn;return b;};
function details(title,cls){const d=$('details',null,cls);d.append($('summary',title));return d;}
function short(b,text){if(!b)return;const label=b.getAttribute('aria-label')||b.textContent.trim();b.title=label;b.setAttribute('aria-label',label);b.textContent=text;}
function audio(d){
 const grid=d.querySelector('.mks182-audiogrid'),tree=d.querySelector('.mks182-folders'),bar=d.querySelector('.mks188-toolbar'),header=d.querySelector(':scope > header'),panel=d.querySelector('.mks182-listpanel');
 if(!grid||!tree||!bar||!header||!panel)return;
 d.dataset.mks190='audio';
 const browse=$('div',null,'mks190-browse'),tabs=$('div',null,'mks190-tabs'),fold=details('Subpastas e playlists','mks190-tree');
 browse.append(tabs,fold);grid.insertBefore(browse,tree);fold.append(tree);
 const items=[['Todos',()=>tree.querySelector('.mks188-root')],['Listening',()=>tree.querySelector('.mks188-tree > .mks188-branch:nth-child(1) > .mks188-tree-row > .mks188-foldername')],['Musics',()=>tree.querySelector('.mks188-tree > .mks188-branch:nth-child(2) > .mks188-tree-row > .mks188-foldername')],['Playlists',()=>tree.querySelector('.mks189-playtree .mks188-toggle')]];
 const btns=items.map(([name,get],i)=>{const b=button('',()=>{const t=get();if(!t)return;if(i===3){if(t.getAttribute('aria-expanded')!=='true')t.click();fold.open=true;}else{t.click();fold.open=i!==0;}});b.append($('span',name),$('small','0'));tabs.append(b);return b;});
 function syncTabs(){items.forEach(([name,get],i)=>{const t=get();const count=(i===3?tree.querySelector('.mks189-playtree .mks188-count'):t?.querySelector('.mks188-count'))?.textContent||'0';btns[i].lastChild.textContent=count;const active=i===0?!!t?.classList.contains('selected'):i===3?!!d.classList.contains('mks189-playlistview'):!!t?.closest('.mks188-branch')?.querySelector('.selected');btns[i].classList.toggle('selected',active);btns[i].setAttribute('aria-pressed',String(active));});}
 new MutationObserver(syncTabs).observe(tree,{childList:true,subtree:true});syncTabs();
 tree.addEventListener('click',e=>{const b=e.target.closest('.mks188-foldername,.mks189-listnode,.mks188-root');if(!b)return;if(b.matches('.mks189-listnode,.mks188-root')||(!b.closest('.mks189-playtree')&&b.previousElementSibling?.disabled))fold.open=false;},true);
 const full=[...header.querySelectorAll('button')].find(b=>b.textContent.includes('Tela cheia'));short(full,'⛶');const pl=[...header.querySelectorAll('button')].find(b=>b.textContent.includes('Playlists'));short(pl,'♫');
 const importBtn=bar.querySelector('button.primary');short(importBtn,'↑ Importar');
 const backup=bar.querySelectorAll('details')[1],extra=[...bar.querySelectorAll(':scope > button')].filter(b=>b!==importBtn);const more=details('⋯ Mais','mks190-more');const morePanel=$('div',null,'mks190-morepanel');more.append(morePanel);bar.append(more);if(backup)morePanel.append(backup);for(const b of extra){morePanel.append(b);b.addEventListener('click',()=>more.open=false);}
 const folders=bar.querySelector('details.mks186-toolbar-group');if(folders)folders.querySelector('summary').textContent='⚙ Pastas';
 // Keep the actual player and all event handlers. The approved mobile Central places it below the list.
 const player=panel.querySelector('.mks182-player');if(player)panel.append(player);
 const sort=panel.querySelector('.mks188-titleline select');if(sort)sort.setAttribute('aria-label','Ordenação dos áudios');
 const trackList=panel.querySelector('.mks182-list');
 function compactMeta(){for(const row of trackList?.querySelectorAll('.mks182-track')||[]){const info=row.querySelector('.mks188-trackinfo'),sz=row.querySelector('.mks188-size'),origin=row.querySelector('.mks189-origin');if(!info||info.querySelector('.mks190-trackmeta'))continue;const small=info.querySelector('small');if(small&&sz){const extra=$('span',' · '+sz.textContent,'mks190-trackmeta');small.append(extra);}if(origin)info.title=[info.querySelector('strong')?.textContent,origin.textContent,sz?.textContent].filter(Boolean).join(' · ');}}
 if(trackList){new MutationObserver(compactMeta).observe(trackList,{childList:true});compactMeta();}
}
function schedule(d){const bar=d.querySelector('.tm109-bar'),wrap=d.querySelector('.tm109-tablewrap'),content=d.querySelector('.tm109-content');if(!bar||!wrap||!content)return;d.dataset.mks190='schedule';
 short(d.querySelector('#tm109SchoolClose'),'×');short(d.querySelector('#tm109SchoolPrint'),'PDF');short(d.querySelector('#tm110SchoolProjectOpen'),'⛶ Tela cheia');short([...bar.querySelectorAll(':scope > button')].find(b=>b.textContent.includes('Alarmes')),'🔔 Alarmes');
 const meta=details('Identificação do horário','mks190-meta');const fields=$('div',null,'mks190-fields');meta.append(fields);const labels=[...bar.querySelectorAll(':scope > label')];bar.prepend(meta);for(const l of labels)fields.append(l);
 const logo=d.querySelector('.tm109-tools');if(logo){const ld=details('Logomarca do PDF','mks190-meta');logo.before(ld);ld.append(logo);}
 const daybar=$('div',null,'mks190-days'),label=$('label','Visualizar'),sel=$('select');sel.setAttribute('aria-label','Dia do quadro de horários');['Semana','Segunda','Terça','Quarta','Quinta','Sexta'].forEach((t,i)=>{const o=$('option',t);o.value=String(i);sel.append(o);});label.append(sel);daybar.append(label,$('small','Toque em uma aula para editar.'));wrap.before(daybar);
 const headings=[...wrap.querySelectorAll('thead th')];['Hora','Seg','Ter','Qua','Qui','Sex'].forEach((n,i)=>{if(headings[i]){headings[i].title=headings[i].textContent;headings[i].textContent=n;}});
 function fit(){wrap.dataset.day=sel.value;wrap.querySelectorAll('tbody tr:is(.tm109-section,.tm109-break) td').forEach(td=>td.colSpan=sel.value==='0'?6:2);}
 sel.onchange=fit;const tbody=d.querySelector('#tm109SchoolGrid');if(tbody)new MutationObserver(fit).observe(tbody,{childList:true});fit();
}
function montage(d){const grid=d.querySelector('.v45-mont-grid'),footer=d.querySelector('.v45-mont-actions'),head=d.querySelector('.modal-head'),bank=d.querySelector('[data-mont-bank]'),list=d.querySelector('[data-mont-selected]');if(!grid||!footer||!head||!bank||!list)return;d.dataset.mks190='montage';
 const seq=list.closest('section'),title=seq?.querySelector('h3');if(seq&&title){const toggle=button('⌄',()=>{const off=seq.classList.toggle('mks190-collapsed');toggle.textContent=off?'›':'⌄';toggle.setAttribute('aria-expanded',String(!off));});toggle.className='mks190-seqtoggle';toggle.setAttribute('aria-label','Mostrar ou ocultar sequência da atividade');toggle.setAttribute('aria-expanded','true');title.append(toggle);}
 const opts=details('⚙ Opções da atividade','mks190-montopts'),optbody=$('div',null,'mks190-optbody');opts.append(optbody);const labels=[...footer.querySelectorAll(':scope > label')];footer.prepend(opts);labels.forEach(l=>optbody.append(l));
 const keep=footer.querySelector('[data-mont-close]'),preview=footer.querySelector('[data-mont-preview]'),send=footer.querySelector('[data-mont-send]');short(keep,'Continuar depois');short(preview,'Visualizar');short(send,'Enviar ao editor');
}
let queued=false;function scan(){queued=false;if(document.getElementById('home126')){root.classList.remove('mks190-phone');return;}for(const d of document.querySelectorAll('dialog[open]:not([data-mks190])')){if(d.matches('.mks189-audio:not(.mks185-mobile-audio)'))audio(d);else if(d.id==='tm109SchoolDialog')schedule(d);else if(d.matches('.v45-montage'))montage(d);}}
function queue(){if(!queued){queued=true;requestAnimationFrame(scan);}}
new MutationObserver(queue).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});queue();
})();
