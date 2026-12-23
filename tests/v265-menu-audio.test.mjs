import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {menuBounds265,mediaCountText265} from '../src/general-menu-v265.ts';
const edge=(left,right)=>({left,right});
test('desktop and Chromebook menu stay within visible ruler and tools, up to 3 columns',()=>{
 for(const [viewport,origin,track,ruler,tools] of [
  [1920,560,edge(555,1360),edge(555,1349),edge(1360,1920)],
  [1366,192,edge(188,1085),edge(190,980),edge(1085,1366)],
  [1024,189,edge(160,900),edge(160,820),edge(840,1024)],
  [840,189,edge(160,730),edge(160,470),edge(656,840)],
  [600,185,edge(160,550),edge(160,355),edge(402,600)],
 ]){
  const b=menuBounds265(viewport,origin,track,ruler,tools);
  assert.ok(b.left+b.width<=Math.min(track.right,ruler.right,tools.left)-6);
  assert.ok(b.width>0&&b.width<=600);
  assert.ok(b.columns>=1&&b.columns<=3);
 }
 assert.equal(menuBounds265(1366,185,edge(180,1100),edge(180,1000),edge(1100,1366)).columns,3);
 assert.equal(menuBounds265(1024,185,edge(180,840),edge(180,650),edge(840,1024)).columns,2);
 assert.equal(menuBounds265(840,185,edge(180,700),edge(180,440),edge(700,840)).columns,1);
});
test('library counters use separately confirmed values, never invent zero for unavailable content',()=>{
 for(const t of ['138','2','5','0','1.234','…'])assert.equal(mediaCountText265(t),t);
 for(const t of [undefined,null,'—','???',''])assert.equal(mediaCountText265(t),'—');
});
const source=fs.readFileSync(new URL('../public/audio-v182.js',import.meta.url),'utf8');
function audioFixture({queue=['a','b','c','d'],repeat='off',shuffle=false,mode='folder',playlist=null}={}){
 const tracks=['a','b','c','d','x'].map(id=>({id,folder:['F'],device262:false}));const played=[];
 const c={tracks,folderQueue:[...queue],sequence:mode,repeat,shuffle,selected:queue[0],mobile:false,activeList:'',playQueue189:[],singleQueue189:[],folderSource188:['F'],viewPlaylist189:()=>playlist,sortedFolder:()=>tracks.slice(0,4),lookup262:id=>tracks.find(t=>t.id===id),currentPath262:()=>['F'],status:()=>{},ui:{},select:(t,play)=>{c.selected=t.id;played.push([t.id,play]);}};
 vm.createContext(c);vm.runInContext(source.slice(source.indexOf('function queueTracks()'),source.indexOf('function changeRepeat(')),c);return {c,played,tracks};
}
test('blue play jumps ahead in active folder, advances automatically and stops at the end',()=>{
 const {c,played,tracks}=audioFixture();c.manual(tracks[2],true);assert.equal(c.sequence,'folder');assert.deepEqual(c.folderQueue,['a','b','c','d']);c.next(1,true);c.next(1,true);assert.deepEqual(played,[['c',true],['d',true]]);
});
test('folder repeat and shuffle retain the original sequence when jumping',()=>{
 const {c,played,tracks}=audioFixture({queue:['d','a','c','b'],repeat:'folder',shuffle:true});c.manual(tracks[2],true);c.next(1,true);c.next(1,true);assert.deepEqual(played,[['c',true],['b',true],['d',true]]);assert.equal(c.repeat,'folder');assert.deepEqual(c.folderQueue,['d','a','c','b']);
});
test('single play and playlist still have their previous independent behavior',()=>{
 const {c,played,tracks}=audioFixture();c.manual(tracks[4],true);assert.equal(c.sequence,'single');assert.deepEqual(played,[['x',true]]);
 const p=audioFixture({playlist:{id:'p',ids:['b','c']}});p.c.manual(p.tracks[1],true);assert.equal(p.c.sequence,'playlist');assert.equal(p.c.activeList,'p');assert.deepEqual(Array.from(p.c.playQueue189),['b','c']);
});
test('both local and central blue play buttons use the preserved queue path',()=>{
 assert.equal((source.match(/if\(selected===t.id&&objectURL\)play\(\);else manual\(t,true\);/g)||[]).length,2);
 assert.match(source,/else if\(!keepFolderSequence265\(t\)\)\{sequence='single'/);
});
