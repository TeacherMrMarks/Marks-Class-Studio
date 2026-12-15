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
 return doc.body.innerHTML;
}
export function buildFormal201(s:FormalSource201,defaultLogo:string,code='',level=''){
 const p='margin:0 0 2pt;font-family:Arial,sans-serif;font-size:11pt;line-height:1.15;color:#000;text-indent:0;';
 const logo=s.logoDataUrl===''?'':s.logoDataUrl||defaultLogo;
 const subject=s.noComponentV67?s.subject||'':s.component==='life-project'?'Projeto de Vida':s.component==='english'?'Língua Inglesa':s.subject;
 const teacher=/^Adeilson\s+(Marks|Marques)(?:\s*\(.*\))?$/i.test(s.teacher.trim())?'Adeilson Marques':s.teacher;
 return `${logo?`<p style="${p}text-align:center"><img src="${esc(logo)}" alt="Logomarca da escola" style="width:auto;height:auto;max-width:34mm;max-height:10mm;vertical-align:middle"></p>`:''}<p style="${p}font-size:12pt;text-align:center;font-weight:bold">${esc(s.school)}</p><p style="${p}font-size:12pt;text-align:center;font-weight:bold;margin-bottom:5pt">${esc(s.title)}</p><p style="${p}text-align:left"><span style="display:inline-block;width:62%;vertical-align:top"><strong>Professor:</strong> ${esc(teacher)}</span><span style="display:inline-block;width:38%;vertical-align:top"><strong>Turma:</strong> ${esc(s.grade)}</span></p><p style="${p}text-align:left"><span style="display:inline-block;width:62%;vertical-align:top"><strong>Componente:</strong> ${esc(subject)}</span><span style="display:inline-block;width:38%;vertical-align:top"><strong>Data:</strong> ______/______/2026</span></p><p style="${p}text-align:left"><strong>Estudante:</strong> ________________________________________________</p>${code?`<p style="${p}text-align:left"><strong>Código da prova:</strong> ${esc(code)}</p>`:''}${level?`<p style="${p}text-align:left"><strong>Nível:</strong> ${esc(level)}</p>`:''}${s.showScoreV86&&s.totalPointsV86!==undefined?`<p style="${p}text-align:left"><strong>Valor da atividade:</strong> ${esc(s.totalPointsV86.toLocaleString('pt-BR'))} pts &nbsp;&nbsp; <strong>Nota obtida:</strong> __________</p>`:''}`;
}
export function formalMarkup201(raw:unknown){const html=safeFormal201(raw);return html===undefined?'':`<div class="mks-formal-header201" contenteditable="true" spellcheck="true" style="font-family:Arial,sans-serif;font-size:11pt;line-height:1.15;color:#000;text-align:left;margin:0 0 5pt;flex:none;min-width:0;overflow-wrap:break-word;">${html}</div>`;}
