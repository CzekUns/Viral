const FILES={heroes:'./assets/hero-atlas.png',props:'./assets/props-atlas.png',boulder:'./assets/boulder.png',we:'./assets/we-background.webp',ns:'./assets/ns-background.webp',colossus:'./assets/colossus.png'};
const HEROES=['side-idle','side-run-a','side-run-b','side-jump','side-attack','side-hurt',...Array.from({length:4},(_,i)=>'north-'+i),...Array.from({length:4},(_,i)=>'south-'+i)];
const PROPS=['gate-frame','gate-door','grass-long','grass-tall','grass-small','plant','totem-small','critter','gem','stair-short','stair-medium','stair-large','stone-carved','stone-pillar','torch'];
function loader(url){return new Promise((ok,fail)=>{let im=new Image();im.onload=()=>ok(im);im.onerror=()=>fail(new Error('Asset non trovato: '+url));im.src=url})}
const ART={ready:null};ART.ready=Promise.all(Object.entries(FILES).map(async([name,path])=>{ART[name]=await loader(path)}));export {ART};
const crop=(list,name,size)=>{const index=list.indexOf(name);if(index<0)throw new Error('Sprite mancante: '+name);return [(index%4)*size,Math.floor(index/4)*size,size,size]};
function blit(g,im,sx,sy,sw,sh,x,y,w,h,flip=false){if(flip){g.save();g.translate(x+w,0);g.scale(-1,1);g.drawImage(im,sx,sy,sw,sh,0,y,w,h);g.restore()}else g.drawImage(im,sx,sy,sw,sh,x,y,w,h)}
export function drawSprite(g,name,x,y,w,h,flip=false){const [sx,sy,sw,sh]=crop(HEROES,name,256);blit(g,ART.heroes,sx,sy,sw,sh,x,y,w,h,flip)}
export function drawProp(g,name,x,y,w,h,flip=false){const [sx,sy,sw,sh]=crop(PROPS,name,320);blit(g,ART.props,sx,sy,sw,sh,x,y,w,h,flip)}
export function drawBackground(g,mode,W,H,shift=0){const img=mode==='ns'?ART.ns:ART.we;const iw=img.width,ih=img.height,scale=Math.max(W/iw,H/ih);const sw=W/scale,sh=H/scale;const xx=mode==='we'?Math.min(iw-sw,Math.max(0,(shift*.045)%Math.max(1,iw-sw))):0;let sx=Math.max(0,xx),sy=0;
 g.drawImage(img,sx,sy,Math.min(sw,iw),Math.min(sh,ih),0,0,W,H);
 if(mode==='ns'){g.fillStyle='#27613f26';g.fillRect(0,0,W,H)}}
