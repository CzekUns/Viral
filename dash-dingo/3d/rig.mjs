// Dash Dingo 3D — skeleton, bind data and CPU skinning.
// Pure JS (no DOM): shared by the viewer and the GLB exporter.
// Rotations use the same order as the procedural model points: Rz * Ry * Rx.

export const BONES = [
  {name: 'root', parent: null, pos: [0, 0, 0]},
  {name: 'hips', parent: 'root', pos: [0, 0.78, 0]},
  {name: 'chest', parent: 'hips', pos: [0, 1.20, 0.03]},
  {name: 'head', parent: 'chest', pos: [0, 1.62, 0.05]},
  {name: 'earL', parent: 'head', pos: [-0.30, 2.38, 0.02]},
  {name: 'earR', parent: 'head', pos: [0.34, 2.32, 0.02]},
  {name: 'armL', parent: 'chest', pos: [-0.50, 1.71, 0.05]},
  {name: 'armR', parent: 'chest', pos: [0.50, 1.71, 0.05]},
  {name: 'legL', parent: 'hips', pos: [-0.28, 0.78, 0.02]},
  {name: 'legR', parent: 'hips', pos: [0.28, 0.78, 0.02]},
  {name: 'tail1', parent: 'hips', pos: [0, 1.20, -0.38]},
  {name: 'tail2', parent: 'tail1', pos: [0, 1.45, -0.72]}
];
export const BONE_INDEX = Object.fromEntries(BONES.map((b, i) => [b.name, i]));

export function identity() { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]; }
export function mul(a, b) {
  const o = new Array(16);
  for (let c = 0; c < 4; c++)
    for (let r = 0; r < 4; r++) {
      let s = 0;
      for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
      o[c * 4 + r] = s;
    }
  return o;
}
export function translation(x, y, z) { return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]; }
export function rotXYZ(rx = 0, ry = 0, rz = 0) {
  const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry), cz = Math.cos(rz), sz = Math.sin(rz);
  const mx = [1, 0, 0, 0, 0, cx, -sx, 0, 0, sx, cx, 0, 0, 0, 0, 1];
  const my = [cy, 0, -sy, 0, 0, 1, 0, 0, sy, 0, cy, 0, 0, 0, 0, 1];
  const mz = [cz, sz, 0, 0, -sz, cz, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  return mul(mz, mul(my, mx));
}
/** Quaternion [x, y, z, w] from a column-major rotation matrix. */
export function quatFromMat(m) {
  const m00 = m[0], m01 = m[4], m02 = m[8];
  const m10 = m[1], m11 = m[5], m12 = m[9];
  const m20 = m[2], m21 = m[6], m22 = m[10];
  const tr = m00 + m11 + m22;
  let x, y, z, w;
  if (tr > 0) {
    const s = Math.sqrt(tr + 1) * 2;
    w = 0.25 * s; x = (m21 - m12) / s; y = (m02 - m20) / s; z = (m10 - m01) / s;
  } else if (m00 > m11 && m00 > m22) {
    const s = Math.sqrt(1 + m00 - m11 - m22) * 2;
    w = (m21 - m12) / s; x = 0.25 * s; y = (m01 + m10) / s; z = (m02 + m20) / s;
  } else if (m11 > m22) {
    const s = Math.sqrt(1 + m11 - m00 - m22) * 2;
    w = (m02 - m20) / s; x = (m01 + m10) / s; y = 0.25 * s; z = (m12 + m21) / s;
  } else {
    const s = Math.sqrt(1 + m22 - m00 - m11) * 2;
    w = (m10 - m01) / s; x = (m02 + m20) / s; y = (m12 + m21) / s; z = 0.25 * s;
  }
  return [x, y, z, w];
}

/** Map a clip pose object to per-bone local translation and rotation. */
export function jointPose(p = {}) {
  const bob = p.bob || 0;
  return {
    hips: {t: [0, bob, 0], r: [p.lean || 0, p.twist || 0, 0]},
    chest: {t: [0, 0, 0], r: [0, 0, 0]},
    head: {t: [0, 0, 0], r: [p.headTilt || 0, 0, 0]},
    earL: {t: [0, 0, 0], r: [(p.earL ?? 0) - bob * 3, 0, 0]},
    earR: {t: [0, 0, 0], r: [(p.earR ?? 0) - bob * 2.4, 0, 0]},
    armL: {t: [0, 0, 0], r: [p.armL || 0, 0, 0]},
    armR: {t: [0, 0, 0], r: [p.armR || 0, 0, 0]},
    legL: {t: [0, 0, 0], r: [p.legL || 0, 0, 0]},
    legR: {t: [0, 0, 0], r: [p.legR || 0, 0, 0]},
    tail1: {t: [0, 0, 0], r: [-(p.tailUp || 0), p.tailSway || 0, 0]},
    tail2: {t: [0, 0, 0], r: [-(p.tailUp || 0) * 0.45, (p.tailSway || 0) * 1.2, 0]}
  };
}

/** World matrices for every joint in bind-pose order. */
export function jointWorlds(p = {}) {
  const pose = jointPose(p);
  const world = {root: identity()};
  for (const b of BONES) {
    if (b.name === 'root') continue;
    const par = BONES[BONE_INDEX[b.parent]].pos;
    const off = [b.pos[0] - par[0], b.pos[1] - par[1], b.pos[2] - par[2]];
    const a = pose[b.name] || {t: [0, 0, 0], r: [0, 0, 0]};
    const local = mul(translation(off[0] + a.t[0], off[1] + a.t[1], off[2] + a.t[2]), rotXYZ(a.r[0], a.r[1], a.r[2]));
    world[b.name] = mul(world[b.parent], local);
  }
  return world;
}

/** Skin matrices: world * inverse bind (bind pose has no rotation, so inverse bind is a translation). */
export function skinMatrices(p = {}) {
  const world = jointWorlds(p);
  return BONES.map(b => mul(world[b.name], translation(-b.pos[0], -b.pos[1], -b.pos[2])));
}

/** Apply skinning to a bind-pose vertex list (pos, normal, color per vertex). */
export function skinVertices(baseV, skin, mats) {
  const out = new Float32Array(baseV.length);
  const count = baseV.length / 9;
  for (let v = 0; v < count; v++) {
    const i = v * 9;
    const x = baseV[i], y = baseV[i + 1], z = baseV[i + 2];
    const nx = baseV[i + 3], ny = baseV[i + 4], nz = baseV[i + 5];
    let ox = 0, oy = 0, oz = 0, onx = 0, ony = 0, onz = 0;
    for (let k = 0; k < 4; k++) {
      const w = skin.weights[v * 4 + k];
      if (!w) continue;
      const m = mats[skin.joints[v * 4 + k]];
      ox += w * (m[0] * x + m[4] * y + m[8] * z + m[12]);
      oy += w * (m[1] * x + m[5] * y + m[9] * z + m[13]);
      oz += w * (m[2] * x + m[6] * y + m[10] * z + m[14]);
      onx += w * (m[0] * nx + m[4] * ny + m[8] * nz);
      ony += w * (m[1] * nx + m[5] * ny + m[9] * nz);
      onz += w * (m[2] * nx + m[6] * ny + m[10] * nz);
    }
    const len = Math.hypot(onx, ony, onz) || 1;
    out[i] = ox; out[i + 1] = oy; out[i + 2] = oz;
    out[i + 3] = onx / len; out[i + 4] = ony / len; out[i + 5] = onz / len;
    out[i + 6] = baseV[i + 6]; out[i + 7] = baseV[i + 7]; out[i + 8] = baseV[i + 8];
  }
  return out;
}
