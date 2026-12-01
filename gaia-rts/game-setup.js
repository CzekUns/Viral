/* FFIX hero/world origins and neutral GLB entries already present in CzekUns/Viral.
 * Only Lindblum, Alexandria and Burmecia currently have georeferenced anchor
 * points in the source mesh. Other hero origins explicitly use a temporary
 * nearby-region anchor until the corresponding settlement is surveyed.
 */
export const CITY_ANCHORS=Object.freeze({
 Lindblum:{x:-980,z:-860},
 Alexandria:{x:-1210,z:-940},
 Burmecia:{x:-1040,z:-675}
});
// CORRECTED founding sites from the ORIGINAL GLB's *raw TEXCOORD_0* UVs.
// Earlier locations were accidentally validated using trimesh.visual.uv,
// whose V coordinate is INVERTED relative to glTF TEXCOORD_0. In the running
// browser those points were forests, so no village could be founded.
// These sites were checked against the embedded texture using RAW GLB UV,
// the exact convention consumed by Three.js (GLTFLoader sets flipY=false).
// Coordinates below are ORIGINAL GLB x/z; toWorld handles Three scaling.
// Buildable cells for a 16x16 village: Lindblum 160, Alexandria 208,
// Burmecia 244. Surveyed positions are tactical footholds, NOT the canonical
// centres of the original FFIX cities.
// Original GLB Object-material components, isolated by welded positions and
// overlapping footprint. Identifications are visual/geographic, not mesh names.
// The old CITY_ANCHORS remain regional fallback references only.
export const ORIGINAL_CITY_MINIATURES=Object.freeze({
 Alexandria:{component:0,min:{x:-1289.22,y:26.29,z:-714.49},max:{x:-1268.00,y:43.06,z:-693.79}},
 Lindblum:{component:2,min:{x:-903.40,y:27.05,z:-1093.45},max:{x:-889.81,y:40.61,z:-1081.38}},
 Burmecia:{component:25,min:{x:-967.27,y:2.77,z:-715.70},max:{x:-955.13,y:12.79,z:-700.62}},
 Treno:{component:31,min:{x:-1287.96,y:26.07,z:-967.76},max:{x:-1272.00,y:28.62,z:-951.32}}
});
export const landmarkForHero=hero=>hero?.landmark||hero?.anchor;
export const SURVEYED_FOUNDING_SITES=Object.freeze({
 Lindblum:{x:-963.18,z:-797.21},
 Alexandria:{x:-1175.35,z:-974.65},
 Burmecia:{x:-1020.48,z:-627.88}
});
// Independent second candidates with the same raw-UV validation, for fallback
// when browser texture representations or alternate player assets differ.
export const SURVEYED_FOUNDING_ALTERNATIVES=Object.freeze({
 Lindblum:[{x:-926.97,z:-806.97}],
 Alexandria:[{x:-1285.00,z:-940.00}],
 Burmecia:[{x:-986.97,z:-728.03}]
});
export const HEROES=Object.freeze([
 {id:'zidane',name:'Gidan',asset:'01_Playable_Characters/Zidane__303117.glb',match:'zidane',anchor:'Lindblum',home:'Lindblum'},
 {id:'vivi',name:'Vivi',asset:'01_Playable_Characters/Vivi__303115.glb',match:'vivi',anchor:'Alexandria',home:'Dali (zona provvisoria vicino ad Alexandria)'},
 {id:'steiner',name:'Steiner',asset:'01_Playable_Characters/Steiner__303113.glb',match:'steiner',anchor:'Alexandria',home:'Alexandria'},
 {id:'freya',name:'Freya',asset:'01_Playable_Characters/Freya__303108.glb',match:'freya',anchor:'Burmecia',home:'Burmecia'},
 {id:'garnet',name:'Garnet',asset:'01_Playable_Characters/Garnet___Dagger__303110.glb',match:'garnet',anchor:'Alexandria',home:'Alexandria'},
 {id:'eiko',name:'Eiko',asset:'01_Playable_Characters/Eiko__312357.glb',match:'eiko',anchor:'Lindblum',home:'Madain Sari (ancora da mappare: spawn provvisorio presso Lindblum)'},
 {id:'quina',name:'Quina',asset:'01_Playable_Characters/Quina__303111.glb',match:'quina',anchor:'Lindblum',home:"Palude dei Qu (zona provvisoria presso Lindblum)"},
 {id:'amarant',name:'Amarant',asset:'01_Playable_Characters/Amarant__310757.glb',match:'amarant',anchor:'Alexandria',landmark:'Treno',home:'Treno'}
]);
export const NEUTRAL_ASSETS=Object.freeze({
 Lindblum:[
  {name:'Baku',file:'03_Non_Playable_Characters/Baku__313742.glb'},
  {name:'Cinna',file:'02_Guests/Cinna__303106.glb'},
  {name:'Marcus',file:'02_Guests/Marcus__313747.glb'},
  {name:'Moogle',file:'03_Non_Playable_Characters/Moogle__F__303103.glb'}
 ],
 Alexandria:[
  {name:'Ruby',file:'03_Non_Playable_Characters/Ruby__313748.glb'},
  {name:'Soldato alessandrino',file:'03_Non_Playable_Characters/Alexandrian_Soldier_01__317905.glb'},
  {name:'Morrid',file:'03_Non_Playable_Characters/Morrid__317921.glb'},
  {name:'Moogle',file:'03_Non_Playable_Characters/Moogle__F__303103.glb'}
 ],
 Burmecia:[
  {name:'Puck',file:'03_Non_Playable_Characters/Puck__313752.glb'},
  {name:'Re di Burmecia',file:'03_Non_Playable_Characters/Burmecian_King__317922.glb'},
  {name:'Fratley',file:'03_Non_Playable_Characters/Sir_Iron-Tail_Fratley__317915.glb'},
  {name:'Moogle',file:'03_Non_Playable_Characters/Moogle__F__303103.glb'}
 ]
});
export const assetUrl=rel=>'./assets/all/'+rel.split('/').map(encodeURIComponent).join('/');
export function chooseHero(id){return HEROES.find(h=>h.id===id)||null}
export function findHeroStart(anchor,getGround,terrainAt,{radii=[2,3,4,5.5,7,9,12,16,20],samples=24,accept=(area)=>area?.buildable}={}){
 if(!anchor)return null;
 for(const radius of radii){
  for(let k=0;k<samples;k++){
   const a=2*Math.PI*k/samples,x=anchor.x+Math.cos(a)*radius,z=anchor.z+Math.sin(a)*radius;
   const land=getGround(x,z),area=terrainAt(x,z);
   if(land&&Number.isFinite(land.y)&&accept(area,land,x,z))return {x,y:land.y,z};
  }
 }
 return null;
}

// Tactical distances in scaled WORLD units, not original GLB coordinates.
export const CITY_SPAWN_RADII=Object.freeze(Array.from({length:36},(_,i)=>(i+3)*.12));
export function findCitySideSpawn(anchor,getGround,terrainAt,canWalk){
 return findHeroStart(anchor,getGround,terrainAt,{radii:CITY_SPAWN_RADII,samples:48,
  accept:(area,land,x,z)=>!!area&& !['mare','acqua'].includes(area.kind)&&canWalk(x,z,land)});
}

// Keep the mother-city marker inside a safe screen rectangle even if it is
// beyond the tactical frustum. Orthographic X/Y remain directional offscreen.
export function cityMarkerScreenPoint(ndc,width,height,home=false){
 if(!ndc||![ndc.x,ndc.y,width,height].every(Number.isFinite)||width<=0||height<=0)return null;
 const x=(ndc.x+1)*width/2,y=(1-ndc.y)*height/2;
 const left=Math.min(105,width*.23),right=width-left;
 const top=Math.min(76,height*.24),bottom=height-Math.min(60,height*.20);
 const visible=x>=left&&x<=right&&y>=top&&y<=bottom;
 if(visible)return {x,y,offscreen:false,arrow:''};
 if(!home)return null;
 const cx=width/2,cy=(top+bottom)/2,dx=x-cx,dy=y-cy;
 const factor=Math.min(dx>0?(right-cx)/dx:dx<0?(left-cx)/dx:Infinity,
  dy>0?(bottom-cy)/dy:dy<0?(top-cy)/dy:Infinity,1);
 const arrows=['→','↘','↓','↙','←','↖','↑','↗'];
 const angle=Math.atan2(dy,dx);
 return {x:Math.max(left,Math.min(right,cx+dx*factor)),y:Math.max(top,Math.min(bottom,cy+dy*factor)),
  offscreen:true,arrow:arrows[(Math.round(angle/(Math.PI/4))+8)%8]};
}

// Search OUTSIDE the physical 3D miniature, not around an arbitrary center.
// Keep the hero on terrain next to the model's nearest usable perimeter.
export const LANDMARK_CLEARANCES=Object.freeze([.24,.36,.48,.72,1,1.4,1.9,2.5,3.2,4,5,6.5,8,10,12]);
export function findOriginalCitySpawn(bounds,getGround,terrainAt,canWalk){
 if(!bounds?.min||!bounds?.max)return null;
 const {min,max}=bounds,cx=(min.x+max.x)/2,cz=(min.z+max.z)/2;
 // min.y is the audited physical base of the original miniature, in world
 // coordinates, not sea level or the middle of its roof.
 const baseY=Number.isFinite(min.y)?min.y:null;
 const terraceTolerance=.65;
 let fallback=null;
 for(const clearance of LANDMARK_CLEARANCES){
  const x0=min.x-clearance,x1=max.x+clearance,z0=min.z-clearance,z1=max.z+clearance;
  const nx=Math.max(2,Math.ceil((x1-x0)/.4)),nz=Math.max(2,Math.ceil((z1-z0)/.4));
  const points=[];
  for(let i=0;i<=nx;i++){const x=x0+(x1-x0)*i/nx;points.push({x,z:z1},{x,z:z0})}
  for(let i=1;i<nz;i++){const z=z0+(z1-z0)*i/nz;points.push({x:x1,z},{x:x0,z})}
  const candidates=[];
  for(const {x,z} of points){
   const land=getGround(x,z);
   if(!land||!Number.isFinite(land.y))continue;
   const area=terrainAt(x,z);
   if(!area||['mare','acqua'].includes(area.kind))continue;
   const elevationError=baseY===null?0:Math.abs(land.y-baseY);
   // Prefer the same terrace over a closer lowland point. Prefer buildable
   // land only as a secondary factor: walking and founding are different.
   const score=elevationError*8+clearance+(area.buildable?0:.15)
    +Math.hypot(x-cx,z-cz)*.02-(x-cx+z-cz)*.005;
   candidates.push({x,y:land.y,z,elevationError,score,land});
  }
  candidates.sort((a,b)=>a.score-b.score);
  for(const candidate of candidates){
   if(fallback&&candidate.score>=fallback.score&&candidate.elevationError>terraceTolerance)continue;
   if(!canWalk(candidate.x,candidate.z,candidate.land))continue;
   const pos={x:candidate.x,y:candidate.y,z:candidate.z};
   if(candidate.elevationError<=terraceTolerance)return pos;
   if(!fallback||candidate.score<fallback.score)fallback={pos,score:candidate.score};
   break;
  }
 }
 return fallback?.pos||null;
}

// A single authoritative land sample for all actors. A city planning overlay
// must never substitute an averaged tile altitude for the original terrain.
export function walkableSurface(x,z,getGround,terrainAt,getSurface,maxSlope=58){
 const p=getGround(x,z);
 if(!p||!Number.isFinite(p.y))return null;
 const area=terrainAt(x,z),surface=getSurface(x,z);
 if(!area||!surface||['mare','acqua'].includes(area.kind)||!Number.isFinite(surface.slope)||surface.slope>=maxSlope)return null;
 return p;
}
export function canTraverseStep(from,to,maxSlope=58){
 if(!from||!to||![from.x,from.y,from.z,to.x,to.y,to.z].every(Number.isFinite))return false;
 const horizontal=Math.hypot(to.x-from.x,to.z-from.z);
 // Allow continuous slopes, but never a discontinuous cliff or a jump.
 const maxRise=Math.tan(maxSlope*Math.PI/180)*horizontal+.008;
 return Math.abs(to.y-from.y)<=Math.min(.08,maxRise);
}
export function hasWalkableExit(start,sampleGround,{distance=.30,step=.03,maxSlope=58}={}){
 if(!start||!sampleGround)return false;
 const pass=[];
 const steps=Math.ceil(distance/step);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;let previous=start,ok=true;
  for(let j=1;j<=steps;j++){
   const r=distance*j/steps;
   const next=sampleGround(start.x+Math.cos(a)*r,start.z+Math.sin(a)*r);
   if(!next||!canTraverseStep(previous,next,maxSlope)){ok=false;break}
   previous=next;
  }
  if(ok)pass.push(i);
 }
 // A tiny isolated patch is not a valid spawn. Require two escape
 // directions separated by at least 90 degrees.
 return pass.some((a,i)=>pass.slice(i+1).some(b=>Math.min(Math.abs(a-b),8-Math.abs(a-b))>=2));
}
