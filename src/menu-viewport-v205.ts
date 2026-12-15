// Keep editor menus in the visible viewport, even when a submenu grows.
const limits=()=>{const v=window.visualViewport;return {left:(v?.offsetLeft||0)+8,top:(v?.offsetTop||0)+8,right:(v?.offsetLeft||0)+(v?.width||innerWidth)-8,bottom:(v?.offsetTop||0)+(v?.height||innerHeight)-8};};
const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(n,Math.max(min,max)));
const set=(el:HTMLElement,p:string,v:string)=>el.style.setProperty(p,v,'important');
const props=['position','inset','top','left','right','bottom','margin','max-width','max-height','min-height','box-sizing','overflow','overscroll-behavior','transform'];
export function releaseMenu205(panel:HTMLElement){
 if(panel.hasAttribute('data-viewport205')){try{if(panel.matches(':popover-open'))panel.hidePopover();}catch{}panel.removeAttribute('popover');panel.removeAttribute('data-viewport205');for(const p of props)panel.style.removeProperty(p);}
}
export function fitMenu205(panel:HTMLElement,trigger:HTMLElement){
 if(panel.hidden)return;
 if(document.documentElement.classList.contains('mks-phone141')&&panel.closest('.v84-left')){releaseMenu205(panel);return;}
 const b=limits(),r=trigger.getBoundingClientRect();
 if(!panel.hasAttribute('data-viewport205'))panel.setAttribute('data-viewport205','');
 if(typeof panel.showPopover==='function'){panel.setAttribute('popover','manual');try{if(!panel.matches(':popover-open'))panel.showPopover();}catch{panel.removeAttribute('popover');}}
 // Top layer avoids clipping by the toolbar's scroll/transform containers.
 const values:Record<string,string>={'position':'fixed','inset':'auto','top':`${b.top}px`,'left':`${b.left}px`,'right':'auto','bottom':'auto','margin':'0','max-width':`${Math.max(1,b.right-b.left)}px`,'max-height':`${Math.max(1,b.bottom-b.top)}px`,'min-height':'0','box-sizing':'border-box','overflow':'auto','overscroll-behavior':'contain','transform':'none'};
 for(const [p,v] of Object.entries(values))set(panel,p,v);
 const w=panel.getBoundingClientRect().width,h=panel.getBoundingClientRect().height;
 const side=!!panel.closest('.v195-layout-menu,.v84-left');
 let x=side?(panel.closest('.v195-layout-menu')?r.left-w-7:r.right+7):r.left;
 if(side&&(x<b.left||x+w>b.right)){const alternate=panel.closest('.v195-layout-menu')?r.right+7:r.left-w-7;if(alternate>=b.left&&alternate+w<=b.right)x=alternate;}
 let y=side?r.top:r.bottom+5;
 if(!side&&y+h>b.bottom&&r.top-h-5>=b.top)y=r.top-h-5;
 set(panel,'left',`${clamp(x,b.left,b.right-w)}px`);set(panel,'top',`${clamp(y,b.top,b.bottom-h)}px`);
}
export function revealSubmenu205(panel:HTMLElement){const outer=panel.closest<HTMLElement>('.ribbon-panel');if(!outer)return;const r=panel.getBoundingClientRect(),o=outer.getBoundingClientRect();if(r.bottom>o.bottom-8)outer.scrollTop+=Math.min(r.bottom-o.bottom+8,Math.max(0,r.top-o.top-8));}
