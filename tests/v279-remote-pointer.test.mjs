import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const source=fs.readFileSync('public/remote-context-v237.js','utf8');
test('generic pointer click is not gated by per-button labels and named actions remain restricted',()=>{
 const click=source.slice(source.indexOf('function click239'),source.indexOf('function doublePointer279'));
 assert.doesNotMatch(click,/safeLabel|dialogNav266|folder246|nav245/);
 assert.match(click,/pointerHit279\(\)/);assert.match(click,/dispatchEvent\(event\('click'\)\)/);assert.match(click,/protectedPointer279\(el\)/);
 assert.match(source,/if\(c.command==='native'\)[^\n]+safeLabel/);
});
test('pointer dispatches event sequence at actual hit even if dialog context differs; respects blocked control and disconnect',()=>{
 const events=[],focus=[],log=[];let target;
 class MockEvent{constructor(type,opts){this.type=type;Object.assign(this,opts);}}
 const parent={focus:o=>focus.push(o)};
 const node=(name,blocked=false)=>({id:name,isConnected:true,closest:q=>q.includes('.mks-remote236')?(blocked?{}:null):q.startsWith('button,a[href]')?parent:null,dispatchEvent:e=>{events.push([e.type,e.clientX,e.clientY]);if(e.type==='click')log.push(name);return true;}});
 const ctx={document:{elementFromPoint:()=>target,querySelector:()=>null},window:{},innerWidth:1000,innerHeight:800,px239:.3,py239:.4,menu241:null,MouseEvent:MockEvent,PointerEvent:MockEvent};
 vm.createContext(ctx);vm.runInContext(source.slice(source.indexOf('function protectedPointer279'),source.indexOf('async function full239')),ctx);
 for(const name of ['new-tile','nested-folder','arbitrary-tab','close','edit']){target=node(name);ctx.click239({contains:()=>false});}
 assert.deepEqual(log,['new-tile','nested-folder','arbitrary-tab','close','edit']);assert.deepEqual(events.slice(0,5).map(x=>x[0]),['pointerdown','mousedown','pointerup','mouseup','click']);assert.ok(events.every(x=>x[1]===300&&x[2]===320));
 target=node('password',true);assert.throws(()=>ctx.click239(null),/interação local/);assert.equal(log.length,5);
 target=node('removed');target.isConnected=false;ctx.click239(null);assert.equal(log.length,5);
});
const chromium=process.env.CHROMIUM_BIN||'/usr/lib/chromium/chromium';
test('Chromium: paired touch commands click Aula tiles, nested folders, arbitrary button, tab, checkbox, select, modal and reject password', {skip:!fs.existsSync(chromium)},()=>{
 const temp=fs.mkdtempSync(path.join(os.tmpdir(),'mks279-'));const file=path.join(temp,'fixture.html');
 const html=`<!doctype html><meta charset="utf-8"><style>body{font:16px sans-serif}dialog{width:650px;padding:20px}button,select,label,[role=tab]{display:block;margin:8px;padding:8px}.remote-pointer239{position:fixed;pointer-events:none;width:22px;height:22px}.context241{position:fixed;background:white;z-index:100;display:grid}</style>
 <dialog class="a225-dialog" id="aula"><header><strong>Modo Aula — Projeção</strong></header><main><div class="a225-grid"><button class="a225-tile" id="tile"><span>♫</span><strong>Biblioteca de Áudios</strong></button></div><div class="a228-media-list"><button class="a228-folder" id="folder"><span>📁</span><strong>Músicas</strong></button></div><button id="arbitrary">Ferramenta inédita</button><div role="tab" tabindex="0" id="tab">Ajustes</div><label id="label"><input type="checkbox" id="check"><span>Ativar</span></label><select id="select"><option>Todos</option><option>Hoje</option></select><button id="open">Abrir janela</button></main></dialog>
 <dialog id="nested"><button id="close">Voltar</button><input type="password" id="pass"></dialog><pre id="result">PENDING</pre>
 <script>${source}</script><script>
 (async()=>{let px=.5,py=.5;const log=[],aula=document.getElementById('aula'),nested=document.getElementById('nested'),cmd=c=>window.mksRemoteContext237.command(c);
 for(const id of ['tile','folder','arbitrary','tab'])document.getElementById(id).onclick=()=>log.push(id);
 document.getElementById('open').onclick=()=>nested.showModal();document.getElementById('close').onclick=()=>{log.push('close');nested.close()};
 document.getElementById('select').onchange=e=>log.push(e.target.value);
 const tap=async el=>{const r=el.getBoundingClientRect(),x=(r.left+r.width/2)/innerWidth,y=(r.top+r.height/2)/innerHeight;await cmd({command:'touchMove',x:x-px,y:y-py});px=x;py=y;await cmd({command:'touchClick'});};
 try{aula.showModal();for(const id of ['tile','folder'])await tap(document.querySelector('#'+id+' strong'));for(const id of ['arbitrary','tab'])await tap(document.getElementById(id));await tap(document.querySelector('#label span'));if(!document.getElementById('check').checked)throw Error('checkbox');await tap(document.getElementById('select'));await tap([...document.querySelectorAll('.context241 button')].find(b=>b.textContent==='Hoje'));await tap(document.getElementById('open'));try{await tap(document.getElementById('pass'));throw Error('password not blocked')}catch(e){if(!e.message.includes('interação local'))throw e;}await tap(document.getElementById('close'));if(log.join(',')!=='tile,folder,arbitrary,tab,Hoje,close')throw Error(log.join(','));document.getElementById('result').textContent='PASS';}catch(e){document.getElementById('result').textContent='FAIL '+e.stack;}
 })();</script>`;
 try{fs.writeFileSync(file,html);const r=spawnSync(chromium,['--headless','--no-sandbox','--disable-gpu','--no-proxy-server','--disable-dev-shm-usage','--window-size=1100,900','--virtual-time-budget=3000','--dump-dom','--user-data-dir='+temp+'/profile','file://'+file],{encoding:'utf8',timeout:25000,maxBuffer:8*1024*1024});assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/<pre id="result">PASS<\/pre>/,r.stdout.match(/<pre id="result">[\s\S]*?<\/pre>/)?.[0]||r.stderr);}finally{fs.rmSync(temp,{recursive:true,force:true});}
});
