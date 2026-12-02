import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkspaceHistory} from '../js/workspace-history.js';
const list=(name,dirty=false)=>({sourceName:name,dirty,chans:[{name:'ORIGINAL',bands:3}],radioTable:new Uint8Array([1,2,3]),search:'446',open:['PMR']});
test('previous and next lists retain edits, filters and independent radio snapshots',()=>{
  const h=new WorkspaceHistory();const uk=list('UK',true);h.visit(uk);
  uk.chans[0].name='MUTATED';uk.radioTable[0]=99;
  const us=list('US',true);const restored=h.back(us);
  assert.equal(restored.sourceName,'UK');assert.equal(restored.chans[0].name,'ORIGINAL');assert.equal(restored.radioTable[0],1);
  assert.equal(restored.search,'446');assert.deepEqual(restored.open,['PMR']);assert.ok(h.hasUnsaved());
  const next=h.forward(restored);assert.equal(next.sourceName,'US');assert.ok(next.dirty);
});
test('list picker return and bounded history work without a loaded current list',()=>{
  const h=new WorkspaceHistory(2);h.visit(list('A'));h.visit(list('B'));h.visit(list('C'));
  assert.equal(h.previous.length,2);assert.equal(h.back(null).sourceName,'C');assert.equal(h.back(null).sourceName,'B');assert.equal(h.back(null),null);
});
test('a new list after going back clears forward navigation',()=>{
  const h=new WorkspaceHistory();h.visit(list('A'));const a=h.back(list('B'));
  assert.equal(h.next.length,1);h.visit(a);assert.equal(h.next.length,0);
});
