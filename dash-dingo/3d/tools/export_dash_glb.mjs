import {writeFileSync, mkdirSync, readFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {dashEditedBind, dashPose, CLIP_INFO, DASH_CLIPS, setDashPalette, setDashPartEdits, setDashVertexEdits} from '../dash-model.mjs';
import {BONES, BONE_INDEX, jointPose, rotXYZ, quatFromMat} from '../rig.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const argv = process.argv.slice(2);
const arg = (name, def = null) => { const i = argv.indexOf(name); return i >= 0 && argv[i + 1] ? argv[i + 1] : def; };
const editsPath = arg('--edits');
const out = resolve(arg('--out', resolve(here, '../assets/dash.glb')));
const manifestOut = resolve(arg('--manifest', resolve(here, '../assets/manifest.json')));
mkdirSync(dirname(out), {recursive: true});
mkdirSync(dirname(manifestOut), {recursive: true});

// Apply edits saved by 3d/editor.html (palette, part shape, pose overrides for one clip).
let edits = null;
if (editsPath) {
  edits = JSON.parse(readFileSync(editsPath, 'utf8'));
  if (edits.palette) setDashPalette(edits.palette);
  if (edits.parts) setDashPartEdits(edits.parts);
  if (edits.vertices) setDashVertexEdits(edits.vertices);
}
const poseAt = (clip, t) => {
  const p = dashPose(clip, t);
  return edits && edits.pose && edits.clip === clip ? {...p, ...edits.pose} : p;
};

const FPS = 15;
const base = dashEditedBind();
const count = base.v.length / 9;
const pos = new Float32Array(count * 3);
const norm = new Float32Array(count * 3);
const col = new Float32Array(count * 3);
const joints = new Uint8Array(count * 4);
const weights = new Float32Array(count * 4);
let min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
for (let i = 0; i < count; i++) {
  for (let k = 0; k < 3; k++) {
    const p = base.v[i * 9 + k];
    pos[i * 3 + k] = p;
    norm[i * 3 + k] = base.v[i * 9 + 3 + k];
    col[i * 3 + k] = base.v[i * 9 + 6 + k];
    if (p < min[k]) min[k] = p;
    if (p > max[k]) max[k] = p;
  }
}
for (let i = 0; i < count * 4; i++) { joints[i] = base.skin.joints[i]; weights[i] = base.skin.weights[i]; }

// Binary buffer builder: every view is 4-byte aligned.
const chunks = [];
let binLength = 0;
function addView(typed, target) {
  const pad = (4 - (binLength % 4)) % 4;
  if (pad) { chunks.push(Buffer.alloc(pad)); binLength += pad; }
  const buf = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength);
  const view = {buffer: 0, byteOffset: binLength, byteLength: buf.length};
  if (target) view.target = target;
  chunks.push(buf); binLength += buf.length;
  return view;
}
const bufferViews = [], accessors = [];
function addAccessor(typed, type, componentType, target, extra = {}) {
  const comps = type === 'VEC3' ? 3 : type === 'VEC4' ? 4 : type === 'MAT4' ? 16 : 1;
  bufferViews.push(addView(typed, target));
  const acc = {bufferView: bufferViews.length - 1, componentType, count: typed.length / comps, type, ...extra};
  accessors.push(acc);
  return accessors.length - 1;
}

const accPos = addAccessor(pos, 'VEC3', 5126, 34962, {min, max});
const accNorm = addAccessor(norm, 'VEC3', 5126, 34962);
const accCol = addAccessor(col, 'VEC3', 5126, 34962);
const accJoints = addAccessor(joints, 'VEC4', 5121, 34962);
const accWeights = addAccessor(weights, 'VEC4', 5126, 34962);

// Inverse bind matrices (bind pose has no rotation).
const ibm = new Float32Array(BONES.length * 16);
for (let i = 0; i < BONES.length; i++) {
  ibm[i * 16 + 0] = 1; ibm[i * 16 + 5] = 1; ibm[i * 16 + 10] = 1; ibm[i * 16 + 15] = 1;
  ibm[i * 16 + 12] = -BONES[i].pos[0]; ibm[i * 16 + 13] = -BONES[i].pos[1]; ibm[i * 16 + 14] = -BONES[i].pos[2];
}
const accIbm = addAccessor(ibm, 'MAT4', 5126, undefined);

// Nodes: 0 = mesh, 1..N = bones (root bone is node 1).
const nodes = [{mesh: 0, skin: 0, name: 'Dash'}];
for (const b of BONES) nodes.push({name: b.name});
for (const b of BONES) {
  if (b.parent === null) continue;
  const parentNode = nodes[1 + BONE_INDEX[b.parent]];
  (parentNode.children ||= []).push(1 + BONE_INDEX[b.name]);
}
const skin = {joints: BONES.map((_, i) => 1 + i), inverseBindMatrices: accIbm, skeleton: 1, name: 'DashRig'};

// Animations: sampled clip poses written as joint rotation/translation channels.
const animations = [], clipManifest = [];
for (const clip of DASH_CLIPS) {
  const info = CLIP_INFO[clip];
  const n = Math.max(2, Math.ceil(info.duration * FPS) + 1);
  const times = new Float32Array(n);
  for (let i = 0; i < n; i++) times[i] = +(info.duration * i / (n - 1)).toFixed(6);
  const samplers = [], channels = [];
  for (const b of BONES) {
    if (b.name === 'root') continue;
    const parentPos = b.parent ? BONES[BONE_INDEX[b.parent]].pos : [0, 0, 0];
    const offset = [b.pos[0] - parentPos[0], b.pos[1] - parentPos[1], b.pos[2] - parentPos[2]];
    const rotOut = new Float32Array(n * 4);
    const transOut = new Float32Array(n * 3);
    let moved = false;
    for (let i = 0; i < n; i++) {
      const a = jointPose(poseAt(clip, times[i]))[b.name] || {t: [0, 0, 0], r: [0, 0, 0]};
      const q = quatFromMat(rotXYZ(a.r[0], a.r[1], a.r[2]));
      rotOut.set(q, i * 4);
      transOut.set([offset[0] + a.t[0], offset[1] + a.t[1], offset[2] + a.t[2]], i * 3);
      if (a.t[0] || a.t[1] || a.t[2] || a.r[0] || a.r[1] || a.r[2]) moved = true;
    }
    if (!moved) continue;
    const inp = addAccessor(times, 'SCALAR', 5126, undefined, {min: [times[0]], max: [times[n - 1]]});
    const outRot = addAccessor(rotOut, 'VEC4', 5126);
    samplers.push({input: inp, output: outRot, interpolation: 'LINEAR'});
    channels.push({sampler: samplers.length - 1, target: {node: 1 + BONE_INDEX[b.name], path: 'rotation'}});
    const hipAnim = b.name === 'hips';
    if (hipAnim) {
      const outTrans = addAccessor(transOut, 'VEC3', 5126);
      samplers.push({input: inp, output: outTrans, interpolation: 'LINEAR'});
      channels.push({sampler: samplers.length - 1, target: {node: 1 + BONE_INDEX[b.name], path: 'translation'}});
    }
  }
  animations.push({name: clip, samplers, channels});
  clipManifest.push({name: clip, duration: info.duration, loop: info.loop, keyframes: n, channels: channels.length});
}

const bin = Buffer.concat(chunks);
const json = {
  asset: {version: '2.0', generator: 'Dash Dingo 3D exporter'},
  scene: 0,
  scenes: [{nodes: [0, 1]}],
  nodes,
  skins: [skin],
  meshes: [{name: 'Dash', primitives: [{attributes: {POSITION: accPos, NORMAL: accNorm, COLOR_0: accCol, JOINTS_0: accJoints, WEIGHTS_0: accWeights}, material: 0, mode: 4}]}],
  materials: [{name: 'ToonBase', pbrMetallicRoughness: {baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 1}}],
  animations,
  accessors,
  bufferViews,
  buffers: [{byteLength: bin.length}]
};
const jsonBuf = Buffer.from(JSON.stringify(json), 'utf8');
const jsonPad = (4 - (jsonBuf.length % 4)) % 4;
const jsonChunk = Buffer.concat([jsonBuf, Buffer.alloc(jsonPad, 0x20)]);
const binPad = (4 - (bin.length % 4)) % 4;
const binChunk = Buffer.concat([bin, Buffer.alloc(binPad, 0)]);
const total = 12 + 8 + jsonChunk.length + 8 + binChunk.length;
const header = Buffer.alloc(12);
header.writeUInt32LE(0x46546C67, 0);
header.writeUInt32LE(2, 4);
header.writeUInt32LE(total, 8);
const jsonHeader = Buffer.alloc(8);
jsonHeader.writeUInt32LE(jsonChunk.length, 0);
jsonHeader.writeUInt32LE(0x4E4F534A, 4);
const binHeader = Buffer.alloc(8);
binHeader.writeUInt32LE(binChunk.length, 0);
binHeader.writeUInt32LE(0x004E4942, 4);
writeFileSync(out, Buffer.concat([header, jsonHeader, jsonChunk, binHeader, binChunk]));

const manifest = {
  version: 2,
  generated: new Date().toISOString(),
  assets: [{
    name: 'Dash', file: 'dash.glb', format: 'glTF 2.0 binary', bytes: total,
    vertices: count, triangles: base.edges.length,
    source: 'procedurale originale da 3d/dash-model.mjs + 3d/rig.mjs',
    license: 'asset originale del progetto Dash Dingo',
    pivot: 'piedi, asse Y verso l\'alto', units: 'metri',
    rig: {skeleton: skin.name, bones: BONES.map(b => b.name), skinning: 'CPU e glTF (JOINTS_0/WEIGHTS_0, 1 osso per vertice)'},
    clips: clipManifest,
    status: 'mesh riggato con skinning e 12 clip glTF esportate',
    edits: editsPath ? editsPath.split(/[\\/]/).pop() : null
  }]
};
writeFileSync(manifestOut, JSON.stringify(manifest, null, 2) + '\n');
console.log(`Wrote ${out} (${total} bytes, ${count} vertices, ${base.edges.length} triangles, ${BONES.length} bones, ${animations.length} clips${editsPath ? ', edits applied' : ''})`);
