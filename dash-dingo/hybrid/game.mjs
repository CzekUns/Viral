import {Renderer} from './engine.mjs';
import {makeCharacterAnimator,animateCharacter} from './character.mjs';
import {buildWE,buildNS,WE_SEGMENTS,WE_ENEMIES,WE_GEMS,NS_OBSTACLES,NS_GEMS} from './world.mjs';
const canvas=document.querySelector('#game'),hud=document.querySelector('#hud'),overlay=document.querySelector('#overlay'),title=document.querySelector('#title'),msg=document.querySelector('#message'),status=document.querySelector('#status'),stage=document.querySelector('#stage');
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const keys={left:false,right:false,up:false,down:false,jump:false,attack:false};const tap={jump:false,attack:false};
let renderer,worlds,mode='menu',state=null,last=0,clock=0,shake=0,paused=true,camera={eye:[0,7,23],target:[0,2,0],fov:51},ready=false,characterAnimator=null,characterPose=null;
const hPlatforms=WE_SEGMENTS;
function onPlatform(x){return hPlatforms.find(p=>x>=p.a+.1&&x<=p.b-.1)}
function start(which){if(!ready)return;mode=which;clock=0;shake=0;paused=false;overlay.hidden=true;stage.className=which;for(const k in keys)keys[k]=false;tap.jump=false;tap.attack=false;
 if(which==='we')state={mode:'we',x:2.4,y:.03,z:0,vy:0,face:1,onGround:true,coyote:0,jumpBuffer:0,attackLeft:0,hurt:0,hp:3,gems:new Set(),enemies:WE_ENEMIES.map(e=>({...e,alive:true,dir:1})),checkpoint:2.4,time:0,won:false};
 else state={mode:'ns',d:0,lane:0,vel:0,vy:0,jump:0,hurt:0,hp:3,gems:new Set(),rocks:[],rockTimer:3.2,hitObstacles:new Set(),time:0,won:false,dir:'north'};
 characterAnimator=makeCharacterAnimator(which);characterPose=animateCharacter(characterAnimator,state,0,keys);
 camera=which==='we'?{eye:[-2,7.2,23],target:[3,2,0],fov:52}:{eye:[0,5.6,14],target:[0,2,-23],fov:58};last=performance.now();document.querySelector('#menu').focus({preventScroll:true});
}
function showMenu(header='Dash Dingo • Avventura 3D',text='Due livelli con scenari 3D, sprite illustrati e telecamera dinamica.'){paused=true;mode=state?.mode||'menu';overlay.hidden=false;title.textContent=header;msg.textContent=text;for(const k in keys)keys[k]=false;}
function hurt(){if(state?.hurt>0||paused)return;state.hp--;state.hurt=1.15;shake=.28;if(state.hp<=0){showMenu('Tentativo concluso','Le rovine sono piene di pericoli. Riprova il livello.');return}if(mode==='we'){state.x=state.checkpoint;state.y=(onPlatform(state.x)?.y||0)+.03;state.vy=0;}else state.d=Math.max(0,state.d-7)}
function finish(){if(paused)return;state.won=true;showMenu('Livello superato!','Hai attraversato le rovine. Puoi provare l’altra direzione oppure rigiocare.');}
const keyMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'jump',KeyX:'attack'};
addEventListener('keydown',e=>{if(e.code==='Escape'){showMenu();return}const k=keyMap[e.code];if(k){e.preventDefault();if(!e.repeat){keys[k]=true;if(k==='jump'||k==='attack')tap[k]=true;}else if(k!=='jump'&&k!=='attack')keys[k]=true;}});
addEventListener('keyup',e=>{const k=keyMap[e.code];if(k){e.preventDefault();keys[k]=false}});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false});
document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[k]=true;if(k==='jump'||k==='attack')tap[k]=true;b.classList.add('pressed')});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>{keys[k]=false;b.classList.remove('pressed')})});
document.querySelector('#startWE').onclick=()=>start('we');document.querySelector('#startNS').onclick=()=>start('ns');document.querySelector('#menu').onclick=()=>showMenu();
function stepWE(dt){const p=state;p.time+=dt;p.hurt=Math.max(0,p.hurt-dt);p.attackLeft=Math.max(0,p.attackLeft-dt);p.coyote=Math.max(0,p.coyote-dt);p.jumpBuffer=Math.max(0,p.jumpBuffer-dt);
 if(tap.jump){p.jumpBuffer=.14;tap.jump=false}p.vx=(Number(keys.right)-Number(keys.left))*8.6;if(p.vx)p.face=Math.sign(p.vx);
 p.z=clamp(p.z+(Number(keys.down)-Number(keys.up))*2.2*dt,-1.25,1.25);
 if(p.jumpBuffer>0&&(p.onGround||p.coyote>0)){p.vy=10.4;p.onGround=false;p.coyote=0;p.jumpBuffer=0;}
 const foot=p.y;p.x=clamp(p.x+p.vx*dt,.5,106);p.vy=Math.max(-20,p.vy-24*dt);const fallVelocity=Math.max(0,-p.vy);p.y+=p.vy*dt;const wasGround=p.onGround;p.onGround=false;
 for(const a of hPlatforms){if(p.x>=a.a+.15&&p.x<=a.b-.15&&p.vy<=0&&foot>=a.y-.25&&p.y<=a.y){p.y=a.y;p.vy=0;p.onGround=true;break}}
 if(wasGround&&!p.onGround)p.coyote=.095;
  if(!wasGround&&p.onGround&&fallVelocity>9)shake=Math.max(shake,Math.min(.13,fallVelocity*.012));
 if(p.y< -4.5){hurt();if(!paused)p.y=onPlatform(p.x)?.y??0}
 if(p.onGround&&p.x>51&&p.checkpoint<51)p.checkpoint=57;
 if(tap.attack){tap.attack=false;p.attackLeft=.30;for(const e of p.enemies){if(e.alive&&Math.abs(e.x-p.x)<2.7&&Math.abs(e.z??0-p.z)<2.0){e.alive=false}}}
 for(const e of p.enemies){if(!e.alive)continue;e.x+=e.dir*2.3*dt;if(e.x>e.b){e.x=e.b;e.dir=-1}else if(e.x<e.a){e.x=e.a;e.dir=1}if(Math.abs(e.x-p.x)<.72&&Math.abs(p.y-(onPlatform(e.x)?.y??0))<1.6&&p.attackLeft<=0)hurt();}
 WE_GEMS.forEach((g,i)=>{if(!p.gems.has(i)&&Math.hypot(p.x-g.x,p.y+1.35-g.y)<1.9)p.gems.add(i)});
 if(p.x>104.5&&p.onGround)finish();hud.textContent=`01 · OVEST–EST   ♥ ${p.hp}   ◆ ${p.gems.size}/6   ${Math.floor(p.x/105*100)}%`;
}
function stepNS(dt){const s=state;s.time+=dt;s.hurt=Math.max(0,s.hurt-dt);s.jump=Math.max(0,s.jump-dt);s.dir=keys.down&&!keys.up?'south':'north';const ahead=Number(keys.up)-Number(keys.down);
 s.vel=ahead*(ahead>0?7.8:3.8);s.d=clamp(s.d+s.vel*dt,0,166);s.lane=clamp(s.lane+(Number(keys.right)-Number(keys.left))*1.28*dt,-1.02,1.02);
 if(tap.jump){s.jump=.65;tap.jump=false}tap.attack=false;
 for(const [i,o] of NS_OBSTACLES.entries()){if(Math.abs(s.d-o.d)<1.15&&Math.abs(s.lane-o.lane)<.38&&s.jump<.04&&!s.hitObstacles.has(i)){s.hitObstacles.add(i);hurt()}}
 NS_GEMS.forEach((o,i)=>{if(Math.abs(s.d-o.d)<1.55&&Math.abs(s.lane-o.lane)<.47)s.gems.add(i)});
 if(s.d>92){s.rockTimer-=dt;if(s.rockTimer<=0){const lanes=[0,-.8,.85,-.35,.35];s.rocks.push({d:s.d+22,lane:lanes[(Math.floor(s.time/2.3))%5],life:5});s.rockTimer=3.0}}
 for(const r of s.rocks){r.d-=9*dt;r.life-=dt;if(Math.abs(s.d-r.d)<1.3&&Math.abs(r.lane-s.lane)<.4&&s.jump<.06){r.life=0;hurt()}}s.rocks=s.rocks.filter(r=>r.life>0&&r.d>s.d-5);
 if(s.d>=163.5)finish();hud.textContent=`02 · VERSO IL COLOSSO   ♥ ${s.hp}   ◆ ${s.gems.size}/7   ${Math.floor(s.d/164*100)}%`;
}
function sprite(asset,name,x,y,z,w,h,flip=false,opacity=1,fixed=false,lean=0){renderer.addSprite(asset,name,x,y,z,w,h,flip,opacity,fixed,lean)}
function cameraUpdate(dt){if(!state)return;const p=state;
 const jumpTilt=p.mode==='ns'&&p.jump>.02?Math.sin((.65-p.jump)/.65*Math.PI)*.34:0;
  const dest=p.mode==='we'?{eye:[p.x-1.8,6.8+p.y*.43,21.5+Math.abs(p.vx||0)*.20],target:[p.x+(p.face||1)*3.1,2.1+p.y*.75,0],fov:51+Math.abs(p.vx||0)*.12}:
 {eye:[p.lane*.7,5.4+jumpTilt+Math.max(0,p.d-110)*.03,14-p.d],target:[p.lane*.28,1.85+Math.max(0,p.d-110)*.065,-23-p.d],fov:56+Math.min(9,p.d/22)};
 const a=1-Math.exp(-dt*3.8);for(let i=0;i<3;i++){camera.eye[i]+=(dest.eye[i]-camera.eye[i])*a;camera.target[i]+=(dest.target[i]-camera.target[i])*a}camera.fov+=(dest.fov-camera.fov)*a;
 shake*=Math.exp(-dt*10);const q=Math.sin(clock*65)*shake;
 renderer.setCamera([camera.eye[0]+q,camera.eye[1]+q*.3,camera.eye[2]],[...camera.target],camera.fov);
 if(p.mode==='we')stage.style.backgroundPosition=`${50-(p.x%50)*.2}% center`;
}
function renderWE(){const p=state,world=worlds.we;for(const card of world.cards){if(Math.abs(card.x-p.x)>40)continue;if(card.gemi!==undefined&&p.gems.has(card.gemi))continue;sprite('props',card.name,card.x,card.y+(card.gemi!==undefined?.2*Math.sin(clock*3+card.gemi):0),card.z,card.w,card.h,false,1,card.name==='grass-long')}
 for(const e of p.enemies){if(!e.alive)continue;const y=onPlatform(e.x)?.y||0;sprite('props','critter',e.x,y,e.z||0.5,2.35,1.95,e.dir<0)}
 const pose=characterPose;
 renderer.addShadow(p.x,onPlatform(p.x)?.y??0,p.z+.05,pose.shadowWidth,1.15,pose.shadowOpacity);
 sprite('heroes',pose.frame,p.x,p.y+pose.lift,p.z+.05,pose.width,pose.height,p.face<0,pose.opacity,false,pose.lean);
}
function renderNS(){const p=state,world=worlds.ns;for(const card of world.cards){if(card.gemi!==undefined&&p.gems.has(card.gemi))continue;sprite('props',card.name,card.x,card.y+(.17*Math.sin(clock*3)),card.z,card.w,card.h,false,1,card.name==='grass-long')}
 // The colossus is an illustrated sprite on a physical 3D dais, growing by real perspective.
 sprite('colossus','full',0,1.2,-173,19.5,26.4);
 for(const [i,o] of NS_OBSTACLES.entries()){if(Math.abs(o.d-p.d)>40)continue;sprite('props',i%3===0?'stone-pillar':'stone-carved',o.lane*2.5,0,-o.d,1.8,2.1)}
 for(let i=0;i<3;i++){let d=45+i*42;if(d<p.d-10)continue;sprite('props','critter',(i%2?1:-1)*2.5,0,-d,2.2,1.85,!!(i%2))}
 for(const r of p.rocks)sprite('boulder','full',r.lane*2.5,0,-r.d,2.35,2.35);
 const pose=characterPose;
 renderer.addShadow(p.lane*2.5,0,-p.d,pose.shadowWidth,1.05,pose.shadowOpacity);
 sprite('heroes',pose.frame,p.lane*2.5,.12+pose.lift,-p.d,pose.width,pose.height,false,pose.opacity,false,pose.lean);
}
function loop(ts){const dt=Math.min(.042,last?(ts-last)/1000:0);last=ts;clock+=dt;if(!paused){if(mode==='we')stepWE(dt);else stepNS(dt);if(state){state.groundY=mode==='we'?(onPlatform(state.x)?.y??0):0;characterPose=animateCharacter(characterAnimator,state,dt,keys)}}if(state){cameraUpdate(dt);if(mode==='we')renderWE();else renderNS();renderer.render(mode)}requestAnimationFrame(loop)}
async function init(){try{renderer=new Renderer(canvas);document.querySelector('#status').textContent='Caricamento degli sprite...';await renderer.load();worlds={we:buildWE(),ns:buildNS()};for(const key of ['we','ns'])renderer.addStatic(key,worlds[key].mesh);ready=true;status.textContent=renderer.software?'Pronto · prospettiva 3D (compatibilità Canvas)':'Pronto · WebGL2 3D + sprite';document.querySelectorAll('#startWE,#startNS').forEach(x=>x.disabled=false);showMenu();requestAnimationFrame(loop);}catch(e){console.error(e);status.textContent='Impossibile avviare il 3D: '+e.message;msg.textContent='Il dispositivo o il browser non supporta questa versione. Puoi usare la demo 2D dal link qui sotto.';document.querySelector('#fallback').hidden=false;}}
window.__dashHybrid={start:(name)=>start(name),getState:()=>state?{mode:state.mode,x:state.x,y:state.y,d:state.d,lane:state.lane,hp:state.hp,gems:state.gems.size,won:state.won,paused,camera:{...camera},backend:renderer?.software?'software':'webgl2',characterFrame:characterPose?.frame,characterRatio:characterPose?+(characterPose.width/characterPose.height).toFixed(3):null,ready}: {ready,mode,backend:renderer?.software?'software':'webgl2'},press:(key,down)=>{keys[key]=!!down;if(down&&(key==='jump'||key==='attack'))tap[key]=true},isReady:()=>ready};
init();
