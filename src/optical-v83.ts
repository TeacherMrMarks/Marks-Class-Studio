import {qrImageV83 as toDataURL} from './scanner-v68';
import type {jsPDF} from 'jspdf';
export type OpticalBubbleV83={number:string;letter:string;x:number;y:number;rx:number;ry:number};
export type OpticalSheetV83={layout?:'v97';index:number;copy:number;qr:{x:number;y:number;w:number;h:number};marker:{rx:number;ry:number};bubbles:OpticalBubbleV83[]};
export type OpticalPlacementV83={page:number;geometry:OpticalSheetV83;left:number;top:number;width:number;height:number;markerSize:number;qrLeft:number;qrTop:number;qrSize:number};
const round=(n:number)=>Math.round(n*1000000)/1000000;
// Measure the actual export DOM, after pagination, zoom normalization and print protection.
export function measureOpticalV83(root:HTMLElement,page:number,dims:{width:number;height:number},previous:OpticalPlacementV83[]):OpticalPlacementV83[]{
 const base=root.getBoundingClientRect();if(!base.width||!base.height)throw Error('Não foi possível medir a página.');const sx=dims.width/base.width,sy=dims.height/base.height;const copies=new Map<Element,number>();let nextCopy=Math.max(0,...previous.map(p=>p.geometry.copy));
 return [...root.querySelectorAll<HTMLElement>('.mks-answer-sheet-v62:not(.mks-sheet-open-only-v111)')].map((row,i)=>{
  const r=row.getBoundingClientRect();const x=(r.left-base.left)*sx,y=(r.top-base.top)*sy,w=r.width*sx,h=r.height*sy;
  const card=row.closest('.mks-cut-card-v641');let copy=0;if(card){if(!copies.has(card))copies.set(card,++nextCopy);copy=copies.get(card)!;}
  const compact=row.classList.contains('mks-sheet-compact-v108');
  const left=x+2,top=y+2,width=w-4,height=h-4,markerSize=2,qrSize=compact?7:14,qrLeft=compact?x+w-qrSize-1.5:x+w-20,qrTop=compact?y+(h-qrSize)/2:y+h-18;
  if(width<20||height<25||x<0||y<0||x+w>dims.width+.2||y+h>dims.height+.2)throw Error('Quadro de respostas fora da área imprimível. Revise a paginação.');
  const bubbles:OpticalBubbleV83[]=[];
  for(const td of row.querySelectorAll('td')){const number=String(Number(td.querySelector('.mks-sheet-number-v62')?.textContent||''));if(!/^[1-9]\d*$/.test(number))throw Error('Número inválido no quadro de respostas.');for(const b of td.querySelectorAll('.mks-sheet-bubble-v62')){const v=b.getBoundingClientRect(),letter=b.textContent?.trim()||'';const bx=(v.left-base.left+v.width/2)*sx,by=(v.top-base.top+v.height/2)*sy;const overlapsQr=compact?bx+v.width*sx/2>qrLeft-2&&bx-v.width*sx/2<qrLeft+qrSize+2&&by+v.height*sy/2>qrTop-2&&by-v.height*sy/2<qrTop+qrSize+2:by+v.height*sy/2>qrTop-1;if(!/^[A-J]$/.test(letter)||v.width<=0||v.height<=0||overlapsQr||bx-v.width*sx/2<left+1||bx+v.width*sx/2>left+width-1||by-v.height*sy/2<top||by+v.height*sy/2>top+height)throw Error('Espaço insuficiente para leitura óptica. Revise o quadro de respostas.');bubbles.push({number,letter,x:round((bx-left)/width),y:round((by-top)/height),rx:round(v.width*sx/2/width),ry:round(v.height*sy/2/height)});}}
  if(!bubbles.length)throw Error('Quadro sem alternativas.');const geometry:OpticalSheetV83={index:previous.length+i,copy,marker:{rx:round(markerSize/2/width),ry:round(markerSize/2/height)},qr:{x:round((qrLeft-left)/width),y:round((qrTop-top)/height),w:round(qrSize/width),h:round(qrSize/height)},bubbles};return {page,geometry,left,top,width,height,markerSize,qrLeft,qrTop,qrSize};
 });
}
export async function drawOpticalV83(pdf:jsPDF,id:string,placements:OpticalPlacementV83[]){
 for(const p of placements){pdf.setPage(p.page);for(const [x,y] of [[p.left,p.top],[p.left+p.width,p.top],[p.left+p.width,p.top+p.height],[p.left,p.top+p.height]]){pdf.setFillColor(255,255,255);pdf.rect(x-1.65,y-1.65,3.3,3.3,'F');pdf.setFillColor(0,0,0);pdf.rect(x-p.markerSize/2,y-p.markerSize/2,p.markerSize,p.markerSize,'F');}pdf.setFillColor(255,255,255);pdf.rect(p.qrLeft-2,p.qrTop-2,p.qrSize+4,p.qrSize+4,'F');const qr=await toDataURL('MCS83:'+id.slice(0,24)+':'+p.geometry.index,{errorCorrectionLevel:'M',margin:0,width:512});pdf.addImage(qr,'PNG',p.qrLeft,p.qrTop,p.qrSize,p.qrSize);}
}
