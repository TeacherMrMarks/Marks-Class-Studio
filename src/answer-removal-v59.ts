// Answer lines are document elements, not ordinary characters. Remove only empty lines.
const LINE='.ped-answer-line,.mks-response-fill';
const WRAPPER='.ped-answer-lines,.qb-part-lines';
const visibleText=(s:string|null|undefined)=>(s||'').replace(/[\s\u200b\ufeff]/g,'');
const blank=(el:Element)=>!visibleText(el.textContent)&&!el.querySelector('img,table,svg,hr,canvas,video,audio,input,[data-q-link],.image-placeholder');
const element=(n:Node)=>n instanceof Element?n:n.parentElement;
export function answerLineAtV59(root:HTMLElement,target:EventTarget|null){const line=target instanceof Element?target.closest<HTMLElement>(LINE):null;return line&&root.contains(line)&&blank(line)?line:null;}
export function selectAnswerLineV59(root:HTMLElement,line:HTMLElement){if(!root.contains(line)||!blank(line))return false;root.focus({preventScroll:true});const r=document.createRange();r.selectNode(line);const sel=getSelection();if(!sel)return false;sel.removeAllRanges();sel.addRange(r);return true;}
function gapEmpty(r:Range){const f=r.cloneContents();return !visibleText(f.textContent)&&!f.querySelector('img,table,svg,hr,canvas,video,audio,input,.image-placeholder,.ped-answer-line,.mks-response-fill');}
export function answerRemovalTargetsV59(root:HTMLElement,r:Range,mode:'Backspace'|'Delete'|'menu'):HTMLElement[]{
 if(!root.contains(r.startContainer)||!root.contains(r.endContainer))return [];
 const lines=[...root.querySelectorAll<HTMLElement>(LINE)].filter(blank);
 if(!r.collapsed){const f=r.cloneContents();if(mode!=='menu'&&(visibleText(f.textContent)||f.querySelector('img,table,svg,hr,canvas,video,audio,input,.image-placeholder')))return [];return lines.filter(line=>r.intersectsNode(line));}
 const inside=element(r.startContainer)?.closest<HTMLElement>(LINE);if(inside&&lines.includes(inside))return [inside];
 if(inside)return [];
 // Adjacent blank response line at the caret boundary. Never cross actual text or an image.
 const adjacent=(back:boolean)=>{for(const line of back?[...lines].reverse():lines){const gap=document.createRange();try{const edge=document.createRange();edge.selectNode(line);edge.collapse(back?false:true);if(back?edge.compareBoundaryPoints(Range.START_TO_START,r)>0:edge.compareBoundaryPoints(Range.START_TO_START,r)<0)continue;if(back){gap.setStart(edge.startContainer,edge.startOffset);gap.setEnd(r.startContainer,r.startOffset);}else{gap.setStart(r.startContainer,r.startOffset);gap.setEnd(edge.startContainer,edge.startOffset);}if(gapEmpty(gap))return line;break;}catch{continue;}}return undefined;};
 const found=mode==='menu'?adjacent(true)||adjacent(false):adjacent(mode==='Backspace');return found?[found]:[];
}
export function removeAnswerLinesV59(root:HTMLElement,targets:HTMLElement[]){const safe=[...new Set(targets)].filter(l=>root.contains(l)&&l.matches(LINE)&&blank(l));if(!safe.length)return 0;const first=safe[0];const caret=document.createRange();caret.setStartBefore(first);caret.collapse(true);const wrappers=new Set<HTMLElement>();for(const line of safe){const wrapper=line.closest<HTMLElement>(WRAPPER);if(wrapper)wrappers.add(wrapper);line.remove();}for(const wrapper of wrappers){if(!wrapper.querySelector(LINE)&&blank(wrapper)){if(wrapper.contains(caret.startContainer))caret.setStartBefore(wrapper);wrapper.remove();}}if(!root.hasChildNodes()){root.innerHTML='<p><br></p>';caret.selectNodeContents(root.firstChild!);caret.collapse(true);}root.focus({preventScroll:true});const selection=getSelection();selection?.removeAllRanges();selection?.addRange(caret);return safe.length;}
