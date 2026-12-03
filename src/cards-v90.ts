import type {jsPDF} from 'jspdf';
import type {OpticalPlacementV83} from './optical-v83';
import {qrImageV83} from './scanner-v68';
export type CardQuestionV90={label:string;letters:string[]};
export type CardInfoV90={title:string;school:string;grade:string;code:string;open:string[];total?:number};
// Fixed millimetre coordinates. Geometry is relative to the four marker centres,
// independent of the card's position on the A4 sheet.
export function chunksV90(rows:CardQuestionV90[]):CardQuestionV90[][]{
 const chunks:CardQuestionV90[][]=[];let chunk:CardQuestionV90[]=[];for(const q of rows){if(chunk.length>=10){chunks.push(chunk);chunk=[];}chunk.push(q);}if(chunk.length)chunks.push(chunk);return chunks;
}
export function cardGeometryV90(rows:CardQuestionV90[],index:number,page=1,top=10,left=7):OpticalPlacementV83{
 const y=top,width=94,height=132,markerSize=0.7,qrSize=18,qrLeft=left+72,qrTop=y+110;
 const bubbles=rows.flatMap((q,i)=>q.letters.map((letter,j)=>({number:q.label,letter,x:(15+j*7.3)/width,y:(35+i*7.1)/height,rx:2.5/width,ry:2.5/height})));
 return {page,left,top:y,width,height,markerSize,qrLeft,qrTop,qrSize,geometry:{layout:'v97',index,copy:0,marker:{rx:markerSize/2/width,ry:markerSize/2/height},qr:{x:(qrLeft-left)/width,y:(qrTop-y)/height,w:qrSize/width,h:qrSize/height},bubbles}};
}
export async function drawCardV90(pdf:jsPDF,rows:CardQuestionV90[],info:CardInfoV90,id:string,index:number,blocks:number,page:number,top:number,left=7){
 const p=cardGeometryV90(rows,index,page,top,left),x=p.left,y=p.top;pdf.setPage(page);pdf.setDrawColor(0);pdf.setLineWidth(.65);pdf.rect(x,y,p.width,p.height,'S');pdf.setTextColor(0);pdf.setFont('helvetica','bold');pdf.setFontSize(10);pdf.text('CARTÃO-RESPOSTA',x+47,y+6,{align:'center'});pdf.setFontSize(7);pdf.text(pdf.splitTextToSize(info.title+' · '+info.grade,86).slice(0,2),x+47,y+11,{align:'center'});pdf.setFont('helvetica','normal');pdf.text('Aluno: __________________________________',x+4,y+22);pdf.text('Preencha uma bolinha por questão.',x+4,y+27);
 const letters=Array.from({length:Math.max(...rows.map(q=>q.letters.length))},(_,j)=>String.fromCharCode(65+j));pdf.setFontSize(7);for(const [j,l] of letters.entries())pdf.text(l,x+15+j*7.3,y+31,{align:'center'});pdf.setLineWidth(.3);for(const [i,q] of rows.entries()){const by=y+35+i*7.1;pdf.text(q.label,x+9,by+1,{align:'right'});for(const [j,l] of q.letters.entries()){const cx=x+15+j*7.3;pdf.circle(cx,by,2.5);if(l!==letters[j])pdf.text(l,cx,by-3,{align:'center'});}}
 pdf.setFontSize(8);pdf.setFont('helvetica','bold');pdf.text('Código '+info.code,x+4,y+112);pdf.setFont('helvetica','normal');pdf.setFontSize(7);pdf.text('Bloco '+(index+1)+'/'+blocks,x+4,y+117);pdf.text(pdf.splitTextToSize(info.open.length?'Abertas: '+info.open.join(', ')+' — na prova.':'Questões abertas: na prova.',62).slice(0,2),x+4,y+122);
 const qr=await qrImageV83('MCS83:'+id.slice(0,24)+':'+index,{errorCorrectionLevel:'M',margin:0,width:512});pdf.addImage(qr,'PNG',p.qrLeft,p.qrTop,p.qrSize,p.qrSize);
}
// V92: match the printed questions with the exact version's own answer key.
// A number alone is not evidence of a correct answer in an older, edited version.
import type {ScannerRowV682} from './legacy-v682';
type VisibleV92={number:string;points?:number};
export function validatedCardRowsV92(visible:VisibleV92[],linked:ScannerRowV682[],catalog:ScannerRowV682[],catalogCurrent:boolean,catalogConfirmed:boolean,choices:CardQuestionV90[]):ScannerRowV682[]{
 const nums=visible.map(q=>q.number),errors:string[]=[],result:ScannerRowV682[]=[];
 if(!nums.length)throw Error('Nenhuma questão numerada reconhecida na prova.');
 if(new Set(nums).size!==nums.length)throw Error('Numeração repetida: '+nums.filter((n,i)=>nums.indexOf(n)!==i).join(', ')+'.');
 const normalize=(s:string)=>s.trim().replace(/\s+/g,' ');
 for(const q of visible){const n=q.number,letters=choices.find(c=>c.label===n)?.letters||[];const l=linked.filter(r=>String(Number(r.number))===n),c=catalog.filter(r=>String(Number(r.number))===n);const issue=(msg:string)=>errors.push('Q'+n+': '+msg);
  if(l.length>1||c.length>1){issue('gabarito duplicado');continue;}
  const link=l[0],saved=c[0];
  // A confirmed current catalog is the teacher's explicit answer key. Otherwise
  // trust the current linked question only, and refuse conflicting letters.
  if(!(catalogCurrent&&catalogConfirmed)&&link&&saved&&link.correct!==saved.correct){issue('gabarito divergente; confira a letra correta');continue;}
  const row=catalogCurrent&&catalogConfirmed&&saved?saved:link;
  if(!row){issue('resposta sem vínculo confirmado');continue;}
  const points=q.points??row.points;
  if(points===null||points===undefined||!Number.isFinite(points)||points<0||points>10000){issue('pontuação ausente ou inválida');continue;}
  if(letters.length>=2){if(!row.correct||!letters.includes(row.correct)){issue('letra correta não corresponde às alternativas impressas');continue;}}
  else if(row.correct){issue('alternativas não reconhecidas no documento');continue;}
  else if(!normalize(row.expected)||/resposta não cadastrada/i.test(row.expected)){issue('resposta esperada ausente');continue;}
  result.push({...row,number:n,points});
 }
 if(errors.length)throw Error(errors.join(' • ')+'. Abra Preparar correção nesta versão para revisar os itens indicados.');
 return result;
}
