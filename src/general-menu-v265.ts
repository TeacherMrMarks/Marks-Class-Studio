// V265: sizing and visual decoration only; existing Central navigation owns all actions.
type Edge265={left:number;right:number};
export function menuBounds265(viewport:number,origin:number,track:Edge265|null,ruler:Edge265|null,tools:Edge265|null){
 const ends=[viewport-8];
 if(track&&track.right>track.left)ends.push(track.right-6);
 if(ruler&&ruler.right>ruler.left&&(!track||ruler.right>track.left))ends.push(ruler.right-6);
 if(tools&&tools.right>tools.left)ends.push(tools.left-6);
 const right=Math.floor(Math.min(...ends));
 // On a narrow/zoomed workspace use fewer columns, never extend into the tools.
 const left=Math.max(6,Math.min(Math.ceil(origin),right-166));
 const width=Math.max(1,Math.min(600,right-left));
 return {left,width,columns:width>=537?3:width>=360?2:1};
}
const icons265:Record<string,string>={
 v53Notes:'<rect x="5" y="3" width="15" height="19" rx="2" fill="#c5dffa" stroke="#356aa2"/><path d="M8 4v17" stroke="#6091ca"/><path d="M3 7h4M3 12h4M3 17h4M11 8h6M11 12h6M11 16h4" stroke="#2b527a"/>',
 myActivitiesBtn:'<path d="M2 7V4h9l3 3h8v13H2z" fill="#f6d58b" stroke="#ac792c"/><path d="M2 9h20l-2 11H4z" fill="#ffedb1" stroke="#ac792c"/><path d="M4 10h15" stroke="#fff7d8"/>',
 bankTopBtn:'<rect x="4" y="5" width="16" height="17" rx="2" fill="#b6cff0" stroke="#355f94"/><rect x="8" y="2" width="8" height="5" rx="1" fill="#f7d38e" stroke="#9c732d"/><path d="m7 11 1 1 2-2m-3 6 1 1 2-2m2-3h5m-5 5h5" stroke="#244c76"/>',
 librariesMenu264:'<rect x="3" y="4" width="5" height="17" rx="1" fill="#8ec3ea" stroke="#316ba6"/><rect x="9" y="3" width="5" height="18" rx="1" fill="#ace0c1" stroke="#288060"/><path d="m16 5 4-1 3 16-4 1z" fill="#e2c5f6" stroke="#7855a4"/><path d="M4 8h3m3-1h3m4 3 3-1" stroke="#fff"/>',
 printCenterV261Btn:'<path d="M6 2h12v8H6z" fill="#fff" stroke="#557b9f"/><rect x="2" y="8" width="20" height="11" rx="3" fill="#a9c9e5" stroke="#365e84"/><path d="M6 14h12v8H6z" fill="#fff" stroke="#557b9f"/><path d="M9 17h6m-6 3h4" stroke="#557b9f"/><circle cx="18" cy="11" r="1" fill="#38a36a" stroke="none"/>',
 'ped158-performance':'<path d="M3 3v18h19" stroke="#407a61"/><rect x="5" y="12" width="4" height="7" rx="1" fill="#a7dcc0" stroke="#347958"/><rect x="11" y="8" width="4" height="11" rx="1" fill="#73c7aa" stroke="#347958"/><rect x="17" y="4" width="4" height="15" rx="1" fill="#5ba991" stroke="#347958"/>',
 myDocumentsV66:'<path d="M4 6h8l3 3h6v13H4z" fill="#f2d197" stroke="#a97937"/><path d="M7 2h8l4 4v12H7z" fill="#fff" stroke="#b48d60"/><path d="M15 2v4h4M10 10h6m-6 3h6m-6 3h4" stroke="#a97937"/>',
 v45Editor:'<rect x="3" y="2" width="17" height="20" rx="2" fill="#e0eafa" stroke="#386a9f"/><path d="M7 7h10M7 11h8M7 15h4" stroke="#386a9f"/><path d="m12 18 8-9 2 2-8 9-3 1z" fill="#f2c66b" stroke="#986b2d"/>',
 managementMenu264:'<rect x="2" y="2" width="20" height="12" rx="2" fill="#ded5f6" stroke="#7255a1"/><path d="M6 6h12m-9 4h6m-3 4v4" stroke="#7255a1"/><circle cx="5" cy="18" r="2" fill="#a48ad0" stroke="#7255a1"/><circle cx="19" cy="18" r="2" fill="#a48ad0" stroke="#7255a1"/><path d="M2 22v-1h6v1m8 0v-1h6v1" stroke="#7255a1"/>',
 connect244Menu:'<rect x="2" y="5" width="14" height="15" rx="3" fill="#a9cff8" stroke="#356da6"/><path d="m16 10 6-4v13l-6-4z" fill="#d2e6fa" stroke="#356da6"/><circle cx="9" cy="12" r="3" fill="#fff" stroke="#356da6"/>',
 aula225Menu:'<rect x="2" y="3" width="20" height="14" rx="2" fill="#9cc7ed" stroke="#326494"/><rect x="4" y="5" width="16" height="10" rx="1" fill="#e8f5fd" stroke="none"/><path d="M12 17v4m-5 1h10" stroke="#326494"/><path d="m9 7 6 3-6 3z" fill="#407cb7" stroke="none"/>',
 lessonPlanBtn:'<rect x="3" y="4" width="18" height="18" rx="2" fill="#ffecc9" stroke="#a77a3e"/><path d="M3 9h18" stroke="#a77a3e"/><path d="M7 2v5m10-5v5" stroke="#996a33" stroke-width="2"/><path d="m6 13 2 2 3-4m-5 8 2 1 3-4m2-3h5m-5 6h5" stroke="#608762"/>',
};
const media265=[
 ['audioLibrary182','Áudios','#2a679b','<path d="M3 13v-2a9 9 0 0 1 18 0v2M3 13h4v8H5a2 2 0 0 1-2-2zm18 0h-4v8h2a2 2 0 0 0 2-2z"/>'],
 ['imageBankBtn','Imagens','#237c57','<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="2"/><path d="m3 18 6-6 4 4 3-4 5 6"/>'],
 ['videoLibrary206','Vídeos','#8054b3','<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m10 8 6 4-6 4z"/>']
] as const;
export function mediaCountText265(value:string|null|undefined){
 const text=value?.trim()||'';
 return /^(?:\d{1,3}(?:\.\d{3})+|\d+)$/.test(text)?text:text==='…'?'…':'—';
}
export function installMenu265(nav:HTMLElement){
 nav.classList.add('mks-menu265');
 const lib=nav.querySelector<HTMLButtonElement>('#librariesMenu264');
 if(!lib)return;
 const summary=document.createElement('span');summary.className='mks-library-summary265';
 const counts=media265.map(([id,label,color,art])=>{
  const cell=document.createElement('span');cell.className='mks-library-count265';cell.style.setProperty('--media265',color);
  cell.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+art+'</svg><b>…</b>';
  summary.append(cell);return {id,label,cell,value:cell.querySelector('b')!};
 });
 lib.append(summary);
 const manage=nav.querySelector('#managementMenu264')!;
 const badge=document.createElement('span');badge.className='mks-nav-count-v61';badge.textContent='…';manage.append(badge);
 const refresh=()=>{
  if(nav.hidden)return;
  for(const {id,label,cell,value} of counts){
   const original=nav.querySelector('#'+id+' .mks-nav-count-v61');
   const text=mediaCountText265(original?.textContent);
   if(value.textContent!==text)value.textContent=text;
   const desc=label+': '+(text==='—'?'total indisponível':text==='…'?'calculando':text);
   if(cell.title!==desc){cell.title=desc;cell.setAttribute('aria-label',desc);}
  }
  const total=nav.querySelectorAll('#managementMenu264-fly135 > button[data-grouped264]:not([hidden])').length;
  const text=String(total);if(badge.textContent!==text){badge.textContent=text;badge.title=text+' ferramentas';badge.setAttribute('aria-label',badge.title);}
 };
 const decorate=()=>{
  for(const [id,art] of Object.entries(icons265)){
   const svg=nav.querySelector<SVGElement>('#'+id+' > svg');
   if(!svg||svg.dataset.art265)continue;
   svg.dataset.art265='1';svg.setAttribute('stroke-width','1.45');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('stroke-linecap','round');svg.innerHTML=art;
  }
 };
 const ruler=document.querySelector<HTMLElement>('#fixedRulerTrack .ruler-shell');
 const track=document.getElementById('fixedRulerTrack'),tools=document.querySelector<HTMLElement>('.v84-right'),rail=document.querySelector<HTMLElement>('.v84-left');
 const phone=()=>document.documentElement.classList.contains('mks-phone141');
 const edge=(el:HTMLElement|null)=>el&&el.getClientRects().length?el.getBoundingClientRect():null;
 let frame=0;
 const fit=()=>{
  if(nav.hidden||phone())return;
  const left=edge(rail)?.right??nav.getBoundingClientRect().left;
  const size=menuBounds265(document.documentElement.clientWidth,left+5,edge(track),edge(ruler),edge(tools));
  nav.style.setProperty('--menu-left265',size.left+'px');nav.style.setProperty('--menu-width265',size.width+'px');nav.style.setProperty('--menu-cols265',String(size.columns));
 };
 const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;fit();refresh();decorate();});};
 // Observe only the actual ruler/rails geometry; no requests and no changes in the editor.
 const resizer=new ResizeObserver(schedule);for(const e of [ruler,track,tools,rail])if(e)resizer.observe(e);
 const geometry=new MutationObserver(schedule);if(ruler)geometry.observe(ruler,{attributes:true,attributeFilter:['style','hidden','class']});
 const chrome=rail?.closest('.v84-chrome');if(chrome)geometry.observe(chrome,{attributes:true,attributeFilter:['class','style']});
 const observer=new MutationObserver(schedule);observer.observe(nav,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden']});
 window.addEventListener('resize',schedule);window.visualViewport?.addEventListener('resize',schedule);document.getElementById('documentWrap')?.addEventListener('scroll',schedule,{passive:true});
 decorate();schedule();
}
