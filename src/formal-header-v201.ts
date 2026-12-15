type FormalSource201={school:string;title:string;teacher:string;subject:string;grade:string;logoDataUrl?:string;component?:string;noComponentV67?:boolean;showScoreV86?:boolean;totalPointsV86?:number};
const esc=(v:unknown)=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export function safeFormal201(raw:unknown):string|undefined{
 if(typeof raw!=='string')return undefined;
 const doc=new DOMParser().parseFromString(raw,'text/html');
 for(const el of [...doc.body.querySelectorAll<HTMLElement>('*')]){
  if(!/^(P|DIV|SPAN|BR|B|STRONG|I|EM|U|S|STRIKE|FONT|IMG|TABLE|TBODY|THEAD|TR|TD|TH|COL|COLGROUP|H[1-6]|UL|OL|LI|SUP|SUB|HR|A)$/.test(el.tagName)){if(/^(SCRIPT|STYLE|IFRAME|OBJECT|EMBED|SVG|MATH|FORM|LINK|META|TEMPLATE)$/.test(el.tagName))el.remove();else el.replaceWith(...el.childNodes);continue;}
  for(const a of [...el.attributes]){const k=a.name.toLowerCase();if(!/^(style|class|src|alt|width|height|align|colspan|rowspan|face|size|color|href)$/.test(k)||k==='style'&&/url\s*\(|expression\s*\(|@import|javascript:/i.test(a.value)||k==='src'&&!/^(data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,|https:\/\/)/i.test(a.value)||k==='href'&&!/^https:\/\//i.test(a.value))el.removeAttribute(a.name);}
  if(el.tagName==='IMG'&&!el.getAttribute('src'))el.remove();
 }
 // Migrate only the two original 62/38 formal rows; leave all other edits intact.
 for(const row of doc.body.querySelectorAll<HTMLElement>('p')){
  if(row.children.length!==2)continue;
  const [left,right]=Array.from(row.children) as HTMLElement[];
  if(left.tagName!=='SPAN'||right.tagName!=='SPAN'||left.style.width!=='62%'||right.style.width!=='38%')continue;
  if(!/^(Professor:|Componente:)/i.test(left.textContent?.trim()||'')||!/^(Turma:|Data:)/i.test(right.textContent?.trim()||''))continue;
  row.classList.add('formal-row203');row.style.display='flex';row.style.alignItems='flex-start';
  left.classList.add('formal-left203');left.style.width='72%';left.style.flex='0 1 auto';left.style.minWidth='0';
  right.classList.add('formal-right203');right.style.removeProperty('width');right.style.flex='0 0 auto';right.style.maxWidth='60%';right.style.minWidth='0';right.style.position='relative';
 }
 return doc.body.innerHTML;
}
export function buildFormal201(s:FormalSource201,defaultLogo:string,code='',level=''){
 const p='margin:0 0 2pt;font-family:Arial,sans-serif;font-size:11pt;line-height:1.15;color:#000;text-indent:0;';
 const logo=s.logoDataUrl===''?'':s.logoDataUrl||defaultLogo;
 const subject=s.noComponentV67?s.subject||'':s.component==='life-project'?'Projeto de Vida':s.component==='english'?'Língua Inglesa':s.subject;
 const teacher=/^Adeilson\s+(Marks|Marques)(?:\s*\(.*\))?$/i.test(s.teacher.trim())?'Adeilson Marques':s.teacher;
 return `${logo?`<p style="${p}text-align:center"><img src="${esc(logo)}" alt="Logomarca da escola" style="width:auto;height:auto;max-width:34mm;max-height:10mm;vertical-align:middle"></p>`:''}<p style="${p}font-size:12pt;text-align:center;font-weight:bold">${esc(s.school)}</p><p style="${p}font-size:12pt;text-align:center;font-weight:bold;margin-bottom:5pt">${esc(s.title)}</p><p class="formal-row203" style="${p}text-align:left;display:flex;align-items:flex-start"><span class="formal-left203" style="width:72%;flex:0 1 auto;min-width:0"><strong>Professor:</strong> ${esc(teacher)}</span><span class="formal-right203" style="flex:0 0 auto;max-width:60%;min-width:0;position:relative"><strong>Turma:</strong> ${esc(s.grade)}</span></p><p class="formal-row203" style="${p}text-align:left;display:flex;align-items:flex-start"><span class="formal-left203" style="width:72%;flex:0 1 auto;min-width:0"><strong>Componente:</strong> ${esc(subject)}</span><span class="formal-right203" style="flex:0 0 auto;max-width:60%;min-width:0;position:relative"><strong>Data:</strong> ______/______/2026</span></p><p style="${p}text-align:left"><strong>Aluno:</strong> ________________________________________________</p>${code?`<p style="${p}text-align:left"><strong>Código da prova:</strong> ${esc(code)}</p>`:''}${level?`<p style="${p}text-align:left"><strong>Nível:</strong> ${esc(level)}</p>`:''}${s.showScoreV86&&s.totalPointsV86!==undefined?`<p style="${p}text-align:left"><strong>Valor da atividade:</strong> ${esc(s.totalPointsV86.toLocaleString('pt-BR'))} pts &nbsp;&nbsp; <strong>Nota obtida:</strong> __________</p>`:''}`;
}
export function formalMarkup201(raw:unknown){const html=safeFormal201(raw);return html===undefined?'':`<div class="mks-formal-header201" contenteditable="true" spellcheck="true" style="font-family:Arial,sans-serif;font-size:11pt;line-height:1.15;color:#000;text-align:left;margin:0 0 5pt;flex:none;min-width:0;overflow-wrap:break-word;outline:none;border:0;box-shadow:none;">${html}</div>`;}

// Live-only drag behavior; the saved document contains just editable text and widths.
export function bindFormalPosition203(root:HTMLElement,checkpoint:()=>void,commit:()=>void){
 root.classList.add('formal-live203');
 const rows=()=>Array.from(root.querySelectorAll<HTMLElement>('.formal-row203')).filter(r=>r.querySelector('.formal-left203')&&r.querySelector('.formal-right203'));
 const change=(percent:number)=>{const all=rows();if(!all.length)return;let cap=96;for(const row of all){const right=row.querySelector<HTMLElement>('.formal-right203')!;const w=row.getBoundingClientRect().width;if(w>0)cap=Math.min(cap,100-100*right.getBoundingClientRect().width/w);}
 const next=Math.max(15,Math.min(cap,percent));for(const row of all)row.querySelector<HTMLElement>('.formal-left203')!.style.width=next.toFixed(2)+'%';};
 let drag:{id:number;row:HTMLElement;start:number;changed:boolean}|null=null;
 root.addEventListener('pointerdown',e=>{if(e.button!==0)return;const right=(e.target as Element).closest<HTMLElement>('.formal-right203');if(!right||!root.contains(right))return;const row=right.closest<HTMLElement>('.formal-row203');if(!row||(!e.altKey&&Math.abs(e.clientX-right.getBoundingClientRect().left)>6))return;e.preventDefault();e.stopPropagation();checkpoint();drag={id:e.pointerId,row,start:e.clientX,changed:false};root.setPointerCapture(e.pointerId);});
 root.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const b=drag.row.getBoundingClientRect();if(b.width<=0)return;change(100*(e.clientX-b.left)/b.width);drag.changed=true;});
 const finish=(e:PointerEvent)=>{if(!drag||drag.id!==e.pointerId)return;const changed=drag.changed;drag=null;if(root.hasPointerCapture(e.pointerId))root.releasePointerCapture(e.pointerId);if(changed)commit();};
 root.addEventListener('pointerup',finish);root.addEventListener('pointercancel',finish);root.addEventListener('lostpointercapture',finish);
 root.addEventListener('keydown',e=>{if(!e.altKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;const sel=getSelection();const n=sel?.anchorNode;const el=n instanceof Element?n:n?.parentElement;const right=el?.closest('.formal-right203');if(!right||!root.contains(right))return;const row=right.closest<HTMLElement>('.formal-row203')!;const width=row.getBoundingClientRect().width;if(!width)return;e.preventDefault();e.stopPropagation();checkpoint();change(100*(right.getBoundingClientRect().left-row.getBoundingClientRect().left)/width+(e.key==='ArrowRight'?2:-2));commit();});
}
