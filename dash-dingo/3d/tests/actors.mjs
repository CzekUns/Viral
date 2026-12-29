import {buildCritter, buildColossus, buildGem, buildCrate, buildTotem, buildCheckpoint} from '../actors.mjs';

const checks = [
  ['critter', buildCritter()],
  ['colossus', buildColossus()],
  ['gem', buildGem()],
  ['crate', buildCrate()],
  ['totem', buildTotem()],
  ['checkpoint', buildCheckpoint()],
];
for (const [name, m] of checks) {
  if (!m || !m.v || m.v.length < 27) throw new Error(name + ' mesh too small');
  for (let i = 0; i < m.v.length; i++) if (!Number.isFinite(m.v[i])) throw new Error(name + ' non-finite vertex');
  console.log('PASS', name, m.v.length / 9, 'verts', m.edges.length, 'tris');
}
console.log('ALL ACTORS PASS');
