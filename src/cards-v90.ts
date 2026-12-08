import type {jsPDF} from 'jspdf';
import type {OpticalPlacementV83} from './optical-v83';
import {qrImageV83} from './scanner-v68';
export type CardQuestionV90={label:string;letters:string[]};
export type CardInfoV90={title:string;school:string;grade:string;code:string;open:string[];total?:number;openOnCard?:boolean;logoDataUrl?:string};
// Fixed millimetre coordinates. Geometry is relative to the four marker centres,
// independent of the card's position on the A4 sheet.
export function chunksV90(rows:CardQuestionV90[]):CardQuestionV90[][]{
 const chunks:CardQuestionV90[][]=[];let chunk:CardQuestionV90[]=[];for(const q of rows){if(chunk.length>=10){chunks.push(chunk);chunk=[];}chunk.push(q);}if(chunk.length)chunks.push(chunk);return chunks;
}
export function cardGeometryV90(rows:CardQuestionV90[],index:number,page=1,top=10,left=7,firstY=45):OpticalPlacementV83{
 const y=top,width=94,height=132,markerSize=0.7,qrSize=18,qrLeft=left+72,qrTop=y+110;
 const step=Math.min(9.5,63/Math.max(1,rows.length-1));
 const bubbles=rows.flatMap((q,i)=>q.letters.map((letter,j)=>({number:q.label,letter,x:((width-((Math.max(...rows.map(r=>r.letters.length))-1)*7.3+11))/2+11+j*7.3)/width,y:(firstY+i*step)/height,rx:2.5/width,ry:2.5/height})));
 return {page,left,top:y,width,height,markerSize,qrLeft,qrTop,qrSize,geometry:{layout:'v97',index,copy:0,marker:{rx:markerSize/2/width,ry:markerSize/2/height},qr:{x:(qrLeft-left)/width,y:(qrTop-y)/height,w:qrSize/width,h:qrSize/height},bubbles}};
}
// V102: layouts uniformemente escalados, sem alterar a geometria normalizada do Scanner.
export type CardsPerPageV102=1|2|3|4|6;
export function cardSlotV102(per:CardsPerPageV102,slot:number){
 const cols=per>=4?2:1, rows=per/cols, gap=5, margin=7;
 if(![1,2,3,4,6].includes(per)||!Number.isInteger(slot)||slot<0||slot>=per)throw Error('Layout de cartões inválido.');
 const cellW=(210-2*margin-(cols-1)*gap)/cols,cellH=(297-2*margin-(rows-1)*gap)/rows;
 const scale=Math.min(cellW/94,cellH/132,per===4?1:Infinity);
 return {left:margin+(slot%cols)*(cellW+gap)+(cellW-94*scale)/2,top:margin+Math.floor(slot/cols)*(cellH+gap)+(cellH-132*scale)/2,scale};
}
// Logo is rendered only in reserved whitespace; geometry and QR payload are unchanged.
const schoolLogoCache114=new Map<string,Promise<{data:string;width:number;height:number}>>();
export async function schoolLogo114(pdf:jsPDF,src:string|undefined,x:number,y:number,w:number,h:number){if(!src)return;let pending=schoolLogoCache114.get(src);if(!pending){pending=new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>{try{const scale=Math.min(1,400/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.naturalWidth*scale));c.height=Math.max(1,Math.round(img.naturalHeight*scale));const ctx=c.getContext('2d');if(!ctx)throw Error('Canvas indisponível.');ctx.drawImage(img,0,0,c.width,c.height);resolve({data:c.toDataURL('image/png'),width:c.width,height:c.height});}catch(e){reject(e);}};img.onerror=()=>reject(Error('Logomarca inválida.'));img.src=src;});if(schoolLogoCache114.size>=4)schoolLogoCache114.clear();schoolLogoCache114.set(src,pending);}try{const im=await pending;const ratio=Math.min(w/im.width,h/im.height);const iw=im.width*ratio,ih=im.height*ratio;pdf.addImage(im.data,'PNG',x+(w-iw)/2,y+(h-ih)/2,iw,ih);}catch{schoolLogoCache114.delete(src);throw Error('Não foi possível inserir a logomarca da escola. Confira a imagem no menu Documento.');}}
export async function drawCardV90(pdf:jsPDF,rows:CardQuestionV90[],info:CardInfoV90,id:string,index:number,blocks:number,page:number,top:number,left=7,scale=1,registered?:OpticalPlacementV83['geometry']){
 const X=(n:number)=>left+n*scale,Y=(n:number)=>top+n*scale,L=(n:number)=>n*scale;
 pdf.setPage(page);pdf.setDrawColor(0);pdf.setLineWidth(L(.65));pdf.rect(X(0),Y(0),L(94),L(132),'S');
 if(info.logoDataUrl)await schoolLogo114(pdf,info.logoDataUrl,X(33),Y(1.6),L(28),L(7.8));
 pdf.setDrawColor(141,177,202);pdf.setLineWidth(L(.22));pdf.line(X(5),Y(10.3),X(89),Y(10.3));
 pdf.setTextColor(16,55,85);pdf.setFont('helvetica','bold');pdf.setFontSize(L(9.5));pdf.text('CARTÃO-RESPOSTA',X(47),Y(14),{align:'center'});pdf.setFontSize(L(6.5));pdf.text(pdf.splitTextToSize(info.title+' · '+info.grade,L(86)).slice(0,2),X(47),Y(18),{align:'center'});
 const geometry=registered||cardGeometryV90(rows,index).geometry;
 const firstY=Math.min(...geometry.bubbles.map(b=>b.y*132));const firstX=Math.min(...geometry.bubbles.map(b=>b.x*94));const compact=firstY<39;
 const field=(name:string,x:number,end:number,y:number,labelWidth:number)=>{pdf.setTextColor(16,55,85);pdf.setFont('helvetica','bold');pdf.setFontSize(L(6.5));pdf.text(name,X(x),Y(y));pdf.setDrawColor(99,137,163);pdf.setLineWidth(L(.18));pdf.line(X(x+labelWidth),Y(y+.5),X(end),Y(y+.5));};
 if(compact){field('Aluno:',4,48,22.8,8);field('Turma:',50,68,22.8,8);field('Data:',70,90,22.8,6);}else{field('Aluno:',4,90,24.8,9);field('Turma:',4,43,28.5,9);field('Data:',48,90,28.5,8);}
 const iy=compact?26:34;pdf.setFillColor(224,237,246);pdf.roundedRect(X(4),Y(iy-(compact?1.5:2.9)),L(86),L(compact?2.8:4),L(.8),L(.8),'F');pdf.setDrawColor(16,55,85);pdf.setLineWidth(L(.35));pdf.line(X(6),Y(iy-.1),X(8.3),Y(iy-2.2));pdf.line(X(6),Y(iy-.1),X(7.2),Y(iy-.1));pdf.setFont('helvetica','normal');pdf.setTextColor(16,55,85);pdf.setFontSize(L(6.1));pdf.text('Preencha uma bolinha por questão.',X(10),Y(iy));
 const letters=Array.from({length:Math.max(...rows.map(q=>q.letters.length))},(_,j)=>String.fromCharCode(65+j));pdf.setTextColor(0);pdf.setFontSize(L(7));for(const [j,l] of letters.entries())pdf.text(l,X(firstX+j*7.3),Y(firstY-4.1),{align:'center'});
 for(const q of rows){const bubbles=geometry.bubbles.filter(b=>b.number===q.label);if(bubbles.length!==q.letters.length||q.letters.some(l=>!bubbles.some(b=>b.letter===l)))throw Error('Geometria do cartão incompatível com o gabarito.');const by=bubbles[0].y*132;pdf.setFillColor(235,243,248);pdf.setDrawColor(156,185,203);pdf.setLineWidth(L(.17));pdf.roundedRect(X(firstX-11.8),Y(by-2.3),L(7),L(4.6),L(.8),L(.8),'FD');pdf.setTextColor(16,55,85);pdf.setFont('helvetica','bold');pdf.setFontSize(L(6.4));pdf.text(q.label,X(firstX-8.3),Y(by+.9),{align:'center'});pdf.setDrawColor(0);pdf.setTextColor(0);pdf.setFont('helvetica','normal');pdf.setLineWidth(L(.3));for(const b of bubbles){const cx=b.x*94,cy=b.y*132;pdf.ellipse(X(cx),Y(cy),L(b.rx*94),L(b.ry*132),'S');if(b.letter!==letters[Math.round((cx-firstX)/7.3)])pdf.text(b.letter,X(cx),Y(cy-3),{align:'center'});}}
 pdf.setFontSize(L(8));pdf.setFont('helvetica','bold');pdf.text('Código '+info.code,X(4),Y(112));pdf.setFont('helvetica','normal');pdf.setFontSize(L(7));pdf.text('Bloco '+(index+1)+'/'+blocks,X(4),Y(117));pdf.text(pdf.splitTextToSize(info.open.length?'Abertas: '+info.open.join(', ')+(info.openOnCard?' — folha de respostas.':' — na prova.'):'Questões abertas: na prova.',L(62)).slice(0,2),X(4),Y(122));
 if(id){const qr=await qrImageV83('MCS83:'+id.slice(0,24)+':'+index,{errorCorrectionLevel:'M',margin:0,width:512});pdf.addImage(qr,'PNG',X(geometry.qr.x*94),Y(geometry.qr.y*132),L(geometry.qr.w*94),L(geometry.qr.h*132));}else{pdf.setFontSize(L(7));pdf.text('PRÉVIA — SEM QR VÁLIDO',X(47),Y(130),{align:'center'});}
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

// V118: the right column carries four digit groups; answer rows stay on the left.
export function universalGeometry118(rows:CardQuestionV90[],index:number):OpticalPlacementV83{
 const p=cardGeometryV90(rows,index);p.geometry.bubbles.forEach(b=>{b.x=(25+(b.letter.charCodeAt(0)-65)*10)/94;b.y=(74+rows.findIndex(r=>r.label===b.number)*5.5)/132;b.rx=2.3/94;b.ry=2.3/132;});return p;
}
export async function drawUniversal118(pdf:jsPDF,rows:CardQuestionV90[],title:string,grade:string,logo:string,id:string,index:number,blocks:number,page:number,top:number,left:number,scale:number){
 const X=(v:number)=>left+v*scale,Y=(v:number)=>top+v*scale,L=(v:number)=>v*scale;const sh=universalGeometry118(rows,index).geometry;
 pdf.setPage(page);pdf.setDrawColor(0);pdf.setLineWidth(L(.65));pdf.rect(X(0),Y(0),L(94),L(132),'S');await schoolLogo114(pdf,logo,X(33),Y(1.5),L(28),L(8));pdf.setTextColor(16,55,85);pdf.setFont('helvetica','bold');pdf.setFontSize(L(9));pdf.text('CARTÃO-RESPOSTA',X(47),Y(13.5),{align:'center'});pdf.setFontSize(L(6));pdf.text(pdf.splitTextToSize(title+' · '+grade,L(85)).slice(0,2),X(47),Y(17.5),{align:'center'});
 const field=(label:string,x:number,end:number,y:number,w:number)=>{pdf.setFont('helvetica','bold');pdf.setFontSize(L(6));pdf.text(label,X(x),Y(y));pdf.setDrawColor(95,125,145);pdf.setLineWidth(L(.18));pdf.line(X(x+w),Y(y+.4),X(end),Y(y+.4));};field('Aluno:',4,90,22,8);field('Turma:',4,43,27,8);field('Data:',50,90,27,7);
 pdf.setFillColor(16,55,85);pdf.roundedRect(X(4),Y(30),L(86),L(4),L(.8),L(.8),'F');pdf.setTextColor(255);pdf.setFontSize(L(5.5));pdf.text('IDENTIFICAÇÃO DO CADERNO — 4 DÍGITOS',X(47),Y(32.8),{align:'center'});
 pdf.setTextColor(16,55,85);pdf.setFont('helvetica','normal');pdf.setFontSize(L(5.4));pdf.text('Marque uma bolinha por linha, conforme o código da prova.',X(47),Y(37.1),{align:'center'});
 for(let n=0;n<10;n++){pdf.setFont('helvetica','bold');pdf.text(String(n),X(19+n*7.55),Y(40.5),{align:'center'});}
 for(let i=0;i<4;i++){const y=43+i*4.5;pdf.setTextColor(16,55,85);pdf.setFontSize(L(5.1));pdf.text(String(i+1)+'º dígito',X(4),Y(y+.7));for(let n=0;n<10;n++){pdf.setDrawColor(0);pdf.setLineWidth(L(.25));pdf.circle(X(19+n*7.55),Y(y),L(1.65),'S');}}
 pdf.setFillColor(224,237,246);pdf.roundedRect(X(4),Y(60),L(86),L(5),L(.8),L(.8),'F');pdf.setTextColor(16,55,85);pdf.setFont('helvetica','bold');pdf.setFontSize(L(6));pdf.text('Preencha apenas uma bolinha por questão.',X(47),Y(63.3),{align:'center'});
 pdf.setFontSize(L(7.2));for(let i=0;i<5;i++)pdf.text(String.fromCharCode(65+i),X(25+i*10),Y(69.6),{align:'center'});
 for(const [i,q] of rows.entries()){const y=74+i*5.5;pdf.setFillColor(16,55,85);pdf.setDrawColor(156,185,203);pdf.setLineWidth(L(.16));pdf.roundedRect(X(10),Y(y-2.35),L(9),L(4.7),L(.65),L(.65),'F');pdf.setTextColor(255);pdf.setFont('helvetica','bold');pdf.setFontSize(L(7.3));pdf.text(q.label,X(14.5),Y(y+.95),{align:'center'});pdf.setDrawColor(0);pdf.setLineWidth(L(.28));for(const b of sh.bubbles.filter(b=>b.number===q.label))pdf.ellipse(X(b.x*94),Y(b.y*132),L(b.rx*94),L(b.ry*132),'S');}
 pdf.setTextColor(16,55,85);pdf.setFontSize(L(6));pdf.text('Bloco '+(index+1)+'/'+blocks,X(4),Y(130));
 if(id){const qr=await qrImageV83('MCSU118:'+id+':'+index,{errorCorrectionLevel:'M',margin:4,width:512});pdf.addImage(qr,'PNG',X(72),Y(110),L(18),L(18));}else{pdf.text('PRÉVIA — SEM QR VÁLIDO',X(49),Y(130),{align:'center'});}
}
