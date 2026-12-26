import sys
from playwright.sync_api import sync_playwright
w,h=map(int,sys.argv[1:3]);O='/private/tmp/claude-501/s/915243421433/scratchpad/g%d-'%w
with sync_playwright() as pw:
  b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required','--mute-audio']);p=b.new_context(viewport={'width':w,'height':h}).new_page();p.on('pageerror',lambda e:print('HATA',e))
  U='http://localhost:8931/#'
  s=lambda n:p.screenshot(path=O+n+'.png')
  p.goto(U+'ders-1-ders');p.wait_for_selector('.sinif');p.wait_for_timeout(600);p.click('[data-i]');p.wait_for_timeout(500);p.click('[data-i]') if 0 else None
  p.evaluate("SES.hiz=14");p.wait_for_timeout(2500);
  # 2. adım cev: dönüştürme
  p.evaluate("SES.hiz=1");p.evaluate("SES.sus()");p.goto(U+'bugun');p.goto(U+'ders-8-ders');p.wait_for_selector('.sinif');p.wait_for_timeout(500);p.evaluate("SES.hiz=1");p.click('[data-i]');
  p.evaluate("SES.hiz=16");p.wait_for_timeout(1700);p.evaluate("SES.hiz=1");p.wait_for_timeout(3200);s('cev')
  p.evaluate("SES.hiz=16");p.wait_for_selector('.secenekler',timeout=20000);p.evaluate("SES.hiz=1");p.evaluate("[...document.querySelectorAll('.sec')].find(b=>b.textContent==='I not eat meat.').click()");p.wait_for_timeout(1500);s('soru')
  p.goto(U+'ders-1-alis');p.wait_for_selector('.soru');p.fill('.soru input','is');p.click('.cevap-alt .ana');p.wait_for_timeout(400);s('alis')
  p.goto(U+'ders-1-kelime');p.wait_for_selector('.kelimeler');s('kelime')
  p.goto(U+'ders-1-oku');p.wait_for_selector('.okuma');p.click('.kel >> nth=22');s('oku')
  p.goto(U+'ders-1-yaz');p.wait_for_selector('#yazi');p.fill('#yazi','My name Deniz. I am from Turkish. I am student and my mother work in a hospital. Are you new? She don\'t like tea.');p.click('.evre > .ana');p.wait_for_timeout(500);s('yaz')
  p.goto(U+'ders-5-quiz');p.wait_for_selector('.evre');p.click('.evre > .ana');p.wait_for_timeout(300);s('quiz');p.click('.evre > .ana');p.click('.evre > .ana');p.wait_for_timeout(300);s('not')
  p.evaluate("G(1).odev={verildi:gunStr(),son:gunEkle(gunStr(),1)};kaydet()");p.goto(U+'odev-1');p.wait_for_selector('.odevsoru input');I=p.query_selector_all('.odevsoru input')
  for i,v in zip(I,['My name is Elif.','You are a teacher?','I am late.','you','No, I am not','You late']):i.fill(v)
  p.fill('#odevyaz','I student. My name is Ali.');p.click('.odev > .ana');p.wait_for_timeout(400);p.screenshot(path=O+'odev.png',full_page=True)
  p.goto(U+'ders-2-acilis');p.wait_for_timeout(500);s('kontrol');p.click('.soz');p.wait_for_timeout(500);p.click('.sss summary');s('soz')
  print(p.evaluate('document.documentElement.scrollWidth-innerWidth'));b.close()
