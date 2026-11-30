import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('../authentic.html',import.meta.url),'utf8');
test('mobile UI blocks portrait gameplay and documents rotation',()=>{
 assert.match(html,/@media\(orientation:portrait\) and \(pointer:coarse\)/);
 assert.match(html,/id="orientation-warning"/);
 assert.match(html,/Gaia RTS si gioca in orizzontale/);
});
test('real fullscreen has a working event and optional orientation lock',()=>{
 assert.match(html,/id="fullscreen"/);
 assert.match(html,/requestFullscreen\(\)/);
 assert.match(html,/document\.exitFullscreen\(\)/);
 assert.match(html,/screen\.orientation\?\.lock\?\.\('landscape'\)/);
 assert.match(html,/fullscreenchange/);
});
test('intro asset import UI is gone, while automatic ZIP and cache recovery remain',()=>{
 assert.doesNotMatch(html,/id="asset-panel"/);
 assert.doesNotMatch(html,/id="assetbtn"/);
 assert.doesNotMatch(html,/id="pack-file"/);
 assert.doesNotMatch(html,/id="terrain-file"/);
 assert.doesNotMatch(html,/id="unit-file"/);
 assert.match(html,/assets\/FF9_GaiaRTS_Starter_Originali\.zip/);
 assert.match(html,/if\(await restore\(\)\)return/);
 assert.match(html,/id="retry"/);
});
test('game controls are nonselectable on smartphones',()=>{
 assert.match(html,/-webkit-user-select:none/);
 assert.match(html,/user-select:none/);
 assert.match(html,/-webkit-touch-callout:none/);
 assert.match(html,/touch-action:none/);
});
test('live city zones reference actual 3D material, UV and steepness',()=>{
 assert.match(html,/import \{classifyGaiaTerrain\}/);
 assert.match(html,/const texcoord=geometry\.getAttribute\('uv'\)/);
 assert.match(html,/tri\.slope=/);
 assert.match(html,/surfaceTexturePixels/);
 assert.match(html,/terrainAt,?/);
});

test('game uses immersive analog stick and MOD menu instead of the old command bars',()=>{
 assert.match(html,/id="touch-stick"/);
 assert.match(html,/id="stick-knob"/);
 assert.match(html,/id="mod-toggle"/);
 assert.match(html,/id="menu" hidden/);
 assert.match(html,/data-action="new-game"/);
 assert.match(html,/data-action="found"/);
 assert.doesNotMatch(html,/id="footer"/);
 assert.doesNotMatch(html,/id="settings"/);
 assert.doesNotMatch(html,/id="city-dock"/);
});
test('new game chooses the hero before any player village or prefabricated city',()=>{
 assert.match(html,/id="hero-list"/);
 assert.match(html,/function showNewGame\(\)/);
 assert.match(html,/function startHeroGame\(/);
 assert.match(html,/createGaiaVillage/);
 assert.match(html,/function foundVillage\(\)/);
 assert.doesNotMatch(html,/function setupUnits\(\)/);
});
