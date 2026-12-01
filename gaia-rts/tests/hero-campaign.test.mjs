import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {HEROES,CITY_ANCHORS,NEUTRAL_ASSETS,SURVEYED_FOUNDING_SITES,SURVEYED_FOUNDING_ALTERNATIVES,chooseHero,assetUrl,findHeroStart,findCitySideSpawn,CITY_SPAWN_RADII,cityMarkerScreenPoint,ORIGINAL_CITY_MINIATURES,landmarkForHero,findOriginalCitySpawn} from '../game-setup.js';

const catalog=JSON.parse(readFileSync(new URL('../assets/catalog.json',import.meta.url),'utf8'));
const files=new Set(catalog.models.map(o=>o.file));
test('new game offers all eight original FFIX heroes with authentic GLBs',()=>{
 assert.equal(HEROES.length,8);
 assert.deepEqual(new Set(HEROES.map(h=>h.id)).size,8);
 for(const hero of HEROES){
  assert.ok(files.has(hero.asset),'Missing hero original asset: '+hero.asset);
  assert.ok(CITY_ANCHORS[hero.anchor],hero.name+' must have a mapped/provisional start');
  assert.equal(chooseHero(hero.id),hero);
  assert.ok(assetUrl(hero.asset).startsWith('./assets/all/'));
 }
 assert.equal(chooseHero('does-not-exist'),null);
});
test('origins are explicitly provisional when not precisely mapped',()=>{
 for(const hero of HEROES.filter(h=>['vivi','eiko','quina'].includes(h.id)))
  assert.match(hero.home,/provvisori|ancora da mappare/);
 assert.equal(chooseHero('steiner').anchor,'Alexandria');
 assert.equal(chooseHero('freya').anchor,'Burmecia');
});
test('all regional neutrals are existing individual original FFIX models',()=>{
 for(const [home,people] of Object.entries(NEUTRAL_ASSETS)){
  assert.ok(CITY_ANCHORS[home]);
  assert.ok(people.length>=3);
  for(const person of people){
   assert.ok(person.name);
   assert.ok(files.has(person.file),'Neutral model missing: '+person.file);
   assert.ok(person.file.startsWith('02_Guests/')||person.file.startsWith('03_Non_Playable_Characters/'));
  }
 }
});
test('hero spawns near mapped land and never inside protected mountain or water',()=>{
 const start=findHeroStart({x:100,z:100},
  (x,z)=>({x,y:1,z}), (x,z)=>({buildable:x>=103,kind:x>=103?'pianura':'montagna'}));
 assert.ok(start);
 assert.ok(start.x>=103);
 assert.ok(Math.hypot(start.x-100,start.z-100)<=20);
 assert.equal(findHeroStart({x:0,z:0},()=>null,()=>({buildable:false})),null);
});

test('RAW glTF UV-surveyed founding places are close to, but off, the steep symbolic markers',()=>{
 const expected={
  Lindblum:{x:-963.18,z:-797.21},
  Alexandria:{x:-1175.35,z:-974.65},
  Burmecia:{x:-1020.48,z:-627.88}
 };
 const previouslyInvalid={
  Lindblum:{x:-992.99,z:-852.50},
  Alexandria:{x:-1201.51,z:-948.49},
  Burmecia:{x:-1022.61,z:-670.34}
 };
 for(const [city,anchor] of Object.entries(CITY_ANCHORS)){
  const site=SURVEYED_FOUNDING_SITES[city],alt=SURVEYED_FOUNDING_ALTERNATIVES[city];
  assert.deepEqual(site,expected[city],'old inverted-UV terrain locations must never return');
  assert.ok(alt?.length>=1,'provide a second raw-UV verified fallback for '+city);
  assert.notDeepEqual(site,previouslyInvalid[city]);
  assert.ok(Number.isFinite(site.x)&&Number.isFinite(site.z));
  assert.ok(Math.hypot(site.x-anchor.x,site.z-anchor.z)<90,'near region but not a fantasy canonical city coordinate');
  assert.ok(alt.every(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)));
 }
});

test('city-side spawn uses immediate walkable ground rather than distant village plots',()=>{
 const anchor={x:100,z:200};
 const ground=(x,z)=>({x,y:0,z});
 const terrain=(x,z)=>({kind:x<100?'mare':'foresta',buildable:false});
 const start=findCitySideSpawn(anchor,ground,terrain,(x,z)=>x>=100.34);
 assert.ok(start);
 assert.ok(Math.hypot(start.x-anchor.x,start.z-anchor.z)<=CITY_SPAWN_RADII[0]+1e-8);
 assert.equal(findCitySideSpawn(anchor,ground,()=>({kind:'mare'}),()=>true),null);
 assert.equal(findCitySideSpawn(anchor,ground,terrain,()=>false),null);
});
test('new game uses immediate spawn first and still keeps surveyed fallback, visible city names and a city focus action',()=>{
 const html=readFileSync(new URL('../authentic.html',import.meta.url),'utf8');
 assert.match(html,/findCitySideSpawn\(landmark\.p,onGround,terrainAt,canSpawnWalk\)/);
 assert.match(html,/for\(const rawSite of \(pos\|\|landmark\.bounds\?\[\]:surveyedSites\)\)/);
 assert.match(html,/id="city-labels"/);assert.match(html,/data-action="focus-city"/);
 assert.match(html,/frameCityMiniature\(landmark,hero\)/);
});

test('city markers remain screen-visible even at extreme zoom or outside depth range',()=>{
 const center=cityMarkerScreenPoint({x:0,y:0,z:3},800,360,true);
 assert.deepEqual(center,{x:400,y:180,offscreen:false,arrow:''});
 for(const p of [{x:99,y:0},{x:-99,y:0},{x:0,y:99},{x:0,y:-99},{x:88,y:80}]){
  const m=cityMarkerScreenPoint(p,800,360,true);
  assert.ok(m.offscreen&&m.arrow);
  assert.ok(m.x>=105&&m.x<=695&&m.y>=76&&m.y<=300);
  assert.equal(cityMarkerScreenPoint(p,800,360,false),null);
 }
});
test('game has a permanent mother-city shortcut and ground-anchored overlay pins',()=>{
 const html=readFileSync(new URL('../authentic.html',import.meta.url),'utf8');
 assert.match(html,/id="mother-city-shortcut"/);
 assert.match(html,/const projected=anchor\.project\(camera\)/);
 assert.match(html,/cityMarkerScreenPoint\(projected,innerWidth,innerHeight,home\)/);
 assert.match(html,/\$\('mother-city-shortcut'\)\.onclick=\(\)=>focusMotherCity\(\)/);
});

test('spawn is outside the actual miniature bounds and near its usable perimeter',()=>{
 const box={min:{x:10,z:20},max:{x:20,z:30}};
 const ground=(x,z)=>({x,y:0,z});
 const terrain=()=>({kind:'pianura',buildable:true});
 const pos=findOriginalCitySpawn(box,ground,terrain,(x,z)=>z>=30.2);
 assert.ok(pos&&pos.z>=30.2&&pos.z<=30.25);
 assert.equal(findOriginalCitySpawn(box,ground,()=>({kind:'mare'}),()=>true),null);
 assert.equal(landmarkForHero(chooseHero('amarant')),'Treno');
 assert.deepEqual(Object.keys(ORIGINAL_CITY_MINIATURES).sort(),['Alexandria','Burmecia','Lindblum','Treno']);
});
test('the original grouped model is the physical landmark, not a synthetic pole',()=>{
 const html=readFileSync(new URL('../authentic.html',import.meta.url),'utf8');
 assert.match(html,/hasOriginalMesh=worldMeshes\.some/);
 assert.match(html,/source='original-geometry'/);
 assert.match(html,/findOriginalCitySpawn\(landmark\.bounds,onGround,terrainAt,canSpawnWalk\)/);
 assert.match(html,/frameCityMiniature\(landmark,hero\)/);
 assert.doesNotMatch(html,/const pole=new THREE\.Mesh\(new THREE\.CylinderGeometry\(\.012/);
});
