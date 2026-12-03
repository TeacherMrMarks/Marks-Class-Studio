(function(g){'use strict';
const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const stop=new Set('a o as os de da do das dos em no na nos nas um uma uns umas e que se com por para ao aos ou como este esta isso esse essa ele ela eles elas eu voce the a an of to and in is are it that this for on with'.split(' '));
function tokens(s){return [...new Set(normalize(s).split(' ').filter(w=>w&&!stop.has(w)))];}
function suggest(expected,answer,max){const e=normalize(expected),a=normalize(answer),terms=tokens(expected),actual=new Set(tokens(answer));if(!e||!a||!terms.length||!Number.isFinite(max)||max<0||/resposta nao cadastrada/.test(e))return null;const hits=terms.filter(w=>actual.has(w));const missing=terms.filter(w=>!actual.has(w));const coverage=hits.length/terms.length;const same=e===a;return {score:Math.round(max*(same?1:Math.min(.9,coverage))*100)/100,coverage,matched:hits,missing,exact:same};}
g.MKSDiscursiveV90={suggest};})(typeof window!=='undefined'?window:globalThis);
