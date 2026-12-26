# her gün için iki mp3 (a: anlatım, b: alıştırma) ve konum haritası
import json,hashlib,os,sys,subprocess
import numpy as np, soundfile as sf
from concurrent.futures import ThreadPoolExecutor
L=json.load(open('liste.json'));SR=24000;eksik=0
def al(s,t):
  p=f"onbellek/{hashlib.md5(f'{s}|{t}'.encode()).hexdigest()[:16]}.wav"
  if not os.path.exists(p): return None
  a,sr=sf.read(p,dtype='float32');assert sr==SR
  if a.ndim>1:a=a[:,0]
  w=240;e=np.sqrt(np.convolve(a**2,np.ones(w)/w,'same'));m=np.where(e>max(.004,e.max()*.012))[0]
  if len(m)==0:return None
  a=a[max(0,m[0]-int(.04*SR)):m[-1]+int(.12*SR)]
  e=e[m];r=np.sqrt((a**2).mean());a=a*(.075/max(r,1e-4));pk=np.abs(a).max()
  if pk>.95:a*=.95/pk
  f=int(.01*SR);a[:f]*=np.linspace(0,1,f);a[-f:]*=np.linspace(1,0,f);return a
def gun(n):
  global eksik;H={};P={'a':[],'b':[]};T={'a':0,'b':0}
  for f,d,s,t in L[n]:
    a=al(s,t)
    if a is None: eksik+=1;print('eksik',n,t[:60]);continue
    H[f'{d}|{t}']=[f,round(T[f]/SR,3),round(len(a)/SR,3)];g=np.zeros(int(.35*SR),'float32');P[f]+=[a,g];T[f]+=len(a)+len(g)
  k=n.zfill(2)
  for f in 'ab':
    x=np.concatenate(P[f]);sf.write(f'{k}{f}.tmp.wav',x,SR)
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{k}{f}.tmp.wav','-c:a','libmp3lame','-b:a','48k','-write_xing','1',f'../docs/ses/{k}{f}.mp3'],check=True);os.remove(f'{k}{f}.tmp.wav')
  json.dump(H,open(f'../docs/ses/{k}.json','w'),ensure_ascii=False,separators=(',',':'));return n,round(T['a']/SR/60,1),round(T['b']/SR/60,1)
with ThreadPoolExecutor(5) as ex:
  for r in ex.map(gun,L): print(r)
print('eksik',eksik)
