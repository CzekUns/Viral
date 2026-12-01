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
 {id:'amarant',name:'Amarant',asset:'01_Playable_Characters/Amarant__310757.glb',match:'amarant',anchor:'Alexandria',home:'Treno (zona provvisoria presso Alexandria)'}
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
