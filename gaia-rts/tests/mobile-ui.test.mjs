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

test('mobile controls match Seven Kingdoms, with popout MAPPA/MOD and separate options menu',()=>{
 assert.match(html,/id="mobileRtsPad"/);
 assert.match(html,/id="touchControlsToggle"/);
 assert.match(html,/id="touchJoystick"/);
 assert.match(html,/id="touchJoyThumb"/);
 assert.match(html,/id="touchModifier"/);
 assert.match(html,/id="menu-toggle"/);
 assert.match(html,/>COMANDI<\/small>/);
 assert.match(html,/>MOD<\/button>/);
 assert.match(html,/id="menu" hidden/);
 assert.match(html,/data-action="new-game"/);
 assert.match(html,/data-action="found"/);
 assert.match(html,/installSevenStyleControls/);
 assert.doesNotMatch(html,/id="touch-stick"/);
 assert.doesNotMatch(html,/id="mod-toggle"/);
 assert.doesNotMatch(html,/id="footer"/);
 assert.doesNotMatch(html,/id="settings"/);
 assert.doesNotMatch(html,/id="city-dock"/);
});
test('the Seven Kingdoms joystick pans Gaia while MOD+stick drives the hero',()=>{
 assert.match(html,/onPan:\(dx,dy\)=>/);
 assert.match(html,/cameraFollowsHero=false/);
 assert.match(html,/onHeroDirection:\(x,y,power\)=>/);
 assert.match(html,/if\(sevenControls\?\.isModHeld\(\)\)/);
 assert.match(html,/hero\.manualGoal=p\.clone\(\)/);
 assert.match(html,/if\(!moving&&hero\.manualGoal\)/);
});
test('new game chooses the hero before any player village or prefabricated city',()=>{
 assert.match(html,/id="hero-list"/);
 assert.match(html,/function showNewGame\(\)/);
 assert.match(html,/function startHeroGame\(/);
 assert.match(html,/createGaiaVillage/);
 assert.match(html,/function beginFounding\(\)/);
 assert.match(html,/function previewFoundingAt\(p,requestedTiles=16\)/);
 assert.match(html,/function confirmFounding\(\)/);
 assert.match(html,/function cancelFounding\(silent=false\)/);
 assert.match(html,/id="founding-tools" hidden/);
 assert.match(html,/id="confirm-foundation" disabled/);
 assert.match(html,/id="cancel-foundation"/);
 assert.doesNotMatch(html,/function findVillageNearPlayer\(\)/);
 assert.doesNotMatch(html,/hero\.p\.copy\(landing\)/);
 assert.doesNotMatch(html,/function setupUnits\(\)/);
});

test('founding is a deliberate visible preview, with cancel and confirm before ownership',()=>{
 assert.match(html,/if\(activeBuild==='found'\)\s*\{/);
 assert.match(html,/previewFoundingAt\(p\)/);
 assert.match(html,/pendingVillage=result/);
 assert.match(html,/cityBuilder=pendingVillage;pendingVillage=null/);
 assert.match(html,/cityBuilder\.setPreview\(false\)/);
 assert.match(html,/if\(pendingVillage\)\{pendingVillage\.dispose\(\);pendingVillage=null\}/);
 assert.match(html,/Math\.hypot\(p\.x-hero\.p\.x,p\.z-hero\.p\.z\)>6\.5/);
});

test('first-time founding immediately previews surveyed safe land and provides an alternative finder',()=>{
 assert.match(html,/SURVEYED_FOUNDING_SITES/);
 assert.match(html,/SURVEYED_FOUNDING_ALTERNATIVES/);
 assert.match(html,/const surveyedSites=\[/);
 assert.match(html,/const checked=validateVillageSite\(candidate,onGround,terrainAt\)/);
 assert.match(html,/if\(!pos\)\{/);
 assert.match(html,/id="find-foundation"/);
 assert.match(html,/function previewNearbyFounding\(\)/);
 assert.match(html,/if\(current\)previewFoundingAt\(current\)/);
 assert.match(html,/if\(!pendingVillage\|\|\(!prepared&&pendingVillage\.buildableTileCount<220\)\)previewNearbyFounding\(\)/);
 assert.match(html,/\$\('find-foundation'\)\.onclick=previewNearbyFounding/);
});
