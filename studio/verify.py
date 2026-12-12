from pathlib import Path
from playwright.sync_api import sync_playwright
import time
from PIL import Image,ImageChops,ImageStat
import io
with sync_playwright() as a:
 b=a.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl'])
 ctx=b.new_context(offline=True,viewport={'width':1440,'height':900},accept_downloads=True)
 p=ctx.new_page()
 errors=[]
 p.on('console',lambda m: print(m.type,m.text[:1000],flush=True))
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('request',lambda r:print('unexpected request',r.url[:120]) if not r.url.startswith(('file:','data:','blob:')) else None)
 p.goto(Path('../Beyond the Blue.html').resolve().as_uri())
 p.wait_for_selector('#loader',state='hidden',timeout=20000)
 p.wait_for_timeout(600)
 def shot(name):
  p.screenshot(path=name+'.jpg',quality=94)
  print(name,flush=True)
 shot('cover')
 p.keyboard.press('Space')
 p.wait_for_timeout(550)
 assert p.locator('#play').get_attribute('aria-label')=='继续'
 def click(id):
  p.locator('#'+id).click()
 click('sound')
 assert p.locator('#sound').get_attribute('aria-pressed')=='true'
 click('speed')
 assert p.locator('#speed').inner_text()=='1.5×'
 click('sound')
 click('full')
 p.wait_for_timeout(350)
 print('fullscreen',p.locator('#full').get_attribute('aria-label'),flush=True)
 click('full')
 click('hide')
 p.wait_for_timeout(540)
 assert 'clean' in p.locator('body').get_attribute('class')
 shot('sea')
 p.mouse.click(777,390)
 assert 'clean' not in (p.locator('body').get_attribute('class') or '')
 with p.expect_download(timeout=15000) as f:
  click('photo')
 print('photo',f.value.suggested_filename,Image.open(f.value.path()).size,flush=True)
 p.locator('.mode').nth(1).click()
 p.wait_for_timeout(3400)
 shot('window')
 p.mouse.move(570,400)
 p.mouse.down()
 p.mouse.move(1200,542,steps=5)
 p.mouse.up()
 p.wait_for_timeout(370)
 shot('cabin')
 p.locator('.mode').nth(2).click()
 click('play')
 p.wait_for_timeout(750)
 shot('film')
 click('play')
 p.locator('.mode').nth(3).click()
 p.wait_for_timeout(330)
 shot('freestart')
 p.keyboard.down('w')
 p.keyboard.down('e')
 p.wait_for_timeout(1050)
 p.keyboard.up('w')
 p.keyboard.up('e')
 shot('free')
 assert sum(ImageStat.Stat(ImageChops.difference(Image.open('freestart.jpg'),Image.open('free.jpg'))).mean)>5
 p.keyboard.press('1')
 p.set_viewport_size({'width':412,'height':856})
 p.wait_for_timeout(600)
 shot('mobile')
 print('errors:',errors)
 assert not errors
 b.close()
