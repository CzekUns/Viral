// Hand-illustrated PNG assets are the primary rendering path.
// Canvas primitives only remain as fallbacks while files load.
const load=(url)=>{const img=new Image();img.decoding='async';img.src=url;return img};
const romanSite=load('./assets/roma-excavation-bg.webp');
const explorer=load('./assets/dash-explorer-raster.png');
const masonry=load('./assets/ruins-platform-tile.webp');
const usable=(img)=>img.complete&&img.naturalWidth>0;

export function drawRasterBackdrop(g,{pom=false,camX=0,vertical=false}={}){
 if(!usable(romanSite))return false;
 // Soft background movement: never move the backdrop at the speed of the player.
 const drift=vertical?0:(camX*.055)%105;
 g.save();
 g.drawImage(romanSite,-drift,-20,1080,608);
 if(pom){g.fillStyle='rgba(190,90,58,.17)';g.fillRect(0,0,960,540)}
 g.restore();
 return true;
}
export function drawRasterPlatform(g,a){
 if(!usable(masonry))return false;
 const cap=Math.min(24,a.h);
 // Painted top cap gives even thin platforms an illustrated edge.
 g.drawImage(masonry,0,18,420,74,a.x,a.y,a.w,cap);
 if(a.h>cap){
   g.drawImage(masonry,0,76,420,152,a.x,a.y+cap,a.w,a.h-cap);
 }
 return true;
}
export function drawRasterDingo(g,p,t){
 if(!usable(explorer))return false;
 g.save();
 g.translate(p.x+p.w/2,p.y+p.h);
 g.scale(p.face,1);
 const running=Math.abs(p.vx)>30;
 const bob=running?Math.abs(Math.sin(t*13))*2:Math.sin(t*3)*.65;
 const pitch=p.ground?Math.sin(t*13)*.025:(p.vy<0?-.14:.13);
 g.rotate(pitch);
 if(p.attack>0)g.scale(1.09,.98);
 // Preserve the character's recognizable silhouette and feet contact point.
 g.drawImage(explorer,-46,-83-bob,92,84);
 g.restore();
 return true;
}
