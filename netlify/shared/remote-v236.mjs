// Ephemeral, opt-in remote control. Never stores credentials or document contents.
const commands=new Set('open browse select prev next stepPrev stepNext minus plus width page zoom pan play back10 next10 speed reveal answer keys nextQuestion curtain board timerStart timerPause timerAdd timerOff mediaWide docWide split layout hand pen highlight erase clear back full previewAula module native laser244 shade244 type242 nativeSearch resourceBrowse resourcePreview resourceProject libraryItem libraryFolder libraryPlaylist libraryRoot libraryQueue libraryStop libraryNext libraryPrev libraryVolume librarySeek libraryRepeat libraryShuffle home fullToggle touchMove touchScroll touchClick touchRight touchDouble touchDrag gameAction gameField gameNumber boardAction boardText'.split(' '));
const modules=new Set('aula audio video questions activities documents keys agenda performance draw bingo notes schedule classes birthdays maps plan skills images organize mount editor whiteboard weekly'.split(' '));
const kinds=new Set(['route','favorite','recent','activities','questions','keys','weekly','audio','video']);
const hex=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),v=>v.toString(16).padStart(2,'0')).join('');
const codeOk=v=>typeof v==='string'&&/^[a-f0-9]{12}$/.test(v);
const idOk=v=>typeof v==='string'&&/^[\w-]{1,150}$/.test(v);
const str=(v,n=180)=>typeof v==='string'?v.slice(0,n):'';
const num=(v,min,max)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):min;
function cleanCommand(b){
 if(!commands.has(b.command)||!idOk(b.id))return null;
 const c={id:b.id,command:b.command};
 if(c.command==='module'){if(!modules.has(b.module))return null;c.module=b.module;}
 if(['native','resourcePreview','resourceProject','libraryItem','libraryFolder','libraryPlaylist'].includes(c.command)){if(!idOk(b.item))return null;c.item=b.item;}
 if(c.command==='type242'){if(typeof b.text!=='string'||!b.text.length||b.text.length>1000)return null;c.text=b.text;}
 if(c.command==='nativeSearch')c.query=str(b.query,150);
 if(c.command==='resourceProject'||c.command==='resourcePreview')c.version=Math.round(num(b.version,1,10000));
 if(c.command==='resourceBrowse'){if(!kinds.has(b.kind)&&b.kind!=='documents')return null;c.kind=b.kind;}
 if(c.command==='libraryVolume'||c.command==='librarySeek')c.value=num(b.value,0,100);

 if(['browse','select','previewAula'].includes(c.command)){if(!kinds.has(b.kind))return null;c.kind=b.kind;if(c.command!=='browse'){if(!idOk(b.item))return null;c.item=b.item;c.version=Math.round(num(b.version,1,10000));c.combine=b.combine===true;}}
 if(c.command==='zoom')c.value=num(b.value,25,350);
 if(c.command==='speed')c.value=num(b.value,.5,2);
 if(c.command==='timerStart')c.value=num(b.value,0,720);
 if(['pan','touchMove','touchScroll','touchDrag'].includes(c.command)){if(typeof b.x!=='number'||typeof b.y!=='number'||!Number.isFinite(b.x)||!Number.isFinite(b.y))return null;c.x=num(b.x,-1,1);c.y=num(b.y,-1,1);}
 if(['gameAction','gameField','boardAction'].includes(c.command)){if(!idOk(b.item))return null;c.item=b.item;}
 if(c.command==='gameField'){if(!idOk(b.option))return null;c.option=b.option;}
 if(c.command==='gameNumber')c.value=Math.round(num(b.value,1,3600));
 if(c.command==='boardText'){c.text=str(b.text,2000);if(!c.text.trim())return null;}
 return c;
}
function cleanState(s){
 s=s&&typeof s==='object'?s:{};
 return {game:['draw','bingo'].includes(s.game)?s.game:'',gameStatus:str(s.gameStatus,180),gameTimer:str(s.gameTimer,80),gameRunning:s.gameRunning===true,gameNumber:num(s.gameNumber,0,3600),gameActions:Array.isArray(s.gameActions)?s.gameActions.slice(0,20).filter(r=>idOk(r?.id)).map(r=>({id:r.id,title:str(r.title,80),enabled:r.enabled===true})):[],gameFields:Array.isArray(s.gameFields)?s.gameFields.slice(0,5).filter(r=>idOk(r?.id)).map(r=>({id:r.id,title:str(r.title,80),value:str(r.value,150),options:Array.isArray(r.options)?r.options.slice(0,100).filter(o=>idOk(o?.id)).map(o=>({id:o.id,title:str(o.title,80)})):[]})):[],boardTools:s.boardTools===true,fullPending:s.fullPending===true,module:modules.has(s.module)?s.module:'',screen:str(s.screen,180),view:str(s.view,40),menu:Array.isArray(s.menu)?s.menu.slice(0,35).filter(r=>modules.has(r?.id)).map(r=>({id:r.id,title:str(r.title,80)})):[],actions:Array.isArray(s.actions)?s.actions.slice(0,250).filter(r=>idOk(r?.id)).map(r=>({id:r.id,title:str(r.title,200),detail:str(r.detail,180)})):[],searchable:s.searchable===true,libraryPath:str(s.libraryPath,180),volume:num(s.volume,0,100),shuffle:s.shuffle===true,repeat:str(s.repeat,20),active:s.active===true,board:s.board===true,title:str(s.title),route:str(s.route),page:num(s.page,0,10000),pages:num(s.pages,0,10000),step:num(s.step,0,3000),steps:num(s.steps,0,3000),zoom:num(s.zoom,25,350),media:s.media===true,playing:s.playing===true,position:num(s.position,0,864000),duration:num(s.duration,0,864000),curtain:s.curtain===true,answer:s.answer===true,keys:s.keys===true,brush:str(s.brush,20),timer:num(s.timer,0,864000),timerRunning:s.timerRunning===true,full:s.full===true,choicesKind:kinds.has(s.choicesKind)||s.choicesKind==='documents'?s.choicesKind:'',choices:Array.isArray(s.choices)?s.choices.slice(0,1000).filter(r=>idOk(r?.id)).map(r=>({id:r.id,title:str(r.title),version:Math.round(num(r.version,1,10000)),folder:str(r.folder,120),type:['folder','playlist','track'].includes(r.type)?r.type:'',grade:str(r.grade,100),component:str(r.component,100),versions:Array.isArray(r.versions)?r.versions.filter(v=>Number.isInteger(v)&&v>0&&v<=10000).slice(0,40):[]})):[],ack:idOk(s.ack)?s.ack:'',result:str(s.result,300),success:s.success===true};
}
const result=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store, private'}});
const fail=(error,status=400)=>result({ok:false,error},status);
export async function remote236(b,store,device=null,clock=Date.now){
 const now=clock(),mobile=!!device,op=b.op;
 if(op==='create'&&!mobile){
  const code=hex(6),secret=hex(32),base='remote236/'+code+'/';
  await store.setJSON(base+'session',{secret,expires:now+2*3600000,created:now});
  await store.setJSON(base+'state',{at:now,...cleanState(b.state)});
  return result({ok:true,code,secret,expires:now+2*3600000});
 }
 if(!codeOk(b.code))return fail('Código inválido.');
 const base='remote236/'+b.code+'/',get=k=>store.get(base+k,{type:'json'}),set=(k,v)=>store.setJSON(base+k,v);
 const session=await get('session');
 if(!session||session.expires<=now)return fail('Sessão encerrada ou expirada.',410);
 if(!mobile&&b.secret!==session.secret)return fail('Sessão inválida.',403);
 if(!mobile&&op==='end'){await store.delete(base+'session');await Promise.all(['state','pair','approved','command','offer241','answer241'].map(k=>store.delete(base+k).catch(()=>{})));return result({ok:true});}
 const [state,approved,pair]=await Promise.all(['state','approved','pair'].map(get));
 const fresh=state&&now-state.at<18000;
 if(op==='signal241'){
  if(!approved||(mobile&&approved.device!==device.id))return fail('Pareamento necessário.',403);
  if(!fresh||!idOk(b.ticket)||typeof b.sdp!=='string'||!b.sdp.startsWith('v=0')||b.sdp.length>24000)return fail('Negociação inválida.');
  if(!mobile&&(await get('offer241'))?.ticket!==b.ticket)return fail('Conexão substituída.',409);
  await set(mobile?'offer241':'answer241',{ticket:b.ticket,sdp:b.sdp,at:now});
  return result({ok:true});
 }
 async function signal241(){
  if(!approved||!b.negotiate241)return null;
  const item=await get(mobile?'answer241':'offer241');
  return item&&now-item.at<30000?item:null;
 }
 if(mobile&&op==='pair'){
  if(!fresh)return fail('Central não está disponível. Abra o controle na Central.',409);
  if(approved&&approved.device!==device.id)return fail('Já existe outro dispositivo conectado.',409);
  if(!approved)await set('pair',{device:device.id,name:str(device.name,80)||'Dispositivo autorizado',at:now});
  return result({ok:true,approved:approved?.device===device.id});
 }
 if(!mobile&&op==='approve'){
  if(approved||!pair||pair.device!==b.device||now-pair.at>120000)return fail('Solicitação expirou ou mudou.',409);
  await set('approved',{device:pair.device,name:pair.name,at:now});return result({ok:true});
 }
 if(!mobile&&op==='poll'){
  const next={at:now,...cleanState(b.state)};await set('state',next);
  const command=approved?await get('command'):null;
  return result({ok:true,connected:!!approved,signal241:await signal241(),pending:!approved&&pair&&now-pair.at<120000?{device:pair.device,name:pair.name}:null,name:approved?.name||'',command:command&&command.device===approved.device&&now-command.at<12000&&command.id!==next.ack?command:null});
 }
 if(mobile){
  if(op==='status'){if(approved&&approved.device!==device.id)return fail('Sessão pertence a outro dispositivo.',403);if(!approved&&pair?.device!==device.id)return fail('Solicite o pareamento novamente.',403);return result({ok:true,approved:approved?.device===device.id,online:!!fresh,signal241:await signal241(),state:approved?.device===device.id&&fresh?state:null});}
  if(approved?.device!==device.id)return fail('Autorize o controle na Central.',403);
  if(op==='disconnect'){await store.delete(base+'session');await Promise.all(['state','pair','approved','command','offer241','answer241'].map(k=>store.delete(base+k).catch(()=>{})));return result({ok:true});}
  if(op==='send'){
   if(!fresh)return fail('Central sem conexão. Comando não enviado.',409);
   const c=cleanCommand(b);if(!c)return fail('Comando inválido.');
   const old=await get('command');
   if(old&&old.id===c.id)return result({ok:true,id:c.id});
   if(old&&old.id!==state.ack&&now-old.at<12000)return fail('Aguarde a confirmação do comando anterior.',409);
   await set('command',{...c,device:device.id,at:now});return result({ok:true,id:c.id});
  }
 }
 return fail('Operação não permitida.',403);
}
