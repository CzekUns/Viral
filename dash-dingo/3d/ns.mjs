import {Renderer} from '../hybrid/engine.mjs';
import {buildNS, NS_OBSTACLES, NS_GEMS, NS_CRATES, NS_MASKS} from '../hybrid/world.mjs';
import {buildDash, dashPose, CLIP_INFO} from './dash-model.mjs';
import {makeCharacterAnimator, animateCharacter } from '../hybrid/character.mjs';
import {buildCritter, buildGem, buildCrate, buildTotem, buildColossus} from './actors.mjs';

const canvas = document.getElementById('view');
const hud = document.getElementById('hud');
const renderer = new Renderer(canvas);
await renderer.load();

const world = buildNS();
renderer.addStatic('ns', world.mesh);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const state = {
  d: 0, lane: 0, y: 0, vy: 0, onGround: true, coyote: 0, jumpBuffer: 0,
  speed: 6, hp: 3, shield: 0, gems: new Set(), relics: 0,
  crates: NS_CRATES.map(c => ({...c, alive: true})),
  masks: new Set(), obstacles: NS_OBSTACLES.map(o => ({...o, alive: true})),
  checkpoint: 0, time: 0, won: false, hurt: 0, attackLeft: 0,
  clip: 'run', clipTime: 0, faceBack: true,
};
let keys = {left:false, right:false, up:false, down:false, jump:false, attack:false};
let characterAnimator = null, characterPose = null;
let tap = {jump:false, attack:false};
let camera = {eye:[0,6,8], target:[0,2,-20], fov:55};
let last = 0, clock = 0, shake = 0, paused = false;
characterAnimator = makeCharacterAnimator('ns');
let clipTime = 0, currentClip = 'run';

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
  state.d = state.checkpoint; state.lane = 0; state.y = 0; state.vy = 0;
}

function step(dt) {
  if (paused) return;
  const p = state;
  p.time += dt; p.hurt = Math.max(0, p.hurt - dt); p.attackLeft = Math.max(0, p.attackLeft - dt);
  p.coyote = Math.max(0, p.coyote - dt); p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
  if (tap.jump) { p.jumpBuffer = .14; tap.jump = false; }
  // Speed control.
  if (keys.up) p.speed = Math.min(12, p.speed + 6 * dt);
  else if (keys.down) p.speed = Math.max(2, p.speed - 8 * dt);
  else p.speed += (6 - p.speed) * 0.6 * dt;
  // Strafe.
  const strafe = (Number(keys.right) - Number(keys.left)) * 5;
  p.lane = clamp(p.lane + strafe * dt, -3.5, 3.5);
  if (strafe) p.faceBack = strafe < 0 ? false : true; // keep rear view while running forward
  // Jump.
  if (p.jumpBuffer > 0 && (p.onGround || p.coyote > 0)) {
    p.vy = 10.4; p.onGround = false; p.coyote = 0; p.jumpBuffer = 0;
  }
  const foot = p.y;
  p.d += p.speed * dt;
  p.vy = Math.max(-20, p.vy - 24 * dt);
  p.y += p.vy * dt;
  const wasGround = p.onGround; p.onGround = false;
  if (p.vy <= 0 && foot >= -0.25 && p.y <= 0) { p.y = 0; p.vy = 0; p.onGround = true; }
  if (wasGround && !p.onGround) p.coyote = .095;
  if (p.y < -4.5) { hurt(); if (!paused) { p.y = 0; } }
  // Checkpoint every 40 units.
  if (p.d > p.checkpoint + 40) p.checkpoint = Math.floor(p.d / 40) * 40;
  // Obstacle collision.
  for (const o of p.obstacles) {
    if (!o.alive) continue;
    const od = o.d;
    if (Math.abs(od - p.d) < 1.2 && Math.abs(o.lane * 2.5 - p.lane) < 1.3 && p.y < 1.2 && p.attackLeft <= 0) {
      hurt();
    }
  }
  // Crates.
  for (const c of p.crates) {
    if (!c.alive) continue;
    if (Math.abs(c.d - p.d) < 1.5 && Math.abs(c.lane * 2.5 - p.lane) < 1.4) {
      c.alive = false; shake = Math.max(shake, .09);
      if (c.drop === 'shield') { p.shield = 1; p.relics++; } else p.relics++;
      renderer.removeDynamicMesh('nscrate-' + p.crates.indexOf(c));
    }
  }
  // Masks.
  for (const [i, msk] of NS_MASKS.entries()) {
    if (p.masks.has(i)) continue;
    if (Math.abs(msk.d - p.d) < 1.5 && Math.abs(msk.lane * 2.5 - p.lane) < 1.4) {
      p.masks.add(i); p.shield = 1; p.relics++;
      renderer.removeDynamicMesh('nsmask-' + i);
    }
  }
  // Gems.
  NS_GEMS.forEach((g, i) => {
    if (p.gems.has(i)) return;
    if (Math.abs(g.d - p.d) < 1.5 && Math.abs(g.lane * 2.5 - p.lane) < 1.4) {
      p.gems.add(i); renderer.removeDynamicMesh('nsgem-' + i);
    }
  });
  // Attack breaks obstacles.
  if (tap.attack) { tap.attack = false; p.attackLeft = .30;
    for (const o of p.obstacles) { if (o.alive && Math.abs(o.d - p.d) < 2.5 && Math.abs(o.lane * 2.5 - p.lane) < 1.6) o.alive = false; }
  }
  if (tap.attack) tap.attack = false;
  // Win at colossus.
  if (p.d > 175) { p.won = true; paused = true; }

  const broken = p.crates.filter(c => !c.alive).length;
  hud.textContent = `NS · PROFONDITÀ   ♥ ${p.hp}${p.shield ? ' 🛡' : ''}   ◆ ${p.gems.size}/7   📦 ${broken}/${p.crates.length}   ${Math.floor(p.d / 1.8)}m   FPS ${fpsValue}`;

  // Clip selection.
  let clip = 'run';
  if (!p.onGround) clip = p.vy > 0 ? 'jump_takeoff' : 'jump_loop';
  else if (p.hurt > 0) clip = 'hurt';
  else if (p.attackLeft > 0) clip = 'attack';
  else if (p.speed < 3) clip = 'walk';
  if (clip !== currentClip) { currentClip = clip; clipTime = 0; }
  clipTime += dt;
  const info = CLIP_INFO[clip];
  if (info && !info.loop && clipTime > info.duration) { clipTime = info.duration; }
  state.clip = clip;
  characterPose = animateCharacter(characterAnimator, state, dt, keys);
}

const gemMesh = buildGem();
const crateMesh = buildCrate();
const totemMesh = buildTotem();
const critterMesh = buildCritter();
const colossusMesh = buildColossus(1.2);

// Dynamic meshes for obstacles (rocks) as critters? Use critter mesh scaled; better use rock. Use a simple crate-like obstacle.
import('../hybrid/engine.mjs').then(({Mesh}) => {
  // Colossus at the end.
  renderer.setDynamicMesh('colossus', colossusMesh, {x: 0, y: 0, z: -180, spin: Math.PI});
});

function renderNS() {
  const p = state;
  // Obstacles as critter meshes (low-poly creatures).
  for (const [i, o] of p.obstacles.entries()) {
    if (!o.alive) continue;
    const z = -o.d;
    const x = o.lane * 2.5;
    renderer.setDynamicMesh('nsobs-' + i, critterMesh, {x, y: 0.1, z, spin: Math.PI});
  }
  // Crates.
  for (const [i, c] of p.crates.entries()) {
    if (!c.alive) continue;
    renderer.setDynamicMesh('nscrate-' + i, crateMesh, {x: c.lane * 2.5, y: 0.5, z: -c.d});
  }
  // Totems.
  for (const [i, msk] of NS_MASKS.entries()) {
    if (p.masks.has(i)) continue;
    renderer.setDynamicMesh('nsmask-' + i, totemMesh, {x: msk.lane * 2.5, y: 0.5, z: -msk.d});
  }
  // Gems.
  for (const [i, g] of NS_GEMS.entries()) {
    if (p.gems.has(i)) continue;
    renderer.setDynamicMesh('nsgem-' + i, gemMesh, {x: g.lane * 2.5, y: 0.6 + .15 * Math.sin(clock * 3 + i), z: -g.d});
  }
  // Shadow.
  renderer.addShadow(p.lane, 0, -p.d + .05, 2.0, 1.15, .9);
  // Character as 2D illustrated sprite.
  if (characterPose) {
    renderer.addSprite('heroes', characterPose.frame, p.lane * 2.5, 0.12 + characterPose.lift, -p.d, characterPose.width, characterPose.height, false, characterPose.opacity, false, characterPose.lean);
  }
}

function loop(ts) {
  const dt = Math.min(.042, last ? (ts - last) / 1000 : 0);
  last = ts; clock += dt;
  fpsAcc += dt; fpsFrames++;
  fpsTimer += dt;
  if (fpsTimer >= 0.5) { fpsValue = Math.round(fpsFrames / fpsAcc); fpsAcc = 0; fpsFrames = 0; fpsTimer = 0; }
  if (!paused) {
    step(dt);
  }
  // Camera: chase from behind (positive Z), look ahead into depth.
  if (state) {
    const p = state;
    const destEye = [p.lane * 0.6, p.y + 5.5, -p.d + 9];
    const destTarget = [p.lane * 0.3, p.y + 1.2, -p.d - 8];
    const a = 1 - Math.exp(-dt * 4.2);
    for (let i = 0; i < 3; i++) { camera.eye[i] += (destEye[i] - camera.eye[i]) * a; camera.target[i] += (destTarget[i] - camera.target[i]) * a; }
    const q = Math.sin(clock * 65) * shake;
    renderer.setCamera([camera.eye[0] + q, camera.eye[1] + q * .3, camera.eye[2]], [...camera.target], camera.fov);
  }
  renderNS();
  renderer.render('ns');
  requestAnimationFrame(loop);
}

document.querySelector('#status').textContent = renderer.software ? 'Pronto · compatibilità Canvas' : 'Pronto · WebGL2 3D';
requestAnimationFrame(loop);
// Touch overlay.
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
window.__ns = { state: () => state, keys, setKey: (k, v) => { keys[k] = !!v; }, fps: () => fpsValue };
