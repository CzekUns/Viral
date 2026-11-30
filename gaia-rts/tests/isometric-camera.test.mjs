import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const html=readFileSync(new URL('../authentic.html',import.meta.url),'utf8');
test('Gaia uses true orthographic isometry for both world and village grids',()=>{
 assert.match(html,/const ISO_YAW=Math\.PI\/4,ISO_PITCH=Math\.atan\(1\/Math\.sqrt\(2\)\)/);
 assert.match(html,/yaw:ISO_YAW,pitch:ISO_PITCH/);
 assert.match(html,/new THREE\.OrthographicCamera/);
 const yaw=Math.PI/4,pitch=Math.atan(1/Math.sqrt(2));
 const dx=[Math.cos(yaw),Math.sin(yaw)*Math.sin(pitch)];
 const dz=[-Math.sin(yaw),Math.cos(yaw)*Math.sin(pitch)];
 assert.ok(Math.abs(Math.atan2(dx[1],dx[0])-Math.PI/6)<1e-12);
 assert.ok(Math.abs(Math.atan2(dz[1],-dz[0])-Math.PI/6)<1e-12);
 assert.ok(Math.abs(Math.hypot(...dx)-Math.hypot(...dz))<1e-12);
});
test('drag and joystick compensate for the foreshortened ground axis',()=>{
 assert.ok(html.includes('dy*view.span/innerHeight/Math.sin(view.pitch)**2'));
 assert.ok(html.includes('-dy*amount/Math.sin(view.pitch)'));
});
