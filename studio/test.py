from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,time
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl'])
 page=b.new_page(viewport={'width':1440,'height':900})
 page.on('console', lambda msg: print(msg.type,msg.text[:2600],flush=True))
 page.on('pageerror', lambda err: print(err,flush=True))
 page.goto(Path("../Beyond the Blue.html").resolve().as_uri(),wait_until='load')
 page.wait_for_timeout(650)
 page.keyboard.press("Space")
 page.wait_for_timeout(500)
 for view in sys.argv[1:] or ['1']:
  if view[0]=='m':
   page.set_viewport_size({"width":412,"height":856})
   view=view[1:]
   s='mobile'
  else:s='shot'
  page.keyboard.press(view)
  page.wait_for_timeout(680)
  page.screenshot(path=s+view+'.jpg',quality=94,timeout=20000)
  print('saved',s,view,flush=True)
 b.close()
