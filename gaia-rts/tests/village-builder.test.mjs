import test from 'node:test';
import assert from 'node:assert/strict';
import {validateVillageSite,createGaiaVillage,VILLAGE_TILES,VILLAGE_COSTS} from '../village-builder.js';

class V3{
 constructor(x=0,y=0,z=0){this.set(x,y,z)}
 set(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;return this}
}
class Obj{
 constructor(){this.children=[];this.position=new V3();this.rotation={x:0,y:0,z:0}}
 add(x){this.children.push(x)}
 remove(x){this.children=this.children.filter(y=>y!==x)}
 traverse(cb){cb(this);for(const c of this.children)c.traverse?.(cb)}
}
class Geo{dispose(){}setFromPoints(p){this.points=p;return this}}
class Mat{dispose(){}}
class Mesh extends Obj{constructor(geometry,material){super();this.geometry=geometry;this.material=material}}
class LineLoop extends Mesh{}
class GridHelper extends Obj{constructor(){super();this.material={}}}
const THREE={Group:Obj,Mesh,GridHelper,Vector3:V3,LineLoop,BufferGeometry:Geo,
 LineBasicMaterial:Mat,MeshStandardMaterial:Mat,PlaneGeometry:Geo,
 BoxGeometry:Geo,ConeGeometry:Geo,DoubleSide:2};
const floor=(x,z)=>new V3(x,0,z);
const grass=()=>({kind:'pianura',buildable:true,reason:''});
test('founding checks the entire 16x16 footprint, not only the centre',()=>{
 const center={x:0,z:0};
 assert.equal(VILLAGE_TILES,16);
 assert.equal(validateVillageSite(center,floor,grass).ok,true);
 const mountain=(x,z)=>x>.3?{buildable:false,kind:'montagna',reason:'Pendio ripido'}:grass();
 assert.equal(validateVillageSite(center,floor,mountain).ok,false);
 const water=(x,z)=>x>.3?{buildable:false,kind:'mare',reason:'Mare'}:grass();
 assert.equal(validateVillageSite(center,floor,water).ok,false);
});
test('a mountain in the relief under a village forbids a floating plateau',()=>{
 const hill=(x,z)=>new V3(x,x>.1?1.2:0,z);
 const valid=validateVillageSite({x:0,z:0},hill,grass);
 assert.equal(valid.ok,false);
 assert.match(valid.reason,/irregolare/);
});
test('starting village has zero built houses, zero resources and only 256 tiles',()=>{
 const scene=new Obj(),city=createGaiaVillage({THREE,scene,center:{x:0,z:0},
  getGround:floor,terrainAt:grass});
 assert.equal(city.ok,true);
 assert.equal(city.tileCount,256);
 assert.equal(city.buildings.length,0);
 assert.equal(city.resources.length,0);
 assert.equal(city.districts.length,1);
 assert.ok(scene.children.includes(city.group));
 assert.equal(VILLAGE_COSTS.expansion,120);
 city.dispose();
 assert.ok(!scene.children.includes(city.group));
});
test('building and expansion are paid actions in adjacent plots, never automatic',()=>{
 const scene=new Obj(),city=createGaiaVillage({THREE,scene,center:{x:0,z:0},
  getGround:floor,terrainAt:grass});
 assert.equal(city.click('house',{x:0,z:0}).ok,true);
 assert.equal(city.buildings.length,1);
 assert.equal(city.click('house',{x:0,z:0}).ok,false,'no overlap');
 assert.equal(city.click('expansion',{x:1.05,z:0}).ok,true);
 assert.equal(city.tileCount,512);
 assert.equal(city.click('expansion',{x:1.05,z:0}).ok,false,'no duplicate');
 assert.equal(city.click('expansion',{x:1.05,z:1.05}).ok,false,'diagonal only');
 city.dispose();
});
test('segheries only on forest and mines only on rocky locations',()=>{
 const scene=new Obj(),terrain=(x,z)=>x>3?{kind:'foresta',buildable:false}:
  x<(-3)?{kind:'roccia',buildable:false}:grass();
 const city=createGaiaVillage({THREE,scene,center:{x:0,z:0},getGround:floor,terrainAt:terrain});
 assert.equal(city.click('lumber',{x:4,z:0}).ok,true);
 assert.equal(city.click('lumber',{x:4,z:0}).ok,false);
 assert.equal(city.click('mine',{x:-4,z:0}).ok,true);
 assert.equal(city.click('mine',{x:4,z:0}).ok,false);
 assert.equal(city.resources.length,2);
 city.dispose();
});
