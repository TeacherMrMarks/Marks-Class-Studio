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
export async function signOut(){await logout();location.reload();}
export async function changePassword(current:string,next:string){if(next.length<6||next.length>12)throw new Error('Escolha entre 6 e 12 caracteres.');await login(accountEmail,current);await updateUser({password:next});}
function loginScreen(mode:'login'|'invite'|'recovery'='login',token='',error=''){
 app.innerHTML=`<main class="auth-screen"><section class="auth-card"><div class="brand"><span class="brand-mark">MKS</span><div><strong>Marks Class Studio</strong><small>Área particular do professor • V122</small></div></div><h2>${mode==='login'?'Entrar':mode==='invite'?'Ativar sua conta':'Redefinir senha'}</h2><form id="authForm" class="ai-form">${mode==='login'?'<label>E-mail<input id="loginEmail" type="email" autocomplete="username" required></label>':''}<label>${mode==='login'?'Senha':'Nova senha (6 a 12 caracteres)'}<input id="loginPassword" type="password" autocomplete="${mode==='login'?'current-password':'new-password'}" ${mode==='login'?'':'minlength="6" maxlength="12"'} required></label>${mode==='login'?'':'<label>Confirmar senha<input id="loginConfirm" type="password" autocomplete="new-password" required minlength="6" maxlength="12"></label>'}<button class="btn primary" type="submit">${mode==='login'?'Entrar':'Definir senha'}</button></form>${mode==='login'?'<button class="btn ghost" id="forgotBtn">Esqueci minha senha</button>':'<button class="btn ghost" id="backLogin">Voltar ao login</button>'}<p id="authStatus" role="status"></p><small>Acesso por convite do Netlify Identity.</small></section></main>`;
 const status=document.getElementById('authStatus')!;status.textContent=error;
 document.getElementById('authForm')!.addEventListener('submit',async e=>{e.preventDefault();const btn=app.querySelector<HTMLButtonElement>('button[type=submit]')!;btn.disabled=true;status.textContent='Aguarde…';try{const pass=(document.getElementById('loginPassword') as HTMLInputElement).value;if(mode!=='login'&&pass!==(document.getElementById('loginConfirm') as HTMLInputElement).value)throw new Error('As senhas não coincidem.');if(mode==='invite')await acceptInvite(token,pass);else if(mode==='recovery'){if(token)await recoverPassword(token,pass);else await updateUser({password:pass});}else await loginSameV115((document.getElementById('loginEmail') as HTMLInputElement).value.trim(),pass);await checkAccess();await openCentral122();}catch(e){status.textContent=message(e);}finally{btn.disabled=false;}});
 document.getElementById('forgotBtn')?.addEventListener('click',async()=>{const email=(document.getElementById('loginEmail') as HTMLInputElement).value.trim();if(!email){status.textContent='Informe seu e-mail primeiro.';return;}try{await requestPasswordRecovery(email);status.textContent='Se a conta existir, você receberá um link de recuperação.';}catch(e){status.textContent=message(e);}});
 document.getElementById('backLogin')?.addEventListener('click',()=>{history.replaceState(null,'',location.pathname+location.search);loginScreen();});
}
export async function startAuth(){
 app.innerHTML='<main class="auth-screen"><section class="auth-card">Verificando acesso…</section></main>';
 try{const hash=new URLSearchParams(location.hash.slice(1));const recovery=hash.get('recovery_token');if(recovery){history.replaceState(null,'',location.pathname+location.search);loginScreen('recovery',recovery);return;}const callback=await handleAuthCallback();if(callback?.type==='invite'&&callback.token){loginScreen('invite',callback.token);return;}if(callback?.type==='recovery'){loginScreen('recovery');return;}const user=await getUser();if(user){if(!await verifySessionV90())throw Error('Não foi possível confirmar a sessão neste endereço. Entre novamente; os dados locais permanecem salvos.');await openCentral122();return;}loginScreen();}catch(e){loginScreen('login','',message(e));}
}

const keepKey115='mks-keep-session-v115';
export function keepSession115(){try{return localStorage.getItem(keepKey115)!=='off';}catch{return true;}}
export function setKeepSession115(on:boolean){try{localStorage.setItem(keepKey115,on?'on':'off');}catch{}}
let sessionFlightV90:Promise<boolean>|null=null;let keepTimer115=false;let lastKeep115=0;
export function startKeepSession115(){if(keepTimer115)return;keepTimer115=true;const run=async()=>{if(!keepSession115()||!navigator.onLine||document.hidden||!accountEmail||Date.now()-lastKeep115<300000||sessionFlightV90)return;lastKeep115=Date.now();sessionFlightV90=(async()=>{try{await refreshSession();await checkAccess();return true;}catch{try{await checkAccess();return true;}catch{return false;}}})().finally(()=>{sessionFlightV90=null;});if(!await sessionFlightV90)lastKeep115=Date.now()-240000;};window.setInterval(()=>void run(),60000);document.addEventListener('visibilitychange',()=>void run());window.addEventListener('online',()=>void run());}
export async function verifySessionV90():Promise<boolean>{
 if(sessionFlightV90)return sessionFlightV90;
 sessionFlightV90=(async()=>{try{await checkAccess();return true;}catch{try{await refreshSession();await checkAccess();return true;}catch{return false;}}})().finally(()=>{sessionFlightV90=null;});return sessionFlightV90;
}
export async function renewSessionV90(password:string){const email=accountEmail;if(!email)throw Error('Conta não identificada.');await loginSameV115(email,password);if(accountEmail.toLowerCase()!==email.toLowerCase())throw Error('A conta autenticada é diferente.');}

async function openCentral122(){
 if(!navigator.locks){await initStorage();await import('./main');return;}
 await new Promise<void>((resolve,reject)=>{void navigator.locks.request('mks-central-v122',{ifAvailable:true},async lock=>{if(!lock){app.innerHTML='<main class="auth-screen"><section class="auth-card"><h2>Central já aberta</h2><p>Feche a outra aba da Central e recarregue esta página.</p><button id="retry122">Recarregar</button></section></main>';document.getElementById('retry122')!.onclick=()=>location.reload();resolve();return;}try{await initStorage();await import('./main');resolve();await new Promise<void>(()=>{});}catch(e){reject(e);}}).catch(reject);});
}
