# rastgele örnekleri yazıya döküp metinle karşılaştırır
import numpy as np,soundfile as sf
import json,random,hashlib,re,sys
from faster_whisper import WhisperModel
L=json.load(open('liste.json'));random.seed(int(sys.argv[1]));m=WhisperModel('small',compute_type='int8',cpu_threads=6)
A=[x for n in L for x in L[n]];z=lambda q:re.sub(r'\W+',' ',q.lower().replace('i̇','i')).strip()
for d,k in(('tr',14),('en',22)):
  P=[x for x in A if x[1]==d and len(x[3])>(14 if d=='tr' else 3)];ok=0
  for f,_,s,t in random.sample(P,k):
    a,_r=sf.read('onbellek/'+hashlib.md5(f'{s}|{t}'.encode()).hexdigest()[:16]+'.wav',dtype='float32');a=a if a.ndim==1 else a[:,0];a=np.interp(np.arange(0,len(a),1.5),np.arange(len(a)),a).astype('float32')
    g,_i=m.transcribe(a,language=d,beam_size=1);r=' '.join(x.text for x in g).strip()
    if z(r)==z(t):ok+=1
    else:print(d,s,'|',t[:80],'=>',r[:80])
  print(d,ok,'/',k)
