// Shared mobile PDF viewer, using the isolated existing renderer. No upload or cloud writes.
(()=>{'use strict';
 const release=new URL(document.currentScript.src).searchParams.get('release')||'V141';
 const E=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;};
 const B=(text,fn,cls)=>{const b=E('button',text,cls);b.type='button';b.onclick=fn;return b;};
 let current=null;
 window.mksPreviewPdf138=(kind,data,title,options={})=>{
  if(current?.open)return;
  const d=E('dialog',null,'sc137-detail pdf-view138');d.setAttribute('aria-label','Visualizar PDF');current=d;
  const h=E('div',null,'pdf-head138'),heading=E('h2',title),status=E('p','Preparando PDF no aparelho…','pdf-status138'),pages=E('div',null,'pdf-pages138'),tools=E('div',null,'pdf-tools138');status.setAttribute('role','status');
  let url='',file=null,finished=false,timer=0;
  const f=E('iframe',null,'pdf-render126');f.title='Gerador local de PDF';f.setAttribute('aria-hidden','true');f.src='/mobile-pdf-v126.html?release='+encodeURIComponent(release);
  // Keep the renderer outside the dialog, with a measurable desktop-width viewport.
  f.style.cssText='position:fixed;left:-12000px;top:0;width:1200px;height:1000px;opacity:0;pointer-events:none;border:0;';
  const close=B('Fechar',()=>d.close()),download=B('Baixar PDF',()=>{if(!file)return;const a=E('a');a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();}),open=B('Abrir PDF',()=>{if(url)window.open(url,'_blank','noopener');}),share=B(options.whatsapp?'Enviar PDF pelo WhatsApp':'Compartilhar',async()=>{if(!file)return;try{if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file],title:file.name});else status.textContent='Baixe o PDF e encaminhe pelo WhatsApp.';}catch(e){if(e.name!=='AbortError')status.textContent='Não foi possível compartilhar. Baixe o PDF.';}});
  [download,open,share].forEach(b=>b.disabled=true);
  h.append(heading,close);tools.append(download,open,share);d.append(h,status,tools,pages);document.body.append(d);d.showModal();
  function stop(){if(finished)return;finished=true;clearTimeout(timer);window.removeEventListener('message',onmsg);f.remove();}
  function onmsg(e){if(e.origin!==location.origin||e.source!==f.contentWindow)return;if(e.data?.type==='mks-pdf-ready126'){f.contentWindow.postMessage({type:'mks-pdf-request126',kind,data,version:1},location.origin);return;}if(e.data?.type!=='mks-pdf-result126')return;stop();if(e.data.error){status.textContent=e.data.error;return;}try{if(!(e.data.blob instanceof Blob)||!e.data.blob.size||!Array.isArray(e.data.pages)||!e.data.pages.length)throw Error('PDF incompleto. Tente novamente.');file=new File([e.data.blob],(String(title).replace(/[\\/:*?"<>|]/g,'-').slice(0,120)||'Documento')+'.pdf',{type:'application/pdf'});url=URL.createObjectURL(file);for(const [i,src] of e.data.pages.entries()){const im=E('img');im.src=src;im.alt='Página '+(i+1);const card=E('figure');card.append(im,E('figcaption','Página '+(i+1)+' de '+e.data.pages.length));pages.append(card);}status.textContent=[e.data.warning,e.data.pages.length+' página(s) · PDF pronto.'].filter(Boolean).join(' ');[download,open,share].forEach(b=>b.disabled=false);}catch(err){status.textContent=err.message;}}
  window.addEventListener('message',onmsg);timer=setTimeout(()=>{stop();status.textContent='Não foi possível preparar o PDF. Confira a conexão e tente novamente.';},120000);document.body.append(f);
  d.addEventListener('close',()=>{stop();if(url)setTimeout(()=>URL.revokeObjectURL(url),60000);d.remove();if(current===d)current=null;},{once:true});
 };
})();
