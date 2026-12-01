import fs from 'node:fs';
import {classifyGaiaTerrain} from '../terrain-zoning.js';
import {findOriginalCitySpawn,walkableSurface,hasWalkableExit} from '../game-setup.js';
import {chooseVillageTerrace,gradeTriangle,gradingTerrainSample,classifiedGradedTerrain} from '../terrain-grading.js';
import {validateVillageSite} from '../village-builder.js';
const d=JSON.parse(fs.readFileSync(0,'utf8')),tex=Buffer.from(d.texture,'base64');
const cells=new Map(),cell=2;
function index(tris){
 cells.clear();
 for(const v of tris){
  const [a,b,c]=v,den=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2]);
  if(Math.abs(den)<1e-9)continue;
  const dx1=b[0]-a[0],dz1=b[2]-a[2],dx2=c[0]-a[0],dz2=c[2]-a[2],det=dx1*dz2-dx2*dz1;
  const slope=Math.atan(Math.hypot(((b[1]-a[1])*dz2-(c[1]-a[1])*dz1)/det,(dx1*(c[1]-a[1])-dx2*(b[1]-a[1]))/det))*180/Math.PI;
  const t={v,den,slope};
  for(let i=Math.floor(Math.min(...v.map(q=>q[0]))/cell);i<=Math.floor(Math.max(...v.map(q=>q[0]))/cell);i++)
  for(let j=Math.floor(Math.min(...v.map(q=>q[2]))/cell);j<=Math.floor(Math.max(...v.map(q=>q[2]))/cell);j++){
   const k=i+':'+j;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(t);
  }
 }
}
index(d.triangles);
const wrap=x=>((x%1)+1)%1;
function surface(x,z){
 let best=null;
 for(const {v:[a,b,c],den,slope} of cells.get(Math.floor(x/cell)+':'+Math.floor(z/cell))||[]){
  const A=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/den,B=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/den,C=1-A-B;
  if(Math.min(A,B,C)<-.0001)continue;
  const height=A*a[1]+B*b[1]+C*c[1];if(best&&height<=best.height)continue;
  const u=A*a[3]+B*b[3]+C*c[3],w=A*a[4]+B*b[4]+C*c[4],i=(Math.floor(wrap(w)*d.h)*d.w+Math.floor(wrap(u)*d.w))*4;
  best={height,slope,rgb:[tex[i],tex[i+1],tex[i+2]],material:'Terrain-material'};
 }
 return best;
}
const ground=(x,z)=>{const s=surface(x,z);return s?{x,y:s.height,z}:null};
let patch=null;
const terrain=(x,z)=>{const s=surface(x,z);return !s||s.height<=d.sea?{kind:'mare',buildable:false}:classifiedGradedTerrain(x,z,s,patch)};
const actor=(x,z,m=58)=>walkableSurface(x,z,ground,terrain,surface,m);
const canWalk=(x,z,land)=>{const s=actor(x,z,35);return !!s&&hasWalkableExit(s,(x,z)=>actor(x,z))};
const spawn=findOriginalCitySpawn(d.bounds,ground,terrain,canWalk);
console.log('REAL_GRADING spawn',JSON.stringify(spawn));
if(spawn){
 const cache=new Map(),rawCache=new Map();
 const raw=(x,z)=>{const k=x.toFixed(5)+':'+z.toFixed(5);if(!rawCache.has(k))rawCache.set(k,surface(x,z));return rawCache.get(k)};
 const sample=(x,z)=>{const k=x.toFixed(5)+':'+z.toFixed(5);if(!cache.has(k))cache.set(k,gradingTerrainSample(x,z,raw,d.sea));return cache.get(k)};
 const blocked=(x0,z0,x1,z1)=>d.obstacles.some(b=>b[0]<=x1+.12&&b[2]>=x0-.12&&b[1]<=z1+.12&&b[3]>=z0-.12);
 const counts={};
 for(let i=-16;i<=16;i++)for(let j=-16;j<=16;j++){const s=sample(spawn.x+i*.3,spawn.z+j*.3);const k=s?.kind||'none';counts[k]=(counts[k]||0)+1}
 console.log('REAL_GRADING original surface',JSON.stringify(counts));
 for(const maxTiles of [64,48,32,16]){
  index(d.triangles);patch=null;
  const p=chooseVillageTerrace(spawn,sample,{blocked,maxTiles});
  if(!p){console.log('REAL_GRADING no patch',maxTiles);continue}
  index(d.triangles.flatMap(v=>gradeTriangle(v,p)));patch=p;
  const v=validateVillageSite(p,ground,terrain,{tiles:p.tiles});
  console.log('REAL_GRADING result',JSON.stringify({maxTiles,tiles:p.tiles,estimated:p.estimated,count:v.validCount||0,reason:v.reason,spawnWalkable:canWalk(spawn.x,spawn.z,ground(spawn.x,spawn.z))}));
  if(v.ok&&v.validCount>=p.tiles*p.tiles*.5){
   const alternate=canWalk(spawn.x,spawn.z,ground(spawn.x,spawn.z))?spawn:findOriginalCitySpawn(d.bounds,ground,terrain,canWalk);
   console.log('REAL_GRADING accepted',JSON.stringify({count:v.validCount,tiles:p.tiles,spawn:alternate,withinReach:!!alternate&&Math.hypot(alternate.x-p.x,alternate.z-p.z)<=6.5}));
   break;
  }
 }
}
