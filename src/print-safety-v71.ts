// Do not move a manually positioned image. On the print rendering only, move a
// vocabulary box down if a clear position exists on the same page. Restore DOM afterwards.
export function protectPrintV71(page:HTMLElement){
 const editor=page.querySelector<HTMLElement>('.editor');const moved:{el:HTMLElement;top:string}[]=[];const warnings:string[]=[];
 const restore=()=>moved.forEach(({el,top})=>el.style.top=top);
 if(!editor||page.classList.contains('mks-cut-page-v641'))return {restore,warnings,moved:0};
 const pageRect=page.getBoundingClientRect(),edRect=editor.getBoundingClientRect();if(!pageRect.width||!edRect.height)return {restore,warnings,moved:0};
 const ink:DOMRect[]=[];const walker=document.createTreeWalker(editor,NodeFilter.SHOW_TEXT);const range=document.createRange();while(walker.nextNode()){const t=walker.currentNode as Text;const p=t.parentElement;if(!p||p.closest('.mks-v58-empty-box,.mks-v602-empty-number')||!t.data.trim()||getComputedStyle(p).visibility==='hidden'||!p.getClientRects().length)continue;range.setStart(t,t.data.search(/\S/));range.setEnd(t,t.data.search(/\s*$/));for(const r of range.getClientRects())if(r.width>0&&r.height>0)ink.push(r);}
 for(const n of editor.querySelectorAll<HTMLElement>('img,table,.ped-answer-line,.mks-response-fill'))for(const r of n.getClientRects())if(r.width&&r.height)ink.push(r);
 const objects=[...page.querySelectorAll<HTMLElement>('.floating-layer .floating-object')];const intersects=(a:DOMRect,b:DOMRect)=>Math.min(a.right,b.right)-Math.max(a.left,b.left)>2&&Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>2;
 for(const el of objects){const r=el.getBoundingClientRect();if(!r.width||!r.height)continue;const collision=ink.some(x=>intersects(r,x));if(!collision)continue;
  const isVocab=el.classList.contains('textbox')&&/\bvocabulary\b|\bvocabulário\b/i.test(el.textContent||'');let fixed=false;
  if(isVocab){const old=el.style.top;const offset=parseFloat(old);const scale=pageRect.height/page.offsetHeight;const bottom=edRect.bottom;const other=objects.filter(x=>x!==el).map(x=>x.getBoundingClientRect());if(Number.isFinite(offset)&&scale>0){for(let mm=.5;mm<=12;mm+=.5){el.style.top=(offset+mm)+'mm';const next=el.getBoundingClientRect();if(next.bottom>bottom+1)break;if(!ink.some(x=>intersects(next,x))&&!other.some(x=>intersects(next,x))){moved.push({el,top:old});fixed=true;break;}}if(!fixed)el.style.top=old;}}
  if(!fixed)warnings.push((isVocab?'Vocabulário':el.classList.contains('image')?'Imagem':'Caixa de texto')+' sobre texto, tabela ou linha de resposta');
 }
 return {restore,warnings:[...new Set(warnings)],moved:moved.length};
}
