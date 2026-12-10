import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import test from 'node:test';
import {practiceChunks,recordingRange,wordFill} from '../docs/shadow-recording.mjs';
import {installWeekStudy} from '../docs/week-study.mjs';

const data=JSON.parse(readFileSync(new URL('../docs/week-05-study.json',import.meta.url)));
const baseline=JSON.parse(readFileSync(new URL('../docs/weeks.json',import.meta.url)));
const weeks=Array.isArray(baseline)?baseline:baseline.weeks;

test('Rachel audio covers all twelve examples and each selection is a continuous range of that recording',()=>{
  const week=installWeekStudy(weeks,data).find(w=>w.id==='week-05');
  assert.equal(week.study.recordingUrl,data.recordingUrl);
  assert.ok(statSync(new URL(`../docs/${data.recordingUrl}`,import.meta.url)).size>0);
  const items=data.patterns.flatMap(pattern=>pattern.exercises);
  assert.equal(items.length,12);
  items.forEach((item,index)=>{
    const recording=item.recording;
    if(index>0)assert.ok(recording.start>=items[index-1].recording.end);
    for(const level of ['basic','fine']){
      const chunks=practiceChunks(item,level);
      assert.equal(chunks.at(-1).last,recording.words.length-1);
      chunks.forEach((part,first)=>{
        for(const last of chunks.slice(first)){
          const [start,end]=recordingRange(recording,{first:part.first,last:last.last});
          assert.ok(start>=recording.start&&start<=recording.words[part.first][0]);
          assert.ok(end<=recording.end&&end>=recording.words[last.last][1]);
        }
      });
    }
  });
});

test('karaoke progress clamps before and after a word and follows the audio clock within it',()=>{
  assert.equal(wordFill([2,4],1),0);
  assert.equal(wordFill([2,4],3),.5);
  assert.equal(wordFill([2,4],5),1);
});
