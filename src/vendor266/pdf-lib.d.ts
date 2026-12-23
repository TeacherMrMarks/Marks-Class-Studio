export class PDFDocument {
 static create():Promise<PDFDocument>;
 static load(data:Uint8Array|ArrayBuffer|string,options?:{ignoreEncryption?:boolean}):Promise<PDFDocument>;
 getPageIndices():number[];
 getPageCount():number;
 copyPages(source:PDFDocument,indices:number[]):Promise<unknown[]>;
 addPage(page:unknown):unknown;
 save(options?:{useObjectStreams?:boolean}):Promise<Uint8Array>;
}
