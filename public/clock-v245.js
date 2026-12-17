(()=>{
 const mount=()=>{
 const track=document.getElementById('fixedRulerTrack')
 if(!track||!document.getElementById('ruler'))return false
 if(document.getElementById('clock245'))return true
 const host=document.createElement('div');host.id='clock245'
 const root=host.attachShadow({mode:'open'})
 root.innerHTML=`<style>:host{position:fixed;z-index:980;transform:translateX(-50%);display:block;pointer-events:none}
 button{display:grid;justify-items:center;background:#10263e;color:white;border:1px solid #41627d;border-radius:8px;padding:2px 12px 1px;box-shadow:0 2px 4px #10263e30;pointer-events:auto;cursor:pointer}
 button:hover{background:#19436b}time{font:600 19px/21px Arial,sans-serif;letter-spacing:.6px;font-variant-numeric:tabular-nums}
 svg{width:14px;height:10px;color:#91dcff}button[aria-expanded=false]{padding:1px 10px 3px;border-radius:0 0 10px 10px}button[aria-expanded=false] svg{transform:rotate(180deg)}
 :host([hidden]),time[hidden]{display:none!important}@media print{:host{display:none!important}}</style><button type="button"><time></time><svg viewBox="0 0 16 12" aria-hidden="true"><path d="M3 8L8 3L13 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>`
 const btn=root.querySelector('button'),time=root.querySelector('time'),key='mks-clock-collapsed-245'
 const tick=()=>time.textContent=new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit',hourCycle:'h23'})
 function position(){
 const rect=track.getBoundingClientRect(),r=document.getElementById('ruler')?.getBoundingClientRect()
 const shown=r?.width&&r.height&&track.querySelector('.ruler-shell:not([hidden])')
 const frame=shown?r:rect,left=Math.max(0,rect.left,frame.left),right=Math.min(innerWidth,rect.right,frame.right)
 const x=right-left>90?(right+left)/2:innerWidth/2
 host.style.left=x+'px';host.style.top=Math.max(0,rect.height?rect.top+(time.hidden||!shown?0:Math.max(0,(rect.height-36)/2)):0)+'px'
 }
 function collapse(value){time.hidden=value;btn.setAttribute('aria-expanded',String(!value));btn.title=value?'Mostrar relógio':'Ocultar relógio';btn.setAttribute('aria-label',btn.title);position()}
 btn.onmousedown=e=>e.preventDefault()
 btn.onclick=()=>{collapse(!time.hidden);try{localStorage.setItem(key,String(time.hidden))}catch{}}
 document.body.append(host);tick();let hidden=false;try{hidden=localStorage.getItem(key)==='true'}catch{}collapse(hidden)
 const ro=new ResizeObserver(position);ro.observe(track);ro.observe(document.getElementById('ruler'))
 const mo=new MutationObserver(position);mo.observe(track,{subtree:true,attributes:true,attributeFilter:['hidden','style','class']});mo.observe(document.documentElement,{attributes:true,attributeFilter:['class']})
 window.addEventListener('resize',position);document.addEventListener('fullscreenchange',position);document.addEventListener('visibilitychange',tick)
 setInterval(()=>{tick();position()},1000)
 return true
 }
 if(!mount()){const ob=new MutationObserver(()=>{if(mount())ob.disconnect()});ob.observe(document.body,{childList:true,subtree:true})}
})()
