import {installWeekStudy,patternMarkup,phraseRanges} from '../docs/week-study.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {setImmediate as tick} from 'node:timers/promises';
import {selectPublishedWeeks} from '../docs/week-catalog.mjs';
import {resolveAudio} from '../docs/audio-source.mjs';
import {exerciseSpeakingPanel} from '../docs/exercise-speaking.mjs';

const content=JSON.parse(fs.readFileSync(new URL('../docs/weeks.json',import.meta.url),'utf8'));
const study=JSON.parse(fs.readFileSync(new URL('../docs/week-04-study.json',import.meta.url),'utf8'));
const week5Study=JSON.parse(fs.readFileSync(new URL('../docs/week-05-study.json',import.meta.url),'utf8'));
const recordedStudies=Object.fromEntries(content.weeks.filter(w=>w.patternStudy).map(w=>{
  const file=`${w.id}-study.json`;
  return [file,JSON.parse(fs.readFileSync(new URL(`../docs/${file}`,import.meta.url),'utf8'))];
}));
const release=JSON.parse(fs.readFileSync(new URL('../docs/free-weeks.json',import.meta.url),'utf8'));
const appSource=fs.readFileSync(new URL('../docs/app.js',import.meta.url),'utf8').replace(/^import .*?;\n/gm,'');

test('free release reuses prior Weeks 1–5 and relabels canonical Week 2 as Week 6',()=>{
  assert.deepEqual(release.publishedWeekIds,['week-01','week-03','week-04','week-05','week-06','week-02']);
  const initial=selectPublishedWeeks(content.weeks,release.publishedWeekIds,release.displayLabels,release);
  assert.equal(initial[0],content.weeks[0]);
  assert.deepEqual(initial[1],{...content.weeks[2],label:'Week 2'});
  assert.equal(initial[1].lines,content.weeks[2].lines);
  assert.deepEqual(initial[2],{...content.weeks[3],label:'Week 3'});
  assert.deepEqual(initial[3],{...content.weeks[4],label:'Week 4'});
  assert.deepEqual(initial[4],{...content.weeks[5],label:'Week 5'});
  assert.deepEqual(initial[5],{...content.weeks[1],label:'Week 6',...release.displayOverrides['week-02']});
  assert.equal(initial[5].lines,content.weeks[1].lines);
  assert.equal(initial[5].practice,content.weeks[1].practice);
  assert.equal(content.weeks[1].title,'Setting goals with your patient');
  assert.match(content.weeks[1].scenario,/usual walks/);
  assert.match(initial[5].scenario,/return to running/);
  assert.equal(content.weeks[2].label,'Week 3');
  assert.deepEqual(selectPublishedWeeks(content.weeks,['week-03','week-01','week-02']).map(w=>w.id),['week-01','week-02','week-03']);
  assert.deepEqual(selectPublishedWeeks(content.weeks,[]),[]);
  for(const invalid of [undefined,null,'all',['week-99']])assert.throws(()=>selectPublishedWeeks(content.weeks,invalid));
});

async function load({free=false,freeRelease=release,hash='',failedRelease=false,failedStudy=false,staleStudy=false,failedWeek5=false}={}){
  const elements=new Map(),requests=[],replaced=[];
  function element(id){
    if(!elements.has(id))elements.set(id,{innerHTML:'',textContent:'',disabled:false,hidden:false,style:{},append(){},setAttribute(){},classList:{add(){},remove(){}}});
    return elements.get(id);
  }
  const sandbox={createBrowserVoice:()=>({}),selectPublishedWeeks,resolveAudio,installWeekStudy,patternMarkup,phraseRanges,createWorkbook:()=>({mount(){},stop(){},handleClick(){return false;}}),
    exerciseSpeakingPanel,bindExerciseSpeaking(){},
    createPractice:()=>({decorate(){},close(){},syncPlayback(){}}),Audio:class {},
    localStorage:{getItem(){return null;}},
    document:{documentElement:{dataset:free?{releaseConfig:'free-weeks.json'}:{}},querySelector:element,querySelectorAll(){return [];},addEventListener(){}},
    window:{addEventListener(){}},location:{hash},history:{replaceState(...args){replaced.push(args[2]);}},
    matchMedia:()=>({matches:false,addEventListener(){}}),setTimeout,clearTimeout,
    fetch:async url=>{
      requests.push(url);
      const files={'weeks.json':content,'free-weeks.json':failedRelease?null:freeRelease,'week-04-study.json':failedStudy?null:staleStudy?{...study,baseScriptRevision:'stale'}:study,'week-05-study.json':failedWeek5?null:week5Study,...recordedStudies};
      return {ok:Boolean(files[url]),json:async()=>files[url]};
    },
  };
  vm.createContext(sandbox);vm.runInContext(appSource,sandbox);await tick();
  return {elements,requests,replaced};
}

test('main entry retains all weeks and never loads the free release list',async()=>{
  const result=await load({hash:'#week-04'});
  assert.deepEqual(result.requests,['weeks.json','week-04-study.json','week-05-study.json',...Object.keys(recordedStudies)]);
  assert(result.elements.get('#content').innerHTML.includes('패턴 쉐도잉'));
  assert.equal((result.elements.get('#content').innerHTML.match(/data-play=/g)||[]).length,27);
  const nav=result.elements.get('#weeks').innerHTML;
  for(const week of content.weeks)assert(nav.includes(`data-week="${week.id}"`));
  assert(result.elements.get('#content').innerHTML.includes(content.weeks[3].shortTitle));
});

test('Weeks 6 and 7 add pattern tabs and preserve their original practice and dialogue',async()=>{
  for(const [id,practice,lineCount] of [['week-06','pain',28],['week-07','exercise',20]]){
    const result=await load({hash:`#${id}`});
    const html=result.elements.get('#content').innerHTML;
    const tabs=[...html.matchAll(/role="tab" data-study-view="([^"]+)"/g)].map(match=>match[1]);
    assert.deepEqual(tabs,['dialogue','workbook','memo',practice],id);
    assert.equal((html.match(/data-play=/g)||[]).length,lineCount,id);
    assert.equal(result.elements.get('#playAll').disabled,false,id);
  }
});

test('Week 8 adds recorded shadowing and recall to all 32 dialogue lines',async()=>{
  const result=await load({hash:'#week-08'});
  const html=result.elements.get('#content').innerHTML;
  assert.deepEqual([...html.matchAll(/role="tab" data-study-view="([^"]+)"/g)].map(m=>m[1]),['dialogue','workbook','memo']);
  assert.equal((html.match(/data-play=/g)||[]).length,32);
  assert.equal(result.elements.get('#playAll').disabled,false);
  const data=recordedStudies['week-08-study.json'];
  const examples=data.patterns.flatMap(p=>p.exercises);
  assert.equal(new Set(examples.map(q=>q.answer)).size,17);
  assert.equal(examples.filter(q=>!q.blanks.length).length,5);
  const week=content.weeks.find(w=>w.id===data.weekId);
  for(const {recording,blanks,answer} of examples){
    assert.equal(recording.text,answer);
    assert.equal(phraseRanges(answer,blanks).length,blanks.length);
    assert(fs.existsSync(new URL('../docs/'+(recording.url??data.recordingUrl),import.meta.url)));
    if(recording.url)assert.equal(recording.url,'./'+week.lines.find(l=>l.en===answer).audioVoices.female);
    for(const cut of recording.cuts){
      assert(recording.words[cut.word-1][1]<=cut.leftEnd);
      assert(recording.words[cut.word][0]>=cut.rightStart);
    }
  }
});

test('Week 5 offers pattern recall as the third tab alongside its dialogue and shadowing',async()=>{
  const result=await load({hash:'#week-05',failedStudy:true});
  const html=result.elements.get('#content').innerHTML;
  assert(html.includes('aria-label="Week 5 학습"'));
  const tabs=[...html.matchAll(/role="tab" data-study-view="([^"]+)"/g)].map(match=>match[1]);
  assert.deepEqual(tabs,['dialogue','workbook','memo']);
  assert(html.includes('패턴 암기'));
  assert(html.includes('id="memoView" class="workbook-view" role="tabpanel" aria-labelledby="memoTab" hidden'));
  assert(html.includes('<strong class="pattern-frame">Based on</strong>'));
  assert.equal((html.match(/data-play=/g)||[]).length,24);
  assert.equal(result.elements.get('#playAll').disabled,false);
});

test('Week 5 falls back to its playable dialogue if the workbook is unavailable',async()=>{
  const result=await load({hash:'#week-05',failedWeek5:true});
  const html=result.elements.get('#content').innerHTML;
  assert(!html.includes('role="tablist"'));
  assert(html.includes('대화는 그대로 연습'));
  assert.equal(result.elements.get('#playAll').disabled,false);
});

test('free entry selects canonical Week 2 as the final public Week 6 with its URL hash',async()=>{
  const result=await load({free:true,hash:'#week-02'});
  assert.deepEqual(result.requests,['weeks.json','free-weeks.json','week-04-study.json','week-05-study.json','week-06-study.json']);
  const nav=result.elements.get('#weeks').innerHTML;
  assert(nav.includes('data-week="week-01"'));
  assert(nav.includes('data-week="week-03"'));
  assert(nav.includes('data-week="week-04"'));
  assert(nav.includes('data-week="week-05"'));
  assert(nav.includes('data-week="week-06"'));
  assert(nav.includes('data-week="week-02"'));
  assert(nav.indexOf('data-week="week-02"')>nav.indexOf('data-week="week-06"'));
  for(const id of ['week-07','week-08','week-09'])assert(!nav.includes(`data-week="${id}"`));
  assert(result.elements.get('#content').innerHTML.includes('Goal Setting'));
  assert.deepEqual(result.replaced,[]);
});

test('free Week 5 keeps the original dialogue and both pattern tabs only',async()=>{
  const result=await load({free:true,hash:'#week-06'});
  assert.equal(result.elements.get('#currentWeek').textContent,'Week 5');
  const html=result.elements.get('#content').innerHTML;
  assert(html.includes(content.weeks[5].shortTitle));
  assert.deepEqual([...html.matchAll(/role="tab" data-study-view="([^"]+)"/g)].map(m=>m[1]),['dialogue','workbook','memo']);
  assert(!html.includes('painView'));
  assert.equal((html.match(/data-play=/g)||[]).length,28);
  assert.equal(result.elements.get('#playAll').disabled,false);
  assert.deepEqual(result.replaced,[]);
});

test('old free Week 6 URL resolves to Goal Setting, retaining dialogue and chunk audio',async()=>{
  const {elements,replaced}=await load({free:true,hash:'#week-07'});
  assert.equal(elements.get('#currentWeek').textContent,'Week 6');
  const html=elements.get('#content').innerHTML;
  assert.equal((html.match(/data-play=/g)||[]).length,14);
  assert.equal(elements.get('#playAll').disabled,false);
  assert.deepEqual(replaced,['#week-02']);
  assert(html.includes('Goal Setting'));
  assert(html.includes('재활 목표 설정'));
  assert(html.includes('return to running'));
  assert(!html.includes('Guiding a Bodyweight Squat'));
  assert(!html.includes('exerciseView'));
  const paid=await load({hash:'#week-07'});
  assert.equal(paid.elements.get('#currentWeek').textContent,'Week 7');
  assert(paid.elements.get('#content').innerHTML.includes('Guiding a Bodyweight Squat'));
  assert.deepEqual(paid.replaced,[]);
});

test('free Week 3 reuses the full Week 4 dialogue and workbook under its free label',async()=>{
  const result=await load({free:true,hash:'#week-04'});
  assert.equal(result.elements.get('#currentWeek').textContent,'Week 3');
  const html=result.elements.get('#content').innerHTML;
  assert(html.includes('aria-label="Week 3 학습"'));
  assert(html.includes('패턴 쉐도잉'));
  assert(!html.includes('패턴 암기'));
  assert.equal((html.match(/data-play=/g)||[]).length,27);
  assert.equal(result.elements.get('#playAll').disabled,false);
  assert.deepEqual(result.replaced,[]);
});

test('the free Week 3 link opens the shared dialogue under the Week 2 label',async()=>{
  const result=await load({free:true,hash:'#week-03'});
  assert.equal(result.elements.get('#currentWeek').textContent,'Week 2');
  const html=result.elements.get('#content').innerHTML;
  assert(html.includes(content.weeks[2].lines[0].en.replaceAll("'",'&#39;')));
  assert.equal((html.match(/data-play=/g)||[]).length,content.weeks[2].lines.length);
  assert.equal(result.elements.get('#playAll').disabled,false);
  assert.deepEqual(result.replaced,[]);
});

test('a failed free release request does not fall back to displaying the full catalogue',async()=>{
  const result=await load({free:true,failedRelease:true});
  assert(result.elements.get('#content').innerHTML.includes('class="error"'));
  assert(!result.elements.get('#weeks')?.innerHTML);
});

test('Free Speaking Session adds its own name, link and entry check to the shared study app',()=>{
  const main=fs.readFileSync(new URL('../docs/index.html',import.meta.url),'utf8');
  const free=fs.readFileSync(new URL('../docs/free-speaking-session.html',import.meta.url),'utf8');
  assert(free.includes('data-free-locked'));
  assert(free.includes('id="access-password"'));
  const shared=free
    .replace(/ data-study-app="app\.js\?v=\d+"/,'')
    .replace('<html lang="ko" data-free-locked data-release-config="free-weeks.json">','<html lang="ko">')
    .replace('href="./free-speaking-session.html"','href="./"')
    .replace('<span>Free<br><b>Speaking Session</b></span>','<span>Patient<br><b>Communication</b></span>')
    .replace('<title>IGP · Free Speaking Session</title>','<title>IGP · Patient Communication</title>')
    .replace('href="free-speaking-session.webmanifest"','href="study.webmanifest"')
    .replace('href="images/app-icons/igp-free-180.png"','href="images/app-icons/igp-180.png"')
    .replace('content="IGP Free Speaking Session · 매주','content="IGP Patient Communication · 매주')
    .replace('<link rel="stylesheet" href="free-access.css?v=1">','')
    .replace(/<section id="free-access"[\s\S]*?<\/section>/,'')
    .replace('src="free-entry.mjs?v=1"',main.match(/src="app\.js\?v=\d+"/)[0]);
  assert.equal(shared,main);
});


test('free and full study pages install with different names, entry points and launcher icons',()=>{
  const read=path=>fs.readFileSync(new URL(`../docs/${path}`,import.meta.url));
  const pages=[
    ['index.html','study.webmanifest','./','igp','IGP'],
    ['free-speaking-session.html','free-speaking-session.webmanifest','./free-speaking-session.html','igp-free','IGP Free']
  ];
  for(const [page,file,start,icon,shortName] of pages){
    const html=read(page).toString();
    const manifest=JSON.parse(read(file));
    assert.ok(html.includes(`rel="manifest" href="${file}"`));
    assert.ok(html.includes(`rel="apple-touch-icon" sizes="180x180" href="images/app-icons/${icon}-180.png"`));
    assert.equal(manifest.id,`/igp-patient-communication/${start.slice(2)}`);
    assert.equal(manifest.start_url,start);
    assert.equal(manifest.short_name,shortName);
    assert.equal(manifest.display,'standalone');
    assert.deepEqual(manifest.icons.map(image=>image.src),[192,512].map(size=>`images/app-icons/${icon}-${size}.png`));
    assert.equal(manifest.icons[1].purpose,'any maskable');
    for(const size of [180,192,512]){
      const png=read(`images/app-icons/${icon}-${size}.png`);
      assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
      assert.equal(png.readUInt32BE(16),size);
      assert.equal(png.readUInt32BE(20),size);
    }
  }
});

test('legacy free links forward the query and selected week to Free Speaking Session',()=>{
  const alias=fs.readFileSync(new URL('../docs/free.html',import.meta.url),'utf8');
  assert.ok(alias.includes('href="free-speaking-session.html"'));
  const script=alias.match(/<script>(.*?)<\/script>/s)?.[1];
  assert.ok(script);
  const visited=[];
  Function('location',script)({
    search:'?ref=invite',
    hash:'#week-05',
    replace:url=>visited.push(url)
  });
  assert.deepEqual(visited,['free-speaking-session.html?ref=invite#week-05']);
});

test('missing study module falls back to the canonical Week 4 dialogue',async()=>{
  const result=await load({hash:'#week-04',failedStudy:true});
  const html=result.elements.get('#content').innerHTML;
  assert.equal((html.match(/data-play=/g)||[]).length,20);
  assert(!html.includes('role="tablist"'));assert(html.includes('대화는 그대로 연습'));
});


test('a stale study module keeps normal dialogue and does not show the workbook',async()=>{
 const result=await load({hash:'#week-04',staleStudy:true});const html=result.elements.get('#content').innerHTML;
 assert.equal((html.match(/data-play=/g)||[]).length,20);assert(!html.includes('role="tablist"'));
});

test('paid Week 9 renders the 29 dialogue sentences with both voice choices and stays absent from the free page',async()=>{
  const main=await load({hash:'#week-09'});
  assert.equal(main.elements.get('#currentWeek').textContent,'Week 9');
  assert.equal((main.elements.get('#content').innerHTML.match(/data-play=/g)||[]).length,29);
  assert.equal(main.elements.get('#playAll').disabled,false);
  const free=await load({free:true,hash:'#week-09'});
  assert(!free.elements.get('#weeks').innerHTML.includes('data-week="week-09"'));
  assert.deepEqual(free.replaced,['#week-01']);
});
