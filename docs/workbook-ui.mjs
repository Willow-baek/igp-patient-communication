import {patternMarkup,phraseRanges,recallWordRanges} from './week-study.mjs?v=8';
import {createShadowSession} from './shadow-session.mjs?v=4';
import {createRecordingVoice,practiceChunks,shadowLevelOptions,wordFill} from './shadow-recording.mjs?v=6';

const esc=text=>String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const modes=[['reading','문장전체'],['hint','빈칸'],['ko','한국어'],['hidden','가리기']];
const recallModes=[['reading','English'],['hint','Blanks'],['ko','Korean'],['hidden','Hidden']];
const iconPaths={
  close:'M6 6l12 12M18 6 6 18',
  previous:'M14 6l-6 6 6 6',
  next:'M10 6l6 6-6 6',
  repeat:'M19 9a7 7 0 1 0 0 6M19 4v5h-5',
  listen:'M7 9a5.5 5.5 0 1 1 11 0c0 3-2 4-3.7 5.6C12.8 16 13 20 10 20a3 3 0 0 1-3-3M10 9a2.5 2.5 0 0 1 5 0c0 1.5-1.6 2.5-2.8 3.1-.8.4-1.2 1-1.2 1.9',
  speak:'M3 12c3-1.1 5.4-5 7.2-5 .9 0 1.3.6 1.8 1.1.5-.5.9-1.1 1.8-1.1 1.8 0 4.2 3.9 7.2 5-3 2.9-5.8 5-9 5s-6-2.1-9-5Zm0 0c4 .8 6.2-.5 9-.5s5 1.3 9 .5',
  'join-left':'M13 7h7v10h-7zM4 12h6M7 9v6',
  'join-right':'M4 7h7v10H4zM14 12h6M17 9v6'
};
const icon=name=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="${iconPaths[name]}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function segmentIcon(count){
  const width=(24-(count-1)*3)/count;
  const bars=Array.from({length:count},(_,index)=>`<rect x="${index*(width+3)}" y="6" width="${width}" height="6" rx="1.5"/>`).join('');
  return `<svg viewBox="0 0 24 18" width="24" height="18" fill="currentColor" aria-hidden="true">${bars}</svg>`;
}
function displayModes(items,selected,lang){
  return `<div class="shadow-modes" role="group" aria-label="문장 표시 방식">
    ${items.map(([id,label])=>`<button lang="${lang}" data-shadow-mode="${id}" aria-pressed="${id===selected}">${label}</button>`).join('')}
  </div>`;
}

const shadowGuideSteps=[
  {image:'split',alt:'막대 2개가 선택되어 영어 문장이 두 구절로 나뉜 화면',title:'막대로 문장 나누기',text:'막대 1개는 문장 전체, 2개와 3개는 더 짧은 구절로 나눠요.'},
  {image:'listen',alt:'눌러서 들은 영어 구절에 색이 들어간 화면',title:'영어 구절 눌러 듣기',text:'어려운 구절을 누르면 그 부분만 들려요. 입 모양이 나오면 글자색을 따라 말해요.'},
  {image:'join',alt:'아래의 + 버튼으로 두 영어 구절을 이어 선택한 화면',title:'앞뒤 구절 붙여 말하기',text:'가운데 버튼 왼쪽 +는 앞 구절, 오른쪽 +는 뒤 구절을 붙여요. 익숙해지면 문장 전체를 말해보세요.'}
];
const chunkGuideSteps=[
  {image:'chunks-split',alt:'두 조각으로 나눈 문장과 조각 수 선택 버튼',title:'두 조각부터 시작해요',text:'막대 수만큼 문장을 나눠요. 구절을 고르지 않고 가운데 버튼을 누르면 전체 문장이 들려요.'},
  {...shadowGuideSteps[1],image:'chunks-listen'},
  {...shadowGuideSteps[2],image:'chunks-join',text:'양쪽 +로 구절을 이어 보세요. 선택한 막대를 다시 누르면 구절 선택이 풀려요.'}
];
const memoGuideSteps=[
  {image:'memo-english',version:2,alt:'English를 선택해 영어 예문만 표시한 화면',title:'English · 문장 전체 보기',text:'예문을 읽고 굵게 표시된 표현을 소리 내어 말해요. 가운데 버튼으로 예문을 들을 수 있어요.'},
  {image:'memo-blanks',alt:'Blanks를 선택해 패턴 표현에 빈칸이 생긴 화면',title:'Blanks · 빈칸 채워 말하기',text:'빈칸을 채워 말한 뒤 가운데 버튼을 눌러 정답을 들어보세요. 다음 문제는 소리 없이 열려요.'},
  {image:'memo-korean',version:2,alt:'Korean을 선택해 한국어 뜻만 표시한 화면',title:'Korean · 영어 떠올리기',text:'한국어 뜻을 보고 같은 문장을 영어로 말해요.'},
  {image:'memo-hidden',alt:'Hidden을 선택해 예문의 영어와 한국어를 가린 화면',title:'Hidden · 문장 가리고 말하기',text:'영어와 뜻을 모두 가리고 기억나는 문장을 말해요. 확인하고 싶을 때 English를 눌러요.'}
];
function guideMarkup(id,title,steps){
  return `<dialog id="${id}" class="shadow-guide" aria-labelledby="${id}Title">
  <header class="shadow-guide-header">
    <h2 id="${id}Title">${title}</h2>
    <form method="dialog"><button class="shadow-guide-close" aria-label="사용법 닫기">${icon('close')}</button></form>
  </header>
  <div class="shadow-guide-window"><div class="shadow-guide-steps">
    ${steps.map(({image,alt,title,text,version})=>`<section class="shadow-guide-step">
      <img src="images/shadow-guide/${image}.webp${version?`?v=${version}`:''}" alt="${alt}" loading="lazy">
      <h3>${title}</h3>
      <p>${text}</p>
    </section>`).join('')}
  </div></div>
  <nav class="shadow-guide-actions" aria-label="사용법 넘기기">
    <button data-guide-previous disabled>이전</button>
    <span data-guide-page aria-live="polite"></span>
    <button class="primary" data-guide-next autofocus>다음</button>
  </nav>
</dialog>`;
}

export function createWorkbook({onStart=()=>{},getRate=()=>1,createVoice,recall=false}={}){
  let patterns=null,session=null,host=null,mode='reading',level='whole',lastId,lastComplete,clock=null,words=[],guideSeen=false;
  const $=selector=>host?.querySelector(selector);
  const fieldPrefix=recall?'memo':'shadow';
  const guideId=`${fieldPrefix}Guide`;
  let startWithChunks=false;
  let guideKey=`igp-${fieldPrefix}-guide-seen`;
  let guideSteps=recall?memoGuideSteps:shadowGuideSteps;
  const guideTitle=recall?'패턴 암기 사용법':'패턴 쉐도잉 사용법';
  const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const field=name=>$(`#${fieldPrefix}${name}`);
  const enhanced=()=>!recall&&Boolean(session.state.item?.recording);
  const manual=()=>recall||enhanced();
  const levels=()=>shadowLevelOptions(session.state.item,startWithChunks);
  const visibleLevel=()=>{
    const available=levels();
    if(startWithChunks)return (available.find(o=>o.count===level)??available.at(-1)).id;
    if(available.some(option=>option.id===level))return level;
    return level==='fine'?available.at(-1).id:'whole';
  };
  const split=()=>enhanced()&&visibleLevel()!=='whole';
  const chunks=()=>practiceChunks(session.state.item,visibleLevel());
  const active=state=>state.phase==='listen'||state.phase==='repeat';

  function paint(time){
    clock=time;
    const {item,selection}=session.state;
    const timings=item?.recording?.words;
    if(!timings)return;
    words.forEach((word,index)=>{
      const first=Number(word.dataset.first??index);
      const last=Number(word.dataset.last??first);
      const selected=!selection||(first>=selection.first&&last<=selection.last);
      const fill=time!==null&&selected?wordFill([timings[first][0],timings[last][1]],time):0;
      const progress=recall&&reducedMotion.matches?Math.floor(fill):fill;
      word.style.setProperty('--spoken',`${progress*100}%`);
    });
  }

  function prompt(){
    const item=session.state.item;
    if(!item)return;
    const english=field('English');
    const wordBlanks=recall&&mode==='hint'&&recallWordRanges(item.en,item.recallBlanks);
    if(!enhanced()){
      english.hidden=mode==='ko'||mode==='hidden'||(recall&&mode==='hint'&&!wordBlanks&&item.blanks?.length===0);
      field('Korean').hidden=mode==='hidden'||(recall&&mode==='reading');
      if(recall)english.parentElement.dataset.recallMode=mode;
      field('Concealed').hidden=mode!=='hidden';
    }
    const ranges=phraseRanges(item.en,item.pattern.emphasis);
    words=[];
    if(item.recording){
      const tokens=Array.from(item.en.matchAll(/\S+/g));
      const blanks=wordBlanks||(recall&&mode==='hint'&&item.blanks?phraseRanges(item.en,item.blanks):null);
      let hintWord=0;
      const markup=(first,last)=>{
        const parts=[];
        for(let i=first;i<=last;i++){
          const [token]=tokens[i],index=tokens[i].index;
          const blank=blanks?.find(({start,end})=>index>=start&&index<end);
          if(blank){
            const start=i;
            while(i<last&&tokens[i+1].index<blank.end)i++;
            const suffix=item.en.slice(blank.end,tokens[i].index+tokens[i][0].length);
            const mask=wordBlanks?'_'.repeat(Math.min(6,Math.max(2,blank.end-blank.start))):'____';
            parts.push(`<span class="shadow-word shadow-mask" data-first="${start}" data-last="${i}" data-word="${mask}" aria-label="가려진 표현">${mask}</span>${esc(suffix)}`);
            continue;
          }
          const bold=ranges.some(({start,end})=>index>=start&&index<end);
          const masked=!blanks&&recall&&mode==='hint'&&bold&&hintWord++%2===1;
          const text=masked?'____':esc(token);
          const appearance=masked?' shadow-mask':bold?' pattern-frame':'';
          parts.push(`<span class="shadow-word${appearance}" data-word="${text}"${blanks?` data-first="${i}"`:''}${masked?' aria-label="가려진 표현"':''}>${text}</span>`);
        }
        return parts.join(' ');
      };
      if(recall)english.innerHTML=english.hidden?'':markup(0,tokens.length-1);
      else english.innerHTML=split()?chunks().map(({first,last},index)=>`<button class="shadow-chunk" data-shadow-chunk="${index}" aria-pressed="false">${markup(first,last)}</button>`).join(' '):`<button class="shadow-whole" data-shadow="repeat-text">${markup(0,tokens.length-1)}</button>`;
      words=Array.from(english.querySelectorAll('.shadow-word'));
    }else if(mode==='hint'){
      let cursor=0,word=0,html='';
      for(const {start,end} of ranges){
        html+=esc(item.en.slice(cursor,start));
        html+=item.en.slice(start,end).split(/(\s+)/).map(part=>/^\s+$/.test(part)?part:word++%2?'<span class="shadow-mask" aria-label="가려진 표현">____</span>':'<strong class="pattern-frame">'+esc(part)+'</strong>').join('');
        cursor=end;
      }
      english.innerHTML=html+esc(item.en.slice(cursor));
    }else english.innerHTML=patternMarkup(item.en,ranges);
    host.querySelectorAll('[data-shadow-mode]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.shadowMode===mode)));
    host.querySelectorAll('[data-shadow-level]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.shadowLevel===visibleLevel())));
    paint(clock);
  }

  function sheet(state){
    const recording=enhanced();
    const translation=`<p id="${fieldPrefix}Korean" class="shadow-korean">${esc(state.item.ko)}</p>`;
    const available=recording?levels():[];
    const listeningUnits=(available.length>1||(startWithChunks&&split()))?`<div class="shadow-levels" role="group" aria-label="듣기 단위">
      ${available.map(({id,label,count})=>`<button data-shadow-level="${id}" aria-pressed="${id===visibleLevel()}" aria-label="${label}" title="${label}">${segmentIcon(count)}</button>`).join('')}
    </div>`:'';
    return `<div class="workbook-sheet${recording?' shadow-focused':recall?' shadow-recall':''}">
      ${manual()?`<div class="shadow-toolbar">
        ${listeningUnits}
        <button class="shadow-help" data-shadow="help" aria-label="${recall?guideTitle:'쉐도잉 사용법'}" aria-haspopup="dialog" aria-controls="${guideId}"><span aria-hidden="true">?</span></button>
        ${guideMarkup(guideId,guideTitle,guideSteps)}
      </div>`:`
        <h2>듣고, 그대로 말해보세요</h2><p class="workbook-instruction">음성을 들은 뒤 문장 전체를 따라 말해 보세요.<br>예문은 무작위 순서로 이어집니다.</p>
        ${displayModes(modes,mode,'ko')}`}
      <div class="shadow-prompt">
        <div id="${fieldPrefix}English" class="shadow-english" lang="en"></div>
        ${recording?'':translation+`<p id="${fieldPrefix}Concealed" class="shadow-concealed" hidden>화면의 도움 없이 영어로 말해보세요.</p>`}
      </div>
      <p id="${fieldPrefix}Status" class="shadow-status" role="status"></p>
      ${manual()?`<div class="shadow-actions shadow-navigation" role="group" aria-label="예문 재생">
        <button class="shadow-arrow" data-shadow="previous" aria-label="이전 문장" title="이전 문장">${icon('previous')}</button>
        <button data-shadow="join-left" aria-label="앞 구절 붙이기" title="앞 구절 붙이기" disabled>${icon('join-left')}</button>
        <button class="primary" data-shadow="toggle"></button>
        <button data-shadow="join-right" aria-label="뒤 구절 붙이기" title="뒤 구절 붙이기" disabled>${icon('join-right')}</button>
        <button class="shadow-arrow" data-shadow="next" aria-label="다음 문장" title="다음 문장">${icon('next')}</button>
      </div>`:`<div class="shadow-actions">
        <button class="primary" data-shadow="toggle"></button>
        <button data-shadow="replay">이 문장 다시</button>
        <button data-shadow="next">다음 문장</button>
      </div><p class="shadow-voice-note">패턴 예문은 기기의 영어 음성으로 읽습니다.</p>`}
      <details class="shadow-explanation"><summary>${recording?'뜻과 패턴':'이 패턴 살펴보기'}</summary>
        ${recording?translation:''}<h3 lang="en">${esc(state.item.pattern.title)}</h3><p>${esc(state.item.pattern.meaning)}</p><p>${esc(state.item.pattern.explanation)}</p>
      </details>
      ${recall?displayModes(recallModes,mode,'en'):''}
    </div>`;
  }

  function draw(state=session.state){
    if(!host)return;
    const complete=state.phase==='complete';
    if(state.item?.id!==lastId||complete!==lastComplete||!host.firstElementChild){
      const action=host.contains(document.activeElement)?document.activeElement.dataset.shadow:null;
      lastId=state.item?.id;
      lastComplete=complete;
      host.innerHTML=complete?`<div class="workbook-sheet"><h2>이번 ${recall?'암기 연습을':'쉐도잉을'} 마쳤어요</h2><p class="workbook-instruction">${state.total}개 예문을 모두 돌아봤어요.</p>
        <div class="shadow-actions"><button class="primary" data-shadow="restart">다시 섞어 연습하기</button>${manual()?'<button data-shadow="last">마지막 예문</button>':''}</div></div>`:sheet(state);
      if(!complete)prompt();
      if(action)($(`[data-shadow="${action}"]:not(:disabled)`)??$('[data-shadow="toggle"],[data-shadow="restart"]'))?.focus({preventScroll:true});
    }
    if(complete)return;
    const running=active(state),part=state.selection;
    const status=state.error||(state.phase==='listen'?(enhanced()?'듣는 중':'듣는 중이에요.'):state.phase==='repeat'?`이제 따라 말해보세요. ${state.remaining}초`:state.phase==='focus'?'이제 따라 말해보세요.':manual()?'':'시작을 누르면 이 예문부터 들려드려요.');
    if(field('Status').textContent!==status)field('Status').textContent=status;
    const toggle=$('[data-shadow="toggle"]');
    if(manual()){
      const phase=running?'listen':state.phase==='focus'?'speak':'idle';
      const label=phase==='listen'?'듣는 중. 처음부터 다시 듣기':phase==='speak'?'따라 말할 차례. 다시 듣기':recall?'예문 듣기':'다시 듣기';
      const sheet=$('.workbook-sheet');
      if(sheet.dataset.shadowPhase!==phase){
        sheet.dataset.shadowPhase=phase;
        toggle.innerHTML=icon(phase==='idle'?'repeat':phase);
        toggle.setAttribute('aria-label',label);
        toggle.title=label;
      }
      field('Status').classList.toggle('shadow-error',Boolean(state.error));
      $('[data-shadow="previous"]').disabled=state.index===0;
      const canJoin=split()&&Boolean(part);
      setJoinDisabled('join-left',!canJoin||part.first===0);
      setJoinDisabled('join-right',!canJoin||part.last===state.item.recording.words.length-1);
    }else{
      toggle.textContent=running?'멈추기':'쉐도잉 시작';
      toggle.setAttribute('aria-pressed',String(running));
    }
    const visibleChunks=split()?chunks():[];
    host.querySelectorAll('[data-shadow-chunk]').forEach((button,index)=>{
      const chunk=visibleChunks[index];
      button.setAttribute('aria-pressed',String(Boolean(part&&chunk&&chunk.first>=part.first&&chunk.last<=part.last)));
    });
  }

  function openGuide(trigger){
    const dialog=$(`#${guideId}`);
    if(!dialog||dialog.open)return;
    session.stop();
    paint(null);
    const viewport=dialog.querySelector('.shadow-guide-window');
    const slides=dialog.querySelector('.shadow-guide-steps');
    const previous=dialog.querySelector('[data-guide-previous]');
    const next=dialog.querySelector('[data-guide-next]');
    const page=dialog.querySelector('[data-guide-page]');
    let index=0,gesture=null;
    function move(step){
      index=Math.max(0,Math.min(step,guideSteps.length-1));
      slides.style.setProperty('--guide-step',index);
      previous.disabled=index===0;
      next.textContent=index===guideSteps.length-1?'연습 시작':'다음';
      page.textContent=`${index+1} / ${guideSteps.length}`;
      Array.from(slides.children).forEach((slide,step)=>slide.setAttribute('aria-hidden',String(step!==index)));
    }
    previous.onclick=()=>move(index-1);
    next.onclick=()=>{
      if(index===guideSteps.length-1)dialog.close();
      else move(index+1);
    };
    viewport.onpointerdown=event=>{
      if(event.pointerType==='mouse'||!event.isPrimary)return;
      gesture={id:event.pointerId,x:event.clientX,y:event.clientY};
      viewport.setPointerCapture(event.pointerId);
    };
    viewport.onpointercancel=()=>{gesture=null;};
    viewport.onpointerup=event=>{
      if(gesture?.id!==event.pointerId)return;
      const dx=event.clientX-gesture.x,dy=event.clientY-gesture.y;
      gesture=null;
      if(Math.abs(dx)>36&&Math.abs(dx)>Math.abs(dy))move(index+(dx<0?1:-1));
    };
    dialog.onkeydown=event=>{
      if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
      event.preventDefault();
      move(index+(event.key==='ArrowRight'?1:-1));
    };
    dialog.showModal();
    move(0);
    dialog.addEventListener('close',()=>trigger?.focus({preventScroll:true}),{once:true});
    guideSeen=true;
    try{localStorage.setItem(guideKey,'1');}catch{}
  }

  function setJoinDisabled(action,disabled){
    const button=$(`[data-shadow="${action}"]`);
    if(disabled&&button===document.activeElement)$('[data-shadow="toggle"]').focus();
    button.disabled=disabled;
  }

  function join(direction){
    const {first,last}=session.state.selection;
    const parts=chunks();
    const left=parts.findIndex(part=>part.first===first);
    const right=parts.findIndex(part=>part.last===last);
    session.focus({
      first:parts[Math.max(0,left+(direction==='left'?-1:0))].first,
      last:parts[Math.min(parts.length-1,right+(direction==='right'?1:0))].last
    });
  }

  return {
    mount(data){
      if(patterns!==data?.patterns){
        session?.stop();
        patterns=data?.patterns??null;
        lastId=null;
        startWithChunks=!recall&&Boolean(data?.startWithChunks);
        level=startWithChunks?2:'whole';
        guideSteps=recall?memoGuideSteps:startWithChunks?chunkGuideSteps:shadowGuideSteps;
        const nextKey=startWithChunks?'igp-shadow-chunks-guide-seen':'igp-'+fieldPrefix+'-guide-seen';
        if(guideKey!==nextKey)guideSeen=false;
        guideKey=nextKey;
        clock=null;
        const voice=data?.recordingUrl?createRecordingVoice(data.recordingUrl,{paceSpeech:true}):createVoice?.();
        session=patterns?createShadowSession({patterns,autoplayOnNavigate:!recall,speak:(text,callbacks)=>{
          if(voice)voice.speak(text,callbacks);
          else callbacks.onError();
        },cancel:()=>voice?.cancel(),getRate,onChange:draw,onProgress:paint}):null;
      }
      host=document.querySelector(recall?'#memoView':'#workbookView');
      if(host&&session)draw();
    },
    stop(){if(session){session.stop();paint(null);}},
    showIntro(trigger){
      if(guideSeen)return;
      try{if(localStorage.getItem(guideKey)==='1'){guideSeen=true;return;}}catch{}
      openGuide(trigger);
    },
    handleClick(button){
      if(!host?.contains(button)||!session)return false;
      if(button.disabled)return true;
      if(button.dataset.shadowMode||button.dataset.shadowLevel){
        const previousLevel=level;
        if(button.dataset.shadowMode)mode=button.dataset.shadowMode;
        else if(startWithChunks)level=levels().find(o=>o.id===button.dataset.shadowLevel).count;
        else level=button.dataset.shadowLevel;
        prompt();
        if(recall||previousLevel!==level||startWithChunks)session.resetFocus();
        else draw();
        return true;
      }
      const action=button.dataset.shadow,chunk=button.dataset.shadowChunk;
      if(!action&&chunk===undefined)return false;
      if(action==='help'){openGuide(button);return true;}
      onStart();
      if(chunk!==undefined)session.focus(chunks()[Number(chunk)]);
      else if(action==='repeat-text')session.focus();
      else if(action==='toggle'){
        if(manual())session.focus(session.state.selection);
        else session.toggle();
      }else if(action==='replay')session.replay();
      else if(action==='next'){
        if(manual())session.moveFocus(1);
        else session.next();
      }else if(action==='previous')session.previous(true);
      else if(action==='last')session.moveFocus(0);
      else if(action==='join-left'||action==='join-right')join(action.slice(5));
      else if(action==='restart'){level=startWithChunks?2:'whole';session.restart(manual());}
      return true;
    },
  };
}
