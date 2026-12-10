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

export function recordingRange(recording,selection){
  if(!selection)return [recording.start,recording.end];
  const {first,last}=selection;
  const words=recording.words;
  const [start]=words[first];
  const [,end]=words[last];
  return [
    first===0?recording.start:Math.max(start-.065,words[first-1][1]),
    last===words.length-1?recording.end:Math.min(end+.10,words[last+1][0])
  ];
}

export function wordFill([start,end],time){
  return Math.max(0,Math.min(1,(time-start)/Math.max(.001,end-start)));
}

export function createRecordingVoice(url){
  let context,buffer,active,frame;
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
      buffer??=fetch(url).then(response=>{
        if(!response.ok)throw new Error('Recording unavailable');
        return response.arrayBuffer();
      }).then(bytes=>context.decodeAudioData(bytes)).catch(error=>{
        buffer=null;
        throw error;
      });
      const audio=await buffer;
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
        active=null;
        onProgress(end);
        onEnd();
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
