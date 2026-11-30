/* Three temporary FFIX-inspired houses from the high-angle user-approved image.
 * One 216x72 WebP atlas with alpha, 72x72px per city.
 * Keep sprite display small enough for 1:1-ish source resolution, and use
 * nearest magnification to avoid the blurry bilinear upscale on phones.
 * Billboard sprites are for visual review; no new 3D buildings or game rules.
 */
import {HOUSE_ATLAS_URI} from './house-atlas-preview.js';
export const HOUSE_STYLES=Object.freeze(['alexandria','lindblum','burmecia']);
export const HOUSE_LABELS=Object.freeze({alexandria:'Alexandria',lindblum:'Lindblum',burmecia:'Burmecia'});
export const DEFAULT_HOUSE_STYLE='alexandria';
export const safeHouseStyle=style=>HOUSE_STYLES.includes(String(style||'').toLowerCase())?String(style).toLowerCase():DEFAULT_HOUSE_STYLE;
export async function loadHouseAtlas(THREE){
 const base=await new THREE.TextureLoader().loadAsync(HOUSE_ATLAS_URI);
 base.colorSpace=THREE.SRGBColorSpace;
 const textures={};
 HOUSE_STYLES.forEach((style,index)=>{
  const tex=base.clone();
  tex.repeat.set(1/3,1);
  tex.offset.set(index/3,0);
  tex.colorSpace=THREE.SRGBColorSpace;
  tex.magFilter=THREE.NearestFilter||THREE.LinearFilter;
  tex.minFilter=THREE.LinearFilter;
  tex.needsUpdate=true;
  textures[style]=tex;
 });
 return {textures,dispose(){Object.values(textures).forEach(t=>t.dispose());base.dispose()}};
}
export function makeHouseSprite(THREE,texture,width=.28,height=.30){
 if(!texture)return null;
 const material=new THREE.SpriteMaterial({
  map:texture,transparent:true,alphaTest:.10,depthWrite:false,
  color:0xffffff,fog:true
 });
 const sprite=new THREE.Sprite(material);
 sprite.center.set(.5,0);
 sprite.scale.set(width,height,1);
 sprite.renderOrder=6;
 sprite.userData.houseSpritePreview=true;
 return sprite;
}
