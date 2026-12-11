export type PinRecord142={salt:string;hash:string;updatedAt:number};
export function validPin142(v:unknown):v is string;
export function makePin142(pin:string):Promise<PinRecord142>;
export function verifyPin142(pin:unknown,record:unknown):Promise<boolean>;
export function reservePinAttempt142(store:{setJSON(key:string,value:unknown,options:{onlyIfNew:true}):Promise<{modified:boolean}>},now?:number):Promise<boolean>;
