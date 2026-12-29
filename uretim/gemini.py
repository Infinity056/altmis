# kullanım: gemini.py [id öneki…]  gliste.json -> gem/<id>.wav (ham). Var olanı atlar.
import json,base64,urllib.request,urllib.error,wave,os,sys,time
from concurrent.futures import ThreadPoolExecutor
K=open(os.path.expanduser('~/.gemini_key')).read().strip();os.makedirs('gem',exist_ok=True)
HOCA='Charon';OKUYAN='Sulafat'
SES={'Elif':'Leda','Maria':'Callirrhoe','Tom':'Achird','Kenji':'Puck','Ms Clark':'Gacrux','Lena':'Autonoe','Grace':'Vindemiatrix','Görevli':'Iapetus'}
ROL=[0,'Tom','Maria','Görevli','Maria','Ms Clark','Kenji','Elif','Elif','Görevli','Grace']
Y={'en':'Read each line as a warm native British English teacher recording model sentences for beginners: clear, natural, friendly, a little slower than normal speech. Pause for one full second between lines. Read only the lines:\n\n',
'rol':'Read each line as a friendly British person chatting face to face with a beginner learner: natural and clear, a little slower than normal. Pause for two full seconds between lines. Read only the lines:\n\n',
'dia':'Read this conversation between British-accented speakers as a natural, lively everyday scene for beginner learners: clear, a little slower than normal, with a short pause between turns. Read only the dialogue:\n\n'}
def istek(model,txt,sc):
  b=json.dumps({"contents":[{"parts":[{"text":txt}]}],"generationConfig":{"responseModalities":["AUDIO"],"speechConfig":sc}}).encode()
  d=json.load(urllib.request.urlopen(urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent',data=b,headers={'Content-Type':'application/json','x-goog-api-key':K}),timeout=560))
  return base64.b64decode(d['candidates'][0]['content']['parts'][0]['inlineData']['data'])
tek=lambda v:{"voiceConfig":{"prebuiltVoiceConfig":{"voiceName":v}}}
def yap(o):
  p=f"gem/{o['id']}.wav"
  if os.path.exists(p):return o['id'],'var'
  t=o['tur'];L=[s['t'] for s in o['satir']]
  if t=='tr':txt='\n\n'.join(L+['Teşekkürler.']);sc=tek(HOCA);M=['gemini-3.8-flash-tts','gemini-3.8-flash-lite-tts']
  elif t=='dia':
    ad=list(dict.fromkeys(s['ses'] for s in o['satir']))
    M=['gemini-3.1-flash-tts-preview','gemini-3.8-flash-lite-tts','gemini-2.5-flash-preview-tts'];ham='\n'.join(f"{s['ses']}: {s['t']}" for s in o['satir'])+f"\n{ad[0]}: Goodbye.";txt=Y['dia']+ham
    sc={"multiSpeakerVoiceConfig":{"speakerVoiceConfigs":[{"speaker":a,**tek(SES[a])} for a in ad]}} if len(ad)==2 else tek(SES[ad[0]])
    if len(ad)==1:ham='\n\n'.join(L+['Goodbye.']);txt=Y['rol']+ham
  else:M=['gemini-3.1-flash-tts-preview','gemini-2.5-flash-preview-tts','gemini-3.8-flash-lite-tts'];ham='\n\n'.join(L+['Goodbye.']);txt=Y[t]+ham;sc=tek(OKUYAN if t=='en' else SES[ROL[int(o['n'])]])
  if o.get('model'):M=[o['model']]
  if o.get('okur'):sc=tek(o['okur'])
  h='';ham=txt if t=='tr' else ham
  for m in M: # 3.8 modelleri yönergeyi de okur, onlara düz metin gider
    for d in range(3):
      try:
        a=istek(m,ham if '3.8' in m else txt,sc);w=wave.open(p+'.tmp','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(24000);w.writeframes(a);w.close();os.rename(p+'.tmp',p);return o['id'],m,round(len(a)/48000,1)
      except urllib.error.HTTPError as e:
        h=e.read().decode()
        if 'PerDay' in h:h='günlük kota';print(o['id'],m,'günlük kota',flush=True);break
        time.sleep(22 if e.code==429 else 4)
      except Exception as e:h=repr(e)
  return o['id'],'HATA '+h[:300]
if __name__=='__main__':
  L=[o for o in json.load(open('gliste.json'))+sum([json.load(open(f)) for f in('kalan.json','yeni.json') if os.path.exists(f)],[]) if not sys.argv[1:] or any(o['id'].startswith(x) for x in sys.argv[1:])]
  with ThreadPoolExecutor(4) as ex:
    list(ex.map(lambda o:print(*yap(o),flush=True),L))
