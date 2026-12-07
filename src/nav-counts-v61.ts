// Read-only navigation counters. No requests or mutations of application records.
export type CounterV61={id:string;label:string;read:()=>number};
export function uniqueCountV61(rows:readonly {id:string}[]):number{return new Set(rows.map(r=>r.id)).size;}
type QuestionCountV61={extraQuestions?:QuestionCountV61[];subquestions?:unknown[]};
// Mirror expandQuestions without parsing HTML or looking up curricular metadata.
export function individualQuestionsV61(q:QuestionCountV61):number{
 const own=q.subquestions?.length||1;
 return own+(q.extraQuestions||[]).reduce((n,x)=>n+individualQuestionsV61(x),0);
}
// Avoid deserializing large image/document libraries on every menu tick.
export function memoCountV61(keys:()=>readonly (string|null)[],read:()=>number):()=>number{
 let previous:readonly (string|null)[]|undefined,value=0;
 return ()=>{const next=keys();if(!previous||next.length!==previous.length||next.some((x,i)=>x!==previous![i])){value=read();previous=next;}return value;};
}
export function setupNavCountsV61(nav:HTMLElement,items:readonly CounterV61[],interval=1500):()=>void{
 const fmt=new Intl.NumberFormat('pt-BR');
 const entries=items.flatMap(item=>{const button=nav.querySelector<HTMLButtonElement>('#'+item.id);if(!button)return [];const badge=document.createElement('span');badge.className='mks-nav-count-v61';badge.textContent='…';badge.setAttribute('aria-label','Total ainda não calculado: '+item.label);button.append(badge);return [{item,badge}];});
 const update=()=>{if(nav.hidden||document.hidden)return;for(const {item,badge} of entries){try{const count=item.read();if(!Number.isSafeInteger(count)||count<0)throw Error('Contagem inválida');const text=fmt.format(count);if(badge.textContent!==text){badge.textContent=text;badge.title=text+' — '+item.label;badge.setAttribute('aria-label',badge.title);}}catch{badge.textContent='—';badge.title='Total indisponível — '+item.label;badge.setAttribute('aria-label',badge.title);}}};
 const observer=new MutationObserver(update);observer.observe(nav,{attributes:true,attributeFilter:['hidden']});
 const timer=window.setInterval(update,interval);document.addEventListener('visibilitychange',update);window.addEventListener('storage',update);window.addEventListener('mks-key-counts-v112',update);update();
 return ()=>{observer.disconnect();window.clearInterval(timer);document.removeEventListener('visibilitychange',update);window.removeEventListener('storage',update);window.removeEventListener('mks-key-counts-v112',update);};
}
