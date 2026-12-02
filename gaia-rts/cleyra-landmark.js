// Cleyra restored before its destruction. Raw GLB coordinates surveyed from
// the original desert root traces and central depression (floor y=1.371,
// surrounding rim y~6.086). Decorative only; never alters terrain or units.
export const CLEYRA=Object.freeze({x:-896,z:-780,y:6.086,height:24,rootRadius:10,anchorY:.18});
export function cleyraBoundsRaw(){
 const {x,y,z,rootRadius,height,anchorY}=CLEYRA;
 return {min:{x:x-rootRadius,y:y,z:z-rootRadius},max:{x:x+rootRadius,y:y+height*(1-anchorY),z:z+rootRadius}};
}
export function createCleyraSprite(THREE,texture,mapInfo){
 const {x,y,z,height,anchorY}=CLEYRA;
 const material=new THREE.SpriteMaterial({map:texture,transparent:true,alphaTest:.025,depthWrite:false,depthTest:true,toneMapped:false});
 const sprite=new THREE.Sprite(material);
 sprite.name='Cleyra restored overworld';
 sprite.center.set(.5,anchorY);
 const h=height*mapInfo.scale;
 sprite.scale.set(h*texture.image.width/texture.image.height,h,1);
 sprite.position.set(x,y,z).sub(mapInfo.originalCenter).multiplyScalar(mapInfo.scale);
 // Keep the decorative tree out of raycasts, building, and collision checks.
 sprite.raycast=()=>{};
 return sprite;
}
