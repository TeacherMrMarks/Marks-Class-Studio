export interface AulaStep225 {kind:'activities'|'questions'|'keys'|'weekly';id:string;title:string;version:number;layout:'side'|'reverse'|'top'|'bottom';media:null|{kind:'audio'|'video';id:string;title:string}}
export interface AulaRecord225 {id:string;kind:'route'|'favorite'|'recent';title:string;updatedAt:string;deleted:boolean;steps:AulaStep225[]}
export function cleanAula225(value:unknown):AulaRecord225;
export function routeAula225(body:any,store:any):Promise<{rows:AulaRecord225[]}|{row:AulaRecord225}>;
