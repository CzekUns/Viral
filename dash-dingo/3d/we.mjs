import {Renderer} from '../hybrid/engine.mjs';
import {buildWE, WE_SEGMENTS, WE_GEMS, WE_ENEMIES, WE_CRATES, WE_MASKS} from '../hybrid/world.mjs';
import {buildDash, dashPose, CLIP_INFO} from './dash-model.mjs';
import {makeCharacterAnimator, animateCharacter } from '../hybrid/character.mjs';
import {buildCritter, buildGem, buildCrate, buildTotem, buildCheckpoint} from './actors.mjs';

const canvas = document.getElementById('view');
const hud = document.getElementById('hud');
const renderer = new Renderer(canvas);
await renderer.load();

const world = buildWE();
renderer.addStatic('we', world.mesh);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const onPlatform = (x) => WE_SEGMENTS.find(p => x >= p.a + .15 && x <= p.b - .15);

const state = {
  x: 2.4, y: 0.03, z: 0, vx: 0, vy: 0, face: 1,
  onGround: true, coyote: 0, jumpBuffer: 0,
  hp: 3, shield: 0, gems: new Set(), relics: 0,
  crates: WE_CRATES.map(c => ({...c, alive: true})),
  masks: new Set(), enemies: WE_ENEMIES.map(e => ({...e, alive: true, dir: 1})),
  checkpoint: 2.4, time: 0, won: false, hurt: 0, attackLeft: 0,
  clip: 'idle', clipTime: 0,
};
let keys = {left:false, right:false, up:false, down:false, jump:false, attack:false};
let characterAnimator = null, characterPose = null;
let tap = {jump:false, attack:false};
let camera = {eye:[-2,7.2,23], target:[3,2,0], fov:52};
let last = 0, clock = 0, shake = 0, paused = false;
characterAnimator = makeCharacterAnimator('we');
let clipTime = 0, currentClip = 'idle';

// FPS tracking.
let fpsAcc = 0, fpsFrames = 0, fpsValue = 0, fpsTimer = 0;

const keyMap = {ArrowLeft:'left', KeyA:'left', ArrowRight:'right', KeyD:'right',
  ArrowUp:'up', KeyW:'up', ArrowDown:'down', KeyS:'down', Space:'jump', KeyX:'attack'};
addEventListener('keydown', e => { const k = keyMap[e.code]; if (k) { e.preventDefault(); if (!e.repeat) { keys[k] = true; if (k === 'jump' || k === 'attack') tap[k] = true; } else if (k !== 'jump' && k !== 'attack') keys[k] = true; } });
addEventListener('keyup', e => { const k = keyMap[e.code]; if (k) { e.preventDefault(); keys[k] = false; } });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

function hurt() {
  if (state.hurt > 0 || paused) return;
  if (state.shield > 0) { state.shield = 0; state.hurt = .7; shake = Math.max(shake, .2); return; }
  state.hp--; state.hurt = 1.15; shake = .28;
  if (state.hp <= 0) { paused = true; hud.textContent = 'Tentativo concluso — ricarica la pagina'; return; }
  state.x = state.checkpoint; state.y = (onPlatform(state.x)?.y ?? 0) + .03; state.vy = 0;
}

function breakCrates() {
  for (const c of state.crates) {
    if (!c.alive) continue;
    if (Math.abs(c.x - state.x) < 2.15 && Math.abs(c.y - state.y) < 1.8) {
      c.alive = false; shake = Math.max(shake, .09);
      if (c.drop === 'shield') { state.shield = 1; state.relics++; } else state.relics++;
      renderer.removeDynamicMesh('crate-' + state.crates.indexOf(c));
    }
  }
}

function step(dt) {
  if (paused) return;
  const p = state;
  p.time += dt; p.hurt = Math.max(0, p.hurt - dt); p.attackLeft = Math.max(0, p.attackLeft - dt);
  p.coyote = Math.max(0, p.coyote - dt); p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
  if (tap.jump) { p.jumpBuffer = .14; tap.jump = false; }
  p.vx = (Number(keys.right) - Number(keys.left)) * 8.6;
  if (p.vx) p.face = Math.sign(p.vx);
  p.z = clamp(p.z + (Number(keys.down) - Number(keys.up)) * 2.2 * dt, -1.25, 1.25);
  if (p.jumpBuffer > 0 && (p.onGround || p.coyote > 0)) {
    p.vy = 10.4; p.onGround = false; p.coyote = 0; p.jumpBuffer = 0;
  }
  const foot = p.y;
  p.x = clamp(p.x + p.vx * dt, .5, 106);
  p.vy = Math.max(-20, p.vy - 24 * dt);
  p.y += p.vy * dt;
  const wasGround = p.onGround; p.onGround = false;
  for (const a of WE_SEGMENTS) {
    if (p.x >= a.a + .15 && p.x <= a.b - .15 && p.vy <= 0 && foot >= a.y - .25 && p.y <= a.y) {
      p.y = a.y; p.vy = 0; p.onGround = true; break;
    }
  }
  if (wasGround && !p.onGround) p.coyote = .095;
  if (p.y < -4.5) { hurt(); if (!paused) p.y = (onPlatform(p.x)?.y ?? 0) + .03; }
  if (p.onGround && p.x > 51 && p.checkpoint < 51) p.checkpoint = 57;
  if (tap.attack) { tap.attack = false; p.attackLeft = .30; breakCrates();
    for (const e of p.enemies) { if (e.alive && Math.abs(e.x - p.x) < 2.7) e.alive = false; }
  }
  for (const [i, m] of WE_MASKS.entries()) {
    if (!p.masks.has(i) && Math.abs(p.x - m.x) < 1.35 && Math.abs(p.y + 1.8 - m.y) < 1.75) {
      p.masks.add(i); p.shield = 1; p.relics++;
      renderer.removeDynamicMesh('totem-' + i);
    }
  }
  for (const e of p.enemies) {
    if (!e.alive) continue;
    e.x += e.dir * 2.3 * dt;
    if (e.x > e.b) { e.x = e.b; e.dir = -1; } else if (e.x < e.a) { e.x = e.a; e.dir = 1; }
    const ey = onPlatform(e.x)?.y ?? 0;
    if (Math.abs(e.x - p.x) < .72 && Math.abs(p.y - ey) < 1.6 && p.attackLeft <= 0) hurt();
  }
  WE_GEMS.forEach((g, i) => { if (!p.gems.has(i) && Math.hypot(p.x - g.x, p.y + 1.35 - g.y) < 1.9) { p.gems.add(i); renderer.removeDynamicMesh('gem-' + i); } });
  if (p.x > 104.5 && p.onGround) { p.won = true; paused = true; }
  const broken = p.crates.filter(c => !c.alive).length;
  hud.textContent = `01 · OVEST–EST   ♥ ${p.hp}${p.shield ? ' 🛡' : ''}   ◆ ${p.gems.size}/6   📦 ${broken}/${p.crates.length}   ${Math.floor(p.x / 105 * 100)}%   FPS ${fpsValue}`;

  let clip = 'idle';
  if (!p.onGround) clip = p.vy > 0 ? 'jump_takeoff' : 'jump_loop';
  else if (Math.abs(p.vx) > 6) clip = 'run';
  else if (Math.abs(p.vx) > 0.5) clip = 'walk';
  else if (p.attackLeft > 0) clip = 'attack';
  else if (p.hurt > 0) clip = 'hurt';
  if (clip !== currentClip) { currentClip = clip; clipTime = 0; }
  clipTime += dt;
  const info = CLIP_INFO[clip];
  if (info && !info.loop && clipTime > info.duration) { clipTime = info.duration; }
  state.clip = clip;
  characterPose = animateCharacter(characterAnimator, p, dt, keys);
}

const gemMesh = buildGem();
const crateMesh = buildCrate();
const totemMesh = buildTotem();
const critterMesh = buildCritter();
const checkpointMesh = buildCheckpoint();

// Checkpoint and goal as 3D meshes.
renderer.setDynamicMesh('checkpoint', checkpointMesh, {x: 57, y: 1.05, z: 0.5});
import('../hybrid/engine.mjs').then(({Mesh}) => {
  const m = new Mesh();
  m.arch(0, 0, 0, 2.1, 2.9, 1.6, '#cfbca0');
  m.box(0, 0.0, -0.9, 7, 0.65, 1.85, '#a99a84');
  renderer.setDynamicMesh('goal', m, {x: 105, y: 0.65, z: 0});
});

function renderWE() {
  const p = state;
  // Skip gem sprite cards; render gems as 3D meshes instead.
  for (const card of world.cards) {
    if (card.gemi !== undefined) continue;
    if (Math.abs(card.x - p.x) > 40) continue;
    renderer.addSprite('props', card.name, card.x, card.y + (card.gemi !== undefined ? .2 * Math.sin(clock * 3 + card.gemi) : 0), card.z, card.w, card.h, false, 1, card.name === 'grass-long');
  }
  // Crates, totems, enemies, gems as 3D meshes.
  for (const [i, c] of state.crates.entries()) {
    if (!c.alive) continue;
    renderer.setDynamicMesh('crate-' + i, crateMesh, {x: c.x, y: c.y + 0.5, z: 0.75});
  }
  for (const [i, msk] of WE_MASKS.entries()) {
    if (state.masks.has(i)) continue;
    renderer.setDynamicMesh('totem-' + i, totemMesh, {x: msk.x, y: msk.y - 0.9 + .12 * Math.sin(clock * 3 + i), z: 0.75});
  }
  for (const [i, g] of WE_GEMS.entries()) {
    if (state.gems.has(i)) continue;
    renderer.setDynamicMesh('gem-' + i, gemMesh, {x: g.x, y: g.y + .2 * Math.sin(clock * 3 + i), z: 1.15});
  }
  for (const [i, e] of state.enemies.entries()) {
    if (!e.alive) continue;
    const y = onPlatform(e.x)?.y ?? 0;
    const spin = e.dir < 0 ? Math.PI : 0;
    renderer.setDynamicMesh('enemy-' + i, critterMesh, {x: e.x, y: y + 0.1, z: e.z || 0.5, spin});
  }
  // Ground shadow
  const groundY = onPlatform(p.x)?.y ?? 0;
  renderer.addShadow(p.x, groundY, p.z + .05, 2.0, 1.15, .9);
  // Character as 2D illustrated sprite (conforme direzione artistica).
  if (characterPose) {
    renderer.addSprite('heroes', characterPose.frame, p.x, p.y + characterPose.lift, p.z + .05, characterPose.width, characterPose.height, p.face < 0, characterPose.opacity, false, characterPose.lean);
  }
}

function loop(ts) {
  const dt = Math.min(.042, last ? (ts - last) / 1000 : 0);
  last = ts; clock += dt;
  // FPS.
  fpsAcc += dt; fpsFrames++;
  fpsTimer += dt;
  if (fpsTimer >= 0.5) { fpsValue = Math.round(fpsFrames / fpsAcc); fpsAcc = 0; fpsFrames = 0; fpsTimer = 0; }
  if (!paused) {
    step(dt);
  }
  if (state) {
    const p = state;
    const lookAhead = clamp(p.vx * 0.5, -3, 3);
    const destEye = [p.x + lookAhead + 2, p.y + 6, 14];
    const destTarget = [p.x + lookAhead, p.y + 1.0, 0];
    const a = 1 - Math.exp(-dt * 3.8);
    for (let i = 0; i < 3; i++) { camera.eye[i] += (destEye[i] - camera.eye[i]) * a; camera.target[i] += (destTarget[i] - camera.target[i]) * a; }
    const q = Math.sin(clock * 65) * shake;
    renderer.setCamera([camera.eye[0] + q, camera.eye[1] + q * .3, camera.eye[2]], [...camera.target], camera.fov);
  }
  renderWE();
  renderer.render('we');
  requestAnimationFrame(loop);
}

document.querySelector('#status').textContent = renderer.software ? 'Pronto · compatibilità Canvas' : 'Pronto · WebGL2 3D';
requestAnimationFrame(loop);
// Touch overlay (multipoint basic).
(function touchOverlay() {
  const style = document.createElement('style');
  style.textContent = '.tbtn{position:fixed;bottom:12px;width:52px;height:52px;border-radius:50%;background:rgba(0,0,0,.45);color:#fff;border:1px solid #888;font-size:18px;z-index:5;user-select:none;touch-action:none}';
  document.head.appendChild(style);
  const mk = (label, left, bottom, onDown, onUp) => {
    const b = document.createElement('button'); b.className='tbtn'; b.textContent=label; b.style.left=left; b.style.bottom=bottom;
    b.addEventListener('touchstart', e=>{e.preventDefault();onDown();},{passive:false});
    b.addEventListener('touchend', e=>{e.preventDefault();onUp();},{passive:false});
    b.addEventListener('mousedown', onDown); b.addEventListener('mouseup', onUp);
    document.body.appendChild(b);
  };
  mk('◀','12px','74px',()=>keys.left=true,()=>keys.left=false);
  mk('▶','76px','74px',()=>keys.right=true,()=>keys.right=false);
  mk(' ( )','12px','12px',()=>{tap.jump=true;keys.jump=true;},()=>{keys.jump=false;});
  mk(' X ','76px','12px',()=>{tap.attack=true;keys.attack=true;},()=>{keys.attack=false;});
})();
window.__we = { state: () => state, keys, setKey: (k, v) => { keys[k] = !!v; }, fps: () => fpsValue };
