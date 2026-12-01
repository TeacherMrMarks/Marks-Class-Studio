import {singleParagraphRowV73} from './ruler-selection-v641';
// Alternative rows retain their semantic markup and hanging label. No reparenting.
const pxmm=96/25.4;
export function alternativeRowV631(el:HTMLElement):boolean{
 if(el.matches('.qb-alt-line'))return singleParagraphRowV73(el)&&(!!el.querySelector(':scope > .qb-alt-letter')||/^\s*[A-J][).]\s*/i.test(el.textContent||''));
 return el.matches('p,div,blockquote')&&!el.querySelector('p,div,table,ol,ul,img,.image-placeholder,[data-q-link]')&&/^\s*[A-J][).]\s*/i.test(el.textContent||'');
}
function scaleOf(ed:HTMLElement){return ed.offsetWidth?ed.getBoundingClientRect().width/ed.offsetWidth:1;}
export function labelLeftV631(el:HTMLElement):number{
 const label=el.querySelector<HTMLElement>(':scope > .qb-alt-letter');
 if(label)return label.getBoundingClientRect().left;
 const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),r=document.createRange();while(w.nextNode()){const t=w.currentNode as Text,i=t.data.search(/\S/);if(i<0)continue;r.setStart(t,i);r.setEnd(t,i+1);const b=r.getBoundingClientRect();if(b.width)return b.left;}return el.getBoundingClientRect().left;
}
function zeroLeft(el:HTMLElement){for(const p of ['margin-inline','margin-inline-start','padding-inline','padding-inline-start'])el.style.removeProperty(p);el.style.marginLeft='0mm';el.style.paddingLeft='0mm';el.style.textIndent='0mm';}
export function normalizeAlternativeV631(el:HTMLElement,wide=false){
 zeroLeft(el);el.style.boxSizing='border-box';el.style.minWidth='0';el.style.width='auto';el.style.maxWidth='100%';
 if(wide){el.style.marginRight='0mm';el.style.paddingRight='0mm';el.style.removeProperty('margin-inline-end');el.style.removeProperty('padding-inline-end');el.style.clear='both';}
 if(el.matches('.qb-alt-line')){const label=el.querySelector<HTMLElement>(':scope > .qb-alt-letter');if(label)zeroLeft(label);const content=el.querySelector<HTMLElement>(':scope > .qb-alt-content');if(content){zeroLeft(content);content.style.minWidth='0';for(const p of content.querySelectorAll<HTMLElement>('p,div,blockquote')){if(p.closest('table,ul,ol')||p.querySelector('img,.image-placeholder,table'))continue;zeroLeft(p);}}}
}
// Align every selected label to one absolute position, not a per-row delta.
// Clear a preceding float only on the selected rows when the page edge is requested.
// Never detach a row, alter the enclosing question, or use negative margins over an image.
export function alignAlternativesV631(rows:HTMLElement[],ed:HTMLElement,target?:number,wide=false){
 if(!rows.length)return false;const scale=scaleOf(ed)||1;
 const css=getComputedStyle(ed),bounds=ed.getBoundingClientRect(),pageLeft=bounds.left+((parseFloat(css.paddingLeft)||0)+(parseFloat(css.borderLeftWidth)||0))*scale;
 const toEdge=wide||target!==undefined&&target<=pageLeft+3*scale;
 for(const row of rows)normalizeAlternativeV631(row,toEdge);
 const desired=toEdge?pageLeft:target??Math.max(...rows.map(labelLeftV631));
 // If a column or float imposes a higher minimum, align the selection to that
 // available edge rather than overlap an image or escape its semantic container.
 const common=Math.max(desired,...rows.map(labelLeftV631));
 for(const row of rows){const base=labelLeftV631(row);const parent=row.parentElement;const available=parent?parent.getBoundingClientRect().right-base:row.getBoundingClientRect().width;const mm=Math.max(0,Math.min((common-base)/scale/pxmm,Math.max(0,available/scale/pxmm-20)));row.style.marginLeft=mm+'mm';}
 return rows.every(row=>Math.abs(labelLeftV631(row)-common)<3*scale);
}
