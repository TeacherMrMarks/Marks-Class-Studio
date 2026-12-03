import type {jsPDF} from 'jspdf';
import {drawOpticalV83,type OpticalPlacementV83} from './optical-v83';
export type CardQuestionV90={label:string;letters:string[]};
export type CardInfoV90={title:string;school:string;grade:string;code:string;open:string[];total?:number};
// Fixed millimetre coordinates. Geometry is relative to the four marker centres,
// independent of the card's position on the A4 sheet.
export function chunksV90(rows:CardQuestionV90[]):CardQuestionV90[][]{
 const chunks:CardQuestionV90[][]=[];let chunk:CardQuestionV90[]=[],count=0;
 for(const q of rows){if(chunk.length>=20||count+q.letters.length>100){chunks.push(chunk);chunk=[];count=0;}chunk.push(q);count+=q.letters.length;}if(chunk.length)chunks.push(chunk);return chunks;
}
export function cardGeometryV90(rows:CardQuestionV90[],index:number,page=1,top=10):OpticalPlacementV83{
 const left=13,y=top+5,width=184,height=124,markerSize=2.8,qrSize=21,qrLeft=left+155,qrTop=y+95;
 const bubbles=rows.flatMap((q,i)=>q.letters.map((letter,j)=>({number:q.label,letter,x:(15+Math.floor(i/10)*73+j*6)/width,y:(35+i%10*7.1)/height,rx:2.25/width,ry:2.25/height})));
 return {page,left,top:y,width,height,markerSize,qrLeft,qrTop,qrSize,geometry:{index,copy:0,marker:{rx:markerSize/2/width,ry:markerSize/2/height},qr:{x:(qrLeft-left)/width,y:(qrTop-y)/height,w:qrSize/width,h:qrSize/height},bubbles}};
}
export async function drawCardV90(pdf:jsPDF,rows:CardQuestionV90[],info:CardInfoV90,id:string,index:number,blocks:number,page:number,top:number){
 const p=cardGeometryV90(rows,index,page,top),x=p.left,y=p.top;
 pdf.setPage(page);pdf.setDrawColor(176,190,201);pdf.setLineWidth(.25);pdf.roundedRect(x-4,y-4,p.width+8,p.height+8,2,2);
 pdf.setFont('helvetica','bold');pdf.setFontSize(11);pdf.setTextColor(23,71,105);pdf.text('CARTÃO-RESPOSTA',105,y+5,{align:'center'});
 pdf.setFontSize(8);pdf.text(pdf.splitTextToSize(info.school,165).slice(0,1),105,y+10,{align:'center'});
 pdf.setFont('helvetica','normal');pdf.setTextColor(30,40,50);pdf.text(pdf.splitTextToSize(info.title+' · '+info.grade,165).slice(0,2),105,y+15,{align:'center'});
 pdf.text('Aluno:',x+6,y+24);pdf.line(x+17,y+24.5,x+177,y+24.5);
 pdf.setFontSize(7.5);pdf.text('Preencha completamente UMA alternativa por questão.',x+6,y+29);
 pdf.setFontSize(9);pdf.setDrawColor(30,40,50);pdf.setLineWidth(.25);
 for(const [i,q] of rows.entries()){const bx=x+15+Math.floor(i/10)*73,by=y+35+i%10*7.1;pdf.setFont('helvetica','bold');pdf.setFontSize(9);pdf.text(q.label,bx-5,by+1,{align:'right'});pdf.setFont('helvetica','normal');for(const [j,l] of q.letters.entries()){const cx=bx+j*6;pdf.circle(cx,by,2.25);pdf.setFontSize(6);pdf.text(l,cx,by+.8,{align:'center'});}}
 pdf.setFontSize(7);pdf.text('Código '+info.code+(blocks>1?' · bloco '+(index+1)+'/'+blocks:''),x+6,y+112);
 const open=info.open.length?'Abertas: '+info.open.join(', ')+' — responder na prova.':'Responda às questões na prova.';pdf.text(pdf.splitTextToSize(open,140).slice(0,2),x+6,y+117);
 await drawOpticalV83(pdf,id,[p]);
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
