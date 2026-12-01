// Keep paragraph formatting and question identity separate from column layout.
const plainSelector='p,h1,h2,h3,h4,h5,h6,div';
const protectedSelector='table,li,ul,ol,.qb-alt-line,.qb-drawing-boxes,.qb-image-matching,.qb-part-text,.mks-v57-context,.ped-answer-lines,.mks-response-row,.image-placeholder';
const columnSelector='.column-section,.import-columns,.qb-structured';
export function plainParagraphV601(el:HTMLElement,ed:HTMLElement){
 return el!==ed&&ed.contains(el)&&el.matches(plainSelector)&&!el.closest(protectedSelector)&&!el.matches('.qb-question-block,.qb-structured,.qb-part-response,.qb-part-prompt,.qb-part-command,.qb-col-left,.qb-col-right,.mks-column-cell,.column-section,.import-columns,[data-q-link]')&&!el.querySelector('p,div,table,ul,ol,img,.image-placeholder,[data-q-link],[contenteditable=false]')&&!!el.textContent?.trim();
}
export function resetIndentV601(el:HTMLElement){
 el.style.marginLeft='0mm';el.style.marginRight='0mm';el.style.textIndent='0mm';
 if(el.matches('.qb-alt-line')){el.style.width='auto';el.style.minWidth='0';el.style.boxSizing='border-box';}
 // Imported paragraphs sometimes have an explicit width/padding instead of a margin.
 if(el.matches('p,h1,h2,h3,h4,h5,h6')){el.style.paddingLeft='0mm';el.style.paddingRight='0mm';el.style.width='auto';el.style.maxWidth='100%';el.style.minWidth='0';}
}
function meaningfulV601(n:Node):boolean{return !!n.textContent?.trim()||n instanceof Element&&(n.matches('img,table,hr,.image-placeholder,[data-q-link],.ped-answer-line,.mks-response-fill')||!!n.querySelector('img,table,hr,.image-placeholder,[data-q-link],.ped-answer-line,.mks-response-fill'));}
function trailingV601(el:HTMLElement,ancestor:HTMLElement){for(let n:Node|null=el;n&&n!==ancestor;n=n.parentNode){for(let next=n.nextSibling;next;next=next.nextSibling)if(meaningfulV601(next))return false;}return true;}
function rememberTextStyleV601(el:HTMLElement){const cs=getComputedStyle(el);for(const prop of ['font-family','font-size','font-weight','font-style','color','line-height','text-align','letter-spacing','word-spacing','direction','text-transform'] as const){if(!el.style.getPropertyValue(prop))el.style.setProperty(prop,cs.getPropertyValue(prop));}}
export function visualLeftV601(el:HTMLElement){const r=document.createRange();const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const t=walker.currentNode as Text;const index=t.data.search(/\S/);if(index<0)continue;r.setStart(t,index);r.setEnd(t,index+1);const b=r.getBoundingClientRect();if(b.width)return b.left;}return el.getBoundingClientRect().left;}
export function fullWidthV601(el:HTMLElement,ed:HTMLElement):boolean{
 if(!plainParagraphV601(el,ed))return false;
 // Grid columns are distinct containers. Only a trailing paragraph may move out
 // without changing the document's reading order. Keep it inside its question.
 let grid:HTMLElement|null=null;
 for(let n=el.parentElement;n&&n!==ed;n=n.parentElement){if(n.matches(columnSelector)&&getComputedStyle(n).display.includes('grid')){grid=n;break;}}
 if(grid){
  if(!trailingV601(el,grid)||el.closest('[data-q-link]')!==grid.closest('[data-q-link]'))return false;
  // Do not detach paragraphs from an unrecognized nested structure.
  for(let n=el.parentElement;n&&n!==grid;n=n.parentElement){if(!n.matches('.mks-column-cell,.qb-col-left,.qb-col-right,.qb-part-response,.qb-part-command,.qb-part-prompt,.import-columns > div'))return false;}
  rememberTextStyleV601(el);grid.append(el);el.style.gridColumn='1 / -1';el.style.justifySelf='stretch';
 }
 resetIndentV601(el);el.style.width='auto';el.style.maxWidth='100%';el.style.minWidth='0';el.style.paddingLeft='0mm';el.style.paddingRight='0mm';
 // Clear floats without moving or deleting their anchors. Spanning a CSS
 // multicolumn context preserves the paragraph's place in the DOM.
 el.style.clear='both';el.style.columnSpan='all';
 return true;
}
