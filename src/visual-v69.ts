// Paint legacy question numbering without rewriting text, links, page coordinates or images.
export function decorateLegacyV69(root:HTMLElement){
 for(const p of root.querySelectorAll<HTMLElement>('p,li')){
   const block=p.closest('.qb-question-block');
   if(!block&&!p.closest('.editor'))continue;
   if(p.closest('.qb-part-text,.qb-part-images,.qb-part-lines,.mks-v68-vocabulary,.mks-answer-sheet-v62')||p.querySelector('p,li,.qb-number,.qb-alt-letter,.v69-legacy-number,.v69-legacy-letter'))continue;
   const walker=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let first:Text|null=null;while(walker.nextNode()){const n=walker.currentNode as Text;if(n.data.trim()){first=n;break;}}
   if(!first)continue;if(!block&&!first.parentElement?.closest('strong,b')&&!p.closest('.qb-part-command,.qb-part-response'))continue;const m=/^(\s*)(\d{1,3}[.)]|[A-J][.)])(?=\s|$|[A-Za-zÀ-ÿ])/.exec(first.data);if(!m)continue;
   const marker=document.createElement('span');marker.className=/^\d/.test(m[2])?'v69-legacy-number':'v69-legacy-letter';marker.textContent=m[2];const rest=first.splitText(m[1].length);rest.deleteData(0,m[2].length);rest.before(marker);
 }
}
export function setupSettingsV69(dialog:HTMLDialogElement,recovery:HTMLButtonElement){
 const host=dialog.querySelector<HTMLElement>('.pdf-options');if(!host)return;host.classList.add('v69-settings-grid');
 const groups=[['Aparência','◈','Personalize o ambiente de trabalho.',['v45Theme','appearanceBtn']],['Backup e recuperação','↻','Proteja seus materiais e recupere registros.',['backupExportBtn','backupLocalV64','backupImportBtn','recovery','activityTrashBtn']],['Nuvem e correções','☁','Gerencie a sincronização e o acesso móvel.',['syncDiagnosticV68','scannerAdminV68']],['Preferências e conta','⚙','Organize o banco e a segurança da conta.',['manageQuestionFilters','autosaveInterval','passwordBtn','logoutBtn']]] as const;
 for(const [title,icon,desc,ids] of groups){const card=document.createElement('section');card.className='v69-settings-card';const head=document.createElement('div');head.className='v69-settings-head';const symbol=document.createElement('span');symbol.className='v69-settings-symbol';symbol.textContent=icon;const text=document.createElement('div');const h=document.createElement('strong');h.textContent=title;const small=document.createElement('small');small.textContent=desc;text.append(h,small);head.append(symbol,text);card.append(head);for(const id of ids){const item=id==='recovery'?recovery:document.getElementById(id);if(!item)continue;card.append(item instanceof HTMLSelectElement?item.parentElement!:item);}host.append(card);}
}
