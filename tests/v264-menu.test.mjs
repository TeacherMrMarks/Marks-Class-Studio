import test from 'node:test';
import assert from 'node:assert/strict';
import {groupOriginalButtons264,menuGroups264} from '../src/general-menu-v264.ts';
class El {
 constructor(id){this.id=id;this.children=[];this.dataset={};this.attrs=new Set();this.classList=new Set();this.listeners=[];}
 querySelector(sel){const id=sel.slice(1);for(const x of this.children){if(x.id===id)return x;const hit=x.querySelector(sel);if(hit)return hit;}return null;}
 insertBefore(el,anchor){if(el.parentElement){const old=el.parentElement.children;old.splice(old.indexOf(el),1);}const i=anchor?this.children.indexOf(anchor):this.children.length;assert.ok(i>=0);this.children.splice(i,0,el);el.parentElement=this;}
 append(...elements){for(const el of elements)this.insertBefore(el,null);}
 get nextElementSibling(){return this.parentElement?.children[this.parentElement.children.indexOf(this)+1]??null;}
 addEventListener(_,fn){this.listeners.push(fn);}
 hasAttribute(name){return this.attrs.has(name);}
 click(){this.onclick?.();for(const f of this.listeners)f();}
}
function fixture(){
 const nav=new El('v45Nav'),originals=new Map(),add=id=>{const b=new El(id);nav.append(b);originals.set(id,b);return b;};
 for(const g of menuGroups264){add(g.owner);const p=add(g.owner+'-fly135');p.append(new El('heading'));if(g.before)p.append(new El(g.before));}
 add('answerKeyBtn-fly135');add('myDocumentsV66');add('printCenterV261');add('v45Editor');
 for(const g of menuGroups264)for(const id of g.items){if(id.startsWith('ped158-'))continue;const b=add(id);if(id==='answerKeyBtn')b.attrs.add('data-subject-toggle131');b.append(new El(id+'-count'));}
 return {nav,originals,add};
}
test('reparent exact original buttons with working handlers, counts, and order; separate tools untouched',()=>{
 const {nav,originals}=fixture();let clicks=0,closed=0;originals.get('v45Mount').onclick=()=>clicks++;
 groupOriginalButtons264(nav,()=>closed++);
 for(const g of menuGroups264){const panel=nav.querySelector('#'+g.owner+'-fly135');for(const id of g.items){const old=originals.get(id);if(!old)continue;assert.equal(panel.querySelector('#'+id),old);assert.equal(old.parentElement,panel);assert.equal(old.children[0].id,id+'-count');}
 const expected=['heading',...g.items.filter(id=>originals.has(id)),...(g.before?[g.before]:[])];assert.deepEqual(panel.children.map(x=>x.id),expected);}
 for(const id of ['myDocumentsV66','v45Editor','printCenterV261','answerKeyBtn-fly135'])assert.equal(originals.get(id).parentElement,nav);
 originals.get('v45Mount').click();assert.equal(clicks,1);assert.equal(closed,1);originals.get('answerKeyBtn').click();assert.equal(closed,1);
});
test('late mount is reconciled in correct order and repeat is idempotent',()=>{
 const {nav,add,originals}=fixture();let closed=0;const close=()=>closed++;groupOriginalButtons264(nav,close);
 add('ped158-draw');add('ped158-bingo');add('ped158-agenda');groupOriginalButtons264(nav,close);
 const p=nav.querySelector('#managementMenu264-fly135');const expected=['heading',...menuGroups264.find(x=>x.owner==='managementMenu264').items];assert.deepEqual(p.children.map(x=>x.id),expected);
 groupOriginalButtons264(nav,close);assert.deepEqual(p.children.map(x=>x.id),expected);originals.get('ped158-draw').click();assert.equal(closed,1);
});
