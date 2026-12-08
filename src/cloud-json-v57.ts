// V57: never mistake HTML/login fallback for a successful API response.
export async function cloudJsonV57(response:Response,endpoint:string):Promise<any>{
 const name=endpoint.split('/').pop()?.split('?')[0]||endpoint;
 if(response.status===401||response.status===403){const data=await response.json().catch(()=>null);const detail=typeof data?.error==='string'?data.error.slice(0,300):'Verifique a sessão.';throw Error(`${name}: acesso não autorizado (${response.status}). ${detail}`); }
 if(!response.ok){const data=await response.json().catch(()=>null);const detail=typeof data?.error==='string'?data.error.slice(0,600):'';throw Error(`${name}: HTTP ${response.status}${detail?' — '+detail:'.'}`);}
 const raw=await response.text();
 if(/^\s*</.test(raw)||/text\/html/i.test(response.headers.get('content-type')||''))throw Error(`${name}: servidor retornou HTML em vez de JSON. Confira a função publicada e a sessão.`);
 let j:any;try{j=JSON.parse(raw);}catch{throw Error(`${name}: resposta JSON inválida.`);}
 if(!j||typeof j!=='object'||j.ok!==true)throw Error(`${name}: confirmação ausente ou rejeitada.`);
 return j;
}
export async function cloudAckV57(response:Response,endpoint:string):Promise<boolean>{
 try{await cloudJsonV57(response,endpoint);return true;}catch{return false;}
}
