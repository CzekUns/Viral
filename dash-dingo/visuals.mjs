// Procedural animation and hit feedback; original artwork, no external assets.
export function animateDingo(g,p,t){
 const run=Math.min(1,Math.abs(p.vx)/270),step=Math.sin(t*16)*run;
 g.save();g.translate(p.x+16,p.y+46);g.scale(p.face,1);
 const jumping=!p.ground,attacking=p.attack>0;
 g.strokeStyle='#263f49';g.lineWidth=7;g.lineCap='round';
 g.beginPath();g.moveTo(-7,-12);g.lineTo(-8+step*6,jumping?2:1+step*5);g.moveTo(7,-12);g.lineTo(8-step*6,jumping?-1:1-step*5);g.stroke();
 // Tail and explorer jacket
 g.fillStyle='#b77848';g.beginPath();g.moveTo(-12,-25);g.quadraticCurveTo(-31,-39,-28,-14);g.lineTo(-11,-15);g.fill();
 g.save();g.rotate(jumping?-.12:step*.055);
 g.fillStyle='#315b61';g.fillRect(-13,-31,26,23);
 g.fillStyle='#e3b574';g.fillRect(-4,-30,8,19);
 g.fillStyle='#bd8150';g.beginPath();g.ellipse(0,-40,18,17,0,0,Math.PI*2);g.fill();
 g.beginPath();g.moveTo(-15,-46);g.lineTo(-14,-63);g.lineTo(-2,-49);g.moveTo(5,-49);g.lineTo(16,-63);g.lineTo(15,-45);g.fill();
 g.fillStyle='#fff3d4';g.beginPath();g.ellipse(11,-35,12,7,0,0,Math.PI*2);g.fill();
 g.fillStyle='#273139';g.fillRect(6,-44,4,4);g.fillRect(18,-36,5,4);
 g.fillStyle='#d5b17d';g.fillRect(-19,-54,38,7);g.fillRect(-12,-60,24,8);
 g.strokeStyle='#a76c47';g.lineWidth=6;g.beginPath();g.moveTo(12,-25);g.lineTo(attacking?31:18,attacking?-26:-13);g.stroke();
 g.restore();g.restore();
}
export function addBurst(list,x,y,color='#ffe1a0',count=9){
 for(let i=0;i<count;i++){const a=i*Math.PI*2/count;list.push({x,y,vx:Math.cos(a)*(60+i%3*35),vy:Math.sin(a)*(60+i%3*35)-40,life:.45,color})}
}
export function updateBursts(list,dt){for(const p of list){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=260*dt;p.life-=dt}for(let i=list.length-1;i>=0;i--)if(list[i].life<=0)list.splice(i,1)}
export function drawBursts(g,list){for(const p of list){g.globalAlpha=Math.min(1,p.life*2.5);g.fillStyle=p.color;g.fillRect(p.x-3,p.y-3,6,6)}g.globalAlpha=1}
