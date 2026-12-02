// Select a non-identity permutation; compare the actual content order across saved versions.
// For small lists examine every possible permutation; for larger lists sample candidates
// including rotations and swaps so every possible correct position is considered.
export function choosePermutationV82(n:number,correct:number,history:number[][]=[],distribution:number[]=[],random:()=>number=Math.random):{order:number[];repeated:boolean}{
 const original=Array.from({length:n},(_,i)=>i);if(n<2)return {order:original,repeated:true};
 const key=(a:number[])=>a.join(',');const identity=key(original);const previous=new Set(history.map(key));previous.add(identity);
 const usage=Array(n).fill(0) as number[];if(correct>=0){for(const p of history){const i=p.indexOf(correct);if(i>=0)usage[i]++;}if(!history.some(p=>key(p)===identity))usage[correct]++;}
 const candidates=new Map<string,number[]>();const add=(p:number[])=>{const k=key(p);if(k!==identity&&!candidates.has(k))candidates.set(k,p);};
 if(n<=6){const enumerate=(prefix:number[],remaining:number[])=>{if(!remaining.length){add(prefix);return;}for(let i=0;i<remaining.length;i++)enumerate([...prefix,remaining[i]],remaining.filter((_,j)=>j!==i));};enumerate([],original);}
 else{for(let i=1;i<n;i++)add([...original.slice(i),...original.slice(0,i)]);for(let i=0;i<n;i++)if(i!==correct&&correct>=0){const p=[...original];[p[i],p[correct]]=[p[correct],p[i]];add(p);}for(let k=0;k<320;k++){const p=[...original];for(let i=n-1;i>0;i--){const j=Math.min(i,Math.max(0,Math.floor(random()*(i+1))));[p[i],p[j]]=[p[j],p[i]];}add(p);}}
 const latest=history.at(-1)?.indexOf(correct)??-1;let best:number[]|undefined;let bestScore:number[]|undefined;let ties=0;
 for(const p of candidates.values()){const position=p.indexOf(correct);const score=[previous.has(key(p))?1:0,correct>=0&&position===correct?1:0,correct>=0&&position===latest?1:0,correct>=0?(usage[position]||0):0,correct>=0?(distribution[position]||0):0,p.reduce((sum,x,i)=>sum+(x===i?1:0),0)];let cmp=0;if(bestScore)for(let i=0;i<score.length;i++){if(score[i]!==bestScore[i]){cmp=score[i]-bestScore[i];break;}}if(!bestScore||cmp<0){best=p;bestScore=score;ties=1;}else if(cmp===0&&random()<1/++ties)best=p;}
 const order=best||original;return {order,repeated:previous.has(key(order))};
}
