import assert from 'node:assert/strict';
import {buildWE,buildNS,buildBoss,WE_SEGMENTS,WE_ENEMIES,WE_GEMS,WE_CRATES,NS_OBSTACLES,NS_GEMS,NS_CRATES} from '../world.mjs';
const speed=8.6,jump=10.4,gravity=24;
const maxReach=speed*2*jump/gravity;
assert.equal(WE_SEGMENTS.length,6);
for(let i=1;i<WE_SEGMENTS.length;i++){
 const gap=WE_SEGMENTS[i].a-WE_SEGMENTS[i-1].b;
 assert.ok(gap<=maxReach*.7,`WE gap ${i} not safely jumpable: ${gap}`);
 assert.ok(WE_SEGMENTS[i].y-WE_SEGMENTS[i-1].y<jump*jump/(2*gravity),`WE climb ${i} too high`);
}
// Every WE crate sits on a real platform surface.
for(const c of WE_CRATES)assert.ok(WE_SEGMENTS.some(s=>c.x>=s.a+1&&c.x<=s.b-1&&Math.abs(c.y-s.y)<.001),`crate ${c.x} not grounded`);
assert.ok(buildWE().mesh.v.length>15000,'No 3D WE mesh');
assert.ok(buildNS().mesh.v.length>15000,'No 3D NS mesh');
assert.ok(buildBoss().mesh.v.length>15000,'No 3D boss arena mesh');
assert.ok(NS_GEMS.length===7 && NS_OBSTACLES.length>=8);
assert.ok(NS_CRATES.length>=4 && WE_ENEMIES.length>=3);
console.log('PASS geometry: WE platform reach, crates grounded, three 3D stages, runner obstacles, shards');
