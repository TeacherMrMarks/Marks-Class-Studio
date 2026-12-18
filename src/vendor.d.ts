declare module 'html2canvas' {
  type Options = { scale?: number; useCORS?: boolean; backgroundColor?: string | null };
  export default function html2canvas(element: HTMLElement, options?: Options): Promise<HTMLCanvasElement>;
}
declare module 'jspdf' {
  export class jsPDF {
    constructor(orientation?: string, unit?: string, format?: string);
    addImage(imageData: string, format: string, x: number, y: number, width: number, height: number): void;
    setPage(page:number):jsPDF;
    setFillColor(r:number,g:number,b:number):jsPDF;
    rect(x:number,y:number,w:number,h:number,style:string):jsPDF;
    addPage(format?: string, orientation?: string): void;
    setFontSize(size:number):jsPDF;
    text(text:string,x:number,y:number,options?:{align?:'left'|'center'|'right'|'justify'}):jsPDF;
    setDrawColor(r:number,g?:number,b?:number):jsPDF;
    setTextColor(r:number,g?:number,b?:number):jsPDF;
    setLineWidth(w:number):jsPDF;
    setLineDashPattern(pattern:number[],phase:number):jsPDF;
    roundedRect(x:number,y:number,w:number,h:number,rx:number,ry:number,style?:string):jsPDF;
    setFont(font:string,style?:string):jsPDF;
    splitTextToSize(text:string,maxWidth:number):string[];
    line(x1:number,y1:number,x2:number,y2:number):jsPDF;
    circle(x:number,y:number,r:number,style?:string):jsPDF;
    ellipse(x:number,y:number,rx:number,ry:number,style?:string):jsPDF;
    text(text:string[],x:number,y:number,options?:{align?:'left'|'center'|'right'|'justify'}):jsPDF;
    output(type: 'blob'): Blob;
  }
}
declare module 'mammoth' {
  const mammoth: {
    convertToHtml(input: { arrayBuffer: ArrayBuffer }, options?: unknown): Promise<{ value: string; messages: Array<{ type: string; message: string }> }>;
    images: { imgElement(fn: (image: { contentType: string; read(type: 'base64'): Promise<string> }) => Promise<{ src: string }>): unknown };
  };
  export default mammoth;
}
declare module 'pdfjs-dist' {
  export const GlobalWorkerOptions: { workerSrc: string };
  export function getDocument(options: { data: Uint8Array }): { promise: Promise<{ numPages: number; destroy():Promise<void>; getPage(pageNumber: number): Promise<{ getViewport(options:{scale:number}):{width:number;height:number}; getTextContent(): Promise<{ items: unknown[] }> }> }> };
}
declare module 'pdfjs-dist/build/pdf.worker.min.mjs?url' { const url:string; export default url; }
declare module '*.png?inline' { const dataUrl:string; export default dataUrl; }
declare module '@netlify/blobs' {
  type BlobEntry={key:string};
  type Store={setJSON(key:string,value:unknown):Promise<void>;get(key:string,options:{type:'json'}):Promise<any>;getMetadata(key:string,options?:{consistency:'strong'}):Promise<{etag:string|undefined;metadata:Record<string,unknown>}|null>;list(options?:{prefix?:string}):Promise<{blobs:BlobEntry[]}>;delete(key:string):Promise<void>};
  export function getStore(name:string|{name:string;consistency:'strong'}):Store;
}
declare const process:{env:Record<string,string|undefined>};
// Native Node SHA-256 in Netlify functions (also available without @types/node).
declare module 'node:crypto' {export function createHash(algorithm:string):{update(data:string,encoding?:string):{digest(encoding:'hex'):string}};}
