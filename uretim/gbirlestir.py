# gem/<id>.wav + .json -> docs/ses/NN{a,b}.mp3 + NN.json (konum, süre, kelime zamanları). Eksik/bozuk satırları yazar.
import json,os,sys,hashlib,soundfile as sf,wave,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
SR=24000;L=json.load(open('gliste.json'))+sum([json.load(open(f)) for f in('kalan.json','yeni.json') if os.path.exists(f)],[]);CIK=sys.argv[1] if len(sys.argv)>1 else '../docs/ses';os.makedirs(CIK,exist_ok=True)
G={str(n):[] for n in [*range(1,16),90,91]};uy=[]
for o in L:
  if not os.path.exists(f"gem/{o['id']}.json"):print('YOK',o['id'],len(o['satir']));continue
  w=wave.open(f"gem/{o['id']}.wav");a=np.frombuffer(w.readframes(w.getnframes()),'int16').astype('float32')/32768
  g=240;e=np.sqrt((a[:len(a)//g*g].reshape(-1,g)**2).mean(1));ses=e[e>max(.01,np.percentile(e,95)*.1)];K=.085/np.sqrt((ses**2).mean())
  for s,(t0,t1,ben,W) in zip(o['satir'],json.load(open(f"gem/{o['id']}.json"))):
    x=a[int(t0*SR):int(t1*SR)]*K;n=len(x)//g
    if (ben<.6 or o['tur']!='tr' and len(s['t'])>9 and ben<.8 and 'Elif' not in s['t'] and 'Izmir' not in s['t']) and not(o['tur']=='tr' and (ben>.1 or 'I really like fish' in s['t'])):uy.append((o['id'],s['t'][:60],f'benzerlik {ben}'));continue
    if n<8:uy.append((o['id'],s['t'],'boş'));continue
    f=np.sqrt((x[:n*g].reshape(-1,g)**2).mean(1));m=np.where(f>.0045)[0]
    if not len(m):uy.append((o['id'],s['t'],'sessiz'));continue
    b0=max(0,m[0]*g-int(.07*SR));b1=min(len(x),(m[-1]+1)*g+int(.14*SR));x=x[b0:b1].copy()
    r=np.sqrt((x**2).mean());ek=np.clip(.075/max(r,1e-4),.7,1.6);x*=ek;pk=np.abs(x).max()
    if pk>.95:x*=.95/pk
    h=int(.012*SR);x[:h]*=np.linspace(0,1,h);x[-h*2:]*=np.linspace(1,0,h*2)
    # sondaki patlama: sessize yakın yerden sonra gelen sert gürültü
    q=np.sqrt((x[:len(x)//480*480].reshape(-1,480)**2).mean(1));son=q[-15:]
    if len(son)>6 and any(son[j]>.18 and son[max(0,j-3):j].max()<.03 for j in range(3,len(son))):uy.append((o['id'],s['t'],'patlama?'))
    beklenen=len(s['t'])/14
    if len(x)/SR>beklenen*2.6+1.6 or len(x)/SR<beklenen*.4:uy.append((o['id'],s['t'][:60],f'benzerlik {ben}, {len(x)/SR:.1f} sn'))
    W=[max(0,round(z-t0-b0/SR,2)) for z in W] if len(W)>1 else None
    G[s['n']].append((s['f'],s['k'],x,W))
# Gemini kaydı olmayan İngilizceler: eski yerel kayıt (Kokoro)
ESKI=json.load(open('liste.json'));kalan=[]
for n in G:
  var={g[1] for g in G[n]}
  for f,d,s,t in ESKI[n]:
    if d[:2]!='en' or d+'|'+t in var:continue
    p='onbellek/'+hashlib.md5(f'{s}|{t}'.encode()).hexdigest()[:16]+'.wav';x,_=sf.read(p,dtype='float32');x=x if x.ndim==1 else x[:,0]
    m=np.where(np.abs(x)>.006)[0];x=x[max(0,m[0]-960):m[-1]+2900].copy();x*=.075/np.sqrt((x**2).mean());x*=min(1,.95/np.abs(x).max());x[:240]*=np.linspace(0,1,240);x[-480:]*=np.linspace(1,0,480)
    G[n].append(('b',d+'|'+t,x,None));kalan.append((n,t,s))
json.dump(kalan,open('eksik.json','w'),ensure_ascii=False)
mix={n:len([1 for o in L for s in o['satir'] if s['n']==n and s['k'].startswith('mix')])-len({g[1] for g in G[n] if g[1].startswith('mix')}) for n in G};print('eksik anlatım',mix)
def gun(n):
  H={};P={'a':[],'b':[],'c':[]};T={'a':0,'b':0,'c':0};k=n.zfill(2)
  if not G[n]:return n,'boş'
  for f,key,x,W in G[n]:
    H[key]=[f,round(T[f]/SR,3),round(len(x)/SR,3)]+([W] if W else []);P[f]+=[x,np.zeros(int(.4*SR),'float32')];T[f]+=len(x)+int(.4*SR)
  for f in 'abc':
    if not P[f]:continue
    p=(np.clip(np.concatenate(P[f]),-1,1)*32767).astype('<i2').tobytes()
    subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar','24000','-ac','1','-i','-','-c:a','libmp3lame','-b:a','56k','-write_xing','1',f'{CIK}/{k}{f}.mp3'],input=p,check=True)
  json.dump(H,open(f'{CIK}/{k}.json','w'),ensure_ascii=False,separators=(',',':'));return n,len(H),round(T['a']/SR/60,1),round(T['b']/SR/60,1)
with ThreadPoolExecutor(5) as ex:
  for r in ex.map(gun,G):print(*r)
print('şüpheli',len(uy));[print(' ',*u) for u in uy]

from collections import Counter;print('eski sesle kalan',Counter(k[0] for k in kalan))
