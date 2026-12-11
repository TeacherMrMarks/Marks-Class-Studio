// Navigation only. The private app token never grants administrative rights.
const path141='/.netlify/functions/scanner-v68';
const returnKey141='mks-mode-v141-return',adminKey141='mks-mode-v141-admin';
export const fromApp141=()=>new URLSearchParams(location.search).get('modo')==='central'&&(location.pathname===path141||location.pathname==='/');
export function adminEntered141(){try{return sessionStorage.getItem(adminKey141)==='1';}catch{return false;}}
export function markAdmin141(){try{sessionStorage.setItem(adminKey141,'1');}catch{}}
function token141(){try{const t=sessionStorage.getItem(returnKey141)||'';return /^[a-f0-9]{64}$/.test(t)?t:'';}catch{return '';}}
export function returnApp141(keepAdmin=false){const t=token141();if(!t){alert('O acesso privado desta sessão não está disponível. Abra o aplicativo pelo link privado original.');return false;}try{if(keepAdmin){sessionStorage.setItem(adminKey141,'1');sessionStorage.setItem('mks-mode-v141-app-entered','1');}else sessionStorage.removeItem(adminKey141);}catch{}location.replace(path141+(keepAdmin?'':'?modo=acesso')+'#'+t);return true;}
// Reuse only an existing private link on the same origin, or ask once for it.
export async function prepareApp141(){
 const valid=async(t:string)=>{if(!/^[a-f0-9]{64}$/.test(t))return false;try{const r=await fetch(path141,{method:'POST',cache:'no-store',headers:{'Content-Type':'application/json',Authorization:'Bearer '+t},body:JSON.stringify({action:'mobile-list'}),signal:AbortSignal.timeout(10000)});return r.ok&&(await r.json()).ok===true;}catch{return false;}};
 const parse=(raw:string)=>{try{const u=new URL(raw);return u.origin===location.origin&&u.pathname===path141&&!u.username&&!u.password?u.hash.slice(1):'';}catch{return '';}};
 const candidates=new Set<string>();if(token141())candidates.add(token141());try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i)||'';if(k.startsWith('private-scanner-link-v128:'))candidates.add(parse(localStorage.getItem(k)||''));}}catch{}
 for(const t of candidates){if(await valid(t)){sessionStorage.setItem(returnKey141,t);return true;}}
 const raw=prompt('Cole o link privado original do aplicativo deste mesmo endereço. Você pode recuperá-lo em Acesso móvel.','');if(!raw)return false;const t=parse(raw.trim());if(!await valid(t)){alert('Link privado inválido, revogado ou não confirmado. Confira a conexão e o endereço.');return false;}sessionStorage.setItem(returnKey141,t);return true;
}
export function addAuthReturn141(host:HTMLElement){if(!fromApp141())return;const b=document.createElement('button');b.type='button';b.className='btn ghost';b.textContent='← Voltar à escolha de acesso';b.onclick=()=>returnApp141();host.querySelector('.auth-card')?.append(b);}
export function setupCentral141(onExit:(switchOnly:boolean)=>Promise<boolean>){
 const phone=matchMedia('(max-width: 700px) and (pointer: coarse)');
 const apply=()=>document.documentElement.classList.toggle('mks-phone141',phone.matches);apply();phone.addEventListener('change',apply);
 const chrome=document.querySelector<HTMLElement>('.v84-chrome');if(!chrome)return;
 const measure=()=>{if(document.documentElement.classList.contains('mks-phone141'))document.documentElement.style.setProperty('--mks-chrome-bottom141',Math.max(0,Math.ceil(chrome.getBoundingClientRect().bottom))+'px');};
 new ResizeObserver(measure).observe(chrome);window.addEventListener('resize',measure);measure();
 const create=(switchOnly:boolean)=>{const b=document.createElement('button');b.type='button';b.className=switchOnly?'mks-switch141':'mks-return141';b.setAttribute('aria-label',switchOnly?'Modo Aplicativo':'Sair da área administrativa');b.innerHTML=switchOnly?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/></svg><span>Modo Aplicativo</span>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M10 17l5-5-5-5m5 5H3m9-9h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/></svg><span>Sair</span>';b.onclick=async()=>{if(b.disabled)return;b.disabled=true;try{if(switchOnly&&!await prepareApp141())return;await onExit(switchOnly);}catch(e){alert('Não foi possível concluir com segurança. '+(e instanceof Error?e.message:String(e)));}finally{b.disabled=false;}};return b;};
 const rail=chrome.querySelector('.v84-rail-switch');rail?.append(create(true));if(fromApp141())rail?.append(create(false));
 // Keep the normal desktop chrome unchanged. The action is available under Minha conta.
 const logout=document.getElementById('logoutBtn');if(logout){const settings=create(true);settings.classList.add('btn','ghost','mks-switch-settings141');logout.before(settings);}
}
