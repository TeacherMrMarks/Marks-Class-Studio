import {jsPDF} from 'jspdf';
import {getDocument,GlobalWorkerOptions} from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
GlobalWorkerOptions.workerSrc=pdfWorkerUrl;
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
function avatarKind213(m,a){if(m.avatarMode213==='neutral')return 'avatarNeutral';if(a.avatar213==='male')return 'avatar';if(a.avatar213==='female')return 'avatarFemale';if(a.avatar213==='neutral')return 'avatarNeutral';const n=String(a.name||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().split(/\s+/)[0];const female='ana maria deisy dyulha helen hingrid isabela isabella mariana milena naiara pamela sandy suzana vaniele julia beatriz laura vitoria leticia gabriela camila alice catarina betina livia isabel sofia'.split(' '),male='adeson andrey diogo felicio franciedson gabriel guilherme kaua kenedy luis pedro rafael victor wenderson joao jose lucas matheus davi luiz miguel arthur bruno carlos'.split(' ');return female.includes(n)?'avatarFemale':male.includes(n)?'avatar':'avatarNeutral';}
 function mapName213(m,a){return !a?'Vazia':m.icon186==='topdesk'?a.name.trim().split(/\s+/).slice(0,2).join(' '):a.name;}
 function mapArt187(kind,color='neutral'){
 const ink=color==='blue'?'#2766a5':color==='pink'?'#a64e79':'#526d84',soft=color==='blue'?'#b9dafa':color==='pink'?'#f2c8dc':'#cfdee8';
 const person=`<circle cx="24" cy="23" r="21" fill="${soft}"/><path d="M10 38v-5c0-8 6-11 14-11s14 3 14 11v5" fill="${ink}"/><path d="M20 24h8v6l-4 3-4-3z" fill="#d7a782"/><ellipse cx="24" cy="17" rx="9" ry="11" fill="#eac39f"/><path d="M15 18c-3-9 2-15 9-15 7 0 12 6 9 15l-3-8c-5 5-9 5-13 4z" fill="#384859"/><path d="M21 21q3 2 6 0" stroke="#a56555" fill="none" stroke-linecap="round"/><circle cx="20.5" cy="17.5" r=".9" fill="#384859"/><circle cx="27.5" cy="17.5" r=".9" fill="#384859"/>`;
 const desk=`<path d="M11 35v8m26-8v8" stroke="#69869d" stroke-width="3" stroke-linecap="round"/><rect x="4" y="25" width="40" height="13" rx="4" fill="#adc5d9" stroke="#6a8ca6" stroke-width="1.2"/><rect x="4" y="23" width="40" height="12" rx="4" fill="#e8f2fa" stroke="#91b2cc" stroke-width="1.2"/><path d="M9 27h30" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/><rect x="18" y="26" width="12" height="6" rx="1.5" fill="${soft}"/><path d="M24 26v6" stroke="${ink}" stroke-width=".7"/>`;
 const art={avatar:person,desk:'<rect x="14" y="4" width="20" height="26" rx="7" fill="'+soft+'" stroke="'+ink+'" stroke-width="1.3"/><path d="M18 9h12" stroke="#fff" stroke-width="2" stroke-linecap="round"/>'+desk,seated:person+desk,teacher:'<rect x="13" y="3" width="22" height="27" rx="7" fill="#7794ac"/><path d="M9 38v7m30-7v7" stroke="#9d744e" stroke-width="3" stroke-linecap="round"/><rect x="3" y="20" width="42" height="21" rx="4" fill="#c99a64" stroke="#a6794b"/><rect x="2" y="19" width="44" height="5" rx="2" fill="#eac99d"/><rect x="16" y="9" width="16" height="12" rx="2" fill="#4a657a"/><path d="M14 21h20" stroke="#e8eff4" stroke-width="2"/><rect x="6" y="15" width="7" height="4" rx="1" fill="#4387bd"/>',board:'<rect x="2" y="7" width="44" height="33" rx="4" fill="#8399aa"/><rect x="5" y="10" width="38" height="26" rx="2" fill="#fff"/><path d="M10 24l9-5m-4 7 13-8" stroke="#71afd8" stroke-width="1.7" stroke-linecap="round"/><path d="M27 38h7" stroke="#2b7bb8" stroke-width="2" stroke-linecap="round"/><path d="M36 38h5" stroke="#d56b77" stroke-width="2" stroke-linecap="round"/>',door:'<rect x="9" y="2" width="30" height="44" rx="3" fill="#946b46"/><rect x="12" y="5" width="24" height="40" rx="2" fill="#e5bb86"/><rect x="17" y="10" width="14" height="17" rx="2" fill="#d8ecfc" stroke="#aa8a65"/><path d="M19 23l10-10" stroke="#fff" stroke-width="2"/><circle cx="17" cy="33" r="2" fill="#6b7780"/>',lock:'<rect x="12" y="21" width="24" height="20" rx="5" fill="#c3d3e1" stroke="#526e84" stroke-width="2"/><path d="M17 21v-7a7 7 0 0 1 14 0v7" fill="none" stroke="#526e84" stroke-width="3"/><circle cx="24" cy="30" r="2" fill="#526e84"/>',unlock:'<rect x="12" y="21" width="24" height="20" rx="5" fill="#e2eef6" stroke="#526e84" stroke-width="2"/><path d="M17 21v-7a7 7 0 0 1 14 0" fill="none" stroke="#526e84" stroke-width="3"/>'};
 art.avatarFemale=`<circle cx="24" cy="23" r="21" fill="${soft}"/><path d="M12 31V17C12 7 17 3 24 3s12 4 12 14v14z" fill="#384859"/><path d="M9 40v-5c0-8 7-12 15-12s15 4 15 12v5" fill="${ink}"/><ellipse cx="24" cy="18" rx="9" ry="11" fill="#eac39f"/><path d="M14 17Q16 2 26 5Q35 8 34 18L28 11Q22 16 14 17" fill="#384859"/><circle cx="20" cy="18" r="1" fill="#384859"/><circle cx="28" cy="18" r="1" fill="#384859"/>`;art.avatarNeutral=`<circle cx="24" cy="24" r="22" fill="${soft}"/><circle cx="24" cy="16" r="9" fill="${ink}"/><path d="M9 39v-5c0-8 6-12 15-12s15 4 15 12v5" fill="${ink}"/>`;art.topdesk='<rect x="3" y="2" width="42" height="23" fill="#fff" stroke="#344740" stroke-width="1.3"/><path d="M15 23L10 29Q8 41 21 45H27Q40 41 38 29L33 23" fill="none" stroke="#344740" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="32" r="8" fill="#344740" stroke="#fff" stroke-width="1"/>';
 return '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48" aria-hidden="true">'+(art[kind]||person)+'</svg>';
}
async function mapPng187(kind,color){
 const img=new Image(),url=URL.createObjectURL(new Blob([mapArt187(kind,color)],{type:'image/svg+xml'}));
 try{await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(Error('Não foi possível renderizar o ícone do mapa.'));img.src=url;});const c=document.createElement('canvas');c.width=c.height=144;c.getContext('2d').drawImage(img,0,0,144,144);return c.toDataURL('image/png');}finally{URL.revokeObjectURL(url);}
}
async function mapPdf181(m){
 if(!m||!Array.isArray(m.seats)||m.seats.length>600||!['3','4','5','pairs'].includes(m.layout)||typeof m.name!=='string'||typeof m.className!=='string')throw Error('Mapa inválido.');
 let last=m.seats.length;while(last&&m.seats[last-1]===null)last--;m={...m,seats:m.seats.slice(0,last)};
 const portrait=m.orientation186==='portrait',pw=portrait?210:297,ph=portrait?297:210,inner=pw-20;const doc=new jsPDF({unit:'mm',format:'a4',orientation:portrait?'portrait':'landscape'}),cols=m.layout==='pairs'?6:Number(m.layout),gap=portrait?2.7:3.5,pairGap=m.layout==='pairs'?4:0,w=(inner-(cols-1)*gap-2*pairGap)/cols;
 const mode=['classic','avatar','desk','seated','topdesk'].includes(m.icon186)?m.icon186:'desk',icons={};for(const k of ['teacher','board','door'])icons[k]=await mapPng187(k,'neutral');if(mode!=='classic')for(const k of (mode==='avatar'?['avatar','avatarFemale','avatarNeutral']:[mode]))for(const c of ['blue','pink','neutral'])icons[k+':'+c]=await mapPng187(k,c);
 const font=(size,color,bold=false)=>doc.setFont('helvetica',bold?'bold':'normal').setFontSize(size).setTextColor(color);
 const palette=['#dbeafe','#dcfce7','#ede9fe','#fef3c7','#cffafe','#fce7f3'];const counts=Array.from({length:cols},(_,i)=>m.seats.reduce((n,a,j)=>n+(a&&j%cols===i?1:0),0));const xAt=i=>10+i*(w+gap)+Math.floor(i/2)*pairGap;const color=(a,i)=>!a?'#ffffff':m.theme182==='row'?palette[i]:m.theme182==='uniform'?'#e0ecfa':m.theme182==='economy'?'#ffffff':({blue:'#dbeafe',pink:'#fce7f3'})[a.color]||'#edf2f5';doc.setProperties({title:m.className+' — '+m.name});let y=0;const identity=m.identity198||{};let logo=null;try{if(typeof identity.logo==='string'&&(/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(identity.logo)||identity.logo==='/school-logo-map198.png')){const im=new Image();await new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=reject;im.src=identity.logo;});const cv=document.createElement('canvas');const scale=Math.min(1,350/Math.max(im.naturalWidth,im.naturalHeight));cv.width=Math.max(1,Math.round(im.naturalWidth*scale));cv.height=Math.max(1,Math.round(im.naturalHeight*scale));cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);logo={data:cv.toDataURL('image/png'),w:cv.width,h:cv.height};}}catch{};
 function header(){font(12,'#183c5c',true);const school=String(identity.school||'').slice(0,160),schoolLines=doc.splitTextToSize(school,inner-40);const schoolH=Math.max(5,schoolLines.length*4.6);if(school)doc.text(schoolLines,pw/2,12,{align:'center'});if(logo){const z=Math.min(17/logo.w,17/logo.h);doc.addImage(logo.data,'PNG',10,9,logo.w*z,logo.h*z);}font(13,'#183c5c',true).text('MAPA DE SALAS',pw/2,12+schoolH,{align:'center'});font(15,'#183c5c',true);const title=doc.splitTextToSize(m.className+' — '+m.name,inner-7);doc.text(title,pw/2,18+schoolH,{align:'center'});let top=20+schoolH+title.length*5;if(m.coordinator198){font(10,'#183c5c',true);const lines=doc.splitTextToSize('Professor coordenador: '+String(m.coordinator198).slice(0,160),inner-4);doc.text(lines,pw/2,top,{align:'center'});top+=lines.length*4.4;}font(10,'#536e81').text(m.seats.filter(Boolean).length+' alunos · '+(m.layout==='pairs'?'Duplas · 3 grupos':m.layout+' filas'),pw/2,top,{align:'center'});top+=5;for(const [label,x,width] of [['Mesa do professor',10,inner*.22],['QUADRO BRANCO',10+inner*.22+3,inner*.56-6],['Porta',10+inner*.78,inner*.22]]){doc.setFillColor(label==='QUADRO BRANCO'?'#ffffff':'#f0e1c5').setDrawColor('#819aa6').roundedRect(x,top,width,12,1.5,1.5,'FD');const k=label==='QUADRO BRANCO'?'board':label==='Porta'?'door':'teacher';doc.addImage(icons[k],'PNG',x+2,top+2,8,8);font(9,'#294f60',true).text(label,x+(width+8)/2,top+7.5,{align:'center'});}y=top+14;for(let i=0;i<cols;i++){doc.setFillColor(m.theme182==='economy'?'#ffffff':palette[i]).setDrawColor('#95b0bf').roundedRect(xAt(i),y,w,7,1,1,'FD');font(9,'#183c5c',true).text((m.layout==='pairs'?'Dupla '+(Math.floor(i/2)+1)+'/'+(i%2+1):'Fila '+(i+1))+' · '+counts[i],xAt(i)+w/2,y+4.7,{align:'center'});}y+=9;}
 header();const rows=Math.max(1,Math.ceil(m.seats.length/cols)),rowGap=Math.min(portrait?3.2:2.8,45/rows),h=(ph-15-y-(rows-1)*rowGap)/rows;if(h<7)throw Error('Mapa muito denso para uma folha A4. Escolha outra orientação ou disposição.');
 for(let start=0;start<m.seats.length;start+=cols){m.seats.slice(start,start+cols).forEach((a,i)=>{if(a===null)return;if(!a||typeof a.name!=='string'||a.name.length>180)throw Error('Carteira inválida.');const x=xAt(i),name=mapName213(m,a),numH=Math.min(3.2,h*.15),iconSize=a&&mode!=='classic'?(mode==='topdesk'?Math.min(h-numH-2,w*.91):Math.min(12,h*.34,w*.52)):0,avail=mode==='topdesk'&&a?iconSize*.78:w-3,available=mode==='topdesk'&&a?iconSize*.24:h-numH-iconSize-2;let fs=Math.min(10.5,h*.9),lines=[];for(let iter=0;iter<100;iter++){font(fs,'#163c52',true);lines=[];for(const word of name.split(/\s+/)){const last=lines[lines.length-1];if(last&&doc.getTextWidth(last+' '+word)<=avail)lines[lines.length-1]+=' '+word;else lines.push(word);}if(lines.every(l=>doc.getTextWidth(l)<=avail)&&lines.length*fs*.3528*1.12<=available)break;fs*=.94;}doc.setFillColor(color(a,i)).setDrawColor(m.theme182==='economy'?'#9ba9b2':m.theme182==='row'?['#75a9e1','#72b998','#aa91d4','#d8b16a','#70bcc7','#d897b4'][i]:m.theme182==='uniform'?'#8fb1d3':a?.color==='pink'?'#d89ab8':a?.color==='blue'?'#78a9df':'#95b0bf').roundedRect(x,y,w,h,Math.min(1.8,h*.2),Math.min(1.8,h*.2),'FD');font(Math.min(7,h*.8),'#536e81').text(String(start+i+1),x+1,y+numH*.8);const c=(m.theme182||'individual')==='individual'&&['blue','pink'].includes(a?.color)?a.color:'neutral',kind=mode==='avatar'&&a?avatarKind213(m,a):mode;const lineH=fs*.3528*1.12,block=lines.length*lineH,top=y+numH+Math.max(0,(h-numH-iconSize-block-1)/2);const iconTop=mode==='topdesk'&&a?y+numH+(h-numH-iconSize)/2:top;if(iconSize)doc.addImage(icons[kind+':'+c],'PNG',x+(w-iconSize)/2,iconTop,iconSize,iconSize);font(fs,'#163c52',true).text(lines,x+w/2,(mode==='topdesk'&&a?iconTop+iconSize*.07:top+iconSize+(.5*!!iconSize))+fs*.3528*.85,{align:'center',lineHeightFactor:1.12});});y+=h+rowGap;}

 return doc.output('blob');
}
window.addEventListener('message',async e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='mks-map-pdf181')return;const type='mks-map-done181';try{const blob=await mapPdf181(e.data.data);let preview='';if(e.data.preview213){try{const pdf=await getDocument({data:new Uint8Array(await blob.arrayBuffer()),isEvalSupported:false}).promise;try{const page=await pdf.getPage(1),viewport=page.getViewport({scale:1.7}),canvas=document.createElement('canvas');canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise;preview=canvas.toDataURL('image/png');}finally{await pdf.destroy();}}catch(err){console.warn('Prévia do mapa:',err);}}parent.postMessage({type,blob,preview},location.origin);}catch(err){parent.postMessage({type,error:err.message},location.origin);}});
