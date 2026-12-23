import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { PDFDocument, degrees, PDFName } from '../src/vendor266/pdf-lib.js';
import { encode266, bytes266, pdfPages266, mergePdfs266, suggestFolder266, folders266, validOriginal266, pdfBytes266 } from '../src/original-activities-v266.ts';

test('originals: preserve original bytes, original page sizes and orientations, with exactly one cover', async () => {
 const cover = await PDFDocument.create(); cover.addPage([595,842]).drawText('Capa');
 const first = await PDFDocument.create(); first.addPage([612,792]).drawText('Original 1'); const rotated = first.addPage([500,700]); rotated.setRotation(degrees(90)); rotated.drawText('Original 2');
 const second = await PDFDocument.create(); second.addPage([842,595]).drawText('Original 3');
 const a=await first.save(), b=await second.save(), c=await cover.save();
 const original={format:'pdf',name:'original.pdf',folder:'Língua Inglesa',pages:2,base64:encode266(a)};
 assert.ok(validOriginal266(original)); assert.deepEqual(bytes266(original.base64),a); assert.deepEqual(pdfBytes266(original),a);
 assert.equal(await pdfPages266(a),2);
 const result=await mergePdfs266([c,a,b]); assert.equal(result.count,4);
 const merged=await PDFDocument.load(result.bytes);
 assert.deepEqual(merged.getPages().map(p=>[p.getWidth(),p.getHeight(),p.getRotation().angle]),[[595,842,0],[612,792,0],[500,700,90],[842,595,0]]);
 const src=await PDFDocument.load(a);
 const stream=(doc,i)=>doc.context.lookup(doc.getPage(i).node.Contents().get(0)).getContents();
 assert.deepEqual(stream(src,0),stream(merged,1)); assert.deepEqual(stream(src,1),stream(merged,2));
 assert.deepEqual(bytes266(original.base64),a);
});
test('classification, custom folders and Word association',()=>{
 assert.equal(suggestFolder266('Estudos Independentes — Língua Inglesa'),'Língua Inglesa');
 assert.equal(suggestFolder266('Projeto de Vida'),'Projeto de Vida');
 assert.equal(suggestFolder266('Projeto de Vida e English'),'');
 assert.deepEqual(folders266(['Projeto de Vida','Pasta nova']),['Língua Inglesa','Projeto de Vida','Atividades Adaptadas','Pasta nova']);
 const word={format:'docx',folder:'Pasta nova',name:'original.docx',base64:'AA==',pages:0};
 assert.ok(validOriginal266(word)); assert.throws(()=>pdfBytes266(word),/associe o PDF/);
});
test('remote permits navigation tabs and bilingual close, not destructive actions or hidden buttons',()=>{
 const src=fs.readFileSync(new URL('../public/remote-context-v237.js',import.meta.url),'utf8');
 const code=src.slice(src.indexOf('function cleanNavLabel266'),src.indexOf('async function escape266'));
 const d={contains:()=>true};const ctx={norm:s=>s.trim(),labelOf:b=>b.textContent,safe246:b=>!b.hidden&&!/excluir|salvar/i.test(b.textContent)};
 vm.createContext(ctx);vm.runInContext(code,ctx);
 const button=(name,hidden=false)=>({textContent:name,hidden,matches:s=>s==='.shortcut170',closest:s=>s==='dialog'?d:{}});
 for(const l of ['‹ Voltar','× Close','Fechar ×','Turma','Convidados','Ajustes','Áudio','Histórico','Meus bingos'])assert.equal(ctx.dialogNav266(button(l),d),true,l);
 assert.equal(ctx.dialogNav266(button('Excluir turma'),d),false);
 assert.equal(ctx.dialogNav266(button('Voltar',true),d),false);
 assert.match(src,/if\(c\.text==='\\x1b'\)\{await escape266\(d\);return;\}/);
 assert.match(src,/if\(d\)\{if\(d\.matches[\s\S]*?await safeClose\(d\);return;\}/);
});
