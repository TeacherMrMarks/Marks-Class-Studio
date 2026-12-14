// V60.2 — Measure printable content, rather than the scrollable layout box.
const atomic='img,table,hr,svg,canvas,video,audio,iframe,object,embed,input,.image-placeholder,.ped-answer-line,.mks-response-fill,.qb-drawing-boxes,[data-mks-page-number],[data-mks-number],[data-mks-bullet]';
const ink=(s:string|null|undefined)=>(s||'').replace(/[\s\u200b\u200c\u200d\ufeff\u00ad]/g,'');
function borderInk(el:HTMLElement){return ['border','border-top','border-bottom','border-left','border-right'].some(k=>{const s=el.style.getPropertyValue(k);return !!s&&!/^(?:none|0(?:px|pt|mm)?)(?:\s|$)/i.test(s)&&!/\b(?:none|hidden)\b/i.test(s);});}
export function printableV602(node:ParentNode):boolean{
 if(ink(node.textContent))return true;
 if(node instanceof Element&&node.matches(atomic)||node.querySelector(atomic))return true;
 return (node instanceof HTMLElement&&borderInk(node))||[...node.querySelectorAll<HTMLElement>('[style]')].some(borderInk);
}
export function markEmptyNumbersV602(root:ParentNode){for(const n of root.querySelectorAll<HTMLElement>('.qb-number'))n.classList.toggle('mks-v602-empty-number',!printableV602(n));}
// V64.2: expose the actual overflowing element, including the direction and distance.
export type OverflowIssueV642={element:HTMLElement;kind:string;edges:{top:number;right:number;bottom:number;left:number};sample:string};
function visibleV642(el:HTMLElement,root:HTMLElement){
 const anchor=el.matches('.image-placeholder');
 for(let e:HTMLElement|null=el;e;e=e.parentElement){const c=getComputedStyle(e);if(c.display==='none'||(!anchor&&Number(c.opacity)===0)||c.contentVisibility==='hidden')return false;if(e===root)break;}
 return anchor||getComputedStyle(el).visibility==='visible';
}
export function overflowIssuesV642(ed:HTMLElement,mode:'all'|'first'|'flow'='all'):OverflowIssueV642[]{
 const r=ed.getBoundingClientRect();if(!r.width||!r.height||!ed.clientWidth||!ed.clientHeight)return [];
 const scale=ed.offsetWidth?r.width/ed.offsetWidth:1,eps=Math.max(.5,1.5*scale),pxmm=96/25.4*scale;
 const result=new Map<HTMLElement,OverflowIssueV642>();
 const extended=ed.matches('.cols-1:has(.mks-edge185)');const cs=extended?getComputedStyle(ed):null;
 const normalLeft=r.left+(cs?parseFloat(cs.paddingLeft)*scale:0),normalRight=r.right-(cs?parseFloat(cs.paddingRight)*scale:0);
 const flowIssue=(i:OverflowIssueV642)=>i.edges.bottom>0||((i.edges.right>0||i.edges.left>0)&&[ed,...ancestorColumnsV642(i.element,ed)].some(e=>Number(getComputedStyle(e).columnCount)>1));
 const done=()=>mode==='first'&&result.size>0||mode==='flow'&&[...result.values()].some(flowIssue);
 const add=(el:HTMLElement,kind:string,b:DOMRect,sample:string)=>{if(!b.width||!b.height)return;const free=extended&&!!el.closest('.mks-edge185');const edges={top:r.top-b.top,right:b.right-(free?r.right:normalRight),bottom:b.bottom-r.bottom,left:(free?r.left:normalLeft)-b.left};if(!Object.values(edges).some(v=>v>eps))return;let issue=result.get(el);if(!issue){issue={element:el,kind,edges:{top:0,right:0,bottom:0,left:0},sample};result.set(el,issue);}for(const k of ['top','right','bottom','left'] as const)if(edges[k]>eps)issue.edges[k]=Math.max(issue.edges[k],edges[k]/pxmm);};
 const ignored=(el:HTMLElement)=>!!el.closest('.mks-v58-empty-box,.mks-v602-empty-number')||!visibleV642(el,ed);
 const walker=document.createTreeWalker(ed,NodeFilter.SHOW_TEXT);const range=document.createRange();
 while(walker.nextNode()){
  const t=walker.currentNode as Text;if(!ink(t.data))continue;const parent=t.parentElement;if(!parent||ignored(parent))continue;
  const first=t.data.search(/[^\s\u200b\u200c\u200d\ufeff\u00ad]/),last=t.data.search(/[\s\u200b\u200c\u200d\ufeff\u00ad]*$/);if(first<0||last<=first)continue;
  range.setStart(t,first);range.setEnd(t,last);for(const b of range.getClientRects()){add(parent,'Texto',b,t.data.trim().slice(0,100));if(done())return [...result.values()];}
 }
 for(const e of ed.querySelectorAll<HTMLElement>(atomic+', [style], .qb-part-text, .mks-v57-context')){
  if(ignored(e))continue;
  const isAtomic=e.matches(atomic);const paintedBorder=borderInk(e)&&['Top','Right','Bottom','Left'].some(side=>{const c=getComputedStyle(e);const width=c.getPropertyValue('border-'+side.toLowerCase()+'-width'),style=c.getPropertyValue('border-'+side.toLowerCase()+'-style'),color=c.getPropertyValue('border-'+side.toLowerCase()+'-color');return parseFloat(width)>0&&!['none','hidden'].includes(style)&&color!=='transparent'&&!/^rgba\([^)]*,\s*0(?:\.0+)?\s*\)$/.test(color);});
  const reading=e.matches('.qb-part-text,.mks-v57-context')&&printableV602(e);
  if(!isAtomic&&!paintedBorder&&!reading)continue;
  const kind=e.matches('.image-placeholder')?'Âncora de imagem':e.matches('img')?'Imagem':e.matches('table')?'Tabela':e.matches('.ped-answer-line,.mks-response-fill,hr')?'Linha de resposta':reading?'Quadro de leitura':isAtomic?'Elemento estruturado':'Borda do bloco';
  for(const b of e.getClientRects()){add(e,kind,b,(e.textContent||e.getAttribute('alt')||'').trim().slice(0,100));if(done())return [...result.values()];}
 }
 return [...result.values()];
}
export function overflowContentV602(ed:HTMLElement):boolean{return overflowIssuesV642(ed,'first').length>0;}
export function canFlowOverflowV642(ed:HTMLElement):boolean{return overflowIssuesV642(ed,'flow').some(i=>i.edges.bottom>0||((i.edges.right>0||i.edges.left>0)&&[ed,...ancestorColumnsV642(i.element,ed)].some(e=>Number(getComputedStyle(e).columnCount)>1)));}
function ancestorColumnsV642(el:HTMLElement,root:HTMLElement){const out:HTMLElement[]=[];for(let p:HTMLElement|null=el;p&&p!==root;p=p.parentElement)out.push(p);return out;}
// A generated anchor without any matching object has no printable image. Only
// remove empty, explicitly identified placeholders on the user's repair command.
export function cleanOrphanAnchorsV642(ed:HTMLElement,known:ReadonlySet<string>):number{let n=0;for(const e of ed.querySelectorAll<HTMLElement>('.image-placeholder')){const ids=[...e.classList].filter(c=>c.startsWith('image-space-')).map(c=>c.slice(12));if(ids.length===1&&!known.has(ids[0])&&!ink(e.textContent)&&!e.children.length){e.remove();n++;}}return n;}
export function repairAnchorSpacingV642(ed:HTMLElement,known:ReadonlySet<string>):number{
 let adjusted=0;
 const score=(rows:OverflowIssueV642[])=>rows.reduce((sum,i)=>sum+Object.values(i.edges).reduce((a,b)=>a+b,0),0);
 for(const issue of overflowIssuesV642(ed)){
  const el=issue.element;if(!el.matches('.image-placeholder')||!anchorIdsV602(el).some(id=>known.has(id)))continue;
  const before=overflowIssuesV642(ed),old=el.style.cssText;const props=['margin-top','margin-left','margin-right'] as const;
  for(const prop of props){const value=parseFloat(el.style.getPropertyValue(prop));if(Number.isFinite(value)&&value>0&&((prop==='margin-top'&&issue.edges.bottom>0)||(prop!=='margin-top'&&(issue.edges.left>0||issue.edges.right>0))))el.style.setProperty(prop,'0px');}
  if(old===el.style.cssText)continue;const after=overflowIssuesV642(ed);const existing=new Set(before.map(i=>i.element));
  if(score(after)+.1<score(before)&&after.every(i=>existing.has(i.element))){adjusted++;}else el.style.cssText=old;
 }
 return adjusted;
}
const wrapper='p,div,section,article,blockquote,.qb-question-block,.qb-structured,.qb-part-text,.qb-part-command,.qb-part-prompt,.qb-part-response,.qb-part-lines,.qb-part-generated,.mks-v57-context,.column-section';
function traversable(e:Element){if(!e.matches(wrapper)||e.matches('.mks-answer-sheet-v62')||e.matches(atomic+', [id],[contenteditable=false],.import-columns,.mks-unequal,.qb-col-left,.qb-col-right,.qb-number')||e.matches('.qb-structured')&&e.querySelector('.qb-col-left,.qb-col-right'))return false;const s=e.getAttribute('style')||'';if(/column-count|display\s*:\s*(grid|flex)|position\s*:\s*(absolute|fixed)/i.test(s))return false;if(e.isConnected&&/grid|flex/.test(getComputedStyle(e).display))return false;return true;}
// Delete only trailing empty editing placeholders, never printable lines, images or tables.
export function trimTailV602(root:HTMLElement):boolean{let changed=false;for(let n=root.lastChild;n;n=root.lastChild){if(n instanceof HTMLElement&&traversable(n)&&printableV602(n)&&!n.matches('p')){changed=trimTailV602(n)||changed;break;}if(n instanceof Element&&(!traversable(n)&&!n.matches('br,.qb-number,.mks-v58-empty-box')||n.matches(atomic)))break;if(ink(n.textContent)||n instanceof Element&&printableV602(n))break;n.remove();changed=true;}return changed;}
export function anchorIdsV602(node:Node):string[]{if(!(node instanceof Element))return [];const out=new Set<string>();for(const e of [node,...node.querySelectorAll('.image-placeholder')])if(e.matches('.image-placeholder'))for(const c of e.classList)if(c.startsWith('image-space-'))out.add(c.slice(12));return [...out];}
// Split only at safe block / word boundaries. Range cloning retains styles and links.
// Grid lanes, tables, answer lines and images move as atomic elements.
export function splitPrefixV602(node:Element,fits:(part:Element)=>boolean):{part:Element;rest:Element}|null{
 if(!traversable(node)||node.querySelector('[id]'))return null;
 const points:{node:Node;offset:number}[]=[];
 function scan(e:Element){const children=[...e.childNodes];for(let i=0;i<children.length;i++){
  const c=children[i];if(c instanceof Element){if(traversable(c))scan(c);else if(!c.matches(atomic+', .qb-number,[contenteditable=false],ul,ol,li')&&!c.querySelector(atomic+', [contenteditable=false],.qb-number,ul,ol,li')&&c.matches('b,strong,i,em,span,u,s,font,sub,sup,a'))scan(c);}
  else if(c instanceof Text)for(const m of c.data.matchAll(/\s+/g)){const offset=m.index!+m[0].length;if(ink(c.data.slice(0,offset)))points.push({node:c,offset});}
  if(i<children.length-1)points.push({node:e,offset:i+1});
 }}scan(node);if(!points.length)return null;
 function pieces(i:number){const q=points[i],a=document.createRange(),b=document.createRange();a.selectNodeContents(node);a.setEnd(q.node,q.offset);b.selectNodeContents(node);b.setStart(q.node,q.offset);const part=node.cloneNode(false) as Element,rest=node.cloneNode(false) as Element;part.append(a.cloneContents());rest.append(b.cloneContents());for(const el of [part,rest]){markEmptyNumbersV602(el);for(const x of el.querySelectorAll('.qb-part-text,.mks-v57-context'))x.classList.toggle('mks-v58-empty-box',!printableV602(x));}return {part,rest};}
 let lo=0,hi=points.length-1,best=-1;while(lo<=hi){const mid=(lo+hi)>>1,{part,rest}=pieces(mid);if(!printableV602(rest)){hi=mid-1;continue;}if(!printableV602(part)){lo=mid+1;continue;}if(fits(part)){best=mid;lo=mid+1;}else hi=mid-1;}
 if(best<0)return null;const result=pieces(best);const original=anchorIdsV602(node),all=[...anchorIdsV602(result.part),...anchorIdsV602(result.rest)];if(all.length!==original.length||original.some(x=>!all.includes(x)))return null;return result;
}

// V64.3: glyph boxes can rise above a tight line-height at the first line.
// Reserve real space inside the fixed A4 editor; never suppress overflow tests.
const topPaddingV643=new WeakMap<HTMLElement,{base:string;priority:string}>();
export function repairTextTopV643(ed:HTMLElement):boolean{
 const previous=topPaddingV643.get(ed);if(previous){ed.style.setProperty('padding-top',previous.base,previous.priority);topPaddingV643.delete(ed);}
 const first=overflowIssuesV642(ed,'first')[0];if(!first||first.kind!=='Texto'||first.edges.top<=0||first.edges.top>1.5)return false;
 const issues=overflowIssuesV642(ed);const top=issues.filter(i=>i.edges.top>0);if(!top.length||top.some(i=>i.kind!=='Texto'||i.edges.top>1.5))return false;
 const delta=Math.max(...top.map(i=>i.edges.top))+.35;const base=ed.style.getPropertyValue('padding-top'),priority=ed.style.getPropertyPriority('padding-top');
 const original=parseFloat(getComputedStyle(ed).paddingTop)||0;ed.style.setProperty('padding-top',(original+delta*96/25.4)+'px','important');
 const remaining=overflowIssuesV642(ed);if(remaining.some(i=>i.edges.top>0)){ed.style.setProperty('padding-top',base,priority);return false;}
 topPaddingV643.set(ed,{base,priority});return true;
}
