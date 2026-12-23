import type {jsPDF} from 'jspdf';
export type CoverMaterialV262={name:string;subject:string;grade:string;pages:number};
export async function addPrintCoverV262(pdf:jsPDF,items:CoverMaterialV262[],title:string,subtitle:string,teacher:string){
 const total=items.reduce((n,x)=>n+x.pages,0);if(total!==pdf.getNumberOfPages()||!total)throw Error('Contagem real de páginas inconsistente.');
 const navy='#142d51',blue='#1d58b5',gray='#57697c',line='#d8e0ea';
 const font=(size:number,bold=false,color=navy)=>{pdf.setFont('helvetica',bold?'bold':'normal');pdf.setFontSize(size);pdf.setTextColor(color);};
 const split=(value:string,width:number,size:number,bold=false):string[]=>{font(size,bold);return pdf.splitTextToSize(value,width) as string[];};
 const titleLines=split(title.trim()||'Materiais para impressão',174,25,true);
 // Long titles remain printable, but must not consume the whole index.
 if(titleLines.length>4)throw Error('Título da capa muito longo. Use até quatro linhas.');
 const subjects=[...new Set(items.map(x=>x.subject).filter(Boolean))],grades=[...new Set(items.map(x=>x.grade).filter(Boolean))];
 const metadata=subtitle.trim()||[subjects.length===1?subjects[0]:subjects.length?'Disciplinas diversas':'',grades.length===1?grades[0]:grades.length?'Séries diversas':''].filter(Boolean).join('  ·  ');
 const subLines=split(metadata,174,11);
 if(subLines.length>3)throw Error('Identificação da capa muito longa.');
 const firstStart=112+(titleLines.length-1)*10+Math.max(0,subLines.length-1)*5;
 const entries=items.map((x,i)=>({i,lines:split(x.name,132,11,true),sub:split([x.subject,x.grade].filter(Boolean).join(' · '),132,9),pages:x.pages}));
 // Split actual rows across as many index pages as needed, reserving the footer.
 const groups:{i:number;lines:string[];sub:string[];continued:boolean;pages:number}[][]=[[]];let y=firstStart;
 for(const e of entries){let lines=e.lines.slice(),sub=e.sub.slice(),continued=false;while(lines.length||sub.length){let available=Math.floor((246-y-5)/5);if(available<3){groups.push([]);y=65;available=Math.floor((246-y-5)/5);}
  const chunk=lines.splice(0,available),remaining=available-chunk.length,details=lines.length?[]:sub.splice(0,remaining);
  groups.at(-1)!.push({i:e.i,lines:chunk,sub:details,continued,pages:e.pages});y+=(chunk.length+details.length)*5+7;continued=true;
 }}
 const coverCount=groups.length;let offset=coverCount;const bounds=items.map(x=>{const start=offset+1;offset+=x.pages;return start===offset?String(start):start+'–'+offset;});
 let logo:Uint8Array|null=null;try{const response=await fetch('/mks-v174-192.png');if(response.ok)logo=new Uint8Array(await response.arrayBuffer());}catch{logo=null;}
 const rule=(yy:number)=>{pdf.setDrawColor(line);pdf.setLineWidth(.25);pdf.line(18,yy,192,yy);};
 for(const [g,group] of groups.entries()){
  pdf.addPage('a4','p');pdf.setFillColor(blue);pdf.rect(18,16,174,1.3,'F');
  if(logo)pdf.addImage(logo,'PNG',18,23,18,18);
  font(12,true);pdf.text('MARKS CLASS STUDIO',logo?40:18,29);font(10,false,gray);pdf.text('Central de Impressão',logo?40:18,35);rule(47);
  let at:number;
  if(g===0){font(25,true);pdf.text(titleLines,18,58,{lineHeightFactor:1.12});const base=58+(titleLines.length-1)*10;font(11,false,gray);pdf.text(subLines,18,base+8,{lineHeightFactor:1.1});const yy=base+23+Math.max(0,subLines.length-1)*5;font(9,true,gray);pdf.text('PROFESSOR',18,yy);pdf.text('DATA DE GERAÇÃO',192,yy,{align:'right'});font(11,true);pdf.text(split(teacher||'Professor',120,11,true)[0],18,yy+6);pdf.text(new Date().toLocaleDateString('pt-BR'),192,yy+6,{align:'right'});rule(yy+11);font(15,true);pdf.text('Índice dos materiais',18,yy+20);at=firstStart;}else{font(15,true);pdf.text('Índice dos materiais — continuação',18,56);at=65;}
  font(8,true,gray);pdf.text('MATERIAL',18,at-3);pdf.text('PÁGINAS NO PDF',192,at-3,{align:'right'});rule(at);
  for(const e of group){at+=5;font(10,true,blue);pdf.text(e.continued?'':String(e.i+1).padStart(2,'0'),18,at);font(11,true);if(e.lines.length)pdf.text(e.lines,30,at,{lineHeightFactor:1.28});if(e.sub.length){font(9,false,gray);pdf.text(e.sub,30,at+e.lines.length*5,{lineHeightFactor:1.55});}if(!e.continued){font(10,true);pdf.text(bounds[e.i],192,at,{align:'right'});}at+=(e.lines.length+e.sub.length)*5+2;rule(at-2);}
  if(g===coverCount-1){pdf.setFillColor('#f0f5fb');pdf.roundedRect(18,252,174,23,3,3,'F');for(const [x,n,label] of [[24,items.length,'Materiais'],[84,total,'Páginas de materiais'],[147,total+coverCount,'Páginas com capa']] as const){font(18,true,blue);pdf.text(String(n),x,262);font(9,false,gray);pdf.text(label,x,269);}}
  rule(280);font(9,false,gray);pdf.text('Marks Class Studio',18,286);pdf.text('Capa e índice · '+(g+1)+'/'+coverCount,192,286,{align:'right'});
 }
 // Move each appended index page in order without re-rendering any material.
 for(let i=0;i<coverCount;i++)pdf.movePage(total+i+1,i+1);
 return coverCount;
}
