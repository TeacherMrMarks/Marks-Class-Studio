// Classification only: never rewrite an existing record or its identifiers.
export function subject131(value){const s=String(value??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/<[^>]*>/g,' ').trim();const en=/\b(?:english|(?:lingua\s+)?inglesa?)\b/.test(s),pv=/\b(?:life-project|projeto\s+de\s+vida)\b/.test(s);return en&&!pv?'english':pv&&!en?'life-project':'other';}
export function activitySubject131(a){if(a?.noComponentV67===true)return 'other';return subject131(a?.component==='english'||a?.component==='life-project'?a.component:a?.subject||a?.component);}
export function subjectLabel131(s){return s==='english'?'Língua Inglesa':s==='life-project'?'Projeto de Vida':'Sem classificação / mistos';}
