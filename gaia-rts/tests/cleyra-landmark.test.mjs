import test from 'node:test';
import assert from 'node:assert/strict';
import {CLEYRA,cleyraBoundsRaw} from '../cleyra-landmark.js';
test('Cleyra landmark is anchored at the original desert depression',()=>{
 assert.equal(CLEYRA.x,-896);assert.equal(CLEYRA.z,-780);
 assert.ok(CLEYRA.y>1.371&&CLEYRA.y<6.55);
 const b=cleyraBoundsRaw();assert.equal((b.min.x+b.max.x)/2,CLEYRA.x);assert.equal((b.min.z+b.max.z)/2,CLEYRA.z);
 assert.ok(b.max.y>b.min.y&&CLEYRA.anchorY>0&&CLEYRA.anchorY<.5);
});
