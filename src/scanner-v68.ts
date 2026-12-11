import {APP_VERSION} from "../netlify/shared/app-version.mjs";
import {toDataURL} from 'qrcode';
export {toDataURL as qrImageV83};
import type {jsPDF} from 'jspdf';
export type PrintV68={id:string;documentCode:string;title:string;pageCount:number;};
const endpoint='/.netlify/functions/scanner-v68';
const permalink129=(origin:string)=>/^[a-f0-9]{24}--[^.]+\.netlify\.app$/i.test(new URL(origin).hostname);
const refreshLink129=(link:string)=>{const u=new URL(link);u.searchParams.set('_mks_refresh',APP_VERSION+'-'+Date.now());return u.href;};
async function verifyScanner129(){const r=await fetch(endpoint+'?_mks_refresh='+Date.now(),{cache:'no-store',credentials:'same-origin'});if(!r.ok||r.headers.get('X-MKS-App-Version')!==APP_VERSION)throw Error('O endereço atual não está servindo o Scanner '+APP_VERSION+'. Abra a Central no deploy atualizado antes de gerar o link.');}
async function admin(action:string,body:Record<string,unknown>={}){const response=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',body:JSON.stringify({action,...body})});const j=await response.json().catch(()=>null);if(!response.ok||!j?.ok)throw Error('Scanner HTTP '+response.status+' — '+(j?.error||'Resposta não confirmada. Confira o deploy e a sessão.'));return j;}
export async function registerPrintV68(snapshot:Record<string,unknown>):Promise<PrintV68>{const r=await admin('register',{snapshot});if(!/^[a-f0-9]{64}$/.test(r.print?.id||''))throw Error('Registro do Scanner sem identificador confirmado.');return r.print;}
// Device management only; authorization is automatic after owner login.
export function setupScannerAdminV68(){const d=document.createElement('dialog');d.className='modal wide-modal';d.innerHTML='<div class="modal-head"><strong>Dispositivos autorizados • '+APP_VERSION+'</strong><button data-close aria-label="Fechar">✕</button></div><div style="padding:16px;display:grid;gap:12px"><p>O acesso é autorizado automaticamente após login na Central. Revogue dispositivos que não usa mais.</p><div data-links style="display:grid;gap:8px"></div><p data-status role="status"></p><button data-results>Consultar resultados</button><div data-output></div></div>';document.body.append(d);d.showModal();const status=d.querySelector<HTMLElement>('[data-status]')!,list=d.querySelector<HTMLElement>('[data-links]')!,output=d.querySelector<HTMLElement>('[data-output]')!;d.querySelector<HTMLButtonElement>('[data-close]')!.onclick=()=>d.close();d.addEventListener('close',()=>d.remove(),{once:true});
 const refresh=async()=>{try{const j=await admin('links');list.replaceChildren();for(const x of j.links){const row=document.createElement('div');row.className='library-card';row.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px';const label=document.createElement('strong');label.style.flex='1 1 180px';label.textContent=x.name+' · '+(x.revoked?'Revogado':'Ativo');const origin=document.createElement('small');origin.textContent=x.origin||'Acesso anterior';const revoke=document.createElement('button');revoke.textContent='Revogar';revoke.disabled=x.revoked;revoke.onclick=async()=>{if(!confirm('Revogar acesso deste dispositivo?'))return;try{await admin('revoke',{id:x.id});await refresh();}catch(e){status.textContent=String(e);}};row.append(label,origin,revoke);list.append(row);}if(!j.links.length)list.textContent='Nenhum dispositivo autorizado.';}catch(e){status.textContent=String(e);}};
 d.querySelector<HTMLButtonElement>('[data-results]')!.onclick=async()=>{try{const j=await admin('results');output.replaceChildren();const rows=j.results as {student:string;title:string;createdAt:string;items:{score:number;max:number|null}[]}[];const text=document.createElement('pre');text.style.whiteSpace='pre-wrap';text.textContent=rows.map(r=>`${r.student} — ${r.title} — ${r.items.reduce((a,b)=>a+b.score,0).toFixed(2)} pontos — ${r.createdAt}`).join('\n')||'Nenhum resultado confirmado.';const csv=document.createElement('button');csv.textContent='Exportar CSV';csv.onclick=()=>{const esc=(v:unknown)=>'"'+String(v??'').replace(/^[=+\-@\t\r]/,"'$&").replace(/"/g,'""')+'"';const data=['Aluno;Avaliação;Nota;Data',...rows.map(r=>[r.student,r.title,r.items.reduce((a,b)=>a+b.score,0),r.createdAt].map(esc).join(';'))].join('\r\n');const url=URL.createObjectURL(new Blob(['\ufeff',data],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='resultados-marks-class-scanner.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};output.append(csv,text);}catch(e){status.textContent=String(e);}};void refresh();}

// V70: keep all page and question codes inside clear footer space, never on the decorative side.
export type QrOptionsV70={page:boolean;individual:boolean;questionNumbers?:string[]};
export const defaultQrV70=():QrOptionsV70=>({page:true,individual:false});
type RectV70={x:number;y:number;w:number;h:number};
export function blankPrintAreaV70(canvas:HTMLCanvasElement,dims:{width:number;height:number},r:RectV70):boolean{
 if(r.x<0||r.y<0||r.x+r.w>dims.width||r.y+r.h>dims.height)return false;
 const x=Math.floor(r.x*canvas.width/dims.width),y=Math.floor(r.y*canvas.height/dims.height),w=Math.ceil((r.x+r.w)*canvas.width/dims.width)-x,h=Math.ceil((r.y+r.h)*canvas.height/dims.height)-y;
 try{const data=canvas.getContext('2d')?.getImageData(x,y,w,h).data;if(!data)return false;for(let i=0;i<data.length;i+=4){if(data[i+3]>10&&Math.min(data[i],data[i+1],data[i+2])<244)return false;}return true;}catch{return false;}
}
export async function addFooterCodesV70(pdf:jsPDF,print:PrintV68,page:number,dims:{width:number;height:number},root:HTMLElement,canvas:HTMLCanvasElement,margins:{bottom:number;right:number;left:number},options:QrOptionsV70){
 const out={pagePlaced:false,individualPlaced:0,individualSkipped:0,cutSkipped:0};if(!options.page)return out;
 const used:RectV70[]=[];const clear=(r:RectV70)=>blankPrintAreaV70(canvas,dims,r)&&!used.some(u=>r.x<u.x+u.w+.7&&r.x+r.w+.7>u.x&&r.y<u.y+u.h+.7&&r.y+r.h+.7>u.y);
 const put=async(value:string,r:RectV70)=>{const code=await toDataURL(value,{errorCorrectionLevel:'M',margin:4,width:360});pdf.addImage(code,'PNG',r.x,r.y,r.w,r.h);used.push(r);};
 const pageCode=`MCS68:${print.id.slice(0,24)}:${page}:${print.pageCount}`;
 const size=11,y=dims.height-16.5,right=Math.max(14,margins.right),left=Math.max(14,margins.left);
 // Reserve the complete quiet zone, above the bottom rule and inside printable margins.
 const candidates=[dims.width-right-size,dims.width-right-size-14,dims.width-right-size-28,left];
 if(margins.bottom>=17){for(const x of candidates){const r={x,y,w:size,h:size};if(clear(r)){await put(pageCode,r);out.pagePlaced=true;break;}}}
 const numbers=new Set<string>(options.questionNumbers||[]);if(options.questionNumbers===undefined)for(const e of root.querySelectorAll<HTMLElement>('.qb-number:not(.mks-v602-empty-number),.v69-legacy-number')){const m=/^\s*(\d+)\s*[.)]/.exec(e.textContent||'');if(m&&e.getBoundingClientRect().width&&e.getBoundingClientRect().height)numbers.add(m[1].replace(/^0+(?=\d)/,''));}
 // Optional individual codes form an ordered strip on the left/right of the page number, not beside questions.
 if(options.individual){let cursor=left;for(const n of numbers){let placed=false;if(out.pagePlaced){while(cursor+size<=dims.width-right){const x=cursor;cursor+=size+2; if(x<dims.width/2+9&&x+size>dims.width/2-9)continue;const r={x,y,w:size,h:size};if(!clear(r))continue;await put(`MCS69Q:${print.id.slice(0,24)}:${page}:${n}:${print.pageCount}`,r);out.individualPlaced++;placed=true;break;}}if(!placed)out.individualSkipped++;}}
 const pageRect=root.getBoundingClientRect();
 // Retain cut-out identification independently of individual-question preference.
 for(const card of root.querySelectorAll<HTMLElement>('.mks-cut-card-v641')){const header=card.querySelector<HTMLElement>('.mks-cut-name-v641');if(!header||!pageRect.width||!pageRect.height){out.cutSkipped++;continue;}const r=header.getBoundingClientRect(),sx=dims.width/pageRect.width,sy=dims.height/pageRect.height;const box={x:(r.right-pageRect.left)*sx-size-1,y:(r.top-pageRect.top)*sy,w:size,h:size};if(r.height*sy<size||!clear(box)){out.cutSkipped++;continue;}await put(pageCode,box);}
 return out;
}
