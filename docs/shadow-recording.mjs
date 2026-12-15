// All ranges reference one continuous recording so adjacent phrases keep their original rhythm.
export function practiceChunks(item,level){
  let first=0;
  return (item.chunks?.[level]??[]).map(text=>{
    const last=first+text.split(/\s+/).length-1;
    const chunk={text,first,last};
    first=last+1;
    return chunk;
  });
}

export function shadowLevelOptions(item,startWithChunks=false){
  const options=[{id:'whole',label:'전체',count:1}];
  for(const [id,label] of [['basic','구절'],['middle','세 구절'],['fine','짧게']]){
    const count=item.chunks?.[id]?.length??0;
    if(count>options.at(-1).count)options.push({id,label,count});
  }
  if(startWithChunks&&options.length>1){
    return options.slice(1).map(option=>({...option,label:option.count+'조각'}));
  }
  return options;
}

export function recordingRange(recording,selection){
  if(!selection)return [recording.start,recording.end];
  const {first,last}=selection;
  // Karaoke word estimates are separate from these waveform-checked playback edges.
  // Each side of a cut can keep a different amount of the original quiet audio.
  const atStart=recording.cuts.find(cut=>cut.word===first);
  const atEnd=recording.cuts.find(cut=>cut.word===last+1);
  return [atStart?.rightStart??recording.start,atEnd?.leftEnd??recording.end];
}

export function wordFill([start,end],time){
  return Math.max(0,Math.min(1,(time-start)/Math.max(.001,end-start)));
}

export function createRecordingVoice(url,{paceSpeech=false}={}){
  let context,active,frame;
  const buffers=new Map();
  function cancel(){
    if(frame!==undefined)cancelAnimationFrame(frame);
    frame=undefined;
    if(active?.source)active.source.stop();
    active=null;
  }
  async function speak(_text,{item,selection,rate,onProgress,onEnd,onError}){
    cancel();
    const request={};
    active=request;
    try{
      context??=new AudioContext();
      await context.resume();
      if(active!==request)return;
      const sourceUrl=item.recording.url??url;
      if(!buffers.has(sourceUrl)){
        const buffer=fetch(sourceUrl).then(response=>{
          if(!response.ok)throw new Error('Recording unavailable');
          return response.arrayBuffer();
        }).then(bytes=>context.decodeAudioData(bytes)).catch(error=>{
          buffers.delete(sourceUrl);
          throw error;
        });
        buffers.set(sourceUrl,buffer);
      }
      const audio=await buffers.get(sourceUrl);
      if(active!==request)return;
      const [start,end]=recordingRange(item.recording,selection);
      if(start<0||start>=end||end>audio.duration+.02)throw new Error('Invalid recording range');
      const source=context.createBufferSource();
      request.source=source;
      source.buffer=audio;
      source.playbackRate.value=rate;
      source.connect(context.destination);
      const startedAt=context.currentTime;
      source.onended=()=>{
        source.disconnect();
        if(active!==request)return;
        cancelAnimationFrame(frame);
        frame=undefined;
        request.source=null;
        if(!paceSpeech){
          active=null;
          onProgress(Infinity);
          onEnd();
          return;
        }
        onProgress(null);
        onEnd();
        const speakingStart=performance.now();
        function pace(now){
          if(active!==request)return;
          const position=start+(now-speakingStart)/1000*rate;
          if(position>=end){
            frame=undefined;
            active=null;
            onProgress(Infinity);
          }else{
            onProgress(position);
            frame=requestAnimationFrame(pace);
          }
        }
        frame=requestAnimationFrame(pace);
      };
      function tick(){
        if(active!==request)return;
        onProgress(Math.min(end,start+(context.currentTime-startedAt)*rate));
        frame=requestAnimationFrame(tick);
      }
      source.start(startedAt,start,end-start);
      tick();
    }catch{
      if(active!==request)return;
      cancel();
      onError();
    }
  }
  return {speak,cancel};
}
