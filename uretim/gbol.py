# kullanım: gbol.py i n  -> gem/<id>.json : her satır için [baş, son, benzerlik, kelime zamanları]
# whisper kelime zamanlarını metne harf harf hizalar, sınırı iki satır arasındaki en uzun sessizliğe oturtur
import json,os,sys,re,wave,difflib,unicodedata,numpy as np
from faster_whisper import WhisperModel
from rapidfuzz.distance import Levenshtein,Indel
i,n=int(sys.argv[1]),int(sys.argv[2]);sec=sys.argv[3:]
L=[o for o in json.load(open('gliste.json'))+sum([json.load(open(f)) for f in('kalan.json','yeni.json') if os.path.exists(f)],[]) if os.path.exists(f"gem/{o['id']}.wav") and (not sec or o['id'] in sec)]
L=[o for o in L if not os.path.exists(f"gem/{o['id']}.json") or os.path.getmtime(f"gem/{o['id']}.json")<os.path.getmtime(f"gem/{o['id']}.wav")][i::n]
m=None
def model():
  global m
  if m is None:
    try:m=WhisperModel('small',device='mps',compute_type='float16')
    except Exception as e:print('mps yok',e);m=WhisperModel('small',compute_type='int8',cpu_threads=2)
  return m
def z(q):
  q=q.replace('İ','i').replace('I','i').lower().replace('ı','i').replace('é','e')
  q=''.join(c for c in unicodedata.normalize('NFD',q) if unicodedata.category(c)!='Mn');return re.sub(r'[^a-z0-9]','',q)
for o in L:
  w=wave.open(f"gem/{o['id']}.wav");a=np.frombuffer(w.readframes(w.getnframes()),'int16').astype('float32')/32768
  b=np.interp(np.arange(0,len(a),1.5),np.arange(len(a)),a).astype('float32')
  yz=f"gem/{o['id']}.yazi.json"
  if not os.path.exists(yz) or os.path.getmtime(yz)<os.path.getmtime(f"gem/{o['id']}.wav"):
    seg,_=model().transcribe(b,language='tr' if o['tur']=='tr' else 'en',word_timestamps=True,beam_size=1,condition_on_previous_text=False)
    json.dump([(float(k.start),float(k.end),k.word) for s in seg for k in s.words],open(yz,'w'),ensure_ascii=False)
  H=[];T=[] # duyulan harfler, zamanları
  for k0,k1,kw in json.load(open(yz)):
      c=z(kw)
      for j,x in enumerate(c):H.append(x);T.append((k0+(k1-k0)*j/len(c),k0+(k1-k0)*(j+1)/len(c)))
  M='';yer=[]
  for s in o['satir']:
    b0=len(M);M+=z(s['t']);yer.append((b0,len(M)))
  M+=z('Teşekkürler' if o['tur']=='tr' else 'Goodbye')
  es=[-1]*(len(M)+1)
  for p,q,l in Levenshtein.editops(M,''.join(H)).as_matching_blocks():
    for j in range(l):es[p+j]=q+j
  # ses zarfı (10 ms)
  g=240;e=np.sqrt((a[:len(a)//g*g].reshape(-1,g)**2).mean(1));es_=max(.006,np.percentile(e,95)*.05);ses=e>es_
  bosl=[];k=0
  while k<len(ses):
    if not ses[k]:
      j=k
      while j<len(ses) and not ses[j]:j+=1
      if j-k>=12:bosl.append((k/100,j/100))
      k=j
    else:k+=1
  ilk=[];son=[]
  for b0,b1 in yer:
    v=[es[x] for x in range(b0,b1) if es[x]>=0];ilk.append(T[v[0]][0] if v else None);son.append(T[v[-1]][1] if v else None)
  ilk.append(next((T[es[x]][0] for x in range(yer[-1][1],len(M)) if es[x]>=0),None))
  sin=[0]
  for q in range(len(yer)):
    s0=son[q];s1=ilk[q+1]
    if s0 is None: s0=sin[-1]
    if s1 is None: s1=next((x for x in ilk[q+1:] if x is not None),len(a)/24000); s1=min(s1,s0+1.2) if s0 else s1
    lo,hi=min(s0,s1)-.45,max(s0,s1)+.45
    C=[(max(0,min(y,max(s0,s1)+.06)-max(x,min(s0,s1)-.06))+.15*min(y-x,1),x,y) for x,y in bosl if y>lo and x<hi and (x+y)/2>sin[-1]+.12]
    sin.append((lambda c:(c[1]+c[2])/2)(max(C)) if C else (s0+s1)/2)
  R=[]
  for q,(b0,b1) in enumerate(yer):
    t0,t1=sin[q],sin[q+1];d=''.join(h for h,(x,y) in zip(H,T) if t0-.12<=(x+y)/2<=t1+.12)
    ben=Indel.normalized_similarity(M[b0:b1],d)
    # her kelimenin başlangıcı (altyazı sesle yürüsün diye); duyulmayan kelime öncekiyle sonrakinin arasına konur
    P=[];u=b0
    for pr in o['satir'][q]['t'].split():
      l=len(z(pr));v=[es[x] for x in range(u,u+l) if es[x]>=0];P.append(max(t0,min(t1,T[v[0]][0])) if v else None);u+=l
    for j in range(len(P)):
      if P[j] is None:
        o0=P[j-1] if j else t0;s=next(((x,k-j+1) for k,x in enumerate(P) if k>j and x is not None),(t1,len(P)-j+1));P[j]=o0+(s[0]-o0)/s[1]
      if j and P[j]<P[j-1]:P[j]=P[j-1]
    P=[round(x,2) for x in P]
    R.append([round(t0,3),round(t1,3),round(ben,2),P])
  json.dump(R,open(f"gem/{o['id']}.json",'w'))
  print(o['id'],round(len(a)/24000),'düşük:',[(o['satir'][q]['t'][:40],r[2]) for q,r in enumerate(R) if r[2]<.75],flush=True)
