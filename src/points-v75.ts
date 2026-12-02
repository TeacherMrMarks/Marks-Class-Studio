export function parsePointsV75(raw:string):number|undefined{const s=raw.trim().replace(',','.');if(!s||!/^\d+(?:\.\d{1,2})?$/.test(s))return undefined;const n=Number(s);return Number.isFinite(n)&&n>=0&&n<=10000?n:undefined;}
export function pointLabelV75(n?:number){return '('+(n===undefined?'_____':String(n).replace('.',','))+' pt)';}
