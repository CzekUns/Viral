import test from 'node:test';
import assert from 'node:assert/strict';
import {CITY_TILE} from '../city-builder.js';
import {
 WORLD_GRID_ORIGIN,snapGrid,snapVillageOrigin,gridCell,villageCellWorld,
 gridOpacityForZoom,installWorldGrid
} from '../world-grid.js';
import {validateVillageSite} from '../village-builder.js';

test('world grid uses EXACTLY the same step as the playable village grid',()=>{
 assert.equal(CITY_TILE,.12);
 assert.deepEqual(WORLD_GRID_ORIGIN,{x:0,z:0});
 for(const center of [{x:0,z:0},{x:1.342,z:-.678},{x:-.49,z:2.171}]){
  const origin=snapVillageOrigin(center);
  assert.ok(Math.abs(origin.x/CITY_TILE-Math.round(origin.x/CITY_TILE))<1e-9);
  assert.ok(Math.abs(origin.z/CITY_TILE-Math.round(origin.z/CITY_TILE))<1e-9);
  for(const [x,z] of [[0,0],[15,15],[9,3]]){
   const point=villageCellWorld(origin,x,z);
   const global=gridCell(point.x,point.z);
   assert.equal(global.x,Math.round(origin.x/CITY_TILE)+x);
   assert.equal(global.z,Math.round(origin.z/CITY_TILE)+z);
  }
 }
});

test('foundation survey shares shader lattice while staying aligned to the original ground',()=>{
 const pos={x:1.347,z:-.587};
 const ground=(x,z)=>({x,y:0,z});
 const plain=()=>({kind:'pianura',buildable:true});
 const survey=validateVillageSite(pos,ground,plain);
 assert.equal(survey.ok,true);
 assert.deepEqual(survey.origin,snapVillageOrigin(pos));
 assert.equal(survey.validCount,256);
});

test('grid is close-zoom only, subtle, bounded and fades continuously',()=>{
 assert.equal(gridOpacityForZoom(70),0);
 assert.equal(gridOpacityForZoom(5),0);
 assert.equal(gridOpacityForZoom(1.15),.145);
 assert.equal(gridOpacityForZoom(.36),.145);
 assert.ok(gridOpacityForZoom(2)<gridOpacityForZoom(1.15));
 assert.ok(gridOpacityForZoom(2)>gridOpacityForZoom(4));
});

test('one shader edits terrain materials instead of creating any per-tile meshes',()=>{
 const original=()=>{};
 let recompiles=0;
 const material={onBeforeCompile:original,needsUpdate:false,
  customProgramCacheKey:()=> 'material-basic'};
 const meshes=[{isMesh:true,material},{isMesh:true,material}];
 class Vector2{constructor(x,z){this.x=x;this.y=z}}
 const grid=installWorldGrid({Vector2},meshes,{tile:CITY_TILE});
 assert.equal(grid.materialCount,1,'shared original material patched once');
 assert.equal(meshes.length,2,'same original meshes are reused');
 grid.setZoom(1);
 assert.equal(grid.opacity.value,.145);
 assert.equal(grid.tile.value,CITY_TILE);
 assert.deepEqual({x:grid.origin.value.x,z:grid.origin.value.y},WORLD_GRID_ORIGIN);
 const shader={
  uniforms:{},
  vertexShader:'void main() {\n#include <begin_vertex>\n}',
  fragmentShader:'void main() {\n#include <dithering_fragment>\n}'
 };
 material.onBeforeCompile(shader,null);
 assert.ok(shader.vertexShader.includes('vGaiaWorldXZ=(modelMatrix*vec4(transformed,1.0)).xz'));
 assert.ok(shader.fragmentShader.includes('fwidth(cell)'));
 assert.ok(shader.fragmentShader.includes('gl_FragColor.rgb=mix('));
 assert.ok(shader.fragmentShader.includes('mod(floor(cell.x)+floor(cell.y),2.0)'));
 assert.strictEqual(shader.uniforms.uGaiaGridOpacity,grid.opacity);
 assert.ok(material.customProgramCacheKey().includes('gaia-world-grid-v3'));
 grid.setZoom(9);
 assert.equal(grid.opacity.value,0);
 grid.dispose();
 assert.strictEqual(material.onBeforeCompile,original);
 assert.equal(material.customProgramCacheKey(),'material-basic');
});

test('city ownership masks checker only on owned cells, with global cell offsets',()=>{
 class Vector2{constructor(x,y){this.set(x,y)}set(x,y){this.x=x;this.y=y}}
 class DataTexture{constructor(data,w,h){this.data=data;this.w=w;this.h=h}dispose(){this.disposed=true}}
 const mat={};const grid=installWorldGrid({Vector2,DataTexture},[{isMesh:true,material:mat}]);
 const shader={uniforms:{},vertexShader:'void main() {\n#include <begin_vertex>\n}',fragmentShader:'void main() {\n#include <dithering_fragment>\n}'};
 mat.onBeforeCompile(shader,null);
 grid.setVillage({origin:{x:-.24,z:.36},districts:[{x:0,z:0,w:2,h:2,mask:[1,0,1,1]}]});
 assert.deepEqual([...shader.uniforms.uGaiaOwnedMap.value.data],[255,0,255,255]);
 assert.equal(shader.uniforms.uGaiaOwnedOrigin.value.x,-2);
 assert.equal(shader.uniforms.uGaiaOwnedOrigin.value.y,3);
 assert.ok(shader.fragmentShader.includes('alternate*uGaiaGridOpacity*.32*(1.0-owned)'));
 grid.setVillage(null);assert.equal(shader.uniforms.uGaiaOwnedEnabled.value,0);
});
