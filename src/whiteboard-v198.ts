// Only whiteboard documents receive the independent frame and footer.
export function decorateWhiteboard198(page:HTMLElement,source:{whiteboardV197?:boolean},index:number){
 if(!source.whiteboardV197)return;
 page.classList.add('mks-whiteboard-page198');
 page.querySelectorAll(':scope > .mks-border-v147,:scope > .mks-page-decor-v57,:scope > .page-print-border,:scope > .page-number,:scope > .personal-logo').forEach(n=>n.remove());
 const frame=document.createElement('div');frame.className='mks-whiteboard-frame198';frame.setAttribute('aria-hidden','true');
 const logo=document.createElement('img');logo.className='mks-whiteboard-logo198';logo.src='/mks-whiteboard-v198.png';logo.alt='MKS';logo.draggable=false;
 const number=document.createElement('span');number.className='mks-whiteboard-number198';number.textContent=String(index+1);
 page.append(frame,logo,number);
}
