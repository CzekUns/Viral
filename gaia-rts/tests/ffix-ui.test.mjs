import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const html=read('authentic.html'),css=read('ui/ffix.css'),icons=read('ui/icons.svg');
test('UI assets are local and every referenced action icon exists',()=>{
 assert.match(html,/href="\.\/ui\/ffix\.css\?v=2"/);
 assert.match(css,/url\("\.\/loading-art\.svg"\)/);
 assert.match(css,/url\("\.\/crystal\.svg"\)/);
 for(const name of ['menu','hand','gil','people','tile','house','found','warehouse','barracks','expansion','lumber','mine','focus','plus','minus','fullscreen','pause','play','reset','check','cancel','crystal','compass','palette'])
  assert.ok(icons.includes('id="'+name+'"'),name);
 const art=read('ui/loading-art.svg').match(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/);
 assert.ok(art);const b=Buffer.from(art[1],'base64');
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');assert.equal(b.readUInt32LE(4)+8,b.length);
});
test('both ZIP and IndexedDB boot reach the title; new game remains an explicit choice',()=>{
 assert.match(html,/if\(assetReady\)\{showTitle\(\)\}/);
 assert.match(html,/assetReady=true;\s*showTitle\(\);/);
 assert.match(html,/\$\('title-new'\)\.onclick=\(\)=>showNewGame\(\)/);
 assert.match(html,/button\.onclick=\(\)=>startHeroGame\(choice\.id\)/);
});
test('theme persists and HUD reads existing game state; download progress does not fake percentages',()=>{
 assert.match(css,/data-ui-theme="classic"/);
 assert.match(html,/localStorage\.setItem\('gaia-rts-ui-theme',uiTheme\)/);
 assert.match(html,/\$\('hud-gil'\)\.textContent=\$\('gold'\)\.textContent/);
 assert.match(html,/\$\('hud-people'\)\.textContent=\$\('count'\)\.textContent/);
 assert.match(html,/\$\('hud-tiles'\)\.textContent=\$\('towns'\)\.textContent/);
 assert.match(html,/progress\.removeAttribute\('value'\)/);
 assert.match(html,/Math\.floor\(loaded\/total\*100\)/);
 assert.match(css,/min-height:44px/);
});

test('city overlays share the FFIX palette while original projection and camera remain intact',()=>{
 assert.match(icons,/id="city"/);
 assert.match(css,/#city-labels \.city-label\s*\{/);
 assert.match(css,/#mother-city-shortcut\s*\{/);
 assert.match(html,/id="mother-city-name"/);
 assert.match(html,/landmarkForHero\(choice\)/);
 assert.match(html,/cityMarkerScreenPoint\(projected,innerWidth,innerHeight,home\)/);
 assert.match(html,/town\.pin\.dataset\.glyph!==glyph/);
 assert.match(html,/if\(marker\.offscreen\)town\.pin\.textContent=marker\.arrow/);
 assert.match(html,/findOriginalCitySpawn\(landmark\.bounds,onGround,terrainAt,canSpawnWalk\)/);
 assert.match(html,/\$\('mother-city-shortcut'\)\.onclick=\(\)=>focusMotherCity\(\)/);
});
