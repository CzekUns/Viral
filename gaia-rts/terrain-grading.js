/* Limited local grading: one continuous textured ground mesh for display,
 * picking, actors and construction. All dimensions are in Gaia world units.
 */
import {classifyGaiaTerrain} from './terrain-zoning.js';
export const TERRACE_SIZES=Object.freeze([64,48,32,16]);
export const GRADE_MAX_DELTA=8;
const BLEND=6;
const MAX_GRADABLE_SLOPE=58,MAX_ALTITUDE_FROM_START=9;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>t*t*(3-2*t);
export function terraceWeight(x,z,p){
 const d=Math.max(Math.abs(x-p.x),Math.abs(z-p.z));
 return 1-smooth(clamp((d-p.half)/p.blend,0,1));
}
export function gradedHeight(x,y,z,p){
 return y+terraceWeight(x,z,p)*gradingMask(x,z,p)*clamp(p.y-y,-GRADE_MAX_DELTA,GRADE_MAX_DELTA);
}
// Smoothly blend around protected holes instead of rejecting an entire site
// because one forest, cliff, or original building intersects its perimeter.
export function gradingMask(x,z,p){
 if(!p.mask)return 1;
 const {data,x0,z0,step,n}=p.mask;
 const fx=(x-x0)/step,fz=(z-z0)/step;
 if(fx<0||fz<0||fx>n-1||fz>n-1)return 0;
 const i=Math.min(n-2,Math.floor(fx)),j=Math.min(n-2,Math.floor(fz)),u=fx-i,v=fz-j;
 const t=(dx,dz)=>data[(j+dz)*n+i+dx];
 return (t(0,0)*(1-u)+t(1,0)*u)*(1-v)+(t(0,1)*(1-u)+t(1,1)*u)*v;
}
// The original diffuse atlas is not a land-use map: olive grass has many
// pixels classified as forest or rock. Grade those only when local terrain
// context contains grass. Water, beach, snow and actual object footprints
// are still protected, as are steep slopes and excessive relief.
export function gradingTerrainSample(x,z,readSurface,seaLevel){
 const s=readSurface(x,z);
 if(!s||s.height<=seaLevel+.35)return null;
 const kind=classifyGaiaTerrain({...s,slope:0}).kind;
 if(kind==='pianura')return {...s,kind};
 if(!['foresta','roccia'].includes(kind))return {...s,kind};
 let plain=0;
 for(const r of [.48,.96,1.44])for(const [dx,dz] of [[r,0],[-r,0],[0,r],[0,-r]]){
  const q=readSurface(x+dx,z+dz);
  if(q&&q.height>seaLevel+.35&&Math.abs(q.height-s.height)<=2.4&&
     classifyGaiaTerrain({...q,slope:0}).kind==='pianura')plain++;
  if(plain>=2)return {...s,kind:'pianura'};
 }
 return {...s,kind};
}
// Zoning follows the actual flattened core, never a floating mask. The same
// eligibility mask used to deform geometry must be fully active at the point.
export function classifiedGradedTerrain(x,z,s,p){
 const original=classifyGaiaTerrain(s);
 if(!p||!s||terraceWeight(x,z,p)<.999||gradingMask(x,z,p)<.999||
    Math.abs(s.height-p.y)>.035||s.slope>22)return original;
 const baseKind=classifyGaiaTerrain({...s,slope:0}).kind;
 if(['pianura','foresta','roccia'].includes(baseKind))
  return {kind:'pianura',buildable:true,reason:''};
 return original;
}
const permitted=s=>s&&Number.isFinite(s.height)&&s.slope<=MAX_GRADABLE_SLOPE&&s.kind==='pianura';
function largestComponent(mask,n){
 const seen=new Uint8Array(mask.length);let best=0;
 for(let i=0;i<mask.length;i++){
  if(!mask[i]||seen[i])continue;
  const stack=[i];seen[i]=1;let count=0;
  while(stack.length){
   const k=stack.pop(),x=k%n,z=Math.floor(k/n);count++;
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const xx=x+dx,zz=z+dz;if(xx<0||xx>=n||zz<0||zz>=n)continue;
    const j=zz*n+xx;if(mask[j]&&!seen[j]){seen[j]=1;stack.push(j)}
   }
  }
  best=Math.max(best,count);
 }
 return best;
}
export function chooseVillageTerrace(start,sample,{tile=.12,blocked=()=>false,maxDistance=6.3,maxTiles=64}={}){
 const candidates=[{x:start.x,z:start.z}];
 for(const r of [.96,1.92,2.88,3.84,4.8,5.76,6.24])for(let i=0;i<8;i++){
  const a=i*Math.PI/4;candidates.push({x:start.x+r*Math.cos(a),z:start.z+r*Math.sin(a)});
 }
 const allowed=(x,z,s)=>permitted(s)&&!blocked(x-.12,z-.12,x+.12,z+.12);
 let best=null;
 for(const tiles of TERRACE_SIZES){
  if(tiles>maxTiles)continue;
  const half=tiles*tile/2,n=Math.max(5,Math.round(tiles/4)+1);
  for(const candidate of candidates){
   const x=Math.round(candidate.x/tile)*tile,z=Math.round(candidate.z/tile)*tile;
   const distance=Math.hypot(x-start.x,z-start.z);
   if(distance>maxDistance)continue;
   const samples=[],levels=[];
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const xx=x-half+2*half*i/(n-1),zz=z-half+2*half*j/(n-1),s=sample(xx,zz);
    const ok=allowed(xx,zz,s)&&Math.abs(s.height-start.y)<=MAX_ALTITUDE_FROM_START;
    samples.push(ok?s.height:null);if(ok)levels.push(s.height);
   }
   if(levels.length<samples.length*.55)continue;
   levels.sort((a,b)=>a-b);
   const y=levels[Math.floor(levels.length/2)];
   const mask=samples.map(v=>v!==null&&Math.abs(v-y)<=GRADE_MAX_DELTA*.95?1:0);
   const connected=largestComponent(mask,n)/(n*n);
   if(connected<.55)continue;
   const estimated=connected*tiles*tiles;
   const score=estimated-distance*18-Math.abs(y-start.y)*30;
   if(!best||score>best.score)best={x,y,z,tiles,half,blend:BLEND,score,estimated};
  }
  // No smaller patch can beat a near-complete larger one.
  if(best&&best.estimated>=tiles*tiles*.82)break;
 }
 if(!best)return null;
 // Mask sampled on the same global lattice used to split the actual mesh.
 const step=.24,outer=best.half+best.blend;
 const x0=Math.floor((best.x-outer)/step)*step,z0=Math.floor((best.z-outer)/step)*step;
 const n=Math.ceil((2*outer+step*2)/step)+1;
 const data=new Float32Array(n*n);
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const x=x0+i*step,z=z0+j*step,s=sample(x,z);
  if(!allowed(x,z,s)||Math.abs(s.height-best.y)>GRADE_MAX_DELTA)continue;
  // Feather the protected boundary without changing the protected sample.
  let neighbors=0;
  for(const [dx,dz] of [[step,0],[-step,0],[0,step],[0,-step]]){
   const next=sample(x+dx,z+dz);
   if(allowed(x+dx,z+dz,next)&&Math.abs(next.height-best.y)<=GRADE_MAX_DELTA)neighbors++;
  }
  data[j*n+i]=neighbors===4?1:neighbors/4;
 }
 best.mask={data,x0,z0,step,n};return best;
}
function splitPolygon(poly,axis,k){
 const lo=[],hi=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],da=a[axis]-k,db=b[axis]-k;
  if(da<=1e-8)lo.push(a);
  if(da>=-1e-8)hi.push(a);
  if((da< -1e-8&&db>1e-8)||(da>1e-8&&db< -1e-8)){
   const t=da/(da-db),v=a.map((n,j)=>n+(b[j]-n)*t);
   v[axis]=k;lo.push(v);hi.push(v);
  }
 }
 return [lo,hi].filter(p=>p.length>=3);
}
// Split at identical world grid lines on both sides of shared triangle
// edges. Keep XZ and interpolate all original UVs/normals; only height changes.
export function gradeTriangle(vertices,p,step=p.mask?.step??.48){
 const outer=p.half+p.blend;
 const ranges=[0,2].map(axis=>[Math.min(...vertices.map(v=>v[axis])),Math.max(...vertices.map(v=>v[axis]))]);
 if(ranges[0][1]<=p.x-outer||ranges[0][0]>=p.x+outer||
    ranges[1][1]<=p.z-outer||ranges[1][0]>=p.z+outer)return [vertices];
 let polys=[vertices];
 for(const [index,axis,center] of [[0,0,p.x],[1,2,p.z]]){
  const [lo,hi]=ranges[index],cuts=[center-outer,center-p.half,center+p.half,center+outer];
  for(let k=Math.ceil((center-outer)/step);k*step<center+outer;k++)cuts.push(k*step);
  for(const k of [...new Set(cuts)].sort((a,b)=>a-b)){
   if(k<=lo+1e-8||k>=hi-1e-8)continue;
   polys=polys.flatMap(poly=>{
    const values=poly.map(v=>v[axis]);
    return Math.min(...values)<k-1e-8&&Math.max(...values)>k+1e-8?splitPolygon(poly,axis,k):[poly];
   });
  }
 }
 const result=[];
 for(const poly of polys){
  const q=poly.map(v=>{const out=v.slice();out[1]=gradedHeight(v[0],v[1],v[2],p);return out});
  for(let i=1;i+1<q.length;i++){
   const a=q[0],b=q[i],c=q[i+1];
   if(Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))>1e-10)result.push([a,b,c]);
  }
 }
 return result.length?result:[vertices];
}
