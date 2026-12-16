import {jsPDF} from 'jspdf';
import schoolLogo from './logo-ione-v3.png?inline';
export function rosterTitle233(name,year=new Date().getFullYear()){
 const clean=String(name||'Turma').trim();return 'Lista da Turma '+clean+' / '+year;
}
export function rosterFilename233(name,year){return rosterTitle233(name,year).replace(/[\\/:*?"<>|\x00-\x1f]/g,'-').replace(/\s*-\s*/g,' - ').trim()+'.pdf';}
export function makeRoster233({className,students,profile={},year=new Date().getFullYear()}){
 if(!Array.isArray(students)||students.length>500)throw Error('Lista de alunos inválida.');
 const doc=new jsPDF({unit:'mm',format:'a4',orientation:'portrait'}),title=rosterTitle233(className,year),navy='#153950',line='#244451',m=9,right=201,w=192;
 doc.setProperties({title});doc.setTextColor(navy);
 const logo=profile.logoDataUrl||schoolLogo;
 try{const p=doc.getImageProperties(logo),s=Math.min(42/p.width,13/p.height);doc.addImage(logo,p.fileType,105-p.width*s/2,7,p.width*s,p.height*s);}catch{const p=doc.getImageProperties(schoolLogo),s=Math.min(42/p.width,13/p.height);doc.addImage(schoolLogo,p.fileType,105-p.width*s/2,7,p.width*s,p.height*s);}
 const fit=(text,max,start=10)=>{doc.setFontSize(start);const width=doc.getTextWidth(text);if(width>max)doc.setFontSize(start*max/width);};
 const center=(text,y,max,start)=>{fit(text,max,start);doc.text(text,105,y,{align:'center'});};
 doc.setFont('helvetica','bold');center(String(profile.school||'ESCOLA ESTADUAL IONE SILVEIRA MENDES').toUpperCase(),25,w,11.5);
 doc.setDrawColor(navy).setLineWidth(.3).line(m,28,right,28);center(title.toUpperCase(),34,w,11.4);
 doc.setDrawColor(line).setLineWidth(.23).rect(m,38,w,17);
 const meta=(label,value,x,y,max)=>{doc.setFont('helvetica','normal');doc.setFontSize(9.2);doc.text(label,x,y);const dx=doc.getTextWidth(label)+1;doc.setFont('helvetica','bold');fit(String(value),max-dx,9.2);doc.text(String(value),x+dx,y);};
 const cls=String(className||'');const turno=profile.turn||(/\b(?:INT|EMTI|INTEGRAL)\b/i.test(cls)?'INTEGRAL':/\bNOT(?:URNO)?\b/i.test(cls)?'NOTURNO':'');
 meta('Turma:',cls+' - '+year,11,42.5,104);meta('Turno:',turno||'________________',118,42.5,81);
 meta('Professor:',profile.teacher||'________________',11,47.5,188);
 meta('Componente:',profile.subject||'________________',11,52.5,188);
 const xs=[m,17,38,135,right],top=55,head=6,rows=[...students].sort((a,b)=>String(a.name).localeCompare(String(b.name),'pt-BR',{sensitivity:'base'})),rh=Math.min(8,(283-top-head)/Math.max(1,rows.length));
 doc.setFillColor('#e9f2f8').rect(m,top,w,head,'F');doc.setFont('helvetica','bold').setFontSize(9.5);
 ['Nº','Código','Nome','Campo livre'].forEach((s,i)=>doc.text(s,xs[i]+1.3,top+4.1));
 rows.forEach((a,i)=>{const y=top+head+i*rh;if(i%2)doc.setFillColor('#d2eaf2').rect(m,y,w,rh,'F');doc.setFont('helvetica','normal');const font=Math.min(9.6,rh*2.1),name=String(a.name||'').toUpperCase();fit(String(i+1),xs[1]-xs[0]-2,font);doc.text(String(i+1),xs[1]-1.2,y+rh*.72,{align:'right'});fit(name,xs[3]-xs[2]-2.6,font);doc.text(name,xs[2]+1.3,y+rh*.72);doc.setLineWidth(.14).line(m,y,right,y);});
 const bottom=top+head+rows.length*rh;doc.setLineWidth(.14).line(m,top,right,top).line(m,bottom,right,bottom);xs.forEach(x=>doc.line(x,top,x,bottom));
 doc.setFont('helvetica','normal').setFontSize(8).text('Total: '+rows.length+' alunos',m,290).text('Pág. 1 de 1',right,290,{align:'right'});return doc;
}
