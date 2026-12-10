import {patternMarkup,phraseRanges} from './week-study.mjs?v=5';
import {createShadowSession} from './shadow-session.mjs?v=3';
import {createRecordingVoice,practiceChunks,shadowLevelOptions,wordFill} from './shadow-recording.mjs?v=3';

const esc=text=>String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const modes=[['reading','문장전체'],['hint','빈칸'],['ko','한국어'],['hidden','가리기']];
const iconPaths={
  previous:'M14 6l-6 6 6 6',
  next:'M10 6l6 6-6 6',
  repeat:'M19 9a7 7 0 1 0 0 6M19 4v5h-5',
  stop:'M7 7h10v10H7z',
  'join-left':'M13 7h7v10h-7zM4 12h6M7 9v6',
  'join-right':'M4 7h7v10H4zM14 12h6M17 9v6'
};
const icon=name=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="${iconPaths[name]}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
function segmentIcon(count){
  const width=(24-(count-1)*3)/count;
  const bars=Array.from({length:count},(_,index)=>`<rect x="${index*(width+3)}" y="6" width="${width}" height="6" rx="1.5"/>`).join('');
  return `<svg viewBox="0 0 24 18" width="24" height="18" fill="currentColor" aria-hidden="true">${bars}</svg>`;
}
const options=(items,key,selected)=>items.map(([id,label])=>`<button data-shadow-${key}="${id}" aria-pressed="${id===selected}">${label}</button>`).join('');

export function createWorkbook({onStart=()=>{},getRate=()=>1,createVoice}={}){
  let patterns=null,session=null,host=null,mode='reading',level='whole',lastId,lastComplete,clock=null,words=[];
  const $=selector=>host?.querySelector(selector);
  const enhanced=()=>Boolean(session.state.item?.recording);
  const levels=()=>shadowLevelOptions(session.state.item);
  const visibleLevel=()=>{
    const available=levels();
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
      const selected=!selection||(index>=selection.first&&index<=selection.last);
      const fill=time!==null&&selected?wordFill(timings[index],time):0;
      word.style.setProperty('--spoken',`${fill*100}%`);
    });
  }

  function prompt(){
    const item=session.state.item;
    if(!item)return;
    const english=$('#shadowEnglish');
    if(!enhanced()){
      english.hidden=mode==='ko'||mode==='hidden';
      $('#shadowKorean').hidden=mode==='hidden';
      $('#shadowConcealed').hidden=mode!=='hidden';
    }
    const ranges=phraseRanges(item.en,item.pattern.emphasis);
    words=[];
    if(!enhanced()&&mode==='hint'){
      let cursor=0,word=0,html='';
      for(const {start,end} of ranges){
        html+=esc(item.en.slice(cursor,start));
        html+=item.en.slice(start,end).split(/(\s+)/).map(part=>/^\s+$/.test(part)?part:word++%2?'<span class="shadow-mask" aria-label="가려진 표현">____</span>':'<strong class="pattern-frame">'+esc(part)+'</strong>').join('');
        cursor=end;
      }
      english.innerHTML=html+esc(item.en.slice(cursor));
    }else if(enhanced()){
      const tokens=Array.from(item.en.matchAll(/\S+/g));
      const markup=(first,last)=>tokens.slice(first,last+1).map(([token],offset)=>{
        const index=tokens[first+offset].index;
        const bold=ranges.some(({start,end})=>index>=start&&index<end);
        return `<span class="shadow-word${bold?' pattern-frame':''}" data-word="${esc(token)}">${esc(token)}</span>`;
      }).join(' ');
      english.innerHTML=split()?chunks().map(({first,last},index)=>`<button class="shadow-chunk" data-shadow-chunk="${index}" aria-pressed="false">${markup(first,last)}</button>`).join(' '):markup(0,tokens.length-1);
      words=Array.from(english.querySelectorAll('.shadow-word'));
    }else english.innerHTML=patternMarkup(item.en,ranges);
    host.querySelectorAll('[data-shadow-mode]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.shadowMode===mode)));
    host.querySelectorAll('[data-shadow-level]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.shadowLevel===visibleLevel())));
    paint(clock);
  }

  function sheet(state){
    const recording=enhanced();
    const translation=`<p id="shadowKorean" class="shadow-korean">${esc(state.item.ko)}</p>`;
    const available=recording?levels():[];
    const listeningUnits=available.length>1?`<div class="shadow-levels" role="group" aria-label="듣기 단위">
      ${available.map(({id,label,count})=>`<button data-shadow-level="${id}" aria-pressed="${id===visibleLevel()}" aria-label="${label}" title="${label}">${segmentIcon(count)}</button>`).join('')}
    </div>`:'';
    return `<div class="workbook-sheet${recording?' shadow-focused':''}">
      ${recording?`<div class="shadow-toolbar">
        ${listeningUnits}
        <details class="shadow-help">
          <summary aria-label="쉐도잉 사용법"><span aria-hidden="true">?</span></summary>
          <div class="shadow-help-text">
            <p>막대가 많을수록 문장을 짧게 나눠요. 한 호흡 문장은 통째로 들어요.</p>
            <p>구절을 누르면 그 부분만 들려요. 아래의 + 버튼으로 앞뒤 구절을 붙일 수 있어요.</p>
            <p>가운데 화살표로 다시 듣고, 양옆 화살표로 예문을 넘겨요.</p>
          </div>
        </details>
      </div>`:`
        <h2>듣고, 그대로 말해보세요</h2>
        <p class="workbook-instruction">음성을 들은 뒤 문장 전체를 따라 말해 보세요.<br>예문은 무작위 순서로 이어집니다.</p>
        <div class="shadow-modes" role="group" aria-label="문장 표시 방식">${options(modes,'mode',mode)}</div>`}
      <div class="shadow-prompt">
        <div id="shadowEnglish" class="shadow-english" lang="en"></div>
        ${recording?'':translation+'<p id="shadowConcealed" hidden>화면의 도움 없이 방금 들은 문장을 말해보세요.</p>'}
      </div>
      <p id="shadowStatus" class="shadow-status" role="status"></p>
      ${recording?`<div class="shadow-actions shadow-navigation" role="group" aria-label="예문 재생">
        <button class="shadow-arrow" data-shadow="previous" aria-label="이전 문장" title="이전 문장">${icon('previous')}</button>
        <button class="primary" data-shadow="toggle"></button>
        <button class="shadow-arrow" data-shadow="next" aria-label="다음 문장" title="다음 문장">${icon('next')}</button>
      </div>
      <div class="shadow-joins" role="group" aria-label="선택 구간 연결" hidden>
        <button data-shadow="join-left" aria-label="앞 구절 붙이기" title="앞 구절 붙이기">${icon('join-left')}</button>
        <button data-shadow="join-right" aria-label="뒤 구절 붙이기" title="뒤 구절 붙이기">${icon('join-right')}</button>
      </div>`:`<div class="shadow-actions">
        <button class="primary" data-shadow="toggle"></button>
        <button data-shadow="replay">이 문장 다시</button>
        <button data-shadow="next">다음 문장</button>
      </div><p class="shadow-voice-note">패턴 예문은 기기의 영어 음성으로 읽습니다.</p>`}
      <details class="shadow-explanation"><summary>${recording?'뜻과 패턴':'이 패턴 살펴보기'}</summary>
        ${recording?translation:''}<h3 lang="en">${esc(state.item.pattern.title)}</h3><p>${esc(state.item.pattern.meaning)}</p><p>${esc(state.item.pattern.explanation)}</p>
      </details>
    </div>`;
  }

  function draw(state=session.state){
    if(!host)return;
    const complete=state.phase==='complete';
    if(state.item?.id!==lastId||complete!==lastComplete||!host.firstElementChild){
      const action=host.contains(document.activeElement)?document.activeElement.dataset.shadow:null;
      lastId=state.item?.id;
      lastComplete=complete;
      host.innerHTML=complete?`<div class="workbook-sheet"><h2>이번 쉐도잉을 마쳤어요</h2><p class="workbook-instruction">${state.total}개 예문을 모두 돌아봤어요.</p>
        <div class="shadow-actions"><button class="primary" data-shadow="restart">다시 섞어 연습하기</button>${enhanced()?'<button data-shadow="last">마지막 예문</button>':''}</div></div>`:sheet(state);
      if(!complete)prompt();
      if(action)($(`[data-shadow="${action}"]:not(:disabled)`)??$('[data-shadow="toggle"],[data-shadow="restart"]'))?.focus({preventScroll:true});
    }
    if(complete)return;
    const running=active(state),part=state.selection;
    const status=state.error||(state.phase==='listen'?(enhanced()?'듣는 중':'듣는 중이에요.'):state.phase==='repeat'?`이제 따라 말해보세요. ${state.remaining}초`:state.phase==='focus'?'이제 따라 말해보세요.':enhanced()?'':'시작을 누르면 이 예문부터 들려드려요.');
    if($('#shadowStatus').textContent!==status)$('#shadowStatus').textContent=status;
    const toggle=$('[data-shadow="toggle"]');
    if(enhanced()){
      const label=running?'재생 멈추기':'다시 듣기';
      if(toggle.getAttribute('aria-label')!==label)toggle.innerHTML=icon(running?'stop':'repeat');
      toggle.setAttribute('aria-label',label);
      toggle.title=label;
    }else toggle.textContent=running?'멈추기':'쉐도잉 시작';
    toggle.setAttribute('aria-pressed',String(running));
    const previous=$('[data-shadow="previous"]');
    if(previous)previous.disabled=state.index===0;
    const joins=$('.shadow-joins');
    if(joins){
      const atStart=part?.first===0;
      const atEnd=part?.last===state.item.recording.words.length-1;
      joins.hidden=!split()||!part||(atStart&&atEnd);
      if(joins.hidden){
        if(joins.contains(document.activeElement))toggle.focus();
      }else{
        setJoinDisabled('join-left',atStart);
        setJoinDisabled('join-right',atEnd);
      }
    }
    const visibleChunks=split()?chunks():[];
    host.querySelectorAll('[data-shadow-chunk]').forEach((button,index)=>{
      const chunk=visibleChunks[index];
      button.setAttribute('aria-pressed',String(Boolean(part&&chunk&&chunk.first>=part.first&&chunk.last<=part.last)));
    });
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
        level='whole';
        clock=null;
        const voice=data?.recordingUrl?createRecordingVoice(data.recordingUrl):createVoice?.();
        session=patterns?createShadowSession({patterns,speak:(text,callbacks)=>{
          if(voice)voice.speak(text,callbacks);
          else callbacks.onError();
        },cancel:()=>voice?.cancel(),getRate,onChange:draw,onProgress:paint}):null;
      }
      host=document.querySelector('#workbookView');
      if(host&&session)draw();
    },
    stop(){if(session){session.stop();paint(null);}},
    handleClick(button){
      if(!host?.contains(button)||!session)return false;
      if(button.dataset.shadowMode||button.dataset.shadowLevel){
        const previousLevel=level;
        if(button.dataset.shadowMode)mode=button.dataset.shadowMode;
        else level=button.dataset.shadowLevel;
        prompt();
        if(previousLevel!==level)session.resetFocus();
        else draw();
        return true;
      }
      const action=button.dataset.shadow,chunk=button.dataset.shadowChunk;
      if(!action&&chunk===undefined)return false;
      onStart();
      if(chunk!==undefined)session.focus(chunks()[Number(chunk)]);
      else if(action==='toggle'){
        if(active(session.state)){session.stop();paint(null);}
        else if(enhanced())session.focus(session.state.selection);
        else session.toggle();
      }else if(action==='replay')session.replay();
      else if(action==='next'){
        if(enhanced())session.moveFocus(1);
        else session.next();
      }else if(action==='previous')session.previous(true);
      else if(action==='last')session.moveFocus(0);
      else if(action==='join-left'||action==='join-right')join(action.slice(5));
      else if(action==='restart'){level='whole';session.restart(enhanced());}
      return true;
    },
  };
}
