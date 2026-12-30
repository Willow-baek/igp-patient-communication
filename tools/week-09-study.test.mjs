import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {installWeekStudy,recallWordRanges,phraseRanges} from '../docs/week-study.mjs';
const read=p=>JSON.parse(fs.readFileSync(new URL('../docs/'+p,import.meta.url)));
test('Week 9 installs five shadowing groups with 17 complete, timed recordings and unchanged dialogue',()=>{
 const weeks=read('weeks.json').weeks, data=read('week-09-study.json');
 const installed=installWeekStudy(weeks,data), base=weeks.find(w=>w.id==='week-09'), w=installed.find(w=>w.id===base.id);
 assert.notEqual(w,base);assert.deepEqual(w.lines,base.lines);assert.equal(w.practice,base.practice);
 const exercises=w.study.patterns.flatMap(p=>p.exercises);assert.equal(w.study.patterns.length,5);assert.equal(exercises.length,17);
 for (const p of w.study.patterns)for(const q of p.exercises){
  assert.equal(phraseRanges(q.answer,p.emphasis).length,p.emphasis.length,q.id);
  assert(recallWordRanges(q.answer,q.recallBlanks)?.length,q.id);
  const url=q.recording.url??data.recordingUrl;
  assert(fs.existsSync(new URL('../docs/'+url.replace(/^\.\//,''),import.meta.url)),q.id);
  assert.equal(q.chunks.fine.join(' '),q.answer,q.id);
 }
 for(const old of weeks.filter(x=>x!==base))assert.equal(installed.find(x=>x.id===old.id),old);
});
