// V60.2 — Measure printable content, rather than the scrollable layout box.
const atomic='img,table,hr,svg,canvas,video,audio,iframe,object,embed,input,.image-placeholder,.ped-answer-line,.mks-response-fill,.qb-drawing-boxes,[data-mks-page-number],[data-mks-number],[data-mks-bullet]';
const ink=(s:string|null|undefined)=>(s||'').replace(/[\s\u200b\u200c\u200d\ufeff\u00ad]/g,'');
function borderInk(el:HTMLElement){return ['border','border-top','border-bottom','border-left','border-right'].some(k=>{const s=el.style.getPropertyValue(k);return !!s&&!/^(?:none|0(?:px|pt|mm)?)(?:\s|$)/i.test(s)&&!/\b(?:none|hidden)\b/i.test(s);});}
export function printableV602(node:ParentNode):boolean{
 if(ink(node.textContent))return true;
 if(node instanceof Element&&node.matches(atomic)||node.querySelector(atomic))return true;
 return (node instanceof HTMLElement&&borderInk(node))||[...node.querySelectorAll<HTMLElement>('[style]')].some(borderInk);
}
export function markEmptyNumbersV602(root:ParentNode){for(const n of root.querySelectorAll<HTMLElement>('.qb-number'))n.classList.toggle('mks-v602-empty-number',!printableV602(n));}
export function overflowContentV602(ed:HTMLElement):boolean{
 const r=ed.getBoundingClientRect();if(!r.width||!r.height||!ed.clientWidth||!ed.clientHeight)return false;
 const scale=ed.offsetWidth?r.width/ed.offsetWidth:1,eps=Math.max(.5,1.5*scale);
 const outside=(b:DOMRect)=>b.width>0&&b.height>0&&(b.bottom>r.bottom+eps||b.top<r.top-eps||b.right>r.right+eps||b.left<r.left-eps);
 // Empty line boxes, a clear:both paragraph, or a stretched grid wrapper can
 // extend the scroll area without containing any printable material.
 const walker=document.createTreeWalker(ed,NodeFilter.SHOW_TEXT);const range=document.createRange();
 while(walker.nextNode()){
  const t=walker.currentNode as Text;if(!ink(t.data))continue;
  const parent=t.parentElement;if(!parent||parent.closest('.mks-v58-empty-box,.mks-v602-empty-number'))continue;
  const first=t.data.search(/[^\s\u200b\u200c\u200d\ufeff\u00ad]/),last=t.data.search(/[\s\u200b\u200c\u200d\ufeff\u00ad]*$/);if(first<0||last<=first)continue;
  range.setStart(t,first);range.setEnd(t,last);for(const b of range.getClientRects())if(outside(b)&&getComputedStyle(parent).visibility!=='hidden')return true;
 }
 for(const e of ed.querySelectorAll<HTMLElement>(atomic+', [style], .qb-part-text, .mks-v57-context')){
  if(e.closest('.mks-v58-empty-box,.mks-v602-empty-number'))continue;
  if(!e.matches(atomic)&&!borderInk(e)&&!(e.matches('.qb-part-text,.mks-v57-context')&&printableV602(e)))continue;
  for(const b of e.getClientRects())if(outside(b)&&getComputedStyle(e).visibility!=='hidden')return true;
 }
 return false;
}
const wrapper='p,div,section,article,blockquote,.qb-question-block,.qb-structured,.qb-part-text,.qb-part-command,.qb-part-prompt,.qb-part-response,.qb-part-lines,.qb-part-generated,.mks-v57-context,.column-section';
function traversable(e:Element){if(!e.matches(wrapper)||e.matches('.mks-answer-sheet-v62')||e.matches(atomic+', [id],[contenteditable=false],.import-columns,.mks-unequal,.qb-col-left,.qb-col-right,.qb-number')||e.matches('.qb-structured')&&e.querySelector('.qb-col-left,.qb-col-right'))return false;const s=e.getAttribute('style')||'';if(/column-count|display\s*:\s*(grid|flex)|position\s*:\s*(absolute|fixed)/i.test(s))return false;if(e.isConnected&&/grid|flex/.test(getComputedStyle(e).display))return false;return true;}
// Delete only trailing empty editing placeholders, never printable lines, images or tables.
export function trimTailV602(root:HTMLElement):boolean{let changed=false;for(let n=root.lastChild;n;n=root.lastChild){if(n instanceof HTMLElement&&traversable(n)&&printableV602(n)&&!n.matches('p')){changed=trimTailV602(n)||changed;break;}if(n instanceof Element&&(!traversable(n)&&!n.matches('br,.qb-number,.mks-v58-empty-box')||n.matches(atomic)))break;if(ink(n.textContent)||n instanceof Element&&printableV602(n))break;n.remove();changed=true;}return changed;}
export function anchorIdsV602(node:Node):string[]{if(!(node instanceof Element))return [];const out=new Set<string>();for(const e of [node,...node.querySelectorAll('.image-placeholder')])if(e.matches('.image-placeholder'))for(const c of e.classList)if(c.startsWith('image-space-'))out.add(c.slice(12));return [...out];}
// Split only at safe block / word boundaries. Range cloning retains styles and links.
// Grid lanes, tables, answer lines and images move as atomic elements.
export function splitPrefixV602(node:Element,fits:(part:Element)=>boolean):{part:Element;rest:Element}|null{
 if(!traversable(node)||node.querySelector('[id]'))return null;
 const points:{node:Node;offset:number}[]=[];
 function scan(e:Element){const children=[...e.childNodes];for(let i=0;i<children.length;i++){
  const c=children[i];if(c instanceof Element){if(traversable(c))scan(c);else if(!c.matches(atomic+', .qb-number,[contenteditable=false],ul,ol,li')&&!c.querySelector(atomic+', [contenteditable=false],.qb-number,ul,ol,li')&&c.matches('b,strong,i,em,span,u,s,font,sub,sup,a'))scan(c);}
  else if(c instanceof Text)for(const m of c.data.matchAll(/\s+/g)){const offset=m.index!+m[0].length;if(ink(c.data.slice(0,offset)))points.push({node:c,offset});}
  if(i<children.length-1)points.push({node:e,offset:i+1});
 }}scan(node);if(!points.length)return null;
 function pieces(i:number){const q=points[i],a=document.createRange(),b=document.createRange();a.selectNodeContents(node);a.setEnd(q.node,q.offset);b.selectNodeContents(node);b.setStart(q.node,q.offset);const part=node.cloneNode(false) as Element,rest=node.cloneNode(false) as Element;part.append(a.cloneContents());rest.append(b.cloneContents());for(const el of [part,rest]){markEmptyNumbersV602(el);for(const x of el.querySelectorAll('.qb-part-text,.mks-v57-context'))x.classList.toggle('mks-v58-empty-box',!printableV602(x));}return {part,rest};}
 let lo=0,hi=points.length-1,best=-1;while(lo<=hi){const mid=(lo+hi)>>1,{part,rest}=pieces(mid);if(!printableV602(rest)){hi=mid-1;continue;}if(!printableV602(part)){lo=mid+1;continue;}if(fits(part)){best=mid;lo=mid+1;}else hi=mid-1;}
 if(best<0)return null;const result=pieces(best);const original=anchorIdsV602(node),all=[...anchorIdsV602(result.part),...anchorIdsV602(result.rest)];if(all.length!==original.length||original.some(x=>!all.includes(x)))return null;return result;
}
