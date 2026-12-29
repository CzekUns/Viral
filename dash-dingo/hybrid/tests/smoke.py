import asyncio, json, os, shutil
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
 boss=(ROOT/'boss.mjs').read_text().replace('export ','').replace('const BOSS_MAX_HP','let BOSS_MAX_HP')
 world=world.replace('export const BOSS_MAX_HP','const BOSS_MAX_HP')
 game=(ROOT/'game.mjs').read_text().replace("import {Renderer} from './engine.mjs';",'const {Renderer}=window.ENGINE;').replace("import {makeCharacterAnimator,animateCharacter} from './character.mjs';",'const {makeCharacterAnimator,animateCharacter}=window.CHARACTER;').replace("import {buildWE,buildNS,buildBoss,WE_SEGMENTS,WE_ENEMIES,WE_GEMS,WE_CRATES,WE_MASKS,NS_OBSTACLES,NS_GEMS,NS_CRATES,NS_MASKS} from './world.mjs';",'const {buildWE,buildNS,buildBoss,WE_SEGMENTS,WE_ENEMIES,WE_GEMS,WE_CRATES,WE_MASKS,NS_OBSTACLES,NS_GEMS,NS_CRATES,NS_MASKS}=window.WORLD;').replace("import {createBossFight,tickBoss,tryHitBoss,rockHitsPlayer} from './boss.mjs';",'const {createBossFight,tickBoss,tryHitBoss,rockHitsPlayer}=window.BOSS;')
 for name in ['hero-ink.png','props-atlas.png','boulder.png','colossus.png']:
  data=base64.b64encode(asset(name).read_bytes()).decode()
  engine=engine.replace(('./assets/' if name=='hero-ink.png' else '../duo/assets/')+name,'data:image/png;base64,'+data)
 for name in ['we-background.webp','ns-background.webp']:
  data=base64.b64encode(asset(name).read_bytes()).decode()
  html=html.replace("../duo/assets/"+name,'data:image/webp;base64,'+data)
 code="(function(){"+engine+"\n window.ENGINE={Renderer,Mesh};})();(function(){"+world+"\n window.WORLD={buildWE,buildNS,buildBoss,WE_SEGMENTS,WE_ENEMIES,WE_GEMS,WE_CRATES,WE_MASKS,NS_OBSTACLES,NS_GEMS,NS_CRATES,NS_MASKS};})();(function(){"+boss+"\n window.BOSS={createBossFight,tickBoss,tryHitBoss,rockHitsPlayer};})();(function(){"+character+"\n window.CHARACTER={makeCharacterAnimator,animateCharacter};})();"+game
 html=html.replace('<script type="module" src="game.mjs"></script>', '<script>'+code+'</script>')
 return html
async def main():
 async with async_playwright() as pw:
  exe=shutil.which('chromium') or shutil.which('google-chrome') or '/usr/bin/chromium'
  browser=await pw.chromium.launch(headless=True,executable_path=exe,args=['--no-sandbox','--disable-dev-shm-usage','--disable-webgl','--disable-webgl2'])
  for tag,viewport in [('landscape',{'width':1000,'height':650}),('portrait',{'width':390,'height':844})]:
   page=await browser.new_page(viewport=viewport)
   errs=[]; page.on('pageerror',lambda e:errs.append(str(e))); page.on('console',lambda m:errs.append('CONSOLE '+m.text) if m.type=='error' else None)
   await page.set_content(html_bundle(),wait_until='load'); await page.wait_for_timeout(2700)
   ready=await page.evaluate('window.__dashHybrid?.getState()');print('READY',tag,ready)
   assert ready and ready.get('ready'),('not ready',tag,errs)
   await page.click('#startWE'); await page.wait_for_timeout(1000)
   await page.screenshot(path=str(ROOT/('we-'+tag+'.png')))
   s0=await page.evaluate('window.__dashHybrid.getState()')
   await page.keyboard.down('ArrowRight');await page.wait_for_timeout(2800);await page.keyboard.up('ArrowRight');await page.wait_for_timeout(300)
   s1=await page.evaluate('window.__dashHybrid.getState()');print('WE',tag,s0,s1)
   assert s1['x']>s0['x']+3,(s0,s1)
   await page.click('#menu');await page.click('#startNS');await page.wait_for_timeout(1000)
   await page.screenshot(path=str(ROOT/('ns-'+tag+'.png')))
   s0=await page.evaluate('window.__dashHybrid.getState()')
   await page.keyboard.down('ArrowUp');await page.wait_for_timeout(2600);await page.keyboard.up('ArrowUp');await page.wait_for_timeout(250)
   s1=await page.evaluate('window.__dashHybrid.getState()');print('NS',tag,s0,s1)
   assert s1['d']>s0['d']+5,(s0,s1)
   # Boss arena is locked until both routes are complete; the debug helper unlocks it.
   await page.evaluate('window.__dashHybrid.unlock()')
   await page.click('#menu');await page.click('#startBoss');await page.wait_for_timeout(800)
   await page.screenshot(path=str(ROOT/('boss-'+tag+'.png')))
   b0=await page.evaluate('window.__dashHybrid.getState()');print('BOSS',tag,b0)
   assert b0['mode']=='boss' and b0['boss']['hp']==6,(b0,errs)
   await page.keyboard.down('ArrowRight');await page.wait_for_timeout(2200);await page.keyboard.up('ArrowRight');await page.wait_for_timeout(250)
   b1=await page.evaluate('window.__dashHybrid.getState()');print('BOSS move',tag,b1['x'],b1['boss'])
   assert b1['x']>b0['x']+1,(b0,b1)
   await page.keyboard.press('Space');await page.wait_for_timeout(500)
   assert len(errs)==0,errs
   await page.close()
  await browser.close()
if __name__=='__main__': asyncio.run(main())
