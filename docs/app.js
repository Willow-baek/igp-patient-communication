import {createBrowserVoice} from './shadow-voice.mjs?v=1';
import {installWeekStudy,patternMarkup,phraseRanges} from './week-study.mjs?v=5';
import {createWorkbook} from './workbook-ui.mjs?v=16';
import {resolveAudio} from './audio-source.mjs';
import {createPractice} from './practice-ui.mjs?v=8';
import {selectPublishedWeeks} from './week-catalog.mjs?v=2';
import {bindExerciseSpeaking,exerciseSpeakingPanel} from './exercise-speaking.mjs?v=10';
'use strict';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const playIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m9 5 11 7-11 7Z"/></svg>';
const pauseIcon='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
let weeks=[],week,mode='en',current=-1,sequence=false,generation=0,timer,toastTimer;
let studyView='dialogue';
let painButton=null;
let singlePaused=false,loading=false,playingOverride=false,sidebarCollapsed=false;
let physioVoice='female';try{const saved=localStorage.getItem('igp-physio-voice');if(['male','female'].includes(saved))physioVoice=saved}catch{}
const bubbleLanguages=new Map();
let playbackRate='1',shadowGap=true;
const transport=$('#transport'),mobileLayout=matchMedia('(max-width:640px)');
function placeTransport(){const slot=$(mobileLayout.matches?'#mobileTransport':'#desktopTransport');if(slot)slot.append(transport)}
mobileLayout.addEventListener('change',placeTransport);
function updateLineButtons(){document.querySelectorAll('[data-play]').forEach(button=>{const index=Number(button.dataset.play);if(!week?.lines[index])return;const active=index===current&&!playingOverride&&!sequence;button.innerHTML=active&&!singlePaused?pauseIcon:playIcon;button.setAttribute('aria-label',`${index+1}번째 ${week.lines[index].speaker} 대사 ${active?(singlePaused?'이어서 재생':'일시정지'):'재생'}`);button.setAttribute('aria-pressed',String(active&&!singlePaused));});}
function setSidebar(collapsed){sidebarCollapsed=collapsed;const layout=$('.layout');layout.classList[collapsed?'add':'remove']('sidebar-collapsed');$('#weeks').hidden=collapsed;const button=$('#sidebarToggle');button.setAttribute('aria-expanded',String(!collapsed));button.setAttribute('aria-label',collapsed?'주차 목록 펼치기':'주차 목록 접기');try{localStorage.setItem('igp-sidebar-collapsed',String(collapsed))}catch{}}
try{sidebarCollapsed=localStorage.getItem('igp-sidebar-collapsed')==='true'}catch{}
setSidebar(sidebarCollapsed);
function updateTransport(){updateLineButtons();const button=$('#playAll');button.textContent=current>=0||sequence?'정지':'전체 듣기';button.disabled=!week?.lines.length||!week.lines.every(l=>source(l));button.setAttribute('aria-pressed',String(current>=0||sequence))}
const audio=new Audio();audio.preload='metadata';
// load() resets playbackRate to defaultPlaybackRate; keep both in sync.
function applyPlaybackRate(){const rate=Number(playbackRate);audio.defaultPlaybackRate=rate;audio.playbackRate=rate;}
let done=[];try{done=JSON.parse(localStorage.getItem('igp-completed')||'[]');if(!Array.isArray(done))done=[]}catch{}
const toast=t=>{$('#toast').textContent=t;$('#toast').style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').style.display='none',4000)};
function stop(){
  practice?.syncPlayback(false);
  generation++;
  sequence=false;
  clearTimeout(timer);
  audio.pause();
  audio.onended=null;
  audio.ontimeupdate=null;
  if(painButton){
    setPainButton(painButton,'재생');
    painButton=null;
  }
  current=-1;
  singlePaused=false;
  loading=false;
  playingOverride=false;
  document.querySelectorAll('.line.active').forEach(e=>e.classList.remove('active'));
  updateTransport();
}
function source(line){return resolveAudio(line,week,physioVoice)}
function available(){return week.lines.some(l=>source(l))}
function nav(){ $('#currentWeek').textContent=week?.label||'주차별 학습';$('#weeks').innerHTML=weeks.map(w=>`<button class="week ${week?.id===w.id?'active':''}" data-week="${esc(w.id)}" ${week?.id===w.id?'aria-current="page"':''}><strong>${esc(w.label)} ${done.includes(w.id)?'· 완료':''}</strong><span>${esc(w.shortTitle||w.title)}</span></button>`).join('');}
function bubbleLanguage(i){return bubbleLanguages.get(i) || (mode==='hidden'?'hidden':mode)}
function bubbleMarkup(line,i){
  const language=bubbleLanguage(i);
  const text=language==='en'?line.en:language==='ko'?line.ko:'';
  const action=language==='en'?'한국어로 전환':'영어로 전환';
  const translated=mode==='hidden'?language==='en':language!==mode;
  return `<button class="bubble ${translated?'translated':''}" data-bubble="${i}" lang="${language==='en'?'en':'ko'}" aria-label="${esc(`${i+1}번째 대사: ${text}. ${language==='hidden'?'한국어 대사 확인':action}`)}"><span class="${language==='hidden'?'concealed':'bubble-text'}">${language==='en'?patternMarkup(text,line.patternRanges):esc(text)}</span></button>`;
}
function modeHint(){
  if(mode==='en'){
    const instruction=available()?'음성을 듣고 쉐도잉해 보세요.':'영어 대사를 소리 내어 읽어 보세요.';
    return `${instruction} 말풍선을 누르면 한국어로 바뀝니다.`;
  }
  return mode==='ko'?'한국어를 보고 외운 영어 대사를 떠올려 말해 보세요. 말풍선을 누르면 영어로 바뀝니다.':'대본 없이 말해 보세요. 말풍선을 누르면 한국어, 한 번 더 누르면 영어가 보여요.';
}
function studyTabs(views){
  if(views.length<2)return '';
  const tabs=views.map(([id,label])=>{
    const selected=studyView===id;
    return `<button type="button" id="${id}Tab" class="study-tab" role="tab" data-study-view="${id}" aria-selected="${selected}" tabindex="${selected?0:-1}" aria-controls="${id}View">${label}</button>`;
  }).join('');
  return `<div class="study-tabs" role="tablist" aria-label="${esc(week.label)} 학습">${tabs}</div>`;
}
function painExpressionsPanel(rows){
  const entries=rows.map(({term,meaning,example,emphasis=term,audio:clip},index)=>`
    <div class="pain-entry">
      <dt lang="en">${esc(term)}</dt>
      <dd class="pain-meaning">${esc(meaning)}</dd>
      <dd class="pain-example">
        <q lang="en">${patternMarkup(example,phraseRanges(example,[emphasis]))}</q>
        ${clip?`<button type="button" class="pain-play" data-pain-play="${index}" aria-label="${esc(term)} 예문 재생">${playIcon}</button>`:''}
      </dd>
    </div>`).join('');
  return `<section id="painView" class="pain-view" role="tabpanel" aria-labelledby="painTab" tabindex="0" ${studyView!=='pain'?'hidden':''}>
    <h2 lang="en">How would you describe the pain?</h2>
    <p>Week 3에서 배운 <span lang="en">sharp pain</span>과 <span lang="en">dull ache</span>를 복습해요. 환자가 자기 말로 통증의 느낌을 설명할 때 자주 쓰는 표현을 예문과 함께 살펴보세요.</p>
    <dl class="pain-list">${entries}</dl>
    <p class="pain-source">자료 제공 · Sally<br><span lang="en">Audio by <a href="https://elevenlabs.io/">elevenlabs.io</a></span></p>
  </section>`;
}
function setPainButton(button,action){
  const {term}=week.painExpressions[Number(button.dataset.painPlay)];
  button.innerHTML=action==='일시정지'?pauseIcon:playIcon;
  button.setAttribute('aria-label',`${term} 예문 ${action}`);
}
async function togglePainExample(button){
  if(button===painButton&&!audio.paused){
    audio.pause();
    setPainButton(button,'이어서 재생');
    return;
  }
  if(button!==painButton){
    stop();
    painButton=button;
    audio.src=week.painExpressions[Number(button.dataset.painPlay)].audio;
    audio.onended=stop;
  }
  const token=generation;
  setPainButton(button,'일시정지');
  try{
    applyPlaybackRate();
    await audio.play();
  }catch(error){
    if(token!==generation||error.name==='AbortError')return;
    stop();
    toast('예문 음성을 불러오지 못했어요. 연결을 확인한 뒤 다시 눌러 주세요.');
  }
}
function showStudyView(view){
  if(view!=='workbook')workbook.stop();
  if(view!=='memo')memo.stop();
  practice.close();stop();studyView=view;
  transport.hidden=view!=='dialogue';
  document.querySelectorAll('[data-study-view]').forEach(button=>{
    const selected=button.dataset.studyView===view;
    button.setAttribute('aria-selected',String(selected));
    button.tabIndex=selected?0:-1;
    document.getElementById(button.getAttribute('aria-controls')).hidden=!selected;
  });
  if(view==='workbook')workbook.showIntro($('#workbookTab'));
  if(view==='memo')memo.showIntro($('#memoTab'));
}
function render(){
  const views=[['dialogue','대화 연습']];
  if(week.study)views.push(['workbook','패턴 쉐도잉']);
  const hasRecall=Boolean(week.study?.recordingUrl);
  if(hasRecall)views.push(['memo','패턴 암기']);
  if(week.painExpressions)views.push(['pain','통증 표현']);
  const hasExerciseSpeaking=week.id==='week-07';
  if(hasExerciseSpeaking)views.push(['exercise','운동 지도 연습']);
  $('#mobileTransport').append(transport);
  if(!views.some(([id])=>id===studyView))studyView='dialogue';
  transport.hidden=!week.lines.length||studyView!=='dialogue';
  nav();updateTransport();
  if(!week.lines.length){$('#content').innerHTML=`<div class="empty"><h1>${esc(week.title)}</h1><p>새 대화가 준비되면 이곳에서 연습할 수 있어요.</p></div>`;return}
$('#content').innerHTML=`<h1>${esc(week.title)}</h1><details class="study-info"><summary>학습 안내 · 오늘의 상황</summary><p class="intro">${esc(week.description)}</p><p>${esc(week.scenario)}</p></details>${studyTabs(views)}${week.studyUnavailable?'<p class="study-load-note" role="status">패턴 쉐도잉을 불러오지 못했어요. 대화는 그대로 연습할 수 있어요. 새로고침하면 다시 확인합니다.</p>':''}<section id="dialogueView" ${views.length>1?`role="tabpanel" aria-labelledby="dialogueTab" ${studyView!=='dialogue'?'hidden':''}`:''}><div class="study-controls"><div class="modes" role="group" aria-label="대본 표시"><button data-mode="en" aria-pressed="${mode==='en'}">Eng</button><button data-mode="ko" aria-pressed="${mode==='ko'}">Kor</button><button data-mode="hidden" aria-pressed="${mode==='hidden'}">Blind</button></div><div class="voice-choice"><span id="voiceLabel" class="control-label">피지오</span><div role="group" aria-labelledby="voiceLabel" class="voice-switch"><button data-voice="female" aria-pressed="${physioVoice==='female'}">여성</button><button data-voice="male" aria-pressed="${physioVoice==='male'}">남성</button></div></div><div id="desktopTransport"></div><label class="speed"><span class="speed-label">속도</span> <select id="speed" aria-label="재생 속도"><option value="0.75" ${playbackRate==='0.75'?'selected':''}>0.75×</option><option value="0.9" ${playbackRate==='0.9'?'selected':''}>0.9×</option><option value="1" ${playbackRate==='1'?'selected':''}>1×</option><option value="1.1" ${playbackRate==='1.1'?'selected':''}>1.1×</option><option value="1.25" ${playbackRate==='1.25'?'selected':''}>1.25×</option></select></label></div><p class="mode-hint" role="status">${modeHint()}</p><div class="dialogue-title"><h2>${esc(week.shortTitle || '대화 연습')}</h2><span>Physio / Patient</span></div><section id="dialogue" aria-label="연습 대화">${week.lines.map((l,i)=>`<article class="line ${l.speaker==='Patient'?'patient':''}" id="line-${i}"><div class="speaker">${esc(l.speaker)}</div>${bubbleMarkup(l,i)}<button data-play="${i}" aria-label="${i+1}번째 ${esc(l.speaker)} 대사 재생" ${!source(l)?'disabled':''}>${playIcon}</button></article>`).join('')}</section><div class="playbar"><button class="complete" id="complete" aria-pressed="${done.includes(week.id)}">${done.includes(week.id)?'복습 완료됨':'오늘의 복습 완료'}</button></div><section class="summary"><h2>이번 주, 이것만 기억해요</h2><ul>${week.expressions.map(t=>`<li lang="en">${esc(t)}</li>`).join('')}</ul><p>처음에는 함께 읽고, 익숙해지면 대본을 가린 채 Physio 역할을 말해 보세요. 정확한 암기보다 따뜻하고 분명한 전달에 집중해요.</p></section><footer>IGP Patient Communication<br>복습 기록은 이 기기에 저장되며 다른 참여자와 공유되지 않습니다.</footer></section>${week.study?`<section id="workbookView" class="workbook-view" role="tabpanel" aria-labelledby="workbookTab" ${studyView!=='workbook'?'hidden':''}></section>`:''}${hasRecall?`<section id="memoView" class="workbook-view" role="tabpanel" aria-labelledby="memoTab" ${studyView!=='memo'?'hidden':''}></section>`:''}${week.painExpressions?painExpressionsPanel(week.painExpressions):''}${hasExerciseSpeaking?exerciseSpeakingPanel(studyView==='exercise'):''}`;
if(hasExerciseSpeaking)bindExerciseSpeaking($('#exerciseView'));
placeTransport();updateTransport();practice.decorate();workbook.mount(week.study);memo.mount(hasRecall?week.study:null);}
async function play(i,all=false,override=null){if(!override)practice?.close();stop();const token=generation;sequence=all;playingOverride=Boolean(override);async function run(n){if(token!==generation)return;const l=week.lines[n],src=override||source(l);if(!src){if(all&&n+1<week.lines.length)return run(n+1);stop();return}current=n;loading=true;document.querySelectorAll('.line.active').forEach(e=>e.classList.remove('active'));const row=$(`#line-${n}`);row.classList.add('active');row.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'nearest'});updateTransport();practice?.syncPlayback(Boolean(override));audio.src=src.url;applyPlaybackRate();let finished=false;function finish(){if(finished||token!==generation)return;finished=true;audio.pause();audio.onended=null;audio.ontimeupdate=null;if(!all||n+1>=week.lines.length){stop();return}const delay=shadowGap?Math.max(1800,(l.en.split(' ').length/2.7)*1000):300;timer=setTimeout(()=>run(n+1),delay)}audio.onended=finish;audio.ontimeupdate=()=>{if(src.end!==null&&audio.currentTime>=src.end)finish()};try{await new Promise((resolve,reject)=>{audio.onloadedmetadata=()=>resolve();audio.onerror=()=>reject(new Error('load'));audio.load()});if(token!==generation)return;audio.currentTime=src.start;loading=false;applyPlaybackRate();if(!singlePaused)await audio.play()}catch(error){if(token===generation&&singlePaused&&error.name==='AbortError')return;if(token===generation){stop();toast('음성을 불러오지 못했어요. 연결을 확인한 뒤 다시 눌러 주세요.')}}}await run(i)}
async function toggleLine(i){
  if(current!==i||sequence||playingOverride)return play(i);
  singlePaused=!singlePaused;
  updateTransport();
  if(singlePaused){audio.pause();return;}
  if(loading)return;
  const token=generation;
  try{applyPlaybackRate();await audio.play();if(token===generation&&singlePaused)audio.pause();}
  catch(error){if(token===generation&&singlePaused&&error.name==='AbortError')return;if(token===generation){stop();toast('음성을 불러오지 못했어요. 연결을 확인한 뒤 다시 눌러 주세요.')}}
}
function refreshBubble(button,index){
  const template=document.createElement('template');template.innerHTML=bubbleMarkup(week.lines[index],index);
  const next=template.content.firstElementChild;
  button.innerHTML=next.innerHTML;button.lang=next.lang;button.className=next.className;
  button.setAttribute('aria-label',next.getAttribute('aria-label'));
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)button.querySelector('span').animate([{opacity:.45},{opacity:1}],{duration:150,easing:'ease-out'});
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(workbook.handleClick(b)||memo.handleClick(b)||practice.handleClick(b))return;if(b.dataset.painPlay!==undefined){togglePainExample(b);return;}if(b.dataset.studyView){showStudyView(b.dataset.studyView);return;}if(b.dataset.voice){stop();physioVoice=b.dataset.voice;try{localStorage.setItem('igp-physio-voice',physioVoice)}catch{}render()}else if(b.dataset.week){workbook.stop();memo.stop();studyView='dialogue';practice.close();stop();bubbleLanguages.clear();week=weeks.find(w=>w.id===b.dataset.week);history.replaceState(null,'','#'+encodeURIComponent(week.id));render()}else if(b.dataset.mode){practice.close();stop();mode=b.dataset.mode;bubbleLanguages.clear();render()}else if(b.dataset.play!==undefined){toggleLine(Number(b.dataset.play))}else if(b.dataset.bubble!==undefined){if(!practice.handleBubbleClick(b,e))toggleBubble(b)}else if(b.id==='playAll'){if(current>=0||sequence)stop();else play(0,true)}else if(b.id==='complete'){const id=week.id;done=done.includes(id)?done.filter(x=>x!==id):[...done,id];try{localStorage.setItem('igp-completed',JSON.stringify(done))}catch{toast('이 브라우저에서 기록 저장을 허용하지 않았어요.')}b.textContent=done.includes(id)?'복습 완료됨':'오늘의 복습 완료';b.setAttribute('aria-pressed',String(done.includes(id)));nav()}else if(b.id==='sidebarToggle'){setSidebar(!sidebarCollapsed)}else if(b.id==='guideToggle'){$('#guide').hidden=!$('#guide').hidden;b.setAttribute('aria-expanded',String(!$('#guide').hidden))}});
document.addEventListener('change',e=>{if(e.target.id==='speed'){playbackRate=e.target.value;applyPlaybackRate()}else if(e.target.id==='gap')shadowGap=e.target.checked});
function toggleBubble(button){const i=Number(button.dataset.bubble);bubbleLanguages.set(i,bubbleLanguage(i)==='ko'?'en':'ko');refreshBubble(button,i);}
function captureBubble(button){const i=Number(button.dataset.bubble),had=bubbleLanguages.has(i),saved=bubbleLanguages.get(i);return()=>{if(had)bubbleLanguages.set(i,saved);else bubbleLanguages.delete(i);refreshBubble(button,i);};}
const workbookOptions={onStart:()=>{practice.close();stop();},getRate:()=>Number(playbackRate),createVoice:createBrowserVoice};
const workbook=createWorkbook(workbookOptions);
const memo=createWorkbook({...workbookOptions,recall:true});
const practice=createPractice({getWeek:()=>week,getVoice:()=>physioVoice,stop,play,toggleBubble,captureBubble});
document.addEventListener('keydown',event=>{
  const button=event.target.closest?.('[data-study-view]');
  const {key}=event;
  if(!button||!['ArrowLeft','ArrowRight','Home','End'].includes(key))return;
  event.preventDefault();
  const tabs=[...button.parentElement.querySelectorAll('[data-study-view]')];
  const index=tabs.indexOf(button);
  const step=key==='ArrowLeft'?-1:1;
  const next=key==='Home'?tabs[0]:key==='End'?tabs.at(-1):tabs[(index+step+tabs.length)%tabs.length];
  showStudyView(next.dataset.studyView);
  next.focus();
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)return;workbook.stop();memo.stop();if(painButton)stop();});
window.addEventListener('pagehide',()=>{workbook.stop();memo.stop();practice.close();stop();});
fetch('weeks.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(async data=>{
  const releaseFile=document.documentElement.dataset.releaseConfig;
  if(releaseFile){
    const response=await fetch(releaseFile,{cache:'no-cache'});
    if(!response.ok)throw Error();
    const release=await response.json();
    weeks=selectPublishedWeeks(data.weeks,release.publishedWeekIds,release.displayLabels);
  }else{
    weeks=data.weeks;
  }
  const studyWeeks=['week-04','week-05'].filter(id=>weeks.some(w=>w.id===id));
  const studies=await Promise.all(studyWeeks.map(async id=>{
    let timer;
    try{
      const load=async()=>{const response=await fetch(`${id}-study.json`,{cache:'no-cache'});if(!response.ok)throw Error();return response.json();};
      const timeout=new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('study timeout')),6000);});
      const study=await Promise.race([load(),timeout]);
      return study?.weekId===id?study:null;
    }catch{return null;}finally{clearTimeout(timer);}
  }));
  for(const [index,id] of studyWeeks.entries()){
    const installed=installWeekStudy(weeks,studies[index]);
    weeks=installed===weeks?weeks.map(w=>w.id===id?{...w,studyUnavailable:true}:w):installed;
  }
  if(!weeks.length){$('#content').innerHTML='<div class="empty"><h1>첫 대화를 준비하고 있어요</h1><p>새 주제가 등록되면 이곳에 표시됩니다.</p></div>';return;}
  let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{}
  const requested=weeks.find(w=>w.id===id);
  week=requested||weeks[0];
  if(id&&!requested)history.replaceState(null,'','#'+encodeURIComponent(week.id));
  render();
}).catch(()=>{$('#content').innerHTML='<p class="error">학습 자료를 불러오지 못했어요. 네트워크를 확인한 뒤 새로고침해 주세요.</p>'});
