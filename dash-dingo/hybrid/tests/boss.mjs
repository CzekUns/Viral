import assert from 'node:assert/strict';
import {createBossFight,tickBoss,tryHitBoss,isVulnerable,rockHitsPlayer,phaseForHp,BOSS_MAX_HP} from '../boss.mjs';
const dt=1/60;
let b=createBossFight();
assert.equal(b.hp,BOSS_MAX_HP);assert.equal(b.state,'intro');assert.equal(b.phase,1);
assert.equal(tryHitBoss(b,{x:b.x-1,attackLeft:.3}),false,'boss cannot be hit during intro');
let guard=0,seenPhases=new Set([1]),maxRocks=0;
while(b.state!=='windup'&&guard++<500)tickBoss(b,dt);
assert.equal(b.state,'windup');
while(b.state!=='vulnerable'&&guard++<1000)tickBoss(b,dt);
assert.equal(b.state,'vulnerable');assert.equal(b.rocks.length,2,'phase 1 volley has two rocks');
tickBoss(b,dt);
const before=b.hp;
assert.equal(tryHitBoss(b,{x:b.x-2,attackLeft:.3}),true);assert.equal(b.hp,before-1);
assert.equal(tryHitBoss(b,{x:b.x-2,attackLeft:.3}),false,'hit cooldown blocks double hit');
let reward=0,hitThisWindow=false;
while(!b.defeated&&guard++<60000){
  if(!isVulnerable(b))hitThisWindow=false;
  else if(!hitThisWindow&&b.hitCooldown<=0&&tryHitBoss(b,{x:b.x-1.5,attackLeft:.3})){reward++;hitThisWindow=true;}
  seenPhases.add(b.phase);tickBoss(b,dt);maxRocks=Math.max(maxRocks,b.rocks.length);
}
assert.equal(b.defeated,true);assert.equal(b.hp,0);assert.equal(reward,5,'five more hits after first');
assert.deepEqual([...seenPhases].sort(),[1,2,3],'all three phases appear');
assert.ok(maxRocks>=3,'later phases throw more rocks');
assert.equal(b.phase,3);assert.equal(isVulnerable(b),false);
tickBoss(b,1);assert.equal(b.rocks.length,0,'no rocks after defeat');
assert.deepEqual([6,5,4,3,2,1,0].map(phaseForHp),[1,1,2,2,3,3,3]);
const rock={x:5,y:0};assert.equal(rockHitsPlayer(rock,{x:5,y:0}),true);assert.equal(rockHitsPlayer(rock,{x:5,y:1.2}),false,'jump clears rock');assert.equal(rockHitsPlayer(rock,{x:8,y:0}),false);
console.log('PASS boss: 3 phases, volleys, vulnerable window, hit cooldown, rock dodge and defeat');
