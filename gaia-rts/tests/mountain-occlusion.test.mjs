import test from 'node:test';
import assert from 'node:assert/strict';
import {cityFadeForZoom,localMountainFade} from '../mountain-occlusion.js';
const mountain={x:0,y:0,depth:12,height:8,ground:0,halfX:7.6,halfY:5.1,halfDepth:6.7,slope:48,zoom:1};
test('Treno close framing fades foreground terrain and distant zoom restores it',()=>{
 assert.equal(cityFadeForZoom(12.5,5.1),1);
 assert.equal(cityFadeForZoom(45,5.1),0);
 assert.ok(cityFadeForZoom(20,5.1)>0&&cityFadeForZoom(20,5.1)<1);
 assert.equal(localMountainFade(mountain),.82);
});
test('fade stays local, behind-city mountains and ground remain opaque',()=>{
 for(const patch of [{x:12},{y:8},{depth:-10},{depth:45},{height:0},{slope:3,height:.8},{zoom:0}]){
  assert.equal(localMountainFade({...mountain,...patch}),0);
 }
 assert.ok(localMountainFade({...mountain,x:8})>0&&localMountainFade({...mountain,x:8})<.82);
});
