import type {CoverConfigV263} from './print-cover-v263';
export function editPrintCoverV263(initial:CoverConfigV263,onSave:(config:CoverConfigV263)=>void,onPreview:(config:CoverConfigV263)=>Promise<void>,defaultLogo:string){
 const d=document.createElement('dialog');d.className='modal p263-cover-dialog';
 d.innerHTML=`<header><div><strong>Configurar capa</strong><small>Primeira página do PDF</small></div><button type="button" data-x title="Fechar" aria-label="Fechar">×</button></header>
 <div class="p263-cover-body">
 <div class="p263-cover-logo"><img data-logo-preview alt="Logomarca da escola"><div><label class="p263-inline"><input type="checkbox" data-check="showLogo"> Exibir logomarca da escola</label><div class="p263-logo-actions"><button type="button" data-import>Escolher imagem</button><button type="button" data-default>Usar logomarca da escola</button><button type="button" data-remove>Retirar</button></div><input type="file" data-logo-input accept="image/png,image/jpeg" hidden></div></div>
 <div class="p263-cover-grid">
 <label class="p263-span">Nome da escola<input data-field="school" maxlength="180"></label>
 <label class="p263-span">Título da capa<input data-field="title" maxlength="180"></label>
 <label class="p263-span">Subtítulo / disciplina<input data-field="subtitle" maxlength="180"></label>
 <div class="p263-span p263-cover-field"><label class="p263-inline"><input type="checkbox" data-check="showStudent"> Aluno(a)</label><input data-field="student" placeholder="Em branco para preencher à mão" maxlength="100"></div>
 <div class="p263-cover-field"><label class="p263-inline"><input type="checkbox" data-check="showGrade"> Série/Turma</label><input data-field="grade" placeholder="Em branco para preencher à mão" maxlength="55"></div>
 <div class="p263-cover-field"><label class="p263-inline"><input type="checkbox" data-check="showDate"> Data</label><input data-field="date" placeholder="dd/mm/aaaa" maxlength="16"></div>
 <div class="p263-span p263-cover-field"><label class="p263-inline"><input type="checkbox" data-check="showTeacher"> Professor</label><input data-field="teacher" maxlength="100"></div>
 <label class="p263-span">Orientações e observações<textarea data-field="notes" rows="4" maxlength="1400" placeholder="Digite instruções para o aluno. Deixe vazio para ocultar."></textarea></label>
 </div><label class="p263-inline"><input type="checkbox" data-check="showIndex"> Exibir índice de materiais</label>
 <div class="p263-cover-note">A capa ocupa somente uma página A4. Se as informações não couberem, reduza o texto ou oculte o índice.</div><p data-error role="alert"></p>
 </div><footer><button type="button" data-preview>Visualizar somente a capa</button><button type="button" data-cancel>Cancelar</button><button type="button" class="primary" data-save>Salvar capa</button></footer>`;
 const $=<T extends HTMLElement>(s:string)=>d.querySelector<T>(s)!;
 const fields=[...d.querySelectorAll<HTMLInputElement|HTMLTextAreaElement>('[data-field]')];
 const checks=[...d.querySelectorAll<HTMLInputElement>('[data-check]')];let logo=initial.logo;
 for(const f of fields)f.value=String(initial[f.dataset.field as keyof CoverConfigV263]??'');
 for(const f of checks)f.checked=!!initial[f.dataset.check as keyof CoverConfigV263];
 const status=(text:string)=>{$('[data-error]').textContent=text;};
 const image=$<HTMLImageElement>('[data-logo-preview]'),show=$<HTMLInputElement>('[data-check="showLogo"]');
 const reflect=()=>{image.hidden=!show.checked;image.src=logo||'/school-logo-map198.png';for(const field of d.querySelectorAll<HTMLInputElement>('[data-field="student"],[data-field="grade"],[data-field="date"],[data-field="teacher"]')){const key='show'+field.dataset.field!.charAt(0).toUpperCase()+field.dataset.field!.slice(1);field.disabled=!$<HTMLInputElement>('[data-check="'+key+'"]').checked;}};
 for(const check of checks)check.onchange=reflect;
 const current=()=>({...initial,...Object.fromEntries(fields.map(f=>[f.dataset.field,f.value.trim()])),...Object.fromEntries(checks.map(f=>[f.dataset.check,f.checked])),logo}) as CoverConfigV263;
 $<HTMLButtonElement>('[data-default]').onclick=()=>{logo=defaultLogo;show.checked=true;reflect();status('');};
 $<HTMLButtonElement>('[data-remove]').onclick=()=>{show.checked=false;reflect();status('');};
 const input=$<HTMLInputElement>('[data-logo-input]');$<HTMLButtonElement>('[data-import]').onclick=()=>input.click();
 input.onchange=async()=>{const file=input.files?.[0];input.value='';if(!file)return;try{if(!['image/png','image/jpeg'].includes(file.type)||file.size>8*1024*1024)throw Error('Escolha uma imagem PNG ou JPEG de até 8 MB.');const data=await new Promise<string>((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>reject(Error('Não foi possível ler a imagem.'));r.readAsDataURL(file);});const test=new Image();test.src=data;await test.decode();logo=data;show.checked=true;reflect();status('');}catch(e){status(e instanceof Error?e.message:'Imagem inválida.');}};
 const close=()=>d.close();$<HTMLButtonElement>('[data-x]').onclick=close;$<HTMLButtonElement>('[data-cancel]').onclick=close;
 $<HTMLButtonElement>('[data-save]').onclick=()=>{onSave(current());close();};
 $<HTMLButtonElement>('[data-preview]').onclick=async()=>{const btn=$<HTMLButtonElement>('[data-preview]');btn.disabled=true;status('Preparando somente a capa…');try{await onPreview(current());status('');}catch(e){status(e instanceof Error?e.message:'Não foi possível visualizar a capa.');}finally{btn.disabled=false;}};
 d.addEventListener('close',()=>d.remove(),{once:true});document.body.append(d);reflect();d.showModal();
}
