// Central only. Never store passwords or bypass owner authorization.
export class SessionStatus204 extends Error {
 constructor(public status:number,message:string){super(message);}
}
export function createSession204(d:{active:()=>boolean;online:()=>boolean;refreshBrowser:()=>Promise<unknown>;check:()=>Promise<void>;refreshServer:()=>Promise<void>;now:()=>number;fetch:(input:string,init?:RequestInit)=>Promise<Response>}){
 let reason='';let flight:Promise<boolean>|null=null, generation=0,lastFailure=-Infinity,lastSuccess=-Infinity;
 const status=(e:unknown)=>e instanceof SessionStatus204?e.status:0;
 function recover(force=false):Promise<boolean>{
  if(!d.active()||!d.online())return Promise.resolve(false);
  if(flight)return flight;
  if(!force&&d.now()-lastSuccess<45000)return Promise.resolve(true);
  if(d.now()-lastFailure<20000)return Promise.resolve(false);
  flight=(async()=>{
   try{
    // Confirm the real owner endpoint first. A managed browser may block the SDK
    // refresh request even while its same-origin session is still valid.
    try{await d.check();}catch(e){
     if(status(e)!==401||!d.active())throw e;
     // Recover only after a confirmed 401; never replay writes after ambiguous failure.
     try{await d.refreshBrowser();}catch{/* server verification decides */}
     if(!d.active())return false;
     try{await d.check();}catch(next){
      if(status(next)!==401||!d.active())throw next;
      await d.refreshServer();
      if(!d.active())return false;
      await d.check();
     }
    }
    if(!d.active())return false;
    reason="";generation++;lastSuccess=d.now();lastFailure=-Infinity;return true;
    }catch(e){
 const code=status(e)
 reason=code===401?'Sessão expirada. Entre novamente na mesma conta se a falha persistir.':code===403?'Acesso recusado. Confira a conta conectada.':code===200?'O servidor respondeu sem uma confirmação JSON válida. Confira o endereço publicado e a função account.':code?'Verificação da conta falhou (HTTP '+code+').':e instanceof Error&&/timeout|abort/i.test(e.name)?'Tempo de resposta da verificação esgotado.':e instanceof TypeError?'A rede ou o navegador bloqueou a verificação da conta (TypeError). Confira a conexão e tente novamente.':'Sem confirmação do servidor. Verifique a rede e tente novamente.'
 lastFailure=d.now();lastSuccess=-Infinity;return false;}
  })().finally(()=>{flight=null;});return flight;
 }
 async function request(input:string,init?:RequestInit){
  // Only use this wrapper for owner API calls whose authorization precedes mutations.
  // Request bodies in these callers are JSON strings; a 401 is never an ack.
  if(flight)await flight;
  if(!d.active())return new Response(null,{status:401});
  const previous=generation;
  const response=await d.fetch(input,init);
  if(response.status!==401||!d.active()||!d.online()||init?.signal?.aborted)return response;
  if(generation===previous&&!await recover(true))return response;
  if(!d.active()||init?.signal?.aborted)return response;
  // One replay only. Never retry 403, timeouts or other ambiguous writes here.
  const retried=await d.fetch(input,init);
  if(retried.status===401){lastFailure=d.now();lastSuccess=-Infinity;}
  return retried;
 }
 return {diagnostic:()=>reason,recover,request,wait:()=>flight??Promise.resolve(false),reset:()=>{lastFailure=-Infinity;lastSuccess=-Infinity;}};
}
