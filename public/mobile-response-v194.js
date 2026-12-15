(()=>{'use strict';
// Retry only read operations on transient gateway/invalid response errors; never replay saves.
function message(r){const status=r?.status||0;return 'Resposta inválida da Central (HTTP '+status+'). '+(status===200?'O servidor devolveu uma página em vez dos dados. ':'')+'Confira se o deploy terminou e se o App foi aberto no mesmo endereço autorizado. Tente Atualizar.';}
async function request(url,init,read=false,binary=false){const attempts=read?2:1;for(let i=0;i<attempts;i++){let r;try{r=await fetch(url,init);}catch(e){if(i+1<attempts&&!init?.signal?.aborted){await new Promise(x=>setTimeout(x,350));continue;}throw e;}const type=r.headers.get('content-type')||'';const invalid=r.ok&&(binary?!/octet-stream|audio\//i.test(type):!/json/i.test(type));if(i+1<attempts&&(invalid||[502,503,504].includes(r.status))&&!init?.signal?.aborted){await new Promise(x=>setTimeout(x,350));continue;}return r;}}
window.mksMobileResponse194={request,message};
})();
