// V57: never mistake HTML/login fallback for a successful API response.
export async function cloudJsonV57(response:Response,endpoint:string):Promise<any>{
 const name=endpoint.split('/').pop()?.split('?')[0]||endpoint;
 if(response.status===401||response.status===403)throw Error(`${name}: acesso não autorizado (${response.status}). Verifique a sessão.`);
 if(!response.ok)throw Error(`${name}: erro HTTP ${response.status}.`);
 const raw=await response.text();
 if(/^\s*</.test(raw)||/text\/html/i.test(response.headers.get('content-type')||''))throw Error(`${name}: servidor retornou HTML em vez de JSON. Confira a função publicada e a sessão.`);
 let j:any;try{j=JSON.parse(raw);}catch{throw Error(`${name}: resposta JSON inválida.`);}
 if(!j||typeof j!=='object'||j.ok!==true)throw Error(`${name}: confirmação ausente ou rejeitada.`);
 return j;
}
export async function cloudAckV57(response:Response,endpoint:string):Promise<boolean>{
 try{await cloudJsonV57(response,endpoint);return true;}catch{return false;}
}
