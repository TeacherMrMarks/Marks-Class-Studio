// Resolve formatting from the actual selected characters, never from a shared
// question/column container. Imported paragraphs separated by BR are isolated
// before a ruler operation, retaining their inline formatting and reading order.
const blockSelector='p,li,h1,h2,h3,h4,h5,h6,blockquote,td,th,div,section,article';
const structural='.qb-question-block,.qb-structured,.qb-part-response,.qb-part-alternatives,.qb-part-command,.qb-part-prompt,.qb-col-left,.qb-col-right,.column-section,.import-columns,.mks-column-cell,.mks-unequal,[data-q-link]';
const forbidden='[contenteditable=false],.image-placeholder,.mks-answer-sheet-v62,.ped-answer-line,.mks-response-fill,.qb-number';
const atomic='img,table,svg,canvas,hr,.image-placeholder,[contenteditable=false],[id],[data-q-link]';
const isBlock=(n:Node):n is HTMLElement=>n instanceof HTMLElement&&(n.matches(blockSelector)||/^(block|flex|grid|table|list-item|flow-root)$/.test(getComputedStyle(n).display));
function owner(t:Node,ed:HTMLElement):HTMLElement|null{const e=t instanceof Element?t:t.parentElement;if(!e||e.closest(forbidden))return null;const b=e.closest<HTMLElement>(blockSelector);return b&&ed.contains(b)?b:ed;}
// Exact character overlap, including ranges ending at a sibling boundary.
function selectionOffsets(ed:HTMLElement,r:Range){const a=document.createRange(),b=document.createRange();a.selectNodeContents(ed);b.selectNodeContents(ed);a.setEnd(r.startContainer,r.startOffset);b.setEnd(r.endContainer,r.endOffset);return {start:a.toString().length,end:b.toString().length};}
function selectedText(ed:HTMLElement,r:Range){const {start,end}=selectionOffsets(ed,r),w=document.createTreeWalker(ed,NodeFilter.SHOW_TEXT);const hit:{node:Text;start:number;end:number;host:HTMLElement}[]=[];let offset=0;while(w.nextNode()){const t=w.currentNode as Text;const a=Math.max(0,start-offset),b=Math.min(t.length,end-offset);offset+=t.length;if(b<=a||!t.data.slice(a,b).trim())continue;const host=owner(t,ed);if(host)hit.push({node:t,start:a,end:b,host});}return hit;}
function restoreOffsets(ed:HTMLElement,start:number,end:number){const w=document.createTreeWalker(ed,NodeFilter.SHOW_TEXT);let pos=0;let a:Text|null=null,b:Text|null=null,ao=0,bo=0;while(w.nextNode()){const t=w.currentNode as Text;if(!a&&start<pos+t.length){a=t;ao=Math.max(0,start-pos);}if(!b&&end<=pos+t.length){b=t;bo=Math.max(0,end-pos);}pos+=t.length;}const r=document.createRange();if(a&&b){r.setStart(a,ao);r.setEnd(b,bo);}else{r.selectNodeContents(ed);r.collapse(false);}return r;}

function directChild(n:Node,host:HTMLElement){while(n.parentNode&&n.parentNode!==host)n=n.parentNode;return n;}
function runs(host:HTMLElement){const out:Node[][]=[];let run:Node[]=[];const flush=()=>{if(run.length)out.push(run);run=[];};for(const n of [...host.childNodes]){if(n instanceof HTMLBRElement||isBlock(n)||n instanceof Element&&n.matches('img,.image-placeholder,[contenteditable=false]')){flush();continue;}run.push(n);}flush();return out;}
function safeTextRun(nodes:Node[]){const protectedNodes=atomic.replace(',[id]','');return nodes.every(n=>!(n instanceof Element)||!n.matches(protectedNodes)&&!n.querySelector(protectedNodes));}
function cloneLine(host:HTMLElement){const el=host.cloneNode(false) as HTMLElement;el.removeAttribute('id');el.removeAttribute('data-q-link');el.removeAttribute('data-mks-bank-v58');el.removeAttribute('data-mks-key-v57');return el;}
// A BR-separated leaf may contain alternatives followed by the next prompt.
// Keep earlier lines as siblings with their original styles; do not reset the
// shared element or alter a float anchor. A block with actual sub-blocks gets
// only the selected inline run materialized, not all its contents.
function materializeHost(host:HTMLElement,ed:HTMLElement,hits:Node[]){
 const groups=runs(host),chosen=groups.filter(g=>hits.some(n=>g.includes(directChild(n,host))));
 if(host!==ed&&host.matches('p,li,h1,h2,h3,h4,h5,h6,blockquote,td,th')&&!host.textContent?.trim()&&!host.querySelector('img,.image-placeholder,[contenteditable=false],table'))return [host];
 if(host.matches('li,td,th')&&!host.querySelector(blockSelector+',br,img,.image-placeholder,[contenteditable=false]'))return [host];
 const leaf=host!==ed&&!host.matches(structural+',li,td,th')&&[...host.children].every(n=>!isBlock(n));
 const breaks=[...host.childNodes].some(n=>n instanceof HTMLBRElement);
 if(leaf&&!breaks&&!host.querySelector('br')&&!host.querySelector('img,.image-placeholder,[contenteditable=false]'))return [host];
 if(leaf&&breaks&&chosen.every(safeTextRun)&&![...host.querySelectorAll('br')].some(b=>b.parentElement!==host)){
  // Keep consecutive unselected lines together, including their original BRs.
  // Only the chosen lines become independent paragraphs. Move actual nodes,
  // including any unselected inline images or anchors, without duplicating them.
  const lines:{nodes:Node[];br:Node|null;selected:boolean}[]=[];let nodes:Node[]=[];
  const add=(br:Node|null)=>{lines.push({nodes,br,selected:nodes.some(n=>chosen.some(g=>g.includes(n)))});nodes=[];};
  for(const n of [...host.childNodes]){if(n instanceof HTMLBRElement)add(n);else nodes.push(n);}add(null);
  if(lines.some(l=>l.selected&&!safeTextRun(l.nodes)))return [];
  const chunks:{nodes:Node[];selected:boolean}[]=[];for(let i=0;i<lines.length;i++){const line=lines[i],last=chunks[chunks.length-1];if(last&&!last.selected&&!line.selected){const br=lines[i-1].br;if(br)last.nodes.push(br);last.nodes.push(...line.nodes);}else chunks.push({nodes:[...line.nodes],selected:line.selected});}
  const originalTop=host.style.marginTop,originalBottom=host.style.marginBottom,cs=getComputedStyle(host),top=cs.marginTop,bottom=cs.marginBottom;
  const elements=chunks.map((_,i)=>i?cloneLine(host):host);host.replaceChildren();let prev=host;const out:HTMLElement[]=[];
  chunks.forEach((chunk,i)=>{const el=elements[i];if(i)prev.after(el);if(chunk.nodes.length)el.append(...chunk.nodes);else el.append(document.createElement('br'));el.style.marginTop=i===0?(originalTop||top):'0px';el.style.marginBottom=i===chunks.length-1?(originalBottom||bottom):'0px';if(chunk.selected)out.push(el);prev=el;});return out;
 }
 // Nested BRs inside inline formatting are split by DOM ranges only if the
 // entire leaf is plain editable text (no image, ID or semantic object).
 if(leaf&&host.querySelector('br')&&!host.querySelector(atomic.replace(',[id]',''))){
  const marks=[...host.querySelectorAll('br')];const ranges:Range[]=[];let r=document.createRange();r.selectNodeContents(host);
  for(const br of marks){const tail=r.cloneRange();r.setEndBefore(br);ranges.push(r);tail.setStartAfter(br);r=tail;}ranges.push(r);
  const picked=ranges.map(x=>hits.some(n=>n instanceof Text&&x.intersectsNode(n)&&!!n.data.trim()&&x.comparePoint(n,0)!==1&&x.comparePoint(n,n.length)!==-1));
  const fragments=ranges.map(x=>x.cloneContents());const ids=new Set<string>();for(const frag of fragments)for(const el of frag.querySelectorAll<HTMLElement>('[id]')){if(ids.has(el.id))return [];ids.add(el.id);}const top=getComputedStyle(host).marginTop,bottom=getComputedStyle(host).marginBottom;let prev=host;const out:HTMLElement[]=[];
  fragments.forEach((f,i)=>{const el=i?cloneLine(host):host;if(i)prev.after(el);el.replaceChildren(f);if(!el.childNodes.length)el.append(document.createElement('br'));el.style.marginTop=i?'0px':top;el.style.marginBottom=i===fragments.length-1?bottom:'0px';if(picked[i])out.push(el);prev=el;});return out;
 }
 if(host.matches('p,h1,h2,h3,h4,h5,h6'))return [];
 const result:HTMLElement[]=[];for(const g of chosen){if(!safeTextRun(g)||g.some(n=>n instanceof Element&&n.querySelector('br')))continue;const p=document.createElement('p');p.style.margin='0';host.insertBefore(p,g[0]);p.append(...g);result.push(p);}return result;
}
export function rulerSelectionV641(ed:HTMLElement,r:Range,materialize:boolean):{blocks:HTMLElement[];range:Range}{
 if(!ed.contains(r.commonAncestorContainer))return {blocks:[],range:r};
 const collapsed=r.collapsed;const offsets=selectionOffsets(ed,r);const hit=selectedText(ed,r);if(collapsed){const h=owner(r.startContainer,ed);if(h){let n=r.startContainer;if(n instanceof Element){n=n.childNodes[r.startOffset]||n.childNodes[r.startOffset-1]||n;}hit.push({node:n as Text,start:0,end:0,host:h});}}
 const hosts=new Map<HTMLElement,Node[]>();for(const x of hit){const row=x.host.closest<HTMLElement>('.qb-alt-line');const host=row&&ed.contains(row)?row:x.host;const list=hosts.get(host)||[];list.push(x.node);hosts.set(host,list);}
 const blocks:HTMLElement[]=[];for(const [h,nodes] of hosts){if(h.matches('.qb-alt-line')){blocks.push(h);continue;}if(!materialize){blocks.push(h);continue;}blocks.push(...materializeHost(h,ed,nodes));}
 const distinct=[...new Set(blocks)].filter(b=>!blocks.some(x=>x!==b&&b.contains(x)));distinct.sort((a,b)=>a===b?0:a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING?-1:1);
 if(materialize&&distinct.length){if(!collapsed)return {blocks:distinct,range:restoreOffsets(ed,offsets.start,offsets.end)};const out=document.createRange();out.selectNodeContents(distinct[0]);out.collapse(true);return {blocks:distinct,range:out};}return {blocks:distinct,range:r};
}
