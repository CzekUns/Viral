"""Offline Chromium smoke test using approved PNG atlases (no external URLs)."""
from pathlib import Path
import asyncio,base64
from playwright.async_api import async_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'index.html').read_text(encoding='utf-8')
render=(root/'render.mjs').read_text(encoding='utf-8').replace('export {ART};','').replace('export function','function')
for filename in ('hero-atlas.png','props-atlas.png','boulder.png','colossus.png','we-background.webp','ns-background.webp'):
    path='./assets/'+filename
    kind='webp' if filename.endswith('webp') else 'png'
    data=base64.b64encode((root/'assets'/filename).read_bytes()).decode()
    render=render.replace("'"+path+"'","'data:image/"+kind+';base64,'+data+"'")
game=(root/'game.mjs').read_text(encoding='utf-8').replace("import {ART, drawSprite, drawProp, drawBackground} from './render.mjs';",'')
html=html.replace('<script type="module" src="game.mjs"></script>', '<script>'+render+game+'</script>')
async def main():
 async with async_playwright() as pw:
    browser=await pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server'])
    for tag,viewport in [('landscape',{'width':1000,'height':650}),('portrait',{'width':390,'height':844})]:
        page=await browser.new_page(viewport=viewport)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        await page.set_content(html,wait_until='load')
        await page.wait_for_function('window.__dashTest !== undefined')
        await page.click('#startWE')
        before=await page.evaluate('window.__dashTest.getState()')
        await page.keyboard.down('ArrowRight');await page.wait_for_timeout(300);await page.keyboard.up('ArrowRight')
        after=await page.evaluate('window.__dashTest.getState()')
        assert after['mode']=='we' and after['x']>before['x']+40,(tag,before,after)
        await page.click('#menubtn');await page.click('#startNS')
        before=await page.evaluate('window.__dashTest.getState()')
        await page.keyboard.down('ArrowUp');await page.wait_for_timeout(450);await page.keyboard.up('ArrowUp')
        after=await page.evaluate('window.__dashTest.getState()')
        assert after['mode']=='ns' and after['z']>before['z']+60,(tag,before,after)
        assert after['colossusDistance']<before['colossusDistance'],(tag,before,after)
        assert not errors,errors
        print('PASS',tag,'WE and NS controls/rendering')
        await page.close()
    await browser.close()
if __name__=='__main__':asyncio.run(main())
