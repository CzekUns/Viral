import assert from 'node:assert/strict';
import {buildWE,buildNS,WE_SEGMENTS,WE_ENEMIES,NS_OBSTACLES,NS_GEMS} from '../world.mjs';
const speed=8.6,jump=10.4,gravity=24;
const maxReach=speed*2*jump/gravity;
assert.equal(WE_SEGMENTS.length,6);
for(let i=1;i<WE_SEGMENTS.length;i++){
 const gap=WE_SEGMENTS[i].a-WE_SEGMENTS[i-1].b;
 assert.ok(gap<=maxReach*.7,`WE gap ${i} not safely jumpable: ${gap}`);
 assert.ok(WE_SEGMENTS[i].y-WE_SEGMENTS[i-1].y<jump*jump/(2*gravity),`WE climb ${i} too high`);
}
assert.ok(buildWE().mesh.v.length>15000,'No 3D WE mesh');
assert.ok(buildNS().mesh.v.length>15000,'No 3D NS mesh');
assert.ok(NS_GEMS.length===7 && NS_OBSTACLES.length>=8);
assert.ok(WE_ENEMIES.length>=3);
console.log('PASS geometry: WE platform reach, two 3D stages, runner obstacles, seven shards');
