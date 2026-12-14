import {fromApp141, adminEntered141, markAdmin141, addAuthReturn141, accessScreen142, chooseAccess142, clearAdmin142, lockApp143} from './mode-v141';
import {APP_VERSION} from "../netlify/shared/app-version.mjs";
import {cloudJsonV57} from './cloud-json-v57';
import { initStorage } from './storage';
import { login, logout, getUser, updateUser, requestPasswordRecovery, handleAuthCallback, acceptInvite, recoverPassword, refreshSession } from '@netlify/identity';
export let accountEmail='';
const app=document.querySelector<HTMLElement>('#app')!;
const message=(e:unknown)=>e instanceof Error?e.message:'Não foi possível concluir. Tente novamente.';
async function checkAccess(){const endpoint='/.netlify/functions/account';const response=await fetch(endpoint,{cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(15000)});const data=await cloudJsonV57(response,endpoint);const email=String(data.email||'').trim();if(!email)throw Error('Conta não confirmada.');accountEmail=email;}
async function loginSameV115(email:string,password:string){
 try{await login(email,password);await checkAccess();return;}catch(first){
  const endpoint='/.netlify/functions/account';const response=await fetch(endpoint,{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password}),signal:AbortSignal.timeout(20000)});await cloudJsonV57(response,endpoint);await checkAccess();
 }
}
export async function signOut(){clearAdmin142();lockApp143();accountEmail='';let confirmed=false;try{await Promise.race([logout(),new Promise<never>((_,reject)=>setTimeout(()=>reject(Error('Tempo de saída excedido.')),5000))]);}catch{}try{const response=await fetch('/.netlify/functions/account',{cache:'no-store',credentials:'same-origin',signal:AbortSignal.timeout(3000)});confirmed=response.status===401||response.status===403;}catch{}chooseAccess142(!confirmed);}
export async function changePassword(current:string,next:string){if(next.length<6||next.length>12)throw new Error('Escolha entre 6 e 12 caracteres.');await login(accountEmail,current);await updateUser({password:next});}
function loginScreen(mode:'login'|'invite'|'recovery'='login',token='',error=''){
 app.innerHTML=`<main class="auth-screen mks-access144"><div class="mks-access-wrap144"><div class="mks-access-brand144"><img class="brand-mark" src="/mks-v174-192.png" alt="MKS" style="object-fit:contain;padding:0" /><div><strong>Marks Class Studio</strong><small>Professional Edition · ${APP_VERSION}</small></div></div><section class="auth-card mks-access-card144"><h2>${mode==='login'?'Entrar':mode==='invite'?'Ativar sua conta':'Redefinir senha'}</h2><form id="authForm" class="ai-form">${mode==='login'?'<label>E-mail<input id="loginEmail" type="email" autocomplete="username" required></label>':''}<label>${mode==='login'?'Senha':'Nova senha (6 a 12 caracteres)'}<input id="loginPassword" type="password" autocomplete="${mode==='login'?'current-password':'new-password'}" ${mode==='login'?'':'minlength="6" maxlength="12"'} required></label>${mode==='login'?'':'<label>Confirmar senha<input id="loginConfirm" type="password" autocomplete="new-password" required minlength="6" maxlength="12"></label>'}<button class="btn primary" type="submit">${mode==='login'?'Entrar':'Definir senha'}</button></form>${mode==='login'?'<button class="btn ghost" id="forgotBtn">Esqueci minha senha</button>':'<button class="btn ghost" id="backLogin">Voltar ao login</button>'}<p id="authStatus" role="status"></p></section></div></main>`;
 addAuthReturn141(app);const status=document.getElementById('authStatus')!;status.textContent=error;
 document.getElementById('authForm')!.addEventListener('submit',async e=>{e.preventDefault();const btn=app.querySelector<HTMLButtonElement>('button[type=submit]')!;btn.disabled=true;status.textContent='Aguarde…';try{const pass=(document.getElementById('loginPassword') as HTMLInputElement).value;if(mode!=='login'&&pass!==(document.getElementById('loginConfirm') as HTMLInputElement).value)throw new Error('As senhas não coincidem.');if(mode==='invite')await acceptInvite(token,pass);else if(mode==='recovery'){if(token)await recoverPassword(token,pass);else await updateUser({password:pass});}else await loginSameV115((document.getElementById('loginEmail') as HTMLInputElement).value.trim(),pass);await checkAccess();markAdmin141();await openCentral123();}catch(e){status.textContent=message(e);}finally{btn.disabled=false;}});
 document.getElementById('forgotBtn')?.addEventListener('click',async()=>{const email=(document.getElementById('loginEmail') as HTMLInputElement).value.trim();if(!email){status.textContent='Informe seu e-mail primeiro.';return;}try{await requestPasswordRecovery(email);status.textContent='Se a conta existir, você receberá um link de recuperação.';}catch(e){status.textContent=message(e);}});
 document.getElementById('backLogin')?.addEventListener('click',()=>{history.replaceState(null,'',location.pathname+location.search);loginScreen();});
}
export async function startAuth(){
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
 app.innerHTML='<main class="auth-screen"><section class="auth-card">Verificando acesso…</section></main>';
 try{const hash=new URLSearchParams(location.hash.slice(1));const recovery=hash.get('recovery_token');if(recovery){history.replaceState(null,'',location.pathname+location.search);loginScreen('recovery',recovery);return;}const callback=await handleAuthCallback();if(callback?.type==='invite'&&callback.token){loginScreen('invite',callback.token);return;}if(callback?.type==='recovery'){loginScreen('recovery');return;}const route=new URLSearchParams(location.search);const renderAccess=(mode:'choice'|'app'|'admin'='choice')=>accessScreen142(app,async(email,password)=>{await loginSameV115(email,password);await checkAccess();markAdmin141();history.replaceState(null,'','/?modo=central');await openCentral123();},async email=>{await requestPasswordRecovery(email);},mode);if(route.get('encerrar')==='1'&&!fromApp141()){await signOut();return;}if(fromApp141()&&route.get('origem')==='app'){renderAccess('admin');return;}if(!fromApp141()){renderAccess(route.get('entrar')==='app'?'app':'choice');return;}if(!adminEntered141()){renderAccess('admin');return;}const user=await getUser();if(user){if(!await verifySessionV90())throw Error('Não foi possível confirmar a sessão neste endereço. Entre novamente; os dados locais permanecem salvos.');await openCentral123();return;}renderAccess('admin');}catch(e){loginScreen('login','',message(e));}
}

const keepKey115='mks-keep-session-v115';
export function keepSession115(){try{return localStorage.getItem(keepKey115)!=='off';}catch{return true;}}
export function setKeepSession115(on:boolean){try{localStorage.setItem(keepKey115,on?'on':'off');}catch{}}
let sessionFlightV90:Promise<boolean>|null=null;let keepTimer115=false;let lastKeep115=0;
export function startKeepSession115(){if(keepTimer115)return;keepTimer115=true;const run=async()=>{if(!keepSession115()||!navigator.onLine||!accountEmail||Date.now()-lastKeep115<300000||sessionFlightV90)return;lastKeep115=Date.now();sessionFlightV90=(async()=>{try{await checkAccess();return true;}catch{try{await refreshSession();await checkAccess();return true;}catch{return false;}}})().finally(()=>{sessionFlightV90=null;});if(!await sessionFlightV90)lastKeep115=Date.now()-240000;};window.setInterval(()=>void run(),60000);document.addEventListener('visibilitychange',()=>void run());window.addEventListener('online',()=>{lastKeep115=0;void run();});window.addEventListener('focus',()=>void run());}
export async function verifySessionV90():Promise<boolean>{
 if(sessionFlightV90)return sessionFlightV90;
 sessionFlightV90=(async()=>{try{await checkAccess();return true;}catch{try{await refreshSession();await checkAccess();return true;}catch{return false;}}})().finally(()=>{sessionFlightV90=null;});return sessionFlightV90;
}
export async function renewSessionV90(password:string){const email=accountEmail;if(!email)throw Error('Conta não identificada.');await loginSameV115(email,password);if(accountEmail.toLowerCase()!==email.toLowerCase())throw Error('A conta autenticada é diferente.');}

// Keep the V122 lock name so older tabs at the same origin remain incompatible.
const centralLockName123='mks-central-v122';
const centralLeaseKey123='mks-central-tab-lease';
function centralBlocked123(reason='O Marks Class Studio já está aberto em outra aba. Feche a outra aba e tente novamente.'){
 app.innerHTML='<main class="auth-screen"><section class="auth-card"><h2>Central indisponível</h2><p id="centralReason123"></p><button class="btn primary" id="retry123">Tentar novamente</button></section></main>';
 document.getElementById('centralReason123')!.textContent=reason;document.getElementById('retry123')!.onclick=()=>location.reload();addAuthReturn141(app);
}
async function fallbackCentral123(){
 // Fallback for browsers without Web Locks. Never open unguarded if storage is blocked.
 const owner=crypto.randomUUID();const ttl=300000;
 const read=():{owner:string;expires:number}|null=>{const raw=localStorage.getItem(centralLeaseKey123);return raw?JSON.parse(raw):null;};
 const write=()=>localStorage.setItem(centralLeaseKey123,JSON.stringify({owner,expires:Date.now()+ttl}));
 const release=()=>{try{if(read()?.owner===owner)localStorage.removeItem(centralLeaseKey123);}catch{}};
 try{const current=read();if(current&&current.expires>Date.now()){centralBlocked123();return;}write();await new Promise<void>(r=>setTimeout(r,250));if(read()?.owner!==owner){centralBlocked123();return;}}catch{centralBlocked123('Não foi possível proteger a Central contra abas duplicadas. Permita o armazenamento local ou use outro navegador.');return;}
 let stopped=false;
 const renew=()=>{if(stopped)return;try{if(read()?.owner!==owner){stopped=true;location.reload();return;}write();}catch{stopped=true;location.reload();}};
 const timer=window.setInterval(renew,15000);
 const storageChanged=(e:StorageEvent)=>{if(e.key===centralLeaseKey123||e.key===null)renew();};
 window.addEventListener('storage',storageChanged);window.addEventListener('focus',renew);document.addEventListener('visibilitychange',renew);
 const cleanup=()=>{stopped=true;clearInterval(timer);window.removeEventListener('storage',storageChanged);window.removeEventListener('focus',renew);document.removeEventListener('visibilitychange',renew);release();};
 window.addEventListener('pagehide',cleanup,{once:true});window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
 try{await initStorage();await import('./main');}catch(e){cleanup();throw e;}
}
async function openCentral123(){
 if(!navigator.locks?.request){await fallbackCentral123();return;}
 await new Promise<void>((resolve,reject)=>{void navigator.locks.request(centralLockName123,{ifAvailable:true},async lock=>{
  if(!lock){centralBlocked123();resolve();return;}
  try{await initStorage();await import('./main');resolve();await new Promise<void>(()=>{});}catch(e){reject(e);}
 }).catch(reject);});
}
