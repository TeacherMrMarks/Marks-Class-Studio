(()=>{'use strict';
const E=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined&&text!==null)x.textContent=String(text);if(cls)x.className=cls;return x;};
const B=(text,fn,cls='')=>{const b=E('button',text,cls);b.type='button';b.onclick=async()=>{try{await fn()}catch(e){alert(e.message||String(e));}};return b;};
const input=(placeholder,type='text')=>{const x=E('input');x.type=type;x.placeholder=placeholder;x.setAttribute('aria-label',placeholder);return x;};
const id=()=>{const a=crypto.getRandomValues(new Uint8Array(24));return Array.from(a,x=>x.toString(16).padStart(2,'0')).join('');};
const fmt=s=>Math.floor((s||0)/60)+':'+String(Math.floor((s||0)%60)).padStart(2,'0');
const mobile=()=>!!document.querySelector('#home126');
async function api(op,args={},owner=false,binary=false){
 const headers={'Content-Type':'application/json'};let url='/.netlify/functions/sharing-v283',body={op,...args},fetcher=fetch;
 if(owner){url='/.netlify/functions/scanner-v68';body.action=mobile()?'mobile-sharing-v283':'sharing-v283';if(mobile()){headers.Authorization='Bearer '+(window.MKSDevice142?.token||location.hash.slice(1));}else fetcher=window.ownerFetch250||fetch;}
 const r=await fetcher(url,{method:'POST',headers,body:JSON.stringify(body),cache:'no-store',signal:AbortSignal.timeout(25000)});
 if(binary&&r.ok)return r.arrayBuffer();let j;try{j=await r.json()}catch{}if(!r.ok||!j?.ok){const e=Error(j?.error||'Acesso ou conexão indisponível.');e.status=r.status;throw e;}return j;
}
function modal(title){const d=E('dialog',null,'mks283-modal'),h=E('header'),b=E('section',null,'mks283-body');h.append(E('strong',title),B('×',()=>d.close()));d.append(h,b);document.body.append(d);d.addEventListener('close',()=>d.remove(),{once:true});d.showModal();return {d,b};}
function shareLink(kind,id){return location.origin+(kind==='doc'?'/sharing-v283/index.html#doc/'+id:'/sharing-v283/invite?kind='+encodeURIComponent(kind)+'&id='+encodeURIComponent(id))}
function invitation(kind,title,link){return (kind==='music'?'🎧 Convite especial de Teacher Marks\nPlaylist: ':'🎥 Marks Meet — convite especial\nReunião: ')+title+(kind==='meet'?'\nAnfitrião: Prof. Marks':'')+'\n'+link}
function invite(text){const {b}=modal('Compartilhar');const field=E('textarea');field.setAttribute('aria-label','Convite');field.value=text;field.readOnly=true;b.append(field,B('Copiar',async()=>{await navigator.clipboard.writeText(text);}),B('WhatsApp',()=>window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener,noreferrer'),'mks283-primary'));}
function dbOpen(){return new Promise((res,rej)=>{const r=indexedDB.open('marks-sharing-v283-local',1);r.onupgradeneeded=()=>r.result.createObjectStore('items');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
async function db(op,key,value){const d=await dbOpen();try{return await new Promise((res,rej)=>{const t=d.transaction('items',['get','list'].includes(op)?'readonly':'readwrite'),s=t.objectStore('items'),r=op==='get'?s.get(key):op==='list'?s.getAllKeys():op==='put'?s.put(value,key):s.delete(key);t.oncomplete=()=>res(r.result);t.onerror=()=>rej(t.error);t.onabort=()=>rej(t.error||Error('Armazenamento não confirmado.'));});}finally{d.close();}}
const label=(text,x)=>{const l=E('label',text);l.append(x);return l;};
window.MKS283={E,B,input,id,fmt,api,modal,shareLink,invite,invitation,db,label,mobile};
})();
