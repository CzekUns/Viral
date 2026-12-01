/* Gaia RTS: three redrawn high-angle FFIX-inspired city houses.
 * One 768x256 transparent WebP atlas, 256x256 pixels per city (previously 72).
 * Only the visual sprite changes: gameplay tiles and village footprints remain
 * unchanged. Smooth minification is preferable at small tactical zoom.
 */
import {HOUSE_ATLAS_URI} from './house-atlas-preview.js?v=houses-highangle-256-20261130';
export const HOUSE_STYLES=Object.freeze(['alexandria','lindblum','burmecia','cleyra','treno','blackmage']);
export const HOUSE_LABELS=Object.freeze({alexandria:'Alexandria',lindblum:'Lindblum',burmecia:'Burmecia',cleyra:'Cleyra',treno:'Treno',blackmage:'Villaggio dei Maghi Neri'});
export const BURMECIA_VARIANTS=Object.freeze(Array.from({length:12},(_,i)=>'burmecia-'+String(i+1).padStart(2,'0')));
export const LINDBLUM_VARIANTS=Object.freeze(Array.from({length:12},(_,i)=>'lindblum-'+String(i+1).padStart(2,'0')));
export const LINDBLUM_HOUSES=Object.freeze(LINDBLUM_VARIANTS.slice(0,3));
export const LINDBLUM_ATLAS_URL=new URL('./assets/buildings/lindblum-atlas-12.webp',import.meta.url).href;
export const BURMECIA_ATLAS_URL=new URL('./assets/buildings/burmecia-atlas-12.webp',import.meta.url).href;
export const CLEYRA_VARIANTS=Object.freeze(Array.from({length:12},(_,i)=>'cleyra-'+String(i+1).padStart(2,'0')));
export const CLEYRA_HOUSES=Object.freeze(CLEYRA_VARIANTS.slice(0,4));
export const CLEYRA_ATLAS_URL=new URL('./assets/buildings/cleyra-atlas-12.webp',import.meta.url).href;
export const TRENO_VARIANTS=Object.freeze(Array.from({length:12},(_,i)=>'treno-'+String(i+1).padStart(2,'0')));
export const TRENO_HOUSES=Object.freeze(TRENO_VARIANTS.slice(0,4));
export const TRENO_ATLAS_URL=new URL('./assets/buildings/treno-atlas-12.webp',import.meta.url).href;
export const BLACKMAGE_VARIANTS=Object.freeze(Array.from({length:12},(_,i)=>'blackmage-'+String(i+1).padStart(2,'0')));
export const BLACKMAGE_HOUSES=Object.freeze(BLACKMAGE_VARIANTS.slice(0,3));
export const BLACKMAGE_ATLAS_URL=new URL('./assets/buildings/blackmage-atlas-12.webp',import.meta.url).href;
// Houses occupy a square 2×2 world-cell footprint. The projected diamond is √2 times its side.
export const HOUSE_FOOTPRINT=2;
export const houseSpriteWidth=(tile=.12,cells=HOUSE_FOOTPRINT)=>tile*cells*Math.SQRT2*.96;
export const DEFAULT_HOUSE_STYLE='alexandria';
export const safeHouseStyle=style=>HOUSE_STYLES.includes(String(style||'').toLowerCase())?String(style).toLowerCase():DEFAULT_HOUSE_STYLE;
export function houseVariant(style,index,textures){
 const safe=safeHouseStyle(style);
 const list=safe==='burmecia'?BURMECIA_VARIANTS:safe==='lindblum'?LINDBLUM_HOUSES:safe==='cleyra'?CLEYRA_HOUSES:safe==='treno'?TRENO_HOUSES:safe==='blackmage'?BLACKMAGE_HOUSES:null;
 if(!list)return safe;
 const key=list[((index%list.length)+list.length)%list.length];
 return textures?.[key]?key:safe;
}
export async function loadHouseAtlas(THREE){
 const base=await new THREE.TextureLoader().loadAsync(HOUSE_ATLAS_URI);
 base.colorSpace=THREE.SRGBColorSpace;
 const textures={};
 HOUSE_STYLES.slice(0,3).forEach((style,index)=>{
  const tex=base.clone();
  tex.repeat.set(1/3,1);
  tex.offset.set(index/3,0);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.magFilter=THREE.LinearFilter;
  tex.minFilter=THREE.LinearFilter;
  tex.needsUpdate=true;
  textures[style]=tex;
 });
 // Keep old regional art as fallback; twelve approved new Burmecia variants are independent.
 const variants=[];
 for(const [city,url,keys] of [['Burmecia',BURMECIA_ATLAS_URL,BURMECIA_VARIANTS],['Lindblum',LINDBLUM_ATLAS_URL,LINDBLUM_VARIANTS],['Cleyra',CLEYRA_ATLAS_URL,CLEYRA_VARIANTS],['Treno',TRENO_ATLAS_URL,TRENO_VARIANTS],['Villaggio dei Maghi Neri',BLACKMAGE_ATLAS_URL,BLACKMAGE_VARIANTS]]){
 try{
  const sheet=await new THREE.TextureLoader().loadAsync(url);
  variants.push(sheet);
  sheet.colorSpace=THREE.SRGBColorSpace;
  keys.forEach((key,i)=>{
   const tex=sheet.clone();tex.repeat.set(1/4,1/3);
   tex.offset.set((i%4)/4,(2-Math.floor(i/4))/3);
   tex.colorSpace=THREE.SRGBColorSpace;tex.magFilter=THREE.LinearFilter;
   tex.minFilter=THREE.LinearFilter;tex.needsUpdate=true;
   tex.userData={...(tex.userData||{}),oneTile:{width:256/232,height:320/232,anchorY:(8+232/(2*Math.sqrt(3)))/320}};
   textures[key]=tex;
  });
 }catch(error){console.warn('Atlante '+city+' non disponibile, uso la casa originale',error)}
 }
 textures.cleyra=textures[CLEYRA_HOUSES[0]]?.clone()||textures.burmecia.clone();
 textures.cleyra.needsUpdate=true;
 textures.treno=textures[TRENO_HOUSES[0]]?.clone()||textures.alexandria.clone();
 textures.treno.needsUpdate=true;
 textures.blackmage=textures[BLACKMAGE_HOUSES[0]]?.clone()||textures.burmecia.clone();
 textures.blackmage.needsUpdate=true;
 return {textures,dispose(){Object.values(textures).forEach(t=>t.dispose());base.dispose();variants.forEach(t=>t.dispose())}};
}
export function applyHouseTexture(sprite,texture,width=houseSpriteWidth()){
 if(!sprite||!texture)return;
 const spec=texture.userData?.oneTile;
 sprite.material.map=texture;sprite.material.needsUpdate=true;
 sprite.center.set(.5,spec?.anchorY??.20);
 sprite.scale.set(width*(spec?.width??1),spec?width*spec.height:width,1);
}
export function makeHouseSprite(THREE,texture,width=houseSpriteWidth(),height=width){
 if(!texture)return null;
 const material=new THREE.SpriteMaterial({
  map:texture,transparent:true,alphaTest:.10,depthWrite:false,
  color:0xffffff,fog:true
 });
 // A screen-facing sprite centered on its foundation intersects the 3D terrain
 // in the lower half of its diamond. Correct only depth, not screen position:
 // cot(35.264°)=sqrt(2) for the fixed orthographic isometric camera.
 // Keep depthTest enabled so other 3D objects can still occlude buildings.
 material.onBeforeCompile=shader=>{
  const marker='gl_Position = projectionMatrix * mvPosition;';
  shader.vertexShader=shader.vertexShader.replace(marker,
   'mvPosition.z += max(0.0, -rotatedPosition.y) * 1.41421356237 + 0.012;\n\t'+marker);
 };
 material.customProgramCacheKey=()=> 'gaia-house-iso-depth-v1';
 const sprite=new THREE.Sprite(material);
 const spec=texture.userData?.oneTile;
 sprite.center.set(.5,spec?.anchorY??.20);
 sprite.scale.set(width*(spec?.width??1),spec?width*spec.height:height,1);
 sprite.renderOrder=6;
 sprite.userData.houseSpritePreview=true;
 return sprite;
}
