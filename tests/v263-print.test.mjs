import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import ts from 'typescript';import {jsPDF} from 'jspdf';import vm from 'node:vm';
const root=new URL('../',import.meta.url),read=p=>fs.readFileSync(new URL(p,root),'utf8');
const compile=src=>ts.transpileModule(src,{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const module=await import('data:text/javascript;base64,'+Buffer.from(compile(read('src/print-cover-v263.ts'))).toString('base64'));
const {renderCoverV263,defaultCoverV263}=module;
const png=fs.readFileSync(new URL('public/school-logo-map198.png',root));const logo='data:image/png;base64,'+png.toString('base64');
const config={...defaultCoverV263('Adeilson Marques','ESCOLA ESTADUAL IONE SILVEIRA MENDES',logo),title:'Reclassificação por Infrequência',subtitle:'Língua Inglesa · Ensino Médio',student:'José da Silva',grade:'1º Ano EMTI',notes:'Leia atentamente.\nEntregue no prazo.'};
const records=[{name:'Atividade A',grade:'1º Ano',subject:'Inglês',pages:2},{name:'Atividade B',grade:'2º Ano',subject:'Inglês',pages:1}];
test('single editable cover prepended; original pages, landscape orientation and count stay unchanged',async()=>{
 const prev=globalThis.fetch;globalThis.fetch=async()=>new Response(png);
 try{const pdf=new jsPDF();pdf.text('ORIGINAL 1',20,20);pdf.addPage('a4','l');pdf.text('ORIGINAL 2',20,20);pdf.addPage('a4','p');pdf.text('ORIGINAL 3',20,20);const before=pdf.internal.pages.slice(1).map(x=>x.join('\n'));
  assert.equal(await renderCoverV263(pdf,records,config),1);assert.equal(pdf.getNumberOfPages(),4);assert.deepEqual(pdf.internal.pages.slice(2).map(x=>x.join('\n')),before);
  pdf.setPage(3);assert.ok(pdf.internal.pageSize.getWidth()>pdf.internal.pageSize.getHeight());const cover=pdf.internal.pages[1].join('\n');for(const t of ['Aluno','Professor','Adeilson Marques','Índice','ORIGINAL']){if(t==='ORIGINAL')assert.ok(!cover.includes(t));else if(t!=='Índice')assert.ok(cover.includes(t));}
  assert.ok(pdf.output().includes('/Subtype /Image'));
 }finally{globalThis.fetch=prev;}
});
test('independent preview is exactly one page; optional logo/fields/index omitted',async()=>{
 const prev=globalThis.fetch;globalThis.fetch=async()=>new Response(png);
 try{const pdf=new jsPDF();const hidden={...config,showLogo:false,school:'',showStudent:false,showGrade:false,showDate:false,showTeacher:false,showIndex:false,notes:''};await renderCoverV263(pdf,records,hidden,true,true);
 assert.equal(pdf.getNumberOfPages(),1);const page=pdf.internal.pages[1].join('\n');for(const v of ['José da Silva','Adeilson Marques','Atividade A','Entregue no prazo'])assert.ok(!page.includes(v),v);
 }finally{globalThis.fetch=prev;}
});
test('oversized cover fails before adding a page, hiding index allows the same material count',async()=>{
 const prev=globalThis.fetch;globalThis.fetch=async()=>new Response(png);
 try{const pdf=new jsPDF();const many=Array.from({length:30},(_,i)=>({name:'Material muito longo '+i,grade:'Ensino Médio',subject:'Inglês',pages:1}));for(let i=1;i<many.length;i++)pdf.addPage();
 await assert.rejects(()=>renderCoverV263(pdf,many,config),/somente uma página/);assert.equal(pdf.getNumberOfPages(),30);await renderCoverV263(pdf,many,{...config,showIndex:false});assert.equal(pdf.getNumberOfPages(),31);
 }finally{globalThis.fetch=prev;}
});
test('cache fingerprint rejects changed source content and includes display context',async()=>{
 const src=read('src/main.ts'),code=src.slice(src.indexOf('async function printRenderKey263'),src.indexOf('async function canvasPng263'));const ctx={document:{documentElement:{className:'normal',getAttribute:()=>''},body:{className:'central'}},window:{devicePixelRatio:1,mksScope206:()=> 'account'},innerWidth:1280,innerHeight:720,crypto:globalThis.crypto,TextEncoder};vm.createContext(ctx);vm.runInContext(compile(code),ctx);const rows=[{id:'a',name:'A',subject:'inglês',grade:'1'}],source=[{html:'texto'}];const a=await ctx.printRenderKey263(rows,source),b=await ctx.printRenderKey263(rows,[{html:'texto'}]);assert.ok(a);assert.equal(a,b);assert.notEqual(a,await ctx.printRenderKey263(rows,[{html:'alterado'}]));ctx.innerWidth=900;assert.notEqual(a,await ctx.printRenderKey263(rows,source));
});
test('remote pairing popup remains accessible in Marks Connect and standalone mobile kept',()=>{
 const src=read('public/remote-v236.js');assert.match(src,/if\(!mobile&&document.getElementById\('connect244Menu'\)\)document.getElementById\('remote236Menu'\)\?\.remove/);assert.match(src,/!existing&&\(mobile\|\|!window.connect244\)/);assert.match(src,/window.mksRemote236=\{open,mount/);assert.match(read('public/connect-v244.js'),/remote\(\)\.open\(\)/);
});
test('real mount function keeps Marks Connect as sole desktop entry, with mobile entries unchanged',()=>{
 const source=read('public/remote-v236.js'),script=source.slice(source.indexOf('function mount(){'),source.indexOf('window.mksRemote236='));
 class El{constructor(tag,text=''){this.tagName=tag.toUpperCase();this.children=[];this._text=text||'';this.namespaceURI='http://www.w3.org/2000/svg';this.parent=null;}get textContent(){return this._text+this.children.map(x=>x.textContent).join('');}set textContent(t){this._text=t;this.children=[];}get lastElementChild(){return this.children.at(-1);}append(...items){for(const x of items){x.parent=this;this.children.push(x);}}setAttribute(k,v){this[k]=v;}insertBefore(x,b){x.parent=this;const i=this.children.indexOf(b);if(i<0)this.children.push(x);else this.children.splice(i,0,x);}remove(){if(this.parent)this.parent.children=this.parent.children.filter(x=>x!==this);}querySelector(tag){for(const x of this.children){if(x.tagName===tag.toUpperCase())return x;const found=x.querySelector(tag);if(found)return found;}return null;}cloneNode(){const x=new El(this.tagName,this._text);x.id=this.id;for(const y of this.children)x.append(y.cloneNode());return x;}}
 for(const mobile of [false,true]){const nav=new El('nav');let opened=0;const ctx={location:{search:''},URLSearchParams,isMobile:()=>mobile,open:()=>{},window:{},E:(tag,t)=>new El(tag,t),B:(_t,fn)=>{const b=new El('button');b.onclick=fn;return b;},document:{querySelector:()=>nav,createElementNS:(_ns,t)=>new El(t),getElementById:id=>nav.children.find(x=>x.id===id)}};vm.createContext(ctx);vm.runInContext(script,ctx);
 ctx.mount();assert.ok(ctx.document.getElementById('remote236Menu'));ctx.window.connect244={open:()=>opened++};ctx.mount();assert.equal(!!ctx.document.getElementById('remote236Menu'),mobile);const tile=ctx.document.getElementById('connect244Menu');assert.ok(tile);tile.onclick();assert.equal(opened,1);ctx.mount();assert.equal(nav.children.filter(x=>x.id==='connect244Menu').length,1);}
});
