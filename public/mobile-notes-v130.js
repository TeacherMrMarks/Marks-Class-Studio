// V133: restore the local-notes module referenced by the V130/V131 mobile shell.
// Local-only text notes, separate from the Central and the weekly offline cache.
(()=>{'use strict';
 const KEY='mks-mobile-notes-v133';
 function mount(host,{preview=false}={}){
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
  const btn=(text,fn,cls='secondary')=>{const b=el('button',text,cls);b.type='button';b.onclick=fn;return b;};
  const status=el('p','','notice'),list=el('div'),form=el('div','','panel'),title=el('input'),body=el('textarea');
  title.placeholder='Título da anotação';title.maxLength=200;title.setAttribute('aria-label','Título da anotação');
  body.placeholder='Escreva sua anotação…';body.setAttribute('aria-label','Texto da anotação');body.maxLength=200000;body.rows=8;Object.assign(body.style,{width:'100%',resize:'vertical',font:'inherit',color:'inherit',background:'#fff',border:'1px solid #c9d9ed',borderRadius:'8px',padding:'10px',margin:'8px 0'});
  let notes=[],active=null,originalTitle='',originalBody='',readable=false;
  const dirty=()=>!form.hidden&&(title.value!==originalTitle||body.value!==originalBody);
  function leave(){if(!dirty())return true;return confirm('Descartar as alterações não salvas desta anotação?');}
  function read(){if(preview){readable=true;return true;}try{const raw=localStorage.getItem(KEY);const parsed=raw===null?[]:JSON.parse(raw);if(!Array.isArray(parsed)||parsed.some(n=>!n||typeof n.id!=='string'||typeof n.title!=='string'||typeof n.body!=='string'))throw Error('Formato local inválido');notes=parsed;readable=true;return true;}catch(e){readable=false;status.textContent='Não foi possível acessar as anotações locais. Nenhum dado foi alterado.';return false;}}
  function persist(next){if(!readable)return false;try{if(!preview)localStorage.setItem(KEY,JSON.stringify(next));notes=next;window.dispatchEvent(new Event('mks-local-count175'));return true;}catch(e){status.textContent='Não foi possível salvar neste celular. As alterações continuam abertas.';return false;}}
  function edit(n){active=n?.id||null;originalTitle=title.value=n?.title||'';originalBody=body.value=n?.body||'';form.hidden=false;list.hidden=true;newBtn.hidden=true;status.textContent='';title.focus();}
  function view(n){const d=el('dialog','','sc137-detail note-view138');const text=el('div',n.body,'note-text138');d.append(el('h2',n.title),text,btn('Fechar',()=>d.close()));d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);d.showModal();}
  async function share(n){const text=n.title+'\n\n'+n.body;try{if(navigator.share){await navigator.share({title:n.title,text});return;}if(text.length>12000){status.textContent='Anotação longa demais para o link direto. Copie o texto na visualização.';return;}window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener,noreferrer');}catch(e){if(e.name!=='AbortError')status.textContent='Não foi possível compartilhar a anotação.';}}
  function paint(){form.hidden=true;list.hidden=false;newBtn.hidden=false;newBtn.disabled=!readable;list.replaceChildren();if(!readable)return;if(!notes.length)list.append(el('p','Nenhuma anotação neste celular.','muted'));for(const n of [...notes].sort((a,b)=>String(b.updatedAt).localeCompare(String(a.updatedAt)))){const card=el('article');card.append(el('strong',n.title),el('p',n.body.length>150?n.body.slice(0,150)+'…':n.body,'muted'));const actions=el('div','','row note-actions139');actions.append(btn('Visualizar',()=>view(n)),btn('Editar',()=>edit(n)),btn('WhatsApp',()=>void share(n),'note-share139'),btn('Excluir',()=>{if(!confirm('Excluir esta anotação deste celular?'))return;if(persist(notes.filter(x=>x.id!==n.id))){status.textContent='Anotação excluída.';paint();}},'danger'));card.append(actions);list.append(card);}}
  function save(){if(!title.value.trim()&&!body.value.trim()){status.textContent='Digite um título ou texto.';return;}const n={id:active||(crypto.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)),title:title.value.trim()||'Sem título',body:body.value,createdAt:notes.find(x=>x.id===active)?.createdAt||notes.find(x=>x.id===active)?.updatedAt||new Date().toISOString(),updatedAt:new Date().toISOString()};if(persist([...notes.filter(x=>x.id!==n.id),n])){status.textContent=preview?'Salvo apenas nesta prévia.':'Anotação salva neste celular.';paint();}}
  const newBtn=btn('Nova anotação',()=>edit(null),'green');newBtn.classList.add('full');const actions=el('div','','row');actions.append(btn('Salvar',save,'green'),btn('Cancelar',()=>{if(leave()){status.textContent='';paint();}}));form.append(title,body,actions);form.hidden=true;
  host.replaceChildren(el('p','Anotações deste celular não são sincronizadas com a Central.','muted'),status,newBtn,form,list);
  return {enter(){status.textContent='';read();paint();},leave};
 }
 window.mksMobileNotes130={mount};
})();
