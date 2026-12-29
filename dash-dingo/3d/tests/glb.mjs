import {readFileSync} from 'node:fs';
import {dirname, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {BONES} from '../rig.mjs';
import {DASH_CLIPS} from '../dash-model.mjs';

function assert(ok, msg) { if (!ok) throw new Error('FAIL: ' + msg); }

const here = dirname(fileURLToPath(import.meta.url));
const buf = readFileSync(resolve(here, '../assets/dash.glb'));
assert(buf.readUInt32LE(0) === 0x46546C67, 'GLB magic');
assert(buf.readUInt32LE(4) === 2, 'GLB version 2');
assert(buf.readUInt32LE(8) === buf.length, 'GLB declared length matches file size');
const jsonLen = buf.readUInt32LE(12);
assert(buf.readUInt32LE(16) === 0x4E4F534A, 'first chunk is JSON');
const json = JSON.parse(buf.subarray(20, 20 + jsonLen).toString('utf8'));
const binStart = 20 + jsonLen + 8;
assert(buf.readUInt32LE(20 + jsonLen + 4) === 0x004E4942, 'second chunk is BIN');
const binLen = buf.readUInt32LE(20 + jsonLen);
assert(binStart + binLen === buf.length, 'BIN chunk reaches end of file');
assert(json.buffers[0].byteLength <= binLen, 'buffer fits in BIN chunk');

// Accessors and buffer views must stay inside the binary chunk.
for (const v of json.bufferViews) assert(v.byteOffset + v.byteLength <= binLen, 'bufferView in range');
for (const a of json.accessors) {
  assert(a.bufferView >= 0 && a.bufferView < json.bufferViews.length, 'accessor view valid');
  const bv = json.bufferViews[a.bufferView];
  const size = {5121: 1, 5123: 2, 5126: 4}[a.componentType];
  const comps = {SCALAR: 1, VEC3: 3, VEC4: 4, MAT4: 16}[a.type];
  assert(size * comps * a.count <= bv.byteLength, 'accessor fits its view');
}

// Skin and mesh.
assert(json.skins?.length === 1, 'one skin');
assert(json.skins[0].joints.length === BONES.length, 'all bones are joints');
assert(json.skins[0].joints.every((j, i) => json.nodes[j].name === BONES[i].name), 'joint node names match bones');
for (const j of json.skins[0].joints) assert(json.nodes[j].name, 'joint node named');
assert(Number.isInteger(json.skins[0].inverseBindMatrices), 'inverse bind matrices present');
assert(json.accessors[json.skins[0].inverseBindMatrices].type === 'MAT4', 'IBM accessor MAT4');
const prim = json.meshes[0].primitives[0];
for (const attr of ['POSITION', 'NORMAL', 'COLOR_0', 'JOINTS_0', 'WEIGHTS_0']) assert(attr in prim.attributes, 'attribute ' + attr);
const verts = json.accessors[prim.attributes.POSITION].count;
assert(verts > 300, 'enough vertices');
assert(json.accessors[prim.attributes.JOINTS_0].count === verts, 'joints per vertex');
assert(json.accessors[prim.attributes.WEIGHTS_0].count === verts, 'weights per vertex');
assert(json.nodes[0].skin === 0 && json.nodes[0].mesh === 0, 'mesh node uses skin');

// Animations.
assert(json.animations?.length === DASH_CLIPS.length, 'one animation per clip');
assert(json.animations.map(a => a.name).join(',') === DASH_CLIPS.join(','), 'clip names and order');
for (const anim of json.animations) {
  assert(anim.channels.length >= 8, anim.name + ' has channels');
  assert(anim.samplers.length === anim.channels.length, anim.name + ' sampler per channel');
  for (const s of anim.samplers) {
    const inp = json.accessors[s.input], out = json.accessors[s.output];
    assert(inp.type === 'SCALAR' && out.count === inp.count, anim.name + ' sampler counts');
    assert(out.type === 'VEC4' || out.type === 'VEC3', anim.name + ' output type');
  }
  for (const c of anim.channels) {
    assert(c.target.node >= 1 && c.target.node < json.nodes.length, anim.name + ' target node');
    assert(c.target.path === 'rotation' || c.target.path === 'translation', anim.name + ' target path');
  }
}
console.log(`PASS glb: ${buf.length} bytes, ${verts} vertices, ${json.skins[0].joints.length} joints, ${json.animations.length} animations`);
