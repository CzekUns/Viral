"""Exercise the WebGL command path with a strict-ish fake GL context.
This catches JS exceptions but does NOT test actual GPU drawing or shader compilation.
"""
import asyncio
from playwright.async_api import async_playwright
from smoke import html_bundle
FAKE_GL=r'''(()=>{window.__fakeDrawCalls=0; const orig=HTMLCanvasElement.prototype.getContext;let fake;
HTMLCanvasElement.prototype.getContext=function(type,...args){if(type!=='webgl2')return orig.call(this,type,...args);
 if(fake)return fake;
 fake=new Proxy({}, {get(target,k){if(k==='getShaderParameter'||k==='getProgramParameter')return ()=>true;
 if(k==='getShaderInfoLog'||k==='getProgramInfoLog')return ()=>'';
 if(k==='getUniformLocation'||k.startsWith('create'))return ()=>({});
 if(k==='drawArrays')return ()=>{window.__fakeDrawCalls++};
 if(typeof k==='string' && k.toUpperCase()===k)return 1;
 return ()=>{};}});return fake;};})();'''
async def main():
 async with async_playwright() as pw:
  b=await pw.chromium.launch(headless=True,executable_path='/usr/bin/chromium',args=['--no-sandbox'])
  p=await b.new_page(viewport={'width':960,'height':650})
  await p.evaluate(FAKE_GL)
  errs=[];p.on('pageerror',lambda e:errs.append(str(e)));p.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
  await p.set_content(html_bundle());await p.wait_for_timeout(1200)
  print('READY',await p.evaluate('window.__dashHybrid?.getState()'))
  await p.click('#startWE');await p.wait_for_timeout(650)
  await p.click('#menu');await p.click('#startNS');await p.wait_for_timeout(650)
  draws=await p.evaluate('window.__fakeDrawCalls')
  print('WebGL command draws:',draws,'errors:',errs)
  assert draws>20,(draws,errs)
  assert not errs,errs
  await b.close()
if __name__=='__main__':asyncio.run(main())
