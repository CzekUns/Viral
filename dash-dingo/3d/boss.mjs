import {Renderer} from '../hybrid/engine.mjs';
import {buildBoss, BOSS_ARENA} from '../hybrid/world.mjs';
import {buildDash, dashPose, CLIP_INFO} from './dash-model.mjs';
import {makeCharacterAnimator, animateCharacter } from '../hybrid/character.mjs';
import {buildColossus, buildCrate} from './actors.mjs';
import {createBossFight, tickBoss, isVulnerable, tryHitBoss, rockHitsPlayer, BOSS_MAX_HP} from '../hybrid/boss.mjs';

const canvas = document.getElementById('view');
const hud = document.getElementById('hud');
const renderer = new Renderer(canvas);
await renderer.load();

const world = buildBoss();
renderer.addStatic('boss', world.mesh);

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const state = {
  x: 2.4, y: 0, z: 0, vx: 0, vy: 0, face: 1,
  onGround: true, coyote: 0, jumpBuffer: 0,
  hp: 3, shield: 0, gems: 0, relics: 0,
  hurt: 0, attackLeft: 0, time: 0, won: false, paused: false,
  clip: 'idle', clipTime: 0,
};
const boss = createBossFight();
let keys = {left:false, right:false, jump:false, attack:false};
let characterAnimator = null, characterPose = null;
let tap = {jump:false, attack:false};
let camera = {eye:[13,7,18], target:[13,2,0], fov:50};
let last = 0, clock = 0, shake = 0;
characterAnimator = makeCharacterAnimator('we');
let clipTime = 0, currentClip = 'idle';
let fpsAcc=0, fpsFrames=0, fpsValue=0, fpsTimer=0;

const keyMap = {ArrowLeft:'left', KeyA:'left', ArrowRight:'right', KeyD:'right', Space:'jump', KeyX:'attack'};
addEventListener('keydown', e => { const k = keyMap[e.code]; if (k) { e.preventDefault(); if (!e.repeat) { keys[k]=true; if (k==='jump'||k==='attack') tap[k]=true; } else if (k!=='jump'&&k!=='attack') keys[k]=true; } });
addEventListener('keyup', e => { const k = keyMap[e.code]; if (k) { e.preventDefault(); keys[k]=false; } });
addEventListener('blur', () => { for (const k in keys) keys[k]=false; });

function hurt() {
  if (state.hurt > 0 || state.paused) return;
  if (state.shield > 0) { state.shield = 0; state.hurt = .7; shake = Math.max(shake, .2); return; }
  state.hp--; state.hurt = 1.15; shake = .28;
  if (state.hp <= 0) { state.paused = true; hud.textContent = 'Tentativo concluso — ricarica la pagina'; return; }
  state.x = 4; state.y = 0; state.vy = 0;
}

function step(dt) {
  if (state.paused) return;
  const p = state;
  p.time += dt; p.hurt = Math.max(0, p.hurt - dt); p.attackLeft = Math.max(0, p.attackLeft - dt);
  p.coyote = Math.max(0, p.coyote - dt); p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
  if (tap.jump) { p.jumpBuffer = .14; tap.jump = false; }
  p.vx = (Number(keys.right) - Number(keys.left)) * 7.2;
  if (p.vx) p.face = Math.sign(p.vx);
  if (p.jumpBuffer > 0 && (p.onGround || p.coyote > 0)) { p.vy = 10.4; p.onGround = false; p.coyote = 0; p.jumpBuffer = 0; }
  const foot = p.y;
  p.x = clamp(p.x + p.vx * dt, BOSS_ARENA.min, BOSS_ARENA.max);
  p.vy = Math.max(-20, p.vy - 24 * dt);
  p.y += p.vy * dt;
  const wasGround = p.onGround; p.onGround = false;
  if (p.vy <= 0 && foot >= -0.25 && p.y <= 0) { p.y = 0; p.vy = 0; p.onGround = true; }
  if (wasGround && !p.onGround) p.coyote = .095;
  if (p.y < -4.5) { hurt(); if (!state.paused) p.y = 0; }
  if (tap.attack) { tap.attack = false; p.attackLeft = .30; tryHitBoss(boss, p); }
  // Rocks.
  for (const r of boss.rocks) {
    if (rockHitsPlayer(r, p) && p.attackLeft <= 0) { hurt(); }
  }
  // Boss defeat.
  if (boss.defeated && !p.won) { p.won = true; p.paused = true; }
  tickBoss(boss, dt);

  const vuln = isVulnerable(boss) ? 'VULNERABILE' : boss.state.toUpperCase();
  hud.textContent = `BOSS · Fase ${boss.phase} · HP ${boss.hp}/${BOSS_MAX_HP} · ${vuln}   ♥ ${p.hp}   FPS ${fpsValue}`;

  let clip = 'idle';
  if (!p.onGround) clip = p.vy > 0 ? 'jump_takeoff' : 'jump_loop';
  else if (Math.abs(p.vx) > 3) clip = 'run';
  else if (p.attackLeft > 0) clip = 'attack';
  else if (p.hurt > 0) clip = 'hurt';
  if (clip !== currentClip) { currentClip = clip; clipTime = 0; }
  clipTime += dt;
  const info = CLIP_INFO[clip];
  if (info && !info.loop && clipTime > info.duration) clipTime = info.duration;
  state.clip = clip;
  characterPose = animateCharacter(characterAnimator, state, dt, keys);
}

const colossusMesh = buildColossus(1.0);
const rockMesh = buildCrate(); // reuse crate as rock placeholder

function renderBoss() {
  const p = state;
  // Colossus position from boss state.
  renderer.setDynamicMesh('colossus', colossusMesh, {x: boss.x, y: 0, z: 0, spin: Math.PI});
  // Rocks.
  for (const [i, r] of boss.rocks.entries()) {
    renderer.setDynamicMesh('rock-' + r.id, rockMesh, {x: r.x, y: 0.5, z: 0, spin: r.rot});
  }
  // Remove old rocks.
  // (simple: not tracking removal; renderer keeps stale keys but harmless)
  renderer.addShadow(p.x, 0, p.z + .05, 2.0, 1.15, .9);
  // Character as 2D illustrated sprite.
  if (characterPose) {
    renderer.addSprite('heroes', characterPose.frame, p.x, p.y + characterPose.lift, p.z + .05, characterPose.width, characterPose.height, p.face < 0, characterPose.opacity, false, characterPose.lean);
  }
}

function loop(ts) {
  const dt = Math.min(.042, last ? (ts - last) / 1000 : 0);
  last = ts; clock += dt;
  fpsAcc += dt; fpsFrames++;
  fpsTimer += dt;
  if (fpsTimer >= 0.5) { fpsValue = Math.round(fpsFrames / fpsAcc); fpsAcc = 0; fpsFrames = 0; fpsTimer = 0; }
  if (!state.paused) {
    step(dt);
  }
  if (state) {
    const p = state;
    const destEye = [boss.x * 0.6 + p.x * 0.4, p.y + 6, 16];
    const destTarget = [boss.x * 0.7, p.y + 1.2, 0];
    const a = 1 - Math.exp(-dt * 3.6);
    for (let i = 0; i < 3; i++) { camera.eye[i] += (destEye[i] - camera.eye[i]) * a; camera.target[i] += (destTarget[i] - camera.target[i]) * a; }
    const q = Math.sin(clock * 65) * shake;
    renderer.setCamera([camera.eye[0] + q, camera.eye[1] + q * .3, camera.eye[2]], [...camera.target], camera.fov);
  }
  renderBoss();
  renderer.render('boss');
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
window.__boss = { state: () => state, boss: () => boss, keys, setKey: (k, v) => { keys[k] = !!v; }, fps: () => fpsValue };
