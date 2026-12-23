import {makeCharacterAnimator,animateCharacter} from './character.mjs';
const canvas=document.querySelector('#character'),g=canvas.getContext('2d');
const atlas=new Image();atlas.src='./assets/hero-ink.png';
const crops=[[60,47,196,246],[46,54,209,246],[44,55,211,246],[53,26,203,246],[20,69,236,246],[42,51,213,246],[62,14,193,246],[60,14,196,246],[61,14,195,246],[61,14,195,246],[57,14,199,246],[57,14,198,246],[58,14,198,246],[55,14,201,246]];
const frames=['side-idle','side-run-a','side-run-b','side-jump','side-attack','side-hurt',...Array.from({length:4},(_,i)=>'north-'+i),...Array.from({length:4},(_,i)=>'south-'+i)];
let mode='we',running=false,rig=makeCharacterAnimator('we'),action='',actionTime=0,last=0,clock=0,anim=null;
const speed=document.querySelector('#speed');
function cropFor(frame){const i=frames.indexOf(frame),[x,y,r,b]=crops[i];return [i%4*256+x,Math.floor(i/4)*256+y,r-x,b-y]}
function choice(){document.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.mode===mode)));}
document.querySelectorAll('[data-mode]').forEach(x=>x.onclick=()=>{mode=x.dataset.mode;rig=makeCharacterAnimator(mode==='we'?'we':'ns');action='';actionTime=0;choice();});
document.querySelectorAll('[data-action]').forEach(x=>x.onclick=()=>{const k=x.dataset.action;if(k==='run'){running=!running;x.setAttribute('aria-pressed',String(running))}else if(k==='show'){const all=document.querySelector('#all');all.style.display=all.style.display==='grid'?'none':'grid';if(all.children.length===0)for(let i=0;i<frames.length;i++){const c=document.createElement('canvas');c.width=180;c.height=180;const cx=c.getContext('2d');cx.drawImage(atlas,...cropFor(frames[i]),0,0,180,180);all.append(c)}}else{action=k;actionTime=k==='hurt'?.65:k==='jump'?.65:.33;}});
function render(ts){const dt=Math.min(.05,last?(ts-last)/1000:0);last=ts;clock+=dt;actionTime=Math.max(0,actionTime-dt);
 const move=running?+speed.value:0;
 let s;
 if(mode==='we'){s={vx:move,vy:action==='jump'&&actionTime>0?7:0,y:action==='jump'&&actionTime>0?1:0,groundY:0,onGround:!(action==='jump'&&actionTime>0),hurt:action==='hurt'?actionTime:0,attackLeft:action==='attack'?actionTime:0};}
 else{s={vel:move,dir:mode,jump:action==='jump'?actionTime:0,hurt:action==='hurt'?actionTime:0};}
 if(actionTime<=0)action='';anim=animateCharacter(rig,s,dt,{right:false,left:false});
 g.clearRect(0,0,800,470);g.fillStyle='#d5dfb9';g.fillRect(0,0,800,322);
 // The lab uses a neutral stage so no new setting can be confused with approved level art.
 g.fillStyle='#b79873';g.fillRect(0,322,800,148);
 g.strokeStyle='#694c3b';g.lineWidth=7;g.beginPath();g.moveTo(0,323);g.lineTo(800,323);g.stroke();
 g.save();g.fillStyle='#4b433441';g.beginPath();g.ellipse(400,326,75*anim.shadowOpacity,10,0,0,Math.PI*2);g.fill();g.restore();
 if(atlas.complete&&atlas.naturalWidth){const h=anim.height*69,w=anim.width*69;const x=400-w/2,y=324-h-anim.lift*69;g.save();g.translate(400,324-anim.lift*69);g.rotate(-anim.lean);g.globalAlpha=anim.opacity;g.drawImage(atlas,...cropFor(anim.frame),-w/2,-h,w,h);g.restore();}
 document.querySelector('#frameName').textContent=anim.frame;
 document.querySelector('#stats').textContent=`Sprite: ${anim.frame} · rapporto ${ (anim.width/anim.height).toFixed(2)} · ombra ${(anim.shadowOpacity*100)|0}% · pose dal kit approvato`;
 requestAnimationFrame(render);
}
atlas.decode().then(()=>requestAnimationFrame(render)).catch(()=>document.querySelector('#stats').textContent='Impossibile caricare lo sprite PNG');
