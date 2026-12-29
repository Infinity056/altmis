# kullanım: sesuret.py tr | en i n   -> onbellek/ içine tek tek wav üretir
import sys,json,hashlib,os,asyncio,io,subprocess
import numpy as np, soundfile as sf
os.makedirs('onbellek',exist_ok=True)
L=json.load(open('liste.json'));it={}
for n in L:
  for f,d,s,t in L[n]: it[hashlib.md5(f'{s}|{t}'.encode()).hexdigest()[:16]]=(d,s,t)
todo=[(h,*v) for h,v in sorted(it.items()) if v[0].startswith(sys.argv[1]) and not os.path.exists(f'onbellek/{h}.wav')]
if sys.argv[1]=='en':
  i,n=int(sys.argv[2]),int(sys.argv[3]);todo=todo[i::n]
  import onnxruntime as rt;from kokoro_onnx import Kokoro
  o=rt.SessionOptions();o.intra_op_num_threads=2
  B=os.path.expanduser('~/ses-uretim/');k=Kokoro.from_session(rt.InferenceSession(B+'kokoro-v1.0.onnx',o,providers=['CPUExecutionProvider']),B+'voices-v1.0.bin')
  for h,d,s,t in todo:
    a,sr=k.create(t,voice=s,speed=.88 if s!='bf_emma' else .85,lang='en-us' if s[0]=='a' else 'en-gb');sf.write(f'onbellek/{h}.tmp.wav',a,sr);os.rename(f'onbellek/{h}.tmp.wav',f'onbellek/{h}.wav')
else:
  import edge_tts
  async def one(sem,h,d,s,t):
    async with sem:
      for deneme in range(4):
        try:
          b=b''
          async for c in edge_tts.Communicate(t,'tr-TR-EmelNeural',rate='-4%').stream():
            if c['type']=='audio': b+=c['data']
          w=subprocess.run(['ffmpeg','-v','error','-i','-','-ar','24000','-ac','1','-f','wav','-'],input=b,capture_output=True).stdout
          open(f'onbellek/{h}.tmp','wb').write(w);os.rename(f'onbellek/{h}.tmp',f'onbellek/{h}.wav');return
        except Exception as e: err=e;await asyncio.sleep(1+deneme*2)
      print('HATA',t,err)
  async def main():
    sem=asyncio.Semaphore(6);await asyncio.gather(*[one(sem,*x) for x in todo])
  asyncio.run(main())
print('bitti',len(todo))
