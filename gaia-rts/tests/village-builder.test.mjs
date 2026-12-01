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
class Geo{
 dispose(){}
 setFromPoints(p){this.points=p;return this}
 setAttribute(name,value){this[name]=value;return this}
 setIndex(indices){this.indices=indices;return this}
 computeVertexNormals(){this.normals=true}
}
class Mat{constructor(options={}){Object.assign(this,options)}dispose(){}}
class Mesh extends Obj{constructor(geometry,material){super();this.geometry=geometry;this.material=material}}
class LineLoop extends Mesh{}
class LineSegments extends Mesh{}
class Attr{constructor(array,size){this.array=array;this.itemSize=size}}
class GridHelper extends Obj{constructor(){super();this.material={}}}
const THREE={Group:Obj,Mesh,GridHelper,Vector3:V3,LineLoop,LineSegments,BufferGeometry:Geo,
 Float32BufferAttribute:Attr,LineBasicMaterial:Mat,MeshStandardMaterial:Mat,
 PlaneGeometry:Geo,BoxGeometry:Geo,ConeGeometry:Geo,DoubleSide:2};
const floor=(x,z)=>new V3(x,0,z);
const grass=()=>({kind:'pianura',buildable:true,reason:''});
test('founding validates all 256 tiles and masks protected mountain and water',()=>{
 const center={x:0,z:0};
 assert.equal(VILLAGE_TILES,16);
 const empty=validateVillageSite(center,floor,grass);
 assert.equal(empty.ok,true);
 assert.equal(empty.validCount,256);
 const mountain=(x,z)=>x>.3?{buildable:false,kind:'montagna',reason:'Pendio ripido'}:grass();
 const partial=validateVillageSite(center,floor,mountain);
 assert.equal(partial.ok,true,'safe side of the terrain remains available');
 assert.ok(partial.validCount<256&&partial.validCount>9);
 assert.equal(partial.mask[15*16+15],0);
 const water=(x,z)=>x>.3?{buildable:false,kind:'mare',reason:'Mare'}:grass();
 assert.ok(validateVillageSite(center,floor,water).validCount<256);
 assert.equal(validateVillageSite(center,floor,()=>({buildable:false})).ok,false);
});
test('high relief is draped rather than flattened, and buildings cannot bridge a cliff',()=>{
 const hill=(x,z)=>new V3(x,x>.1?1.2:0,z);
 const valid=validateVillageSite({x:0,z:0},hill,grass);
 assert.equal(valid.ok,true);
 const sampled=[...valid.heights].filter(Number.isFinite);
 assert.ok(Math.max(...sampled)-Math.min(...sampled)>1,'the source cliff is preserved');
 assert.ok(valid.validCount<256,'unsafe cliff tiles are excluded from the buildable mask');
 const scene=new Obj();
 const city=createGaiaVillage({THREE,scene,center:{x:0,z:0},getGround:hill,terrainAt:grass});
 assert.equal(city.ok,true);
 assert.equal(city.click('house',{x:.12,z:0}).ok,false,'house cannot straddle a mountain step');
 assert.ok(city.group.children[0].geometry.position.array.length>0);
 city.dispose();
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
 assert.equal(city.click('house',{x:.13,z:0}).ok,false,'one cell apart still overlaps a 2×2 footprint');
 assert.equal(city.click('house',{x:.25,z:0}).ok,true,'two cells apart fits a second house');
 assert.equal(city.click('expansion',{x:1.05,z:0}).ok,true);
 assert.equal(city.tileCount,512);
 assert.equal(city.click('expansion',{x:1.05,z:0}).ok,false,'no duplicate');
 assert.equal(city.click('expansion',{x:2.9,z:1.05}).ok,false,'diagonal only');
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

test('protected mountain squares never render tiles and reject houses',()=>{
 const terrain=(x,z)=>x>.3?{kind:'montagna',buildable:false,reason:'Montagna'}:grass();
 const scene=new Obj();
 const city=createGaiaVillage({THREE,scene,center:{x:0,z:0},getGround:floor,terrainAt:terrain});
 assert.equal(city.ok,true);
 assert.ok(city.buildableTileCount<city.tileCount);
 assert.equal(city.click('house',{x:.7,z:0}).ok,false);
 const shadedTiles=city.group.children.find(o=>o.geometry?.indices);
 assert.equal(shadedTiles.geometry.indices.length/6,city.buildableTileCount,
  'one quad only for each safe tile, no mountain overlay');
 city.dispose();
});

test('a village in preview mode never creates buildings and can become committed',()=>{
 const scene=new Obj();
 const city=createGaiaVillage({THREE,scene,center:{x:0,z:0},
  getGround:floor,terrainAt:grass,preview:true});
 assert.equal(city.ok,true);
 assert.equal(city.buildings.length,0);
 assert.equal(city.resources.length,0);
 const patch=city.group.children.find(o=>o.geometry?.indices);
 assert.ok(patch);
 assert.equal(patch.material.opacity,.24,'preview is deliberately translucent');
 city.setPreview(false);
 assert.equal(patch.material.opacity,.45,'confirmation reveals the owned cells');
 city.dispose();
});
test('each tile has separate corner heights, preventing raised flat patches over slopes',()=>{
 const inclined=(x,z)=>new V3(x,x*.20+z*.05,z);
 const scene=new Obj();
 const village=createGaiaVillage({THREE,scene,center:{x:0,z:0},
  getGround:inclined,terrainAt:grass});
 assert.equal(village.ok,true);
 const patch=village.group.children.find(o=>o.geometry?.indices);
 const vertex=patch.geometry.position.array;
 assert.notEqual(vertex[1],vertex[4],'corners follow the original hillside');
 assert.notEqual(vertex[1],vertex[7],'four corner samples are not a floating flat quad');
 village.dispose();
});
test('unreachable isolated safe islands are excluded from village owned tiles',()=>{
 const isolated=(x,z)=>(
  (x<-.24||x>.24)?grass():{kind:'montagna',buildable:false});
 const valid=validateVillageSite({x:0,z:0},floor,isolated);
 assert.equal(valid.ok,true);
 assert.ok(valid.mask.some(v=>v===0));
 const west=valid.mask[8*16+1],east=valid.mask[8*16+14];
 assert.ok(west!==east,'only one continuous component is owned');
});

test('prepared 32x32 village holds 1024 tiles and expands with the same 16x16 lattice',()=>{
 const scene=new Obj(),city=createGaiaVillage({THREE,scene,center:{x:0,z:0},getGround:floor,terrainAt:grass,tiles:32});
 assert.equal(city.tileCount,1024);assert.equal(city.buildableTileCount,1024);
 assert.equal(city.click('expansion',{x:2.1,z:0}).ok,true);
 assert.equal(city.tileCount,1280);city.dispose();
});

test('large prepared 64x64 village has 4096 tiles without changing single tile size',()=>{
 const scene=new Obj(),city=createGaiaVillage({THREE,scene,center:{x:0,z:0},getGround:floor,terrainAt:grass,tiles:64});
 assert.equal(city.tileCount,4096);assert.equal(city.buildableTileCount,4096);
 assert.equal(city.click('house',{x:0,z:0}).ok,true);city.dispose();
});
