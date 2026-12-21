import assert from 'node:assert/strict';
import {overlaps,strikeBox,createBoss,tickBoss,damageBoss} from './combat.mjs';
assert.equal(overlaps({x:0,y:0,w:10,h:10},{x:10,y:0,w:5,h:5}),false);
assert.equal(overlaps({x:0,y:0,w:10,h:10},{x:9,y:0,w:5,h:5}),true);
const p={x:100,y:100,w:32,h:48,face:1};assert.equal(strikeBox(p).x,129);p.face=-1;assert.equal(strikeBox(p).x,46);
const b=createBoss(200,100);assert.equal(damageBoss(b,{x:180,y:80,w:50,h:30}),true);assert.equal(damageBoss(b,{x:180,y:80,w:50,h:30}),false);b.cool=0;b.active=1;assert.equal(damageBoss(b,{x:180,y:80,w:50,h:30}),false);b.active=0;for(let i=0;i<5;i++){b.cool=0;assert.equal(damageBoss(b,{x:180,y:80,w:50,h:30}),true)}assert.equal(b.hp,0);assert.equal(b.phase,2);assert.equal(tickBoss(b,2,p),null);
const c=createBoss(200,100);const wave=tickBoss(c,1.3,p);assert.equal(wave.w,110);assert.equal(c.active,.32);assert.ok(tickBoss(c,.1,p),'Attack must remain dangerous across multiple frames');assert.equal(c.attacks,1);tickBoss(c,.4,p);assert.equal(c.active,0);assert.equal(tickBoss(c,.1,p),null);console.log('Combat tests passed: hitboxes, facing, cooldown, vulnerable phase, two phases, attack wave, defeat');
