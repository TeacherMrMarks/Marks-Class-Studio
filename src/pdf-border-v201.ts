/** Rasterize only decorative SVG frames before html2canvas. The live model and
 * original border URL are restored even if exporting fails. */
export async function preparePdfBorder201(page:HTMLElement):Promise<()=>void>{
 const img=page.querySelector<HTMLImageElement>(':scope > img.mks-border-v147');
 if(!img)return ()=>{};
 const originalSrc=img.getAttribute('src')||'', originalStyle=img.getAttribute('style');
 const restore=()=>{img.setAttribute('src',originalSrc);if(originalStyle===null)img.removeAttribute('style');else img.setAttribute('style',originalStyle);};
 try{
  const landscape=page.classList.contains('landscape')||page.style.getPropertyValue('--v50-paper-width')==='297mm';
  const width=(landscape?297:210)*96/25.4,height=(landscape?210:297)*96/25.4;
  const image=new Image();image.src=originalSrc;await image.decode();
  const canvas=document.createElement('canvas');canvas.width=Math.round(width*2);canvas.height=Math.round(height*2);
  const context=canvas.getContext('2d');if(!context)throw Error('Canvas indisponível para a borda.');
  context.drawImage(image,0,0,canvas.width,canvas.height);
  img.src=canvas.toDataURL('image/png');await img.decode();
  for(const [k,v] of Object.entries({position:'absolute',left:'0px',top:'0px',right:'auto',bottom:'auto',width:width+'px',height:height+'px','max-width':'none','max-height':'none','object-fit':'fill',transform:'none',margin:'0',padding:'0',border:'0'}))img.style.setProperty(k,v,'important');
  return restore;
 }catch{restore();throw Error('Não foi possível preparar a borda para o PDF. A exportação foi interrompida para evitar uma impressão incorreta.');}
}
