(()=>{'use strict';
const mobile=!!document.getElementById('home126'),endpoint='/.netlify/functions/scanner-v68';
const E=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;},B=(label,fn,cls)=>{const b=E('button',label,cls);b.type='button';b.onclick=async()=>{try{await fn();}catch(e){alert(e.message||String(e));}};return b;},id=()=>crypto.randomUUID(),cmp=(a,b)=>a.localeCompare(b,'pt-BR',{sensitivity:'base',numeric:true});
const labels={english:'Língua Inglesa','life-project':'Projeto de Vida',other:'Sem classificação'};let rows=[],dialog,body,settings={names:{},hidden:[]},page='',timer,ready=false;const live=kind=>rows.filter(r=>r.kind===kind&&!r.deleted);
async function call(op,args={}){const key='pedagogical218/'+op,cache=window.mksOffline206,readOnly=['list','school','settings'].includes(op);if(readOnly&&!navigator.onLine){const local=await cache?.read(key);if(local)return local;if(op==='settings'){const all=await cache?.read('pedagogical218/list');if(all)return {ok:true,rows:all.rows.filter(r=>r.kind==='settings')};}throw Error('Dados pedagógicos ainda não preparados.');}const headers={'Content-Type':'application/json'};if(mobile){const token=window.MKSDevice142?.token||location.hash.slice(1);if(!/^[a-f0-9]{64}$/.test(token||''))throw Error('Acesso do aplicativo não autorizado.');headers.Authorization='Bearer '+token;}const r=await (mobile&&window.mksMobileResponse194?.request||fetch)(endpoint,{method:'POST',headers,credentials:'same-origin',cache:'no-store',body:JSON.stringify({action:mobile?'mobile-pedagogical158':'pedagogical158',op,...args})},mobile&&['list','settings'].includes(op));let j;try{j=await r.json();}catch{throw Error(mobile&&window.mksMobileResponse194?.message(r)||'Falha de comunicação (HTTP '+r.status+').');}if(!r.ok||!j?.ok){if([401,403].includes(r.status)){for(const kind of ['list','settings','school'])await cache?.drop('pedagogical218/'+kind).catch(()=>{});}throw Error(j?.error||'Falha de comunicação');}if(readOnly){await cache?.save(key,j).catch(()=>{});}else window.dispatchEvent(new Event('mks-offline-changed218'));return j;}
function normalizeSettings159(d){return {names:d?.names||{},hidden:Array.isArray(d?.hidden)?d.hidden.filter(x=>x==='life-project'):[]};}
async function refresh(){const j=await call('list');rows=j.rows;settings=normalizeSettings159(live('settings')[0]?.data);ready=true;applyNames();paintCounts175();return rows;}
async function refreshSettings(){const j=await call('settings');settings=normalizeSettings159(j.rows.find(r=>!r.deleted)?.data);applyNames();}
async function put(row,old){const j=await call('put',{row,expected:old?.updatedAt});if(j.conflict)throw Error('Registro alterado em outro dispositivo. Reabra a tela.');await refresh();}
async function restoreBackup(records){if(!Array.isArray(records))return;for(const row of records){if(row?.purged)continue;const j=await call('restore',{row});if(j.conflict)throw Error('Conflito na restauração pedagógica.');}await refresh();}
window.mksPedOffline218={prepare:async()=>{if(dialog?.open)return;await refresh();await call('school');},stats:()=>({label:'Registros pedagógicos',count:ready?rows.filter(r=>!r.deleted).length:0,bytes:ready?new Blob([JSON.stringify(rows)]).size:0})};
window.mksPed158={call,backup:refresh,restore:restoreBackup,...(!mobile?{openAdministrative:(name)=>['settings','trash'].includes(name)?open(name):Promise.reject(Error('Menu inválido.'))}:{})};
let remoteGame239=null;
window.mksPed158.remoteState239=()=>remoteGame239?.alive()?remoteGame239.state():null;
window.mksPed158.remoteCommand239=c=>{if(!remoteGame239?.alive())throw Error('Abra o jogo na Central.');return remoteGame239.command(c);};
const press239=b=>{if(!b||b.disabled||b.hidden)throw Error('Controle indisponível nesta etapa.');b.click();};
const select=(opts,value)=>{const s=E('select');for(const [v,t] of opts)s.append(new Option(t,v));if(value!==undefined)s.value=value;return s;};const field=(label,el)=>{const l=E('label');l.append(E('span',label),el);return l;};const input=(v='',type='text')=>{const x=E('input');x.type=type;x.value=v;return x;};const area=(v='')=>{const x=E('textarea');x.value=v;x.rows=6;return x;};const subjectSelect=v=>select(Object.entries(labels).filter(([k])=>!settings.hidden.includes(k)||k===v).map(([k,t])=>[k,settings.names['subject-'+k]||t]),v||'english');const subjectLabel=k=>settings.names['subject-'+k]||labels[k]||k;const visible=r=>!settings.hidden.includes(r.subject);
const panel=(title,sub)=>{const a=E('article',null,'p158-card');a.append(E('h3',title));if(sub)a.append(E('small',sub));body.append(a);return a;};const actions=(host,...buttons)=>{const d=E('div',null,'p158-actions');d.append(...buttons);host.append(d);return d;};
async function remove(r){if(confirm('Excluir “'+r.title+'” e enviar à lixeira?')){await put({...r,deleted:true},r);render();}}
async function open(name){if(mobile&&['settings','trash'].includes(name))return;page=name;if(!dialog){dialog=E('dialog',null,'p158-dialog'+(mobile?' p176-mobile':''));dialog.setAttribute('aria-label','Ferramentas pedagógicas');document.body.append(dialog);}dialog.replaceChildren();const head=E('header');head.append(B('‹ Voltar',()=>dialog.close(),'p160-back'),E('strong',settings.names['ped158-'+name]||titles[name]||name),B('Atualizar',async()=>{await refresh();render();},'p160-refresh'));body=E('section',null,'p158-body');dialog.append(head,body);if(!dialog.open)dialog.showModal();body.append(E('p','Consultando dados…'));try{await refresh();render();}catch(e){body.replaceChildren(E('p',e.message),B('Tentar novamente',()=>open(name)));}}
const titles={agenda:'Agenda do professor',performance:'Desempenho pedagógico',draw:'Sorteador de alunos',bingo:mobile?'Bingo':'Bingos',settings:'Personalizar menus e disciplinas',trash:'Lixeira pedagógica'};
function render(){if(!body)return;body.replaceChildren();dialog.classList.toggle('p171-agenda',page==='agenda');if(page==='agenda')agenda();else if(page==='performance')performance();else if(page==='draw')void draw();else if(page==='bingo')bingo();else if(page==='settings')personalize();else if(page==='trash')trash();}
let agendaFilter171={period:'all',q:'',start:'',end:'',subject:'',status:''};const agendaSelected171=new Set();
const day171=d=>{const x=new Date(d);return `${x.getFullYear()}-${String(x.getMonth()+1).padStart(2,'0')}-${String(x.getDate()).padStart(2,'0')}`;};
function period171(p){const a=new Date(),b=new Date(a);if(p==='week'){a.setDate(a.getDate()-(a.getDay()+6)%7);b.setTime(a.getTime());b.setDate(b.getDate()+6);}else if(p==='month'){a.setDate(1);b.setMonth(b.getMonth()+1,0);}else if(p==='year'){a.setMonth(0,1);b.setMonth(11,31);}return p==='all'?['','']:[day171(a),day171(b)];}
function agendaRows171(f=agendaFilter171){return live('agenda').filter(visible).filter(r=>{const d=day171(r.data.when);return (!f.start||d>=f.start)&&(!f.end||d<=f.end)&&(!f.subject||r.subject===f.subject)&&(!f.status||(f.status==='done')===!!r.data.done)&&(!f.q||[r.title,subjectLabel(r.subject),r.data.detail].join(' ').toLocaleLowerCase('pt-BR').includes(f.q.toLocaleLowerCase('pt-BR')));}).sort((a,b)=>Date.parse(a.data.when)-Date.parse(b.data.when));}
function agendaFilters171(){const d=E('dialog',null,'p171-filter'),f={...agendaFilter171},q=input(f.q,'search'),a=input(f.start,'date'),b=input(f.end,'date'),sub=select([['','Todas as disciplinas'],...Object.keys(labels).filter(k=>!settings.hidden.includes(k)).map(k=>[k,subjectLabel(k)])],f.subject),status=select([['','Todas as situações'],['done','Concluído'],['pending','Agendado']],f.status),period=E('div',null,'p171-period'),apply=B('',()=>{if(a.value&&b.value&&a.value>b.value)throw Error('Confira o período.');agendaFilter171={...f};agendaSelected171.clear();d.close();render();},'primary');function update(){Object.assign(f,{q:q.value.trim(),start:a.value,end:b.value,subject:sub.value,status:status.value});apply.textContent='Mostrar '+agendaRows171(f).length+' compromissos';for(const x of period.children)x.setAttribute('aria-pressed',String(x.dataset.period===f.period));}for(const [k,t] of [['all','Todos'],['today','Hoje'],['week','Semana'],['month','Mês'],['year','Ano'],['custom','Personalizado']]){const x=B(t,()=>{f.period=k;if(k!=='custom')[a.value,b.value]=period171(k);update();});x.dataset.period=k;period.append(x);}for(const x of [q,a,b,sub,status])x.oninput=()=>{if(x===a||x===b)f.period='custom';update();};d.append(E('h2','Filtros da agenda'),field('Pesquisar compromisso',q),E('strong','Período'),period,field('Início',a),field('Fim',b),field('Disciplina',sub),field('Situação',status));actions(d,B('Limpar filtros',()=>{f.period='all';q.value=a.value=b.value=sub.value=status.value='';update();}),B('Cancelar',()=>d.close()),apply);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});update();d.showModal();}
function agendaPrint171(list){if(!list.length)throw Error('Nenhum compromisso selecionado.');const d=E('dialog',null,'p171-print-dialog'),frame=E('iframe');frame.title='Agenda A4';const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const profile=window.mksSchoolProfile138?.()||{};let last='',html='';for(const r of list){const date=new Date(r.data.when),key=day171(date);if(key!==last){html+='<h3>'+esc(date.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long',year:'numeric'}))+'</h3>';last=key;}html+='<article><time>'+esc(date.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}))+'</time><div><strong>'+esc(r.title)+'</strong> <small>'+ (r.data.done?'Concluído':'Agendado')+'</small><p>'+esc(subjectLabel(r.subject))+'</p><p>'+esc(r.data.detail)+'</p></div></article>';}const logo=/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(profile.logoDataUrl||'')?'<img src="'+esc(profile.logoDataUrl)+'">':'';frame.srcdoc='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Agenda do professor</title><style>@page{size:A4;margin:16mm}*{box-sizing:border-box}body{font:12pt Arial;color:#193c5b;margin:0}header{text-align:center;border-bottom:2px solid #1964ae;padding:10px}header img{max-height:48px;max-width:150px}h1{font-size:24pt}h3{background:#e9f1fb;border-left:4px solid #1964ae;padding:10px;break-after:avoid;text-transform:capitalize}article{display:grid;grid-template-columns:22mm 1fr;gap:5mm;border-bottom:1px solid #d5dfe8;padding:12px 0;break-inside:avoid}time{font-weight:bold}p{margin:5px 0;white-space:pre-wrap;overflow-wrap:anywhere}small{color:#1964ae;font-size:10pt}footer{margin-top:20px;border-top:1px solid #bccddd;padding-top:8px;font-size:10pt}@media print{*{print-color-adjust:exact;-webkit-print-color-adjust:exact}}</style><header>'+logo+'<p><b>'+esc(profile.school||'')+'</b></p></header><h1>Agenda do professor</h1><p>'+esc(profile.teacher||'')+' · '+list.length+' compromisso(s) · '+esc(new Date(list[0].data.when).toLocaleDateString('pt-BR'))+' a '+esc(new Date(list[list.length-1].data.when).toLocaleDateString('pt-BR'))+'</p>'+html+'<footer>Marks Class Studio · Agenda do professor</footer></html>';actions(d,B('Fechar',()=>d.close()),B('Imprimir / Salvar PDF',()=>frame.contentWindow.print(),'primary'));d.append(frame);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();}
function agenda(){const a=agendaRows171(),ids=new Set(a.map(r=>r.id));for(const k of agendaSelected171)if(!ids.has(k))agendaSelected171.delete(k);const chosen=()=>a.filter(r=>agendaSelected171.has(r.id)),bar=actions(body,...(!mobile?[B('+ Novo compromisso',()=>editAgenda(),'primary')]:[]),B('Filtros',agendaFilters171),B('Selecionar todos',()=>{a.forEach(r=>agendaSelected171.add(r.id));render();}),B('Limpar seleção',()=>{agendaSelected171.clear();render();}),B('Visualizar agenda',()=>agendaPrint171(a)),B('Gerar PDF',()=>agendaPrint171(chosen().length?chosen():a)),...(!mobile?[B('Lixeira',()=>open('trash'))]:[]));bar.classList.add('p171-agenda-bar');body.append(E('p',a.length+' compromissos · '+agendaSelected171.size+' selecionados','p171-agenda-count'));let previous='';for(const r of a){const date=new Date(r.data.when),key=day171(date);if(key!==previous){body.append(E('h3',date.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}),'p171-day'));previous=key;}const c=E('article',null,'p171-agenda-row'),check=input('','checkbox');check.checked=agendaSelected171.has(r.id);check.setAttribute('aria-label','Selecionar '+r.title);check.onchange=()=>{if(check.checked)agendaSelected171.add(r.id);else agendaSelected171.delete(r.id);render();};const info=E('div',null,'p171-agenda-info');info.append(E('strong',r.title),E('span',r.data.done?'Concluído':'Agendado',r.data.done?'p171-done':'p171-pending'),E('small',subjectLabel(r.subject)+' · '+(r.data.notify?r.data.lead+' min antes':'Sem lembrete')));c.append(check,E('time',date.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})),info);actions(c,B('Visualizar',()=>agendaPrint171([r])),...(!mobile?[B('Editar',()=>editAgenda(r)),B(r.data.done?'Reabrir':'Concluir',async()=>{await put({...r,data:{...r.data,done:!r.data.done}},r);render();}),B('Excluir',()=>remove(r),'danger')]:[]));body.append(c);}if(!a.length)body.append(E('p','Nenhum compromisso encontrado.'));}
function editAgenda(r){body.replaceChildren();const c=panel(r?'Editar compromisso':'Novo compromisso');const name=input(r?.title),subject=subjectSelect(r?.subject||'other'),when=input(r?new Date(Date.parse(r.data.when)-new Date(r.data.when).getTimezoneOffset()*60000).toISOString().slice(0,16):'','datetime-local'),detail=area(r?.data.detail||''),lead=input(String(r?.data.lead??15),'number'),notify=input('','checkbox');notify.checked=r?.data.notify??true;c.append(field('Nome',name),field('Disciplina',subject),field('Data e horário',when),field('Descrição',detail),field('Antecedência (minutos)',lead),field('Enviar lembrete Push',notify));actions(c,B('Cancelar',render),B('Salvar',async()=>{if(!name.value.trim()||!when.value)throw Error('Preencha nome e data.');await put({id:r?.id||id(),kind:'agenda',title:name.value,subject:subject.value,data:{when:new Date(when.value).toISOString(),detail:detail.value,lead:Number(lead.value),notify:notify.checked,done:r?.data.done||false}},r);render();},'primary'));}
function performance(){const all=live('result').filter(visible);const c=panel('Resultados registrados','Correções salvas explicitamente no Scanner. Ausentes não entram na média.');const opts=(key,label)=>[['',label],...Array.from(new Map(all.map(r=>[r.data[key],r.data[key]])).entries()).filter(x=>x[0]).sort((a,b)=>cmp(a[1],b[1]))];const cls=select(opts('className','Todas as turmas')),yr=select(opts('year','Todos os anos')),term=select(opts('term','Todos os trimestres')),sub=select([['','Todas as disciplinas'],...Object.entries(labels).filter(([k])=>!settings.hidden.includes(k))]),exam=select([['','Todas as avaliações'],...Array.from(new Map(all.map(r=>[r.data.keyId,r.title])).entries())]),student=select(opts('student','Todos os alunos'));const config=fold162('configurações do sorteio',field('Turma',cls),field('Ano',yr),field('Trimestre',term),field('Disciplina',sub),field('Avaliação / gabarito',exam),field('Aluno',student));const out=E('div');body.append(out);function paint(){out.replaceChildren();const rs=all.filter(r=>(!cls.value||r.data.className===cls.value)&&(!yr.value||r.data.year===yr.value)&&(!term.value||r.data.term===term.value)&&(!sub.value||r.subject===sub.value)&&(!exam.value||r.data.keyId===exam.value)&&(!student.value||r.data.student===student.value));const sum=(r,k)=>r.data.items.reduce((a,x)=>a+x[k],0),valid=rs.filter(r=>sum(r,'max')>0);const avg=valid.length?valid.reduce((a,r)=>a+sum(r,'score')/sum(r,'max')*100,0)/valid.length:0;const m=E('article',null,'p158-card');m.append(E('h3',valid.length?'Média de aproveitamento: '+avg.toFixed(1)+'%':'Nenhum resultado disponível'),E('p',rs.length+' correções · '+new Set(rs.map(r=>r.data.studentId)).size+' participantes'));out.append(m);const qs=new Map();for(const r of rs)for(const x of r.data.items){const k=r.data.keyId+'|'+x.number;const z=qs.get(k)||{name:r.title+' · Q'+x.number,score:0,max:0};z.score+=x.score;z.max+=x.max;qs.set(k,z);}for(const z of qs.values()){const p=E('progress');p.max=100;p.value=z.max?z.score/z.max*100:0;const line=E('div',null,'p158-metric');line.append(E('span',z.name+' · '+p.value.toFixed(0)+'%'),p);m.append(line);}for(const r of rs){const a=E('article',null,'p158-card');a.append(E('strong',r.data.student+' · '+sum(r,'score').toFixed(2)+' / '+sum(r,'max').toFixed(2)),E('small',r.title+' · '+r.data.className));if(!mobile)actions(a,B('Excluir',()=>remove(r),'danger'));out.append(a);}}for(const x of [cls,yr,term,sub,exam,student])x.onchange=paint;paint();}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function fold162(label,...nodes){
 const box=E('details',null,'fold162'),grid=E('div'),summary=E('summary');
 const update=()=>summary.textContent=(box.open?'Esconder ':'Mostrar ')+label;
 box.ontoggle=update;update();grid.append(...nodes);box.append(summary,grid);return box;
}
// V171. Each presentation owns its playback and cleanup. No recorded audio is stored.
function audio163(stage,game){
 const bingo=!!game, synth=window.speechSynthesis;
 const ios177=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 const key='mcs-audio163-'+(bingo?'bingo':'draw'),langs=[['pt-BR','Português (Brasil)'],['en-US','Inglês (EUA)'],['en-GB','Inglês (Reino Unido)']];
 const pref={ratePT:.95,rateEN:.9,music:true,chime:true,auto:true,reveal:true,volume:40,voiceVolume:95,rate:1,voices:{},languages:{}};
 try{Object.assign(pref,JSON.parse(localStorage.getItem(key)||'{}'));}catch{}
 if(pref.rate!==1&&!pref.separateRates){
  pref.ratePT=pref.rateEN=pref.rate;
 }

 pref.separateRates=true;
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(pref));}catch{}};
 const gameKey='id-'+game?.id,english=game?.subject==='english';
 const direct=game?.data.items.every(x=>x.word===x.clue);
 const language=pref.languages[gameKey]|| (game?.data.mode==='numbers'?{cue:game.data.numberLang||'pt-BR',answer:game.data.numberLang||'pt-BR'}:null)||{cue:english&&direct?'en-US':'pt-BR',answer:english?'en-US':'pt-BR'};
 let voiceWatch177;
 let pending=false,cleanup=()=>{},ctx,bus,utterance,serial=0,last=null,enabled=pref.enabled??true,closed=false;
 const bar=E('div',null,'sound163'),note=E('small'),buttons=E('div'),options=fold162('opções de áudio'),grid=options.lastChild;
 const mute=B('',()=>setEnabled(!enabled,true)),again=B('Ouvir novamente',()=>say(last));
 note.setAttribute('role','status');buttons.append(mute,again);bar.append(buttons,options,note);
 stage.insertBefore(bar,bingo?stage.firstChild:stage.children[1]);
 function alive(){return !closed&&dialog.open&&stage.isConnected;}
 function stop(){
  serial++;pending=false;clearTimeout(voiceWatch177);
  if(bus){bus.disconnect();bus=null;}
  if(utterance){utterance=null;synth?.cancel();}
 }
 function unlock176(){
  if(!enabled||closed)return;
  try{const C=window.AudioContext||window.webkitAudioContext;if(C){ctx=ctx||new C();if(ctx.state!=='running')void ctx.resume().catch(()=>{note.textContent='Áudio bloqueado. Toque em Testar efeitos.';});}}catch{note.textContent='Efeitos sonoros indisponíveis.';}
 }
 const gesture176=e=>{if(e.isTrusted&&enabled)unlock176();};
 stage.addEventListener('click',gesture176,true);
 function reset(){stop();last=null;again.disabled=true;note.textContent='';}
 function setEnabled(value,persist=false){
  enabled=value;
  if(!enabled)stop();
  if(persist){pref.enabled=value;save();}
  mute.textContent=enabled?'Som ativado':'Som desativado';
  mute.setAttribute('aria-pressed',String(enabled));mute.title=enabled?'Silenciar tudo':'Ativar som';
  again.disabled=!enabled||!last;note.textContent='';
 }
 setEnabled(enabled);
 function setting(k,label,min,max,step){
  const range=min!==undefined,x=input('',range?'range':'checkbox'),wrap=field(label,x);
  if(range){Object.assign(x,{min,max,step,value:pref[k]});}
  else x.checked=pref[k];
  const update=()=>{if(range)wrap.firstChild.textContent=label+' · '+x.value+(k.startsWith('rate')?'×':'%');};
  update();x.oninput=()=>{pref[k]=range?Number(x.value):x.checked;update();save();if(!range&&!x.checked)stop();};
  grid.append(wrap);
 }
 setting('music','Música de suspense');setting('chime','Som do resultado');setting('auto','Narração automática');
 if(bingo&&game.data.mode!=='numbers')setting('reveal','Narrar ao revelar');
 setting('volume','Volume da música',0,100,5);setting('voiceVolume','Volume da voz',0,100,5);setting('ratePT','Velocidade · Português',.6,1.4,.05);
 if(bingo)setting('rateEN','Velocidade · Inglês',.6,1.4,.05);
 const pickers=[];
 function available(lang){
  const tag=lang.toLowerCase();
  return (synth?.getVoices()||[]).filter(v=>(bingo||v.localService)&&v.lang.toLowerCase().replace('_','-').split('-')[0]===tag.split('-')[0])
    .sort((a,b)=>score(b)-score(a));
  function score(v){return 30*Number(v.lang.toLowerCase().replace('_','-')===tag)+12*Number(/natural|neural|enhanced|premium|aprimorad|melhorad/i.test(v.name))-6*Number(/compact|espeak/i.test(v.name))+2*Number(v.localService)+Number(v.default);}
 }
 const voiceId=v=>JSON.stringify([v.voiceURI,v.name,v.lang,v.localService]);
 function chosenVoice(lang,list){
  const id=pref.voices[lang];
  return list.find(v=>voiceId(v)===id)||(id&&list.find(v=>(v.voiceURI||v.name)===id));
 }
 function refresh(){
  for(const {role,choice} of pickers){
   const lang=language[role],list=available(lang);
   choice.replaceChildren(new Option(ios177?'Automática · padrão do iPhone':list.length?'Automática · '+list[0].name:bingo?'Padrão do dispositivo':'Sem voz local em português',''));
   for(const v of list)choice.add(new Option(v.name+' · '+v.lang+(v.localService?'':' · online'),voiceId(v)));
   const chosen=chosenVoice(lang,list);
   choice.value=chosen?voiceId(chosen):'';
  }
 }
 for(const role of bingo&&game.data.mode!=='numbers'?['cue','answer']:['cue']){
  const choice=select([]),line=E('div',null,'voice163'),who=role==='cue'?'pista':'resposta';
  if(bingo){
   const lang=select(langs,language[role]);line.append(field(game.data.mode==='numbers'?'Idioma dos números':'Idioma da '+who,lang));
   lang.onchange=()=>{stop();language[role]=lang.value;pref.languages[gameKey]=language;save();refresh();};
  }
  pickers.push({role,choice});choice.onchange=()=>{stop();pref.voices[language[role]]=choice.value;save();refresh();};
  const sample=input();sample.maxLength=160;
  const example=()=>language[role]==='pt-BR'?(bingo?'Amizade e respeito.':'Ana Beatriz de Oliveira.'):'Have. I have a book.';
  sample.placeholder=example();
  if(bingo)line.querySelector('select').addEventListener('change',()=>{sample.placeholder=example();});
  line.append(field(bingo?'Voz da '+who:'Voz em português',choice),field('Texto para teste',sample),B('Testar voz',()=>say({role,text:sample.value.trim()||example()})));
  grid.append(line);
 }
 grid.append(B('Testar efeitos',()=>{if(!enabled){note.textContent='Ative o som para testar.';return;}stop();unlock176();if(!pref.volume){note.textContent='Aumente o volume dos efeitos.';return;}play([62,69,74,78],.13,.25); }));
 refresh();synth?.addEventListener?.('voiceschanged',refresh);
 function say(item){
  if(!alive()||!item)return;
  stop();note.textContent='';
  if(!enabled){note.textContent='Ative o som para ouvir.';return;}
  if(!synth||!window.SpeechSynthesisUtterance){note.textContent='Narração indisponível neste navegador.';return;}
  const lang=language[item.role]||'pt-BR',list=available(lang),voice=chosenVoice(lang,list)||(!ios177?list[0]:undefined);
  if(!pref.voiceVolume){note.textContent='Aumente o volume da voz.';return;}
  if(!voice&&!bingo&&!mobile){note.textContent='Para narrar nomes, instale uma voz local em português.';return;}
  // Keep original display text, names, cards and PDFs unchanged.
  const englishVoice=lang.startsWith('en');
  function chunks(text){
   let rest=String(text).normalize('NFC').replace(/\s+/gu,' ').trim();
   if(englishVoice&&/^(HAVE|HAS|HAD|HAVING|HEAR|HELP|HOLD|HURT|HIDE|HIT|HOPE|HATE|DO|DID|DOES|GO|GET|SEE|BE|AM|ARE|IS|WAS|WERE|RUN|MAKE|TAKE|SAY|SPEAK|READ|WRITE)$/u.test(rest))rest=rest.toLowerCase();
   const parts=[];
   while(rest.length>180){
    const prefix=rest.slice(0,180);
    const breaks=[...prefix.matchAll(/[.!?;:,]\s+/gu)];
    const boundary=breaks.at(-1)?.index;
    const split=boundary>=70?boundary+1:prefix.lastIndexOf(' ');
    if(split<=0)break;
    parts.push(rest.slice(0,split));rest=rest.slice(split).trim();
   }
   if(rest)parts.push(rest);
   return parts;
  }
  const value=game?.data.mode==='numbers'&&/^[0-9]+$/.test(item.text)&&Number(item.text)<=75?numberName165(Number(item.text),lang):item.text;
  const parts=(Array.isArray(value)?value:[value]).flatMap(chunks);
  const token=serial;
  function next(){
   if(token!==serial||!alive()||!enabled||!parts.length)return;
   const u=utterance=new SpeechSynthesisUtterance(parts.shift());u.lang=voice?.lang?.replace('_','-')||lang;if(voice)u.voice=voice;
   u.rate=englishVoice?pref.rateEN:pref.ratePT;u.volume=pref.voiceVolume/100;
   u.onstart=()=>{if(utterance===u){clearTimeout(voiceWatch177);note.textContent='';}};
   u.onend=()=>{if(utterance===u){clearTimeout(voiceWatch177);utterance=null;if(parts.length)setTimeout(next,bingo?140:260);}};
   u.onerror=()=>{if(utterance===u){clearTimeout(voiceWatch177);utterance=null;note.textContent='Não foi possível narrar. Escolha a voz Automática e teste novamente.';}};
   try{if(synth.paused)synth.resume();synth.speak(u);if(utterance===u)voiceWatch177=setTimeout(()=>{if(utterance===u&&!synth.speaking){stop();note.textContent='A voz não iniciou. Teste a voz automática nas opções de áudio.';}},3500);}catch{u.onerror();}
  }
  next();
 }
 function play(notes,step,length){
  if(!enabled||!alive()||!pref.volume)return;
  try{
   ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
   if(ctx.state!=='running'){const token=serial;void ctx.resume().then(()=>{if(token===serial&&ctx.state==='running')play(notes,step,length);else if(token===serial)note.textContent='Efeitos suspensos pelo dispositivo.';}).catch(()=>{note.textContent='Não foi possível ativar os efeitos.';});return;}
   if(bus)bus.disconnect();bus=ctx.createGain();bus.gain.value=pref.volume/100;bus.connect(ctx.destination);
   const start=ctx.currentTime+.012;
   notes.forEach((m,i)=>{
    const o=ctx.createOscillator(),g=ctx.createGain(),t=start+i*step;
    o.type=i%4===0?'triangle':'sine';o.frequency.value=440*2**((m-69)/12);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.19,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+length);
    o.connect(g);g.connect(bus);o.start(t);o.stop(t+length+.01);
   });
  }catch{note.textContent='Música indisponível neste navegador.';}
 }
 function start(ms){
  reset();unlock176();options.open=false;
  if(pref.music){const tune=[50,57,62,65,53,60,65,69,55,62,67,70,57,64,69,73,62,69,74,77];const count=ms<500?3:20;play(tune.slice(0,count),ms/1000/count,.23);}
  else if(pref.chime&&enabled)play([],0,0);
 }
 function result(text,role='cue'){
  if(!alive())return;
  stop();last={text,role};again.disabled=!enabled;
  if(!enabled)return;
  const chime=pref.chime&&role==='cue';
  const narrate=pref.auto&&(role!=='answer'||pref.reveal);
  if(ios177&&narrate){say(last);if(chime)play([62,69,74,78],.085,.29);return;}
  if(chime)play([62,69,74,78],.085,.29);
  const token=serial;
  pending=narrate;if(pending)setTimeout(()=>{if(serial===token)say(last);},chime?640:0);
 }
 function dispose(){
  cleanup();closed=true;stage.removeEventListener('click',gesture176,true);stop();if(ctx)void ctx.close().catch(()=>{});watch.disconnect();
  synth?.removeEventListener?.('voiceschanged',refresh);dialog.removeEventListener('close',dispose);
 }
 const watch=new MutationObserver(()=>{if(!stage.isConnected)dispose();});
 watch.observe(dialog,{childList:true,subtree:true});dialog.addEventListener('close',dispose);
 return {start,result,reset,alive,immediate:()=>ios177&&enabled&&pref.auto&&pref.voiceVolume>0,reading:()=>pending||!!utterance,onDispose:fn=>{cleanup=fn;},
  languages:()=>language,
  changeLanguages:(cue,answer)=>{
   stop();Object.assign(language,{cue,answer});pref.languages[gameKey]=language;save();
   for(const {role,choice} of pickers){
    const lang=choice.closest('.voice163').querySelector('select');
    lang.value=language[role];lang.dispatchEvent(new Event('change'));
   }
   refresh();
  },resetSpeech:stop,load:value=>setEnabled(pref.enabled??value),enabled:()=>enabled};
}

async function identity163(){
 const root=document.querySelector('.mks-head-v59');
 const school=root?.querySelector('.school-name')?.textContent.trim()||'';
 const teacher=document.querySelector('[data-header="teacher"]')?.textContent.trim()||'';
 const img=root?.querySelector('img.logo');
 let logo='';
 if(img?.src.startsWith('data:image/'))try{
  await img.decode();
  const cvs=E('canvas'),scale=Math.min(360/img.naturalWidth,160/img.naturalHeight,1);
  cvs.width=Math.max(1,Math.round(img.naturalWidth*scale));cvs.height=Math.max(1,Math.round(img.naturalHeight*scale));
  const pen=cvs.getContext('2d');pen.fillStyle='white';pen.fillRect(0,0,cvs.width,cvs.height);
  pen.drawImage(img,0,0,cvs.width,cvs.height);logo=cvs.toDataURL('image/jpeg',.9);
 }catch{}
 return {school,teacher,logo};
}
function project163(stage,groups,cl,palette,full){
 const panel=E('div',null,'project163'),tools=E('div'),viewport=E('div'),sheet=E('div'),grid=E('div'),count=E('strong');
 const prev=B('Anterior',()=>show(page-1)),next=B('Próxima',()=>show(page+1));
 const wasFull=stage.classList.contains('p159-full');
 if(!wasFull)full.click();
 const pairs=groups.every(g=>g.length<=2);
 const name=pairs?'Duplas':'Equipes',pages=[];
 let page=0,disposed=false;
 function close(){
  if(disposed)return;disposed=true;
  ro.disconnect();document.removeEventListener('keydown',key,true);stage.removeEventListener('fullscreenchange',changed);
  panel.remove();stage.classList.remove('projecting163');
  if(!wasFull){stage.classList.remove('p159-full');if(document.fullscreenElement===stage)void document.exitFullscreen().catch(()=>{});}
 }
 function key(e){
  if(e.key==='Escape')close();
  else if(e.key==='ArrowRight')show(page+1);
  else if(e.key==='ArrowLeft')show(page-1);
  else return;
  e.preventDefault();e.stopPropagation();
 }
 function changed(){if(!document.fullscreenElement)close();}
 function show(i){
  if(!pages[i])return;
  page=i;grid.replaceChildren(...pages[i]);prev.disabled=i===0;next.disabled=i===pages.length-1;
  count.textContent=(i+1)+' / '+pages.length;
 }
 const back=B('Voltar ao resultado',close);
 tools.append(prev,count,next,back);panel.append(tools,viewport);viewport.append(sheet);
 const top=E('div');top.append(E('b',name+' · '+cl),E('span',groups.length+' '+name.toLowerCase()+' · '+groups.flat().length+' participantes'));
 sheet.append(top,grid);stage.append(panel);stage.classList.add('projecting163');
 const cols=pairs?Math.min(4,groups.length):Math.min(groups.length,groups.length<=4?2:3);
 grid.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';
 const cards=[];
 groups.forEach((g,i)=>{
  let card;
  function create(start){
   card=E('section');card.style.setProperty('--team',palette[i%palette.length]);
   card.append(E('b',(pairs?'Dupla ':'Equipe ')+String(i+1).padStart(2,'0')+(start?' · continuação':'')));cards.push(card);grid.append(card);
  }
  create(0);
  g.forEach((x,j)=>{
   const line=E('div',x.name);card.append(line);
   if(card.offsetHeight>grid.clientHeight&&j){line.remove();create(j);card.append(line);}
  });
 });
 for(let size=30;size>=18;size--){
  grid.style.fontSize=size+'px';if(grid.scrollHeight<=grid.clientHeight)break;
 }
 grid.replaceChildren();
 for(const card of cards){
  grid.append(card);
  if(grid.scrollHeight>grid.clientHeight&&grid.children.length>1){
   card.remove();pages.push([...grid.children]);grid.replaceChildren(card);
  }
 }
 pages.push([...grid.children]);show(0);
 function fit(){sheet.style.transform='translate(-50%,-50%) scale('+Math.min(viewport.clientWidth/1485,viewport.clientHeight/1050)+')';}
 const ro=new ResizeObserver(fit);ro.observe(viewport);fit();
 document.addEventListener('keydown',key,true);stage.addEventListener('fullscreenchange',changed);
 const removed=new MutationObserver(()=>{if(!panel.isConnected){removed.disconnect();close();}});
 removed.observe(dialog,{childList:true,subtree:true});
 back.focus({preventScroll:true});
}

// Each control stays attached to its original handler and to the active presentation.
const icons170={
 Turma:'M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M12 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M16 4q6 3 0 7M18 15q4 1 4 6',
 Convidados:'M16 21a7 6 0 0 0-14 0M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M19 8v6m-3-3h6',
 Ajustes:'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 Áudio:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
 Histórico:'M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l4 2',
 'Meus bingos':'M2 6q0-2 2-2h5l3 3h8q2 0 2 2v9q0 2-2 2H4q-2 0-2-2zM2 10h20',
 Conteúdo:'M4 20l1-5L17 3l4 4L9 19zM14 6l4 4',
 Cartelas:'M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18',
 Timer:'M21 13a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 1h6M12 8v5l3 2'
};
function action170(name,fn){
 const b=B(name,fn,'shortcut170');
 b.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons170[name]+'"/></svg>');
 return b;
}
function tabs170(host,...buttons){
 const nav=E('div',null,'tabs170');nav.append(...buttons);host.prepend(nav);return nav;
}
function window170(host,title,...nodes){
 const d=E('dialog',null,'popup170'),top=E('div',null,'top170'),box=E('div',null,'content170');
 const close=B('✕',()=>d.close());close.setAttribute('aria-label','Fechar');
 top.append(E('strong',title),close);box.append(...nodes);d.append(top,box);host.append(d);
 d.setAttribute('aria-label',title);
 d.addEventListener('click',e=>{if(e.target===d)d.close()});
 return d;
}
function audio170(host){
 const bar=host.querySelector('.sound163'),again=bar.firstChild.lastChild;
 const d=window170(host,'Áudio',bar);
 bar.querySelector('details').open=true;
 return {button:action170('Áudio',()=>d.showModal()),again};
}

async function draw(){
 const c=panel('Sorteador de alunos'),host=body;let data={classes:[]},schoolError='';try{data=await call('school');}catch(e){schoolError='Turmas indisponíveis. '+e.message;}if(page!=='draw'||!c.isConnected)return;
 const saved=key=>live('draw').find(r=>r.id===key);
 const classes=data.classes.filter(x=>x.students.length&&!/^sem (turma|v.nculo)/i.test(x.name));
 const cls=select(classes.map(x=>[x.id,x.name])),mode=select([['individual','Sortear alunos'],['size','Alunos por equipe'],['groups','Quantidade de grupos']]),n=input('1','number'),absent=E('details'),list=E('div'),used=new Set(),repeat=input('','checkbox');repeat.checked=true;absent.append(E('summary','Selecionar alunos presentes'),list);list.className='p159-roster';const config=fold162('configurações do sorteio',field('Modalidade',mode),field('Quantidade',n),field('Evitar repetição (sorteio individual)',repeat),absent);
 const stage=E('section',null,'p159-draw-stage'),head=E('header'),title=E('h2','Sorteio de alunos'),exit=B('Sair',()=>{if(document.fullscreenElement===stage)void document.exitFullscreen();stage.classList.remove('p159-full');},'p159-exit');
 exit.title='Sair da tela cheia';
 exit.setAttribute('aria-label',exit.title);
 exit.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1466bd" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3v6H3m12-6v6h6M3 15h6v6m6 0v-6h6"/></svg>');
 head.append(title,exit);const wheelWrap=E('div',null,'p159-wheel-wrap'),wheel=E('div',null,'p159-wheel'),pin=E('div',null,'p159-pin'),hub=E('div','SORTEIO','p159-hub'),status=E('p','Pronto para sortear','p159-draw-status'),out=E('div',null,'p159-teams'),stageButtons=E('div',null,'p158-actions');wheel.append(hub);wheelWrap.append(wheel,pin);stage.append(stageButtons,c,head,wheelWrap,status,out);host.append(stage);let current=[],kind='individual',className='',busy=false,angle=0,run=0,file=null;
 const palette=['#2875b6','#25977d','#d9a33d','#815bb6','#e16e73','#3b9ebc','#566e9c','#70a65e'];wheel.style.background=`conic-gradient(${palette.map((x,i)=>`${x} ${i*45}deg ${(i+1)*45}deg`).join(',')})`;
 const audio=audio163(stage);
 const retry=B('Tentar gerar PDF novamente',()=>preparePdf(run)),pdfStatus=E('small');
 retry.hidden=pdfStatus.hidden=true;stage.append(pdfStatus,retry);
 function reset(){setReview(false);snapshot=null;saveResult.hidden=true;project.hidden=true;retry.hidden=pdfStatus.hidden=true;stage.classList.remove('result161','solo161');run++;audio.reset();busy=false;nav.inert=false;go.disabled=again.disabled=false;used.clear();current=[];file=null;out.replaceChildren();status.textContent='Pronto para sortear';pdf.disabled=share.disabled=true;state170();}
 function roster(){reset();list.replaceChildren();for(const a of free()?[]:classes.find(x=>x.id===cls.value)?.students||[]){const x=input('','checkbox');x.checked=true;x.dataset.id=a.id;list.append(field(a.name,x));}}
 const go=B('Girar roleta',spin,'primary'),again=B('Girar novamente',spin,'primary'),pdf=B('Baixar PDF',()=>{if(file)download159(file);}),share=B('WhatsApp PDF',async()=>{if(!file)return;if(!navigator.canShare?.({files:[file]})){download159(file);alert('Este navegador não compartilha arquivos diretamente. O download foi solicitado. Anexe o PDF no WhatsApp.');return;}try{await navigator.share({files:[file]});}catch(e){if(e.name!=='AbortError')throw e;}});pdf.disabled=share.disabled=true;
 const restart=B('Reiniciar',reset);
 const full=B('Tela cheia',()=>{stage.classList.add('p159-full');if(!mobile)try{stage.requestFullscreen?.()?.catch(()=>{});}catch{}});
 stageButtons.append(go,again,restart,pdf,share,full);
 const project=B('Projetar equipes',()=>{audio.resetSpeech();project163(stage,current,className,palette,full);},'primary');
 project.hidden=true;head.insertBefore(project,exit);
 const info=E('small'),notice=E('small');notice.setAttribute('role','status');
 const source=select([...(classes.length?[['school','Turmas cadastradas']]:[]),['free','Sorteio rápido · lista livre']]);
 const free=()=>source.value==='free',titleInput=input(),library=select([]),names=area(),people=E('div',null,'people168');
 names.rows=2;names.placeholder='Um nome por linha ou separados por vírgula';
 const titleField=field('Nome do sorteio',titleInput),libraryField=field('Listas de participantes',library);
 const classField=field('Turma',cls);
 let extras=[],loaded=null,changed=false;
 const entries=()=>free()?extras:[...(classes.find(x=>x.id===cls.value)?.students||[]),...extras];
 const label=()=>free()?titleInput.value.trim()||'Sorteio livre':cls.selectedOptions[0]?.textContent||'Turma';
 const selected=()=>[...list.querySelectorAll('input:checked')].map(x=>x.dataset.id).concat(extras.filter(x=>x.checked).map(x=>x.id));
 function describe(){
  state170();info.textContent=selected().length+' presentes · '+mode.selectedOptions[0].textContent+' ('+n.value+')';

 }
 function update(){
  reset();describe();changed=true;
  notice.textContent=free()?'Lista temporária. Salve para reutilizar.':'Convidados participam só deste sorteio. O cadastro da turma permanece igual.';
 }
 function paintPeople(){
  people.replaceChildren();
  for(const x of extras){
   const line=E('div'),check=input('','checkbox'),who=E('span',x.name);
   check.checked=x.checked;check.setAttribute('aria-label','Presença de '+x.name);
   check.onchange=()=>{x.checked=check.checked;update();};
   const edit=B('Editar',()=>{const value=prompt('Nome do participante',x.name)?.trim();if(!value)return;if(value.length>150)throw Error('Use até 150 caracteres por nome.');x.name=value;paintPeople();update();});
   const remove=B('Remover',()=>{if(!confirm('Retirar '+x.name+' deste sorteio?'))return;extras=extras.filter(y=>y!==x);paintPeople();update();});
   line.append(check,who,edit,remove);people.append(line);
  }
 }
 function addNames(){
  const parsed=names.value.split(/[\n,;]+/).map(v=>v.trim()).filter(Boolean);
  if(!parsed.length)throw Error('Digite ou cole os nomes.');
  if(parsed.some(v=>v.length>150)||parsed.length+extras.length>500)throw Error('Use até 500 nomes de até 150 caracteres.');
  extras.push(...parsed.map(name=>({id:id(),name,checked:true})));names.value='';paintPeople();update();
 }
 const add=B('Adicionar nomes',addNames,'primary'),clear=B('Limpar lista',()=>{
  if(!confirm('Limpar os nomes desta sessão? A lista salva será mantida.'))return;
  extras=[];names.value='';paintPeople();update();
 });
 const editor=fold162('participantes',names,add,clear,people);
 const controls=config.lastChild;
 titleInput.maxLength=100;
 controls.prepend(titleField,libraryField);
 // The phone owns its history. Only the Central writes draw results to the pedagogical store.
 const localKey='mks-local-draws-v169';
 function localRows(){
  try{
   const value=JSON.parse(localStorage.getItem(localKey)||'[]');
   if(!Array.isArray(value))throw Error();
   return value;
  }catch{throw Error('Não foi possível ler o histórico local. Os dados foram preservados.');}
 }
 function localWrite(records){
  try{localStorage.setItem(localKey,JSON.stringify(records));}
  catch{throw Error('O navegador não conseguiu salvar. Baixe o PDF para guardar o resultado.');}
 }
 const historyRows=()=>mobile?localRows():live('drawResult');
 function listRows(){
  const shared=live('freeDraw');
  if(!mobile)return shared;
  try{return [...localRows().filter(x=>x?.kind==='freeDraw'),...shared];}
  catch{return shared;}
 }
 const isLocal=x=>mobile&&x?.local169===true;
 const dateLabel=value=>new Date(value).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});
 const historyList=E('div',null,'results169'),filter=select([]),historyPanel=fold162('histórico de sorteios',
  E('small',mobile?'Salvos somente neste navegador. Limpar os dados do site apaga o histórico local.':'Resultados salvos na nuvem e incluídos no backup completo.'),
  field('Filtrar por turma',filter),historyList);
 historyPanel.classList.add('history169');
 let snapshot=null,inspecting=false;
 const saveResult=B(mobile?'Salvar no celular':'Salvar resultado',async()=>{
  const original=snapshot;
  if(!original||saveResult.disabled)return;
  const name=prompt('Nome do sorteio',original.title);
  if(name===null)return;
  if(!name.trim()||name.trim().length>120)throw Error('Informe um nome de até 120 caracteres.');
  const record={...original,title:name.trim()};
  saveResult.disabled=true;
  try{
   if(mobile)localWrite([record,...localRows().filter(x=>x.id!==record.id)]);
   else await put(record);
   if(snapshot===original&&!busy){
    snapshot=record;saveResult.textContent=mobile?'Salvo no celular':'Salvo na nuvem';if(mobile)saveResult.dataset.p178Label='Salvo';
    status.textContent=record.title;
   }
   filter.value='';paintHistory();
  }catch(e){if(snapshot===original)saveResult.disabled=false;throw e;}
 },'primary');
 const backResult=B('Voltar ao sorteio',()=>{reset();openHistory();});
 saveResult.hidden=backResult.hidden=true;head.insertBefore(saveResult,exit);head.insertBefore(backResult,exit);
 function setReview(active){
  inspecting=active;
  backResult.hidden=!active;
  for(const b of [go,again,restart])b.hidden=active;
  
  c.classList.toggle('review169',active);
 }
 function paintHistory(){
  let records;
  try{records=historyRows().filter(x=>x.kind==='drawResult').sort((a,b)=>b.data.when.localeCompare(a.data.when));}
  catch(e){historyList.textContent=e.message;return;}
  const choice=filter.value,groups=new Map();
  for(const {data:d} of records)if(!groups.has(d.classId))groups.set(d.classId,d.classId?d.className:'Sorteios livres');
  filter.replaceChildren(new Option('Todas as turmas e sorteios livres',''));
  for(const [key,name] of [...groups].sort((a,b)=>cmp(a[1],b[1])))filter.add(new Option(name,key||'@free'));
  filter.value=choice;if(filter.selectedIndex<0)filter.selectedIndex=0;
  historyList.replaceChildren();
  for(const row of records){
   const d=row.data;
   if(![row.title,d.className,...d.groups.flat()].join(' ').toLocaleLowerCase('pt-BR').includes(search.value.trim().toLocaleLowerCase('pt-BR')))continue;
   if(filter.value&&filter.value!==(d.classId||'@free'))continue;
   const card=E('article'),desc=d.kind==='individual'?d.groups[0].length+' sorteado(s)':d.groups.length+' equipes';
   card.append(E('strong',row.title),E('small',d.className+' · '+dateLabel(d.when)+' · '+desc));
   actions(card,B('Ver resultado',()=>{
    if(busy)return;
    archive.close();reset();setReview(true);snapshot=row;
    current=d.groups.map(g=>g.map(name=>({name})));kind=d.kind;className=d.className;
    stage.classList.add('result161');stage.classList.toggle('solo161',kind==='individual'&&current[0].length===1);
    project.hidden=kind==='individual';status.textContent=row.title+' · '+dateLabel(d.when);state170();
    renderTeams(current,kind);void preparePdf(run);host.scrollTop=0;
   }),B('Excluir',async()=>{
    if(!confirm(mobile?'Excluir definitivamente este resultado do celular?':'Mover este resultado para a lixeira pedagógica?'))return;
    if(mobile)localWrite(localRows().filter(x=>x.id!==row.id));
    else await put({...row,deleted:true},row);
    if(snapshot?.id===row.id){snapshot.id=id();saveResult.disabled=false;saveResult.textContent=mobile?'Salvar no celular':'Salvar resultado';if(mobile)saveResult.dataset.p178Label='Salvar';}
    paintHistory();
   },'danger'));
   historyList.append(card);
  }
  if(!historyList.childElementCount)historyList.append(E('small','Nenhum resultado salvo.'));
 }
 filter.onchange=paintHistory;
 historyPanel.firstChild.textContent='Histórico de sorteios';
 function options(key=''){
  library.replaceChildren(new Option('Nova lista temporária',''));
  for(const record of listRows().sort((a,b)=>cmp(a.title,b.title)))library.add(new Option((mobile&&!isLocal(record)?'Central · ':'')+record.title,record.id));
  library.value=key;
 }
 const storeFree=B('Salvar lista',async()=>{
  if(names.value.trim())addNames();
  const quantity=Number(n.value),title=titleInput.value.trim();
  if(!title||title.length>100)throw Error('Dê um nome à lista de até 100 caracteres.');
  if(!Number.isInteger(quantity)||quantity<1||quantity>selected().length)throw Error('Confira a quantidade e os participantes presentes.');
  if(loaded&&(!mobile||isLocal(loaded))&&!confirm('Atualizar a lista salva “'+loaded.title+'”?'))return;
  const key=mobile&&!isLocal(loaded)?id():loaded?.id||id();
  participants.inert=true;
  try{
   const record={id:key,kind:'freeDraw',title,subject:'other',data:{people:extras,quantity,mode:mode.value,repeat:repeat.checked,sound:audio.enabled()}};
   if(mobile)localWrite([{...record,local169:true},...localRows().filter(x=>x.id!==key)]);else await put(record,loaded);
   loaded=listRows().find(x=>x.id===key);options(key);changed=false;notice.textContent=mobile?'Lista salva somente neste navegador.':'Lista salva na Central.';discard.hidden=false;
  }finally{participants.inert=false;}
 },'primary');
 const discard=B('Excluir lista',async()=>{
  if(!loaded||mobile&&!isLocal(loaded)||!confirm(mobile?'Excluir esta lista do celular definitivamente?':'Mover “'+loaded.title+'” para a lixeira pedagógica?'))return;
  participants.inert=true;try{if(mobile)localWrite(localRows().filter(x=>x.id!==loaded.id));else await put({...loaded,deleted:true},loaded);options();loadClass();}finally{participants.inert=false;}
 },'danger');
 controls.append(storeFree,discard);
 c.replaceChildren(field('Origem dos participantes',source),classField,info,config,editor,notice,historyPanel);
 function loadClass(){
  const isFree=free();loaded=isFree?listRows().find(x=>x.id===library.value):null;
  const d=isFree?loaded?.data:null;
  extras=loaded?loaded.data.people.map(x=>({...x})):[];names.value='';changed=false;
  titleInput.value=loaded?.title||'';titleInput.placeholder='Ex.: Reunião de professores';
  classField.hidden=isFree;libraryField.hidden=titleField.hidden=storeFree.hidden=!isFree;
  discard.hidden=!loaded||mobile&&!isLocal(loaded);absent.hidden=isFree;
  storeFree.textContent=mobile?'Salvar lista no celular':'Salvar lista';
  config.open=isFree;editor.open=isFree;
  editor.ontoggle=null;editor.firstChild.textContent=isFree?'Participantes da lista':'Adicionar convidados';
  clear.textContent=isFree?'Limpar lista':'Limpar convidados';
  mode.value=d?.mode||'individual';n.value=String(d?.quantity||1);repeat.checked=d?.repeat??true;audio.load(d?.sound??true);
  roster();restart.disabled=false;notice.textContent='';
  notice.textContent=schoolError;
  paintPeople();describe();
 }
 let priorSource=source.value,priorClass=cls.value;
 function switchList(){
  if((names.value.trim()||(!free()&&extras.length)||(changed&&priorSource==='free')||priorSource==='school'&&extras.length)&&!confirm('Trocar de lista e descartar as alterações temporárias?')){
   source.value=priorSource;cls.value=priorClass;library.value=loaded?.id||'';return;
  }
  if(source.value!==priorSource)options();
  priorSource=source.value;priorClass=cls.value;loadClass();syncSource();
 }
 cls.onchange=source.onchange=library.onchange=switchList;
 mode.onchange=()=>{n.value=mode.value==='individual'?'1':mode.value==='size'?'2':'4';};
 
 titleInput.oninput=update;
 const audioUI=audio170(stage);
 const search=input();search.placeholder='Buscar por nome, turma ou participante';search.type='search';search.setAttribute('aria-label','Pesquisar sorteios');
 search.oninput=paintHistory;
 const sourceField=source.parentElement;
 const participants=window170(stage,'Turma e presença',sourceField,classField,libraryField,titleField,absent);
 const guestWindow=window170(stage,'Participantes e convidados',editor.lastChild);
 const guestHint=E('small');guestWindow.lastChild.prepend(guestHint);
 const settingsWindow=window170(stage,'Ajustes do sorteio',controls);
 const archive=window170(stage,'Histórico de sorteios',search,historyPanel.lastChild);
 archive.lastChild.append(B('Fechar histórico',()=>archive.close()));
 const guestsButton=action170('Convidados',()=>guestWindow.showModal());
 const freeNames=B('Preencher lista',()=>{participants.close();guestWindow.showModal()});
 participants.lastChild.append(freeNames,storeFree,discard,notice,B('Concluir',()=>participants.close(),'primary'));
 guestWindow.lastChild.append(B('Concluir',()=>{if(names.value.trim())addNames();guestWindow.close()},'primary'));
 settingsWindow.lastChild.append(B('Concluir',()=>settingsWindow.close(),'primary'));
 function syncSource(){
  freeNames.hidden=!free();absent.open=!free();guestHint.textContent=free()?'Um nome por linha ou separado por vírgula.':'Os convidados participam desta sessão sem alterar a turma.';
  guestWindow.querySelector('strong').textContent=free()?'Participantes da lista livre':'Convidados';
  guestsButton.lastChild.textContent=free()?'Participantes':'Convidados';
 }
 absent.onchange=update;controls.onchange=update;
 const openHistory=()=>{paintHistory();archive.showModal()};
 const nav=tabs170(stage,action170('Turma',()=>participants.showModal()),guestsButton,action170('Ajustes',()=>settingsWindow.showModal()),audioUI.button,action170('Histórico',openHistory));
 const summary=E('div',null,'summary170'),caption=E('div'),drawControls=E('div',null,'drawControls170');
 caption.append(title,info);drawControls.append(go,again,restart,full);
 summary.append(wheelWrap,caption,drawControls);
 stage.insertBefore(summary,stageButtons);
 head.prepend(status);head.insertBefore(pdf,exit);head.insertBefore(share,exit);head.insertBefore(audioUI.again,exit);
 // V178: portrait-only action labels; retain the original button and handler.
 if(mobile){
  const compact178=(button,label,icon)=>{button.dataset.p178Label=label;button.dataset.p178Icon=icon;};
  compact178(saveResult,'Salvar','save');compact178(pdf,'PDF','pdf');compact178(share,'WhatsApp','share');compact178(audioUI.again,'Ouvir','audio');compact178(exit,'Sair','exit');
 }

 c.remove();stageButtons.remove();
 const selectOptions239=el=>Array.from(el.options,o=>({id:o.value,title:o.textContent}));
 remoteGame239={alive:()=>dialog.open&&stage.isConnected,state:()=>({game:'draw',gameStatus:status.textContent,gameFields:[{id:'class',title:'Turma',value:cls.value,options:selectOptions239(cls)},{id:'mode',title:'Modalidade',value:mode.value,options:selectOptions239(mode)}],gameNumber:Number(n.value)||1,gameActions:[{id:'spin',title:'Girar roleta',enabled:!busy},{id:'repeat',title:'Ouvir novamente',enabled:!audioUI.again.hidden&&!busy},{id:'project',title:'Projetar equipes',enabled:!project.hidden&&!busy},{id:'full',title:'Ampliar roleta',enabled:!busy},{id:'exit',title:'Sair da projeção',enabled:stage.classList.contains('p159-full')},{id:'participants',title:'Turma e presença',enabled:!busy},{id:'settings',title:'Ajustes',enabled:!busy}]}),command:c=>{
 if(busy)throw Error('Aguarde o sorteio.');
 if(c.command==='gameField'){const el=c.item==='class'?cls:c.item==='mode'?mode:null;if(!el||!Array.from(el.options).some(o=>o.value===c.option))throw Error('Opção inválida.');if(el===cls&&free()){source.value='school';source.dispatchEvent(new Event('change',{bubbles:true}));}el.value=c.option;el.dispatchEvent(new Event('change',{bubbles:true}));return;}
 if(c.command==='gameNumber'){n.value=String(Math.max(1,Math.min(500,c.value)));n.dispatchEvent(new Event('change',{bubbles:true}));return;}
 const b={spin:go.hidden?again:go,repeat:audioUI.again,project,full,exit}[c.item];if(b)return press239(b);
 if(c.item==='participants')return participants.showModal();if(c.item==='settings')return settingsWindow.showModal();throw Error('Controle inválido.');
 }};

 function state170(){
  title.textContent=inspecting?className:label();
  info.hidden=inspecting;
  go.hidden=inspecting||!!current.length;again.hidden=inspecting||!current.length;
  restart.hidden=inspecting;nav.hidden=inspecting;
  pdf.hidden=share.hidden=!current.length;audioUI.again.hidden=!current.length||inspecting;
  status.hidden=!current.length&&!busy;
 }
 options();loadClass();syncSource();state170();
 async function spin(){if(busy||inspecting)return;if(names.value.trim())addNames();
 const present=new Set(selected()),a=entries().filter(x=>present.has(x.id));
 if(!a.length){guestWindow.showModal();throw Error('Adicione ou selecione participantes para sortear.');}
 const pool=shuffle(a.filter(x=>mode.value!=='individual'||!repeat.checked||!used.has(x.id))),v=Number(n.value);if(!Number.isInteger(v)||v<1||v>pool.length)throw Error('Quantidade inválida ou alunos esgotados.');const chosen=mode.value==='individual'?[pool.slice(0,v)]:Array.from({length:mode.value==='groups'?v:Math.ceil(pool.length/v)},()=>[]);if(mode.value!=='individual')pool.forEach((x,i)=>chosen[i%chosen.length].push(x));const m=mode.value,cl=label(),ticket=++run;busy=true;nav.inert=true;
 stage.classList.remove('result161','solo161');stage.scrollTop=0;
 if(m==='individual'&&!stage.classList.contains('p159-full')){
  stage.classList.add('p159-full');
  if(!mobile)try{stage.requestFullscreen?.()?.catch(()=>{});}catch{}
 }
 saveResult.hidden=true;go.disabled=again.disabled=true;pdf.disabled=share.disabled=true;file=null;project.hidden=true;retry.hidden=pdfStatus.hidden=true;out.replaceChildren();status.hidden=false;status.textContent='Sorteando…';const ms=matchMedia('(prefers-reduced-motion: reduce)').matches?350:2300;const immediate177=audio.immediate();if(!immediate177)audio.start(ms);angle+=1440+Math.floor(Math.random()*360);wheel.style.transform=`rotate(${angle}deg)`;if(!immediate177)await new Promise(r=>setTimeout(r,ms));if(ticket!==run||!stage.isConnected||!dialog.open)return;busy=false;nav.inert=false;go.disabled=again.disabled=false;stage.classList.add('result161');stage.classList.toggle('solo161',m==='individual'&&v===1);project.hidden=m==='individual';current=chosen;kind=m;className=cl;if(m==='individual')chosen[0].forEach(x=>used.add(x.id));audio.result(chosen.flatMap((g,i)=>{
  const label=m==='individual'?(g.length===1?'Nome sorteado':'Participantes sorteados'):'Equipe '+(i+1);
  const names=g.map(x=>x.name.trim().split(/\s+/u).map((part,j)=>{
   if(part!==part.toLocaleUpperCase('pt-BR')||part.length<2)return part;
   const lower=part.toLocaleLowerCase('pt-BR');
   if(j&&/^(da|das|de|do|dos|e)$/.test(lower))return lower;
   return lower.replace(/(^|[-’'])\p{L}/gu,v=>v.toLocaleUpperCase('pt-BR'));
  }).join(' '));
  if(m==='individual'&&names.length===1)return ['O nome sorteado é '+names[0]+'.'];
  return [label+'.',...names.map(name=>name+'.')];
 }));status.textContent=m==='individual'?'Resultado do sorteio':chosen.length+' equipes';state170();snapshot={id:id(),kind:'drawResult',title:(m==='individual'?'Sorteio':'Equipes')+' · '+cl.slice(0,80),subject:'other',
   data:{classId:free()?'':cls.value,className:cl,when:new Date().toISOString(),kind:m,groups:chosen.map(g=>g.map(x=>x.name))}};
  saveResult.hidden=false;saveResult.disabled=false;saveResult.textContent=mobile?'Salvar no celular':'Salvar resultado';if(mobile)saveResult.dataset.p178Label='Salvar';
  renderTeams(chosen,m);void preparePdf(ticket);
 }
 function renderTeams(chosen,m){
  for(const [i,g] of chosen.entries()){const card=E('article',null,'p159-team');card.style.setProperty('--team',palette[i%palette.length]);card.append(E('h3',m==='individual'?'Participantes sorteados':`Equipe ${String(i+1).padStart(2,'0')}`),E('small',g.length+' participante(s)'));for(const [j,x] of g.entries()){const person=E('div',null,'p159-person');person.append(E('span',String(j+1).padStart(2,'0')),E('strong',x.name));card.append(person);}out.append(card);}}
 
 async function preparePdf(ticket){
  if(!current.length||ticket!==run)return;
  retry.hidden=true;pdfStatus.hidden=false;pdfStatus.textContent='Preparando PDF…';
  try{
   const result=snapshot.data;const profile=window.mksSchoolProfile138?.()||{};
   const identity=!result.classId?{freeDraw:true}:mobile?(saved(result.classId)?.data.identity||{school:profile.school,teacher:profile.teacher,logo:profile.logoDataUrl}):await identity163();
   const f=await teamPdf159({...result,identity});
   if(ticket!==run||!stage.isConnected)return;
   file=f;pdf.disabled=share.disabled=false;pdfStatus.hidden=true;
  }catch(e){
   if(ticket!==run||!stage.isConnected)return;
   pdfStatus.textContent='PDF indisponível. '+e.message;retry.hidden=false;
  }
 }
 stage.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)stage.classList.remove('p159-full');});
}
function download159(file){const u=URL.createObjectURL(file),a=E('a');a.href=u;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);}
function teamPdf159(data){return new Promise((resolve,reject)=>{const f=E('iframe');f.hidden=true;const cleanup=()=>{clearTimeout(t);window.removeEventListener('message',receive);f.remove();};const receive=e=>{if(e.origin!==location.origin||e.source!==f.contentWindow)return;if(e.data?.type==='mks-bingo-ready158')f.contentWindow.postMessage({type:'mks-teams-pdf159',data},location.origin);if(e.data?.type==='mks-teams-done159'){cleanup();if(e.data.error)reject(Error(e.data.error));else if(e.data.blob instanceof Blob)resolve(new File([e.data.blob],'Equipes-'+data.className.replace(/[^\p{L}\p{N} -]/gu,'-')+'.pdf',{type:'application/pdf'}));else reject(Error('PDF inválido.'));}};const t=setTimeout(()=>{cleanup();reject(Error('Gerador indisponível.'));},30000);window.addEventListener('message',receive);f.src='/pedagogical-pdf-v158.html?release=V171';document.body.append(f);});}
async function fullscreen(el){try{if(el.requestFullscreen){await el.requestFullscreen();return;}}catch{}el.classList.toggle('p158-project');}
const session170=new Map();
function bingo(){
 const search=input();search.type='search';search.placeholder='Buscar bingo';search.setAttribute('aria-label','Buscar bingo');body.append(search);
 search.oninput=()=>{for(const item of body.querySelectorAll('.p158-inner'))item.hidden=!item.querySelector('strong').textContent.toLocaleLowerCase('pt-BR').includes(search.value.trim().toLocaleLowerCase('pt-BR'))};
if(!mobile)actions(body,B('+ Novo bingo',()=>editBingo()),B('Lixeira',()=>open('trash')));else body.append(E('p','Bingos preparados na Central, prontos para jogar.','p160-hint'));for(const sub of Object.keys(labels)){if(settings.hidden.includes(sub))continue;const group=live('bingo').filter(r=>r.subject===sub).sort((a,b)=>cmp(a.title,b.title));const c=panel(subjectLabel(sub),group.length+' bingo(s)');for(const r of group){const a=E('article',null,'p158-inner');a.append(E('strong',r.title),E('small',r.data.items.length+' itens · '+r.data.count+' cartelas'));actions(a,B(session170.get(r.id)?.drawn.length?'Continuar':'Jogar',()=>play(r),'primary'),...(mobile?[B('Cartelas / PDF',()=>cards(r))]:[B('Editar',()=>editBingo(r)),B('Cartelas / PDF',()=>cards(r)),B('Duplicar',()=>editBingo({...r,id:null,title:r.title+' — cópia'})),B('Excluir',()=>remove(r),'danger')]));c.append(a);}}}
function generate(items,size,free,count,first){const seen=new Set(),cards=[];if(first){cards.push(first);seen.add(first.join(','));}for(let i=cards.length;i<count;i++){let c,k,tries=0;do{c=shuffle(items.map((_,i)=>i)).slice(0,size*size-Number(free));if(free)c.splice(Math.floor(size*size/2),0,-1);k=c.join(',');if(++tries>1000)throw Error('Não há combinações suficientes.');}while(seen.has(k));seen.add(k);cards.push(c);}return cards;}
// V159: direct words, translations or definitions. Commas inside clues are preserved.
function parseBingo159(raw,mode){
 if(mode==='numbers')return Array.from({length:76},(_,i)=>({word:String(i),clue:String(i)}));
 const lines=String(raw).split(/\r?\n/).map(x=>x.trim()).filter(Boolean),out=[],seen=new Set();
 const add=(word,clue)=>{word=word.trim();clue=clue.trim();if(!word||!clue)throw Error('Preencha palavra e pista em cada item.');if(word.length>100||clue.length>500)throw Error('Palavra ou pista muito longa.');const key=word.toLocaleLowerCase('pt-BR');if(seen.has(key))throw Error('Palavra repetida: '+word);seen.add(key);out.push({word,clue});};
 if(mode==='words'){for(const line of lines)for(const word of line.split(/[,;]+/).map(x=>x.trim()).filter(Boolean))add(word,word);}
 else{for(const line of lines){const p=line.indexOf('|');if(p<0)throw Error('Use palavra | '+(mode==='translation'?'tradução':'definição')+' em cada linha: '+line.slice(0,60));add(line.slice(0,p),line.slice(p+1));}}
 if(out.length>200)throw Error('Limite de 200 palavras por bingo.');return out;
}
function editBingo(r,formatFirst=false,contentFirst=false){
 body.replaceChildren();const c=panel(r?'Editar bingo':'Criar bingo','Escolha o tipo de conteúdo, confira a lista e gere as cartelas.');
 const initialMode=r?.data.mode||(r?.data.items.every(x=>x.word===x.clue)?'words':r?'clues':'words');
 const title=input(r?.title),sub=subjectSelect(r?.subject),mode=select([['words','Palavras (sorteio direto)'],['numbers','Números de 0 a 75'],['translation','Palavra e tradução'],['clues','Palavra e definição / pista']],initialMode),items=area(initialMode==='numbers'?'':r?.data.items.map(x=>initialMode==='words'?x.word:x.word+' | '+x.clue).join('\n')||''),size=select([['3','3 × 3'],['4','4 × 4'],['5','5 × 5']],String(r?.data.size||5)),count=input(String(r?.data.count||40),'number'),per=select([['1','1'],['2','2'],['4','4']],String(r?.data.per||4)),free=input('','checkbox'),theme=select([['blue','Azul'],['green','Verde'],['purple','Roxo'],['mono','Preto e branco']],r?.data.theme||'blue');free.checked=r?.data.free??true;
 const hint=E('p',null,'p159-bingo-hint'),status=E('p',null,'p159-bingo-status'),preview=E('div',null,'p159-bingo-preview');status.setAttribute('role','status');items.rows=8;
 const numberLang=select([['pt-BR','Português (Brasil)'],['en-US','Inglês (EUA)'],['en-GB','Inglês (Reino Unido)']],r?.data.numberLang||'pt-BR');
 const numberField=field('Idioma dos números',numberLang);
 const details=fold162('dados do bingo',field('Nome do bingo',title),field('Disciplina',sub),field('Tipo de bingo',mode),numberField,hint,field('Conteúdo do bingo',items));
 const format=fold162('formato da cartela',field('Formato da cartela',size),field('Quantidade de cartelas',count),field('Cartelas por folha A4',per),field('Centro livre (formato ímpar)',free),field('Modelo visual',theme));
 c.append(status,preview);
 const dataWindow=window170(c,'Conteúdo do bingo',details.lastChild);
 const formatWindow=window170(c,'Formato da cartela',format.lastChild);
 for(const popup of [dataWindow,formatWindow])popup.lastChild.append(B('Concluir',()=>popup.close(),'primary'));
 tabs170(c,action170('Meus bingos',render),action170('Conteúdo',()=>dataWindow.showModal()),action170('Cartelas',()=>formatWindow.showModal()));
 if(!r||formatFirst||contentFirst) (formatFirst?formatWindow:dataWindow).showModal();
 const sample=E('section',null,'sample161');c.append(sample);
 let first=null,signature='';
 function showSample(words,n,f){
  const key=JSON.stringify([words,n,f]);
  if(key!==signature){
   signature=key;
   const existing=r&&JSON.stringify([r.data.items,r.data.size,r.data.free])===key;
   first=existing?r.data.cards[0]:words.length>=n*n-Number(f)?generate(words,n,f,1)[0]:null;
  }
  const grid=E('div',null,'grid161'),card=E('div',null,'card161');
  card.style.setProperty('--ink161',({blue:'#215a96',green:'#267552',purple:'#8053a0',mono:'#111'})[theme.value]);
  card.dataset.per=per.value;grid.style.gridTemplateColumns='repeat('+n+',minmax(0,1fr))';
  let j=0;
  for(let i=0;i<n*n;i++){
   const k=first?first[i]:f&&i===Math.floor(n*n/2)?-1:j++;
   grid.append(E('span',k===-1?'LIVRE':words[k]?.word||'·',k===-1?'free161':''));
  }
  card.append(E('small','MARKS CLASS STUDIO · BINGO'),E('strong',title.value.trim()||'Nome do bingo'),grid);
  sample.replaceChildren(E('strong','Prévia da cartela 01'),card);
 }
 function inspect(){const n=Number(size.value),f=free.checked&&n%2===1,need=n*n-Number(f);free.disabled=n%2===0;const numeric=mode.value==='numbers';items.parentElement.hidden=numeric;numberField.hidden=!numeric;
 hint.textContent=numeric?'Os 76 números de 0 a 75 já estão incluídos.':mode.value==='words'?'Cole palavras separadas por vírgula, ponto e vírgula ou uma por linha. A palavra sorteada é a mesma da cartela.':mode.value==='translation'?'Uma dupla por linha: palavra em inglês | tradução. Escolha a ordem da leitura ao jogar e o idioma das cartelas ao gerar o PDF.':'Uma dupla por linha: palavra | definição. A cartela mostra a palavra; o sorteio mostra a pista.';items.placeholder=mode.value==='words'?'House, School, Family, Dream…':mode.value==='translation'?'House | Casa\nSchool | Escola':'Empatia | Compreender os sentimentos do outro';preview.replaceChildren();sample.replaceChildren();try{const parsed=parseBingo159(items.value,mode.value);showSample(parsed,n,f);status.textContent=numeric?'76 números · lista pronta':parsed.length+' palavras reconhecidas · mínimo '+need+' para este formato'+(parsed.length<need?' · faltam '+(need-parsed.length):' · lista pronta');status.dataset.ok=String(parsed.length>=need);for(const x of parsed.slice(0,8))preview.append(E('span',numeric||mode.value==='words'?x.word:x.word+' · '+x.clue));if(parsed.length>8)preview.append(E('small','+'+(parsed.length-8)+' itens'));return parsed;}catch(e){status.textContent=e.message;status.dataset.ok='false';return null;}}
 title.addEventListener('input',inspect);for(const el of [mode,size,free,theme,per])el.addEventListener('change',inspect);items.addEventListener('input',inspect);inspect();
 async function save(showCards){const words=inspect(),n=Number(size.value),f=free.checked&&n%2===1,k=Number(count.value);if(!title.value.trim())throw Error('Informe o nome do bingo.');if(!words||words.length<n*n-Number(f))throw Error('Confira a lista: são necessárias pelo menos '+(n*n-Number(f))+' palavras diferentes.');if(!Number.isInteger(k)||k<1||k>300)throw Error('Escolha de 1 a 300 cartelas.');const same=r&&JSON.stringify(words)===JSON.stringify(r.data.items)&&n===r.data.size&&f===r.data.free&&k===r.data.count;const d={mode:mode.value,numberLang:numberLang.value,items:words,size:n,free:f,count:k,per:Number(per.value),theme:theme.value,cards:same?r.data.cards:generate(words,n,f,k,first)};if(r?.id&&!same&&!confirm('Alterar palavras ou formato gera novas cartelas. Continuar?'))return;const record={id:r?.id||id(),kind:'bingo',title:title.value.trim(),subject:sub.value,data:d};await put(record,r?.id?r:undefined);if(showCards)cards(rows.find(x=>x.id===record.id)||record);else render();}
 actions(c,B('Cancelar',render),B('Salvar na biblioteca',()=>save(false)),B('Gerar bingo',()=>save(true),'primary'));
}
function numberName165(n,lang){
 const en=lang.startsWith('en');
 const units=(en?'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen':'zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove').split(' ');
 if(n<20)return units[n];
 const tens=(en?'twenty thirty forty fifty sixty seventy':'vinte trinta quarenta cinquenta sessenta setenta').split(' ');
 return tens[Math.floor(n/10)-2]+(n%10?(en?'-':' e ')+units[n%10]:'');
}
function timer165(screen,audio,game,next,getBusy,getRemaining){
 const bar=E('div',null,'pace165'),seconds=input('10','number'),readout=E('output');
 const key='mcs-interval165-'+game.id;
 seconds.min='1';seconds.max='3600';seconds.step='1';seconds.required=true;
 try{seconds.value=localStorage.getItem(key)||'10';}catch{}
 let running=false,handle,deadline=0,remaining=0,since=0;
 const button=B('Iniciar automático',()=>{
  if(running){pause();return;}
  if(!seconds.reportValidity()||!getRemaining())return;
  running=true;button.textContent='Pausar';deadline=0;
  if(!next.started?.()&&getRemaining()===game.data.items.length&&!getBusy())next.click();
  handle=setInterval(tick,100);tick();
 },'primary');
 function pause(){
  if(!running)return;
  if(deadline)remaining=Math.max(0,deadline-window.performance.now());
  running=false;clearInterval(handle);deadline=0;since=0;
  button.textContent='Retomar';readout.textContent='Pausado';
 }
 function reset(){
  pause();remaining=deadline=since=0;button.disabled=false;button.textContent='Iniciar automático';readout.textContent='';
 }
 function drawn(){
  remaining=deadline=since=0;
  if(!getRemaining()){reset();button.disabled=true;readout.textContent='Fim do bingo';}
 }
 function tick(){
  if(!audio.alive()||document.hidden){pause();return;}
  if(!getRemaining()){drawn();return;}
  const now=window.performance.now();
  if(getBusy()){deadline=remaining=0;readout.textContent='Sorteando…';return;}
  if(audio.reading()){
   since=since||now;deadline=remaining=0;readout.textContent='Narrando…';
   if(now-since>60000){pause();readout.textContent='Verifique a voz ou desative o som.';}
   return;
  }
  since=0;
  if(!deadline){deadline=now+(remaining||Number(seconds.value)*1000);remaining=0;}
  if(now>=deadline){deadline=0;next.click();return;}
  const text='Próximo em '+Math.ceil((deadline-now)/1000)+' s';
  if(readout.textContent!==text)readout.textContent=text;
 }
 seconds.oninput=()=>{if(!seconds.validity.valid){pause();return;}deadline=remaining=0;try{localStorage.setItem(key,seconds.value);}catch{}};
 const visibility=()=>{if(document.hidden)pause();};
 document.addEventListener('visibilitychange',visibility);
 audio.onDispose(()=>{pause();document.removeEventListener('visibilitychange',visibility);});
 bar.append(field('Intervalo (s)',seconds),button,readout);screen.append(bar);
 return {pause,reset,drawn,bar,button,readout,seconds,running:()=>running};
}

function play(r){body.replaceChildren();const c=panel(r.title,'Sorteio sem repetição'),screen=E('div',null,'p158-stage p159-bingo-stage'),hist=E('p'),verify=input('','number');let drawn=[],current=-1;const clue=E('h2','Vamos começar?'),answer=E('p');screen.append(E('small','MARKS CLASS BINGO · '+r.title),clue,answer);
 function fit(){
  if(!screen.isConnected)return;
  const wide=screen.classList.contains('p159-full');
  for(const [el,scale,limit] of [[clue,.1,.32],[answer,.064,.21]]){
   let size=Math.max(24,Math.min(screen.clientWidth*scale,wide?160:80));
   el.style.fontSize=size+'px';
   while(size>16&&(el.scrollHeight>innerHeight*limit||el.scrollWidth>el.clientWidth)){
    size=Math.max(16,size-3);el.style.fontSize=size+'px';
   }
  }
 }
 new ResizeObserver(fit).observe(screen);
 new MutationObserver(fit).observe(screen,{childList:true,subtree:true});
 c.append(screen);
 const audio=audio163(screen,r);let ticket=0,busy=false,pace,reverse=false,direction;
 const direct=r.data.items.every(x=>x.word===x.clue),numbers=r.data.mode==='numbers';
 if(r.data.mode==='translation'||(!r.data.mode&&!direct)){
  const row=E('div',null,'pace165');
  const key='mcs-order165-'+r.id,originalLanguages={...audio.languages()};
  direction=select([['pt','Português → Inglês'],['en','Inglês → Português']]);
  if(!r.data.mode){direction.prepend(new Option('Pista → Resposta','default'));direction.value='default';}
  try{const saved=localStorage.getItem(key);if(saved==='en'||saved==='pt')direction.value=saved;}catch{}
  const hint=E('small');
  function order(){
   reverse=direction.value==='en';
   const english=Object.values(audio.languages()).find(x=>x.startsWith('en'))||'en-US';
   if(direction.value==='default')audio.changeLanguages(originalLanguages.cue,originalLanguages.answer);else audio.changeLanguages(reverse?english:'pt-BR',reverse?'pt-BR':english);
   hint.textContent=direction.value==='default'?'':reverse?'Use cartelas em português.':'Use cartelas em inglês.';
   try{localStorage.setItem(key,direction.value);}catch{}
  }
  direction.onchange=order;order();row.append(field('Ordem da leitura',direction),hint);screen.append(row);
 }

 function full(){
  if(screen.classList.contains('p159-full'))return;
  screen.classList.add('p159-full');
  if(!mobile)try{screen.requestFullscreen?.()?.catch(()=>{});}catch{}
  requestAnimationFrame(fit);
 }
 function exit(){
  pace?.pause();if(document.fullscreenElement===screen)void document.exitFullscreen().catch(()=>{});
  screen.classList.remove('p159-full');
 }
 function idle(){
  busy=false;screen.classList.remove('drawing163');next.disabled=false;reveal.disabled=current<0;
 }
 const next=B('Sortear próxima',async()=>{
  if(busy)return;
  const pool=r.data.items.map((_,i)=>i).filter(i=>!drawn.includes(i));
  if(!pool.length)throw Error('Todas as pistas foram sorteadas.');
  if(direction)direction.disabled=true;
  const turn=++ticket,ms=matchMedia('(prefers-reduced-motion: reduce)').matches?350:3000;
  busy=next.disabled=reveal.disabled=true;current=-1;
  clue.textContent='Sorteando…';answer.textContent='';screen.classList.add('drawing163');
  const immediate177=audio.immediate();if(!immediate177)audio.start(ms);full();
  if(!immediate177)await new Promise(resolve=>setTimeout(resolve,ms));
  if(turn!==ticket||!audio.alive())return;
  current=shuffle(pool)[0];drawn.push(current);
  clue.textContent=r.data.items[current][reverse?'word':'clue'];
  hist.textContent=drawn.length+' / '+r.data.items.length+' sorteados';
  idle();update170();audio.result(clue.textContent);pace?.drawn();if(pool.length===1)next.disabled=true;
 });
 const reveal=B('Revelar resposta',()=>{
  if(current<0||busy)return;
  answer.textContent=r.data.items[current][reverse?'clue':'word'];audio.result(answer.textContent,'answer');update170();pace?.drawn();
 });
 reveal.disabled=true;
 if(numbers||direct)reveal.hidden=true;
 if(numbers||r.data.mode==='words'||r.data.mode==='translation'||(!r.data.mode&&direct)){
  const needsAnswer=()=>r.data.mode==='translation'&&current>=0&&!answer.textContent;
  pace=timer165(screen,audio,r,{started:()=>drawn.length>0,click:()=>{if(needsAnswer())reveal.click();else next.click()}},()=>busy,()=>r.data.items.length-drawn.length+Number(needsAnswer()));
 }
 actions(screen,next,reveal,B('Tela cheia',full),B('Sair da tela cheia',exit,'p159-exit'),B('Reiniciar',()=>{
  if(!confirm('Reiniciar esta partida?'))return;
  ticket++;pace?.reset();if(direction)direction.disabled=false;audio.reset();drawn=[];current=-1;idle();clue.textContent='Vamos começar?';answer.textContent=hist.textContent='';update170();
 }),B('Voltar',()=>{ticket++;audio.reset();exit();render();}));
screen.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement){pace?.pause();screen.classList.remove('p159-full');}});screen.append(hist);c.append(field('Número da cartela',verify));actions(c,B('Conferir bingo',()=>{const card=r.data.cards[Number(verify.value)-1];if(!card)throw Error('Cartela inexistente.');const n=r.data.size,ok=x=>x===-1||drawn.includes(x),lines=[];for(let i=0;i<n;i++){lines.push(card.slice(i*n,i*n+n),Array.from({length:n},(_,j)=>card[j*n+i]));}lines.push(Array.from({length:n},(_,i)=>card[i*n+i]),Array.from({length:n},(_,i)=>card[i*n+n-i-1]));alert(card.every(ok)?'Cartela cheia!':lines.some(l=>l.every(ok))?'Bingo em linha ou diagonal!':'Ainda não completou uma linha.');}));
 const controls=screen.querySelector(':scope > .p158-actions'),audioUI=audio170(screen);
 const [fullButton,exitButton,restartButton,returnButton]=Array.from(controls.children).slice(2);
 exitButton.textContent='Sair';returnButton.hidden=true;
 const checkDialog=window170(screen,'Conferir bingo',verify.parentElement,c.lastChild);
 const meter=E('progress'),counter=E('div',null,'meter170'),left=E('span');
 meter.max=r.data.items.length;meter.setAttribute('aria-label','Progresso do bingo');
 counter.append(hist,meter,left);
 const recent=E('div',null,'recent170'),past=E('section',null,'past170'),log=E('div',null,'log170');
 const logDialog=window170(screen,'Histórico de sorteios',log);
 const inspect=popup=>{if(busy)return;pace?.pause();popup.showModal()};
 past.append(E('strong','Últimos sorteios'),action170('Histórico',()=>inspect(logDialog)),recent);
 const content=E('div',null,'log170');
 content.append(E('strong',r.title),E('small',subjectLabel(r.subject)+' · '+r.data.items.length+' itens'));
 const order=direction?.closest('.pace165');
 if(order)content.append(order);
 if(direction)content.append(E('small','A ordem de leitura pode ser alterada antes do primeiro sorteio.'));
 if(!mobile)content.append(B('Editar conteúdo',()=>{if(busy)return;exit();editBingo(r,false,true)}));
 const contents=window170(screen,'Conteúdo do bingo',content);
 const timerButton=action170('Timer',()=>inspect(timerWindow));
 const timerWindow=window170(screen,'Temporizador',pace?.bar||E('p','O bingo de definições avança manualmente.'));
 const ticker=E('small',null,'ticker170');
 if(pace){
  
  pace.button.addEventListener('click',()=>{if(pace.running()&&timerWindow.open)timerWindow.close()});
  new MutationObserver(()=>ticker.textContent=pace.readout.textContent).observe(pace.readout,{childList:true});
 }
 const cardOptions=window170(screen,'Cartelas',E('strong',r.title),E('small',r.data.count+' cartelas · '+r.data.size+' × '+r.data.size),
 B('Cartelas / PDF',()=>{exit();cards(r,reverse)}),...(!mobile?[B('Editar formato',()=>{exit();editBingo(r,true)})]:[]));
 const nav=tabs170(screen,action170('Bingo',()=>{if(!busy)returnButton.click()}),action170('Conteúdo',()=>inspect(contents)),
 action170('Cartelas',()=>inspect(cardOptions)),...(pace?[timerButton]:[]),audioUI.button);
 const mini=E('div',null,'mini170');
 mini.append(audioUI.again,B('Conferir bingo',()=>inspect(checkDialog)),restartButton);
 const caption=screen.querySelector(':scope>small');caption.textContent=r.title;
 const banner=E('div',null,'banner170');banner.append(caption,ticker,fullButton,exitButton);
 nav.after(banner,counter);
 screen.append(mini,past);
 c.classList.add('playing170');
 remoteGame239={alive:()=>dialog.open&&screen.isConnected,state:()=>({game:'bingo',gameStatus:hist.textContent,gameNumber:pace?Number(pace.seconds.value):0,gameTimer:pace?.readout.textContent||'',gameRunning:!!pace?.running(),gameActions:[{id:'next',title:'Sortear próxima',enabled:!next.disabled},{id:'reveal',title:'Revelar resposta',enabled:!reveal.hidden&&!reveal.disabled},{id:'repeat',title:'Ouvir novamente',enabled:drawn.length>0&&!busy},{id:'timer',title:pace?.running()?'Pausar timer':'Iniciar / retomar timer',enabled:!!pace&&!pace.button.disabled},{id:'full',title:'Ampliar bingo',enabled:true},{id:'exit',title:'Sair da projeção',enabled:screen.classList.contains('p159-full')},{id:'audio',title:'Opções de áudio',enabled:!busy},{id:'history',title:'Histórico',enabled:!busy}]}),command:c=>{
 if(c.command==='gameNumber'){if(!pace)throw Error('Este bingo é manual.');pace.seconds.value=String(Math.max(1,Math.min(3600,c.value)));pace.seconds.dispatchEvent(new Event('input',{bubbles:true}));return;}
 if(c.command!=='gameAction')throw Error('Controle inválido.');
 const b={next,reveal,repeat:audioUI.again,timer:pace?.button,full:fullButton,exit:exitButton,audio:audioUI.button}[c.item];if(b)return press239(b);if(c.item==='history'&&!busy)return inspect(logDialog);throw Error('Controle indisponível.');
 }};

 function update170(){
  hist.textContent=drawn.length+' de '+r.data.items.length;meter.value=drawn.length;
  if(mobile)screen.classList.toggle('p178-number',numbers&&current>=0&&!busy);
  left.textContent='Restam '+(r.data.items.length-drawn.length);
  recent.replaceChildren();log.replaceChildren();
  [...drawn].reverse().forEach((index,k)=>{
   const item=r.data.items[index],text=item[reverse?'word':'clue'];
   const label=(drawn.length-k)+' · '+text;
   if(k>0&&k<=5)recent.append(E('span',label));
   log.append(E('div',label+(!direct&&(k||answer.textContent)?' — '+item[reverse?'clue':'word']:'')));
  });
  if(!drawn.length)log.append(E('small','Nenhum sorteio ainda.'));
  next.disabled=drawn.length===r.data.items.length;reveal.disabled=current<0;
  session170.set(r.id,{stamp:r.updatedAt,drawn:[...drawn],reverse,order:direction?.value,answer:answer.textContent});
 }
 const old=session170.get(r.id);
 if(old&&old.stamp===r.updatedAt&&old.drawn.length&&old.drawn.every(i=>r.data.items[i])){
  drawn=old.drawn.slice();current=drawn[drawn.length-1];
  if(direction){direction.value=old.order||(old.reverse?'en':'pt');direction.onchange();direction.disabled=true}
  clue.textContent=r.data.items[current][reverse?'word':'clue'];answer.textContent=old.answer;
 }
 update170();
}
function cards(r,translated=false){body.replaceChildren();
 const d=translated?{...r.data,items:r.data.items.map(x=>({...x,word:x.clue}))}:r.data;const longest=Math.max(...d.items.map(x=>x.word.length));const per=longest>25&&d.per===4?2:d.per;const c=panel('Cartelas · '+r.title,`${d.count} cartelas · ${Math.ceil(d.count/per)} folhas A4${per!==d.per?' · 2 por folha para legibilidade':''}`);if(r.data.mode==='translation'||(!r.data.mode&&r.data.items.some(x=>x.word!==x.clue))){
 const lang=select([['word',r.data.mode?'Inglês · palavra':'Palavra original'],['clue',r.data.mode?'Português · tradução':'Tradução ou pista']],translated?'clue':'word');
 lang.onchange=()=>cards(r,lang.value==='clue');c.append(field('Idioma das cartelas',lang));
 }const print=E('div',null,'p158-print');print.style.setProperty('--bingo-color',({blue:'#215a96',green:'#267552',purple:'#8053a0',mono:'#111'})[d.theme]);for(let start=0;start<d.cards.length;start+=per){const sheet=E('section',null,'p158-sheet');sheet.dataset.per=per;for(const [i,card] of d.cards.slice(start,start+per).entries()){const a=E('article',null,'p158-bcard');a.append(E('strong','MARKS CLASS STUDIO · BINGO'),E('h3',r.title));const grid=E('div',null,'p158-bgrid');grid.style.gridTemplateColumns=`repeat(${d.size},minmax(0,1fr))`;for(const n of card){const word=n===-1?'LIVRE':d.items[n].word;const cell=E('div',word);cell.style.fontSize=(per===4?(word.length>17?8:10):(word.length>25?10:13))+'pt';grid.append(cell);}a.append(grid,E('small','Cartela nº '+String(start+i+1).padStart(3,'0')));sheet.append(a);}print.append(sheet);}const info=E('small','Preparando PDF vetorial…');c.append(info);let file;const download=B('Baixar PDF',()=>{if(!file)return;const url=URL.createObjectURL(file),a=E('a');a.href=url;a.download=file.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}),share=B('WhatsApp PDF',async()=>{if(!file)return;if(!navigator.canShare?.({files:[file]}))throw Error('Compartilhamento direto indisponível neste navegador. Baixe o PDF e anexe no WhatsApp.');try{await navigator.share({files:[file]});}catch(e){if(e.name!=='AbortError')throw e;}});download.disabled=share.disabled=true;actions(c,B('Voltar',render),download,share);body.append(print);const frame=E('iframe');frame.hidden=true;const cleanup=()=>{clearTimeout(timeout);window.removeEventListener('message',receive);frame.remove();};const receive=e=>{if(e.origin!==location.origin||e.source!==frame.contentWindow)return;if(e.data?.type==='mks-bingo-ready158')frame.contentWindow.postMessage({type:'mks-bingo-pdf158',data:{...d,per},title:r.title},location.origin);if(e.data?.type==='mks-bingo-done158'){if(e.data.error)info.textContent=e.data.error;else if(e.data.blob instanceof Blob){file=new File([e.data.blob],r.title.replace(/[\\/:*?"<>|]/g,'-')+(translated?'-PT':r.data.mode==='translation'?'-EN':'')+'.pdf',{type:'application/pdf'});info.textContent='PDF pronto · texto vetorial';download.disabled=share.disabled=false;}cleanup();}};const timeout=setTimeout(()=>{info.textContent='PDF não respondeu. Reabra as cartelas.';cleanup();},60000);window.addEventListener('message',receive);frame.src='/pedagogical-pdf-v158.html?release=V171';document.body.append(frame);}
function trash(){for(const r of rows.filter(r=>r.deleted&&!r.purged)){const c=panel(r.title,r.kind==='drawResult'?'Resultado de sorteio':r.kind==='freeDraw'?'Sorteio livre':r.kind+' · '+subjectLabel(r.subject));actions(c,B('Restaurar',async()=>{await put({...r,deleted:false},r);render();}),B('Excluir definitivamente',async()=>{if(confirm('Excluir definitivamente? Só um backup anterior poderá recuperar o conteúdo.')){await put({...r,purged:true},r);render();}},'danger'));}if(!rows.some(r=>r.deleted&&!r.purged))body.append(E('p','Lixeira pedagógica vazia.'));}
const mobileKeys={scanner:'correctionApp158',activities:'myActivitiesBtn',keys:'answerKeyBtn',questions:'bankTopBtn',weekly:'weeklyMenu127',notes:'v53Notes',build:'mobileBuild158',backup:'mobileBackup158'};
const menuIds=()=>{const nav=document.querySelector(mobile?'#home126 .home-grid126':'#v45Nav');if(!nav)return [];const buttons=[...nav.children].filter(b=>b.tagName==='BUTTON');if(!mobile)buttons.push(...nav.querySelectorAll('button[data-grouped264]'));if(mobile)for(const b of buttons){if(!b.id&&b.dataset.area126)b.id=mobileKeys[b.dataset.area126]||'app158-'+b.dataset.area126;if(!b.id&&b.classList.contains('sc137-home-tile')){const t=b.querySelector('span:not(.sc137-icon)')?.textContent||'';b.id=/Turmas/i.test(t)?'schoolClasses135':/Hor.rio/i.test(t)?'schoolSchedule135':/Aniversariantes/i.test(t)?'schoolBirthdays135':'';}}return buttons.filter(b=>b.id&&!b.hidden&&!['v45Settings','ped158-settings','ped158-trash'].includes(b.id));};const original=new Map();function menuLabel(b){return (b.querySelector('strong')||[...b.children].find(x=>x.tagName==='SPAN'&&!x.classList.contains('mks-nav-count-v61')&&!x.classList.contains('mks-arrow135')&&!x.classList.contains('sc137-icon')&&!x.classList.contains('sc140-home-count')&&x.textContent.trim()))?.textContent?.trim()||[...b.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ').trim()||b.textContent.trim();}
// V193: display-only aliases for the previous default Central menu names.
const centralAliases193={'myActivitiesBtn':['Minhas atividades','Atividades'],'myDocumentsV66':['Meus documentos','Documentos'],'v53Notes':['Bloco de anotações','Anotações'],'ped158-bingo':['Meus Bingos','Bingos'],'schoolClasses135':['Minhas turmas','Turmas'],'schoolSchedule135':['Quadro de horários','Horários']};
const mobileAliases194={'myActivitiesBtn':['Minhas Atividades','Atividades'],'answerKeyBtn':['Meus Gabaritos','Gabarito'],'v53Notes':['Minhas Anotações','Anotações'],'ped158-bingo':['Meus Bingos','Bingo'],'schoolClasses135':['Minhas Turmas','Turmas'],'schoolSchedule135':['Quadro de Horários','Horários']};
function effectiveMenuName193(id){const name=settings.names[id]||original.get(id)||'';const pair=(mobile?mobileAliases194:centralAliases193)[id];if(id==='schoolSchedule135'&&['horário','quadro de horários'].includes(name.trim().toLocaleLowerCase('pt-BR')))return 'Horários';return pair&&name.trim().toLocaleLowerCase('pt-BR')===pair[0].toLocaleLowerCase('pt-BR')?pair[1]:name;}
function applyNames(){document.documentElement.dataset.mksLifeArchived159=String(settings.hidden.includes('life-project'));window.dispatchEvent(new CustomEvent('mks-subject-preferences158',{detail:settings}));const buttons=menuIds();for(const b of buttons){if(!original.has(b.id))original.set(b.id,menuLabel(b));const name=effectiveMenuName193(b.id);if(!name)continue;const label=b.querySelector('strong')||[...b.children].find(x=>x.tagName==='SPAN'&&!x.classList.contains('mks-nav-count-v61')&&!x.classList.contains('mks-arrow135')&&!x.classList.contains('sc137-icon')&&!x.classList.contains('sc140-home-count')&&x.textContent.trim());if(label)label.textContent=name;else{const text=[...b.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());if(text)text.textContent=name;}if(!b.dataset.p158Rename){b.dataset.p158Rename='1';let clickTimer;const labelTarget=()=>b.querySelector('strong')||[...b.children].find(x=>x.tagName==='SPAN'&&!x.classList.contains('mks-nav-count-v61')&&!x.classList.contains('mks-arrow135')&&!x.classList.contains('sc137-icon')&&!x.classList.contains('sc140-home-count')&&x.textContent.trim());b.addEventListener('click',e=>{const l=labelTarget();if(mobile||!e.isTrusted||!l?.contains(e.target))return;e.preventDefault();e.stopImmediatePropagation();clearTimeout(clickTimer);if(e.detail>=2){void renameMenu(b);return;}clickTimer=setTimeout(()=>b.click(),300);},true);}}{const nav=document.querySelector(mobile?'#home126 .home-grid126':'#v45Nav');for(const b of buttons.filter(b=>b.parentElement===nav).sort((a,b)=>a.id==='ped158-settings'?1:b.id==='ped158-settings'?-1:cmp(effectiveMenuName193(a.id),effectiveMenuName193(b.id)))){nav?.append(b);const sub=document.getElementById(b.id+'-fly135');if(sub)nav?.append(sub);}}for(const b of document.querySelectorAll('[data-subject131]')){const k=b.dataset.subject131;if(labels[k]){const label=[...b.children].find(x=>x.tagName==='SPAN'&&!x.classList.contains('mks-nav-count-v61')&&!x.classList.contains('mks-subject-dot131'));if(label)label.textContent=subjectLabel(k);b.hidden=settings.hidden.includes(k);}}}
async function renameMenu(b){try{await refresh();const k=b.id,old=settings.names[k]||original.get(k)||menuLabel(b);const value=prompt('Novo nome do menu',old)?.trim();if(!value||value===old)return;if(menuIds().some(x=>x.id!==k&&cmp(settings.names[x.id]||original.get(x.id)||menuLabel(x),value)===0))throw Error('Já existe um menu com esse nome.');const record=live('settings')[0];await put({id:'settings',kind:'settings',title:'Personalização',subject:'other',data:{...settings,names:{...settings.names,[k]:value}}},record);}catch(e){alert(e.message);}}
async function saveSettings(data){const old=live('settings')[0];await put({id:'settings',kind:'settings',title:'Personalização',subject:'other',data},old);render();}
function personalize(){const c=panel('Nomes e organização','Identificadores internos permanecem estáveis. Inglês é permanente. Arquive ou reative Projeto de Vida sem apagar materiais.');for(const b of menuIds()){const k=b.id,v=input(settings.names[k]||original.get(k)||menuLabel(b));const line=field(original.get(k)||menuLabel(b),v);actions(line,B('Salvar nome',async()=>{const value=v.value.trim();if(!value)throw Error('Informe o nome.');if(menuIds().some(x=>x.id!==k&&cmp(settings.names[x.id]||original.get(x.id)||menuLabel(x),value)===0))throw Error('Já existe um menu com esse nome.');await saveSettings({...settings,names:{...settings.names,[k]:value}});}));c.append(line);}for(const k of ['english','life-project']){const v=input(subjectLabel(k)),line=field(labels[k],v);actions(line,B('Renomear',()=>saveSettings({...settings,names:{...settings.names,['subject-'+k]:v.value.trim()||labels[k]}})),...(k==='english'?[E('small','Disciplina permanente')]:[B(settings.hidden.includes(k)?'Reativar':'Arquivar',async()=>{if(confirm('Alterar a visibilidade desta disciplina? Nenhum material será apagado.'))await saveSettings({...settings,hidden:settings.hidden.includes(k)?settings.hidden.filter(x=>x!==k):[...settings.hidden,k]});})]),B('Excluir dados pedagógicos',async()=>{const list=rows.filter(r=>r.subject===k&&!r.deleted);if(confirm('Enviar '+list.length+' novos registros pedagógicos à lixeira? Materiais antigos da Central não serão alterados.')){for(const r of list)await put({...r,deleted:true},r);render();}},'danger'));c.append(line);}actions(c,B('Conferir contador de atividades',async()=>{const j=await call('counts'),local=window.mksActivityCounts158?.();alert(Object.keys(labels).map(k=>labels[k]+': '+j.counts[k]+' na nuvem (App)'+(local?' · '+local[k].local+' na Central local · '+local[k].appEligible+' elegíveis · '+local[k].pending+' pendentes':'')).join('\n'));}),B('Restaurar nomes originais',()=>saveSettings({...settings,names:{}})),B('Lixeira pedagógica',()=>open('trash')));}
const style=E('style');style.textContent=`.p158-dialog{position:fixed;inset:0;margin:auto;width:min(880px,100%);height:min(94dvh,900px);max-width:100%;max-height:100%;padding:0;border:1px solid #c8d9eb;border-radius:14px;background:#edf3f9;color:#183451;font:15px system-ui;z-index:2147483000;box-sizing:border-box}.p158-dialog::backdrop{background:#102b4866}.p158-dialog>header{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px;background:#183e66;color:white;position:static}.p158-body{padding:12px;overflow:auto;height:calc(100% - 65px);box-sizing:border-box}.p158-card{background:white;border:1px solid #d4e0ed;border-radius:12px;padding:14px;margin:10px 0;display:grid;gap:8px}.p158-card h3,.p158-card p{margin:0;overflow-wrap:anywhere}.p158-card small{color:#526982;display:block}.p158-dialog button{background:#e8f0fa!important;color:#194e80!important;border:1px solid #c8d9eb!important;border-radius:8px!important;padding:9px!important;min-height:40px;font:600 13px system-ui!important;white-space:normal}.p158-dialog button.primary{background:#185b98!important;color:#fff!important}.p158-dialog button.danger{color:#a32b39!important}.p158-actions{display:flex;flex-wrap:wrap;gap:6px;margin:5px 0}.p158-dialog label{display:grid;gap:4px;font-size:13px}.p158-dialog input:not([type=checkbox]),.p158-dialog select,.p158-dialog textarea{width:100%;box-sizing:border-box;background:white;color:#183451;border:1px solid #c8d9eb;border-radius:7px;padding:8px;font-size:16px}.p158-inner{border-top:1px solid #d4e0ed;padding-top:10px}.p158-metric{display:grid;gap:4px}.p158-metric progress{width:100%}.p158-stage,.p158-project,.p158-stage:fullscreen{background:#173b61;color:white;text-align:center;padding:30px;border-radius:12px}.p158-stage h2{font-size:clamp(24px,5vw,65px)}.p158-stage p{font-size:clamp(18px,4vw,40px)}.p158-sheet{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4mm;padding:5mm;background:white;margin:10px auto;box-sizing:border-box;max-width:210mm}.p158-sheet[data-per='1'],.p158-sheet[data-per='2']{grid-template-columns:1fr}.p158-bcard{border:1px solid var(--bingo-color);padding:3mm;text-align:center;color:var(--bingo-color);break-inside:avoid}.p158-bcard h3{margin:2mm 0;font-size:12pt}.p158-bgrid{display:grid;gap:1px}.p158-bgrid>div{border:1px solid var(--bingo-color);min-height:12mm;display:grid;place-items:center;overflow-wrap:anywhere;line-height:1.1;padding:1mm}.p158-sheet[data-per='1'] .p158-bgrid>div{min-height:30mm}@media print{body.p158-printing>*:not(.p158-dialog){display:none!important}body.p158-printing .p158-dialog{position:static!important;display:block!important;width:auto!important;height:auto!important;max-height:none!important;overflow:visible!important;border:none!important}body.p158-printing .p158-dialog>header,body.p158-printing .p158-body>.p158-card{display:none!important}body.p158-printing .p158-body{height:auto!important;overflow:visible!important;padding:0!important}body.p158-printing .p158-sheet{width:190mm;min-height:0;break-after:page;margin:0;padding:0;print-color-adjust:exact;-webkit-print-color-adjust:exact}body.p158-printing .p158-sheet:last-child{break-after:auto}}`;document.head.append(style);const css159=E('link');css159.rel='stylesheet';css159.href='/pedagogical-v159.css?release=V178';document.head.append(css159);
function paintCounts175(){const [start,end]=period171('week');for(const [kind,n] of [['agenda',live('agenda').filter(visible).filter(r=>!r.data.done&&day171(r.data.when)>=start&&day171(r.data.when)<=end).length],['performance',live('result').filter(visible).length],['bingo',live('bingo').filter(visible).length]]){const b=document.getElementById('ped158-'+kind);if(!b)continue;let tag=b.querySelector(mobile?'.sc140-home-count':'.mks-nav-count-v61');if(!tag){tag=E('span','—',mobile?'sc140-home-count':'mks-nav-count-v61');b.append(tag);}tag.textContent=ready?String(n):'—';tag.title=ready?n+' registros':'Total não confirmado';}}
let countRead175=0;function refreshCounts175(){if(Date.now()-countRead175<300000)return;countRead175=Date.now();void refresh().catch(()=>{});}
function init(){const nav=document.querySelector(mobile?'#home126 .home-grid126':'#v45Nav');if(!nav)return false;for(const [key,title] of Object.entries(titles)){if(['settings','trash'].includes(key))continue;if(document.getElementById('ped158-'+key))continue;const b=B(title,()=>open(key));b.id='ped158-'+key;const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class','ui-icon v471-nav-icon');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.7');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',({agenda:'M3 5h18v16H3zM7 3v4M17 3v4M3 10h18M7 14h3m4 0h3M7 17h3',performance:'M3 20h18M5 16V9h3v7M11 16V5h3v11M17 16v-5h3v5',draw:'M3 6h3c5 0 5 12 12 12h3m-4-4 4 4-4 4M3 18h3c5 0 5-12 12-12h3m-4-4 4 4-4 4',bingo:'M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18'})[key]);svg.append(path);b.replaceChildren(svg,E(mobile?'strong':'span',title));if(mobile)b.className='home-card126 p160-home-tile';nav.append(b);}applyNames();paintCounts175();refreshCounts175();window.addEventListener('focus',()=>{void refreshSettings().catch(()=>{});refreshCounts175();});document.addEventListener('visibilitychange',()=>{if(!document.hidden)void refreshSettings().catch(()=>{});});return true;}
if(!init()){const observer=new MutationObserver(()=>{if(init())observer.disconnect();});observer.observe(document.body,{childList:true,subtree:true});}
})();
