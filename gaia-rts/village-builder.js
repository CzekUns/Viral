/* Gaia RTS: empty player-founded villages, never a city overlaid on mountains.
 * Site geometry is grounded in the original GLB terrain. No structures until
 * the player chooses to build. Districts are 16 x 16, expanded edge-to-edge.
 */
import {evaluateBuildingFootprint} from './terrain-zoning.js';
import {canExpandCity,cityContains,cellFromWorld,CITY_TILE} from './city-builder.js';
import {snapVillageOrigin,villageCellWorld} from './world-grid.js?v=checker-grid-v3';
import {makeHouseSprite,safeHouseStyle,houseVariant,applyHouseTexture,HOUSE_FOOTPRINT,houseSpriteWidth} from './house-sprites.js?v=blackmage-atlas-v1';

export const VILLAGE_TILES=16;
export const VILLAGE_COSTS=Object.freeze({
 house:20,warehouse:40,barracks:100,expansion:120,lumber:80,mine:80
});
export const VILLAGE_FOOTPRINTS=Object.freeze({
 house:{w:HOUSE_FOOTPRINT,h:HOUSE_FOOTPRINT},warehouse:{w:5,h:4},barracks:{w:6,h:5}
});
const key=(x,z)=>x+':'+z;
const sampleCoords=(n,size=16)=>{
 const arr=[];for(let i=0;i<n;i++)arr.push((i+.5)*size/n);
 return arr;
};
export function validateVillageSite(center,getGround,terrainAt,{tiles=VILLAGE_TILES,tile=CITY_TILE}={}){
 if(!center||![center.x,center.z].every(Number.isFinite))
  return {ok:false,reason:'Posizione non valida'};
 const origin=snapVillageOrigin(center,tiles,tile);
 const n=tiles*tiles,mask=new Uint8Array(n),heights=new Float32Array(n);
 const corners=new Float32Array(n*4);heights.fill(NaN);corners.fill(NaN);
 // Surface must actually exist at every corner of each owned cell.
 // Otherwise the mesh appears suspended across ravines or hidden in hills.
 for(let z=0;z<tiles;z++)for(let x=0;x<tiles;x++){
  const px=origin.x+x*tile,pz=origin.z+z*tile,i=z*tiles+x;
  const centerX=px+tile*.5,centerZ=pz+tile*.5;
  const zone=terrainAt(centerX,centerZ),middle=getGround(centerX,centerZ);
  if(!zone?.buildable||!middle||!Number.isFinite(middle.y))continue;
  const eps=tile*.025;
  const probes=[[px+eps,pz+eps],[px+tile-eps,pz+eps],
   [px+eps,pz+tile-eps],[px+tile-eps,pz+tile-eps]];
  const ys=[middle.y];let allowed=true;
  for(let j=0;j<4;j++){
   const [xx,zz]=probes[j],surface=getGround(xx,zz),biome=terrainAt(xx,zz);
   if(!surface||!Number.isFinite(surface.y)||!biome?.buildable){allowed=false;break}
   ys.push(surface.y);corners[i*4+j]=surface.y;
  }
  if(!allowed||Math.max(...ys)-Math.min(...ys)>tile*.52)continue;
  mask[i]=1;heights[i]=middle.y;
 }
 // Choose a genuine 3x3 plot for the founding square, not just a single pixel.
 let seed=null,seedScore=Infinity;
 for(let z=0;z<=tiles-3;z++)for(let x=0;x<=tiles-3;x++){
  const levels=[];let valid=true;
  for(let dy=0;dy<3&&valid;dy++)for(let dx=0;dx<3;dx++){
   const k=(z+dy)*tiles+x+dx;
   if(!mask[k]){valid=false;break}
   levels.push(heights[k]);
  }
  if(!valid||Math.max(...levels)-Math.min(...levels)>.075)continue;
  const distance=Math.hypot(x+1.5-tiles/2,z+1.5-tiles/2);
  if(distance<seedScore){seed={x:x+1,z:z+1};seedScore=distance}
 }
 if(!seed)return {ok:false,reason:'Nessun gruppo continuo di 3×3 tile pianeggianti'};
 // Ignore disconnected islands: territorial plots must be reachable from
 // the actual founding square without crossing protected ground.
 const reachable=new Uint8Array(n),stack=[seed.z*tiles+seed.x];
 reachable[stack[0]]=1;
 while(stack.length){
  const i=stack.pop(),x=i%tiles,z=Math.floor(i/tiles);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const xx=x+dx,zz=z+dz;if(xx<0||zz<0||xx>=tiles||zz>=tiles)continue;
   const to=zz*tiles+xx;if(!mask[to]||reachable[to])continue;
   reachable[to]=1;stack.push(to);
  }
 }
 let validCount=0;
 for(let i=0;i<n;i++)if(!reachable[i])mask[i]=0;else validCount++;
 return {ok:true,origin,height:heights[seed.z*tiles+seed.x],
  mask,heights,corners,validCount,firstCell:seed};
}
export function createGaiaVillage({THREE,scene,center,getGround,terrainAt,name='Nuovo villaggio',preview=false,houseTextures=null,houseStyle='alexandria',tiles=VILLAGE_TILES}){
 let currentHouseStyle=safeHouseStyle(houseStyle);
 if(![16,32,48,64].includes(tiles))return {ok:false,reason:'Dimensione villaggio non valida'};
 const initial=validateVillageSite(center,getGround,terrainAt,{tiles});
 if(!initial.ok)return {ok:false,...initial};
 const {origin}=initial;
 const group=new THREE.Group();group.name=name;scene.add(group);
 const districts=[{x:0,z:0,w:tiles,h:tiles,mask:initial.mask,heights:initial.heights,corners:initial.corners}];
 const buildings=[],occupied=new Set(),resources=[];
 const material={
  field:new THREE.MeshStandardMaterial({color:'#7e9668',transparent:true,opacity:preview?.24:.45,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),
  ext:new THREE.MeshStandardMaterial({color:'#d5bc77',transparent:true,opacity:preview?.20:.36,depthWrite:false,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}),
  wall:new THREE.MeshStandardMaterial({color:'#d7c09b',roughness:.9}),
  roof:new THREE.MeshStandardMaterial({color:'#965d3d',roughness:1}),
  military:new THREE.MeshStandardMaterial({color:'#5b7894',roughness:.8}),
  wood:new THREE.MeshStandardMaterial({color:'#685137',roughness:1}),
  stone:new THREE.MeshStandardMaterial({color:'#829091',roughness:1})
 };
 const cloneFoot=(d)=>{
  // One draped mesh (not hundreds of draw calls), containing ONLY terrain-safe
  // individual squares. Protected forest, rock and mountain tiles stay visible.
  const vertices=[],indices=[];
  for(let tz=0;tz<d.h;tz++)for(let tx=0;tx<d.w;tx++){
   const local=tz*d.w+tx;
   if(!d.mask[local])continue;
   const x0=origin.x+(d.x+tx)*CITY_TILE,x1=x0+CITY_TILE;
   const z0=origin.z+(d.z+tz)*CITY_TILE,z1=z0+CITY_TILE;
   const k=local*4;
   const ys=[[x0,z0],[x1,z0],[x0,z1],[x1,z1]].map(([x,z],j)=>getGround(x,z)?.y??d.corners[k+j]);
   const i=vertices.length/3;
   vertices.push(x0,ys[0],z0,x1,ys[1],z0,x0,ys[2],z1,x1,ys[3],z1);
   indices.push(i,i+2,i+1,i+1,i+2,i+3);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,d.x===0&&d.z===0?material.field:material.ext);
  mesh.renderOrder=2;group.add(mesh);
  // The world lattice is visible through the tint. No elevated duplicate grid.
 };
 const worldPoint=(tx,tz)=>villageCellWorld(origin,tx,tz,CITY_TILE);
 districts[0].height=initial.height;cloneFoot(districts[0]);
 const floorAt=(x,z)=>{
  const c=cellFromWorld(x,z,origin);
  const d=districts.find(q=>c.x>=q.x&&c.x<q.x+q.w&&c.z>=q.z&&c.z<q.z+q.h);
  if(!d)return null;
  const ix=c.x-d.x,iz=c.z-d.z,k=iz*d.w+ix;
  return d.mask[k]?new THREE.Vector3(x,d.heights[k]+.03,z):null;
 };
 function safeBuild(type,x,z,w,h){
  if(!Number.isInteger(x)||!Number.isInteger(z))return false;
  for(let tz=z;tz<z+h;tz++)for(let tx=x;tx<x+w;tx++){
   if(occupied.has(key(tx,tz)))return false;
   const wp=worldPoint(tx,tz);
   if(!floorAt(wp.x,wp.z))return false;
  }
  // A building must rest on level ground even when different safe tile meshes
  // lie within the same planned village district.
  const levels=[];
  for(let dz=z;dz<z+h;dz++)for(let dx=x;dx<x+w;dx++){
   const wp=worldPoint(dx,dz);levels.push(floorAt(wp.x,wp.z).y);
  }
  return Math.max(...levels)-Math.min(...levels)<=.075;
 }
 function addBuilding(type,x,z){
  const {w,h}=VILLAGE_FOOTPRINTS[type]||{};
  if(!w||!safeBuild(type,x,z,w,h))return {ok:false,message:'Edificio fuori dal villaggio o terreno occupato'};
  const wp=worldPoint(x+(w-1)/2,z+(h-1)/2),floor=floorAt(wp.x,wp.z);
  if(!floor)return {ok:false,message:'Lotto senza piano edificabile'};
  const foundationHeights=[];
  for(let row=z;row<z+h;row++)for(let col=x;col<x+w;col++){
   const cell=worldPoint(col,row),p=floorAt(cell.x,cell.z);
   foundationHeights.push(p.y);
  }
  const buildingY=Math.max(...foundationHeights);
  const home=new THREE.Group(),ww=w*CITY_TILE*.86,dd=h*CITY_TILE*.86;
  // The sprite and its occupied footprint share the same 2×2 foundation.
  // Billboard depth is corrected in house-sprites.js without changing projection.
  const variantIndex=buildings.filter(b=>b.type==='house').length;
  const variant=houseVariant(currentHouseStyle,variantIndex,houseTextures);
  const houseSprite=(type==='house'&&houseTextures)?
   makeHouseSprite(THREE,houseTextures[variant],houseSpriteWidth(CITY_TILE,w)):null;
  if(houseSprite){
   houseSprite.position.y=0;
   home.add(houseSprite);
  }else{
   const bodyHeight=type==='barracks'?.27:type==='warehouse'?.19:.15;
   const body=new THREE.Mesh(new THREE.BoxGeometry(ww,bodyHeight,dd),
    type==='warehouse'?material.wood:material.wall);
   body.position.y=bodyHeight/2;home.add(body);
   const roof=new THREE.Mesh(new THREE.ConeGeometry(Math.max(ww,dd)*.7,bodyHeight*.75,4),
    type==='barracks'?material.military:material.roof);
   roof.rotation.y=Math.PI/4;roof.position.y=bodyHeight*1.23;home.add(roof);
  }
  home.position.set(wp.x,houseSprite?(getGround(wp.x,wp.z)?.y??buildingY-.03)+.001:buildingY+.007,wp.z);group.add(home);
  for(let tz=z;tz<z+h;tz++)for(let tx=x;tx<x+w;tx++)occupied.add(key(tx,tz));
  buildings.push({type,x,z,style:type==='house'?currentHouseStyle:null,variant,variantIndex,sprite:houseSprite});
  return {ok:true,message:type==='house'?'Casa costruita':type==='warehouse'?'Magazzino costruito':'Caserma costruita'};
 }
 function setHouseStyle(style){
  currentHouseStyle=safeHouseStyle(style);
  for(const building of buildings){
   if(building.type!=='house'||!building.sprite||!houseTextures)continue;
   building.variant=houseVariant(currentHouseStyle,building.variantIndex,houseTextures);
   applyHouseTexture(building.sprite,houseTextures[building.variant],houseSpriteWidth(CITY_TILE,HOUSE_FOOTPRINT));
   building.style=currentHouseStyle;
  }
 }
 function expandAt(world){
  const c=cellFromWorld(world.x,world.z,origin);
  const x=Math.floor(c.x/16)*16,z=Math.floor(c.z/16)*16;
  if(!canExpandCity(districts,x,z))return {ok:false,message:'Scegli un lotto 16×16 confinante'};
  const centerNew={x:origin.x+(x+8)*CITY_TILE,z:origin.z+(z+8)*CITY_TILE};
  const valid=validateVillageSite(centerNew,getGround,terrainAt);
  if(!valid.ok)return {ok:false,message:'Non edificabile: '+valid.reason};
  const d={x,z,w:16,h:16,mask:valid.mask,heights:valid.heights,corners:valid.corners};districts.push(d);cloneFoot(d);
  return {ok:true,message:'Nuovo lotto 16×16 acquistato'};
 }
 function resource(type,world){
  const terrain=terrainAt(world.x,world.z);
  if(cityContains(districts,cellFromWorld(world.x,world.z,origin).x,cellFromWorld(world.x,world.z,origin).z))
   return {ok:false,message:'Risorsa esterna: costruisci fuori dal villaggio'};
  if(type==='lumber'&&terrain.kind!=='foresta')
   return {ok:false,message:'La segheria richiede una foresta'};
  if(type==='mine'&&!['roccia','montagna'].includes(terrain.kind))
   return {ok:false,message:'La miniera richiede roccia o montagna'};
  if(resources.some(r=>Math.hypot(r.x-world.x,r.z-world.z)<.65))
   return {ok:false,message:'Risorsa già sfruttata in questa zona'};
  const ground=getGround(world.x,world.z);if(!ground)
   return {ok:false,message:'Terreno non disponibile'};
  const house=new THREE.Group();
  const box=new THREE.Mesh(new THREE.BoxGeometry(.35,.17,.25),
   type==='lumber'?material.wood:material.stone);
  box.position.y=.085;house.add(box);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(.24,.17,4),material.roof);
  roof.rotation.y=Math.PI/4;roof.position.y=.25;house.add(roof);
  house.position.set(world.x,ground.y+.01,world.z);group.add(house);
  resources.push({type,x:world.x,z:world.z});
  return {ok:true,message:type==='lumber'?'Segheria attiva':'Miniera attiva'};
 }
 function click(type,world){
  if(type==='expansion')return expandAt(world);
  if(type==='lumber'||type==='mine')return resource(type,world);
  const footprint=VILLAGE_FOOTPRINTS[type];
  if(!footprint)return {ok:false,message:'Tipo edificio sconosciuto'};
  const c=cellFromWorld(world.x,world.z,origin);
  return addBuilding(type,c.x-Math.floor(footprint.w/2),c.z-Math.floor(footprint.h/2));
 }
 function dispose(){
  scene.remove(group);
  group.traverse(o=>{
   o.geometry?.dispose?.();
   // Material disposal is performed exactly once below.
   if(o.material&&!Object.values(material).includes(o.material))o.material.dispose?.();
  });
  Object.values(material).forEach(m=>m.dispose());
 }
 const setPreview=(on)=>{
  material.field.opacity=on?.24:.45;
  material.ext.opacity=on?.20:.36;
 };
 return {ok:true,group,origin,districts,buildings,resources,click,floorAt,worldPoint,dispose,setPreview,setHouseStyle,
  canPlaceBuilding(type,x,z){const f=VILLAGE_FOOTPRINTS[type];return !!f&&safeBuild(type,x,z,f.w,f.h)},
  get tileCount(){return districts.reduce((n,d)=>n+d.w*d.h,0)},
  get buildableTileCount(){return districts.reduce((n,d)=>n+d.mask.reduce((a,b)=>a+b,0),0)},
  get center(){
   const seed=initial.firstCell;
   return new THREE.Vector3(origin.x+(seed.x+.5)*CITY_TILE,
     initial.height+.03,origin.z+(seed.z+.5)*CITY_TILE);
  }
 };
}
