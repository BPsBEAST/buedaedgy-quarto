from playwright.sync_api import sync_playwright
import os, subprocess, time
server=subprocess.Popen(['python','-m','http.server','8766','--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM','/usr/bin/chromium'),args=['--no-sandbox'])
  for w,h in [(1440,900),(390,844),(320,667),(844,390)]:
   page=browser.new_page(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=w<851,is_mobile=w<851)
   errors=[];page.on('pageerror',lambda e: errors.append(str(e)))
   page.goto('http://127.0.0.1:8766',wait_until='networkidle')
   page.locator('#local').click();page.locator('#start').click()
   page.wait_for_timeout(450)
   assert page.locator('#game').is_visible()
   page.locator('#reserve button').nth(0).click();page.locator('#reserve button').nth(1).click()
   page.locator('#confirmOffer').click()
   page.locator('#offerPreview button').nth(0).click();page.locator('#board button').nth(0).click()
   assert page.locator('#board button').nth(0).get_attribute('data-piece')=='0'
   assert page.locator('#turnTitle').inner_text()=='Jogador 2'
   page.locator('#showStats').click();assert page.locator('#statsDialog').is_visible();page.locator('#statsDialog .close').click()
   page.locator('#leave').click();assert page.locator('#resume').is_visible()
   page.reload();page.locator('#resume').click()
   assert page.locator('#board button').nth(0).get_attribute('data-piece')=='0'
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
   page.wait_for_timeout(500)
   page.screenshot(path=f'/tmp/nexo-{w}x{h}.png')
   print(w,h,'scrollHeight',page.evaluate('document.documentElement.scrollHeight'),'viewport',page.evaluate('innerHeight'),'board',page.locator('#board').bounding_box(),'errors',errors,flush=True)
   assert not errors
   page.close()
  page=browser.new_page(viewport={'width':1440,'height':900})
  page.goto('http://127.0.0.1:8766',wait_until='networkidle')
  page.locator('#local').click();page.locator('#computer').click();page.locator('#start').click()
  page.locator('#reserve button').nth(0).click();page.locator('#reserve button').nth(1).click();page.locator('#confirmOffer').click()
  page.wait_for_function("document.querySelector('#turnTitle').textContent === 'Jogador 1' && document.querySelector('#phase').textContent === 'COLOCAR PEÇA'",timeout=10000)
  assert page.locator('#board .token').count()==1
  browser.close()
  print('PASS: 4 viewports, local offer/place, stats modal, resume after reload and real AI turn.')
finally: server.terminate()
