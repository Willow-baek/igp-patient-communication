import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {installWeekStudy,patternMarkup,phraseRanges,recallWordRanges} from '../docs/week-study.mjs';
import {resolveAudio} from '../docs/audio-source.mjs';
import {practiceForLine,practiceSteps} from '../docs/practice-model.mjs';
import {shuffledExamples} from '../docs/shadow-session.mjs';
const weeks=JSON.parse(fs.readFileSync(new URL('../docs/weeks.json',import.meta.url))).weeks;
const module=JSON.parse(fs.readFileSync(new URL('../docs/week-04-study.json',import.meta.url)));
const study=installWeekStudy(weeks,module)[3];
test('main study variant reconstructs the exact English/Korean dialogue and preserves other weeks',()=>{
 const result=installWeekStudy(weeks,module);
 for(let i=0;i<3;i++)assert.equal(result[i],weeks[i]);
 assert.notEqual(study, weeks[3]);assert.equal(study.lines.length,27);
 for(let i=0;i<20;i++)for(const lang of ['en','ko'])assert.equal(study.lines.filter(l=>l.sourceLine===i).map(l=>l[lang]).join(' '),weeks[3].lines[i][lang]);
 for(const line of study.lines.filter(l=>l.speaker==='Patient'))assert(!/[.!?]\s+\S/.test(line.en));
});
test('a changed source revision, changed line, broken order or incomplete workbook safely rejects study data',()=>{
 for(const change of [d=>d.baseScriptRevision='stale',d=>d.baseLines[0].en+='!',d=>d.lines.reverse(),d=>d.patterns[0].exercises.pop()]){
  const d=structuredClone(module);change(d);assert.equal(installWeekStudy(weeks,d),weeks);
 }
});
test('every sentence and practice stage has audio, correct text, and preserved patient voice',()=>{
 let count=0;
 for(let i=0;i<study.lines.length;i++){
  const line=study.lines[i];for(const voice of ['female','male']){
   const source=resolveAudio(line,study,voice);assert(source);assert(fs.existsSync(new URL('../docs/'+source.url,import.meta.url)));
   const unit=practiceForLine(study,i);
   if(unit){const steps=practiceSteps(unit,voice);assert(steps.length);for(const s of steps){assert(fs.existsSync(new URL('../docs/'+s.url,import.meta.url)));assert.equal(unit.text.slice(s.start,s.end),s.text);}}
  }
  if(line.speaker==='Patient')assert.deepEqual(resolveAudio(line,study,'female'),resolveAudio(line,study,'male'));
  if(practiceForLine(study,i))count++;
 }
 assert.equal(count,24);
 const before=study.lines.findIndex(l=>l.en.startsWith("It's become")),after=before+1;
 assert.equal(practiceForLine(study,before).chunks.at(-1),'over the last few weeks.');
 assert.equal(practiceForLine(study,after).chunks[0],'Initially, I only felt it occasionally,');
});
test('pattern formatting preserves text, escapes HTML and does not emphasize variable symptoms',()=>{
 for(const l of study.lines){const html=patternMarkup(l.en,l.patternRanges);assert.equal(html.replace(/<[^>]+>/g,''),l.en.replaceAll('&','&amp;').replaceAll("'",'&#39;').replaceAll('\"','&quot;'));}
 const line=study.lines[0],html=patternMarkup(line.en,line.patternRanges);
 assert(html.includes('>how</strong> your back pain <strong'));assert(!html.includes('>back pain<'));
 assert.equal(patternMarkup('<img>',[{start:0,end:5}]),'<strong class="pattern-frame">&lt;img&gt;</strong>');
 assert.equal(patternMarkup('text',[{start:0,end:99}]),'text');
 assert(phraseRanges('Have you seen a GP about pain?',['Have you seen','about']).length===2);
});
test('all 18 workbook answers reconstruct the source answer sentences, including approved knee correction',()=>{
 assert.equal(module.patterns.length,6);assert.equal(module.patterns.flatMap(p=>p.exercises).length,18);
 assert.equal(module.patterns[0].exercises[1].answer,'knee pain after your run');
 for(const p of module.patterns)for(const q of p.exercises){assert(q.ko&&q.before&&q.answer&&q.after);assert((q.before+q.answer+q.after).endsWith('?'));}
});

test('Week 5 adds its four patterns and 12 examples without changing the recorded dialogue',()=>{
 const data=JSON.parse(fs.readFileSync(new URL('../docs/week-05-study.json',import.meta.url)));
 const base=weeks.find(w=>w.id==='week-05');
 const installed=installWeekStudy(weeks,data);
 const week=installed.find(w=>w.id===base.id);
 assert.notEqual(week,base);
 assert.equal(installed[3],weeks[3]);
 assert.equal(week.practice,base.practice);
 assert.deepEqual(week.lines.map(({patternRanges,...line})=>line),base.lines);
 assert.equal(week.study.patterns.length,4);
 assert.equal(week.lines.filter(l=>l.patternRanges).length,5);
 const examples=shuffledExamples(week.study.patterns);
 assert.equal(new Set(examples.map(item=>item.id)).size,12);
 for(const item of examples)assert.equal(phraseRanges(item.en,item.pattern.emphasis).length,item.pattern.emphasis.length);
 for(const edit of [d=>d.baseScriptRevision='stale',d=>d.highlights[0].text+='!',d=>d.highlights[0].phrases=['missing'],d=>d.patterns[0].exercises.pop()]){
   const stale=structuredClone(data);edit(stale);assert.equal(installWeekStudy(weeks,stale),weeks);
 }
});

for(const [id,count] of [['08',17],['07',14],['06',9]]){
 test(`Week ${id} Blanks trains core phrases with timed word gaps and keeps English cues in every prompt`,()=>{
  const data=JSON.parse(fs.readFileSync(new URL(`../docs/week-${id}-study.json`,import.meta.url)));
  const exercises=data.patterns.flatMap(p=>p.exercises);
  assert.equal(exercises.length,count);
  for(const item of exercises){
   const ranges=recallWordRanges(item.answer,item.recallBlanks);
   const minimum = id === '08' ? 5 : Math.min(4, item.recording.words.length - 1);
   assert(ranges.length>=minimum&&ranges.length<item.recording.words.length,item.id);
   const tokens=[...item.answer.matchAll(/\S+/g)];
   for(const {start,end} of ranges){
    const token=tokens.find(t=>t.index===start);
    assert(token,item.id);
    assert.equal(item.answer.slice(start,end),token[0].replace(/[,.!?]+$/,''));
   }
  }
 });
}

test('Week 8 rejects invalid recall targets',()=>{
 const data=JSON.parse(fs.readFileSync(new URL('../docs/week-08-study.json',import.meta.url)));
 const question=data.patterns.flatMap(p=>p.exercises).find(q=>q.id==='example-1');
 assert.deepEqual(question.recallBlanks,['have you been getting on with']);
 for(const invalid of [[],['missing words'],['hav'],[question.answer]]){
  question.recallBlanks=invalid;
  assert.equal(installWeekStudy(weeks,data),weeks);
 }
});
