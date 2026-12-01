/* Keep the whole original terrain in front of an orthographic camera.
 * Project the world AABB onto the view axis. Zoom never enters the calculation.
 * A tight depth interval retains precision for small units and the terrain grid.
 * direction is a unit vector pointing from target toward the camera.
 */
export function orthographicDepthRange(target,direction,bounds,padding=4){
 let low=0,high=0;
 if(bounds){
  for(const axis of ['x','y','z']){
   const a=(bounds.min[axis]-target[axis])*direction[axis];
   const b=(bounds.max[axis]-target[axis])*direction[axis];
   low+=Math.min(a,b);high+=Math.max(a,b);
  }
  low=Math.min(low,0);high=Math.max(high,0);
 }
 const distance=Math.max(10,high+padding);
 return {distance,near:Math.max(.1,distance-high-padding/2),
  far:distance-low+padding};
}
