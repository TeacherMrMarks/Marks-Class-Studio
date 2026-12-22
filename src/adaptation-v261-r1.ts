// Conservative local changes: no external IA, no rewriting of the learning objective.
const commands:ReadonlyArray<readonly [RegExp,string]> = [
 [/^read the text (?:below|above) and answer the following questions[.!]?$/i,'Read the text. Answer the questions.'],
 [/^read the following text and answer the questions(?: below)?[.!]?$/i,'Read the text. Answer the questions.'],
 [/^choose the correct alternative[.!]?$/i,'Choose the correct answer.'],
 [/^select the correct alternative[.!]?$/i,'Choose the correct answer.'],
 [/^mark the correct option[.!]?$/i,'Choose the correct answer.'],
 [/^leia o texto (?:abaixo|acima) e responda às? (?:seguintes )?questões[.!]?$/i,'Leia o texto. Responda às questões.'],
 [/^assinale a alternativa correta[.!]?$/i,'Marque a resposta correta.'],
 [/^identifique a alternativa correta[.!]?$/i,'Marque a resposta correta.'],
 [/^de acordo com o texto,? assinale a alternativa correta[.!]?$/i,'Leia o texto. Marque a resposta correta.'],
 [/^complete as lacunas com as palavras (?:adequadas|corretas)[.!]?$/i,'Complete as lacunas com as palavras corretas.']
];
export function simplifyCommandV261(value:string):string {
 const trimmed=value.trim();
 for(const [pattern,replacement] of commands)if(pattern.test(trimmed))return value.replace(trimmed,replacement);
 return value;
}
export function formatAdaptedPageV261(body:HTMLElement,font:number,spacing:number,simplify:boolean):number {
 let changed=0;
 for(const el of body.querySelectorAll<HTMLElement>('p,li,td,th,blockquote,.qb-question-block,.qb-structured,.qb-part-prompt,.qb-part-command,.qb-alt-content')) {
  if(el.closest('.mks-answer-sheet-v62,.image-placeholder'))continue;
  el.style.fontSize=font+'pt';el.style.lineHeight=String(spacing);
  for(const inline of el.querySelectorAll<HTMLElement>('span,font,b,strong,em,i,u,a')){
   if(inline.closest('.mks-answer-sheet-v62,.image-placeholder,.qb-number,.v69-legacy-number,.v75-question-points,.qb-alt-letter'))continue;
   if(inline.hasAttribute('size'))inline.removeAttribute('size');
   inline.style.fontSize=font+'pt';inline.style.lineHeight=String(spacing);
  }
 }
 // Change leaf commands only, never text fragments, alternatives, passages, or keys.
 if(simplify)for(const el of body.querySelectorAll<HTMLElement>('.qb-part-command p,.qb-part-prompt p,.qb-part-command,.qb-part-prompt')){
  if(el.closest('.qb-part-text,.mks-v57-context,.qb-part-alternatives')||el.querySelector('p,div,table,img,svg'))continue;
  const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);let node:Node|null;
  const nodes:Node[]=[];while((node=walker.nextNode()))if(node.textContent?.trim()&&!node.parentElement?.closest('.qb-number,.v69-legacy-number,.v75-question-points'))nodes.push(node);
  if(nodes.length!==1)continue;
  const before=nodes[0].textContent||'',after=simplifyCommandV261(before);
  if(after!==before){nodes[0].textContent=after;changed++;}
 }
 return changed;
}

// Remove trailing distractors only when the correct letter stays in place and
// isolated, structured alternatives can be identified without guessing.
export function trimTrailingAlternativesV261(block:HTMLElement,correct:string,keep:number,explanation=''):number {
 if(!/^[A-J]$/.test(correct)||!Number.isInteger(keep)||keep<2)return 0;
 const lists=[...block.querySelectorAll<HTMLElement>('.qb-part-alternatives')];
 if(lists.length!==1||block.querySelector('.qb-part-generated,.image-placeholder'))return 0;
 const list=lists[0],rows=[...list.children];
 if(rows.length<=keep||rows.some(row=>!row.matches('.qb-alt-line')||row.querySelector('img,table,svg,.image-placeholder')))return 0;
 const letters=rows.map(row=>row.querySelector('.qb-alt-letter')?.textContent?.trim().match(/^([A-J])[.)]$/)?.[1]||'');
 if(letters.some((letter,i)=>letter!==String.fromCharCode(65+i))||!letters.slice(0,keep).includes(correct))return 0;
 // Avoid items referring to the number, letters or order of alternatives.
 const dependent=/\b(?:todas?|nenhuma|ambas?|duas)\s+(?:as\s+)?(?:alternativas?|opções|anteriores|acima|abaixo)|\b(?:all|none|both)\s+(?:of\s+)?(?:the\s+)?(?:above|below|options|answers)|\b(?:alternativas?|letras?|options?|choices?)\s+[A-J]\b|\b[A-J]\s+(?:e|ou|and|or)\s+[A-J]\b/i;
 if(dependent.test((block.textContent||'')+' '+explanation))return 0;
 // A reference to a removed letter inside a commented key is ambiguous.
 if(explanation.trim())return 0;
 rows.slice(keep).forEach(row=>row.remove());
 return rows.length-keep;
}
