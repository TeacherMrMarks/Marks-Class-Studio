import {toDataURL} from 'qrcode';
import type {jsPDF} from 'jspdf';
export type PrintV68={id:string;documentCode:string;title:string;pageCount:number;};
const endpoint='/.netlify/functions/scanner-v68';
async function admin(action:string,body:Record<string,unknown>={}){const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify({action,...body})});const j=await response.json();if(!response.ok||!j.ok)throw Error(j.error||'Corretor indisponível.');return j;}
export async function registerPrintV68(snapshot:Record<string,unknown>):Promise<PrintV68>{const r=await admin('register',{snapshot});return r.print;}
export async function addPrintCodeV68(pdf:jsPDF,print:PrintV68,page:number,dims:{width:number;height:number},bottom:number,_premium:boolean){
 // Leave document content and premium decoration untouched; QR fits only in a sufficiently tall footer.
 if(bottom<17)return;
 const code=await toDataURL(`MCS68:${print.id.slice(0,24)}:${page}:${print.pageCount}`,{errorCorrectionLevel:'M',margin:4,width:300});
 const x=dims.width-29,y=dims.height-16.5;pdf.addImage(code,'PNG',x,y,12,12);
}
export function setupScannerAdminV68(){const d=document.createElement('dialog');d.className='modal wide-modal';d.innerHTML='<div class="modal-head"><strong>Correções • Marks Class Scanner</strong><button data-close>✕</button></div><p>Gere um acesso privado usando o domínio publicado. O link permite apenas corrigir versões registradas.</p><button data-create>Gerar link privado</button><div data-links></div><p data-status role="status"></p><button data-results>Consultar resultados</button><div data-output></div>';document.body.append(d);d.showModal();const status=d.querySelector<HTMLElement>('[data-status]')!,list=d.querySelector<HTMLElement>('[data-links]')!,output=d.querySelector<HTMLElement>('[data-output]')!;d.querySelector<HTMLButtonElement>('[data-close]')!.onclick=()=>d.close();d.addEventListener('close',()=>d.remove(),{once:true});
 const refresh=async()=>{try{const j=await admin('links');list.replaceChildren();for(const x of j.links){const row=document.createElement('div');row.className='library-card';const label=document.createElement('span');label.textContent=`${x.name} · ${x.revoked?'Revogado':'Ativo'}`;const b=document.createElement('button');b.textContent='Revogar';b.disabled=x.revoked;b.onclick=async()=>{if(!confirm('Revogar este acesso?'))return;try{await admin('revoke',{id:x.id});await refresh();}catch(e){status.textContent=String(e);}};const del=document.createElement('button');del.textContent='Excluir';del.onclick=async()=>{if(!confirm('Excluir o acesso?'))return;try{await admin('delete-link',{id:x.id});await refresh();}catch(e){status.textContent=String(e);}};row.append(label,b,del);list.append(row);}status.textContent=j.aiConfigured?'IA configurada no servidor.':'IA ainda não configurada. Defina OPENAI_API_KEY e MKS_SCANNER_MODEL na Netlify.';}catch(e){status.textContent=String(e);}};
 d.querySelector<HTMLButtonElement>('[data-create]')!.onclick=async()=>{const name=prompt('Nome do acesso','Meu iPhone');if(!name)return;try{const j=await admin('create-link',{name});const link=location.origin+endpoint+'#'+j.token;const area=document.createElement('input');area.readOnly=true;area.value=link;const copy=document.createElement('button');copy.textContent='Copiar link';copy.onclick=()=>void navigator.clipboard.writeText(link).catch(()=>{area.select();});output.replaceChildren(area,copy);await refresh();}catch(e){status.textContent=String(e);}};
 d.querySelector<HTMLButtonElement>('[data-results]')!.onclick=async()=>{try{const j=await admin('results');output.replaceChildren();const rows=j.results as {student:string;title:string;createdAt:string;items:{score:number;max:number|null}[]}[];const text=document.createElement('pre');text.style.whiteSpace='pre-wrap';text.textContent=rows.map(r=>`${r.student} — ${r.title} — ${r.items.reduce((a,b)=>a+b.score,0).toFixed(2)} pontos — ${r.createdAt}`).join('\n')||'Nenhum resultado confirmado.';const csv=document.createElement('button');csv.textContent='Exportar CSV';csv.onclick=()=>{const esc=(v:unknown)=>'"'+String(v??'').replace(/^[=+\-@\t\r]/,"'$&").replace(/"/g,'""')+'"';const data=['Aluno;Avaliação;Nota;Data',...rows.map(r=>[r.student,r.title,r.items.reduce((a,b)=>a+b.score,0),r.createdAt].map(esc).join(';'))].join('\r\n');const url=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='resultados-marks-class-scanner.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};output.append(csv,text);}catch(e){status.textContent=String(e);}};void refresh();}

// Codes refer to the immutable printed version + visible question number. No answers/PII in QR.
export async function addQuestionCodesV69(pdf:jsPDF,print:PrintV68,page:number,dims:{width:number;height:number},root:HTMLElement,right:number){
 const rect=root.getBoundingClientRect();if(!rect.width||!rect.height)return {placed:0,skipped:0};
 const width=11;const x=dims.width-width-1.5;const scaleX=dims.width/rect.width,scaleY=dims.height/rect.height;
 const seen=new Set<string>(),expected=new Set<string>(),occupied:{top:number;bottom:number}[]=[];
 const obstacles=[...root.querySelectorAll<HTMLElement>('.floating-layer > *, .personal-logo, .page-number, .mks-cut-card-v641')].map(e=>e.getBoundingClientRect()).filter(r=>r.width&&r.height);
 const fits=(y:number)=>y>=1&&y+width<dims.height-18&&!occupied.some(r=>y<r.bottom+1&&y+width>r.top-1)&&!obstacles.some(r=>x<(r.right-rect.left)*scaleX&&x+width>(r.left-rect.left)*scaleX&&y<(r.bottom-rect.top)*scaleY&&y+width>(r.top-rect.top)*scaleY);
 for(const e of root.querySelectorAll<HTMLElement>('.qb-number:not(.mks-v602-empty-number),.v69-legacy-number')){
  const n=/^\s*(\d{1,3})[.)]/.exec(e.textContent||'')?.[1];if(!n||seen.has(n))continue;expected.add(n);if(right<width+3)continue;const r=e.getBoundingClientRect();if(!r.width||!r.height)continue;
  const y=Math.max(1,(r.top-rect.top)*scaleY);if(!fits(y))continue;
  // Never cover text that extends outside the designed content area.
  if(r.right>rect.left+x/scaleX)continue;
  const qr=await toDataURL(`MCS69Q:${print.id.slice(0,24)}:${page}:${n}:${print.pageCount}`,{errorCorrectionLevel:'M',margin:4,width:330});pdf.addImage(qr,'PNG',x,y,width,width);seen.add(n);occupied.push({top:y,bottom:y+width});
 }
 let cutPlaced=0;
 // QR is inside each cut-out, in the reserved name/header area.
 for(const card of root.querySelectorAll<HTMLElement>('.mks-cut-card-v641')){
  const header=card.querySelector<HTMLElement>('.mks-cut-name-v641');if(!header)continue;const r=header.getBoundingClientRect(),cx=(r.right-rect.left)*scaleX-width-1,cy=(r.top-rect.top)*scaleY;
  if(r.height*scaleY<width||cx<0||cy<0||cx+width>dims.width||cy+width>dims.height)continue;
  const qr=await toDataURL(`MCS68:${print.id.slice(0,24)}:${page}:${print.pageCount}`,{errorCorrectionLevel:'M',margin:4,width:330});pdf.addImage(qr,'PNG',cx,cy,width,width);cutPlaced++;
 } return {placed:seen.size+cutPlaced,skipped:expected.size-seen.size+root.querySelectorAll('.mks-cut-card-v641').length-cutPlaced};
}
