(()=>{
const el=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n}
function button(text,fn){const n=el('button',text);n.type='button';n.onclick=fn;n.style.cssText='padding:9px 12px;background:#174b82;color:white;border:0;border-radius:8px;cursor:pointer;font:600 14px system-ui';return n}
function panel(){const d=el('dialog');d.style.cssText='width:min(420px,92vw);border:none;border-radius:16px;padding:22px;color:#122d48;background:white;font:15px system-ui;box-shadow:0 20px 90px #001b3855';document.body.append(d);d.addEventListener('close',()=>d.remove());return d}
const norm=s=>s.trim().normalize('NFC').toLocaleLowerCase('pt-BR')
window.batch242=()=>{
 let policy=''
 return async (name,rows,canReplace=true)=>{
 const names=new Set(rows.map(r=>norm(r.name))),old=rows.find(r=>norm(r.name)===norm(name))
 if(!old)return {name}
 let i=0,copy
 do{const tail=' ('+(++i)+')';copy=name.slice(0,200-tail.length)+tail}while(names.has(norm(copy)))
 let choice=policy
 if(!choice||choice==='replace'&&!canReplace){
 choice=await new Promise(resolve=>{
 const d=panel(),grid=el('div'),check=el('input'),label=el('label')
 grid.style.cssText='display:grid;gap:9px';check.type='checkbox';label.append(check,' Aplicar aos demais duplicados')
 grid.append(el('strong','Já existe um arquivo com esse nome'),el('p',name),label)
 for(const [key,title] of [['both','Manter os dois · '+copy],['rename','Renomear manualmente'],['replace','Substituir e guardar o anterior'],['skip','Não importar']]){
 if(key==='replace'&&!canReplace)continue
 grid.append(button(title,()=>{if(check.checked)policy=key;d.close(key)}))}
 d.append(grid);d.onclose=()=>resolve(d.returnValue||'skip');d.showModal()})}
 if(choice==='skip')return null
 if(choice==='both')return {name:copy}
 if(choice==='replace')return confirm('Substituir “'+name+'”? O anterior ficará como “'+copy+'”. Os vínculos anteriores continuam nele.')?{name,old,copy}:null
 for(;;){let next=prompt('Novo nome sem extensão',copy);if(next===null)return null;next=next.trim();if(next&&next.length<=200&&!names.has(norm(next)))return {name:next};alert('Informe um nome disponível de até 200 caracteres.')}
 }
}
async function readOffice244(f,ppt){
 if(!window.JSZip)await new Promise((ok,no)=>{const s=el('script');s.onload=ok;s.onerror=()=>no(Error('Leitor indisponível'));s.src='/zip-v244.js?release=V259';document.head.append(s)})
 const zip=await window.JSZip.loadAsync(f),pages=[]
 const names=ppt?Object.keys(zip.files).filter(n=>/^ppt\/slides\/slide\d+\.xml$/.test(n)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true})):['word/document.xml']
 for(const name of names){
 const xml=new DOMParser().parseFromString(await zip.file(name).async('string'),'application/xml')
 pages.push([...xml.getElementsByTagNameNS('*','p')].map(p=>[...p.getElementsByTagNameNS('*','t')].map(t=>t.textContent).join('')).join('\n'))
 }
 if(!pages.length)throw Error('Sem texto legível.')
 return pages
}
window.express242=(file,previous,list,index=0)=>{

 const picker=el('input');picker.type='file';picker.multiple=true;picker.accept='audio/*,video/*,image/*,.pdf,.docx,.doc,.txt,.pptx'
 picker.onchange=async()=>{
 const files=list||(file?[file]:[...picker.files]);const f=files[index];if(!f)return;previous?.close()
 const d=panel(),bar=el('div'),stage=el('div'),url=URL.createObjectURL(f)
 d.className='express242';d.style.cssText='width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#0b2038;color:white;display:flex;flex-direction:column'
 bar.style.cssText='display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:8px'
 stage.style.cssText='flex:1;min-height:0;overflow:auto;text-align:center;position:relative'
 const title=el('strong',f.name);title.style.cssText='flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:70px'
 let zoom=1,node,doc,page=1,serial=0
 const resize=async delta=>{
 zoom=Math.min(4,Math.max(.4,zoom+delta))
 if(!doc){if(node)node.style.width=100*zoom+'%';return}
 const id=++serial,p=await doc.getPage(page),base=p.getViewport({scale:1}),scale=stage.clientWidth*zoom/base.width
 const v=p.getViewport({scale:Math.min(scale*devicePixelRatio,4000/Math.max(base.width,base.height))}),c=el('canvas')
 c.width=v.width;c.height=v.height;c.style.width=100*zoom+'%';await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise
 if(id===serial&&d.open){stage.replaceChildren(c);stage.scrollTop=0;title.textContent=page+' / '+doc.numPages+' · '+f.name}}
 const error=e=>{if(d.open)stage.replaceChildren(el('p','Não foi possível abrir. Tente PDF, MP4 ou outro formato compatível. '+e.message))}
 bar.append(title,button('Trocar',()=>window.express242(null,d)),button('−',()=>resize(-.2).catch(error)),button('+',()=>resize(.2).catch(error)),button('Cortina',()=>layer.style.visibility=layer.style.visibility==='hidden'?'visible':'hidden'),button('⛶',()=>{if(document.fullscreenElement===d)document.exitFullscreen();else d.requestFullscreen?.().catch(()=>{})}),button('Fechar',()=>d.close()))
 if(files.length>1){const tabs=el('select');tabs.style.maxWidth='160px';files.forEach((it,i)=>tabs.add(new Option(it.name,String(i))));tabs.value=String(index);tabs.onchange=()=>window.express242(files[+tabs.value],d,files,+tabs.value);bar.append(tabs)}
 let sound,src
 const music=el('input');music.type='file';music.accept='audio/*'
 music.onchange=()=>{const track=music.files[0];if(!track)return;if(sound){sound.pause();sound.remove();URL.revokeObjectURL(src)}
 sound=el('audio');src=URL.createObjectURL(track);sound.src=src;sound.controls=true;sound.style.height='35px';bar.append(sound)}
 bar.append(button('Áudio local',()=>music.click()))
 const ink=el('canvas');ink.style.cssText='position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair'
 const layer=el('div');layer.style.cssText='position:relative;flex:1;min-height:0;display:flex'
 layer.append(stage,ink);ink.hidden=true
 let pen=null
 ink.onpointerdown=e=>{pen=e.pointerId;ink.setPointerCapture(pen);const ctx=ink.getContext('2d');ctx.beginPath();ctx.moveTo(e.offsetX,e.offsetY)}
 ink.onpointermove=e=>{if(pen!==e.pointerId)return;const ctx=ink.getContext('2d');ctx.strokeStyle='#ef3847';ctx.lineWidth=4;ctx.lineCap='round';ctx.lineTo(e.offsetX,e.offsetY);ctx.stroke()}
 ink.onlostpointercapture=()=>pen=null
 const clear=()=>{ink.width=layer.clientWidth;ink.height=layer.clientHeight}
 bar.append(button('Caneta',()=>{ink.hidden=!ink.hidden;if(!ink.hidden&&ink.width!==layer.clientWidth)clear()}),button('Limpar traços',clear))
 stage.addEventListener('scroll',clear)
 d.append(bar,layer);d.onclose=()=>{sound?.pause();if(src)URL.revokeObjectURL(src);node?.pause?.();doc?.destroy();URL.revokeObjectURL(url)};d.showModal()
 try{
 if(/\.pdf$/i.test(f.name)){
 if(!window.pdf242){const pdf=await import('/pdf-v244.mjs?release=V259');pdf.GlobalWorkerOptions.workerSrc='/pdf.worker-v244.mjs?release=V259';window.pdf242=async file=>pdf.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false}).promise}
 doc=await window.pdf242(f);if(!d.open)return doc.destroy()
 for(const n of [-1,1])bar.append(button(n<0?'Anterior':'Próxima',()=>{clear();page=Math.min(doc.numPages,Math.max(1,page+n));resize(0).catch(error)}))
 await resize(0)
 }else if(/\.(docx?|txt|pptx)$/i.test(f.name)){
 node=el('article');node.style.cssText='box-sizing:border-box;padding:5%;white-space:pre-wrap;background:white;color:#132e49;font:24px/1.5 system-ui;text-align:left'
 if(/\.pptx$/i.test(f.name)){
 const slides=await readOffice244(f,true);let current=0
 const show=()=>{clear();title.textContent='PPTX · texto · '+(current+1)+' / '+slides.length;node.textContent=slides[current]||'Slide sem texto. Para exibir o visual original, use PDF.';stage.scrollTop=0}
 for(const n of [-1,1])bar.append(button(n<0?'Anterior':'Próxima',()=>{current=Math.max(0,Math.min(slides.length-1,current+n));show()}))
 show()
 }else if(/\.docx$/i.test(f.name)&&!window.word242)node.textContent=(await readOffice244(f,false))[0]
 else if(/\.docx$/i.test(f.name))node.append(await window.word242(f));else node.textContent=/\.txt$/i.test(f.name)?await f.text():'Converta o arquivo DOC para DOCX ou PDF.'
 stage.append(node)
 }else{
 node=el(f.type.startsWith('image/')?'img':f.type.startsWith('audio/')?'audio':'video')
 node.controls=true;node.playsInline=true;node.style.cssText='width:100%;height:100%;object-fit:contain;max-width:none';node.onerror=()=>error(Error(''));node.src=url;stage.append(node)
 if(node.play)bar.append(button('Play / Pausa',()=>node.paused?node.play().catch(error):node.pause()),button('−10 s',()=>node.currentTime-=10),button('+10 s',()=>node.currentTime+=10))
 }
 }catch(e){error(e)}
 };if(file)picker.onchange();else picker.click()
}
})()
