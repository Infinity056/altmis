import json,subprocess,random,re,numpy as np
from faster_whisper import WhisperModel
from rapidfuzz.distance import Indel
m=WhisperModel('small',device='mps',compute_type='float16');z=lambda q:re.sub(r'\W','',q.lower().replace('i̇','i').replace('ı','i'))
random.seed(5);say=[]
for n in range(1,11):
  H=json.load(open(f'../docs/ses/{n:02}.json'));A={}
  for f in 'ab':A[f]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'../docs/ses/{n:02}{f}.mp3','-f','s16le','-ac','1','-ar','16000','-'],capture_output=True).stdout,'<i2').astype('float32')/32768
  K=[k for k,v in H.items() if len(v)>3 and max(v[3])>v[2]+.1 or 'Maria studies every' in k];kotu=set(K)
  K+=random.sample([k for k in H if len(k)>22],7)
  for k in K:
    v=H[k];x=A[v[0]][int(v[1]*16000):int((v[1]+v[2])*16000)];d='tr' if k.startswith('mix') else 'en'
    r=' '.join(q.text for q in m.transcribe(x,language=d,beam_size=1)[0]);t=re.sub(r'\[\[|\]\]','',k.split('|',1)[1]);b=Indel.normalized_similarity(z(t),z(r));say.append(b)
    if k in kotu or b<.8:print(n,'*' if k in kotu else ' ',round(b,2),t[-75:],'=>',r[-75:])
print(len(say),'örnek, ortalama',round(np.mean(say),3))
