import {type Folder267,type Scope267,scopeName267,key267,starts267,folderName267} from './activity-folders-v267';
const E=<K extends keyof HTMLElementTagNameMap>(tag:K,text?:string)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
const B=(label:string,fn:()=>void)=>{const b=E('button',label);b.type='button';b.onclick=fn;return b;};
export type FolderRow267={id:string;scope:Scope267;path:string[]};
export type Choice267={scope:Scope267;path:string[]};
export const all267='all',none267='none';
export function createFolder267(parent:Choice267,existing:Folder267[]):Folder267|null{
 const raw=prompt('Nome da nova pasta:');if(raw===null)return null;const name=folderName267(raw);
 const same=existing.find(f=>f.scope===parent.scope&&f.path.length===parent.path.length+1&&starts267(f.path,parent.path)&&f.path.at(-1)!.localeCompare(name,'pt-BR',{sensitivity:'base'})===0);
 if(same)return same;
 return {scope:parent.scope,path:[...parent.path,name]};
}
export function folderSelect267(select:HTMLSelectElement,scope:Scope267,folders:Folder267[],path:string[]=[]){
 select.replaceChildren(new Option('Sem pasta — '+scopeName267(scope),'[]'));
 for(const f of folders.filter(f=>f.scope===scope))select.append(new Option(f.path.join(' / '),JSON.stringify(f.path)));
 select.value=JSON.stringify(path);if(select.selectedIndex<0)select.value='[]';
}
export function folderPicker267(opts:{title:string;scopes:Scope267[];initial?:Choice267;folders:()=>Folder267[];add:(f:Folder267)=>Promise<void>;confirm:(choice:Choice267)=>Promise<void>}){
 const d=E('dialog');d.className='modal mks-folder-picker267';const head=E('div');head.className='modal-head';head.append(E('strong',opts.title),B('✕',()=>d.close()));
 const body=E('div');body.className='f267-picker-body';const scope=E('select');opts.scopes.forEach(s=>scope.append(new Option(scopeName267(s),s)));scope.value=opts.initial?.scope||opts.scopes[0];const dest=E('select');dest.size=8;dest.setAttribute('aria-label','Pasta de destino');const status=E('small');status.setAttribute('role','status');
 const update=(path:string[]=[])=>folderSelect267(dest,scope.value as Scope267,opts.folders(),path);scope.onchange=()=>update();update(opts.initial?.path);
 const choice=():Choice267=>({scope:scope.value as Scope267,path:JSON.parse(dest.value||'[]')});
 let busy=false;const make=B('+ Nova pasta / subpasta',()=>void (async()=>{if(busy)return;try{const f=createFolder267(choice(),opts.folders());if(f){await opts.add(f);update(f.path);}}catch(e){status.textContent=String(e);}})());
 const move=B('Confirmar destino',()=>void(async()=>{if(busy)return;busy=true;move.disabled=make.disabled=true;try{await opts.confirm(choice());d.close();}catch(e){status.textContent=String(e);}finally{busy=false;move.disabled=make.disabled=false;}})());move.className='primary';d.addEventListener('cancel',e=>{if(busy)e.preventDefault();});head.querySelector('button')!.onclick=()=>{if(!busy)d.close();};const footer=E('div');footer.className='modal-actions';footer.append(B('Cancelar',()=>{if(!busy)d.close();}),move);body.append(E('label','Componente / acervo'),scope,E('label','Destino (selecione uma pasta para criar uma subpasta)'),dest,make,status);d.append(head,body,footer);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();
}
export function folderSidebar267(opts:{host:HTMLElement;folders:Folder267[];rows:FolderRow267[];scopes:Scope267[];selected:string;collapsed:Set<string>;choose:(s:string)=>void;newFolder:()=>void;starter:()=>void;bulk:boolean;selectedCount:number;toggleBulk:()=>void;selectAll:()=>void;moveBulk:()=>void}){
 const {host,folders,rows,scopes,selected}=opts;host.replaceChildren();
 const head=E('div');head.className='f267-head';head.append(E('strong','Pastas'),B('+ Nova pasta',opts.newFolder));host.append(head);
 const makeRow=(name:string,key:string,count:number,depth:number,expand?:()=>void,isCollapsed=false)=>{const row=E('div');row.className='f267-tree-row';row.style.setProperty('--depth',String(depth));if(key===selected)row.classList.add('is-selected');if(expand){const arrow=B(isCollapsed?'›':'⌄',expand);arrow.className='f267-arrow';arrow.setAttribute('aria-label',isCollapsed?'Expandir '+name:'Recolher '+name);row.append(arrow);}else{const blank=E('span');blank.className='f267-arrow';row.append(blank);}const b=B('',()=>opts.choose(key));b.className='f267-node';const icon=E('span','📁');icon.setAttribute('aria-hidden','true');const label=E('span',name);label.className='f267-label';const counter=E('span',String(count));counter.className='f267-count';b.append(icon,label,counter);b.title=name;b.setAttribute('aria-pressed',String(key===selected));row.append(b);host.append(row);};
 makeRow('Todas as atividades',all267,rows.length,0);makeRow('Sem pasta',none267,rows.filter(r=>!r.path.length).length,0);
 for(const s of scopes){const scoped=folders.filter(f=>f.scope===s),items=rows.filter(r=>r.scope===s);if(scopes.length>1){const h=E('div',scopeName267(s));h.className='f267-scope';host.append(h);}
 const render=(parent:string[],depth:number)=>{for(const f of scoped.filter(f=>f.path.length===parent.length+1&&starts267(f.path,parent))){const k=key267(f),children=scoped.some(x=>x.path.length===f.path.length+1&&starts267(x.path,f.path)),closed=opts.collapsed.has(k);makeRow(f.path.at(-1)!,k,items.filter(r=>starts267(r.path,f.path)).length,depth,children?()=>{if(closed)opts.collapsed.delete(k);else opts.collapsed.add(k);opts.choose(selected);}:undefined,closed);if(children&&!closed)render(f.path,depth+1);}};render([],0);}
 const tools=E('div');tools.className='f267-bulk';tools.append(B('Criar pastas trimestrais',opts.starter));tools.append(B(opts.bulk?'Cancelar seleção':'Selecionar várias',opts.toggleBulk));if(opts.bulk){tools.append(B('Selecionar visíveis',opts.selectAll),B('Mover '+opts.selectedCount+' selecionada(s)…',opts.moveBulk));(tools.lastElementChild as HTMLButtonElement).disabled=!opts.selectedCount;}host.append(tools);
}
