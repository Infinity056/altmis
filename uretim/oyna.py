import sys,time
from playwright.sync_api import sync_playwright
motor,mob,*gunler=sys.argv[1:];O='/private/tmp/claude-501/s/915243421433/scratchpad/'
with sync_playwright() as pw:
  b=getattr(pw,motor).launch(**({'args':['--autoplay-policy=no-user-gesture-required','--mute-audio']} if motor=='chromium' else {}));c=b.new_context(viewport={'width':390,'height':844} if mob=='m' else {'width':1200,'height':800})
  P=[]
  for n in gunler:
    p=c.new_page() if 0 else b.new_context(viewport={'width':390,'height':844} if mob=='m' else {'width':1200,'height':800}).new_page()
    p.on('pageerror',lambda e,n=n:print(n,'HATA',e));p.on('console',lambda m,n=n:m.type=='error' and print(n,'KONSOL',m.text))
    p.goto(f'http://localhost:8931/#ders-{n}-acilis');p.wait_for_selector('.sahne');p.mouse.click(300,5);p.evaluate(open('/Users/denizparlak/projeler/altmis/uretim/bot.js').read());p.evaluate(f'__bot({n},.12)');P.append((n,p,{}))
  t=time.time();son={}
  while time.time()-t<70 and len(son)<len(P):
    for n,p,g in P:
      if n in son:continue
      p.wait_for_timeout(300)
      h=p.evaluate('location.hash');
      if h not in g:g[h]=round(time.time()-t)
      o=p.evaluate('document.documentElement.scrollWidth-innerWidth')
      if o>0 and ('t'+h) not in g:g['t'+h]=o
      if p.evaluate('window.__bitti'):
        son[n]=1;p.screenshot(path=f'{O}son{n}.png')
  for n,p,g in P:print(n,'BİTTİ' if n in son else 'BİTMEDİ '+p.evaluate('location.hash'),g,p.evaluate('JSON.stringify([...new Set(__log)])'),'not',p.evaluate('window.__not'),p.evaluate('JSON.stringify(Object.values(S.gun)[0]?.puan)'))
  b.close()
