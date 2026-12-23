import type {jsPDF} from 'jspdf';
import type {CoverMaterialV262} from './print-cover-v262';
export type CoverConfigV263={
 title:string;subtitle:string;school:string;student:string;grade:string;date:string;teacher:string;notes:string;
 logo:string;showLogo:boolean;showStudent:boolean;showGrade:boolean;showDate:boolean;showTeacher:boolean;showIndex:boolean;
};
export const defaultCoverV263=(teacher='',school='',logo=''):CoverConfigV263=>({
 title:'Materiais para impressão',subtitle:'',school,student:'',grade:'',date:'',teacher,notes:'',logo,
 showLogo:true,showStudent:true,showGrade:true,showDate:true,showTeacher:true,showIndex:true
});
const NAVY='#142d51',BLUE='#1d58b5',GRAY='#57697c',LINE='#d8e0ea';
const schoolAsset='/school-logo-map198.png';
const fail=()=>new Error('A capa deve ocupar somente uma página. Reduza o título, as orientações ou desmarque o índice de materiais. Nenhuma atividade foi alterada.');
// Vector-only cover, laid out and measured before adding any page to the PDF.
export async function renderCoverV263(pdf:jsPDF,items:CoverMaterialV262[],config:CoverConfigV263,only=false,estimated=false,measureOnly=false){
 const total=items.reduce((n,x)=>n+x.pages,0);
 if(!only&&(!total||total!==pdf.getNumberOfPages()))throw Error('Contagem real de páginas inconsistente.');
 const left=17,right=193,center=105,width=176,footer=279,summaryY=253,limit=246;
 const ops:(()=>void)[]=[];
 const font=(size:number,bold=false,color=NAVY)=>{pdf.setFont('helvetica',bold?'bold':'normal');pdf.setFontSize(size);pdf.setTextColor(color);};
 const split=(value:string,w:number,size:number,bold=false):string[]=>{
  font(size,bold);return value.trim()?value.split(/\r?\n/).flatMap(line=>line.trim()?pdf.splitTextToSize(line,w) as string[]:['']):[];
 };
 const text=(value:string|string[],x:number,y:number,size:number,bold=false,color=NAVY,align:'left'|'center'|'right'='left',lh=1.18)=>{
  ops.push(()=>{font(size,bold,color);pdf.text(value,x,y,{align,lineHeightFactor:lh});});
 };
 const rule=(y:number,x=left,x2=right)=>ops.push(()=>{pdf.setDrawColor(LINE);pdf.setLineWidth(.25);pdf.line(x,y,x2,y);});
 const box=(x:number,y:number,w:number,h:number,color:string)=>ops.push(()=>{pdf.setFillColor(color);pdf.roundedRect(x,y,w,h,2.5,2.5,'F');});
 const measure=(value:string,size:number,bold=false)=>{font(size,bold);return pdf.getTextWidth(value);};
 const img=async(src:string)=>{if(/^data:image\/(?:png|jpeg);base64,/i.test(src))return src;const response=await fetch(src);if(!response.ok)throw Error('Não foi possível carregar a logomarca da escola. Selecione novamente ou desmarque essa opção.');return new Uint8Array(await response.arrayBuffer());};
 let logo:string|Uint8Array|null=null;
 if(config.showLogo)try{logo=await img(config.logo||schoolAsset);}catch(e){throw Error('Logomarca indisponível. Selecione outra imagem ou desmarque a opção.');}
 ops.push(()=>{pdf.setFillColor(BLUE);pdf.rect(left,13,width,1.25,'F');});
 let y=20;
 if(logo){let props;try{props=pdf.getImageProperties(logo);}catch{throw Error('Logomarca inválida. Use PNG ou JPEG.');}
  const scale=Math.min(65/props.width,20/props.height),w=props.width*scale,h=props.height*scale,at=y;const data=logo;
  ops.push(()=>pdf.addImage(data,props.fileType,(210-w)/2,at,w,h,'cover-school-v263','FAST'));y+=h+5;
 }
 const school=split(config.school,width,11,true);
 if(school.length){text(school,center,y+3,11,true,NAVY,'center');y+=school.length*4.6+4;}
 rule(y);y+=9;
 const title=split(config.title,width,23,true);if(title.length>3)throw fail();
 if(title.length){text(title,center,y,23,true,NAVY,'center',1.13);y+=title.length*9.2+1;}
 const sub=split(config.subtitle,width,11);if(sub.length>3)throw fail();
 if(sub.length){text(sub,center,y,11,false,GRAY,'center');y+=sub.length*4.7;}
 y+=5;
 // Inline fields with a baseline in front of each label. Data remains right-aligned.
 const field=(label:string,value:string,x:number,w:number,yy:number,underlined=true)=>{
  const size=10.5,labelW=measure(label,size,true)+3;const avail=w-labelW-1;
  if(avail<9)throw fail();const lines=split(value,avail,size,false);
  if(lines.length>1)throw Error('O campo "'+label.replace(':','')+'" não cabe na linha. Encurte a informação da capa.');
  text(label,x,yy,size,true);if(value.trim())text(value,x+labelW,yy,size,false);
  if(underlined)rule(yy+1.6,x+labelW,x+w);
 };
 if(config.showStudent){field('Aluno(a):',config.student,left,width,y);y+=9;}
 if(config.showGrade||config.showDate){
  if(config.showGrade)field('Série/Turma:',config.grade,left,config.showDate?107:width,y);
  if(config.showDate)field('Data:',config.date||'____/____/________',137,56,y);
  y+=9;
 }
 if(config.showTeacher){field('Professor:',config.teacher,left,width,y,!config.teacher.trim());y+=9;}
 if(config.showStudent||config.showGrade||config.showDate||config.showTeacher){rule(y-3);y+=4;}
 const notes=split(config.notes,width-10,10.5);
 if(notes.length){const ht=notes.length*4.5+8;if(y+ht+8>limit)throw fail();text('Orientações e observações',left,y+2,14,true);y+=6;box(left,y,width,ht,'#f2f6fb');text(notes,left+5,y+5,10.5,false,NAVY,'left',1.22);y+=ht+8;}
 if(config.showIndex){text('Índice dos materiais',left,y,14,true);y+=8;text('MATERIAL',left,y,8,true,GRAY);text(estimated?'PÁGINAS ESTIMADAS':'PÁGINAS NO PDF',right,y,8,true,GRAY,'right');rule(y+2);y+=7;
  let offset=1;
  if(!items.length){text('Nenhum material selecionado.',left,y,10,false,GRAY);y+=6;}
  for(const [i,item] of items.entries()){
   const name=split(item.name,132,10.5,true),subline=split([item.subject,item.grade].filter(Boolean).join(' · '),132,9);
   const length=name.length*4.6+subline.length*4.1+4;
   if(y+length>limit)throw fail();
   text(String(i+1).padStart(2,'0'),left,y,10,true,BLUE);
   text(name,left+10,y,10.5,true);
   if(subline.length)text(subline,left+10,y+name.length*4.6,9,false,GRAY);
   const first=offset+1;offset+=item.pages;
   text(first===offset?String(first):first+'–'+offset,right,y,10,true,NAVY,'right');y+=length;rule(y-3);
  }
 }
 if(y>limit)throw fail();
 box(left,summaryY,width,20,'#f2f6fb');
 for(const [x,n,label] of [[22,items.length,'Materiais'],[81,total,estimated?'Páginas estimadas':'Páginas de atividades'],[145,total+1,estimated?'Total estimado':'Páginas com capa']] as const){text(String(n),x,summaryY+8,17,true,BLUE);text(label,x,summaryY+15,9,false,GRAY);}
 rule(footer);text('Marks Class Studio',left+8,285,9,true,GRAY);text(estimated?'Prévia da capa · valores estimados':'Capa de impressão',right,285,9,false,GRAY,'right');
 if(measureOnly)return 1;
 let mks:Uint8Array|null=null;try{const response=await fetch('/mks-v174-192.png');if(response.ok)mks=new Uint8Array(await response.arrayBuffer());}catch{}
 if(!only)pdf.addPage('a4','p');for(const paint of ops)paint();
 if(mks){try{pdf.addImage(mks,'PNG',left,281,6,6,'cover-mks-v263','FAST');}catch{}}
 if(!only)pdf.movePage(total+1,1);
 return 1;
}
