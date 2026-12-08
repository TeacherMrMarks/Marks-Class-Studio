// Paint legacy question numbering without rewriting text, links, page coordinates or images.
export function decorateLegacyV69(root:HTMLElement){
 const excluded='.qb-part-text,.mks-v57-context,.qb-part-images,.qb-part-lines,.mks-v68-vocabulary,.mks-answer-sheet-v62,.mks-cut-card-v641,table,ol,ul,.ped-answer-line,.mks-response-fill';
 const markers='.qb-number,.qb-alt-letter,.v69-legacy-number,.v69-legacy-letter';
 // Only the marker itself may be painted. Strip styling classes from malformed
 // wrappers, not their text or formatting. Never rewrite content-bearing nodes.
 const normalize=()=>{for(const el of root.querySelectorAll<HTMLElement>(markers)){
   if(!root.contains(el))continue;const numeric=el.matches('.qb-number,.v69-legacy-number');const text=el.textContent||'';const match=(numeric?/^(\s*)(\d+\s*[.)])(\s*)$/:/^(\s*)([A-J]\s*[.)])(\s*)$/).exec(text);
   if(!text.trim()){el.classList.add('v74-marker-empty');el.classList.remove('v74-marker-clean');continue;}
   if(!match||el.querySelector('img,table,svg,br,div,p,li,[data-q-link]')){el.classList.remove('qb-number','qb-alt-letter','v69-legacy-number','v69-legacy-letter','v74-marker-clean','v74-marker-empty','mks-v602-empty-number');continue;}
   el.classList.remove('v74-marker-empty','mks-v602-empty-number');el.classList.add('v74-marker-clean');
   if(el.childNodes.length!==1||el.firstChild?.nodeType!==Node.TEXT_NODE||match[1]||match[3]){if(match[1])el.before(document.createTextNode(match[1]));if(match[3])el.after(document.createTextNode(match[3]));el.textContent=match[2];}
 }};normalize();
 for(const p of root.querySelectorAll<HTMLElement>('p,div,h1,h2,h3,h4,h5,h6')){
   if(!p.closest('.qb-question-block,.editor')||p.closest(excluded)||p.matches(markers)||p.querySelector('p,div,h1,h2,h3,h4,h5,h6'))continue;
   const text=p.textContent||'';const m=/^(\s*)(\d+\s*[.)]|[A-J][.)])(?=\s|$|[A-Za-zÀ-ÿ])/.exec(text);if(!m)continue;
   const numeric=/^\d/.test(m[2]);if(!numeric&&!p.closest('.qb-question-block,.qb-part-response,.qb-part-command'))continue;
   const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let pos=0;let first:Text|null=null,last:Text|null=null,a=0,b=0;const from=m[1].length,to=from+m[2].length;
   while(walker.nextNode()){const n=walker.currentNode as Text;const next=pos+n.length;if(!first&&next>from){first=n;a=from-pos;}if(first&&next>=to){last=n;b=to-pos;break;}pos=next;}
   if(!first||!last||first.parentElement?.closest(markers)||last.parentElement?.closest(markers))continue;
   const range=document.createRange();range.setStart(first,a);range.setEnd(last,b);if(range.cloneContents().querySelector(markers))continue;
   const marker=document.createElement('span');marker.className=numeric?'v69-legacy-number':'v69-legacy-letter';marker.append(range.extractContents());range.insertNode(marker);
 }
 normalize();
 // Legacy reading records may contain six printed open prompts under one bank link.
 // Mark their genuine command prefixes independently, never numbered prose or alternatives.
 for(const cmd of root.querySelectorAll<HTMLElement>('.qb-part-command')){const group=cmd.closest('.qb-question-block');if(!group||group.querySelector('.qb-part-alternatives,.qb-part-generated')||!group.querySelector('.qb-part-text'))continue;const ps=[...cmd.children].filter(e=>e.textContent?.trim());if(ps.length<2||ps.some((p,i)=>p.tagName!=='P'||!p.textContent?.trim().endsWith('?')||!new RegExp('^\\s*'+(i+1)+'[.)]').test(p.textContent||'')))continue;for(const p of ps){const badge=p.querySelector('.qb-number,.v69-legacy-number');if(badge)badge.classList.add('v121-legacy-open','mks-v91-confirmed-question');}}
 // V86: legacy pasted inline highlights sometimes wrap both the number and score.
 // Remove only pale blue prefix wrappers, not the reading-box background.
 for(const point of root.querySelectorAll<HTMLElement>('.v75-question-points')){
   point.style.removeProperty('background');point.style.removeProperty('background-color');
   for(let parent=point.parentElement;parent&&parent!==root&&/^(SPAN|FONT|B|STRONG|MARK|EM|U)$/.test(parent.tagName);parent=parent.parentElement){
     const bg=parent.style.backgroundColor;const rgb=bg.match(/rgba?\(\s*(\d+)[, ]+\s*(\d+)[, ]+\s*(\d+)/i);if(rgb){const [r,g,b]=rgb.slice(1).map(Number);if(b>=185&&g>=150&&b-r>=12&&b>=g-4&&r>=120){parent.style.removeProperty('background');parent.style.removeProperty('background-color');}}
   }
 }
}
export function setupSettingsV69(dialog:HTMLDialogElement,recovery:HTMLButtonElement){
 const host=dialog.querySelector<HTMLElement>('.pdf-options');if(!host)return;host.classList.add('v69-settings-grid');
 const groups=[['Aparência','◈','Personalize o ambiente de trabalho.',['v45Theme','appearanceBtn']],['Backup e recuperação','↻','Proteja seus materiais e recupere registros.',['backupExportBtn','backupLocalV64','backupImportBtn','restoreQuestionBtn115','restoreVariantsBtn116','recovery','activityTrashBtn']],['Nuvem','☁','Gerencie a sincronização.',['syncDiagnosticV68']],['Preferências e conta','⚙','Organize o banco e a segurança da conta.',['manageQuestionFilters','autosaveInterval','keepSession115','passwordBtn','logoutBtn']]] as const;
 for(const [title,icon,desc,ids] of groups){const card=document.createElement('section');card.className='v69-settings-card';const head=document.createElement('div');head.className='v69-settings-head';const symbol=document.createElement('span');symbol.className='v69-settings-symbol';symbol.textContent=icon;const text=document.createElement('div');const h=document.createElement('strong');h.textContent=title;const small=document.createElement('small');small.textContent=desc;text.append(h,small);head.append(symbol,text);card.append(head);for(const id of ids){const item=id==='recovery'?recovery:document.getElementById(id);if(!item)continue;card.append(item instanceof HTMLSelectElement || (item instanceof HTMLInputElement && item.type==='checkbox') ? item.parentElement! : item);}host.append(card);}
}
