// Student answer sheet; intentionally independent of the teacher's answer key.
export type AnswerSheetV62={position:'start'|'end'|'cut';mode:'auto'|'manual';count:number;alternatives:number;open:number[];openLines?:number;selected?:number[]};
type Link={number?:number;numbered?:boolean};
type SheetDocument={pages:{html:string}[];answerSheetV62?:AnswerSheetV62;questionLinks?:Record<string,Link>};
export type SheetQuestionV62={label:string;letters:string[];lines?:number};
const rowSelector='.mks-answer-sheet-v62';
const numeric=(v:unknown,min:number,max:number,fallback:number)=>{const n=Number(v);return Number.isInteger(n)&&n>=min&&n<=max?n:fallback;};
export function normalizeSheetV62(value:unknown):AnswerSheetV62|undefined{
 if(!value||typeof value!=='object')return undefined;const v=value as Partial<AnswerSheetV62>;if(v.position!=='start'&&v.position!=='end'&&v.position!=='cut')return undefined;
 const count=numeric(v.count,1,300,10);const mode=v.mode==='manual'?'manual':'auto';return {position:v.position,mode,count,alternatives:numeric(v.alternatives,2,10,5),open:Array.isArray(v.open)?[...new Set(v.open.filter(n=>Number.isInteger(n)&&n>=1&&n<=count))]:[],...(typeof v.openLines==='number'&&Number.isInteger(v.openLines)&&v.openLines>=1&&v.openLines<=5?{openLines:v.openLines}:{}),selected:Array.isArray(v.selected)?[...new Set(v.selected.filter(n=>Number.isInteger(n)&&n>=1&&n<=(mode==='manual'?count:Number.MAX_SAFE_INTEGER)))].sort((a,b)=>a-b):undefined};
}
function plain(e:Element){return (e.textContent||'').replace(/[\u200b\ufeff]/g,'').trim();}
function labelOf(e:Element){return plain(e).match(/^(\d+)\s*[.)](?!\d)/)?.[1];}
// Prefer real alternative markers. For imported text, recognise option labels at
// the beginning of a paragraph, or an inline run of two or more labels.
function choices(e:Element):string[]{const out=new Set<string>();for(const el of e.querySelectorAll('.qb-alt-letter,.v69-legacy-letter')){const m=plain(el).match(/^([A-J])\s*[.)]/i);if(m)out.add(m[1].toUpperCase());}
 for(const block of [e,...e.querySelectorAll('p,div,li')]){if(block.querySelector('p,div,li')||block.closest('.qb-part-text,.mks-v57-context,.qb-part-command,.qb-part-prompt,.qb-part-lines,.ped-answer-lines,table'))continue;const t=plain(block).replace(/\u00a0/g,' ');const first=t.match(/^([A-J])\s*[.)](?:\s|$)/);if(first)out.add(first[1]);const inline=[...t.matchAll(/(?:^|\s)([A-J])\s*\)\s*/g)].map(m=>m[1]);if(inline.length>=2)inline.forEach(l=>out.add(l));}return [...out].sort();}
export function detectSheetQuestionsV62(roots:ParentNode[],links:Record<string,Link>={}):SheetQuestionV62[]{
 const rows:Array<SheetQuestionV62&{explicit?:boolean}>=[],seen=new Map<string,SheetQuestionV62&{explicit?:boolean}>();let current:SheetQuestionV62|undefined;
 const add=(label?:string)=>{const r={label:label||'',letters:[] as string[],explicit:!!label};rows.push(r);current=r;return r;};
 const merge=(r:SheetQuestionV62,letters:string[])=>{r.letters=[...new Set([...r.letters,...letters])].sort();};
 for(const root of roots){for(const el of root.querySelectorAll<HTMLElement>('[data-q-link],.qb-question-block,p,li,div')){
  if(el.closest(rowSelector))continue;
  if(el.matches('[data-q-link],.qb-question-block')){
   if(el.parentElement?.closest('[data-q-link],.qb-question-block'))continue;
   if(!plain(el).replace(/^\d+\s*[.)]\s*$/,'')&&!el.querySelector('img,table,.image-placeholder,.ped-answer-line,.mks-response-fill'))continue;
   const id=el.dataset.qLink||'';let r=id?seen.get(id):undefined;const badge=[...el.querySelectorAll('.qb-number,.v69-legacy-number')].map(labelOf).find(Boolean);const label=badge||labelOf(el);const l=links[id];
   if(!r){r=add(label);if(!label&&l?.numbered&&Number.isInteger(l.number))r.label=String(l.number);if(id)seen.set(id,r);}else if(label&&!r.explicit){r.label=label;r.explicit=true;}
   merge(r,choices(el));current=r;continue;
  }
  if(el.closest('[data-q-link],.qb-question-block,.qb-part-text,.mks-v57-context,.qb-part-alternatives,.qb-alt-line,table,.ped-answer-lines,.qb-part-lines')||el.querySelector('p,div,li,[data-q-link],.qb-question-block'))continue;
  const label=labelOf(el);if(label){add(label);merge(current!,choices(el));}else if(current){merge(current,choices(el));}
 }}
 // A question may be split across pages or marked by both legacy and structured HTML.
 // Do not invent a number for an unlabelled fragment, or repeat a visible number.
 const unique=new Map<number,SheetQuestionV62>();for(const r of rows){const n=Number(r.label);if(!Number.isSafeInteger(n)||n<1)continue;const old=unique.get(n);if(old)merge(old,r.letters);else unique.set(n,{label:String(n),letters:[...r.letters]});}
 return [...unique.entries()].sort((a,b)=>a[0]-b[0]).map(([,r])=>r);
}
export function sheetQuestionsV62(config:AnswerSheetV62,roots:ParentNode[],links:Record<string,Link>={}):SheetQuestionV62[]{
 const candidates=config.mode==='auto'?detectSheetQuestionsV62(roots,links):Array.from({length:config.count},(_,i)=>({label:String(i+1),letters:config.open.includes(i+1)?[]:Array.from({length:config.alternatives},(_,j)=>String.fromCharCode(65+j))}));
 const selected=config.selected===undefined?null:new Set(config.selected);
 return candidates.filter(q=>(q.letters.length>=2||!!config.openLines)&&(!selected||selected.has(Number(q.label)))).map(q=>q.letters.length>=2?q:{...q,letters:[],lines:config.openLines});
}
export function createSheetRowsV632(questions:SheetQuestionV62[]){
 const rows:HTMLElement[]=[];const chunks:SheetQuestionV62[][]=[];
 // Up to fifteen columns; retain the existing optical API limit of 100 bubbles per block.
 let chunk:SheetQuestionV62[]=[],bubbleCount=0;
 for(const q of questions.filter(q=>q.letters.length>=2)){if(chunk.length&&(chunk.length>=15||bubbleCount+q.letters.length>100)){chunks.push(chunk);chunk=[];bubbleCount=0;}chunk.push(q);bubbleCount+=q.letters.length;}
 if(chunk.length)chunks.push(chunk);
 for(const [index,chunk] of chunks.entries()){
  const row=document.createElement('div');row.className='mks-answer-sheet-v62 mks-sheet-compact-v108';row.contentEditable='false';
  const title=document.createElement('div');title.className='mks-sheet-title-v62';title.textContent=index===0?'GABARITO DE RESPOSTAS':'GABARITO DE RESPOSTAS — CONTINUAÇÃO';row.append(title);
  const table=document.createElement('table');table.className='mks-sheet-table-v62';table.style.setProperty('--mks-sheet-width',(chunk.length*17)+'mm');const tr=table.createTBody().insertRow();
  for(const q of chunk){const td=tr.insertCell(),num=document.createElement('div');num.className='mks-sheet-number-v62';num.textContent=q.label.padStart(2,'0');td.append(num);
   for(const letter of q.letters){const bubble=document.createElement('span');bubble.className='mks-sheet-bubble-v62';bubble.textContent=letter;td.append(bubble);}
  }row.append(table);rows.push(row);
 }
 // Separate printable writing boxes, intentionally outside every optical rectangle.
 for(const q of questions.filter(q=>!q.letters.length&&q.lines)){
  const row=document.createElement('div');row.className='mks-answer-sheet-v62 mks-sheet-open-only-v111';row.contentEditable='false';
  const title=document.createElement('div');title.className='mks-sheet-title-v62';title.textContent='QUESTÃO '+q.label.padStart(2,'0')+' — ABERTA';row.append(title);
  for(let i=0;i<(q.lines||0);i++){const line=document.createElement('div');line.className='mks-sheet-writing-line-v111';row.append(line);}
  rows.push(row);
 }return rows;
}
function meaningful(n:Node):boolean{if(n instanceof Element)return !!plain(n)||n.matches('img,table,hr,.image-placeholder,.ped-answer-line,.mks-response-fill')||!!n.querySelector('img,table,hr,.image-placeholder,.ped-answer-line,.mks-response-fill');return !!n.textContent?.trim();}
// Reuse the existing paginated locations whenever possible; only relocate when
// the sheet is no longer at the selected document boundary. No student content is replaced.
export function reconcileSheetV62(roots:HTMLElement[],raw:unknown,links:Record<string,Link>={}):boolean{
 roots=roots.flatMap(r=>{const lanes=[...r.querySelectorAll<HTMLElement>(':scope > .mks215-columns > .mks215-lane')];return lanes.length?lanes:[r];});
 if(!roots.length)return false;const config=normalizeSheetV62(raw);const old=roots.flatMap(r=>[...r.querySelectorAll<HTMLElement>(rowSelector)]);let changed=false;
 if(!config||config.position==='cut'){for(const row of old){row.remove();changed=true;}return changed;}
 const desired=createSheetRowsV632(sheetQuestionsV62(config,roots,links));
 if(!desired.length){old.forEach(r=>r.remove());return old.length>0;}
 const flat=roots.flatMap(r=>[...r.childNodes]).filter(n=>n instanceof Element&&n.matches(rowSelector)||meaningful(n));
 const inPlace=old.length>0&&old.every(r=>roots.includes(r.parentElement!))&&(config.position==='start'?flat.slice(0,old.length):flat.slice(-old.length)).every((r,i)=>r===old[i]);
 if(!inPlace){old.forEach(r=>r.remove());const target=config.position==='start'?roots[0]:roots[roots.length-1];if(config.position==='start')target.prepend(...desired);else target.append(...desired);return true;}
 for(let i=0;i<Math.min(old.length,desired.length);i++)if(old[i].outerHTML!==desired[i].outerHTML){old[i].replaceWith(desired[i]);old[i]=desired[i];changed=true;}
 if(old.length>desired.length){old.slice(desired.length).forEach(r=>r.remove());changed=true;}
 else if(desired.length>old.length){old[old.length-1].after(...desired.slice(old.length));changed=true;}
 return changed;
}
export function refreshSheetDocumentV62(doc:SheetDocument):boolean{
 if(!doc.answerSheetV62&&!doc.pages.some(p=>p.html.includes('mks-answer-sheet-v62')))return false;
 const roots=doc.pages.map(p=>{const el=document.createElement('div');el.innerHTML=p.html;return el;});const changed=reconcileSheetV62(roots,doc.answerSheetV62,doc.questionLinks);
 if(changed)doc.pages.forEach((p,i)=>{p.html=roots[i].innerHTML||'<p><br></p>';});return changed;
}

// Separate printable copies: derived from the saved configuration, not editable
// exam content. Measure complete cards before adding them, never split a card.
export function fillCutSheetV641(host:HTMLElement,questions:SheetQuestionV62[]):number{
 host.replaceChildren();if(!questions.length)return 0;
 const make=()=>{const card=document.createElement('div');card.className='mks-cut-card-v641';const name=document.createElement('div');name.className='mks-cut-name-v641';name.textContent='Nome: ______________________________________  Turma: __________';card.append(name,...createSheetRowsV632(questions));return card;};
 let count=0;for(let i=0;i<40;i++){const card=make();host.append(card);const r=card.getBoundingClientRect(),h=host.getBoundingClientRect();if(r.bottom>h.bottom-2||r.right>h.right+1||card.scrollWidth>card.clientWidth+2){card.remove();break;}count++;}
 return count;
}
