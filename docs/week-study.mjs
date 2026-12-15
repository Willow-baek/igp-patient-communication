const escapeHtml=text=>String(text??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

export function patternMarkup(text,ranges=[]){
  let cursor=0,result='';
  for(const {start,end} of ranges){
    if(!Number.isInteger(start)||!Number.isInteger(end)||start<cursor||end>text.length||end<=start)return escapeHtml(text);
    result+=escapeHtml(text.slice(cursor,start))+'<strong class="pattern-frame">'+escapeHtml(text.slice(start,end))+'</strong>';cursor=end;
  }
  return result+escapeHtml(text.slice(cursor));
}
export function phraseRanges(text,phrases){
  const ranges=[];let cursor=0;
  for(const phrase of phrases){const start=text.indexOf(phrase,cursor);if(start<0)continue;ranges.push({start,end:start+phrase.length});cursor=start+phrase.length;}
  return ranges;
}
// Recall prompts use one timed underline per word, with punctuation left visible.
export function recallWordRanges(text,phrases){
  if(!Array.isArray(phrases)||!phrases.length||phrases.some(p=>typeof p!=='string'||!p.trim()))return null;
  const spans=phraseRanges(text,phrases);
  if(spans.length!==phrases.length)return null;
  const words=[];
  for(const {start,end} of spans){
    if((start&&!/\s/.test(text[start-1]))||(end<text.length&&!/[\s,.!?]/.test(text[end])))return null;
    for(const m of text.slice(start,end).matchAll(/\S+/g)){
      const length=m[0].replace(/[,.!?]+$/,'').length;
      if(!length)return null;
      words.push({start:start+m.index,end:start+m.index+length});
    }
  }
  return words.length<text.trim().split(/\s+/).length?words:null;
}
function validPatterns(patterns,count){
  if(!Array.isArray(patterns)||!patterns.length||(count!==undefined&&patterns.length!==count))return false;
  const ids=new Set();
  for(const p of patterns){
    if(!p?.id||!p.title||!p.meaning||!p.explanation||!Array.isArray(p.emphasis)||p.emphasis.some(phrase=>typeof phrase!=='string'||!phrase.trim())||!Array.isArray(p.exercises)||!p.exercises.length||(count!==undefined&&p.exercises.length!==3))return false;
    for(const q of p.exercises){
      if(!q?.id||ids.has(q.id)||typeof q.ko!=='string'||typeof q.before!=='string'||typeof q.after!=='string'||typeof q.answer!=='string'||!q.answer.trim())return false;
      ids.add(q.id);
    }
  }
  return true;
}
function hasShadowRecording(data){
  const isAudioPath=url=>typeof url==='string'&&url.startsWith('./audio/')&&!url.includes('..');
  const exercises=data.patterns.flatMap(pattern=>pattern.exercises);
  return isAudioPath(data.recordingUrl)&&exercises.every(item=>{
    const text=item.before+item.answer+item.after;
    const recording=item.recording;
    if(recording?.url!==undefined&&!isAudioPath(recording.url))return false;
    if(!recording||recording.text!==text||!Number.isFinite(recording.start)||!Number.isFinite(recording.end)||recording.start<0||recording.start>=recording.end)return false;
    if(!Array.isArray(recording.words)||recording.words.length!==text.split(/\s+/).length)return false;
    const validWords=recording.words.every((pair,index)=>Array.isArray(pair)&&pair.length===2&&pair.every(Number.isFinite)&&pair[0]>=recording.start&&pair[1]<=recording.end&&pair[0]<pair[1]&&(index===0||pair[0]>=recording.words[index-1][1]));
    if(!validWords||!Array.isArray(recording.cuts))return false;
    const cuts=new Set();
    let previousWord=0,previousEnd=recording.start,previousStart=recording.start;
    for(const cut of recording.cuts){
      if(!cut||!Number.isInteger(cut.word)||cut.word<=previousWord||cut.word>=recording.words.length)return false;
      if(!Number.isFinite(cut.leftEnd)||!Number.isFinite(cut.rightStart)||cut.leftEnd<=previousEnd||cut.rightStart<=previousStart||
        cut.leftEnd<=previousStart||cut.leftEnd>=recording.end||cut.rightStart>=recording.end)return false;
      cuts.add(cut.word);
      previousWord=cut.word;
      previousEnd=cut.leftEnd;
      previousStart=cut.rightStart;
    }
    const levels=item.chunks?.middle?['basic','middle','fine']:['basic','fine'];
    if(data.startWithChunks){
      const {basic,middle,fine}=item.chunks??{};
      if(basic?.length!==2||![2,3,4].includes(fine?.length))return false;
      if(fine.length===4?middle?.length!==3:middle!==undefined)return false;
    }
    let previous=[];
    return levels.every(level=>{
      const parts=item.chunks?.[level];
      if(!Array.isArray(parts)||!parts.every(part=>typeof part==='string'&&part.trim())||parts.join(' ')!==text)return false;
      let words=0;
      const boundaries=parts.slice(0,-1).map(part=>{
        words+=part.split(/\s+/).length;
        return words;
      });
      if(!boundaries.every(word=>cuts.has(word)))return false;
      if(data.startWithChunks){
        if(!previous.every(word=>boundaries.includes(word)))return false;
        previous=boundaries;
      }
      return true;
    });
  });
}
export function installWeekStudy(weeks,data){
  const base=weeks.find(w=>w.id===data?.weekId);
  if(!base||data.baseScriptRevision!==base.scriptRevision)return weeks;
  if(base.patternStudy===true){
    if(!validPatterns(data.patterns)||!hasShadowRecording(data))return weeks;
    const validBlanks=data.patterns.every(pattern=>pattern.exercises.every(item=>{
      const text=item.before+item.answer+item.after;
      if(item.recallBlanks!==undefined&&!recallWordRanges(text,item.recallBlanks))return false;
      return Array.isArray(item.blanks)&&item.blanks.every(blank=>typeof blank==='string'&&blank.trim())&&
        phraseRanges(text,item.blanks).length===item.blanks.length;
    }));
    if(!validBlanks)return weeks;
    return weeks.map(week=>week===base?{...week,study:{patterns:data.patterns,recordingUrl:data.recordingUrl,startWithChunks:data.startWithChunks===true}}:week);
  }
  if(base.id==='week-05'){
    if(!validPatterns(data.patterns,4)||!Array.isArray(data.highlights)||!data.highlights.length)return weeks;
    const highlights=new Map();
    for(const highlight of data.highlights){
      const {line,text,phrases}=highlight??{};
      if(!Number.isInteger(line)||highlights.has(line)||!base.lines[line]||base.lines[line].en!==text||!Array.isArray(phrases)||!phrases.length||phrases.some(phrase=>typeof phrase!=='string'||!phrase.trim()))return weeks;
      const ranges=phraseRanges(text,phrases);
      if(ranges.length!==phrases.length)return weeks;
      highlights.set(line,ranges);
    }
    const lines=base.lines.map((line,index)=>highlights.has(index)?{...line,patternRanges:highlights.get(index)}:line);
    return weeks.map(w=>w===base?{...w,lines,study:hasShadowRecording(data)?{patterns:data.patterns,recordingUrl:data.recordingUrl}:{patterns:data.patterns.map(pattern=>({...pattern,exercises:pattern.exercises.map(({recording,...exercise})=>exercise)}))}}:w);
  }
  if(base.id!=='week-04'||JSON.stringify(data.baseLines)!==JSON.stringify(base.lines))return weeks;
  if(!Array.isArray(data.lines)||data.lines.length!==27||!validPatterns(data.patterns,6)||data.practice?.scriptRevision!==data.scriptRevision)return weeks;
  for(let i=0;i<base.lines.length;i++){
    const lines=data.lines.filter(l=>l.sourceLine===i);
    if(!lines.length||lines.some(l=>l.speaker!==base.lines[i].speaker)||lines.map(l=>l.en).join(' ')!==base.lines[i].en||lines.map(l=>l.ko).join(' ')!==base.lines[i].ko)return weeks;
  }
  if(data.lines.some((l,i)=>!Number.isInteger(l.sourceLine)||(i&&l.sourceLine<data.lines[i-1].sourceLine)))return weeks;
  return weeks.map(w=>w===base?{...w,lines:data.lines,scriptRevision:data.scriptRevision,practice:data.practice,study:{patterns:data.patterns}}:w);
}
