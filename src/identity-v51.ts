// Presentation-only classification. No changes to existing record schemas.
export type V51Identity = { component: 'english'|'life-project'|'mixed'|'unknown'; grades: string[] };
export const foldV51 = (value: unknown): string => String(value ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase();
export function activityTypeV51(title: unknown): string {
 const t=foldV51(title);
 if (/^avaliac(?:ao|oes)(?![a-z0-9])/.test(t)) return 'assessment';
 if (/^atividades?(?![a-z0-9])/.test(t)) return 'activity';
 if (/^quiz(?:zes)?(?![a-z0-9])/.test(t)) return 'quiz';
 return 'other';
}
const obj=(v:unknown):Record<string,unknown>=>v&&typeof v==='object'?v as Record<string,unknown>:{};
export function identityV51(value:unknown):V51Identity {
 const r=obj(value), f=obj(r.fields);
 const plain=(v:unknown)=>foldV51(v).replace(/<[^>]*>/g,' ');
 const c=r.noComponentV67===true?'':plain([r.component,r.subject,f.component,f.subject].filter(Boolean).join(' / '));
 const en=/\bmixed\b/.test(c)||/(?:\benglish\b|\b(?:lingua\s+)?inglesa?\b)/.test(c),pv=/\bmixed\b/.test(c)||/(?:\blife-project\b|\bprojeto\s+de\s+vida\b)/.test(c);
 const grades=new Set<string>();
 const add=(v:unknown)=>{const g=plain(v).trim();if(/^[123]$/.test(g))grades.add(g);for(const m of g.matchAll(/(?:^|[^\d])([123])\s*(?:[º°ªo.]\s*(?:ano|serie)?|ano\b|serie\b)/g))grades.add(m[1]);for(const m of g.matchAll(/\b(primeir[oa]|segund[oa]|terceir[oa])\s+(?:ano|serie)\b/g))grades.add(m[1].startsWith('prim')?'1':m[1].startsWith('seg')?'2':'3');};
 if(Array.isArray(r.series)&&r.series.length)r.series.forEach(add);else [r.grade,r.series,f.grade,f.series].forEach(add);
 return {component:en&&pv?'mixed':en?'english':pv?'life-project':'unknown',grades:[...grades].sort()};
}
export function identityAttributesV51(value:unknown):string {return `data-v51-component="${identityV51(value).component}"`;}
export function identityBadgesV51(value:unknown):string {
 const id=identityV51(value), label={english:'Língua Inglesa','life-project':'Projeto de Vida',mixed:'Componentes mistos',unknown:'Componente não definido'}[id.component];
 const r=obj(value);const noComponent=r.noComponentV67===true;const noGrade=Array.isArray(r.pages)&&r.grade==='';
 const badges=(noComponent?'':`<span class="v51-component">${label}</span>`)+(noGrade?'':id.grades.length?id.grades.map(g=>`<span class="v51-series" data-v51-grade="${g}">${g}º Ano</span>`).join(''):'<span class="v51-series" data-v51-grade="unknown">Série não definida</span>');
 return badges?`<span class="v51-identity" data-v51-component="${id.component}">${badges}</span>`:'';
}
export function decorateV51(row:HTMLElement,label:HTMLElement,value:unknown):void {
 row.dataset.v51Component=identityV51(value).component;
 const html=identityBadgesV51(value), existing=label.querySelector<HTMLElement>(':scope > .v51-identity');
 if(existing){if(existing.outerHTML!==html)existing.outerHTML=html;}else label.insertAdjacentHTML('beforeend',html);
}
export function identityTextV51(value:unknown):string {const i=identityV51(value),r=obj(value);return [r.noComponentV67===true?'':i.component==='english'?'Língua Inglesa':i.component==='life-project'?'Projeto de Vida':i.component==='mixed'?'Componentes mistos':'Componente não definido',Array.isArray(r.pages)&&r.grade===''?'':i.grades.map(g=>g+'º Ano').join(' / ')||'Série não definida'].filter(Boolean).join(' • ');}
