# şüpheli iki parçayı İngilizce kabul ederek yeniden dinle
import json,wave,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel('small',device='mps',compute_type='float16')
for o in json.load(open('gliste.json')):
  if o['id'] not in('cift4-tr','cift3-tr'):continue
  w=wave.open(f"gem/{o['id']}.wav");a=np.frombuffer(w.readframes(w.getnframes()),'int16').astype('float32')/32768
  for s,(t0,t1,b,_) in zip(o['satir'],json.load(open(f"gem/{o['id']}.json"))):
    if b<.8:
      x=a[int(t0*24000):int(t1*24000)];x=np.interp(np.arange(0,len(x),1.5),np.arange(len(x)),x).astype('float32')
      for d in('tr','en'):print(b,s['t'][:70],'|',d,' '.join(q.text for q in m.transcribe(x,language=d)[0]))
