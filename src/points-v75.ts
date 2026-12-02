export function parsePointsV75(raw:string):number|undefined{const s=raw.trim().replace(',','.');if(!s||!/^\d+(?:\.\d{1,2})?$/.test(s))return undefined;const n=Number(s);return Number.isFinite(n)&&n>=0&&n<=10000?n:undefined;}
export function pointLabelV75(n?:number){return '('+(n===undefined?'_____':String(n).replace('.',','))+' pt)';}

// V78: a single inline marker beside the actual number, not a floating badge.
export function numberAnchorV78(root:ParentNode):HTMLElement|undefined{
 return [...root.querySelectorAll<HTMLElement>('.qb-number,.v69-legacy-number')].find(a=>/^\s*\d+\s*[.)]\s*$/.test(a.textContent||'')&&!a.closest('.qb-part-text,.mks-v57-context,.qb-part-alternatives,.qb-part-lines,.mks-answer-sheet-v62'));
}
export function placePointsV78(blocks:HTMLElement[],value:number|undefined):boolean{
 const markers=blocks.flatMap(b=>[...b.querySelectorAll<HTMLElement>('.v75-question-points')].filter(m=>!m.closest('.qb-part-text,.mks-v57-context,.qb-part-alternatives')));
 const anchor=blocks.map(numberAnchorV78).find(Boolean);if(!anchor)return false;
 const marker=markers[0]||anchor.ownerDocument.createElement('span');const label=pointLabelV75(value);let changed=false;
 if(!markers.length){marker.className='v75-question-points';changed=true;}
 if(marker.textContent!==label){marker.textContent=label;changed=true;}
 if(marker.getAttribute('contenteditable')!=='false'){marker.setAttribute('contenteditable','false');changed=true;}
 if(marker.getAttribute('style')){marker.removeAttribute('style');changed=true;}
 if(anchor.nextSibling!==marker){anchor.after(marker);changed=true;}
 for(const extra of markers.slice(1)){extra.remove();changed=true;}
 return changed;
}
