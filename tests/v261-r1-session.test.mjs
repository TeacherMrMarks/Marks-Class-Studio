// Run locally with Node 22+ using --experimental-transform-types --test.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createSession204,SessionStatus204} from '../src/session-v204.ts';
import {ensureAbortTimeoutV261} from '../src/browser-compat-v261.ts';
import {simplifyCommandV261} from '../src/adaptation-v261-r1.ts';
function deps(overrides={}){return {active:()=>true,online:()=>true,now:()=>1000,refreshBrowser:async()=>{},check:async()=>{},refreshServer:async()=>{},fetch:async()=>new Response(null,{status:200}),...overrides};}
test('valid owner endpoint is not blocked by unavailable SDK refresh',async()=>{
 let refreshes=0;const s=createSession204(deps({refreshBrowser:async()=>{refreshes++;throw Error('SDK blocked');}}));
 assert.equal(await s.recover(true),true);assert.equal(refreshes,0);
});
test('confirmed 401 triggers recovery and one replay, never an ambiguous write retry',async()=>{
 let valid=false,fetches=0,refreshes=0;
 const s=createSession204(deps({check:async()=>{if(!valid)throw new SessionStatus204(401,'Expired');},refreshBrowser:async()=>{refreshes++;valid=true;},fetch:async()=>new Response(null,{status:++fetches===1?401:200})}));
 assert.equal((await s.request('/test',{method:'POST',body:'{}'})).status,200);assert.equal(fetches,2);assert.equal(refreshes,1);
 const forbidden=createSession204(deps({fetch:async()=>new Response(null,{status:403}),refreshBrowser:async()=>{throw Error('must not run');}}));
 assert.equal((await forbidden.request('/test')).status,403);
});
test('offline does not confirm online session and does not call server',async()=>{
 let checks=0;const s=createSession204(deps({online:()=>false,check:async()=>{checks++;}}));assert.equal(await s.recover(true),false);assert.equal(checks,0);
});
test('timeout fallback aborts and native implementation is restored after test',async()=>{
 const existing=Object.getOwnPropertyDescriptor(AbortSignal,'timeout');try{
  delete AbortSignal.timeout;assert.equal(ensureAbortTimeoutV261(),true);
  const sig=AbortSignal.timeout(5);await new Promise(r=>sig.addEventListener('abort',r,{once:true}));assert.equal(sig.aborted,true);assert.equal(sig.reason.name,'TimeoutError');
 }finally{delete AbortSignal.timeout;if(existing)Object.defineProperty(AbortSignal,'timeout',existing);}
});
test('rules only replace known complete commands',()=>{
 assert.equal(simplifyCommandV261('Choose the correct alternative.'),'Choose the correct answer.');
 assert.equal(simplifyCommandV261('Determine the author’s intent.'),'Determine the author’s intent.');
 assert.equal(simplifyCommandV261('Do not choose the correct alternative.'),'Do not choose the correct alternative.');
});
