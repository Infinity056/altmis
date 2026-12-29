# Pratik ekranlarının denemesi: bot2.py mahalle|arac [d|m]   (sahnelerde her cevabı en az bir kez seçer)
import sys,threading,http.server,functools,os,time
from playwright.sync_api import sync_playwright
bol,mob=sys.argv[1],(sys.argv[2:] or['d'])[0];O=os.environ.get('CIKTI','/tmp/')
class H(http.server.SimpleHTTPRequestHandler):
  def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../docs')));threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}/'
with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required','--mute-audio','--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
  c=b.new_context(viewport={'width':390,'height':844} if mob=='m' else {'width':1366,'height':860},permissions=['microphone']);p=c.new_page()
  p.on('pageerror',lambda e:print('HATA',e));p.on('console',lambda m:m.type=='error' and print('KONSOL',m.text[:200]))
  p.goto(U);p.wait_for_selector('.yol');p.mouse.click(5,5)
  p.evaluate("()=>{window.__eksik=new Set();const c=SES.cihaz;SES.cihaz=(d,m,h)=>{__eksik.add(d+'|'+m);return Promise.resolve(true)};SES.hiz=14}")
  tasma=lambda ad:(lambda o:o>0 and print(ad,'TAŞMA',o))(p.evaluate('document.documentElement.scrollWidth-innerWidth'))
  if bol=='mahalle':
    print(p.evaluate("""async()=>{const R=[],W=ms=>new Promise(r=>setTimeout(r,ms));for(const s of SAHNELER){const gor=new Set(),hep=new Set(Object.values(s.d).flatMap(x=>(x.sec||[]).map(q=>q[0])));let tur=0,son={};
     while(tur<14&&(tur<2||[...hep].some(x=>!gor.has(x)))){tur++;if(tur===1){location.hash='#pratik-'+s.id;await W(150)}(document.querySelector('.ana.buyuk')).click();let t0=Date.now();
      while(!document.querySelector('.ssonuc')){if(Date.now()-t0>25000){R.push(s.id+' TAKILDI '+document.querySelector('.sahne').innerText.slice(0,200));break}await W(30);const L=[...document.querySelectorAll('.ssec .sec')];if(!L.length)continue;const y=L.filter(b=>!gor.has(b._q[0])),b=(y.length?y:L)[Math.random()*(y.length||L.length)|0];gor.add(b._q[0]);b.click();await W(20)}
      if(!document.querySelector('.ssonuc'))break;const v=document.querySelector('.ssonuc h2').textContent;son[v]=(son[v]||0)+1}
     R.push(s.id+' tur:'+tur+' görülmeyen:'+[...hep].filter(x=>!gor.has(x)).join(';')+' '+JSON.stringify(son))}return R.join('\\n')}"""))
    p.screenshot(path=O+f'b-{mob}-sonuc.png')
  else:
    bot="""async([hash,ilk])=>{const W=ms=>new Promise(r=>setTimeout(r,ms));location.hash=hash;await W(500);if(ilk){document.querySelector(ilk).click();await W(200)}const G={};let t0=Date.now();
     while(Date.now()-t0<45000){await W(15);const s=[...document.querySelectorAll('.soru')].find(x=>x._a),b=[...document.querySelectorAll('.sahne button.ana.buyuk,.cevap-alt button.ana')].pop();
      if(s&&!s._t){s._t=1;const a=s._a;G[a[0]]=(G[a[0]]||0)+1;const h=dogruMetin(a),i=s.querySelector('input:not([hidden])');if(s.querySelector('.sec'))[...s.querySelectorAll('.sec')].find(x=>x.textContent===h.replace(/\\[\\[|\\]\\]/g,'')).click();else if(a[0]==='s'){for(const w of a[2].replace(/[.?!]$/,'').split(' '))[...s.querySelectorAll('.havuz .tas')].find(x=>x.textContent.toLowerCase()===w.toLowerCase()).click()}else{i.value=a[0]==='b'?a[2]:h;i.dispatchEvent(new Event('input',{bubbles:true}))}b.click();if(document.querySelector('.geri.kotu'))G['RED '+JSON.stringify(a)]=1;b.click()}
      if(document.querySelector('.bitis h2')&&!document.querySelector('.soru')&&Object.keys(G).length)return document.querySelector('.bitis h2').textContent+' '+JSON.stringify(G)}return 'BİTMEDİ '+document.querySelector('.sahne').innerText.slice(0,200)}"""
    for i in range(4):print('karma',p.evaluate(bot,['#pratik-karma',None]));p.evaluate("location.hash='#pratik'");p.wait_for_timeout(200)
    for i in range(6):print('atölye',p.evaluate(bot,['#pratik-atolye','.ana.buyuk']));p.evaluate("location.hash='#pratik'");p.wait_for_timeout(200)
    print('seviye',p.evaluate(bot,['#pratik-seviye','.ana.buyuk']));p.wait_for_timeout(300);p.click('.ana.buyuk');p.wait_for_timeout(500);print(p.evaluate('[location.hash,siradaki(),S.ayar.bas].join()'))
    p.evaluate("location.hash='#pratik-kulak'");p.wait_for_timeout(500);p.click('.ciftler button');p.wait_for_timeout(200);p.screenshot(path=O+f'b-{mob}-ikises.png');print('kulak',p.evaluate(bot,['#pratik-kulak','.sahne .ana.buyuk']))
    # kelimeler dolu iken hafıza, ses izi
    p.evaluate("""async()=>{for(const n of[1,2,3,6,7]){const g=await dersYukle(n);g.kelime.forEach(([w,t,o],i)=>S.kel[w]={t,o,n,k:(i*7+n)%6,d:gunEkle(gunStr(),(i*5+n)%9-1)})}kaydet();location.hash='#pratik-hafiza'}""");p.wait_for_timeout(500);p.click('.raflar button');p.wait_for_timeout(200);tasma('hafıza');p.screenshot(path=O+f'b-{mob}-hafiza.png')
    p.evaluate("SES.hiz=2;location.hash='#pratik-kulaklik'");p.wait_for_timeout(500);p.click('.ana.buyuk');p.wait_for_timeout(9000);p.screenshot(path=O+f'b-{mob}-kulaklik.png');print('kulaklık',p.inner_text('.yuru').replace('\n',' / '));p.keyboard.press(' ');p.wait_for_timeout(300);print(p.inner_text('.evresoz'))
    p.evaluate("location.hash='#ders-11-konus'");p.wait_for_selector('.soylet button[data-k]');p.wait_for_timeout(1500);p.click('.soylet button[data-k]');p.wait_for_function("document.querySelector('.soylet button[data-k]').textContent==='Kaydı bitir'");p.wait_for_timeout(2500);p.click('.soylet button[data-k]');p.wait_for_timeout(3000);print('ses izi',p.locator('.iz').count() and p.inner_text('.iz p'));p.screenshot(path=O+f'b-{mob}-iz.png')
  print('cihaz sesine düşen:',p.evaluate("[...__eksik].length+' '+[...__eksik].slice(0,12).join(' ; ')"));b.close()
