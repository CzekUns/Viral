/* Gaia RTS: arrange the THREE preview sprites in SCREEN horizontal order.
 * Camera yaw is arbitrary; world X is NOT equal to screen X.
 * One common Y means their visible bases share the same pixel row.
 * Gameplay buildings do not use this showcase layout.
 */
export function screenAlignedHousePositions(center,right,{spacing=.35,count=3}={}){
 if(!center||!right||!Number.isFinite(spacing)||spacing<=0||!Number.isInteger(count)||count<1)throw Error('Invalid house layout');
 const len=Math.hypot(right.x,right.z);
 if(len<1e-8)throw Error('Camera right is degenerate');
 const dx=right.x/len,dz=right.z/len;
 return Array.from({length:count},(_,i)=>({
  x:center.x+(i-(count-1)/2)*spacing*dx,
  y:center.y,
  z:center.z+(i-(count-1)/2)*spacing*dz
 }));
}
