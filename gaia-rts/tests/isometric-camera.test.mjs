import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../authentic.html',import.meta.url),'utf8');
test('Gaia uses true orthographic isometry for both world and village grids',()=>{
 assert.match(html,/const ISO_YAW=originalCameraView\?Math\.PI\/4:3\*Math\.PI\/4,ISO_PITCH=Math\.atan\(1\/Math\.sqrt\(2\)\)/);
 assert.match(html,/yaw:ISO_YAW,pitch:ISO_PITCH/);
 assert.match(html,/new THREE\.OrthographicCamera/);
 const pitch=Math.atan(1/Math.sqrt(2));
 for(const yaw of [Math.PI/4,3*Math.PI/4]){
  const dx=[Math.cos(yaw),Math.sin(yaw)*Math.sin(pitch)];
  const dz=[-Math.sin(yaw),Math.cos(yaw)*Math.sin(pitch)];
  for(const d of [dx,dz])assert.ok(Math.abs(Math.atan2(Math.abs(d[1]),Math.abs(d[0]))-Math.PI/6)<1e-12);
  assert.ok(Math.abs(Math.hypot(...dx)-Math.hypot(...dz))<1e-12);
 }

});
test('drag and joystick compensate for the foreshortened ground axis',()=>{
 assert.ok(html.includes('dy*view.span/innerHeight/Math.sin(view.pitch)**2'));
 assert.ok(html.includes('-dy*amount/Math.sin(view.pitch)'));
});

test('old-angle remaster sprites are enabled only in the original camera view',()=>{
 assert.ok(html.includes("get('camera')==='original'"));
 assert.ok(html.includes("const lindblumPreviewEnabled=originalCameraView&&lindblumPreviewMode!=='0'"));
 assert.ok(html.includes("const alexandriaEnabled=originalCameraView&&new URLSearchParams(location.search).get('alexandria-remaster')!=='0'"));
});
