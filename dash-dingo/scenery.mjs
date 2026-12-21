// Original cartoon archaeology scenery. All landmarks are ruins, not inhabited ancient cities.
const stroke=(g,color='#58483f',w=4)=>{g.strokeStyle=color;g.lineWidth=w;g.lineJoin='round'};
function poly(g,pts,fill,line='#67564a',width=4){g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=fill;g.fill();stroke(g,line,width);g.stroke()}
function arch(g,x,y,w,h,pom){
 const stone=pom?'#bc8b78':'#cdbb98',shadow=pom?'#865b55':'#8c826e';
 poly(g,[[x,y+h],[x,y+24],[x+17,y+14],[x+w-15,y+18],[x+w,y+32],[x+w,y+h]],stone);
 g.fillStyle=shadow;g.beginPath();g.moveTo(x+26,y+h);g.lineTo(x+26,y+80);g.quadraticCurveTo(x+w/2,y+5,x+w-26,y+80);g.lineTo(x+w-26,y+h);g.closePath();g.fill();
 stroke(g,'#5d554b',3);g.stroke();
 g.beginPath();g.moveTo(x+9,y+57);g.lineTo(x+w-9,y+62);g.moveTo(x+10,y+105);g.lineTo(x+31,y+110);g.moveTo(x+w-31,y+120);g.lineTo(x+w-9,y+113);g.stroke();
}
function column(g,x,y,h,pom){
 const stone=pom?'#d8a18c':'#ded0a9';
 poly(g,[[x-11,y],[x+33,y-7],[x+42,y+5],[x+35,y+13],[x+29,y+13],[x+24,y+h],[x-3,y+h],[x+2,y+15],[x-11,y+15]],stone);
 stroke(g,'#8e7969',3);g.beginPath();g.moveTo(x+9,y+22);g.lineTo(x+7,y+h-5);g.moveTo(x+21,y+21);g.lineTo(x+18,y+h-7);g.stroke();
 poly(g,[[x-15,y+h],[x+36,y+h],[x+40,y+h+14],[x-18,y+h+14]],'#aa9278');
}
function bush(g,x,y,s=1){g.save();g.translate(x,y);g.scale(s,s);stroke(g,'#315d42',3);for(let i=0;i<5;i++){g.beginPath();g.ellipse((i-2)*18,-(i%2)*14,27,24,0,0,Math.PI*2);g.fillStyle=i%2?'#4b9865':'#3e8657';g.fill();g.stroke()}g.restore()}
export function drawArchaeologyBackdrop(g,{pom=false,camX=0,camY=0,vertical=false}={}){
 const sky=g.createLinearGradient(0,0,0,540);sky.addColorStop(0,pom?'#f7ba92':'#78c7e9');sky.addColorStop(1,pom?'#f5d6b3':'#d7e9bc');g.fillStyle=sky;g.fillRect(0,0,960,540);
 // Vesuvius is a distant natural landmark, not an erupting historical scene.
 if(pom){poly(g,[[460,350],[660,150],[715,185],[760,158],[945,350]],'#b77e73','#a36b66',3);poly(g,[[638,187],[660,150],[715,185],[760,158],[784,204],[735,193],[710,215],[682,190]],'#cba69b','#a36b66',2)}
 else{poly(g,[[0,370],[190,248],[350,340],[510,230],[760,345],[960,285],[960,540],[0,540]],'#9ac4a3','#7caa8e',2)}
 poly(g,[[0,405],[180,360],[350,399],[510,360],[710,405],[960,353],[960,540],[0,540]],pom?'#a98a78':'#73a78b','#6d967e',2);
 // Repeating broken architecture follows the camera at a reduced parallax rate.
 const shift=vertical?0:(camX*.22)%640;
 for(let i=-1;i<4;i++){const x=i*640-shift;
  g.save();g.globalAlpha=.88;
  arch(g,x+90,282,150,185,pom);arch(g,x+248,299,125,170,pom);
  column(g,x+395,307,142,pom);
  poly(g,[[x+380,305],[x+440,305],[x+457,321],[x+408,329]],pom?'#c99a84':'#cbb794');
  poly(g,[[x+450,435],[x+516,422],[x+533,452],[x+462,468]],pom?'#b78072':'#b1a28a');
  bush(g,x+32,465,.8);bush(g,x+570,475,.7);g.restore();
 }
 // Excavation ropes, modern survey stakes and disturbed soil make the era clear.
 for(let i=0;i<5;i++){let x=i*250-((camX*.12)%250);stroke(g,'#78674e',3);g.beginPath();g.moveTo(x,480);g.lineTo(x,440);g.moveTo(x+150,480);g.lineTo(x+150,440);g.stroke();stroke(g,'#dfc99b',2);g.beginPath();g.moveTo(x,447);g.quadraticCurveTo(x+75,466,x+150,447);g.stroke()}
 // Near-camera dust flecks and distant broken stones.
 for(let i=0;i<19;i++){const x=(i*89+37)%960,y=388+(i*29)%130;g.fillStyle=i%3?'#d6b78a':'#e9d2a7';g.fillRect(x,y,4+i%4,2+i%3)}
}
export function drawRuinEnemy(g,e,pom=false){
 g.save();g.translate(e.x+15,e.y+15);g.scale(e.dir,1);stroke(g,'#463c39',2.8);
 // A small cave-dwelling scavenger, not a Roman soldier.
 g.fillStyle=pom?'#856d70':'#677b72';g.beginPath();g.ellipse(0,5,14,12,0,0,Math.PI*2);g.fill();g.stroke();
 poly(g,[[-11,-5],[-13,-19],[-2,-10],[8,-18],[11,-4]],pom?'#8f797c':'#789387','#463c39',2.5);
 g.fillStyle='#b9a489';g.beginPath();g.ellipse(5,1,10,7,0,0,Math.PI*2);g.fill();g.stroke();
 g.fillStyle='#fff5d5';g.beginPath();g.arc(4,-8,4,0,Math.PI*2);g.fill();g.fillStyle='#2d302c';g.beginPath();g.arc(5,-8,2,0,Math.PI*2);g.fill();
 stroke(g,'#514c40',3);g.beginPath();g.moveTo(-10,14);g.lineTo(-14,17);g.moveTo(8,15);g.lineTo(13,18);g.stroke();g.restore();
}
