import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyGaiaTerrain,evaluateBuildingFootprint,TERRAIN_RULES} from '../terrain-zoning.js';
const classify=x=>classifyGaiaTerrain(x);
test('sea, shore and river surfaces are not buildable',()=>{
 for(const material of ['Sea4-material','River-material','Beach1-material','Falls-material','quicksand_mat']){
  const zone=classify({material,slope:0,rgb:[122,170,105]});
  assert.equal(zone.buildable,false,material);
  assert.ok(zone.reason.length>0);
 }
});
test('mountains and slopes cannot be built upon',()=>{
 const steep=classify({material:'Terrain-material',slope:TERRAIN_RULES.maxBuildingSlope+1,rgb:[161,139,103]});
 assert.equal(steep.buildable,false);
 assert.equal(steep.kind,'montagna');
 const flat=classify({material:'Terrain-material',slope:7,rgb:[165,144,99]});
 assert.equal(flat.buildable,true);
});
test('dark woods, grey rocky ground, snow and freshwater are protected',()=>{
 const examples=[
  [[53,108,42],'foresta'],
  [[128,131,130],'roccia'],
  [[228,231,237],'neve'],
  [[53,86,156],'acqua']
 ];
 for(const [rgb,kind] of examples){
  const zone=classify({material:'Terrain-material',slope:2,rgb});
  assert.equal(zone.kind,kind,kind);
  assert.equal(zone.buildable,false,kind);
 }
});
test('grass and plains remain buildable when they are low slope',()=>{
 for(const rgb of [[116,122,66],[136,135,79],[150,126,80],[144,139,98]]){
  assert.equal(classify({slope:8,rgb}).buildable,true,JSON.stringify(rgb));
 }
});
test('a single prohibited tile blocks the whole future 16x16 purchase',()=>{
 const origin={x:1,z:3},tile=.12;
 const terrainAt=(x,z)=>{
  if(x>=origin.x+8*tile&&x<origin.x+9*tile&&z>=origin.z+8*tile&&z<origin.z+9*tile)
   return classify({material:'Terrain-material',slope:45,rgb:[135,128,115]});
  return classify({material:'Terrain-material',slope:4,rgb:[135,120,92]});
 };
 const invalid=evaluateBuildingFootprint(terrainAt,origin,tile,0,0,16,16);
 assert.equal(invalid.ok,false);
 assert.equal(invalid.kind,'montagna');
 assert.equal(evaluateBuildingFootprint(terrainAt,origin,tile,16,0,16,16).ok,true);
});
test('missing terrain cannot accidentally create a buildable plot',()=>{
 const bad=evaluateBuildingFootprint(()=>classify({material:'sea'}),{x:0,z:0},.12,0,0,16,16);
 assert.equal(bad.ok,false);
 assert.equal(bad.kind,'mare');
});
