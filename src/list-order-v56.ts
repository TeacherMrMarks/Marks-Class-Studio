// V56: display-only sorting. Never changes record timestamps or storage.
export type ListOrderV56='recent'|'oldest'|'az'|'za';
const collator=new Intl.Collator('pt-BR',{sensitivity:'base',numeric:true});
export const orderModeV56=(value:string):ListOrderV56=>value==='recent'||value==='oldest'||value==='za'?value:'az';
export function compareV56<T extends {id?:unknown;updatedAt?:unknown;createdAt?:unknown}>(a:T,b:T,mode:ListOrderV56,label:(x:T)=>string):number{
 const stamp=(x:T)=>{for(const raw of [x.updatedAt,x.createdAt]){if(typeof raw==='string'){const n=Date.parse(raw);if(Number.isFinite(n))return n;}}return -Infinity;};
 if(mode==='recent'||mode==='oldest'){const x=stamp(a),y=stamp(b);if(x!==y){if(x===-Infinity)return 1;if(y===-Infinity)return -1;return (x>y?-1:1)*(mode==='oldest'?-1:1);}}
 return collator.compare(label(a),label(b))*(mode==='za'?-1:1)||collator.compare(String(a.id??''),String(b.id??''));
}
export function orderOptionsV56(mode:ListOrderV56='az',includeOldest=false){const options:[ListOrderV56,string][]=[['recent','Mais recentes'],...(includeOldest?[['oldest','Mais antigos'] as [ListOrderV56,string]]:[]),['az','A a Z'],['za','Z a A']];return options.map(([v,t])=>`<option value="${v}"${v===mode?' selected':''}>${t}</option>`).join('');}
export function shortSkillV56(text:unknown,max=110){const s=String(text??'').replace(/\s+/g,' ').trim();if(s.length<=max)return s;const cut=s.slice(0,max);const space=cut.lastIndexOf(' ');return (space>max*.65?cut.slice(0,space):cut).trimEnd()+'…';}
