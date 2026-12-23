// Central de Impressão only. Shift the logo optically, never the page flow.
const PX_PER_MM=96/25.4;
export function logoDownV277(gapAbove:number,gapBelow:number):number {
 if(!Number.isFinite(gapAbove)||!Number.isFinite(gapBelow))return 0;
 // Aim for a modest 2.4 mm gap, keep at least 0.8 mm before the school name,
 // and avoid a large movement even if a legacy layout has insufficient room.
 return Math.max(0,Math.min(2.4-gapAbove, gapBelow-.8,2.5));
}
export function protectPrintLogoV277(page:HTMLElement):()=>void {
 const logo=page.querySelector<HTMLElement>(':scope > .page-flow > .school-head.mks-head-v59 .v59-logo-line > img.logo');
 const name=page.querySelector<HTMLElement>(':scope > .page-flow > .school-head.mks-head-v59 > .school-name');
 if(!logo||!name)return ()=>{};
 const r=logo.getBoundingClientRect(),nr=name.getBoundingClientRect(),pr=page.getBoundingClientRect();
 const scale=pr.width/(page.classList.contains('landscape')?297:210);
 if(!(scale>0)||!(r.height>0))return ()=>{};
 let edge:number|undefined;
 const band=page.querySelector<HTMLElement>(':scope > .mks-page-decor-v57 > .v57-top');
 if(band&&band.getBoundingClientRect().height>0)edge=band.getBoundingClientRect().bottom;
 const frame=page.querySelector<HTMLElement>(':scope > .page-print-border');
 if(frame&&frame.getBoundingClientRect().height>0&&getComputedStyle(frame).display!=='none'){
  const fr=frame.getBoundingClientRect();edge=Math.max(edge??-Infinity,fr.top+parseFloat(getComputedStyle(frame).borderTopWidth)*scale/PX_PER_MM);
 }
 // SVG frames are clipped to the upper 7 mm margin strip (page-borders-v147.ts).
 if(page.querySelector(':scope > img.mks-border-v147'))edge=Math.max(edge??-Infinity,pr.top+7*scale);
 if(edge===undefined)return ()=>{};
 const down=logoDownV277((r.top-edge)/scale,(nr.top-r.bottom)/scale);
 if(down<=0)return ()=>{};
 const style=logo.getAttribute('style');
 // Use relative top rather than a negative CSS transform in the raster capture.
 // Measure the natural position to preserve the existing optical offset.
 logo.style.setProperty('transform','none','important');
 logo.style.setProperty('position','relative','important');
 logo.style.setProperty('top','0px','important');
 const natural=logo.getBoundingClientRect();
 logo.style.setProperty('top',((r.top+down*scale-natural.top)/scale)+'mm','important');
 return ()=>{if(style===null)logo.removeAttribute('style');else logo.setAttribute('style',style);};
}
