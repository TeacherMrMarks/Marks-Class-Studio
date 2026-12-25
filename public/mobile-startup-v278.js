/* Early, credential-free startup diagnostics for Safari and in-app browsers. */
(function(){
 'use strict';
 if(typeof AbortSignal!=='undefined'&&typeof AbortController!=='undefined'&&typeof AbortSignal.timeout!=='function'){
  try{Object.defineProperty(AbortSignal,'timeout',{configurable:true,value:function(ms){var c=new AbortController();setTimeout(function(){c.abort();},ms);return c.signal;}});}catch(e){}
 }
 var failure='',loaded=false,meta=document.querySelector('meta[name="mks-app-release"]'),release=meta?meta.content:'';
 function show(){
  if(!failure||!document.body)return;
  var banner=document.getElementById('mksStartup278');if(banner)return;
  banner=document.createElement('section');banner.id='mksStartup278';banner.setAttribute('role','alert');
  banner.style.cssText='position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:24px;background:#f1f6fc;color:#183451;text-align:center;font:16px Arial,sans-serif;';
  var h=document.createElement('strong');h.textContent='Marks Class Studio · '+release;
  var p=document.createElement('p');p.textContent=failure+' Se estiver no WhatsApp, abra no Safari e tente novamente. Seus dados não serão apagados.';
  var b=document.createElement('button');b.type='button';b.textContent='Recarregar aplicativo';b.style.cssText='background:#236bb3;color:white;padding:12px 20px;border:0;border-radius:9px;font:inherit;';b.onclick=function(){var u=new URL(location.href);if(u.searchParams.has('_mks_refresh')){var wanted=(u.searchParams.get('_mks_refresh')||'').match(/^(V\d+)-/);u.searchParams.set('_mks_refresh',(wanted?wanted[1]:release)+'-'+Date.now());}else{u.pathname='/aplicativo.html';u.searchParams.set('_mks_retry',String(Date.now()));}location.replace(u.href);};
  var back=document.createElement('button');back.type='button';back.textContent='Tela de acesso';back.style.cssText='background:#fff;color:#183451;padding:10px;border:1px solid #aabed1;border-radius:9px;font:inherit;';back.onclick=function(){location.replace('/?modo=acesso&entrar=app');};
  banner.appendChild(h);banner.appendChild(p);banner.appendChild(b);banner.appendChild(back);document.body.appendChild(banner);
 }
 function fail(s){if(loaded||failure)return;failure=s;show();}
 window.addEventListener('error',function(e){
  var t=e.target,tag=t&&t.tagName;
  if(tag==='SCRIPT'||tag==='LINK'&&t.rel==='stylesheet')fail('Um arquivo necessário não carregou.');
  else if(e instanceof ErrorEvent)fail('O aplicativo encontrou um erro durante a inicialização.');
 },true);
 document.addEventListener('DOMContentLoaded',function(){
  if(!window.MKSDevice142)fail('Não foi possível carregar a verificação do dispositivo.');
  show();loaded=true;
 });
 try{var expected=new URLSearchParams(location.search).get('_mks_refresh')||'',m=expected.match(/^(V\d+)-/);if(m&&m[1]!==release)fail('Versão diferente da solicitada ('+m[1]+').');}catch(e){}
})();
