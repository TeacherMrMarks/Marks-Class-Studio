// Compatibility for managed Chromebooks on older Chromium releases.
// Only install the missing standard method. Never alter cookies, credentials or storage.
export function ensureAbortTimeoutV261():boolean {
 if(typeof AbortSignal==='undefined'||typeof AbortController==='undefined')return false;
 if(typeof AbortSignal.timeout==='function')return true;
 try {
  Object.defineProperty(AbortSignal,'timeout',{configurable:true,writable:true,value:(ms:number)=>{
   if(!Number.isFinite(ms)||ms<0)throw new RangeError('Tempo inválido');
   const controller=new AbortController();
   setTimeout(()=>controller.abort(new DOMException('Tempo de resposta esgotado','TimeoutError')),ms);
   return controller.signal;
  }});
  return typeof AbortSignal.timeout==='function';
 }catch{return false;}
}
ensureAbortTimeoutV261();
