import {PDFDocument} from './vendor266/pdf-lib.js';
export type Original266={name:string;format:'pdf'|'docx';base64:string;pdfBase64?:string;folder:string;pages:number};
export const folderDefaults266=['Língua Inglesa','Projeto de Vida','Atividades Adaptadas'];
export const maxOriginal266=15*1024*1024;
export function folders266(values:unknown):string[]{return [...new Set([...folderDefaults266,...(Array.isArray(values)?values.filter((x):x is string=>typeof x==='string'&&!!x.trim()&&x.length<=100):[])])];}
export function bytes266(s:string){const raw=atob(s);const b=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)b[i]=raw.charCodeAt(i);return b;}
export function encode266(b:Uint8Array){let raw='';for(let i=0;i<b.length;i+=32768)raw+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(raw);}
export function validOriginal266(raw:unknown):raw is Original266{
 const x=raw as Original266;if(!x||!['pdf','docx'].includes(x.format)||typeof x.name!=='string'||!x.name||x.name.length>255||typeof x.folder!=='string'||!x.folder||x.folder.length>100||typeof x.base64!=='string'||!x.base64||x.base64.length>Math.ceil(maxOriginal266/3)*4||!Number.isSafeInteger(x.pages)||x.pages<0||x.pages>10000)return false;
 if(x.format==='pdf'&&x.pages<1)return false;
 if(x.pdfBase64!==undefined&&(typeof x.pdfBase64!=='string'||x.pdfBase64.length>Math.ceil(maxOriginal266/3)*4))return false;
 return true;
}
export function pdfBytes266(x:Original266){const s=x.format==='pdf'?x.base64:x.pdfBase64;if(!s)throw Error('Este Word ainda não tem cópia PDF. Abra o original no Word e associe o PDF para imprimir/projetar.');return bytes266(s);}
export async function pdfPages266(bytes:Uint8Array){const pdf=await PDFDocument.load(bytes);if(!pdf.getPageCount())throw Error('PDF sem páginas.');return pdf.getPageCount();}
export async function mergePdfs266(parts:Uint8Array[]){const output=await PDFDocument.create();for(const bytes of parts){const doc=await PDFDocument.load(bytes);for(const page of await output.copyPages(doc,doc.getPageIndices()))output.addPage(page);}const bytes=await output.save();return {bytes,count:output.getPageCount()};}
export function originalBlob266(x:Original266){return new Blob([bytes266(x.base64)],{type:x.format==='pdf'?'application/pdf':'application/vnd.openxmlformats-officedocument.wordprocessingml.document'});}
export function suggestFolder266(content:string){const s=content.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();if(/projeto\s+de\s+vida/.test(s)&&!/(lingua\s+inglesa|\benglish\b)/.test(s))return 'Projeto de Vida';if(/lingua\s+inglesa|\benglish\b|\bingles\b/.test(s)&&!/projeto\s+de\s+vida/.test(s))return 'Língua Inglesa';return '';}
