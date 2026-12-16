import type {jsPDF} from 'jspdf';
export function rosterTitle233(name:string,year?:number):string;
export function rosterFilename233(name:string,year?:number):string;
export function makeRoster233(data:{className:string;students:{name:string}[];profile?:{school?:string;teacher?:string;subject?:string;logoDataUrl?:string;turn?:string};year?:number}):jsPDF;
