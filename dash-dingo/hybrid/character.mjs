// Dash Dingo — character-only animation controller.
// This does not invent a new model: all poses index the approved 14-frame atlas.
// Preserve each frame's real aspect ratio so the approved head and silhouette do not distort.
export const FRAME_RATIOS=Object.freeze({
  'side-idle':136/199,'side-run-a':163/192,'side-run-b':167/191,
  'side-jump':150/220,'side-attack':216/177,'side-hurt':171/195,
  'north-0':131/232,'north-1':136/232,'north-2':134/232,'north-3':134/232,
  'south-0':142/232,'south-1':141/232,'south-2':140/232,'south-3':146/232
});
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const ease=(v)=>v*v*(3-2*v);
export function makeCharacterAnimator(mode){return {
  mode,cycle:0,walkDistance:0,land:0,takeoff:0,wasGround:true,
  lastDistance:0,lastX:0,lastFrame:mode==='we'?'side-idle':'north-0',
  lastPose:null,elapsed:0,wasAirborne:false
};}
/** Compute a render pose after game physics; no gameplay collision state is modified. */
export function animateCharacter(a,s,dt,controls={}){
  dt=clamp(Number.isFinite(dt)?dt:0,0,.06);
  a.elapsed+=dt;
  const side=a.mode==='we',airborne=side?!s.onGround:s.jump>.01;
  const speed=side?Math.abs(s.vx||0):Math.abs(s.vel||0);
  const moving=speed>(side?.5:.2);
  if(side){
    if(a.wasGround&&!s.onGround)a.takeoff=.13;
    if(!a.wasGround&&s.onGround)a.land=.17;
    a.wasGround=!!s.onGround;
  }else{
    if(!a.wasAirborne&&airborne)a.takeoff=.13;
    if(a.wasAirborne&&!airborne)a.land=.17;
    a.wasAirborne=airborne;
  }
  a.land=Math.max(0,a.land-dt);
  a.takeoff=Math.max(0,a.takeoff-dt);
  // Footstep phase follows distance travelled, never render-frame count.
  a.cycle+=(moving?dt*Math.min(side?10:12,3+speed*(side?.7:1.05)):dt*.7);
  let frame;
  if(side){
    frame=s.hurt>0?'side-hurt':s.attackLeft>0?'side-attack':!s.onGround?'side-jump':
      moving?(Math.floor(a.cycle)%2?'side-run-a':'side-run-b'):'side-idle';
  }else{
    const orientation=s.dir==='south'?'south':'north';
    frame=orientation+'-'+(moving?(Math.floor(a.cycle)%4):0);
  }
  const landStrength=a.land>0?ease(a.land/.17):0;
  const launchStrength=a.takeoff>0?Math.sin(Math.PI*(a.takeoff/.13))*.7:0;
  const jumpStretch=side&&!s.onGround?clamp((s.vy||0)/12,-.3,1)*.075:0;
  let stretchY=1-.12*landStrength+.065*launchStrength+jumpStretch;
  const stretchX=1+.09*landStrength-.055*launchStrength-jumpStretch*.55;
  const running=Number(moving)&&(!side||s.onGround);
  // Subtle 2D squash/stretch; keep the sprite's outline and body parts intact.
  const bob=running?.035*Math.sin(a.cycle*Math.PI*2):.014*Math.sin(a.elapsed*2.7);
  const strafe=Number(!!controls.right)-Number(!!controls.left);
  const lean=side?(moving?-.028*Math.sign(s.vx||1):0):-.055*strafe;
  const hurtOpacity=(s.hurt||0)>0?.66+.34*Math.abs(Math.sin(a.elapsed*13)):1;
  const baseHeight=side?4.05:3.55;
  const height=baseHeight*stretchY;
  const width=baseHeight*FRAME_RATIOS[frame]*stretchX;
  const groundHeight=side?Math.max(0,s.y-(s.groundY??s.y)):airborne?Math.sin(clamp((.65-s.jump)/.65,0,1)*Math.PI)*1.5:0;
  const lift=side?bob:groundHeight+bob;
  const pose={frame,width,height,lift,lean,opacity:hurtOpacity,
    shadowOpacity:clamp(.88-groundHeight*.21-(side?Math.max(0,s.y-(s.groundY??s.y))*.1:0),.32,.90),
    shadowWidth:side?1.95:1.9,landStrength};
  a.lastFrame=frame;
  a.lastPose=pose;
  return pose;
}
