import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
import {jsPDF} from 'jspdf';
const root=new URL('../',import.meta.url);
const read=p=>fs.readFileSync(new URL(p,root),'utf8');
test('cover includes real page ranges; retains mixed orientation and order',async()=>{
 const compiled=ts.transpileModule(read('src/print-cover-v262.ts'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
 const {addPrintCoverV262}=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
 const originalFetch=globalThis.fetch;globalThis.fetch=async()=>new Response(fs.readFileSync(new URL('public/mks-v174-192.png',root)));
 try{const pdf=new jsPDF();pdf.text('ORIGINAL 1',20,20);pdf.addPage('a4','l');pdf.text('ORIGINAL 2',20,20);pdf.addPage();pdf.text('ORIGINAL 3',20,20);
 const items=[{name:'Primeiro material',grade:'1º Ano',subject:'Língua Inglesa',pages:2},{name:'Segundo material',grade:'2º Ano',subject:'Língua Inglesa',pages:1}];
 assert.equal(await addPrintCoverV262(pdf,items,'Reclassificação por Infrequência','','Adeilson Marques'),1);
 assert.equal(pdf.getNumberOfPages(),4);pdf.setPage(3);assert.ok(pdf.internal.pageSize.getWidth()>pdf.internal.pageSize.getHeight());
 const bytes=pdf.output();assert.ok(bytes.includes('ORIGINAL 1')&&bytes.includes('ORIGINAL 2')&&bytes.includes('ORIGINAL 3'));assert.ok(bytes.indexOf('MARKS CLASS STUDIO')<bytes.indexOf('ORIGINAL 1'));assert.ok(bytes.includes('/Subtype /Image'));
 const long=new jsPDF();const longItems=Array.from({length:55},(_,i)=>({name:'Material '+(i+1),grade:'Ensino Médio',subject:'Inglês',pages:1}));for(let i=0;i<longItems.length;i++){if(i)long.addPage();long.text('ORIGINAL '+(i+1),20,20);}
 const count=await addPrintCoverV262(long,longItems,'Materiais','','Adeilson Marques');assert.ok(count>1);assert.equal(long.getNumberOfPages(),count+55);
 }finally{globalThis.fetch=originalFetch;}
});
test('local native picker preserves hierarchy, does not read media bytes, keeps files distinct',async()=>{
 const audio=new File(['audio bytes'],'example.mp3',{type:'audio/mpeg'}),video=new File(['video bytes'],'example.mp4',{type:'video/mp4'});
 const file=(f)=>({kind:'file',name:f.name,getFile:async()=>f});
 const dir=(name,items)=>({kind:'directory',name,async *values(){yield* items;}});
 const device=dir('Computer',[dir('Music',[dir('Gospel',[file(audio)]),dir('Empty',[])]),dir('Videos',[file(video)]),file(new File(['x'],'notes.txt'))]);
 const context={window:{showDirectoryPicker:async({mode})=>{assert.equal(mode,'read');return device;}},document:{},console,File,fetch:()=>{throw Error('Unexpected network');}};
 vm.runInNewContext(read('public/local-media-v262.js'),context);
 const aud=context.window.mksLocal262.create('audio');
 await aud.choose(()=>{},e=>{throw e});
 assert.equal(aud.folders.length,5);assert.equal(aud.tracks.length,1);assert.equal(aud.tracks.find(x=>x.name==='example.mp3').blob,audio);
 aud.current=['Computer','Music','Gospel'];assert.equal(aud.rows().length,1);
 const vid=context.window.mksLocal262.create('video');await vid.choose(()=>{},e=>{throw e});assert.equal(vid.tracks.length,1);assert.equal(vid.tracks[0].blob,video);assert.notEqual(vid.tracks[0].id,aud.tracks[0].id);
 aud.clear();assert.equal(aud.tracks.length,0);assert.equal(vid.tracks.length,1);
});
test('directory input fallback preserves relative paths without copying files',async()=>{
 const f=new File(['wav'],'sound.wav',{type:'audio/wav'});Object.defineProperty(f,'webkitRelativePath',{value:'Root/Sub/sound.wav'});let input;
 const document={createElement:()=>input={style:{},setAttribute(k,v){this[k]=v},addEventListener(){},remove(){this.removed=true},click(){this.files=[f];this.onchange();}},body:{append(){}}};
 const ctx={window:{},document,console};vm.runInNewContext(read('public/local-media-v262.js'),ctx);
 const lib=ctx.window.mksLocal262.create('audio');let done=false;await lib.choose(()=>done=true,e=>{throw e});assert.ok(done&&input.removed);assert.equal(input.webkitdirectory,'');assert.equal(lib.tracks[0].blob,f);assert.equal(lib.tracks[0].folder.join('/'),'Root/Sub');
});
test('local files stay out of cloud write paths and DJ local settings',()=>{
 const audio=read('public/audio-v182.js'),video=read('public/video-v206.js'),dj=read('public/dj-v254.js');
 assert.match(audio,/if\(t.device262\)\{Object.assign\(t,patch\);paintPlayer\(\);return;\}/);
 assert.match(video,/async function play\(t\).*?const b=t.device262\?t.blob:await getMedia/s);
 assert.match(dj,/const blob=t.device262\?t.blob:await window.mksAudio182.djBlob254/);
 assert.match(dj,/pads:settings.pads.filter\(id=>!localPads262.has\(id\)\)/);
 assert.match(dj,/fullBefore262=\{x:r.left,y:r.top\}/);
 assert.match(dj,/position\(d,fullBefore262.x,fullBefore262.y\)/);
});
test('DJ maximize and restore clears drag offsets, then restores position on repeated clicks',()=>{
 const js=read('public/dj-v254.js');
 const piece=(start,end)=>js.slice(js.indexOf('function '+start+'('),js.indexOf('function '+end+'('));
 const positions=new Map([['left','90px'],['top','65px'],['right','auto'],['bottom','auto']]);const classes=new Set();
 const panel={open:true,hidden:false,scrollTop:0,classList:{contains:x=>classes.has(x),add:x=>classes.add(x),remove:x=>classes.delete(x)},style:{get left(){return positions.get('left')||''},removeProperty:x=>positions.delete(x),setProperty:(k,v)=>positions.set(k,v)},getBoundingClientRect:()=>classes.has('dj254-full')?{left:0,top:0,width:1200,height:800}:{left:parseFloat(positions.get('left'))||0,top:parseFloat(positions.get('top'))||0,width:700,height:450}};
 const b={setAttribute(k,v){this[k]=v}};const ctx={dialog:panel,mini:null,fullBefore262:null,fullButton262:b,innerWidth:1200,innerHeight:800};vm.createContext(ctx);
 vm.runInContext(piece('position','drag')+piece('toggleFull262','close'),ctx);
 for(let i=0;i<3;i++){ctx.toggleFull262();assert.ok(classes.has('dj254-full'));assert.equal(positions.has('left'),false);assert.equal(b['aria-label'],'Restaurar painel flutuante');ctx.toggleFull262();assert.equal(classes.has('dj254-full'),false);assert.equal(positions.get('left'),'90px');assert.equal(positions.get('top'),'65px');assert.equal(b['aria-pressed'],'false');}
});
