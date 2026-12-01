import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {orthographicDepthRange} from '../camera-depth.js';
const direction={x:1/Math.sqrt(3),y:1/Math.sqrt(3),z:1/Math.sqrt(3)};
const bounds={min:{x:-550,y:-80,z:-550},max:{x:550,y:250,z:550}};
test('all terrain corners remain within camera depth even when following a lowland hero',()=>{
 for(const target of [{x:0,y:0,z:0},{x:500,y:-60,z:-400},{x:-600,y:15,z:-500}]){
  const r=orthographicDepthRange(target,direction,bounds);
  assert.ok(r.near>0&&r.far>r.near);
  for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
   const depth=r.distance-((x-target.x)*direction.x+(y-target.y)*direction.y+(z-target.z)*direction.z);
   assert.ok(depth>r.near&&depth<r.far);
  }
  assert.ok(r.distance>r.near&&r.distance<r.far);
 }
});
test('zoom updates frustum, not distance to terrain; camera matrices are current for picking',()=>{
 const html=readFileSync(new URL('../authentic.html',import.meta.url),'utf8');
 assert.match(html,/orthographicDepthRange\(view\.target,v,surfaceBounds\)/);
 assert.match(html,/addScaledVector\(v,depth\.distance\)/);
 assert.doesNotMatch(html,/addScaledVector\(v,view\.span/);
 assert.match(html,/camera\.near=depth\.near;camera\.far=depth\.far/);
 assert.match(html,/camera\.updateProjectionMatrix\(\);camera\.updateMatrixWorld\(true\)/);
});
test('before loading the map, the camera still has valid depth bounds',()=>{
 assert.deepEqual(orthographicDepthRange({x:0,y:0,z:0},direction,null),{distance:10,near:8,far:14});
});
