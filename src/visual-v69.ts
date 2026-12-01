// Paint legacy question numbering without rewriting text, links, page coordinates or images.
export function decorateLegacyV69(root:HTMLElement){
 const excluded='.qb-part-text,.mks-v57-context,.qb-part-images,.qb-part-lines,.mks-v68-vocabulary,.mks-answer-sheet-v62,.mks-cut-card-v641,table,ol,ul,.ped-answer-line,.mks-response-fill';
 const markers='.qb-number,.qb-alt-letter,.v69-legacy-number,.v69-legacy-letter';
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
}
export function setupSettingsV69(dialog:HTMLDialogElement,recovery:HTMLButtonElement){
 const host=dialog.querySelector<HTMLElement>('.pdf-options');if(!host)return;host.classList.add('v69-settings-grid');
 const groups=[['Aparência','◈','Personalize o ambiente de trabalho.',['v45Theme','appearanceBtn']],['Backup e recuperação','↻','Proteja seus materiais e recupere registros.',['backupExportBtn','backupLocalV64','backupImportBtn','recovery','activityTrashBtn']],['Nuvem e correções','☁','Gerencie a sincronização e o acesso móvel.',['syncDiagnosticV68','scannerAdminV68']],['Preferências e conta','⚙','Organize o banco e a segurança da conta.',['manageQuestionFilters','autosaveInterval','passwordBtn','logoutBtn']]] as const;
 for(const [title,icon,desc,ids] of groups){const card=document.createElement('section');card.className='v69-settings-card';const head=document.createElement('div');head.className='v69-settings-head';const symbol=document.createElement('span');symbol.className='v69-settings-symbol';symbol.textContent=icon;const text=document.createElement('div');const h=document.createElement('strong');h.textContent=title;const small=document.createElement('small');small.textContent=desc;text.append(h,small);head.append(symbol,text);card.append(head);for(const id of ids){const item=id==='recovery'?recovery:document.getElementById(id);if(!item)continue;card.append(item instanceof HTMLSelectElement?item.parentElement!:item);}host.append(card);}
}
