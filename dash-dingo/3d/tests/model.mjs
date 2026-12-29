import {buildDash, dashBind, dashPose, DASH_CLIPS, CLIP_INFO, DASH_PALETTE, setDashPalette, setDashPartEdits, getDashPartEdits, setDashVertexEdits, getDashVertexEdits} from '../dash-model.mjs';
import {BONES, skinMatrices} from '../rig.mjs';

function assert(ok, msg) { if (!ok) throw new Error('FAIL: ' + msg); }

const bind = dashBind();
assert(bind.v.length % 27 === 0, 'vertex array aligned to triangles');
assert(bind.v.length / 9 > 300, 'model has enough vertices');
assert(bind.edges.length === bind.v.length / 27, 'one edge mask per triangle');
assert(bind.skin.joints.length === bind.v.length / 9 * 4, 'joints per vertex');
assert(bind.skin.weights.length === bind.v.length / 9 * 4, 'weights per vertex');
for (let v = 0; v < bind.skin.weights.length / 4; v++) {
  let sum = 0;
  for (let k = 0; k < 4; k++) {
    const w = bind.skin.weights[v * 4 + k];
    sum += w;
    assert(w >= 0 && w <= 1, 'weight in range');
    assert(bind.skin.joints[v * 4 + k] < BONES.length, 'joint index valid');
  }
  assert(Math.abs(sum - 1) < 1e-6, 'weights sum to 1');
}
assert(BONES.length === 12, 'skeleton has 12 bones');
assert(new Set(BONES.map(b => b.name)).size === BONES.length, 'unique bone names');
for (const b of BONES) if (b.parent) assert(BONES.some(x => x.name === b.parent), 'parent exists for ' + b.name);

const base = buildDash(dashPose('idle', 0));
let minY = Infinity, maxY = -Infinity, minX = Infinity, maxX = -Infinity;
for (let i = 0; i < base.v.length; i += 9) {
  const x = base.v[i], y = base.v[i + 1];
  assert(Number.isFinite(x) && Number.isFinite(y), 'finite vertex');
  if (y < minY) minY = y; if (y > maxY) maxY = y;
  if (x < minX) minX = x; if (x > maxX) maxX = x;
}
assert(maxY > 2 && minY < 0.2, 'height range plausible');
assert(maxX - minX > 1, 'width plausible');

// Skinning: a bent pose must move vertices, and the bind pose must not.
const neutral = skinMatrices({});
const check = buildDash(neutral && {});
let maxMove = 0;
const bent = buildDash(dashPose('attack', 0.2));
for (let i = 0; i < bent.v.length; i++) maxMove = Math.max(maxMove, Math.abs(bent.v[i] - check.v[i]));
assert(maxMove > 0.1, 'pose deforms skinned mesh');

const REQUIRED = ['idle', 'walk', 'run', 'accel', 'brake', 'jump_takeoff', 'jump_loop', 'jump_land', 'attack', 'hurt', 'fall', 'victory'];
for (const r of REQUIRED) assert(DASH_CLIPS.includes(r), 'required clip ' + r);
assert(DASH_CLIPS.length === REQUIRED.length, 'clip count');
for (const clip of DASH_CLIPS) {
  assert(CLIP_INFO[clip].duration > 0, clip + ' duration');
  const a = buildDash(dashPose(clip, 0.1));
  const b = buildDash(dashPose(clip, 0.45));
  assert(a.v.length === b.v.length && a.v.length === base.v.length, clip + ' stable topology');
  let moved = 0;
  for (let i = 0; i < a.v.length; i++) {
    assert(Number.isFinite(a.v[i]), clip + ' finite values');
    if (Math.abs(a.v[i] - b.v[i]) > 1e-6) moved++;
  }
  if (clip !== 'idle') assert(moved > 0, clip + ' animates');
}
assert(dashPose('jump', 0.2).lean === dashPose('jump_loop', 0.2).lean, 'jump alias kept');

// Palette edits invalidate the cached bind mesh and reach vertex colors.
const before = buildDash(dashPose('idle', 0));
setDashPalette({fur: '#102030'});
const after = buildDash(dashPose('idle', 0));
let diff = 0;
for (let i = 0; i < before.v.length; i++) diff += Math.abs(after.v[i] - before.v[i]);
assert(diff > 0.01, 'palette change recolors mesh');
setDashPalette({...DASH_PALETTE, fur: '#c97a3a'});
const restored = buildDash(dashPose('idle', 0));
let back = 0;
for (let i = 0; i < before.v.length; i++) back += Math.abs(restored.v[i] - before.v[i]);
assert(back < 1e-6, 'palette restored');

// Part shape edits move only vertices owned by that bone and survive export data.
// Use the rest pose ({}) so no clip bob offsets the pivot math.
const bind0 = buildDash({});
setDashPartEdits({head: {sy: 1.5, oy: 0.1, sx: 1}, bogus: {sx: 2}});
assert(JSON.stringify(getDashPartEdits()) === JSON.stringify({head: {sy: 1.5, oy: 0.1}}), 'part edits sanitized');
const shaped = buildDash({});
let yMin0 = Infinity, yMax0 = -Infinity, yMin1 = Infinity, yMax1 = -Infinity;
for (let i = 0; i < bind0.v.length; i += 9) {
  yMin0 = Math.min(yMin0, bind0.v[i + 1]); yMax0 = Math.max(yMax0, bind0.v[i + 1]);
  yMin1 = Math.min(yMin1, shaped.v[i + 1]); yMax1 = Math.max(yMax1, shaped.v[i + 1]);
}
assert(yMax1 > yMax0 + 0.1, 'head scale raises top of mesh');
// A vertex owned by the head bone (bind index 3) is scaled around its pivot.
const headV = [...bind0.skin.joints].findIndex((j, idx) => idx % 4 === 0 && j === 3) / 4 * 9;
assert(Math.abs(shaped.v[headV + 1] - (1.62 + (bind0.v[headV + 1] - 1.62) * 1.5 + 0.1)) < 1e-3, 'head vertex scaled around pivot');
let others = 0, checked = 0;
for (let v = 0; v < bind0.v.length / 9; v++) {
  const j = bind0.skin.joints[v * 4];
  if (j === 3) continue;
  checked++;
  for (let k = 0; k < 9; k++) if (Math.abs(bind0.v[v * 9 + k] - shaped.v[v * 9 + k]) > 1e-6) others++;
}
assert(others === 0 && checked > 0, 'other parts unchanged by head edit');
setDashPartEdits({});
assert(JSON.stringify(getDashPartEdits()) === '{}', 'part edits cleared');

// Vertex edits shift only the selected vertex in bind space.
const rest0 = buildDash({});
setDashVertexEdits({'5': [0.1, 0.2, -0.3], bad: [1, 1, 1], '6': [0, 0, 0]});
assert(JSON.stringify(getDashVertexEdits()) === JSON.stringify({'5': [0.1, 0.2, -0.3]}), 'vertex edits sanitized');
const moved = buildDash({});
assert(Math.abs(moved.v[5 * 9] - rest0.v[5 * 9] - 0.1) < 1e-6 && Math.abs(moved.v[5 * 9 + 1] - rest0.v[5 * 9 + 1] - 0.2) < 1e-6 && Math.abs(moved.v[5 * 9 + 2] - rest0.v[5 * 9 + 2] + 0.3) < 1e-6, 'vertex 5 moved by delta');
let othersMoved = 0;
for (let v = 0; v < rest0.v.length / 9; v++) if (v !== 5) for (let k = 0; k < 9; k++) if (Math.abs(moved.v[v * 9 + k] - rest0.v[v * 9 + k]) > 1e-6) othersMoved++;
assert(othersMoved === 0, 'other vertices unchanged');
setDashVertexEdits({});
assert(JSON.stringify(getDashVertexEdits()) === '{}', 'vertex edits cleared');
console.log('PASS model: ' + (base.v.length / 9) + ' vertices, ' + base.edges.length + ' triangles, ' + BONES.length + ' bones, ' + DASH_CLIPS.length + ' clips');
