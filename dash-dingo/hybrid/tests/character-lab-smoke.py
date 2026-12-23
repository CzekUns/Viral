import asyncio,base64
from pathlib import Path
from playwright.async_api import async_playwright
root=Path(__file__).resolve().parents[1]
code=(root/'character.mjs').read_text().replace('export ','')
lab=(root/'character-lab.mjs').read_text().replace("import {makeCharacterAnimator,animateCharacter} from './character.mjs';",'')
b64=base64.b64encode((root/'assets/hero-ink.png').read_bytes()).decode()
lab=lab.replace("atlas.src='./assets/hero-ink.png';","atlas.src='data:image/png;base64,"+b64+"';")
html=(root/'character-lab.html').read_text().replace('<script type="module" src="character-lab.mjs"></script>', '<script>'+code+lab+'</script>')
async def main():
 async with async_playwright() as pw:
  browser=await pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage'])
  for tag,viewport in [('pc',{'width':1000,'height':650}),('mobile',{'width':390,'height':844})]:
   page=await browser.new_page(viewport=viewport); errs=[]
   page.on('pageerror',lambda e:errs.append(str(e)))
   await page.set_content(html,wait_until='load')
   await page.wait_for_timeout(650)
   assert (await page.locator('#frameName').text_content()).startswith('side-')
   await page.locator('[data-action="run"]').click()
   await page.wait_for_timeout(800)
   a=await page.locator('#frameName').text_content()
   assert a in ['side-run-a','side-run-b'],a
   await page.screenshot(path=str(root.parent/('character-lab-'+tag+'.png')))
   await page.locator('[data-mode="north"]').click();await page.wait_for_timeout(420)
   b=await page.locator('#frameName').text_content();assert b.startswith('north-'),b
   await page.locator('[data-mode="south"]').click();await page.wait_for_timeout(420)
   c=await page.locator('#frameName').text_content();assert c.startswith('south-'),c
   await page.locator('[data-mode="we"]').click();await page.locator('[data-action="attack"]').click();await page.wait_for_timeout(30)
   d=await page.locator('#frameName').text_content();assert d=='side-attack',d
   assert not errs,errs
   print('PASS character lab',tag,'side-run, north, south, attack; no script errors')
   await page.close()
  await browser.close()
if __name__=='__main__':asyncio.run(main())
