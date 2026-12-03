export function parsePointsV75(raw:string):number|undefined{const s=raw.trim().replace(',','.');if(!s||!/^\d+(?:\.\d{1,2})?$/.test(s))return undefined;const n=Number(s);return Number.isFinite(n)&&n>=0&&n<=10000?n:undefined;}
export function pointLabelV75(n?:number){return '('+(n===undefined?'_____':String(n).replace('.',','))+' pt)';}
const scoreSelector='.qb-number,.v69-legacy-number';
const forbidden='.qb-part-alternatives,.qb-part-lines,.qb-part-generated,.mks-answer-sheet-v62,.mks-cut-card-v641,.mks-v68-vocabulary,.ped-answer-line,.qb-alt-content,.mks-response-fill';
// Explicit question badges are valid even in detached fragments, tables or text boxes.
// Do not infer scores from arbitrary numbers in prose or alternatives.
// Explicitly confirmed badges are allowed even inside legacy layout wrappers.
// The override is stored as a class, which survives the document sanitizer.
export function badgeNumberV91(a:Element):string|undefined{const m=/^\s*(\d+)\s*[.)]\s*$/.exec((a.textContent||'').replace(/[\u200b\ufeff]/g,''));return m&&Number(m[1])>0?String(Number(m[1])):undefined;}
export function rawScoreAnchorsV91(root:ParentNode):HTMLElement[]{return [...root.querySelectorAll<HTMLElement>(scoreSelector)].filter(a=>badgeNumberV91(a)!==undefined&&!a.parentElement?.closest(scoreSelector)&&!a.closest('.mks-answer-sheet-v62,.mks-cut-card-v641,.mks-response-fill,.ped-answer-line'));}
export function scoreAnchorsV88(root:ParentNode):HTMLElement[]{return rawScoreAnchorsV91(root).filter(a=>a.classList.contains('mks-v91-confirmed-question')||!a.closest(forbidden));}
const inlineTags='span,b,strong,i,em,font,u,mark,s,small,sub,sup,a';
// Walk across inline wrappers but never across a paragraph/cell boundary.
function* followingInline(anchor:HTMLElement):Generator<Node>{let cursor:Node=anchor;while(true){if(cursor.nextSibling){cursor=cursor.nextSibling;yield cursor;continue;}const parent=cursor.parentElement;if(!parent||!parent.matches(inlineTags))return;cursor=parent;}}
export function numberAnchorV78(root:ParentNode):HTMLElement|undefined{return scoreAnchorsV88(root)[0];}
// Only inspect the inline run immediately following a recognized number, never later text.
export function typedPointV88(anchor:HTMLElement):{value:number;range:Range}|undefined{
 const doc=anchor.ownerDocument;const nodes:Text[]=[];let text='';
 for(const node of followingInline(anchor)){
  if(text.length>=48)break;
  if(node.nodeType===3){nodes.push(node as Text);text+=node.textContent||'';}
  else if(node.nodeType===1){const el=node as HTMLElement;if(!el.matches(inlineTags)||el.matches('.v75-question-points,'+scoreSelector)||el.querySelector('.v75-question-points,'+scoreSelector+',img,br,table,div,p'))break;const walker=doc.createTreeWalker(el,4);while(walker.nextNode()){const t=walker.currentNode as Text;nodes.push(t);text+=t.data;}}
  else break;
  if(text.trim()&&!/^\s*\(/.test(text)||text.includes(')'))break;
 }
 const m=/^\s*\(\s*(\d+(?:[,.]\d{1,2})?)\s*(?:pts?\.?\s*)?\)/i.exec(text);if(!m||!nodes.length)return;const value=parsePointsV75(m[1]);if(value===undefined)return;
 let remaining=m[0].length;for(const t of nodes){if(remaining<=t.length){const range=doc.createRange();range.setStart(nodes[0],0);range.setEnd(t,remaining);return {value,range};}remaining-=t.length;}
}
function markerAt(anchor:HTMLElement):HTMLElement|undefined{for(const node of followingInline(anchor)){if(node.nodeType===3){if((node.textContent||'').replace(/[\s\u200b\ufeff]/g,''))return;continue;}if(node.nodeType!==1)continue;const el=node as HTMLElement;if(el.matches('.v75-question-points'))return el;if(!el.matches(inlineTags)||el.querySelector('img,br,table,div,p,'+scoreSelector))return;const nested=el.querySelector<HTMLElement>('.v75-question-points');if(nested&&(el.textContent||'').trim()===(nested.textContent||'').trim())return nested;if(el.textContent?.trim())return;}}
export function pointAtV88(anchor:HTMLElement):number|undefined{const marker=markerAt(anchor);return marker?parsePointsV75((marker.textContent||'').replace(/[^0-9,.]/g,'')):undefined;}
export function writePointV88(anchor:HTMLElement,value:number|undefined):boolean{
 const existing=markerAt(anchor);let cleaned=false;for(let el:HTMLElement|null=anchor;el&&/^(SPAN|FONT|B|STRONG|MARK|EM|U)$/.test(el.tagName);el=el.parentElement){if(el!==anchor&&el.querySelectorAll(scoreSelector).length!==1)break;const bg=el.style.backgroundColor;const rgb=bg.match(/rgba?\(\s*(\d+)[, ]+\s*(\d+)[, ]+\s*(\d+)/i);if(rgb){const [r,g,b]=rgb.slice(1).map(Number);if(b>=185&&g>=150&&b-r>=12&&b>=g-4&&r>=120){el.style.removeProperty('background');el.style.removeProperty('background-color');cleaned=true;}}}const marker=existing||anchor.ownerDocument.createElement('span');const label=pointLabelV75(value);let changed=!existing||cleaned;
 if(!existing)marker.className='v75-question-points';if(marker.textContent!==label){marker.textContent=label;changed=true;}if(marker.getAttribute('contenteditable')!=='false'){marker.setAttribute('contenteditable','false');changed=true;}if(marker.hasAttribute('style')){marker.removeAttribute('style');changed=true;}if(!existing){anchor.after(marker);changed=true;}return changed;
}
export function placePointsV78(blocks:HTMLElement[],value:number|undefined):boolean{
 const anchors=[...new Set(blocks.flatMap(scoreAnchorsV88))];if(anchors.length!==1)return false;const anchor=anchors[0];const markers=[...new Set(blocks.flatMap(b=>[...b.querySelectorAll<HTMLElement>('.v75-question-points')].filter(m=>!m.closest(forbidden))))];let changed=writePointV88(anchor,value);for(const extra of markers){if(extra!==markerAt(anchor)){extra.remove();changed=true;}}return changed;
}
// Legacy linked blocks may have a plain numeric prefix, including a prefix in a table cell.
// Recover only one exact candidate per stable link; never assign numbers to arbitrary lists.
// Compare positions by the intervening text, not by browser-specific caret node identity.
export function typedAtCaretV89(typed:{value:number;range:Range},caret:Range):boolean{try{const tail=typed.range.cloneRange();tail.collapse(false);tail.setEnd(caret.endContainer,caret.endOffset);return typed.range.compareBoundaryPoints(2,caret)<=0&&!tail.toString().replace(/[\s\u200b\ufeff]/g,'')&&!tail.cloneContents().querySelector('br,img,table,p,div,'+scoreSelector);}catch{return false;}}
export function recoverAnchorsV88(roots:HTMLElement[],links:Record<string,{number:number;numbered:boolean}>){
 const groups=new Map<string,HTMLElement[]>();for(const root of roots)for(const b of root.querySelectorAll<HTMLElement>('[data-q-link]')){const id=b.dataset.qLink||'';if(!links[id]?.numbered)continue;const group=groups.get(id)||[];group.push(b);groups.set(id,group);}
 for(const [id,blocks] of groups){if(blocks.some(b=>scoreAnchorsV88(b).some(a=>a.closest('[data-q-link]')===b)))continue;
  const candidates: {el:HTMLElement;prefix:string;start:number}[]=[];
  for(const b of blocks){for(const el of [b,...b.querySelectorAll<HTMLElement>('p,div,td,th,h1,h2,h3,h4')]){if(el.closest('[data-q-link]')!==b||el.closest(forbidden+',.mks-v57-context')||el.querySelector('p,div,td,th,h1,h2,h3,h4,.qb-number,.v69-legacy-number'))continue;const text=el.textContent||'';const m=/^(\s*)(\d+\s*[.)])(?=\s|\(|[A-Za-zÀ-ÿ])/.exec(text);if(m&&Number(m[2].match(/\d+/)![0])===links[id].number)candidates.push({el,prefix:m[2],start:m[1].length});}}
  if(candidates.length!==1)continue;const {el,prefix,start}=candidates[0];const doc=el.ownerDocument,walker=doc.createTreeWalker(el,4);let pos=0,first:Text|undefined,last:Text|undefined,a=0,z=0;while(walker.nextNode()){const t=walker.currentNode as Text;if(!first&&pos+t.length>start){first=t;a=start-pos;}if(first&&pos+t.length>=start+prefix.length){last=t;z=start+prefix.length-pos;break;}pos+=t.length;}if(!first||!last)continue;const r=doc.createRange();r.setStart(first,a);r.setEnd(last,z);const badge=doc.createElement('strong');badge.className='qb-number v74-marker-clean';badge.textContent=prefix;r.deleteContents();r.insertNode(badge);
 }
}
