import asyncio, json, os
from pathlib import Path
from urllib.parse import urlparse
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[1]
def asset(name):
 src=ROOT.parent/'duo'/'assets'/name
 return src if src.exists() else ROOT/'assets'/name
def html_bundle():
 import base64
 html=(ROOT/'index.html').read_text()
 engine=(ROOT/'engine.mjs').read_text().replace('export ','')
 world=(ROOT/'world.mjs').read_text().replace("import {Mesh} from './engine.mjs';",'const {Mesh}=window.ENGINE;').replace('export ','')
 character=(ROOT/'character.mjs').read_text().replace('export ','')
 game=(ROOT/'game.mjs').read_text().replace("import {Renderer} from './engine.mjs';",'const {Renderer}=window.ENGINE;').replace("import {makeCharacterAnimator,animateCharacter} from './character.mjs';",'const {makeCharacterAnimator,animateCharacter}=window.CHARACTER;').replace("import {buildWE,buildNS,WE_SEGMENTS,WE_ENEMIES,WE_GEMS,NS_OBSTACLES,NS_GEMS} from './world.mjs';",'const {buildWE,buildNS,WE_SEGMENTS,WE_ENEMIES,WE_GEMS,NS_OBSTACLES,NS_GEMS}=window.WORLD;')
 for name in ['hero-ink.png','props-atlas.png','boulder.png','colossus.png']:
  data=base64.b64encode(asset(name).read_bytes()).decode()
  engine=engine.replace(('./assets/' if name=='hero-ink.png' else '../duo/assets/')+name,'data:image/png;base64,'+data)
 for name in ['we-background.webp','ns-background.webp']:
  data=base64.b64encode(asset(name).read_bytes()).decode()
  html=html.replace("../duo/assets/"+name,'data:image/webp;base64,'+data)
 code="(function(){"+engine+"\n window.ENGINE={Renderer,Mesh};})();(function(){"+world+"\n window.WORLD={buildWE,buildNS,WE_SEGMENTS,WE_ENEMIES,WE_GEMS,NS_OBSTACLES,NS_GEMS};})();(function(){"+character+"\n window.CHARACTER={makeCharacterAnimator,animateCharacter};})();"+game
 html=html.replace('<script type="module" src="game.mjs"></script>', '<script>'+code+'</script>')
 return html
async def main():
 async with async_playwright() as pw:
  browser=await pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  for tag,viewport in [('landscape',{'width':1000,'height':650}),('portrait',{'width':390,'height':844})]:
   page=await browser.new_page(viewport=viewport)
   errs=[]; page.on('pageerror',lambda e:errs.append(str(e))); page.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' else None)
   await page.set_content(html_bundle(),wait_until='load'); await page.wait_for_timeout(2700)
   ready=await page.evaluate('window.__dashHybrid?.getState()');print('READY',tag,ready)
   assert ready and ready.get('ready'),('not ready',tag,errs)
   await page.click('#startWE'); await page.wait_for_timeout(1000)
   await page.screenshot(path=str(ROOT/('we-'+tag+'.png')))
   s0=await page.evaluate('window.__dashHybrid.getState()')
   await page.keyboard.down('ArrowRight');await page.wait_for_timeout(1000);await page.keyboard.up('ArrowRight');await page.wait_for_timeout(300)
   s1=await page.evaluate('window.__dashHybrid.getState()');print('WE',tag,s0,s1)
   assert s1['x']>s0['x']+3,(s0,s1)
   await page.click('#menu');await page.click('#startNS');await page.wait_for_timeout(1000)
   await page.screenshot(path=str(ROOT/('ns-'+tag+'.png')))
   s0=await page.evaluate('window.__dashHybrid.getState()')
   await page.keyboard.down('ArrowUp');await page.wait_for_timeout(1200);await page.keyboard.up('ArrowUp');await page.wait_for_timeout(250)
   s1=await page.evaluate('window.__dashHybrid.getState()');print('NS',tag,s0,s1)
   assert s1['d']>s0['d']+5,(s0,s1)
   assert len(errs)==0,errs
   await page.close()
  await browser.close()
if __name__=='__main__': asyncio.run(main())
