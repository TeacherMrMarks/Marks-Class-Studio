(()=>{'use strict';
const key='mks-device-v142',candidate='mks-device-candidate143',locked='mks-app-locked143',valid=t=>/^[a-f0-9]{64}$/.test(t||'');
let token='';const hash=location.hash.slice(1),preview=new URLSearchParams(location.search).has('preview'),path='/.netlify/functions/scanner-v68',appPath='/app.html?modo=app';
const go=()=>location.replace('/?modo=acesso&entrar=app');let guard=null;
function approved(){guard?.remove();const main=document.querySelector('main');if(main)main.inert=false;}
if(!preview){
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
 guard=document.createElement('div');guard.id='mksGuard143';guard.setAttribute('role','status');guard.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#f1f6fc;color:#183451;display:grid;place-items:center;padding:24px;text-align:center;font:16px system-ui';guard.textContent='Verificando acesso…';document.body.append(guard);document.querySelector('main').inert=true;
 try{
  if(localStorage.getItem(locked)!=='1'){const t=localStorage.getItem(key)||sessionStorage.getItem(key);if(valid(t)){token=t;localStorage.setItem(key,t);sessionStorage.setItem(key,t);localStorage.setItem(candidate,t);}}
  if(valid(hash)){sessionStorage.setItem('mks-invite143',hash);history.replaceState(null,'',appPath);}
  else if(token&&!new URLSearchParams(location.search).has('_mks_refresh')&&(location.pathname!=='/app.html'||location.search!=='?modo=app'))history.replaceState(null,'',appPath);
 }catch{/* unavailable storage requires authorization */}
 if(!valid(token)){go();}
 else if(!navigator.onLine){approved();}
 else fetch(path,{method:'POST',cache:'no-store',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(12000):undefined,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action:'mobile-device-check142'})}).then(async r=>{
  if(r.status===401||r.status===403){try{localStorage.setItem(candidate,token);localStorage.setItem(locked,'1');sessionStorage.removeItem(key);localStorage.removeItem(key);}catch{}go();return;}
  const j=await r.json();if(r.ok&&j.ok){try{sessionStorage.removeItem('mks-invite143');}catch{}approved();return;}throw Error(j.error||'Acesso não confirmado.');
 }).catch(()=>{if(!navigator.onLine){approved();return;}guard.textContent='Não foi possível confirmar o acesso. Confira a conexão.';const b=document.createElement('button');b.textContent='Tentar novamente';b.onclick=()=>location.reload();guard.append(b);const back=document.createElement('button');back.textContent='Voltar à tela de acesso';back.onclick=()=>location.replace('/?modo=acesso');guard.append(back);});
}
window.MKSDevice142=Object.freeze({token,legacy:valid(hash)&&!valid(token),authorized:valid(token)});
})();
