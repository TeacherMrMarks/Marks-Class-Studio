(()=>{'use strict';
const key='mks-device-v142',candidate='mks-device-candidate143',locked='mks-app-locked143',valid=t=>/^[a-f0-9]{64}$/.test(t||'');
let token='';const hash=location.hash.slice(1),preview=new URLSearchParams(location.search).has('preview'),path='/.netlify/functions/scanner-v68',appPath='/aplicativo.html?modo=app';
const testRelease=()=>new URLSearchParams(location.search).has('_mks_refresh');
function refreshPublished281(serverRelease){
 if(testRelease()||!/^V[1-9]\d*$/.test(serverRelease||'')||new URLSearchParams(location.search).has('_mks_retry'))return false;
 const u=new URL(appPath,location.origin);u.searchParams.set('_mks_retry',Date.now());location.replace(u.href);return true;
}
const go=()=>location.replace('/?modo=acesso&entrar=app');let guard=null,storageError=false;
function approved(){guard?.remove();const main=document.querySelector('main');if(main)main.inert=false;}
if(!preview){
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
 guard=document.createElement('div');guard.id='mksGuard143';guard.setAttribute('role','status');guard.style.cssText='position:fixed;inset:0;z-index:2147483647;background:#f1f6fc;color:#183451;display:grid;place-items:center;padding:24px;text-align:center;font:16px system-ui';guard.textContent='Verificando acesso…';document.body.append(guard);document.querySelector('main').inert=true;
 try{
  if(localStorage.getItem(locked)!=='1'){const t=localStorage.getItem(key)||sessionStorage.getItem(key);if(valid(t)){token=t;localStorage.setItem(key,t);sessionStorage.setItem(key,t);localStorage.setItem(candidate,t);}}
  if(valid(hash)){sessionStorage.setItem('mks-invite143',hash);const clean=new URL(location.href);clean.hash='';history.replaceState(null,'',clean.pathname+clean.search);}
  else if(token&&!testRelease()&&!new URLSearchParams(location.search).has('_mks_retry')&&(location.pathname!=='/aplicativo.html'||location.search!=='?modo=app'))history.replaceState(null,'',appPath);
 }catch{storageError=true;}
 if(storageError){
  guard.textContent='O navegador não permitiu salvar o acesso. Abra este mesmo link diretamente no Safari. Nenhum dado foi apagado.';
  const retry=document.createElement('button');retry.textContent='Tentar novamente';retry.onclick=()=>location.reload();guard.append(retry);
 }
 else if(!valid(token)){go();}
 else if(!navigator.onLine){approved();}
 else fetch(path,{method:'POST',cache:'no-store',signal:typeof AbortSignal.timeout==='function'?AbortSignal.timeout(12000):undefined,headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({action:'mobile-device-check142'})}).then(async r=>{
  const jsonType=(r.headers.get('content-type')||'').includes('application/json');
  if(r.redirected||!jsonType)throw Error('O Netlify ou o navegador bloqueou a confirmação. Abra o link no Safari; se for um Permalink privado, entre no Netlify primeiro.');
  const j=await r.json();
  // Only an explicit denial from the application invalidates its saved device token.
  if((r.status===401||r.status===403)&&j?.ok===false&&/^(Acesso revogado ou inválido\.|Acesso inválido\.|PIN necessário\.)/.test(j.error||'')){try{localStorage.setItem(candidate,token);localStorage.setItem(locked,'1');sessionStorage.removeItem(key);localStorage.removeItem(key);}catch{}go();return;}
  const release=document.querySelector('meta[name="mks-app-release"]')?.content;if(r.ok&&j.ok&&release&&j.version!==release){if(refreshPublished281(j.version))return;throw Error('Versão do aplicativo diferente da Central.');}if(r.ok&&j.ok){try{sessionStorage.removeItem('mks-invite143');if(!testRelease()&&new URLSearchParams(location.search).has('_mks_retry'))history.replaceState(null,'',appPath);}catch{}approved();return;}throw Error(j.error||'Acesso não confirmado.');
 }).catch(e=>{if(!navigator.onLine){approved();return;}guard.textContent=e?.message?.includes('Versão do aplicativo')?'Versão diferente da Central. Recarregue o aplicativo no mesmo endereço.':(e?.message?.includes('Netlify')?e.message:'Não foi possível confirmar o acesso. Confira a conexão ou abra pelo Safari.');const b=document.createElement('button');b.textContent='Tentar novamente';b.onclick=()=>{const u=new URL(location.href);if(!u.searchParams.has('_mks_refresh')){u.pathname='/aplicativo.html';u.searchParams.set('_mks_retry',Date.now());}location.replace(u.href);};guard.append(b);const back=document.createElement('button');back.textContent='Voltar à tela de acesso';back.onclick=()=>location.replace('/?modo=acesso');guard.append(back);});
}
window.MKSDevice142=Object.freeze({token,legacy:valid(hash)&&!valid(token),authorized:valid(token)});
})();
