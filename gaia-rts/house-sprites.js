/* Gaia RTS: three redrawn high-angle FFIX-inspired city houses.
 * One 768x256 transparent WebP atlas, 256x256 pixels per city (previously 72).
 * Only the visual sprite changes: gameplay tiles and village footprints remain
 * unchanged. Smooth minification is preferable at small tactical zoom.
 */
import {HOUSE_ATLAS_URI} from './house-atlas-preview.js?v=houses-highangle-256-20261130';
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
  tex.magFilter=THREE.LinearFilter;
  tex.minFilter=THREE.LinearFilter;
  tex.needsUpdate=true;
  textures[style]=tex;
 });
 return {textures,dispose(){Object.values(textures).forEach(t=>t.dispose());base.dispose()}};
}
export function makeHouseSprite(THREE,texture,width=.12*Math.SQRT2*.96,height=width){
 if(!texture)return null;
 const material=new THREE.SpriteMaterial({
  map:texture,transparent:true,alphaTest:.10,depthWrite:false,
  color:0xffffff,fog:true
 });
 const sprite=new THREE.Sprite(material);
 sprite.center.set(.5,.20);
 sprite.scale.set(width,height,1);
 sprite.renderOrder=6;
 sprite.userData.houseSpritePreview=true;
 return sprite;
}
