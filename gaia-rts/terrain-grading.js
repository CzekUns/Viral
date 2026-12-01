/* Limited local grading: one continuous textured ground mesh for display,
 * picking, actors and construction. All dimensions are in Gaia world units.
 */
export const TERRACE_SIZES=Object.freeze([64,48,32,24,16]);
export const GRADE_MAX_DELTA=.9;
const BLEND=1.44;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const smooth=t=>t*t*(3-2*t);
export function terraceWeight(x,z,p){
 const d=Math.max(Math.abs(x-p.x),Math.abs(z-p.z));
 return 1-smooth(clamp((d-p.half)/p.blend,0,1));
}
export function gradedHeight(x,y,z,p){
 return y+terraceWeight(x,z,p)*clamp(p.y-y,-GRADE_MAX_DELTA,GRADE_MAX_DELTA);
}
export function chooseVillageTerrace(start,sample,{tile=.12,blocked=()=>false,maxDistance=6.3}={}){
 const candidates=[{x:start.x,z:start.z}];
 for(const r of [1.2,2.4,3.6,4.8,6])for(let i=0;i<8;i++){
  const a=i*Math.PI/4;candidates.push({x:start.x+r*Math.cos(a),z:start.z+r*Math.sin(a)});
 }
 const allowed=s=>s&&Number.isFinite(s.height)&&s.slope<=34&&s.kind==='pianura';
 for(const tiles of TERRACE_SIZES){
  const half=tiles*tile/2,outer=half+BLEND;
  let best=null;
  for(const candidate of candidates){
   const x=Math.round(candidate.x/tile)*tile,z=Math.round(candidate.z/tile)*tile;
   const distance=Math.hypot(x-start.x,z-start.z);
   if(distance>maxDistance||blocked(x-outer,z-outer,x+outer,z+outer))continue;
   const center=sample(x,z);
   if(!allowed(center)||Math.abs(center.height-start.y)>1.5)continue;
   const levels=[];let safe=true;
   // Dense samples of the core and its transition, not just its corners.
   const n=Math.ceil(outer/.48);
   for(let j=-n;j<=n&&safe;j++)for(let i=-n;i<=n;i++){
    const dx=i*outer/n,dz=j*outer/n,s=sample(x+dx,z+dz);
    if(!allowed(s)||Math.abs(s.height-center.height)>1.45){safe=false;break}
    if(Math.max(Math.abs(dx),Math.abs(dz))<=half)levels.push(s.height);
   }
   if(!safe||!levels.length)continue;
   levels.sort((a,b)=>a-b);const y=levels[Math.floor(levels.length/2)];
   const delta=Math.max(y-levels[0],levels.at(-1)-y);
   if(delta>GRADE_MAX_DELTA*.95)continue;
   const score=distance+Math.abs(y-start.y)*1.5+delta;
   if(!best||score<best.score)best={x,y,z,tiles,half,blend:BLEND,score};
  }
  if(best)return best;
 }
 return null;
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
export function gradeTriangle(vertices,p,step=.48){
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
