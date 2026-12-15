// A physical page contains two independent editing hosts. The serialized markup
// is ordinary HTML, so backups, saved previews and the existing PDF pipeline
// can retain the exact separator and column geometry without a new file format.
export type Columns215={visible:boolean;color:string;width:number;style:'solid'|'dashed'|'dotted';gap:number};
export const normalizeColumns215=(raw:unknown):Columns215|undefined=>{
 if(!raw||typeof raw!=='object')return undefined;
 const o=raw as Partial<Columns215>;const clamp=(n:unknown,min:number,max:number,def:number)=>typeof n==='number'&&Number.isFinite(n)?Math.min(max,Math.max(min,n)):def;
 return {visible:o.visible!==false,color:typeof o.color==='string'&&/^#[\da-f]{6}$/i.test(o.color)?o.color:'#2c65aa',width:clamp(o.width,.25,4,1),style:o.style==='dashed'||o.style==='dotted'?o.style:'solid',gap:clamp(o.gap,2,20,10)};
};
export const defaultColumns215=()=>normalizeColumns215({})!;
export const columnsLanes215=(root:ParentNode)=>[...root.querySelectorAll<HTMLElement>(':scope > .mks215-columns > .mks215-lane')];
export function ensureColumns215(root:HTMLElement,settings:Columns215,editable=false){
 let frame=root.querySelector<HTMLElement>(':scope > .mks215-columns');
 if(!frame){frame=document.createElement('div');frame.className='mks215-columns';const left=document.createElement('div'),right=document.createElement('div');left.className=right.className='mks215-lane';left.append(...root.childNodes);frame.append(left,right);root.append(frame);}
 const lanes=[...frame.children].filter(e=>e instanceof HTMLElement&&e.classList.contains('mks215-lane')) as HTMLElement[];
 while(lanes.length<2){const lane=document.createElement('div');lane.className='mks215-lane';frame.append(lane);lanes.push(lane);}
 // Recovery from older importers: preserve unexpected content, never discard it.
 for(const extra of [...root.childNodes])if(extra!==frame)lanes[1].append(extra);
 for(const extra of [...frame.childNodes])if(extra!==lanes[0]&&extra!==lanes[1]&&!(extra instanceof Element&&(extra.classList.contains('mks215-separator')||extra.classList.contains('mks215-lane'))))lanes[1].append(extra);
 for(const extra of lanes.slice(2)){lanes[1].append(...extra.childNodes);extra.remove();}
 for(const old of frame.querySelectorAll(':scope > .mks215-separator'))old.remove();
 frame.style.cssText='display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr);height:100%;max-height:100%;min-height:0;position:relative;box-sizing:border-box;column-gap:'+settings.gap+'mm;align-items:stretch;';
 lanes.slice(0,2).forEach((lane,i)=>{
  lane.style.cssText='min-width:0;min-height:0;height:100%;box-sizing:border-box;display:flow-root;overflow:hidden;overflow-wrap:break-word;outline:none;padding-top:2px;';
  lane.className='mks215-lane mks215-lane-'+(i?'right':'left');
  if(!lane.childNodes.length)lane.innerHTML='<p><br></p>';
  if(editable){lane.contentEditable='true';lane.spellcheck=true;lane.setAttribute('aria-label',i?'Coluna direita':'Coluna esquerda');}else{lane.removeAttribute('contenteditable');lane.removeAttribute('spellcheck');}
 });
 const line=document.createElement('span');line.className='mks215-separator';line.setAttribute('aria-hidden','true');line.style.cssText='position:absolute;top:0;bottom:0;left:50%;width:0;pointer-events:none;'+(settings.visible?'border-left:'+settings.width+'pt '+settings.style+' '+settings.color+';transform:translateX(-50%);':'display:none;');
 frame.append(line);
 if(editable)root.removeAttribute('contenteditable');root.style.setProperty('column-count','auto','important');root.style.setProperty('column-width','auto','important');
 return lanes.slice(0,2);
}
export function columnsHtml215(html:string,settings:Columns215){const root=document.createElement('div');root.innerHTML=html;ensureColumns215(root,settings);return root.innerHTML;}
export function laneAt215(node:Node|null|undefined){return (node instanceof Element?node:node?.parentElement)?.closest<HTMLElement>('.mks215-lane')||null;}
