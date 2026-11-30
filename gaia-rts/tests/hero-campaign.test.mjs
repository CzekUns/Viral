import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {HEROES,CITY_ANCHORS,NEUTRAL_ASSETS,SURVEYED_FOUNDING_SITES,chooseHero,assetUrl,findHeroStart} from '../game-setup.js';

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
 for(const hero of HEROES.filter(h=>['vivi','eiko','quina','amarant'].includes(h.id)))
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

test('each start zone has an explicitly surveyed buildable foothold away from steep city marker',()=>{
 for(const [city,anchor] of Object.entries(CITY_ANCHORS)){
  const safe=SURVEYED_FOUNDING_SITES[city];
  assert.ok(safe,city+' missing guaranteed founding area');
  assert.ok(Number.isFinite(safe.x)&&Number.isFinite(safe.z));
  const distance=Math.hypot(safe.x-anchor.x,safe.z-anchor.z);
  assert.ok(distance>4&&distance<30,city+' survey must be near, but not atop, the mountain marker');
 }
});
