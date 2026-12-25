import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const source=fs.readFileSync('src/main.ts','utf8');
const css=fs.readFileSync('src/editor-dialogs-v282.css','utf8');
test('only the four requested dialogs opt into compact styling; existing maximize is available',()=>{
 assert.equal((source.match(/mks-compact282 mks-(?:smart|score|bullets|numbers)282/g)||[]).length,4);
 assert.match(source,/const compact=d\.classList\.contains\('mks-compact282'\)/);
 assert.match(css,/mks-compact282\[open\]:not\(\.v50-dialog-full\)/);
 assert.match(css,/mks-bullets282 .v31-grid\{grid-template-columns:repeat\(6,/);
 assert.match(css,/mks-numbers282 .v31-grid\{grid-template-columns:repeat\(3,/);
});
test('Main Editor saves the board before switching, restores the previous document and stops on storage failure',async()=>{
 const fn=source.slice(source.indexOf('async function returnMainEditor282()'),source.indexOf('(window as any).mksWhiteboard228=')).replace('$<HTMLSelectElement>','$');
 for(const canSave of [true,false]){
  const previous={id:'portrait',pages:[{id:'p',orientation:'portrait'}]},board={id:'board',whiteboardV197:true,pages:[{id:'b',orientation:'landscape'}]};
  const ctx={activity:board,boardBusy197:false,boardActive197:false,dirty:false,mainEditorBoardId282:'board',mainEditorPrev282:{activity:previous,pageId:'p',font:'12'},BOARD_KEY197:'board',fastLocalTimerV81:1,window:{clearTimeout(){}},structuredClone,deletedIds:()=>[],persist:async()=>{},storeBoard197:()=>canSave,flushStorage:async()=>true,toast(){},render(){},resetDocumentHistoryV601(){},selectedObjectId:null,savedRange:null,savedHeader:null,activePageId:'b',$:()=>({value:''}),newDocumentV66:()=>{throw Error('unexpected fallback');}};
  vm.createContext(ctx);await vm.runInContext(fn+'\nreturnMainEditor282()',ctx);
  assert.equal(ctx.activity.id,canSave?'portrait':'board');
  assert.equal(ctx.boardBusy197,false);
 }
});
