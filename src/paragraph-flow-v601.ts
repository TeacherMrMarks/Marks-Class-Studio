// V61.1 — Resolve the paragraph's real layout, not just its own margin.
const plainSelector='p,h1,h2,h3,h4,h5,h6,div,blockquote';
const protectedSelector='table,li,ul,ol,.qb-alt-line,.qb-drawing-boxes,.qb-image-matching,.qb-part-text,.mks-v57-context,.ped-answer-lines,.mks-response-row,.image-placeholder,.qb-part-generated,.qb-part-lines';
const semantic='.qb-part-prompt,.qb-part-command,.qb-part-response';
const layout='.column-section,.import-columns,.qb-structured,.mks-unequal';
const lane='.mks-column-cell,.qb-col-left,.qb-col-right,.import-columns > div';
export function plainParagraphV601(el:HTMLElement,ed:HTMLElement){
 return el!==ed&&ed.contains(el)&&el.matches(plainSelector)&&!el.closest(protectedSelector)&&!el.matches('.qb-question-block,.qb-structured,.qb-col-left,.qb-col-right,.mks-column-cell,.column-section,.import-columns,[data-q-link]')&&!el.querySelector('p,div,blockquote,table,ul,ol,img,.image-placeholder,[data-q-link],[contenteditable=false]')&&!!el.textContent?.trim();
}
export function resetIndentV601(el:HTMLElement){
 el.classList.remove('mks-edge185');
 for(const prop of ['margin-inline','margin-inline-start','margin-inline-end','padding-inline','padding-inline-start','padding-inline-end'])el.style.removeProperty(prop);
 el.style.marginLeft='0mm';el.style.marginRight='0mm';el.style.textIndent='0mm';
 if(el.matches('.qb-alt-line')){el.style.width='auto';el.style.minWidth='0';el.style.boxSizing='border-box';return;}
 if(el.matches(plainSelector)){el.style.paddingLeft='0mm';el.style.paddingRight='0mm';el.style.width='auto';el.style.maxWidth='100%';el.style.minWidth='0';const cs=getComputedStyle(el);if(cs.position==='relative'){el.style.left='auto';el.style.right='auto';el.style.insetInlineStart='auto';el.style.insetInlineEnd='auto';}}
}
function meaningful(n:Node):boolean{return !!n.textContent?.trim()||n instanceof Element&&(n.matches('img,table,hr,.image-placeholder,[data-q-link],.ped-answer-line,.mks-response-fill')||!!n.querySelector('img,table,hr,.image-placeholder,[data-q-link],.ped-answer-line,.mks-response-fill'));}
function firstIn(el:HTMLElement,ancestor:HTMLElement){for(let n:Node|null=el;n&&n!==ancestor;n=n.parentNode){for(let prev=n.previousSibling;prev;prev=prev.previousSibling)if(meaningful(prev))return false;}return true;}
function rememberTextStyle(el:HTMLElement){const cs=getComputedStyle(el);for(const prop of ['font-family','font-size','font-weight','font-style','color','line-height','letter-spacing','word-spacing','direction','text-transform'] as const){if(!el.style.getPropertyValue(prop))el.style.setProperty(prop,cs.getPropertyValue(prop));}}
export function visualLeftV601(el:HTMLElement){const r=document.createRange();const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const t=walker.currentNode as Text;const index=t.data.search(/[^\s\u200b\u200c\u200d\ufeff]/);if(index<0)continue;r.setStart(t,index);r.setEnd(t,index+1);const b=r.getBoundingClientRect();if(b.width)return b.left;}return el.getBoundingClientRect().left;}
function editorBounds(ed:HTMLElement){const r=ed.getBoundingClientRect(),cs=getComputedStyle(ed),scale=ed.offsetWidth?r.width/ed.offsetWidth:1;return {left:r.left+((parseFloat(cs.paddingLeft)||0)+(parseFloat(cs.borderLeftWidth)||0))*scale,right:r.right-((parseFloat(cs.paddingRight)||0)+(parseFloat(cs.borderRightWidth)||0))*scale,tolerance:Math.max(3,3*scale)};}
export function needsPageWidthV611(el:HTMLElement,ed:HTMLElement){const r=editorBounds(ed),b=el.getBoundingClientRect();return visualLeftV601(el)>r.left+r.tolerance||b.right<r.right-r.tolerance;}
function safeWrapper(el:HTMLElement){return el.matches('div,blockquote')&&!el.matches('[id],[data-q-link],[contenteditable=false],'+protectedSelector)&&!el.querySelector(':scope > [data-mks-page-number]')&&!['absolute','fixed','sticky'].includes(getComputedStyle(el).position);}
function resetBranch(el:HTMLElement){resetIndentV601(el);el.style.display='block';el.style.cssFloat='none';el.style.clear='both';el.style.columnCount='1';el.style.columnWidth='auto';el.style.columnSpan='all';el.style.gridColumn='1 / -1';el.style.justifySelf='stretch';el.style.position='static';el.style.transform='none';el.style.overflow='visible';el.style.maxWidth='100%';el.style.boxSizing='border-box';}
// Split a layout wrapper around a selected branch; move real nodes, not copies
// of the contents, so image anchors, links and selection nodes remain unique.
function isolateBranch(parent:HTMLElement,branch:HTMLElement){
 const host=parent.parentElement;
 if(host&&getComputedStyle(host).display.includes('grid')&&parent.matches(lane)){const lanes=[...host.children].filter((x):x is HTMLElement=>x instanceof HTMLElement&&x.matches(lane));lanes.forEach((x,i)=>{if(getComputedStyle(x).gridColumnStart==='auto')x.style.gridColumn=String(x.matches('.qb-col-right')?2:x.matches('.qb-col-left')?1:i+1);});}
 const before=parent.cloneNode(false) as HTMLElement,after=parent.cloneNode(false) as HTMLElement;
 // Question linkage belongs to the outer question and must never be copied.
 for(const copy of [before,after]){copy.removeAttribute('id');copy.removeAttribute('data-q-link');copy.removeAttribute('data-mks-bank-v58');copy.removeAttribute('data-mks-key-v57');}
 while(parent.firstChild&&parent.firstChild!==branch)before.append(parent.firstChild);
 while(branch.nextSibling)after.append(branch.nextSibling);
 if(before.childNodes.length)parent.before(before);if(after.childNodes.length)parent.after(after);
 resetBranch(parent);return parent;
}
export function fullWidthV601(el:HTMLElement,ed:HTMLElement):boolean{
 if(!plainParagraphV601(el,ed))return false;
 const boundary=el.closest<HTMLElement>('[data-q-link],.qb-question-block')||ed;
 // Never cross another question or detach a table, response line or image.
 const chain:HTMLElement[]=[];for(let n=el.parentElement;n&&n!==boundary;n=n.parentElement){if(!safeWrapper(n))return false;chain.push(n);}
 const alignment=getComputedStyle(el).textAlign;rememberTextStyle(el);resetIndentV601(el);el.style.textAlign=['left','start','justify'].includes(alignment)?alignment:'left';el.style.cssFloat='none';el.style.clear='both';el.style.columnSpan='all';el.style.gridColumn='1 / -1';el.style.justifySelf='stretch';el.style.position='static';el.style.transform='none';el.style.boxSizing='border-box';
 // The preceding question may contain a floated image. Clearing its sibling
 // question wrapper is needed when the selected paragraph is the first in it.
 if(boundary!==ed&&firstIn(el,boundary)&&needsPageWidthV611(el,ed)){boundary.style.clear='both';}
 if(!needsPageWidthV611(el,ed))return true;
 // Split only wrappers that actually constrain the paragraph. Ordinary
 // semantic prompt/command wrappers stay in place unless needed for release.
 let branch=el;
 for(const parent of chain){
  const cs=getComputedStyle(parent),r=editorBounds(ed),b=parent.getBoundingClientRect();
  const grid=cs.display.includes('grid'),cols=Number(cs.columnCount)>1||cs.columnWidth!=='auto'&&cs.columnWidth!=='0px';
  const constrained=grid||cols||parent.matches(layout+','+lane)||b.left>r.left+r.tolerance||b.right<r.right-r.tolerance||['flex','inline-flex','inline-block','flow-root'].includes(cs.display)||Math.abs(parseFloat(cs.paddingLeft)||0)>1||Math.abs(parseFloat(cs.paddingRight)||0)>1||cs.cssFloat!=='none';
  // If the branch is itself a grid item, isolate its lane first, then the
  // outer grid. Retain sibling content in its original DOM reading order.
  if(constrained||needsPageWidthV611(el,ed)&&parent.matches(semantic))branch=isolateBranch(parent,branch);
  else branch=parent;
  if(!needsPageWidthV611(el,ed)&&!chain.slice(chain.indexOf(parent)+1).some(x=>getComputedStyle(x).display.includes('grid')))break;
 }
 // A linked question can be an independent formatting context; clear the
 // outer wrapper when its first paragraph still flows beside a prior float.
 if(boundary!==ed&&firstIn(el,boundary)&&needsPageWidthV611(el,ed))boundary.style.clear='both';
 return true;
}
