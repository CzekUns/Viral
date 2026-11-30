/* One global logical tile system for Gaia RTS.
 * Visual grid and village plots use the same exact 0.12-world-unit lattice.
 * The shader adds NO meshes, terrain vertices or per-tile game objects.
 */
import {CITY_TILE} from './city-builder.js';

export const WORLD_GRID_ORIGIN=Object.freeze({x:0,z:0});
export const WORLD_GRID_COLOR=Object.freeze({r:.94,g:.85,b:.70});
export function snapGrid(value,tile=CITY_TILE,origin=0){
 return Math.round((value-origin)/tile)*tile+origin;
}
export function snapVillageOrigin(center,tiles=16,tile=CITY_TILE){
 const half=tiles*tile/2;
 return {
  x:snapGrid(center.x-half,tile,WORLD_GRID_ORIGIN.x),
  z:snapGrid(center.z-half,tile,WORLD_GRID_ORIGIN.z)
 };
}
export function gridCell(x,z,tile=CITY_TILE,origin=WORLD_GRID_ORIGIN){
 return {
  x:Math.floor((x-origin.x)/tile),
  z:Math.floor((z-origin.z)/tile)
 };
}
export function villageCellWorld(origin,x,z,tile=CITY_TILE){
 return {x:origin.x+(x+.5)*tile,z:origin.z+(z+.5)*tile};
}
export function gridOpacityForZoom(span){
 // Invisible at world scale; fine, subtle boundaries at tactical zoom.
 if(!Number.isFinite(span))return 0;
 const fade=Math.max(0,Math.min(1,(5.0-span)/(5.0-1.15)));
 return .145*fade;
}
export function installWorldGrid(THREE,meshes,{tile=CITY_TILE,origin=WORLD_GRID_ORIGIN,checker=true,fixedOpacity=null}={}){
 const opacity={value:fixedOpacity??0},tileUniform={value:tile};
 const offset={value:new THREE.Vector2(origin.x,origin.z)};
 const instances=new Set(),mutations=[];
 const ownedMap={value:null},ownedOrigin={value:new THREE.Vector2(0,0)},ownedSize={value:new THREE.Vector2(1,1)},ownedEnabled={value:0};
 let lastVillage=null,lastDistrictCount=-1;
 for(const object of meshes){
  if(!object?.isMesh)continue;
  const materials=Array.isArray(object.material)?object.material:[object.material];
  for(const material of materials){
   if(!material||instances.has(material))continue;
   instances.add(material);
   const previous=material.onBeforeCompile;
   const oldKey=material.customProgramCacheKey;
   material.onBeforeCompile=function(shader,renderer){
    if(previous)previous.call(this,shader,renderer);
    shader.uniforms.uGaiaGridOpacity=opacity;
    shader.uniforms.uGaiaGridTile=tileUniform;
    shader.uniforms.uGaiaGridOrigin=offset;
    shader.uniforms.uGaiaOwnedMap=ownedMap;shader.uniforms.uGaiaOwnedOrigin=ownedOrigin;
    shader.uniforms.uGaiaOwnedSize=ownedSize;shader.uniforms.uGaiaOwnedEnabled=ownedEnabled;
    // Use model matrix so the grid stays in absolute world space across
    // the scaled and centred original Gaia GLB and its UV islands.
    if(!shader.vertexShader.includes('#include <begin_vertex>')||
       !shader.fragmentShader.includes('#include <dithering_fragment>'))return;
    shader.vertexShader=shader.vertexShader
      .replace('void main() {','varying vec2 vGaiaWorldXZ;\nvoid main() {')
      .replace('#include <begin_vertex>',
        '#include <begin_vertex>\n vGaiaWorldXZ=(modelMatrix*vec4(transformed,1.0)).xz;');
    shader.fragmentShader=shader.fragmentShader
      .replace('void main() {',
        'uniform float uGaiaGridOpacity;\nuniform float uGaiaGridTile;\nuniform vec2 uGaiaGridOrigin;\nuniform sampler2D uGaiaOwnedMap;\nuniform vec2 uGaiaOwnedOrigin;\nuniform vec2 uGaiaOwnedSize;\nuniform float uGaiaOwnedEnabled;\nvarying vec2 vGaiaWorldXZ;\nvoid main() {')
      .replace('#include <dithering_fragment>',`
        if(uGaiaGridOpacity>0.0001 || uGaiaOwnedEnabled>0.5){
          vec2 cell=(vGaiaWorldXZ-uGaiaGridOrigin)/uGaiaGridTile;
          vec2 local=floor(cell)-uGaiaOwnedOrigin;
          float owned=0.0;
          if(uGaiaOwnedEnabled>0.5 && all(greaterThanEqual(local,vec2(0.0))) && all(lessThan(local,uGaiaOwnedSize)))
            owned=texture2D(uGaiaOwnedMap,(local+0.5)/uGaiaOwnedSize).r;
          vec2 part=fract(cell);
          vec2 edge=min(part,1.0-part);
          vec2 widthPx=max(fwidth(cell)*1.15,vec2(0.0005));
          float gx=1.0-smoothstep(0.0,widthPx.x,edge.x);
          float gy=1.0-smoothstep(0.0,widthPx.y,edge.y);
          float stroke=max(gx,gy);
          ${checker?`float alternate=mod(floor(cell.x)+floor(cell.y),2.0);
          gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.48),alternate*uGaiaGridOpacity*.32*(1.0-owned));`:""}
          gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.94,.85,.70),
            stroke*mix(uGaiaGridOpacity,.42,owned));
        }
        #include <dithering_fragment>`);
   };
   material.customProgramCacheKey=function(){
    return (oldKey?oldKey.call(this):'')+'|gaia-world-grid-v3-'+(checker?'checker':'city');
   };
   material.needsUpdate=true;
   mutations.push({material,previous,oldKey});
  }
 }
 return {
  opacity,
  tile:tileUniform,
  origin:offset,
  materialCount:mutations.length,
  setZoom(span){opacity.value=fixedOpacity??gridOpacityForZoom(span)},
  setVillage(village){
   const districts=village?.districts||[];
   if(lastVillage===village&&lastDistrictCount===districts.length)return;
   lastVillage=village;lastDistrictCount=districts.length;
   ownedMap.value?.dispose();ownedMap.value=null;ownedEnabled.value=0;
   if(!districts.length)return;
   const minX=Math.min(...districts.map(d=>d.x)),minZ=Math.min(...districts.map(d=>d.z));
   const width=Math.max(...districts.map(d=>d.x+d.w))-minX,height=Math.max(...districts.map(d=>d.z+d.h))-minZ;
   const data=new Uint8Array(width*height);
   for(const d of districts)for(let z=0;z<d.h;z++)for(let x=0;x<d.w;x++)if(d.mask[z*d.w+x])data[(d.z-minZ+z)*width+d.x-minX+x]=255;
   const map=new THREE.DataTexture(data,width,height,THREE.RedFormat,THREE.UnsignedByteType);
   map.magFilter=map.minFilter=THREE.NearestFilter;map.generateMipmaps=false;map.needsUpdate=true;
   ownedMap.value=map;ownedOrigin.value.set(Math.round((village.origin.x-origin.x)/tile)+minX,Math.round((village.origin.z-origin.z)/tile)+minZ);
   ownedSize.value.set(width,height);ownedEnabled.value=1;
  },
  dispose(){
   ownedMap.value?.dispose();ownedMap.value=null;ownedEnabled.value=0;
   for(const {material,previous,oldKey} of mutations){
    material.onBeforeCompile=previous;
    material.customProgramCacheKey=oldKey;
    material.needsUpdate=true;
   }
   instances.clear();
  }
 };
}
