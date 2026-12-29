// Low-poly cartoon actors for the 3D build: enemies and the boss colossus.
// All meshes are original, procedural and toon-shaded by the shared renderer.
import {Mesh} from '../hybrid/engine.mjs';

export function buildCritter(color = '#8a6a4a', scale = 1) {
  const m = new Mesh();
  const s = scale;
  // Rounded body: a squashed rock gives a cartoon silhouette.
  m.rock(0, 0.55 * s, 0, 0.7 * s, 0.55 * s, 7, color);
  // Belly patch.
  m.rock(0, 0.45 * s, 0.25 * s, 0.45 * s, 0.35 * s, 9, '#d9c4a0');
  // Head.
  m.rock(0, 1.15 * s, 0.1 * s, 0.42 * s, 0.4 * s, 11, color);
  // Eyes.
  m.box(-0.14 * s, 1.22 * s, 0.42 * s, 0.12 * s, 0.12 * s, 0.08 * s, '#1f2a33', '#1f2a33');
  m.box(0.14 * s, 1.22 * s, 0.42 * s, 0.12 * s, 0.12 * s, 0.08 * s, '#1f2a33', '#1f2a33');
  // Legs.
  for (const lx of [-0.35, 0.35]) {
    m.ring(lx * s, 0.05 * s, 0, 0.12 * s, 0.10 * s, 0.45 * s, 6, color, 0.02);
  }
  // Tail.
  m.rock(0, 0.7 * s, -0.55 * s, 0.12 * s, 0.45 * s, 13, color);
  return m;
}

export function buildColossus(scale = 1) {
  const m = new Mesh();
  const s = scale;
  const stone = '#b0a08a';
  const dark = '#7a6a55';
  // Torso block: layered boxes for a statuesque silhouette.
  m.box(0, 0.6 * s, 0, 2.4 * s, 2.6 * s, 1.6 * s, stone, dark);
  m.box(0, 3.3 * s, 0, 1.9 * s, 0.7 * s, 1.3 * s, dark, dark);
  // Head.
  m.rock(0, 4.3 * s, 0.1 * s, 0.85 * s, 0.85 * s, 5, stone);
  // Eyes (glowing).
  m.box(-0.25 * s, 4.35 * s, 0.75 * s, 0.18 * s, 0.14 * s, 0.08 * s, '#e8c060', '#e8c060');
  m.box(0.25 * s, 4.35 * s, 0.75 * s, 0.18 * s, 0.14 * s, 0.08 * s, '#e8c060', '#e8c060');
  // Arms (raised, telegraph-friendly).
  m.box(-1.5 * s, 2.6 * s, 0, 0.55 * s, 2.0 * s, 0.55 * s, stone, dark);
  m.box(1.5 * s, 2.6 * s, 0, 0.55 * s, 2.0 * s, 0.55 * s, stone, dark);
  // Legs.
  m.box(-0.6 * s, -0.6 * s, 0, 0.7 * s, 1.2 * s, 0.7 * s, dark, dark);
  m.box(0.6 * s, -0.6 * s, 0, 0.7 * s, 1.2 * s, 0.7 * s, dark, dark);
  // Base plinth.
  m.box(0, -1.35 * s, 0, 3.0 * s, 0.3 * s, 2.0 * s, '#6b5a44', '#6b5a44');
  return m;
}

export function buildGem(scale = 1) {
  const m = new Mesh();
  const s = scale;
  m.rock(0, 0, 0, 0.35 * s, 0.55 * s, 3, '#6fd3ff');
  m.rock(0, 0.15 * s, 0, 0.22 * s, 0.35 * s, 4, '#a8e8ff');
  return m;
}

export function buildCrate(scale = 1) {
  const m = new Mesh();
  const s = scale;
  m.box(0, 0.5 * s, 0, 1.2 * s, 1.0 * s, 1.2 * s, '#9b7a55', '#7a5a3a');
  m.box(0, 1.05 * s, 0, 1.25 * s, 0.12 * s, 1.25 * s, '#b08a60', '#b08a60');
  return m;
}

export function buildTotem(scale = 1) {
  const m = new Mesh();
  const s = scale;
  m.column(0, 0, 0, 1.6 * s, 0.35 * s, '#8a9a7a');
  m.rock(0, 1.7 * s, 0, 0.45 * s, 0.4 * s, 6, '#c8d8a0');
  return m;
}

export function buildCheckpoint(scale = 1) {
  const m = new Mesh();
  const s = scale;
  m.box(0, 0.6 * s, 0, 0.25 * s, 1.2 * s, 0.25 * s, '#6b5a44', '#6b5a44');
  m.box(0.6 * s, 1.0 * s, 0, 1.2 * s, 0.6 * s, 0.12 * s, '#e8c060', '#e8c060');
  return m;
}
