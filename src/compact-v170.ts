import './compact-v170.css';
export function placeDocument170(){
 const panel=document.getElementById('documentDrawer')!, anchor=document.getElementById('toggleSidebar')!;
 if(panel.hidden||!panel.classList.contains('document170'))return;
 const r=anchor.getBoundingClientRect(),w=document.documentElement.clientWidth,h=window.innerHeight;
 const left=r.right>0&&w-r.right>=520?r.right+7:8;
 panel.style.setProperty('--x170',left+'px');
 panel.style.setProperty('--y170',Math.max(8,Math.min(r.top,h-panel.offsetHeight-9))+'px');
}
export function fold170(name:string,content:HTMLElement,open=false){
 const d=document.createElement('details'),s=document.createElement('summary');
 d.className='fold170';d.open=open;
 function update(){s.textContent=name==='filtros'?(d.open?'Ocultar filtros':'Mostrar filtros'):name;}
 update();d.ontoggle=update;d.append(s,content);return d;
}
export function menu170(host:HTMLElement,title:string,items:HTMLElement,label:string){
 const trigger=document.createElement('button');
 trigger.type='button';trigger.className='key170';trigger.textContent=(title||'Opções')+' ▾';
 trigger.setAttribute('aria-label',label);trigger.setAttribute('aria-expanded','false');
 const box=document.createElement('div');box.className='menu170';box.hidden=true;
 host.append(trigger,box);box.append(items);
 let events:AbortController|undefined;
 function close(){
  events?.abort();box.hidden=true;trigger.setAttribute('aria-expanded','false');
  if(native&&box.matches(':popover-open'))box.hidePopover();
 }
 function place(){
  if(!box.isConnected){events?.abort();return}
  const r=trigger.getBoundingClientRect(),w=document.documentElement.clientWidth,h=window.innerHeight;
  box.style.left=Math.max(6,Math.min(w-box.offsetWidth-6,r.right-box.offsetWidth))+'px';
  box.style.top=Math.max(6,Math.min(h-box.offsetHeight-6,r.bottom+4))+'px';
 }
 const native=typeof box.showPopover==='function';
 if(native){box.setAttribute('popover','manual');box.addEventListener('toggle',()=>{if(!box.matches(':popover-open')){box.hidden=true;events?.abort();trigger.setAttribute('aria-expanded','false')}})}
 trigger.onclick=()=>{
  if(!box.hidden){close();return}
  box.hidden=false;if(native)box.showPopover();trigger.setAttribute('aria-expanded','true');place();
  events=new AbortController();const opts={signal:events.signal,capture:true};
  document.addEventListener('pointerdown',e=>{if(!host.isConnected||!(box.contains(e.target as Node)||trigger.contains(e.target as Node)))close()},opts);
  document.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();trigger.focus()}},opts);
  window.addEventListener('resize',place,opts);
  document.addEventListener('scroll',e=>{if(!box.contains(e.target as Node))close()},opts);
  const observer=new MutationObserver(()=>{if(!box.isConnected||!box.closest('dialog')?.open&&box.closest('dialog'))close()});
  observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open']});
  const sizeObserver=new ResizeObserver(place);sizeObserver.observe(box);
  events.signal.addEventListener('abort',()=>{observer.disconnect();sizeObserver.disconnect()});
 };
 box.addEventListener('toggle',place,true);
 box.addEventListener('click',e=>{if((e.target as HTMLElement).closest('button'))close()},true);
}
export function choices170(select:HTMLSelectElement){
 const row=document.createElement('div');row.className='choices170';
 const buttons=['A','B','C','D','E',''].map(v=>{
  const b=document.createElement('button');b.type='button';b.textContent=v||'Aberta';
  b.onclick=()=>{select.value=v;select.dispatchEvent(new Event('change',{bubbles:true}))};
  row.append(b);return b;
 });
 function update(){buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(select.value===('ABCDE'[i]||''))))}
 select.addEventListener('change',update);update();select.title='Todas as alternativas, de A a J, e questão aberta';row.append(select);return row;
}
