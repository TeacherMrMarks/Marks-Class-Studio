// V193 — presentation and matching only; no writes to the library.
export function normalizeLibrary193(value:unknown):string {
 return String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
export function matchLibrary193(query:string, fields:unknown[]):boolean {
 const hay=normalizeLibrary193(fields.join(' '));
 return normalizeLibrary193(query).split(' ').filter(Boolean).every(term=>hay.includes(term));
}
export function purposeLibrary193(purpose:string, titles:unknown[]):boolean {
 const name=normalizeLibrary193(titles.join(' '));
 if(purpose==='reclassification')return /\breclassifica(?:cao|coes)\b/.test(name);
 if(purpose==='independent')return /\bestudos?\s+independentes?\b/.test(name);
 return true;
}
export function setupLibraryFilters193(dialog:HTMLDialogElement, repaint:()=>void) {
 const anchor=dialog.querySelector<HTMLElement>('.v193-filter-anchor')!,button=anchor.querySelector<HTMLButtonElement>('[data-filter-toggle]')!,panel=anchor.querySelector<HTMLElement>('.v193-filter-panel')!,indicator=button.querySelector<HTMLElement>('[data-filter-count]')!;
 const controls=[...panel.querySelectorAll<HTMLSelectElement>('select')];
 const defaultValues:Record<string,string>={libraryGradeFilter:'',libraryComponentFilter:'all',libraryTypeFilter:'all',libraryPurposeFilter:'all'};
 function update(){const count=controls.filter(s=>!s.hidden&&s.id in defaultValues&&s.value!==defaultValues[s.id]).length;indicator.hidden=!count;indicator.textContent=String(count);button.classList.toggle('has-filters',count>0);}
 function position(){if(panel.hidden)return;const a=anchor.getBoundingClientRect(),d=dialog.getBoundingClientRect();const top=Math.max(d.top,0)+6,bottom=Math.min(d.bottom,window.innerHeight)-6,left=Math.max(d.left,0)+8,right=Math.min(d.right,window.innerWidth)-8;const w=Math.max(1,Math.min(310,right-left));panel.style.width=w+'px';panel.style.left=(Math.max(left,Math.min(a.right-w,right-w))-a.left)+'px';panel.style.right='auto';const below=bottom-a.bottom-5,above=a.top-top-5;const natural=panel.scrollHeight+2;let y=a.bottom+5;if(below<Math.min(natural,250)&&above>below)y=Math.max(top,a.top-5-Math.min(natural,above));else if(below<Math.min(natural,250))y=Math.max(top,bottom-Math.min(natural,bottom-top));panel.style.top=(y-a.top)+'px';panel.style.maxHeight=Math.max(1,bottom-y)+'px';}
 function close(restore=false){panel.hidden=true;button.setAttribute('aria-expanded','false');if(restore)button.focus({preventScroll:true});}
 function open(){panel.hidden=false;button.setAttribute('aria-expanded','true');position();}
 button.addEventListener('click',()=>panel.hidden?open():close());
 panel.querySelector('[data-filter-close]')!.addEventListener('click',()=>close(true));
 panel.querySelector('[data-filter-clear]')!.addEventListener('click',()=>{for(const s of controls){if(s.id in defaultValues)s.value=defaultValues[s.id];else if(s.id==='libraryListOrder')s.value='recent';}repaint();update();});
 panel.addEventListener('change',update);
 document.addEventListener('pointerdown',e=>{if(!panel.hidden&&e.target instanceof Node&&!anchor.contains(e.target))close();},true);
 document.addEventListener('focusin',e=>{if(!panel.hidden&&e.target instanceof Node&&!anchor.contains(e.target))close();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();e.stopImmediatePropagation();close(true);}},true);
 dialog.addEventListener('close',()=>close());
 window.addEventListener('resize',position);
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(position).observe(dialog);
 return {close,update,position};
}
