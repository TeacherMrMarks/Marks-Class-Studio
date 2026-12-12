// Decorative frame only. Never changes header, margins, document flow or page size.
export const borderModels147=[['classic-blue','Clássico Azul'],['clean','Clean'],['waves','Ondas'],['modern','Moderno'],['rounded','Arredondado'],['elegant','Elegante'],['dotted','Pontilhado'],['classic','Clássico'],['tech','Tecnológico'],['nature','Natureza'],['none','Sem borda'],['default','Restaurar padrão']] as const;
export type BorderModel147=typeof borderModels147[number][0];
export const normalizeBorder147=(v:unknown):BorderModel147|undefined=>borderModels147.some(([id])=>id===v&&id!=='default')?v as BorderModel147:undefined;
type Margin147={top:number;right:number;bottom:number;left:number};
type Source147={borderModelV147?:BorderModel147;margins:Margin147;originalLayout?:boolean};
export function borderImage147(model:BorderModel147,m:Margin147,land=false){
 const w=land?297:210,h=land?210:297, l=3,r=w-3,t=3,b=h-3;
 const safe=(n:number)=>Math.max(0,Math.min(10,(Number(n)||0)-4));
 const L=safe(m.left),R=safe(m.right),T=Math.min(3.5,safe(m.top)),B=safe(m.bottom),blue='#07528a',light='#32a6d4';
 const rect=(color:string,rx=0,stroke=.48,dash='')=>`<rect x="${l}" y="${t}" width="${w-6}" height="${h-6}" rx="${rx}" fill="none" stroke="${color}" stroke-width="${stroke}" ${dash?'stroke-dasharray="'+dash+'"':''}/>`;
 const wave=(dark:string,mid:string)=>`${rect(dark,2,.35)}<path fill="${dark}" d="M${l} ${b-B*.62} Q${w*.24} ${b+B*.10} ${w*.53} ${b-B*.35} T${r} ${b-B} V${b} H${l}Z"/><path fill="${mid}" d="M${l} ${b-B*.27} Q${w*.38} ${b+B*.28} ${w*.7} ${b-B*.55} T${r} ${b-B*.65} V${b-B*.37} Q${w*.7} ${b+B*.16} ${l} ${b}Z"/>`;
 const corners=(c:string,d:string)=>rect(c,1,.4)+[[l,t,1,1],[r,t,-1,1],[l,b,1,-1],[r,b,-1,-1]].map(([x,y,sx,sy])=>`<g transform="translate(${x} ${y}) scale(${sx} ${sy})"><path fill="${c}" d="M0 0 H22 L0 ${sy===1?T:B}Z"/><path fill="${d}" d="M0 ${sy===1?T:B} L22 0 H27 L0 ${(sy===1?T:B)+.6}Z"/></g>`).join('');
 let art='';switch(model){case 'classic-blue':art=rect(blue,2,.4)+`<defs><linearGradient id="g"><stop stop-color="#084e82"/><stop offset=".55" stop-color="#8fc9ec"/><stop offset="1" stop-color="#07528a"/></linearGradient></defs><rect x="${l}" y="${t}" width="${w-6}" height="${Math.min(3,T)}" fill="url(#g)"/><rect x="${r-Math.min(6,R)}" y="${t}" width="${Math.min(6,R)}" height="${h-6}" fill="url(#g)"/>`;break;case 'clean':art=rect(blue,0,.48);break;case 'waves':art=wave(blue,light);break;case 'modern':art=corners('#115998','#42b5dc');break;case 'rounded':art=rect('#079ab5',4,.62);break;case 'elegant':art=corners('#102e4b','#e8ad1c');break;case 'dotted':art=rect('#1b6095',2,.65,'1 1.3');break;case 'classic':art=rect('#143d67',1,.55)+`<rect x="4.4" y="4.4" width="${w-8.8}" height="${h-8.8}" rx="2" fill="none" stroke="#143d67" stroke-width=".25"/>`;break;case 'tech':art=rect('#26a7cc',1,.4)+[[l,t,1,1],[r,b,-1,-1]].map(([x,y,sx,sy])=>`<g transform="translate(${x} ${y}) scale(${sx} ${sy})" fill="#48b2d4" stroke="#157da7" stroke-width=".22">${[0,1,2,3].map((i)=>`<path opacity="${.32+i*.14}" transform="translate(${i*5.5} ${i%2*1.1})" d="M0 0 H4 L6 ${Math.min(2.8,sy===1?T:B)/2} L4 ${Math.min(2.8,sy===1?T:B)} H0 L-2 ${Math.min(2.8,sy===1?T:B)/2}Z"/>`).join('')}</g>`).join('');break;case 'nature':art=wave('#328c40','#9acc57')+`<path fill="#6fb849" d="M${l} ${t} H${r} V${t+T*.58} Q${w*.6} ${t-T*.4} ${l} ${t+T}Z"/>`;break;}
 // Clip decorative artwork to the printable margin bands, never over the body/header.
 const innerX=Math.max(l,Math.min(w/2-1,m.left)),innerY=Math.max(t,Math.min(h/2-1,m.top,7));const innerR=Math.min(r,Math.max(w/2+1,w-m.right)),innerB=Math.min(b,Math.max(h/2+1,h-m.bottom));
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><defs><clipPath id="margin"><path clip-rule="evenodd" d="M0 0H${w}V${h}H0Z M${innerX} ${innerY}H${innerR}V${innerB}H${innerX}Z"/></clipPath></defs><g clip-path="url(#margin)">${art}</g></svg>`;
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
export function applyBorder147(page:HTMLElement,source:Source147){
 page.querySelector(':scope > .mks-border-v147')?.remove();const model=normalizeBorder147(source.borderModelV147);
 if(!model){delete page.dataset.border147;return;}page.dataset.border147=model;
 if(model==='none')return;
 const img=document.createElement('img');img.className='mks-border-v147';img.alt='';img.setAttribute('aria-hidden','true');img.draggable=false;img.contentEditable='false';
 img.src=borderImage147(model,source.margins,page.classList.contains('landscape')||page.style.getPropertyValue('--v50-paper-width')==='297mm');page.prepend(img);
}
