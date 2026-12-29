// Dash Dingo — original guardian arena logic for the Hybrid 3D campaign.
// Pure state machine: no DOM, no rendering, deterministic for tests.
export const BOSS_MAX_HP=6;
const ROCKS_BY_PHASE={1:2,2:3,3:4};
const WINDUP_BY_PHASE={1:.62,2:.5,3:.38};
const VULNERABLE_BY_PHASE={1:2.8,2:2.4,3:2.0};
const COOLDOWN_BY_PHASE={1:.95,2:.75,3:.55};
const ROCK_SPEED_BY_PHASE={1:7.2,2:8.4,3:9.8};
export function phaseForHp(hp){return hp>4?1:hp>2?2:3;}
export function createBossFight(){
  return {maxHp:BOSS_MAX_HP,hp:BOSS_MAX_HP,phase:1,state:'intro',timer:1.25,
    rocks:[],nextRockId:1,hitCooldown:0,defeated:false,
    x:19.2,y:0,arenaMin:1.6,arenaMax:25.2};
}
function startVolley(b){
  const phase=b.phase,n=ROCKS_BY_PHASE[phase],speed=ROCK_SPEED_BY_PHASE[phase];
  for(let i=0;i<n;i++)b.rocks.push({id:b.nextRockId++,x:b.x-2.4-i*(3.1+i*.25),y:0,speed,r:1.0,rot:0});
  b.state='cooldown';b.timer=COOLDOWN_BY_PHASE[phase];
}
export function tickBoss(b,dt){
  if(b.defeated){b.rocks=[];return;}
  b.timer=Math.max(0,b.timer-dt);
  b.hitCooldown=Math.max(0,b.hitCooldown-dt);
  for(const r of b.rocks){r.x-=r.speed*dt;r.rot+=dt*4;}
  b.rocks=b.rocks.filter(r=>r.x>b.arenaMin-2);
  if(b.timer>0)return;
  if(b.state==='intro'){b.state='windup';b.timer=WINDUP_BY_PHASE[b.phase];}
  else if(b.state==='windup'){startVolley(b);}
  else if(b.state==='cooldown'){b.state='vulnerable';b.timer=VULNERABLE_BY_PHASE[b.phase];}
  else if(b.state==='vulnerable'){b.state='windup';b.timer=WINDUP_BY_PHASE[b.phase];}
  else b.state='intro';
}
export function isVulnerable(b){return !b.defeated&&b.state==='vulnerable';}
export function tryHitBoss(b,p){
  if(!isVulnerable(b)||b.hitCooldown>0||!(p.attackLeft>0))return false;
  if(Math.abs((p.x??0)-b.x)>3.5||Math.abs((p.y??0)-b.y)>2.6)return false;
  b.hp=Math.max(0,b.hp-1);b.hitCooldown=.5;
  if(b.hp<=0){b.defeated=true;b.state='defeated';b.rocks=[];return true;}
  b.phase=phaseForHp(b.hp);
  return true;
}
export function rockHitsPlayer(rock,p){
  const halfWidth=.72,rockHeight=1.15;
  return Math.abs(rock.x-p.x)<halfWidth+(p.w??0.5) && (p.y??0)<rock.y+rockHeight && (p.y??0)+(p.h??3.1)>rock.y;
}
