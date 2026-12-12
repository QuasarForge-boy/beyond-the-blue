from playwright.sync_api import sync_playwright
from pathlib import Path
from PIL import Image
import io
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--enable-webgl'])
 page=b.new_page(viewport={'width':800,'height':450})
 page.on('console', lambda m: print(m.text[:360],flush=True))
 page.on('pageerror', lambda m:print(m,flush=True))
 page.goto(Path("QA.html").resolve().as_uri())
 page.keyboard.press('h')
 sheet=Image.new('RGB',(1500,282*6))
 for i,(d,phase) in enumerate([(5,-1),(45,-1),(132,-1),(225,-1),(582,-1),(1054,-1),(2100,-1),(3056,-1),(168,1.63),(248,2.46),(367,3.81),(443,4.82),(802,1.3),(1612,.3),(2412,4.59),(2678,3.55),(3100,4.42),(3999,-1)]):
  page.evaluate(f'pose({d},{phase})')
  page.wait_for_timeout(240)
  im=Image.open(io.BytesIO(page.screenshot())).resize((500,282))
  print(d,phase,page.evaluate('report()'),flush=True)
  sheet.paste(im,(i%3*500,i//3*282))
  sheet.save('series.jpg',quality=91)
 b.close()
