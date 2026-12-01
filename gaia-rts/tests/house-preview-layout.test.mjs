import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {screenAlignedHousePositions} from '../house-preview-layout.js';

test('showcase homes are equal-spaced and exactly baseline aligned when camera is rotated',()=>{
 const c={x:12.4,y:2.1,z:-8.8};
 for(const yaw of [.1,.6,1.4,2.6,-1.8]){
  const right={x:Math.cos(yaw),y:0,z:-Math.sin(yaw)};
  const pts=screenAlignedHousePositions(c,right,{spacing:.4,count:3});
  assert.equal(pts.length,3);
  for(const p of pts)assert.equal(p.y,c.y);
  assert.ok(Math.hypot(pts[0].x+pts[2].x-2*c.x,pts[0].z+pts[2].z-2*c.z)<1e-9);
  assert.ok(Math.abs(Math.hypot(pts[0].x-pts[1].x,pts[0].z-pts[1].z)-.4)<1e-9);
  assert.ok(Math.abs(Math.hypot(pts[1].x-pts[2].x,pts[1].z-pts[2].z)-.4)<1e-9);
 }
});

test('each house is positioned along the CAMERA right axis, never unrotated world X',()=>{
 const c={x:0,y:1,z:0};
 const pts=screenAlignedHousePositions(c,{x:0,y:0,z:1},{spacing:.4,count:3});
 assert.deepEqual(pts,[{x:0,y:1,z:-.4},{x:0,y:1,z:0},{x:0,y:1,z:.4}]);
});

test('actual Gaia preview snaps sprites to real ground cell centres',()=>{
 const html=readFileSync(new URL('../authentic.html',import.meta.url),'utf8');
 const from=html.indexOf("async function showHouseComparison(city='burmecia')");
 const code=html.slice(from,html.indexOf("for(const button of document.querySelectorAll('[data-house-style]'))",from));
 assert.match(code,/village\.worldPoint\(/);assert.match(code,/onGround\(wx,wz\)/);
 assert.match(code,/sprite\.position\.set\(point\.x,point\.y\+\.001,point\.z\)/);
 assert.match(code,/BURMECIA_VARIANTS/);
 assert.match(code,/canPlaceBuilding\('house',tx,tz\)/);
 assert.match(code,/worldPoint\(tx\+\(n-1\)\/2,tz\+\(n-1\)\/2\)/);
});
