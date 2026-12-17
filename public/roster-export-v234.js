// V234: school roster exports only. Shared local preview in Central and App.
(()=>{'use strict';
 const E=(tag,text,cls)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;if(cls)el.className=cls;return el;};
 const B=(text,fn,cls)=>{const b=E('button',text,cls);b.type='button';b.onclick=fn;return b;};
 let active=null;
 window.mksRosterExport234=(data,options={})=>{
  if(active?.open)return;
  const snapshot=structuredClone(data),year=snapshot.year??new Date().getFullYear(),name='Lista da Turma '+String(snapshot.className||'Turma').trim(),filename=(name+' / '+year).replace(/[\\/:*?"<>|\x00-\x1f]/g,'-').replace(/\s*-\s*/g,' - ').trim()+'.pdf';
  const d=E('dialog',null,'mks-roster234');active=d;d.setAttribute('aria-label','Exportar lista da turma');
  const header=E('header'),heading=E('h2',name+' / '+year),close=B('Fechar',()=>d.close());header.append(heading,close);
  const fields=E('div',null,'mks-roster-fields234');
  function field(label,value,placeholder){const l=E('label',label),i=E('input');i.type='text';i.maxLength=200;i.value=String(value||'');i.placeholder=placeholder;l.append(i);fields.append(l);return i;}
  const teacher=field('Professor',snapshot.profile?.teacher,'Nome do professor'),subject=field('Componente curricular',snapshot.profile?.subject,'Informe o componente');
  const choices=E('datalist');choices.id='mks-roster-subject234';for(const s of ['Língua Inglesa','Projeto de Vida','Língua Portuguesa','Matemática','História','Geografia','Biologia','Física','Química','Arte','Educação Física','Filosofia','Sociologia']){const opt=E('option');opt.value=s;choices.append(opt);}subject.setAttribute('list',choices.id);fields.append(choices);
  const tools=E('div',null,'mks-roster-tools234'),status=E('p','Edite o cabeçalho e visualize o PDF antes de baixar.');status.setAttribute('role','status');
  const stage=E('div',null,'mks-roster-stage234');stage.hidden=true;
  let file=null,url='',cancelRender=null,revision=0;
  const clearFile=()=>{file=null;if(url){const old=url;url='';setTimeout(()=>URL.revokeObjectURL(old),60000);}stage.replaceChildren();stage.hidden=true;download.disabled=open.disabled=share.disabled=true;};
  function cancel(){if(cancelRender){cancelRender();cancelRender=null;}}
  function changed(){revision++;cancel();clearFile();preview.disabled=false;status.textContent='Cabeçalho alterado. Visualize novamente para atualizar o PDF.';}
  function downloadFile(){if(!file||!url)return;const a=E('a');a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();}
  const preview=B('Visualizar PDF',()=>void generate(),'mks-roster-primary234');
  const download=B('Baixar PDF',downloadFile);
  const open=B('Abrir PDF / imprimir',()=>{if(url)window.open(url,'_blank','noopener');});
  const share=B('WhatsApp',async()=>{if(!file)return;try{if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:file.name});}else{downloadFile();window.open('https://wa.me/','_blank','noopener,noreferrer');status.textContent='PDF baixado. Anexe o arquivo na conversa do WhatsApp.';}}catch(e){if(e.name!=='AbortError')status.textContent='Não foi possível compartilhar. Use Baixar PDF.';}},'mks-roster-share234');
  download.disabled=open.disabled=share.disabled=true;
  teacher.oninput=subject.oninput=changed;
  tools.append(preview,download,open,share);
  d.append(header,fields,tools,status,stage);document.body.append(d);d.showModal();
  async function generate(){
   const seq=++revision;cancel();clearFile();preview.disabled=true;status.textContent='Preparando visualização no aparelho…';
   const payload={...snapshot,year,profile:{...snapshot.profile,teacher:teacher.value.trim(),subject:subject.value.trim()}};
   const f=E('iframe');f.title='Gerador local de PDF';f.setAttribute('aria-hidden','true');
   // Exact URL already included in both offline shell manifests.
   f.src='/mobile-pdf-v126.html';f.style.cssText='position:fixed;left:-12000px;top:0;width:1200px;height:1000px;opacity:0;pointer-events:none;border:0;';
   let stopped=false,timer;
   const stop=()=>{if(stopped)return;stopped=true;clearTimeout(timer);window.removeEventListener('message',receive);f.remove();if(cancelRender===stop)cancelRender=null;};
   const fail=message=>{stop();if(seq!==revision||!d.open)return;status.textContent=String(message);preview.disabled=false;};
   function receive(e){
    if(e.origin!==location.origin||e.source!==f.contentWindow||stopped)return;
    if(e.data?.type==='mks-pdf-ready126'){f.contentWindow.postMessage({type:'mks-pdf-request126',kind:'roster233',data:payload,version:1},location.origin);return;}
    if(e.data?.type!=='mks-pdf-result126')return;
    if(e.data.error){fail(e.data.error);return;}
    stop();if(seq!==revision||!d.open)return;
    try{if(!(e.data.blob instanceof Blob)||!e.data.blob.size||!Array.isArray(e.data.pages)||e.data.pages.length!==1)throw Error('PDF incompleto. Tente novamente.');
     file=new File([e.data.blob],filename,{type:'application/pdf'});url=URL.createObjectURL(file);
     const img=E('img');img.alt='Prévia da lista de turma, página 1 de 1';img.src=e.data.pages[0];stage.append(img);stage.hidden=false;status.textContent='PDF pronto · 1 página A4.';download.disabled=open.disabled=share.disabled=false;preview.disabled=false;
    }catch(e){clearFile();status.textContent=e.message||String(e);preview.disabled=false;}
   }
   cancelRender=stop;window.addEventListener('message',receive);timer=setTimeout(()=>fail('Não foi possível preparar o PDF. Verifique se os recursos offline estão disponíveis e tente novamente.'),120000);document.body.append(f);
  }
  d.addEventListener('close',()=>{revision++;cancel();clearFile();d.remove();if(active===d)active=null;},{once:true});
 };
})();
