/* Gaia RTS: empty player-founded villages, never a city overlaid on mountains.
 * Site geometry is grounded in the original GLB terrain. No structures until
 * the player chooses to build. Districts are 16 x 16, expanded edge-to-edge.
 */
import {evaluateBuildingFootprint} from './terrain-zoning.js';
import {canExpandCity,cityContains,cellFromWorld,CITY_TILE} from './city-builder.js';

export const VILLAGE_TILES=16;
export const VILLAGE_COSTS=Object.freeze({
 house:20,warehouse:40,barracks:100,expansion:120,lumber:80,mine:80
});
export const VILLAGE_FOOTPRINTS=Object.freeze({
 house:{w:3,h:3},warehouse:{w:5,h:4},barracks:{w:6,h:5}
});
const key=(x,z)=>x+':'+z;
const sampleCoords=(n,size=16)=>{
 const arr=[];for(let i=0;i<n;i++)arr.push((i+.5)*size/n);
 return arr;
};
export function validateVillageSite(center,getGround,terrainAt,{tiles=VILLAGE_TILES,tile=CITY_TILE}={}){
 if(!center||!Number.isFinite(center.x)||!Number.isFinite(center.z))
  return {ok:false,reason:'Posizione non valida'};
 const origin={x:center.x-tiles*tile/2,z:center.z-tiles*tile/2};
 const mask=new Uint8Array(tiles*tiles),heights=new Float32Array(tiles*tiles);
 heights.fill(NaN);
 let validCount=0;
 for(let z=0;z<tiles;z++)for(let x=0;x<tiles;x++){
  const wp={x:origin.x+(x+.5)*tile,z:origin.z+(z+.5)*tile};
  const zone=terrainAt(wp.x,wp.z),ground=getGround(wp.x,wp.z);
  if(!zone?.buildable||!ground||!Number.isFinite(ground.y))continue;
  const i=z*tiles+x;mask[i]=1;heights[i]=ground.y;validCount++;
 }
 // A village is a territory, NOT an enormous artificially levelled slab:
 // allow protected rock/forest cells inside its logical footprint, but never
 // draw/build on them. Require one continuous low-relief 3x3 seed plot.
 let firstCell=null,minDistance=Infinity,seedY=0;
 for(let z=0;z<=tiles-3;z++)for(let x=0;x<=tiles-3;x++){
  const samples=[];
  for(let dy=0;dy<3;dy++)for(let dx=0;dx<3;dx++){
   const idx=(z+dy)*tiles+x+dx;
   if(!mask[idx]){samples.length=0;break}
   samples.push(heights[idx]);
  }
  if(samples.length!==9)continue;
  const low=Math.min(...samples),high=Math.max(...samples);
  if(high-low>.15)continue;
  const distance=Math.hypot(x+1.5-tiles/2,z+1.5-tiles/2);
  if(distance<minDistance){
   minDistance=distance;firstCell={x:x+1,z:z+1};seedY=heights[(z+1)*tiles+x+1];
  }
 }
 if(!firstCell)return {ok:false,reason:'Nessuna zona pianeggiante continua di almeno 3×3 tile'};
 return {ok:true,origin,height:seedY+.018,mask,heights,validCount,firstCell};
}
export function createGaiaVillage({THREE,scene,center,getGround,terrainAt,name='Nuovo villaggio'}){
 const initial=validateVillageSite(center,getGround,terrainAt);
 if(!initial.ok)return {ok:false,...initial};
 const {origin}=initial;
 const group=new THREE.Group();group.name=name;scene.add(group);
 const districts=[{x:0,z:0,w:VILLAGE_TILES,h:VILLAGE_TILES,mask:initial.mask,heights:initial.heights}];
 const buildings=[],occupied=new Set(),resources=[];
 const material={
  field:new THREE.MeshStandardMaterial({color:'#7e9668',transparent:true,opacity:.45,depthWrite:false,side:THREE.DoubleSide}),
  ext:new THREE.MeshStandardMaterial({color:'#d5bc77',transparent:true,opacity:.36,depthWrite:false,side:THREE.DoubleSide}),
  wall:new THREE.MeshStandardMaterial({color:'#d7c09b',roughness:.9}),
  roof:new THREE.MeshStandardMaterial({color:'#965d3d',roughness:1}),
  military:new THREE.MeshStandardMaterial({color:'#5b7894',roughness:.8}),
  wood:new THREE.MeshStandardMaterial({color:'#685137',roughness:1}),
  stone:new THREE.MeshStandardMaterial({color:'#829091',roughness:1})
 };
 const cloneFoot=(d)=>{
  // One draped mesh (not hundreds of draw calls), containing ONLY terrain-safe
  // individual squares. Protected forest, rock and mountain tiles stay visible.
  const vertices=[],indices=[],gridPoints=[];
  for(let tz=0;tz<d.h;tz++)for(let tx=0;tx<d.w;tx++){
   const local=tz*d.w+tx;
   if(!d.mask[local])continue;
   const x0=origin.x+(d.x+tx)*CITY_TILE,x1=x0+CITY_TILE;
   const z0=origin.z+(d.z+tz)*CITY_TILE,z1=z0+CITY_TILE;
   const y=d.heights[local]+.016;
   const i=vertices.length/3;
   vertices.push(x0,y,z0,x1,y,z0,x0,y,z1,x1,y,z1);
   indices.push(i,i+2,i+1,i+1,i+2,i+3);
   const gy=y+.010;
   gridPoints.push(x0,gy,z0,x1,gy,z0,x1,gy,z0,x1,gy,z1,
    x1,gy,z1,x0,gy,z1,x0,gy,z1,x0,gy,z0);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,d.x===0&&d.z===0?material.field:material.ext);
  mesh.renderOrder=2;group.add(mesh);
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(gridPoints,3));
  const lines=new THREE.LineSegments(g,new THREE.LineBasicMaterial({
   color:'#ead6a1',transparent:true,opacity:.42,depthWrite:false}));
  lines.renderOrder=3;group.add(lines);
 };
 const worldPoint=(tx,tz)=>({x:origin.x+(tx+.5)*CITY_TILE,z:origin.z+(tz+.5)*CITY_TILE});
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
  return Math.max(...levels)-Math.min(...levels)<=.15;
 }
 function addBuilding(type,x,z){
  const {w,h}=VILLAGE_FOOTPRINTS[type]||{};
  if(!w||!safeBuild(type,x,z,w,h))return {ok:false,message:'Edificio fuori dal villaggio o terreno occupato'};
  const wp=worldPoint(x+(w-1)/2,z+(h-1)/2),floor=floorAt(wp.x,wp.z);
  if(!floor)return {ok:false,message:'Lotto senza piano edificabile'};
  const home=new THREE.Group(),ww=w*CITY_TILE*.86,dd=h*CITY_TILE*.86;
  const bodyHeight=type==='barracks'?.27:type==='warehouse'?.19:.17;
  const body=new THREE.Mesh(new THREE.BoxGeometry(ww,bodyHeight,dd),
   type==='warehouse'?material.wood:material.wall);
  body.position.y=bodyHeight/2;home.add(body);
  const roof=new THREE.Mesh(new THREE.ConeGeometry(Math.max(ww,dd)*.7,bodyHeight*.75,4),
   type==='barracks'?material.military:material.roof);
  roof.rotation.y=Math.PI/4;roof.position.y=bodyHeight*1.23;home.add(roof);
  home.position.set(wp.x,floor.y,wp.z);group.add(home);
  for(let tz=z;tz<z+h;tz++)for(let tx=x;tx<x+w;tx++)occupied.add(key(tx,tz));
  buildings.push({type,x,z});
  return {ok:true,message:type==='house'?'Casa costruita':type==='warehouse'?'Magazzino costruito':'Caserma costruita'};
 }
 function expandAt(world){
  const c=cellFromWorld(world.x,world.z,origin);
  const x=Math.floor(c.x/16)*16,z=Math.floor(c.z/16)*16;
  if(!canExpandCity(districts,x,z))return {ok:false,message:'Scegli un lotto 16×16 confinante'};
  const centerNew={x:origin.x+(x+8)*CITY_TILE,z:origin.z+(z+8)*CITY_TILE};
  const valid=validateVillageSite(centerNew,getGround,terrainAt);
  if(!valid.ok)return {ok:false,message:'Non edificabile: '+valid.reason};
  const d={x,z,w:16,h:16,mask:valid.mask,heights:valid.heights};districts.push(d);cloneFoot(d);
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
 return {ok:true,group,origin,districts,buildings,resources,click,floorAt,worldPoint,dispose,
  get tileCount(){return districts.reduce((n,d)=>n+d.w*d.h,0)},
  get buildableTileCount(){return districts.reduce((n,d)=>n+d.mask.reduce((a,b)=>a+b,0),0)},
  get center(){
   const seed=initial.firstCell;
   return new THREE.Vector3(origin.x+(seed.x+.5)*CITY_TILE,
     initial.height+.05,origin.z+(seed.z+.5)*CITY_TILE);
  }
 };
}
