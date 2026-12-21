import {ART, drawSprite, drawProp, drawBackground} from './render.mjs';
const canvas=document.querySelector('#game'),g=canvas.getContext('2d');
const overlay=document.querySelector('#overlay'),title=document.querySelector('#title'),message=document.querySelector('#message'),hud=document.querySelector('#hud'),toast=document.querySelector('#toast');
const inputs={left:false,right:false,up:false,down:false,jump:false,attack:false};
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const WE_GROUND=[{x:0,y:458,w:760},{x:875,y:462,w:590},{x:1590,y:424,w:620},{x:2330,y:466,w:680},{x:3145,y:431,w:620},{x:3885,y:454,w:915}];
const WE_LEDGE=[{x:495,y:333,w:190},{x:1090,y:339,w:210},{x:1780,y:291,w:220},{x:2700,y:339,w:205},{x:3515,y:301,w:210},{x:4170,y:339,w:210}];
const WE_PLATFORMS=[...WE_GROUND,...WE_LEDGE];
const WE_SHARDS=[{x:600,y:285},{x:1030,y:413},{x:1865,y:245},{x:2440,y:412},{x:3570,y:257},{x:4350,y:412}];
const WE_ENEMIES=[{x:1120,min:1050,max:1370,y:462},{x:1940,min:1810,max:2090,y:424},{x:2820,min:2730,max:2960,y:466},{x:3490,min:3350,max:3730,y:431},{x:4350,min:4200,max:4610,y:454}];
const NS_BLOCKS=[{z:420,lane:0},{z:780,lane:-1},{z:1080,lane:1},{z:1370,lane:0},{z:1690,lane:-1},{z:2030,lane:1},{z:2390,lane:0},{z:2740,lane:1},{z:3120,lane:-1},{z:3540,lane:0}];
const NS_SHARDS=[{z:285,lane:1},{z:650,lane:0},{z:960,lane:-1},{z:1510,lane:1},{z:2220,lane:-1},{z:2950,lane:0},{z:3650,lane:1}];
const WEP={len:4800,goal:4600};const NSP={len:3950,goal:3820};
let game={mode:'menu',status:'menu'},keysConsumed={jump:false,attack:false},last=0,tick=0,W=960,H=540,cam=0;
function makeWE(){return {mode:'we',status:'playing',x:140,y:390,w:44,h:68,vx:0,vy:0,face:1,onGround:false,coyote:0,jumpBuffer:0,attackLeft:0,hurtLeft:0,hp:3,gems:new Set(),enemies:WE_ENEMIES.map(e=>({...e,alive:true,dir:1})),checkpoint:140,gateOpen:false,won:false}};
function makeNS(){return {mode:'ns',status:'playing',laneX:0,z:100,vel:0,dir:'north',hp:3,hitLeft:0,jumpLeft:0,stunned:0,gems:new Set(),boulderZ:-240,checkpoint:100,won:false}};
function resize(){const portrait=matchMedia('(orientation:portrait)').matches; W=portrait?600:960;H=portrait?960:540; canvas.width=W;canvas.height=H;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';}
addEventListener('resize',resize);resize();
function clearInputs(){for(const k in inputs)inputs[k]=false;for(const btn of document.querySelectorAll('.control'))btn.classList.remove('pressed');}
function showMenu(heading='Dash Dingo · Le rovine',desc='Scegli una direzione. Frecce o WASD, spazio per saltare e X per colpire.',ended=false){clearInputs();game.status='menu';overlay.hidden=false;title.textContent=heading;message.textContent=desc; document.querySelector('#startWE').innerHTML='01 · Ovest → Est <small>Platform 2D: rovine, salti e gemme</small>'; document.querySelector('#startNS').innerHTML='02 · Sud → Nord <small>Corsa verso l’alto: fuggi dal masso</small>';hud.textContent='Dash Dingo · Due direzioni';toast.textContent='';}
function start(mode){game=mode==='we'?makeWE():makeNS();tick=0;cam=0;overlay.hidden=true;clearInputs();game.status='playing';last=performance.now();}
document.querySelector('#startWE').onclick=()=>start('we');document.querySelector('#startNS').onclick=()=>start('ns');document.querySelector('#menubtn').onclick=()=>showMenu();
const keyMap={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',Space:'jump',KeyX:'attack'};
addEventListener('keydown',e=>{if(e.code==='Escape'){showMenu();return}const k=keyMap[e.code];if(k){e.preventDefault();if(!e.repeat||k!=='jump'&&k!=='attack')inputs[k]=true}});
addEventListener('keyup',e=>{const k=keyMap[e.code];if(k){e.preventDefault();inputs[k]=false}});
addEventListener('blur',()=>clearInputs());
for(const b of document.querySelectorAll('[data-key]')){const k=b.dataset.key;b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);inputs[k]=true;b.classList.add('pressed')});for(const ev of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(ev,()=>{inputs[k]=false;b.classList.remove('pressed')})}
function rectHit(a,b){return a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y}
function winner(){const mode=game.mode;game.status='won';showMenu('Livello completato! ✦',mode==='we'?'Hai attraversato il portone e le rovine. Ora prova la fuga Sud → Nord.':'Hai raggiunto il santuario prima che il masso ti travolgesse!');game.mode=mode;}
function lose(){const mode=game.mode;game.status='lost';showMenu('Riprova l’avventura',mode==='we'?'Le rovine nascondono altri pericoli. Scegli un livello per ripartire.':'Il masso ti ha raggiunto! Tieni premuto ▲ per correre verso nord e spostati per evitare gli ostacoli.');game.mode=mode;}
function hitWE(gm){if(gm.hurtLeft>0||gm.status!=='playing')return;gm.hp--;gm.hurtLeft=1.2;gm.vy=-290;if(gm.hp<=0){lose();return}gm.x=gm.checkpoint;gm.y=370;gm.vx=0;gm.vy=0;}
function updateWE(dt){const s=game;s.hurtLeft=Math.max(0,s.hurtLeft-dt);s.attackLeft=Math.max(0,s.attackLeft-dt);s.coyote=Math.max(0,s.coyote-dt);s.jumpBuffer=Math.max(0,s.jumpBuffer-dt);if(inputs.jump&&!keysConsumed.jump){s.jumpBuffer=.13;keysConsumed.jump=true}else if(!inputs.jump)keysConsumed.jump=false;
 s.vx=(Number(inputs.right)-Number(inputs.left))*300;if(s.vx)s.face=Math.sign(s.vx);
 if(s.jumpBuffer>0&&(s.onGround||s.coyote>0)){s.vy=-710;s.onGround=false;s.coyote=0;s.jumpBuffer=0;}
 s.x=clamp(s.x+s.vx*dt,0,WEP.len-s.w);let before=s.y+s.h;s.vy=Math.min(1050,s.vy+1780*dt);s.y+=s.vy*dt;let grounded=false;
 for(const a of WE_PLATFORMS){if(s.vy>=0&&before<=a.y+9&&s.y+s.h>=a.y&&s.x+s.w>a.x+8&&s.x<a.x+a.w-8){s.y=a.y-s.h;s.vy=0;grounded=true;break}}
 if(s.onGround&&!grounded)s.coyote=.10;s.onGround=grounded;
 if(inputs.attack&&!keysConsumed.attack){s.attackLeft=.24;keysConsumed.attack=true;const hit={x:s.face>0?s.x+s.w:s.x-67,y:s.y+8,w:67,h:49};for(const e of s.enemies){if(e.alive&&rectHit(hit,{x:e.x-25,y:e.y-55,w:55,h:55}))e.alive=false}}else if(!inputs.attack)keysConsumed.attack=false;
 for(const e of s.enemies){if(!e.alive)continue;e.x+=e.dir*63*dt;if(e.x>e.max){e.dir=-1;e.x=e.max}if(e.x<e.min){e.dir=1;e.x=e.min}if(rectHit({x:s.x+8,y:s.y+14,w:s.w-15,h:s.h-18},{x:e.x-18,y:e.y-50,w:42,h:47}))hitWE(s)}
 WE_SHARDS.forEach((v,i)=>{if(!s.gems.has(i)&&Math.hypot((s.x+22)-v.x,(s.y+25)-v.y)<48)s.gems.add(i)});
 if(s.x>2220&&s.onGround)s.checkpoint=2390;if(s.y>H+500)hitWE(s);
 if(s.x>WEP.goal&&s.onGround)winner();cam=clamp(s.x-W*.28,0,WEP.len-W);
 hud.textContent=`01 · OVEST → EST  ♥ ${s.hp}  ◆ ${s.gems.size}/${WE_SHARDS.length}`;
}
function nsLocation(s,z,lane){const dy=(z-s.z);return {x:W*.5+lane*(W*.19),y:H*.60-dy*.68,scale:clamp(1-dy/900,.35,1.36)}}
function hitNS(s){if(s.hitLeft>0)return;s.hp--;s.hitLeft=1.1;s.stunned=.26;s.z=Math.max(40,s.z-34);if(s.hp<=0)lose()}
function updateNS(dt){const s=game; s.hitLeft=Math.max(0,s.hitLeft-dt);s.jumpLeft=Math.max(0,s.jumpLeft-dt);s.stunned=Math.max(0,s.stunned-dt);
 const moving=Number(inputs.up)-Number(inputs.down);s.dir=moving<0?'south':'north';s.vel=moving?s.stunned>0?105:moving>0?270:-145:0;s.z=clamp(s.z+s.vel*dt,0,NSP.len);
 const strafe=Number(inputs.right)-Number(inputs.left);s.laneX=clamp(s.laneX+strafe*1.7*dt,-1.12,1.12);
 if(inputs.jump&&!keysConsumed.jump){s.jumpLeft=.43;keysConsumed.jump=true}else if(!inputs.jump)keysConsumed.jump=false;
 s.boulderZ+=(!moving?125: moving<0?215:215)*dt;
 for(const [i,o] of NS_BLOCKS.entries()){if(Math.abs(o.z-s.z)<34&&Math.abs(o.lane-s.laneX)<.46&&s.jumpLeft<=0)hitNS(s)}
 for(const [i,v] of NS_SHARDS.entries()){if(Math.abs(v.z-s.z)<48&&Math.abs(v.lane-s.laneX)<.55)s.gems.add(i)}
 if(s.z-s.boulderZ<90){lose();return}
 if(s.z>=NSP.goal)winner();
 hud.textContent=`02 · SUD → NORD  ♥ ${s.hp}  ◆ ${s.gems.size}/${NS_SHARDS.length}  •  ${Math.floor(s.z/NSP.goal*100)}%`;
}
function drawLayer(mode,offset=0){drawBackground(g,mode,W,H,offset)}
function renderWE(){const s=game;drawLayer('we',cam);g.save();g.translate(-cam,0);
 const first=cam-200,last=cam+W+220;for(const a of WE_PLATFORMS){if(a.x+a.w<first||a.x>last)continue;
 const isBig=a.h>35;const count=Math.ceil(a.w/190);for(let n=0;n<count;n++){let px=a.x+n*190,w=Math.min(195,a.x+a.w-px);drawProp(g,isBig?'grass-tall':'grass-long',px,a.y-16,w,isBig?115:70)} }
 for(const x of [180,920,1480,2200,2530,3160,3760,4280,4750]){if(x<first||x>last)continue;drawProp(g,'plant',x-24,375,130,80)}
 for(const x of [125,2070,3200,4510]){if(x<first||x>last)continue;drawProp(g,'totem-small',x,290,95,160)}
 drawProp(g,'gate-frame',58,230,285,240);drawProp(g,'gate-door',132,292,130,178);
 for(const [i,v] of WE_SHARDS.entries()){if(s.gems.has(i)||v.x<first||v.x>last)continue; const bob=Math.sin(tick*4+i)*4;drawProp(g,'gem',v.x-23,v.y-37+bob,50,53)}
 for(const e of s.enemies){if(!e.alive||e.x<first||e.x>last)continue;drawProp(g,'critter',e.x-28,e.y-64,87,68,e.dir<0)}
 drawProp(g,'torch',WEP.goal-35,280,70,152);
 if(!(s.hurtLeft>0&&Math.floor(tick*14)%2===0)){
 const action=s.attackLeft>0?'side-attack':!s.onGround?'side-jump':Math.abs(s.vx)>5?(Math.floor(tick*11)%2===0?'side-run-a':'side-run-b'):'side-idle';
 drawSprite(g,action,s.x-23,s.y-23,91,96,s.face<0);
 }
 g.restore();
 if(s.x<315){g.font=`bold ${W<700?19:22}px system-ui`;g.fillStyle='#ffe9b0';g.strokeStyle='#21231e';g.lineWidth=4;g.strokeText('Esplora le rovine →',Math.max(14,W*.1),H*.21);g.fillText('Esplora le rovine →',Math.max(14,W*.1),H*.21)}
}
function renderNS(){const s=game;drawLayer('ns',s.z);
 const C=W/2,road=W*.34;g.save();g.globalAlpha=.57;g.fillStyle='#8c7655';g.beginPath();g.moveTo(C-road*.45,0);g.lineTo(C+road*.45,0);g.lineTo(C+road*1.35,H);g.lineTo(C-road*1.35,H);g.closePath();g.fill();g.restore();
 // Actual art assets define the route; geometric shapes only establish its collision-free perspective.
 const roadTiles=[];for(let z=Math.floor((s.z-600)/170)*170;z<s.z+950;z+=170){const loc=nsLocation(s,z,0);if(loc.y<-140||loc.y>H+160)continue;roadTiles.push({z,loc});}
 roadTiles.sort((a,b)=>a.loc.y-b.loc.y);for(const {loc,z} of roadTiles){const width=clamp(loc.scale*310,120,500);drawProp(g,'stone-carved',loc.x-width*.5,loc.y-45*loc.scale,width,100*loc.scale)}
 for(let z=Math.floor((s.z-600)/400)*400;z<s.z+1000;z+=400){let loc=nsLocation(s,z,-1.55),loc2=nsLocation(s,z,1.55);if(loc.y>-100&&loc.y<H+100){drawProp(g,'stone-pillar',loc.x-40,loc.y-120,76,125);drawProp(g,'plant',loc2.x-30,loc2.y-45,135,90)}}
 const scenery=[];
 for(const [i,o] of NS_BLOCKS.entries()){let p=nsLocation(s,o.z,o.lane);if(p.y>-90&&p.y<H+100)scenery.push({y:p.y,draw:()=>drawProp(g,i%2?'stair-medium':'totem-small',p.x-44*p.scale,p.y-48*p.scale,88*p.scale,93*p.scale)})}
 for(const [i,o] of NS_SHARDS.entries()){if(s.gems.has(i))continue;let p=nsLocation(s,o.z,o.lane);if(p.y>-90&&p.y<H+100)scenery.push({y:p.y,draw:()=>drawProp(g,'gem',p.x-22*p.scale,p.y-27*p.scale,44*p.scale,54*p.scale)})}
 const b=nsLocation(s,s.boulderZ,0);if(b.y>-130&&b.y<H+170)scenery.push({y:b.y,draw:()=>{const r=clamp(b.scale*155,90,240);g.save();g.translate(b.x,b.y);g.rotate(tick*1.55);g.drawImage(ART.boulder,-r/2,-r/2,r,r);g.restore()}});
 const personY=H*.60;scenery.push({y:personY,draw:()=>{if(!(s.hitLeft>0&&Math.floor(tick*14)%2===0)){
 let name=s.dir==='south'?'south-'+(Math.floor(tick*9)%4):'north-'+(Math.floor(tick*9)%4);
 const walking=Math.abs(s.vel)>0; if(!walking)name=(s.dir==='north'?'north-0':'south-0');
 const bob=walking?Math.abs(Math.sin(tick*9))*5:0;
 drawSprite(g,name,C+s.laneX*road*.76-49,personY-78-bob-s.jumpLeft*50,98,105,false);
 }}});
 scenery.sort((a,b)=>a.y-b.y).forEach(o=>o.draw());
 if(s.z<190){g.fillStyle='#fff4c4';g.strokeStyle='#312824';g.lineWidth=4;g.font=`bold ${W<700?18:22}px system-ui`;g.strokeText('▲ Scappa dal masso!',18,H*.28);g.fillText('▲ Scappa dal masso!',18,H*.28)}
}
function render(){g.clearRect(0,0,W,H);if(game.status==='menu'&&!game.mode?.startsWith('we')&&!game.mode?.startsWith('ns')){drawLayer('we',0);return}if(game.mode==='we')renderWE();else renderNS();}
let renderError=false;function loop(ts){const dt=Math.min(.034,last?(ts-last)/1000:0);last=ts;tick+=dt;
 if(game.status==='playing'){if(game.mode==='we')updateWE(dt);else updateNS(dt)}
 try{render()}catch(e){if(!renderError){console.error(e);renderError=true;toast.textContent='Errore grafico: ricarica la pagina.'}}
 requestAnimationFrame(loop)}
ART.ready.then(()=>{render();requestAnimationFrame(loop);showMenu()}).catch(e=>{toast.textContent='Impossibile caricare le immagini';console.error(e)});
window.__dashTest={start,getState:()=>JSON.parse(JSON.stringify({mode:game.mode,status:game.status,x:game.x,z:game.z,gemCount:game.gems?.size,hp:game.hp,boulderZ:game.boulderZ})),input:(key,v)=>inputs[key]=v,artReady:()=>ART.ready};
