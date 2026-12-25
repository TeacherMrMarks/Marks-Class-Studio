import {centralFetch204} from './auth';
import {permanentApp280,testApp278,inviteApp278,storedInvite278,previewOrigin278} from './app-links-v278';
import {APP_VERSION} from "../netlify/shared/app-version.mjs";
import {toDataURL} from 'qrcode';
export {toDataURL as qrImageV83};
import type {jsPDF} from 'jspdf';
export type PrintV68={id:string;documentCode:string;title:string;pageCount:number;};
const endpoint='/.netlify/functions/scanner-v68';
declare const __MKS_SITE_URL__:string;
function permanentApp230(){return permanentApp280(location.origin,__MKS_SITE_URL__);}
const permalink129=(origin:string)=>/^[a-f0-9]{24}--[^.]+\.netlify\.app$/i.test(new URL(origin).hostname);
const refreshLink129=(link:string)=>{const u=new URL(link);u.searchParams.set('_mks_refresh',APP_VERSION+'-'+Date.now());return u.href;};
async function verifyScanner129(){const r=await fetch(endpoint+'?_mks_refresh='+Date.now(),{cache:'no-store',credentials:'same-origin'});if(!r.ok||r.headers.get('X-MKS-App-Version')!==APP_VERSION)throw Error('O endereço atual não está servindo o Scanner '+APP_VERSION+'. Abra a Central no deploy atualizado antes de gerar o link.');}
async function admin(action:string,body:Record<string,unknown>={}){const response=await centralFetch204(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',cache:'no-store',body:JSON.stringify({action,...body})});const j=await response.json().catch(()=>null);if(!response.ok||!j?.ok)throw Error('Scanner HTTP '+response.status+' — '+(j?.error||'Resposta não confirmada. Confira o deploy e a sessão.'));return j;}
export async function registerPrintV68(snapshot:Record<string,unknown>):Promise<PrintV68>{const r=await admin('register',{snapshot});if(!/^[a-f0-9]{64}$/.test(r.print?.id||''))throw Error('Registro do Scanner sem identificador confirmado.');return r.print;}
// Device management only; authorization is automatic after owner login.
export function setupScannerAdminV68(){const d=document.createElement('dialog');d.className='modal wide-modal';d.innerHTML='<div class="modal-head"><strong>Dispositivos autorizados • '+APP_VERSION+'</strong><button data-close aria-label="Fechar">✕</button></div><div style="padding:16px;display:grid;gap:12px"><p>O computador não precisa de convite. Use o endereço permanente para instalar no celular. Gere um convite privado somente para autorizar um dispositivo novo, se necessário.</p><div style="display:flex;flex-wrap:wrap;gap:8px"><input data-install-link readonly aria-label="Endereço permanente do aplicativo" style="flex:1 1 250px;min-width:0"><button data-copy-install class="primary">Copiar link permanente</button></div><div style="display:flex;flex-wrap:wrap;gap:8px"><input data-name placeholder="Nome do dispositivo (ex.: Meu celular)" maxlength="100" aria-label="Nome do dispositivo"><button data-create class="primary">Gerar convite privado</button></div><div data-new-link hidden><input data-link-value readonly aria-label="Convite privado mais recente" style="width:100%"><button data-copy-new>Copiar link</button></div><details style="border:1px solid #d5e3ec;border-radius:10px;padding:12px"><summary style="cursor:pointer;font-weight:700;color:#174569">Gerenciar dispositivos autorizados</summary><div data-links style="display:grid;gap:8px;margin-top:10px"></div></details><p data-status role="status"></p><button data-results>Consultar resultados</button><div data-output></div></div>';document.body.append(d);d.showModal();const status=d.querySelector<HTMLElement>('[data-status]')!,list=d.querySelector<HTMLElement>('[data-links]')!,output=d.querySelector<HTMLElement>('[data-output]')!;d.querySelector<HTMLButtonElement>('[data-close]')!.onclick=()=>d.close();d.addEventListener('close',()=>d.remove(),{once:true});
 const name=d.querySelector<HTMLInputElement>('[data-name]')!,newLink=d.querySelector<HTMLElement>('[data-new-link]')!,value=d.querySelector<HTMLInputElement>('[data-link-value]')!,create=d.querySelector<HTMLButtonElement>('[data-create]')!;
 const install=d.querySelector<HTMLInputElement>('[data-install-link]')!;install.value=permanentApp230();
 const showQR=(field:HTMLInputElement,title:string)=>{const box=document.createElement('div'),img=new Image();box.style.textAlign='center';img.alt=title;img.style.display='block';img.style.margin='auto';box.append(title,img);field.parentElement!.before(box);return box};
 const permanent=showQR(install,'Acesso permanente · versão publicada');
 if(previewOrigin278(location.origin)){const note=document.createElement('small');note.textContent='Este endereço sempre abre a publicação atual, não a versão de teste '+APP_VERSION+'.';note.style.display='block';permanent.append(note); }
 void toDataURL(install.value,{width:190,margin:3}).then(url=>permanent.querySelector('img')!.src=url);
 if(previewOrigin278(location.origin)){
  const row=document.createElement('div'),field=document.createElement('input'),button=document.createElement('button'),hint=document.createElement('small');row.style.cssText='display:flex;flex-wrap:wrap;gap:8px';field.readOnly=true;field.style.cssText='flex:1 1 250px;min-width:0';field.setAttribute('aria-label','Link de teste do aplicativo');field.value=testApp278(location.origin,APP_VERSION);button.type='button';button.className='primary';button.textContent='Copiar link de teste';hint.textContent='Teste '+APP_VERSION+' neste Permalink pelo Safari. Se o Netlify exigir login, entre com a conta autorizada e reabra este endereço no mesmo Safari. Não instale um Permalink como atalho permanente.';row.append(field,button);install.parentElement!.after(row,hint);const box=showQR(field,'Teste do aplicativo · '+APP_VERSION);void toDataURL(field.value,{width:190,margin:3}).then(url=>box.querySelector('img')!.src=url).catch(()=>{hint.textContent='QR indisponível; copie o link de teste.';});button.onclick=async()=>{try{await navigator.clipboard.writeText(field.value);status.textContent='Link de teste copiado.';}catch{field.select();status.textContent='Selecione e copie o link de teste.';}};
 }

 let temp:HTMLElement|undefined;
 d.querySelector<HTMLButtonElement>('[data-copy-install]')!.onclick=async()=>{try{await navigator.clipboard.writeText(install.value);status.textContent="Endereço permanente copiado.";}catch{install.select();status.textContent="Selecione e copie o endereço permanente.";}};
 const linkKey=(id:string)=>'private-scanner-link-v128:'+id;
 const readLink=(id:string)=>{try{return storedInvite278(localStorage.getItem(linkKey(id))||'',location.origin);}catch{return '';}};
 const copy=async(link:string)=>{if(!link)return;value.value=link;newLink.hidden=false;if(temp&&temp.querySelector('img')?.dataset.link!==link){temp.remove();temp=undefined;}try{await navigator.clipboard.writeText(link);status.textContent='Link copiado.';}catch{value.select();status.textContent='Selecione e copie o link exibido.';}};
 d.querySelector<HTMLButtonElement>('[data-copy-new]')!.onclick=()=>void copy(value.value);
 create.onclick=async()=>{create.disabled=true;status.textContent='Gerando acesso…';try{const j=await admin('create-link',{name:name.value.trim()||'Acesso móvel',expectedVersion:APP_VERSION,invitation:true});if(j.origin!==location.origin||j.version!==APP_VERSION||! /^[a-f0-9]{64}$/.test(j.token||'')||! /^[a-f0-9]{64}$/.test(j.id||''))throw Error('Link não confirmado.');const link=new URL(inviteApp278(location.origin,APP_VERSION,j.token));value.value=link.href;newLink.hidden=false;temp?.remove();temp=showQR(value,'Convite privado · válido por 10 minutos');temp.querySelector('img')!.src=await toDataURL(value.value,{width:210,margin:3});temp.querySelector('img')!.dataset.link=link.href;const shown=temp,until=Date.now()+600000,count=document.createElement('strong');shown.append(count);
 const ticker=setInterval(()=>{const left=Math.max(0,Math.ceil((until-Date.now())/1000));if(!left||!shown.isConnected){clearInterval(ticker);return}count.textContent='Tempo restante '+Math.floor(left/60)+':'+String(left%60).padStart(2,'0')},1000);
 setTimeout(()=>{if(temp===shown){shown.remove();newLink.hidden=true;value.value=''}},600000);try{localStorage.setItem(linkKey(j.id),link.href);}catch{}await refresh();status.textContent=permalink129(location.origin)?'Convite apenas para este ambiente de teste. A proteção do Netlify é independente do convite: entre no Netlify pelo Safari quando solicitado. Para instalar definitivamente, use o domínio publicado.':'Convite privado gerado. Use uma vez no dispositivo novo; depois, abra o endereço permanente.';}catch(e){status.textContent=String(e);}finally{create.disabled=false;}};
 const refresh=async()=>{try{const j=await admin('links');list.replaceChildren();const all=j.links as Array<{id:string;origin?:string;name:string;parentId?:string;revoked:boolean;createdAt:string;expires242?:number;invitation?:boolean;lastSeen251?:number}>
 // V280: present only the newest valid private link; retain every authorization for management.
 const latest=all.filter(x=>x.invitation&&!x.revoked&&!!x.expires242&&x.expires242>Date.now()&&x.origin===location.origin).sort((a,b)=>Date.parse(b.createdAt)-Date.parse(a.createdAt))[0];
 const recent=latest?readLink(latest.id):'';
 // Old share URLs are no longer needed; never delete cloud parent records or device tokens.
 for(const x of all)if(x.invitation&&x.id!==latest?.id){try{localStorage.removeItem(linkKey(x.id));}catch{}}
 if(recent){if(value.value!==recent){temp?.remove();temp=undefined;value.value=recent;}newLink.hidden=false;setTimeout(()=>{if(value.value===recent){temp?.remove();temp=undefined;value.value='';newLink.hidden=true;}},Math.max(0,latest.expires242!-Date.now()));}
 else if(!create.disabled){temp?.remove();temp=undefined;value.value='';newLink.hidden=true;}
 const protectedIds=new Set<string>()
 for(const storage of [localStorage,sessionStorage])for(const key of ['mks-device-v142','mks-device-candidate143']){
 const t=storage.getItem(key);if(t&&/^[a-f0-9]{64}$/.test(t))protectedIds.add(Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t))),v=>v.toString(16).padStart(2,'0')).join(''))
 }
 const parents=new Set(all.filter(x=>!x.revoked).map(x=>x.parentId))
 const groups=['Dispositivos principais','Testes por Permalink','Revogados e vencidos'].map((title,i)=>{
 const g=document.createElement('details'),h=document.createElement('summary')
 g.open=i===0;g.style.cssText='padding:12px;border:1px solid #d5e3ec;border-radius:10px;background:#f6faff'
 h.style.cssText='cursor:pointer;font-weight:700;color:#174569';h.textContent=title;g.append(h);list.append(g);return g
 })
 const selected=new Set<string>(),clear=document.createElement('button')
 clear.textContent='Excluir selecionados';clear.disabled=true;clear.className='danger'
 const hint=document.createElement('small');hint.textContent='Marque apenas acessos antigos. A última abertura passa a ser registrada na V256, com precisão de até uma hora. Um convite vinculado mantém a autorização dos dispositivos.'
 list.prepend(hint,clear)
 clear.onclick=async()=>{
 const ids=[...selected];if(!ids.length||!confirm('Excluir definitivamente '+ids.length+' acesso(s)? Esses dispositivos precisarão de nova autorização.'))return
 clear.disabled=true;let n=0
 try{for(const id of ids){await admin('delete-link',{id});n++;localStorage.removeItem(linkKey(id))}status.textContent=n+' acesso(s) excluído(s).'}
 catch(e){status.textContent=n+' exclusão(ões) confirmada(s). '+String(e)}
 finally{await refresh()}
 }
 for(const x of all){
 if(x.invitation)continue; // newest share link is already displayed above; older invitations stay off the list
 const current=protectedIds.has(x.id),linked=parents.has(x.id),expired=!!x.expires242&&Date.now()>=x.expires242
 const test=!!x.origin&&/^https:\/\/[a-z0-9-]+--marks-class-studio\.netlify\.app$/i.test(x.origin)
 const group=groups[x.revoked||expired?2:test?1:0]
 const check=document.createElement('input');check.type='checkbox';check.disabled=current||linked;check.ariaLabel='Selecionar '+x.name;check.onchange=()=>{if(check.checked)selected.add(x.id);else selected.delete(x.id);clear.disabled=!selected.size;clear.textContent='Excluir selecionados ('+selected.size+')'}
 const row=document.createElement('div');row.className='library-card';row.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px';const label=document.createElement('strong');label.style.flex='1 1 180px';label.textContent=(current?'Este navegador · ':'')+x.name+' · '+(x.revoked?'Revogado':expired?'Convite vencido':x.parentId&&!all.some(y=>y.id===x.parentId&&!y.revoked)?'Sem autorização':'Ativo')+(linked?' · Vínculo em uso':'')
 const meta=document.createElement('small');meta.style.flexBasis='100%';meta.textContent='Criado em '+new Date(x.createdAt).toLocaleString('pt-BR')+(x.invitation?'':' · Última abertura '+(x.lastSeen251?new Date(x.lastSeen251).toLocaleString('pt-BR'):'ainda sem registro'))
 label.append(document.createElement('br'),meta);const origin=document.createElement('small');origin.textContent=x.origin||'Acesso anterior';const revoke=document.createElement('button');revoke.textContent='Revogar';revoke.disabled=x.revoked;revoke.onclick=async()=>{if(!confirm('Revogar acesso deste dispositivo?'))return;try{await admin('revoke',{id:x.id});try{localStorage.removeItem(linkKey(x.id));}catch{}if(value.value===saved){value.value='';newLink.hidden=true;}await refresh();status.textContent='Acesso revogado.';}catch(e){status.textContent=String(e);}};const saved=readLink(x.id);const del=document.createElement('button');del.textContent='Excluir';del.className='danger';del.onclick=async()=>{if(!confirm('Excluir definitivamente este acesso? O link e os dispositivos vinculados deixarão de funcionar.'))return;try{await admin('delete-link',{id:x.id});try{localStorage.removeItem(linkKey(x.id));}catch{}if(value.value===saved){value.value='';newLink.hidden=true;}await refresh();status.textContent='Acesso excluído.';}catch(e){status.textContent=String(e);}};revoke.disabled=x.revoked||current||linked;del.disabled=current||linked
 row.append(check,label,origin);row.append(revoke,del);group.append(row)}
 for(const group of groups){const h=group.querySelector('summary')!;h.textContent+=' · '+(group.childElementCount-1)}if(!j.links.length)list.textContent='Nenhum dispositivo autorizado.';}catch(e){status.textContent=String(e);}};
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
