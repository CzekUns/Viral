import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {chooseVillageTerrace,gradeTriangle,gradedHeight,terraceWeight,GRADE_MAX_DELTA,gradingTerrainSample,classifiedGradedTerrain} from '../terrain-grading.js';
import {validateVillageSite} from '../village-builder.js';
test('wide rolling plains can be graded into a large continuous building area',()=>{
 const sample=(x,z)=>({height:10+x*.12+z*.06,slope:8,kind:'pianura'});
 const p=chooseVillageTerrace({x:0,y:10,z:0},sample);
 assert.ok(p&&p.tiles>=32);
 const ground=(x,z)=>({x,z,y:gradedHeight(x,sample(x,z).height,z,p)});
 const village=validateVillageSite(p,ground,()=>({buildable:true}),{tiles:32});
 assert.equal(village.validCount,1024);
 assert.equal(terraceWeight(p.x+p.half+p.blend,p.z,p),0);
 assert.ok(Math.abs(gradedHeight(p.x,100,p.z,p)-100)<=GRADE_MAX_DELTA+1e-10);
});
test('water, forests, mountains and protected original objects are not graded',()=>{
 for(const kind of ['mare','foresta','roccia','neve'])assert.equal(chooseVillageTerrace({x:0,y:10,z:0},()=>({height:10,slope:0,kind})),null);
 assert.equal(chooseVillageTerrace({x:0,y:10,z:0},()=>({height:10,slope:60,kind:'pianura'})),null);
 assert.equal(chooseVillageTerrace({x:0,y:10,z:0},()=>({height:10,slope:0,kind:'pianura'}),{blocked:()=>true}),null);
});
test('mesh grading preserves XZ area and interpolates UVs on shared edges',()=>{
 const p={x:0,z:0,y:10,half:1,blend:1.44};
 const a=[-3,9.5,-3,0,0],b=[3,10.5,-3,1,0],c=[3,10.5,3,1,1],d=[-3,9.5,3,0,1];
 const t1=gradeTriangle([a,b,c],p),t2=gradeTriangle([a,c,d],p);
 const area=ts=>ts.reduce((s,[a,b,c])=>s+Math.abs((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]))/2,0);
 assert.ok(Math.abs(area(t1)+area(t2)-36)<1e-6);
 const vertices=t1.flat().concat(t2.flat());
 for(const v of vertices){assert.ok(Math.abs(v[3]-(v[0]+3)/6)<1e-7);assert.ok(Math.abs(v[4]-(v[2]+3)/6)<1e-7)}
 const diagonal=ts=>new Set(ts.flat().filter(v=>Math.abs(v[0]-v[2])<1e-7).map(v=>v.slice(0,3).map(n=>n.toFixed(6)).join(':')));
 assert.deepEqual(diagonal(t1),diagonal(t2));
 const outside=[[5,8,5,0,0],[6,9,5,1,0],[5,8,6,0,1]];
 assert.equal(gradeTriangle(outside,p)[0],outside);
});
test('game uses original geometry grading and starts focused on hero, not city panorama',()=>{
 const html=readFileSync(new URL('../authentic.html',import.meta.url),'utf8');
 assert.match(html,/mesh\.geometry=geo/);
 assert.match(html,/buildSurfaceIndex\(\);\n \/\/ A prepared terrace/);
 assert.match(html,/const terrace=prepareVillageTerrain\(pos\)/);
 assert.match(html,/HERO_START_ZOOM=\.65/);
 assert.match(html,/view\.span=HERO_START_ZOOM;setCamera\(\)/);
 assert.match(html,/foundingTiles:tiles/);
});

test('a protected fringe does not prevent grading a contiguous large meadow',()=>{
 const sample=(x,z)=>({height:15+x*.32+z*.10,slope:20,kind:x>2.8?'foresta':'pianura'});
 const p=chooseVillageTerrace({x:0,y:15,z:0},sample);
 assert.ok(p&&p.tiles>=32);
 const protectedX=p.x+p.half+p.blend+1;
 assert.equal(gradedHeight(protectedX,17,p.z,p),17);
 const safe=(x,z)=>({x,z,y:gradedHeight(x,sample(x,z).height,z,p)});
 const village=validateVillageSite(p,safe,(x,z)=>({buildable:sample(x,z).kind==='pianura'}),{tiles:32});
 assert.ok(village.ok&&village.validCount>=700);
});
test('moderate relief above the previous 0.9 limit is actually flattened',()=>{
 const sample=(x,z)=>({height:20+.35*x+.12*z,slope:23,kind:'pianura'});
 const p=chooseVillageTerrace({x:0,y:20,z:0},sample);
 assert.ok(p&&p.tiles===64);
 assert.ok(Math.abs(gradedHeight(p.x+2,sample(p.x+2,p.z).height,p.z,p)-p.y)<.001);
});

test('fallback can select a smaller terrace after a failed geometry validation',()=>{
 const sample=(x,z)=>({height:15+.1*x,slope:6,kind:'pianura'});
 const p=chooseVillageTerrace({x:0,y:15,z:0},sample,{maxTiles:32});
 assert.ok(p&&p.tiles===32);
 const html=readFileSync(new URL('../authentic.html',import.meta.url),'utf8');
 assert.match(html,/prepareVillageTerrain\(spawn,tiles-16\)/);
});

test('strong grading flattens grassy slopes with more than 2.4 units of vertical relief',()=>{
 const sample=(x,z)=>({height:30+1.25*x,slope:Math.atan(1.25)*180/Math.PI,kind:'pianura'});
 const p=chooseVillageTerrace({x:0,y:30,z:0},sample);
 assert.ok(p&&p.tiles===64);
 assert.equal(GRADE_MAX_DELTA,8);
 assert.ok(Math.abs(sample(p.x+3,p.z).height-p.y)>2.4);
 const ground=(x,z)=>({x,z,y:gradedHeight(x,sample(x,z).height,z,p)});
 const village=validateVillageSite(p,ground,()=>({buildable:true}),{tiles:64});
 assert.ok(village.ok);
 assert.equal(village.validCount,4096);
 assert.equal(gradedHeight(p.x+p.half+p.blend+1,40,p.z,p),40);
});

test('grass atlas color noise may be graded, isolated homogeneous forest is preserved',()=>{
 const grass={height:10,slope:20,rgb:[120,125,70]};
 const forest={height:10,slope:20,rgb:[70,110,60]};
 const snow={height:10,slope:20,rgb:[200,200,200]};
 assert.equal(gradingTerrainSample(0,0,(x,z)=>x===0&&z===0?forest:grass,0).kind,'pianura');
 assert.equal(gradingTerrainSample(0,0,()=>forest,0).kind,'foresta');
 assert.equal(gradingTerrainSample(0,0,()=>snow,0).kind,'neve');
 const p={x:0,z:0,y:10,half:2,blend:1};
 assert.equal(classifiedGradedTerrain(0,0,{...forest,slope:0},p).buildable,true);
 assert.equal(classifiedGradedTerrain(0,0,{...forest,height:11,slope:0},p).buildable,false);
 assert.equal(classifiedGradedTerrain(0,0,{...snow,slope:0},p).buildable,false);
 assert.equal(classifiedGradedTerrain(4,0,{...forest,slope:0},p).buildable,false);
});
