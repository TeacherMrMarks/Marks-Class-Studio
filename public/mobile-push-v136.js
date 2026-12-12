// V136: private, per-device Web Push settings. Never request permission on load.
(()=>{'use strict';
 const home=document.querySelector('#home126 .home-grid126');if(!home)return;
 const token=window.MKSDevice142?.token||location.hash.slice(1),preview=new URLSearchParams(location.search).has('preview'),endpoint='/.netlify/functions/push-v136',scope='/.netlify/functions/scanner-v68',release=new URL(document.currentScript.src).searchParams.get('release')||'V136';
 const valid=/^[a-f0-9]{64}$/.test(token),supported='serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window&&window.isSecureContext;
 const el=(tag,text)=>{const n=document.createElement(tag);if(text)n.textContent=text;return n;};
 const btn=(label,fn,cls='secondary')=>{const b=el('button',label);b.type='button';b.className=cls;b.onclick=fn;return b;};
 const tile=btn('Notificações',()=>void open());tile.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#7adbb9" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/><path d="M3 8a9 9 0 0 1 2-5M21 8a9 9 0 0 0-2-5"/></svg><span>Notificações</span>';tile.id='pushTile138';home.append(tile);
 const dialog=el('dialog');dialog.className='mcs-school135';dialog.id='mcsPush136';dialog.setAttribute('aria-labelledby','pushTitle136');dialog.style.cssText='width:min(94vw,450px);max-height:85dvh;overflow:auto;padding:18px;background:#16283b;color:#eef5ff;border:1px solid #4d6780;border-radius:16px;';
 const title=el('h2','Notificações');title.id='pushTitle136';const status=el('p','Consultando…');status.setAttribute('role','status');status.style.cssText='padding:10px;background:#20394d;border-radius:8px;white-space:pre-line;';
 const info=el('p','Receba horários de aula e aniversários mesmo com a tela bloqueada. É necessário ter internet e permitir notificações no iOS. O som depende das configurações do aparelho.');info.style.cssText='font-size:13px;line-height:1.45;color:#c4d5e5;';
 function check(label,checked){const row=el('label'),input=el('input');input.type='checkbox';input.checked=checked;input.style.cssText='width:22px;min-height:22px;flex:none;';row.style.cssText='display:flex;align-items:center;gap:10px;margin:12px 0;';row.append(input,el('span',label));return {row,input};}
 const schedule=check('Horários de aula e intervalos configurados',true),birthdays=check('Aniversários dos alunos',true),names=check('Mostrar nomes dos alunos na tela bloqueada',false);
 const privateInfo=el('small','Por privacidade, os nomes ficam ocultos por padrão. Você pode consultar os aniversariantes no app.');
 let reg=null,cfg=null,sub=null,active=false,busy=false,registered=false,deviceId='',local=null;
 const enable=btn('Ativar notificações',()=>void activate(),'');const disable=btn('Desativar notificações',()=>void deactivate());const save=btn('Salvar preferências',()=>void savePrefs());const test=btn('Enviar notificação de teste',()=>void testPush());const close=btn('Fechar',()=>dialog.close());const refresh=btn('Verificar novamente',()=>void prepare());
 const actions=el('div');actions.style.cssText='display:grid;gap:8px;margin-top:16px;';actions.append(enable,save,test,disable,refresh,close);dialog.append(title,status,info,schedule.row,birthdays.row,names.row,privateInfo,actions);document.body.append(dialog);
 const say=(text,error=false)=>{status.textContent=text;status.style.color=error?'#a22820':'#166247';};
 const options=()=>({schedule:schedule.input.checked,birthdays:birthdays.input.checked,showNames:names.input.checked});
 const prefKey='mcs-push-preferences-v138',lastKey=prefKey+'-confirmed';let pending=null;
 function applyPrefs(p){schedule.input.checked=p.schedule!==false;birthdays.input.checked=p.birthdays!==false;names.input.checked=p.showNames===true;}
 function readPrefs(key=prefKey){if(preview)return null;try{const p=JSON.parse(localStorage.getItem(key)||'null');return p&&typeof p.schedule==='boolean'&&typeof p.birthdays==='boolean'&&typeof p.showNames==='boolean'?p:null;}catch{return null;}}
 function rememberPrefs(p){pending=p;if(preview)return true;try{localStorage.setItem(prefKey,JSON.stringify(p));return true;}catch{return false;}}
 function clearPrefs(){pending=null;if(preview)return;try{localStorage.setItem(lastKey,JSON.stringify(options()));localStorage.removeItem(prefKey);}catch{}}
 for(const c of [schedule,birthdays,names])c.input.addEventListener('change',()=>{const ok=rememberPrefs(options());if(active)void savePrefs();else say(ok?'Preferências guardadas neste aparelho. Ative as notificações para enviar à nuvem.':'Preferências alteradas, mas armazenamento local indisponível.',!ok);});
 const paint=()=>{enable.hidden=active;enable.disabled=busy||!cfg?.configured||!reg||!supported||Notification.permission==='denied';save.hidden=!active;save.textContent=pending?'Confirmar preferências na nuvem':'Salvar preferências';test.hidden=!active;disable.hidden=!registered&&!sub&&!active;for(const b of [save,test,disable,refresh])b.disabled=busy;for(const c of [schedule,birthdays,names])c.input.disabled=busy;};
 const hex=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),n=>n.toString(16).padStart(2,'0')).join('');
 const decode=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
 const sameKey=(s,key)=>{const a=s?.options?.applicationServerKey;if(!a)return true;const x=new Uint8Array(a),y=decode(key);return x.length===y.length&&x.every((v,i)=>v===y[i]);};
 async function api(action,body={}){if(preview||!valid)throw Error('Entre na Central para autorizar este dispositivo.');const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token},body:JSON.stringify({action,...body}),cache:'no-store',signal:AbortSignal.timeout(20000)});let j;try{j=await res.json();}catch{throw Error('Resposta inválida da Central (HTTP '+res.status+'). Confira a publicação V136.');}if(!res.ok||!j.ok)throw Error(j.error||'Operação não confirmada.');return j;}
 // A private launch address stays only on this device, not in the cloud or in backups.
 function localRecord(mode,value){return new Promise((resolve,reject)=>{const request=indexedDB.open('mcs-push-device-v136',1);request.onupgradeneeded=()=>request.result.createObjectStore('settings');request.onerror=()=>reject(request.error);request.onsuccess=()=>{const db=request.result,tx=db.transaction('settings',mode==='read'?'readonly':'readwrite'),st=tx.objectStore('settings');const op=mode==='read'?st.get('device'):mode==='delete'?st.delete('device'):st.put(value,'device');tx.oncomplete=()=>{db.close();resolve(op.result);};tx.onerror=()=>{db.close();reject(tx.error);};tx.onabort=()=>{db.close();reject(tx.error);};};});}
 async function ensureWorker(){const r=await navigator.serviceWorker.register('/weekly-sw-v127.js?release='+encodeURIComponent(release),{scope,updateViaCache:'none'});if(r.active?.scriptURL.includes('release='+release))return r;try{await r.update();}catch{}for(let i=0;i<60;i++){if(r.active?.scriptURL.includes('release='+release))return r;await new Promise(resolve=>setTimeout(resolve,250));}throw Error('O aplicativo ainda está atualizando. Feche e abra novamente pelo ícone.');}
 async function open(){if(!dialog.open)dialog.showModal();await prepare();}
 async function prepare(){if(busy)return;pending=readPrefs()||pending;const remembered=pending||readPrefs(lastKey);if(remembered)applyPrefs(remembered);busy=true;active=false;cfg=null;reg=null;paint();try{
  if(preview)throw Error('Prévia do aplicativo. Abra o aplicativo no iPhone autorizado para ativar.');
  if(!valid)throw Error('Entre na Central para autorizar este dispositivo.');
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
  if(ios&&!navigator.standalone&&!matchMedia('(display-mode: standalone)').matches)throw Error('No iPhone, adicione o app à Tela de Início pelo Safari e abra pelo ícone instalado (iOS 16.4 ou superior).');
  if(!supported)throw Error('Este navegador não oferece Web Push. Use o app instalado e confira a versão do iOS.');
  say('Consultando a Central e a versão do aplicativo…');[cfg,reg]=await Promise.all([api('config'),ensureWorker()]);sub=await reg.pushManager.getSubscription();local=await localRecord('read').catch(()=>null);if(local?.token!==token)local=null;
  deviceId=sub?await hex(sub.endpoint):local?.id||'';active=false;registered=false;
  if(deviceId){const j=await api('status',{id:deviceId});registered=j.registered;active=!!(j.active&&sub&&Notification.permission==='granted'&&cfg.configured&&sameKey(sub,cfg.publicKey));if(registered&&!pending){applyPrefs(j.prefs);clearPrefs();}}
  if(!cfg.configured){const messages={missing_both:'O Netlify não disponibilizou as duas chaves Push para esta função. Confira o escopo Functions e o contexto Production.',missing_public:'A chave pública MCS_PUSH_PUBLIC_KEY não está disponível para esta função.',missing_private:'A chave privada MCS_PUSH_PRIVATE_KEY não está disponível para esta função.',invalid_format:'As chaves Push estão em formato inválido. Confira se os valores foram copiados integralmente.',invalid_subject:'O e-mail de contato Push é inválido. Confira MCS_PUSH_SUBJECT ou MCS_OWNER_EMAIL.',key_mismatch:'As chaves pública e privada não pertencem ao mesmo par. Confira a configuração no Netlify.'};say((messages[cfg.diagnostic]||'Configuração Push não confirmada pela Central.')+' Após corrigir, publique novamente e toque em Verificar novamente.',true);}
  else if(Notification.permission==='denied')say('Permissão bloqueada. Abra Ajustes → Notificações → Marks Class Studio e permita os alertas.',true);
  else if(active&&pending)say('Preferências locais pendentes de confirmação. Toque em Confirmar preferências na nuvem.',true);else if(active)say('Ativadas neste dispositivo · registro confirmado na Central. Faça um teste com a tela bloqueada.');
  else if(sub&&!sameKey(sub,cfg.publicKey))say('As chaves do servidor mudaram. Desative a assinatura antiga e ative novamente.',true);
  else say('Desativadas neste dispositivo. Toque em Ativar notificações.');
 }catch(e){say(e.message||String(e),true);}finally{busy=false;paint();}}
 async function registerCurrent(){if(!sub)throw Error('Assinatura não disponível.');deviceId=await hex(sub.endpoint);const wanted=options();const j=await api('subscribe',{id:deviceId,subscription:sub.toJSON(),prefs:wanted});if(!j.prefs||Object.keys(wanted).some(k=>j.prefs[k]!==wanted[k]))throw Error('Preferências ainda não confirmadas na nuvem.');clearPrefs();registered=true;active=true;try{await localRecord('write',{id:deviceId,token});}catch{say('Registro confirmado, mas não foi possível salvar o atalho privado local. Abra pelo ícone original.',true);return false;}say('Ativadas neste dispositivo · registro confirmado. Envie uma notificação de teste.');return true;}
 async function activate(){if(busy||!cfg?.configured||!reg||!supported)return;busy=true;paint();try{
  if(!options().schedule&&!options().birthdays)throw Error('Selecione pelo menos um tipo de lembrete.');
  if(sub&&!sameKey(sub,cfg.publicKey))throw Error('Desative a assinatura antiga antes de ativar.');
  // Must happen directly in the tap handler, with no preceding network await.
  if(Notification.permission==='denied')throw Error('Habilite as notificações nos Ajustes do iPhone.');
  if(Notification.permission==='default'){const permission=await Notification.requestPermission();if(permission!=='granted')throw Error('Permissão não concedida.');}
  if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:decode(cfg.publicKey)});
  if(Notification.permission!=='granted')throw Error('Permissão não concedida.');
  rememberPrefs(options());await registerCurrent();
 }catch(e){say(e.message||String(e),true);}finally{busy=false;paint();}}
 async function deactivate(){if(busy)return;busy=true;paint();try{if(deviceId)await api('disable',{id:deviceId});registered=false;active=false;if(sub){await sub.unsubscribe();sub=null;}await localRecord('delete');deviceId='';say('Notificações desativadas neste dispositivo.');}catch(e){say('Não foi possível confirmar a desativação: '+(e.message||String(e)),true);}finally{busy=false;paint();}}
 async function savePrefs(){if(!active||busy)return;const stored=rememberPrefs(options());busy=true;paint();try{if(await registerCurrent())say('Preferências salvas e confirmadas na nuvem.');}catch(e){say((stored?'Preferências guardadas neste aparelho; nuvem não confirmada: ':'Preferências não confirmadas; armazenamento local indisponível: ')+(e.message||String(e)),true);}finally{busy=false;paint();}}
 async function testPush(){if(!active||busy)return;busy=true;paint();try{await api('test',{id:deviceId});say('Teste aceito pelo serviço Push. Confira se a notificação chegou ao iPhone.');}catch(e){say(e.message||String(e),true);}finally{busy=false;paint();}}
 const settings=el('dialog');settings.id='settings138';settings.className='sc137-detail';settings.setAttribute('aria-label','Configurações');
 const heading=el('h2','Configurações'),backup=home.querySelector('[data-area126="backup"]');
 if(backup){backup.onclick=(()=>{const original=backup.onclick;return e=>{settings.close();original?.call(backup,e);};})();settings.append(heading,backup);}else settings.append(heading);
 tile.onclick=()=>{settings.close();void open();};settings.append(tile,btn('Fechar',()=>settings.close()));document.body.append(settings);
 const gear=btn('',()=>settings.showModal());gear.id='homeSettings138';gear.title='Configurações';gear.setAttribute('aria-label','Configurações');gear.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z"/><path d="m9 3-1 3-3 1-2 4 2 2v3l3 2 1 3h6l1-3 3-2v-3l2-2-2-4-3-1-1-3Z"/></svg>';
 document.getElementById('homeRefresh126')?.after(gear);
 [...home.children].sort((a,b)=>a.textContent.trim().localeCompare(b.textContent.trim(),'pt-BR',{sensitivity:'base'})).forEach(b=>home.append(b));
 window.mksOpenPush138=()=>void open();
 paint();
})();
