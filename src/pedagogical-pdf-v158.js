import {jsPDF} from 'jspdf';
// PDF text, not a screenshot. Fit words to cells using the actual font metrics.
function generate(d,title){const doc=new jsPDF({unit:'mm',format:'a4',orientation:'portrait'}),color=({blue:'#215a96',green:'#267552',purple:'#8053a0',mono:'#111111'})[d.theme]||'#215a96';const per=d.per,cols=per===4?2:1,rows=per===1?1:2,w=(190-(cols-1)*5)/cols,h=(277-(rows-1)*5)/rows,n=d.size;
 doc.setFont('helvetica','bold');
 function fit(text,x,y,width,height,start=12,min=8){let lines=[],size=start;for(;size>=min;size-=.5){doc.setFontSize(size);lines=doc.splitTextToSize(String(text),width-2);if(lines.length>1&&!/\s/.test(text)&&size>min&&doc.getTextWidth(String(text))*min/size<=width-2)continue;if(lines.length*size*.3528*1.15<=height-2&&lines.every(l=>doc.getTextWidth(l)<=width-1))break;}if(size<min)throw Error('Texto longo demais para a cartela. Escolha menos cartelas por folha ou reduza a expressão.');const lineH=size*.3528*1.15;doc.text(lines,x+width/2,y+(height-lines.length*lineH)/2+size*.3528,{align:'center',lineHeightFactor:1.15});}
 for(let index=0;index<d.cards.length;index++){if(index&&index%per===0)doc.addPage();const k=index%per,x=10+(k%cols)*(w+5),y=10+Math.floor(k/cols)*(h+5);doc.setDrawColor(color);doc.setTextColor(color);doc.setLineWidth(.45);doc.roundedRect(x,y,w,h,2,2);fit('MARKS CLASS STUDIO · BINGO',x+2,y+2,w-4,6,10,8);fit(title,x+2,y+8,w-4,14,13,8);const cellW=(w-8)/n,cellH=(h-35)/n;for(let j=0;j<n*n;j++){const cx=x+4+(j%n)*cellW,cy=y+23+Math.floor(j/n)*cellH;doc.setLineWidth(.22);doc.rect(cx,cy,cellW,cellH);const value=d.cards[index][j];fit(value===-1?'LIVRE':d.items[value].word,cx,cy,cellW,cellH,per===4?10:14,8);}fit('Cartela nº '+String(index+1).padStart(3,'0'),x+2,y+h-10,w-4,8,10,8);}
 return doc.output('blob');}
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='mks-bingo-pdf158')return;try{const blob=generate(e.data.data,e.data.title);parent.postMessage({type:'mks-bingo-done158',blob},location.origin);}catch(err){parent.postMessage({type:'mks-bingo-done158',error:err.message},location.origin);}});parent.postMessage({type:'mks-bingo-ready158'},location.origin);

// V163 — render the exact draw snapshot, keeping short teams together.
function teams163({groups,kind,className,identity={},when}){
 if(!Array.isArray(groups)||!groups.length||groups.some(g=>!Array.isArray(g)||!g.length||g.some(n=>typeof n!=='string')))throw Error('Sorteio inválido.');
 const doc=new jsPDF({unit:'mm',format:'a4'}),single=kind==='individual';
 const title=single?(identity.freeDraw?'Participantes sorteados':'Alunos sorteados'):'Equipes formadas',total=groups.reduce((n,g)=>n+g.length,0);
 doc.setProperties({title:title+' - '+className});
 const font=(size,color,bold=false)=>doc.setFont('helvetica',bold?'bold':'normal').setFontSize(size).setTextColor(color);
 let y,top,col,x;
 function page(){
  const blue='#154872',gold='#cd9539',school=identity.school||'MARKS CLASS STUDIO';
  doc.setDrawColor(blue).setLineWidth(.75).line(12,10,198,10);
  doc.setDrawColor(gold).setLineWidth(.75).line(86,10,124,10);
  let y0=19;
  if(identity.logo)try{
   const img=doc.getImageProperties(identity.logo),scale=Math.min(39/img.width,13/img.height);
   doc.addImage(identity.logo,'JPEG',105-img.width*scale/2,12,img.width*scale,img.height*scale,'school163');
   y0=30;
  }catch{}
  const lines=font(12,blue,true).splitTextToSize(school,182);
  doc.text(lines,105,y0,{align:'center'});y0+=lines.length*5;
  doc.setFillColor(blue).roundedRect(65,y0,80,9,2,2,'F');
  font(12,'#ffffff',true).text(title.toUpperCase(),105,y0+6,{align:'center'});
  doc.setDrawColor('#a9bdce').setLineWidth(.25).line(12,y0+4,62,y0+4).line(148,y0+4,198,y0+4);
  y0+=16;
  const meta=font(10,'#224561',true).splitTextToSize((identity.freeDraw?'Lista: ':'Turma: ')+className+(when?'    /    '+new Date(when).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):'')+(identity.teacher?'    /    Prof.: '+identity.teacher:''),138);
  doc.text(meta,12,y0);font(10,blue).text(total+' participante(s)',198,y0,{align:'right'});
  top=y0+meta.length*4.5+2;y=top;x=12;col=0;
 }
 function advance(){if(!col){col=1;x=108;y=top;}else{doc.addPage();page();}}
 page();
 groups.forEach((group,i)=>{
  const color=['#1b6395','#166c5d','#825716','#634991'][i%4];
  const heading=single?'Resultado':'Equipe '+String(i+1).padStart(2,'0');
  const entries=group.map(name=>{const lines=font(10,'#163955').splitTextToSize(name,75);return {lines,h:4+lines.length*4.25};});
  function header(cont){
   doc.setFillColor(color).roundedRect(x,y,90,9,1.5,1.5,'F');
   font(11,'#ffffff',true).text(heading+(cont?' (continuação)':''),x+3,y+6);
   font(9,'#ffffff').text(String(group.length),x+86,y+6,{align:'right'});y+=10;
  }
  const height=entries.reduce((sum,r)=>sum+r.h,10);
  if(y>top&&y+Math.min(height,278-top)>278)advance();
  header(false);
  entries.forEach(({lines,h},j)=>{
   if(y+h>278){advance();header(true);}
   if(j%2===0)doc.setFillColor('#edf4fa').rect(x,y,90,h,'F');
   font(9,color,true).text(String(j+1).padStart(2,'0'),x+2,y+5.5);
   font(10,'#17344e').text(lines,x+11,y+5.5,{lineHeightFactor:1.2});y+=h;
  });
  y+=5;
 });
 const pages=doc.getNumberOfPages();
 for(let i=1;i<=pages;i++){
  doc.setPage(i);doc.setDrawColor('#ccdae5').line(12,282,198,282);
  font(9,'#496781').text('Marks Class Studio',12,289).text(i+' / '+pages,198,289,{align:'right'});
 }
 return doc.output('blob');
}
window.addEventListener('message',e=>{
 if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='mks-teams-pdf159')return;
 const type='mks-teams-done159';
 try{parent.postMessage({type,blob:teams163(e.data.data)},location.origin);}
 catch(err){parent.postMessage({type,error:err.message},location.origin);}
});

// V181: vector PDF for seating maps; never include birthdays or other roster fields.
function mapPdf181(m){
 if(!m||!Array.isArray(m.seats)||m.seats.length>600||!['3','4','5','pairs'].includes(m.layout)||typeof m.name!=='string'||typeof m.className!=='string')throw Error('Mapa inválido.');
 const portrait=m.orientation186==='portrait',pw=portrait?210:297,ph=portrait?297:210,inner=pw-20;const doc=new jsPDF({unit:'mm',format:'a4',orientation:portrait?'portrait':'landscape'}),cols=m.layout==='pairs'?6:Number(m.layout),gap=portrait?2:3,pairGap=m.layout==='pairs'?4:0,w=(inner-(cols-1)*gap-2*pairGap)/cols;
 const font=(size,color,bold=false)=>doc.setFont('helvetica',bold?'bold':'normal').setFontSize(size).setTextColor(color);
 const palette=['#dbeafe','#dcfce7','#ede9fe','#fef3c7','#cffafe','#fce7f3'];const counts=Array.from({length:cols},(_,i)=>m.seats.reduce((n,a,j)=>n+(a&&j%cols===i?1:0),0));const xAt=i=>10+i*(w+gap)+Math.floor(i/2)*pairGap;const color=(a,i)=>!a?'#ffffff':m.theme182==='row'?palette[i]:m.theme182==='uniform'?'#e0ecfa':m.theme182==='economy'?'#ffffff':({blue:'#dbeafe',pink:'#fce7f3'})[a.color]||'#edf2f5';doc.setProperties({title:m.className+' — '+m.name});let y=0;
 function header(){font(15,'#183c5c',true);const title=doc.splitTextToSize(m.className+' — '+m.name,inner-7);doc.text(title,pw/2,13,{align:'center'});let top=15+title.length*5;font(10,'#536e81').text(m.seats.filter(Boolean).length+' alunos · '+(m.layout==='pairs'?'Duplas · 3 grupos':m.layout+' filas'),pw/2,top,{align:'center'});top+=5;for(const [label,x,width] of [['Mesa do professor',10,inner*.22],['QUADRO BRANCO',10+inner*.22+3,inner*.56-6],['Porta',10+inner*.78,inner*.22]]){doc.setFillColor(label==='QUADRO BRANCO'?'#ffffff':'#f0e1c5').setDrawColor('#819aa6').roundedRect(x,top,width,12,1.5,1.5,'FD');font(10,'#294f60',true).text(label,x+width/2,top+7.5,{align:'center'});}y=top+14;for(let i=0;i<cols;i++){doc.setFillColor(m.theme182==='economy'?'#ffffff':palette[i]).setDrawColor('#95b0bf').roundedRect(xAt(i),y,w,7,1,1,'FD');font(9,'#183c5c',true).text((m.layout==='pairs'?'Dupla '+(Math.floor(i/2)+1)+'/'+(i%2+1):'Fila '+(i+1))+' · '+counts[i],xAt(i)+w/2,y+4.7,{align:'center'});}y+=9;}
 header();const rows=Math.max(1,Math.ceil(m.seats.length/cols)),rowGap=Math.min(2.4,65/rows),h=(ph-15-y-(rows-1)*rowGap)/rows;
 for(let start=0;start<m.seats.length;start+=cols){m.seats.slice(start,start+cols).forEach((a,i)=>{if(a!==null&&(!a||typeof a.name!=='string'||a.name.length>180))throw Error('Carteira inválida.');const x=xAt(i),name=a?.name||'Vazia',numSize=Math.min(7,h*1.1),numH=Math.min(4,h*.26);let fs=Math.min(10,h*1.3),lines=[];for(let iter=0;iter<100;iter++){font(fs,'#163c52',true);lines=doc.splitTextToSize(name,w-3);if(lines.length*fs*.3528*1.13<=h-numH-.7||fs<=.7)break;fs*=.9;}doc.setFillColor(color(a,i)).setDrawColor(a?.color==='pink'?'#d89ab8':a?.color==='blue'?'#78a9df':'#95b0bf').roundedRect(x,y,w,h,Math.min(1.5,h*.2),Math.min(1.5,h*.2),'FD');font(numSize,'#536e81').text(String(start+i+1),x+1,y+numH*.8);font(fs,'#163c52',true).text(lines,x+w/2,y+numH+(h-numH-lines.length*fs*.3528*1.13)/2+fs*.3528*.8,{align:'center',lineHeightFactor:1.13});});y+=h+rowGap;}
 font(8,'#536e81').text('Marks Class Studio · Mapa de Salas',10,ph-7).text('1 / 1',pw-10,ph-7,{align:'right'});return doc.output('blob');
}
window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='mks-map-pdf181')return;const type='mks-map-done181';try{parent.postMessage({type,blob:mapPdf181(e.data.data)},location.origin);}catch(err){parent.postMessage({type,error:err.message},location.origin);}});
