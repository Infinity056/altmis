import sys
from playwright.sync_api import sync_playwright
w,h,*L=sys.argv[1:];O='/private/tmp/claude-501/s/915243421433/scratchpad/'
with sync_playwright() as pw:
  b=pw.chromium.launch();c=b.new_context(viewport={'width':int(w),'height':int(h)});p=c.new_page()
  p.on('pageerror',lambda e:print('HATA',e));p.on('console',lambda m:m.type=='error' and print('KONSOL',m.text))
  for x in L:
    p.goto('http://localhost:8931/#'+x);p.reload();p.wait_for_timeout(900)
    o=p.evaluate('document.documentElement.scrollWidth-innerWidth')
    if o>0:print('TAŞMA',x,o)
    p.screenshot(path=f'{O}{w}-{x}.png')
  b.close()
