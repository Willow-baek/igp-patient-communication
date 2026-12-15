import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import test from 'node:test';
import {practiceChunks,recordingRange,shadowLevelOptions,wordFill} from '../docs/shadow-recording.mjs';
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
          const firstCut=recording.cuts.find(cut=>cut.word===part.first);
          const lastCut=recording.cuts.find(cut=>cut.word===last.last+1);
          assert.equal(start,firstCut?.rightStart??recording.start);
          assert.equal(end,lastCut?.leftEnd??recording.end);
          assert.ok(start>=recording.start&&end<=recording.end&&start<end);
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

test('one-breath practice stays whole and cut playback keeps the reviewed final sound',()=>{
  const items=data.patterns.flatMap(pattern=>pattern.exercises);
  const stiffness=items.find(item=>item.id==='3-2');
  for(const level of ['basic','fine']){
    const [chunk,...extra]=practiceChunks(stiffness,level);
    assert.equal(chunk.text,"Stiffness doesn't always mean damage.");
    assert.equal(extra.length,0);
    assert.deepEqual(recordingRange(stiffness.recording,chunk),recordingRange(stiffness.recording));
  }
  const exercise=items.find(item=>item.id==='4-2');
  const [first,second]=practiceChunks(exercise,'basic');
  const {recording}=exercise;
  const [,end]=recordingRange(recording,first);
  assert.ok(end-recording.words[first.last][1]>.3);
  assert.ok(recordingRange(recording,second)[0]<end);
  assert.deepEqual(recordingRange(recording,{first:first.first,last:second.last}),recordingRange(recording));
});

test('a missing reviewed cut does not silently use a word timestamp for playback',()=>{
  const missing=structuredClone(data);
  missing.patterns[1].exercises[0].recording.cuts=[];
  const study=installWeekStudy(weeks,missing).find(w=>w.id==='week-05').study;
  assert.equal(study.recordingUrl,undefined);
});

test('each visible level subdivides the previous one and the reported sentence has distinct levels',()=>{
  const items=data.patterns.flatMap(pattern=>pattern.exercises);
  for(const item of items){
    const options=shadowLevelOptions(item);
    const oneBreath=item.id==='3-2';
    assert.deepEqual(options.map(option=>option.count),oneBreath?[1]:[1,2,3],item.id);
    let previousEnds=[];
    for(const option of options.slice(1)){
      const ends=practiceChunks(item,option.id).slice(0,-1).map(chunk=>chunk.last);
      assert.equal(option.count,ends.length+1);
      assert.ok(ends.length>previousEnds.length);
      assert.ok(previousEnds.every(end=>ends.includes(end)));
      previousEnds=ends;
    }
  }
  const example=items.find(item=>item.id==='4-3');
  assert.deepEqual(shadowLevelOptions(example).map(option=>option.count),[1,2,3]);
  assert.deepEqual(practiceChunks(example,'fine').map(chunk=>chunk.text),[
    'We can start by practising','for five minutes a day','and gradually increase the duration.'
  ]);
  const embeddedClause=items.find(item=>item.id==='1-3');
  assert.deepEqual(practiceChunks(embeddedClause,'basic').map(chunk=>chunk.text),[
    "I'd like to explain",'how this app works.'
  ]);
  assert.deepEqual(practiceChunks(embeddedClause,'fine').map(chunk=>chunk.text),[
    "I'd like",'to explain','how this app works.'
  ]);
  assert.deepEqual(shadowLevelOptions(items.find(item=>item.id==='3-2')).map(option=>option.count),[1]);
});

test('Week 8 starts split and keeps every coarser boundary when subdividing',()=>{
  const data=JSON.parse(readFileSync(new URL('../docs/week-08-study.json',import.meta.url)));
  const {study}=installWeekStudy(weeks,data).find(w=>w.id==='week-08');
  assert.equal(study.startWithChunks,true);
  const items=study.patterns.flatMap(p=>p.exercises);
  for(const item of items){
    const levels=shadowLevelOptions(item,study.startWithChunks);
    assert.deepEqual(levels.map(l=>l.count),[2,3,4].slice(0,item.chunks.fine.length-1));
    let previous=[];
    for(const {id,count} of levels){
      const chunks=practiceChunks(item,id);
      assert.equal(chunks.length,count);
      assert(previous.every(end=>chunks.some(c=>c.last===end)));
      previous=chunks.map(c=>c.last);
      assert.deepEqual(recordingRange(item.recording,{first:0,last:chunks.at(-1).last}),recordingRange(item.recording));
    }
  }
  const example=items.find(q=>q.id==='example-1');
  assert.deepEqual(example.chunks.fine,['How have you been','getting on','with the exercises','at home?']);
  delete example.chunks.middle;
  assert.equal(installWeekStudy(weeks,data),weeks);
});
