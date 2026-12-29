"""Build Week 9 phrase practice assets from the verified original voice boundaries.
Uses ffmpeg available on PATH; files for ordinary full-sentence playback remain unchanged.
Usage: python tools/build-week-09-practice.py
"""
import json,subprocess
from pathlib import Path
root=Path(__file__).resolve().parents[1]
docs=root/'docs'
p=root/'tools/week-09-practice-boundaries.json'
manifest=json.loads(p.read_text())
week_path=docs/'weeks.json';data=json.loads(week_path.read_text());w=next(w for w in data['weeks'] if w['id']==manifest['week'])
assert w['scriptRevision']==manifest['scriptRevision']
units=[]
for spec in manifest['units']:
    idx=spec['lines'][0];line=w['lines'][idx]
    assert line['en']==spec['text']== ' '.join(spec['chunks'])
    unit={k:spec[k] for k in ['id','lines','speaker','text','chunks']};unit['audio']={}
    for role,t in spec['tracks'].items():
        boundaries=[t['start']]+t['cuts']+[t['end']]
        assert all(a<b for a,b in zip(boundaries,boundaries[1:])) and len(boundaries)==len(spec['chunks'])+1
        full=line['audio'] if line['speaker']=='Patient' else line['audioVoices'][role]
        assert (docs/full).is_file()
        destination=f"audio/{w['id']}/{manifest['assetVersion']}/{unit['id']}/{role}"
        def extract(name,start,end):
            output=f'{destination}/{name}.m4a';target=docs/output;target.parent.mkdir(parents=True,exist_ok=True)
            subprocess.run(['ffmpeg','-v','error','-y','-i',str(docs/t['source']),'-ss',str(start),'-t',str(round(end-start,6)),'-af',f"volume={t['gainDb']}dB",'-map_metadata','-1','-vn','-ac','1','-ar','44100','-c:a','aac','-b:a','96k','-movflags','+faststart',str(target)],check=True)
            return output
        chunks=[extract(f'chunk-{i+1}',a,b) for i,(a,b) in enumerate(zip(boundaries,boundaries[1:]))]
        buildups=[extract(f'build-{i}',boundaries[0],boundaries[i]) for i in range(2,len(chunks))]+[full]
        unit['audio'][role]={'chunks':chunks,'buildUp':buildups,'full':full}
    units.append(unit)
w['practice']={'scriptRevision':manifest['scriptRevision'],'units':units}
week_path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n')
print('Week 9:',len(units),'units',sum(len(u['chunks']) for u in units),'phrases')
