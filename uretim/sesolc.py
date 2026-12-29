# yayındaki mp3'lerde patlama ve sızıntı ölçümü: aralar sessiz mi, parça sonunda sert gürültü var mı
import json,subprocess,numpy as np
kot=0;top=0
for n in [*range(1,16),90,91]:
  H=json.load(open(f'../docs/ses/{n:02}.json'));A={}
  for f in sorted({v[0] for v in H.values()}):A[f]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'../docs/ses/{n:02}{f}.mp3','-f','s16le','-ac','1','-ar','24000','-'],capture_output=True).stdout,'<i2')/32768
  for k,v in H.items():
    top+=1;a=A[v[0]];i,j=int(v[1]*24000),int((v[1]+v[2])*24000);ara=a[j+1500:j+7000];son=a[j-1920:j];p=np.abs(a[i:j]).max()
    if len(ara) and np.sqrt((ara**2).mean())>.004 or np.sqrt((son[-960:]**2).mean())>.05 or p<.05 or p>.999:kot+=1;print(n,k[:60],round(float(p),2),round(float(np.sqrt((son**2).mean())),3))
    if len(v)>3 and (len(v[3])!=len(k.split('|',1)[1].split()) or max(v[3])>v[2]+.1):kot+=1;print('ZAMAN',n,k[:50],len(v[3]))
print(top,'parça, sorunlu',kot)
