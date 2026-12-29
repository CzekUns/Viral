import {Mesh} from '../hybrid/engine.mjs';
import {BONES, BONE_INDEX, skinMatrices, skinVertices} from './rig.mjs';

// Low-poly Dash explorer: rounded body, triangular muzzle, asymmetric ears,
// field hat, cartographer bag, tail. Vertex colors are stored per triangle.
// Bind-pose parts are tagged with a bone; skinned poses come from rig.mjs.
const PI = Math.PI;
export const DASH_PALETTE = {fur: '#c97a3a', furDark: '#a65f2b', cream: '#f2d9a8',
  hat: '#2f5f4f', bag: '#6b4a2b', nose: '#2a1f1a', eye: '#1f2a33'};

function rotatePoint(x, y, z, rx, ry, rz) {
  let cx = Math.cos(rx), sx = Math.sin(rx);
  let y1 = y * cx - z * sx, z1 = y * sx + z * cx;
  let cy = Math.cos(ry), sy = Math.sin(ry);
  let x1 = x * cy + z1 * sy, z2 = -x * sy + z1 * cy;
  let cz = Math.cos(rz), sz = Math.sin(rz);
  let x2 = x1 * cz - y1 * sz, y2 = x1 * sz + y1 * cz;
  return [x2, y2, z2];
}

function appendPart(out, part, o = {}) {
  const [px, py, pz] = o.pivot || [0, 0, 0];
  const rx = o.rotX || 0, ry = o.rotY || 0, rz = o.rotZ || 0;
  const tx = o.tx || 0, ty = o.ty || 0, tz = o.tz || 0;
  for (let i = 0; i < part.v.length; i += 9) {
    const p = rotatePoint(part.v[i] - px, part.v[i + 1] - py, part.v[i + 2] - pz, rx, ry, rz);
    const n = rotatePoint(part.v[i + 3], part.v[i + 4], part.v[i + 5], rx, ry, rz);
    out.v.push(p[0] + px + tx, p[1] + py + ty, p[2] + pz + tz, n[0], n[1], n[2],
      part.v[i + 6], part.v[i + 7], part.v[i + 8]);
  }
  for (const e of part.edges) out.edges.push(e);
}

function torsoPart() {
  const m = new Mesh();
  // Rounded tapered torso instead of a cube; belly and neck volumes soften the silhouette.
  const P = DASH_PALETTE;
  m.ring(0, 0.72, 0, 0.44, 0.36, 1.24, 8, P.fur, 0.03);
  m.rock(0, 0.78, 0.05, 0.38, 0.55, 7, P.furDark);
  m.ring(0, 1.62, 0.05, 0.24, 0.21, 0.36, 8, P.furDark, 0.02);
  m.box(0.50, 1.05, -0.12, 0.30, 0.40, 0.24, P.bag, P.bag);
  m.box(0.50, 1.28, -0.12, 0.30, 0.08, 0.24, P.bag, P.bag);
  return m;
}

function headPart() {
  const m = new Mesh();
  const P = DASH_PALETTE;
  m.rock(0, 1.95, 0.15, 0.46, 0.62, 3, P.fur);
  m.box(0, 1.86, 0.50, 0.36, 0.28, 0.30, P.cream, P.cream);
  m.box(0, 1.84, 0.66, 0.16, 0.14, 0.14, P.nose, P.nose);
  m.ring(0, 2.30, 0.10, 0.47, 0.42, 0.16, 8, P.hat, 0.02);
  m.box(0.12, 2.38, 0.42, 0.30, 0.08, 0.20, P.hat, P.hat);
  m.box(-0.17, 2.04, 0.44, 0.10, 0.10, 0.06, P.eye, P.eye);
  m.box(0.17, 2.04, 0.44, 0.10, 0.10, 0.06, P.eye, P.eye);
  return m;
}

function earPart(side) {
  const m = new Mesh();
  if (side === 'L') m.rock(-0.30, 2.38, 0.02, 0.10, 0.34, 11, DASH_PALETTE.furDark);
  else m.rock(0.34, 2.32, 0.02, 0.09, 0.28, 12, DASH_PALETTE.furDark);
  return m;
}

function armPart() {
  const m = new Mesh();
  // Tapered limb extends downward from the shoulder joint at the origin.
  m.ring(0, -0.72, 0, 0.12, 0.10, 0.72, 6, DASH_PALETTE.fur, 0.02);
  m.rock(0, -0.82, 0.02, 0.11, 0.16, 5, DASH_PALETTE.furDark);
  return m;
}

function legPart() {
  const m = new Mesh();
  // Tapered limb extends downward from the hip joint; foot attaches at the bottom.
  m.ring(0, -0.78, 0, 0.16, 0.14, 0.78, 6, DASH_PALETTE.furDark, 0.02);
  m.box(0, -0.94, 0.18, 0.30, 0.16, 0.42, DASH_PALETTE.furDark, DASH_PALETTE.furDark);
  return m;
}

function tailPart() {
  const m = new Mesh();
  // Tail grows from the joint origin; the bind pose tilts it back from the hips.
  m.rock(0, 0, 0, 0.16, 0.62, 11, DASH_PALETTE.furDark);
  return m;
}

export const CLIP_INFO = {
  idle: {duration: 2.856, loop: true},
  walk: {duration: 1.257, loop: true},
  run: {duration: 0.698, loop: true},
  accel: {duration: 0.55, loop: false},
  brake: {duration: 0.5, loop: false},
  jump_takeoff: {duration: 0.32, loop: false},
  jump_loop: {duration: 0.6, loop: true},
  jump_land: {duration: 0.3, loop: false},
  attack: {duration: 0.5, loop: false},
  hurt: {duration: 0.45, loop: false},
  fall: {duration: 0.6, loop: true},
  victory: {duration: 0.898, loop: true}
};
export const DASH_CLIPS = Object.keys(CLIP_INFO);

export function dashPose(clip = 'idle', t = 0) {
  if (clip === 'jump') clip = 'jump_loop';
  if (clip === 'run') {
    const a = t * 9;
    return {bob: Math.abs(Math.sin(a)) * 0.07, lean: 0.20, twist: 0.06 * Math.sin(a),
      headTilt: -0.10, armL: -Math.sin(a) * 0.85, armR: Math.sin(a) * 0.85,
      legL: Math.sin(a) * 0.95, legR: -Math.sin(a) * 0.95, tailUp: 0.35 + Math.sin(a) * 0.18};
  }
  if (clip === 'walk') {
    const a = t * 5;
    return {bob: Math.abs(Math.sin(a)) * 0.035, lean: 0.08, twist: 0.03 * Math.sin(a),
      headTilt: -0.04, armL: -Math.sin(a) * 0.45, armR: Math.sin(a) * 0.45,
      legL: Math.sin(a) * 0.55, legR: -Math.sin(a) * 0.55, tailUp: 0.18 + Math.sin(a) * 0.12};
  }
  if (clip === 'accel') {
    const a = t * 11;
    return {bob: 0.03 + Math.abs(Math.sin(a)) * 0.05, lean: 0.36, twist: 0.08 * Math.sin(a),
      headTilt: -0.22, armL: 0.75 + Math.sin(a) * 0.25, armR: 0.75 - Math.sin(a) * 0.25,
      legL: Math.sin(a) * 1.05, legR: -Math.sin(a) * 1.05, tailUp: 0.55, tailSway: Math.sin(a) * 0.2};
  }
  if (clip === 'brake') {
    const a = t * 8;
    return {bob: 0, lean: -0.30, twist: -0.05, headTilt: 0.14,
      armL: -1.25 + Math.sin(a) * 0.12, armR: -1.25 - Math.sin(a) * 0.12,
      legL: -0.55, legR: 0.45, tailUp: 0.20, tailSway: Math.sin(a) * 0.25};
  }
  if (clip === 'jump_takeoff') {
    const a = Math.min(1, Math.max(0, t / CLIP_INFO.jump_takeoff.duration));
    const crouch = 1 - a;
    return {bob: -0.14 * crouch + 0.05, lean: 0.05 + 0.18 * crouch, twist: 0,
      headTilt: -0.10 * crouch, armL: -1.55 - 0.3 * crouch, armR: -1.55 - 0.3 * crouch,
      legL: 0.35 + 0.5 * crouch, legR: 0.20 + 0.45 * crouch,
      tailUp: 0.55, tailSway: 0.1 * Math.sin(t * 9)};
  }
  if (clip === 'jump_loop') {
    return {bob: 0.04, lean: -0.10, twist: 0, headTilt: 0.06,
      armL: -1.05, armR: -1.05, legL: 0.55, legR: 0.30, tailUp: 0.65,
      tailSway: Math.sin(t * 3) * 0.12};
  }
  if (clip === 'jump_land') {
    const a = Math.min(1, Math.max(0, t / CLIP_INFO.jump_land.duration));
    const crouch = 1 - a;
    return {bob: -0.16 * crouch + 0.02, lean: 0.10 + 0.20 * crouch, twist: 0,
      headTilt: 0.12 * crouch, armL: -0.55, armR: -0.55,
      legL: 0.30 + 0.35 * crouch, legR: 0.30 + 0.35 * crouch,
      tailUp: 0.25 + 0.2 * crouch, tailSway: 0};
  }
  if (clip === 'attack') {
    return {bob: 0.02, lean: 0.16, twist: 0.28, headTilt: -0.08,
      armL: 0.25, armR: -1.45, legL: 0.25, legR: -0.25, tailUp: 0.40,
      tailSway: Math.sin(t * 5) * 0.15};
  }
  if (clip === 'hurt') {
    return {bob: 0.01, lean: -0.35, twist: -0.12, headTilt: -0.22,
      armL: 0.55, armR: 0.55, legL: -0.20, legR: 0.20, tailUp: 0.30,
      tailSway: Math.sin(t * 4) * 0.18};
  }
  if (clip === 'fall') {
    const a = t * 6;
    return {bob: 0.05, lean: -0.22, twist: 0.10 * Math.sin(a), headTilt: 0.18,
      armL: -1.95 + 0.15 * Math.sin(a), armR: -1.95 - 0.15 * Math.sin(a),
      legL: 0.40 + 0.2 * Math.sin(a), legR: 0.40 - 0.2 * Math.sin(a),
      tailUp: 0.80, tailSway: Math.sin(a) * 0.3};
  }
  if (clip === 'victory') {
    const a = t * 7;
    return {bob: Math.abs(Math.sin(a)) * 0.14, lean: -0.05, twist: 0, headTilt: 0.08,
      armL: -2.15, armR: -2.15, legL: 0.10, legR: -0.10, tailUp: 0.55 + Math.sin(a) * 0.2};
  }
  // idle
  return {bob: 0.02 + Math.sin(t * 2.2) * 0.03, lean: 0, twist: Math.sin(t * 1.3) * 0.04,
    headTilt: Math.sin(t * 1.7) * 0.06, armL: 0.06 * Math.sin(t * 2), armR: -0.06 * Math.sin(t * 2),
    legL: 0, legR: 0, tailUp: 0.18, tailSway: Math.sin(t * 2.6) * 0.35};
}

/** Bind-pose mesh with one bone per vertex (joints/weights arrays ready for glTF). */
export function dashBind() {
  const mesh = new Mesh();
  mesh.v = [];
  mesh.skin = {joints: new Uint8Array(0), weights: new Float32Array(0)};
  const joints = [], weights = [];
  const add = (part, bone) => {
    const j = BONE_INDEX[bone];
    for (let i = 0; i < part.v.length; i += 9) {
      for (let k = 0; k < 9; k++) mesh.v.push(part.v[i + k]);
      joints.push(j, 0, 0, 0);
      weights.push(1, 0, 0, 0);
    }
    for (const e of part.edges) mesh.edges.push(e);
  };
  const at = (part, tx, ty, tz) => {
    const m = new Mesh();
    appendPart(m, part, {tx, ty, tz});
    return m;
  };
  add(torsoPart(), 'chest');
  add(headPart(), 'head');
  add(earPart('L'), 'earL');
  add(earPart('R'), 'earR');
  add(at(armPart(), -0.50, 1.71, 0.05), 'armL');
  add(at(armPart(), 0.50, 1.71, 0.05), 'armR');
  add(at(legPart(), -0.28, 0.78, 0.02), 'legL');
  add(at(legPart(), 0.28, 0.78, 0.02), 'legR');
  const tail = new Mesh();
  appendPart(tail, tailPart(), {pivot: [0, 0, 0], rotX: -1.05, tx: 0, ty: 1.20, tz: -0.38});
  add(tail, 'tail1');
  mesh.v = new Float32Array(mesh.v);
  mesh.skin = {joints: new Uint8Array(joints), weights: new Float32Array(weights)};
  return mesh;
}

let BIND = null;

/** Change palette colors and drop the cached bind mesh so the next build uses them. */
export function setDashPalette(p = {}) { Object.assign(DASH_PALETTE, p); BIND = null; }

// Per-part shape edits: bone name -> {sx, sy, sz, ox, oy, oz}.
const PART_EDITS = {};
const EDIT_KEYS = ['sx', 'sy', 'sz', 'ox', 'oy', 'oz'];
/** Replace shape edits (defaults: scale 1, offset 0) and drop the cached bind mesh. */
export function setDashPartEdits(edits = {}) {
  for (const key of Object.keys(PART_EDITS)) delete PART_EDITS[key];
  for (const [bone, e] of Object.entries(edits || {})) {
    if (!(bone in BONE_INDEX)) continue;
    const clean = {};
    for (const k of EDIT_KEYS) {
      const v = Number(e && e[k]);
      const def = k[0] === 's' ? 1 : 0;
      if (Number.isFinite(v) && v !== def) clean[k] = v;
    }
    if (Object.keys(clean).length) PART_EDITS[bone] = clean;
  }
  BIND = null;
}
export function getDashPartEdits() { return JSON.parse(JSON.stringify(PART_EDITS)); }

// Per-vertex offsets in bind space: vertex index -> [dx, dy, dz].
const VERTEX_EDITS = {};
/** Replace per-vertex offsets and drop the cached bind mesh. */
export function setDashVertexEdits(edits = {}) {
  for (const key of Object.keys(VERTEX_EDITS)) delete VERTEX_EDITS[key];
  for (const [key, d] of Object.entries(edits || {})) {
    const v = Number(key);
    if (!Number.isInteger(v) || v < 0 || !Array.isArray(d)) continue;
    const x = Number(d[0]) || 0, y = Number(d[1]) || 0, z = Number(d[2]) || 0;
    if (x || y || z) VERTEX_EDITS[v] = [x, y, z];
  }
  BIND = null;
}
export function getDashVertexEdits() { return JSON.parse(JSON.stringify(VERTEX_EDITS)); }

/** Apply per-part shape edits and per-vertex offsets to a bind mesh. */
function applyPartEdits(mesh) {
  const vertexCount = mesh.v.length / 9;
  if (Object.keys(PART_EDITS).length) {
    for (let v = 0; v < vertexCount; v++) {
      const edit = PART_EDITS[BONES[mesh.skin.joints[v * 4]].name];
      if (!edit) continue;
      const px = BONES[mesh.skin.joints[v * 4]].pos;
      const i = v * 9;
      for (let k = 0; k < 3; k++) {
        const s = edit['s' + 'xyz'[k]] ?? 1, o = edit['o' + 'xyz'[k]] ?? 0;
        mesh.v[i + k] = px[k] + (mesh.v[i + k] - px[k]) * s + o;
        mesh.v[i + 3 + k] = mesh.v[i + 3 + k] / s;
      }
      const nl = Math.hypot(mesh.v[i + 3], mesh.v[i + 4], mesh.v[i + 5]) || 1;
      mesh.v[i + 3] /= nl; mesh.v[i + 4] /= nl; mesh.v[i + 5] /= nl;
    }
  }
  for (const [key, d] of Object.entries(VERTEX_EDITS)) {
    const v = Number(key);
    if (v >= vertexCount) continue;
    for (let k = 0; k < 3; k++) mesh.v[v * 9 + k] += d[k];
  }
}

/** Bind mesh with current palette, part shape and vertex edits applied (used by the GLB exporter). */
export function dashEditedBind() {
  const mesh = dashBind();
  applyPartEdits(mesh);
  return mesh;
}

/** Build the skinned Dash mesh for a clip pose (or an explicit pose object). */
export function buildDash(pose = dashPose('idle', 0)) {
  const p = typeof pose === 'string' ? dashPose(pose, 0) : (pose || dashPose('idle', 0));
  if (!BIND) BIND = dashEditedBind();
  const mats = skinMatrices(p);
  const out = new Mesh();
  out.v = skinVertices(BIND.v, BIND.skin, mats);
  out.edges = BIND.edges;
  out.skin = BIND.skin;
  return out;
}
