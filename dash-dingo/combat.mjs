// Pure combat rules shared by gameplay and automated tests.
export const overlaps=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
export function strikeBox(p){return {x:p.face>0?p.x+p.w-3:p.x-54,y:p.y+5,w:57,h:38};}
export function createBoss(x,y){return {x,y,hp:6,maxHp:6,cool:0,phase:1,windup:1.2,active:0,stunned:0,dir:-1};}
export function tickBoss(b,dt,p){if(b.hp<=0)return null;b.cool=Math.max(0,b.cool-dt);b.stunned=Math.max(0,b.stunned-dt);b.active=Math.max(0,b.active-dt);if(b.stunned)return null;b.windup-=dt;if(b.windup>0)return null;b.active=.32;b.windup=b.phase===2?.85:1.4;b.dir=p.x+p.w/2<b.x?-1:1;return {x:b.dir<0?b.x-110:b.x+26,y:b.y-26,w:110,h:48};}
export function damageBoss(b,attack){if(b.hp<=0||b.cool>0||b.active>0||!overlaps(attack,{x:b.x-34,y:b.y-45,w:68,h:74}))return false;b.hp--;b.cool=.65;b.stunned=.48;b.windup=Math.max(b.windup,.7);if(b.hp<=3)b.phase=2;return true;}
