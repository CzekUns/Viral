// Local, purely visual mountain cutaway for orthographic Gaia.
const MAX_CITIES=4;
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
export function cityFadeForZoom(span,halfY){
 const close=Math.max(3,halfY*2.8),far=Math.max(28,halfY*4.2,close+4);
 return 1-smooth((span-close)/(far-close));
}
export function localMountainFade({x,y,depth,height,ground,halfX,halfY,halfDepth,slope,zoom}){
 const edge=Math.max(Math.abs(x)/halfX,Math.abs(y)/halfY);
 const footprint=1-smooth((edge-.92)/.38);
 const foreground=smooth((depth+halfDepth*.55)/Math.max(.15,halfDepth*.25))*(1-smooth((depth-34)/6));
 const above=smooth((height-ground-.06)/.3);
 const relief=Math.max(smooth((slope-22)/12),smooth((height-ground-1.6)/1.5));
 return .82*zoom*footprint*foreground*above*relief;
}
export function installMountainOcclusion(THREE,meshes){
 const centers=Array.from({length:MAX_CITIES},()=>new THREE.Vector4());
 const extents=Array.from({length:MAX_CITIES},()=>new THREE.Vector4(1,1,1,0));
 const count={value:0},right={value:new THREE.Vector3()},up={value:new THREE.Vector3()},front={value:new THREE.Vector3()};
 const mutations=[],seen=new Set();
 for(const object of meshes){
  if(!object?.isMesh)continue;
  for(const material of Array.isArray(object.material)?object.material:[object.material]){
   if(!material||seen.has(material))continue;seen.add(material);
   const previous=material.onBeforeCompile,oldKey=material.customProgramCacheKey;
   material.onBeforeCompile=function(shader,renderer){
    previous?.call(this,shader,renderer);
    Object.assign(shader.uniforms,{uGaiaCutCount:count,uGaiaCutCenters:{value:centers},uGaiaCutExtents:{value:extents},uGaiaCutRight:right,uGaiaCutUp:up,uGaiaCutFront:front});
    shader.vertexShader=shader.vertexShader.replace('void main() {','varying vec3 vGaiaCutWorld;\nvoid main() {').replace('#include <begin_vertex>','#include <begin_vertex>\n vGaiaCutWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
    shader.fragmentShader=shader.fragmentShader.replace('void main() {',`varying vec3 vGaiaCutWorld;
uniform int uGaiaCutCount;
uniform vec4 uGaiaCutCenters[4];
uniform vec4 uGaiaCutExtents[4];
uniform vec3 uGaiaCutRight,uGaiaCutUp,uGaiaCutFront;
void main() {`).replace('#include <dithering_fragment>',`
 if(uGaiaCutCount>0){
  vec3 n=cross(dFdx(vGaiaCutWorld),dFdy(vGaiaCutWorld));
  float slope=degrees(acos(clamp(abs(n.y)/max(length(n),0.000001),0.0,1.0)));
  float fade=0.0;
  for(int i=0;i<4;i++){
   if(i>=uGaiaCutCount)break;
   vec4 center=uGaiaCutCenters[i],extent=uGaiaCutExtents[i];
   vec3 q=vGaiaCutWorld-center.xyz;
   float x=dot(q,uGaiaCutRight),y=dot(q,uGaiaCutUp),depth=dot(q,uGaiaCutFront);
   float edge=max(abs(x)/extent.x,abs(y)/extent.y);
   float footprint=1.0-smoothstep(.92,1.30,edge);
   float foreground=smoothstep(-extent.z*.55,-extent.z*.55+max(.15,extent.z*.25),depth)*(1.0-smoothstep(34.0,40.0,depth));
   float above=smoothstep(.06,.36,vGaiaCutWorld.y-center.w);
   float relief=max(smoothstep(22.0,34.0,slope),smoothstep(1.6,3.1,vGaiaCutWorld.y-center.w));
   fade=max(fade,.82*extent.w*footprint*foreground*above*relief);
  }
  // Fine screen-door transparency preserves depth ordering on mobile GPUs,
  // including when several foreground mountain faces overlap.
  float threshold=fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))));
  if(threshold<fade)discard;
 }
 #include <dithering_fragment>`);
   };
   material.customProgramCacheKey=function(){return (oldKey?oldKey.call(this):'')+'|gaia-local-mountain-fade-v1'};
   material.needsUpdate=true;mutations.push({material,previous,oldKey});
  }
 }
 const c=new THREE.Vector3(),h=new THREE.Vector3(),q=new THREE.Vector3();
 const projectedHalf=(axis)=>Math.abs(axis.x)*h.x+Math.abs(axis.y)*h.y+Math.abs(axis.z)*h.z;
 return {
  update(camera,target,span,towns){
   count.value=0;
   right.value.setFromMatrixColumn(camera.matrixWorld,0).normalize();
   up.value.setFromMatrixColumn(camera.matrixWorld,1).normalize();
   front.value.setFromMatrixColumn(camera.matrixWorld,2).normalize();
   for(const town of towns){
    if(!town.bounds||town.bounds.isEmpty()||count.value>=MAX_CITIES)continue;
    town.bounds.getCenter(c);town.bounds.getSize(h).multiplyScalar(.5);
    const hx=Math.max(.15,projectedHalf(right.value)),hy=Math.max(.15,projectedHalf(up.value)),hd=Math.max(.15,projectedHalf(front.value));
    const zoom=cityFadeForZoom(span,hy);if(zoom<=.001)continue;
    q.copy(c).sub(target);
    if(Math.abs(q.dot(right.value))>camera.right+hx*1.3||Math.abs(q.dot(up.value))>camera.top+hy*1.3)continue;
    const i=count.value++;centers[i].set(c.x,c.y,c.z,town.bounds.min.y);extents[i].set(hx,hy,hd,zoom);
   }
  },
  dispose(){
   count.value=0;
   for(const {material,previous,oldKey} of mutations){material.onBeforeCompile=previous;material.customProgramCacheKey=oldKey;material.needsUpdate=true}
  }
 };
}
