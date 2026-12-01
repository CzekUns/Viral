import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {HOUSE_ATLAS_URI,HOUSE_ATLAS_NAMES,HOUSE_ATLAS_TILE_PIXELS} from '../house-atlas-preview.js';
import {HOUSE_STYLES,BURMECIA_VARIANTS,LINDBLUM_VARIANTS,LINDBLUM_HOUSES,CLEYRA_VARIANTS,CLEYRA_HOUSES,TRENO_VARIANTS,TRENO_HOUSES,BLACKMAGE_VARIANTS,BLACKMAGE_HOUSES,HOUSE_FOOTPRINT,houseSpriteWidth,houseVariant,makeHouseSprite,safeHouseStyle,loadHouseAtlas} from '../house-sprites.js';

test('three approved houses are embedded as genuine transparent WebP, not placeholders',()=>{
 assert.deepEqual(HOUSE_STYLES,['alexandria','lindblum','burmecia','cleyra','treno','blackmage']);
 assert.deepEqual(HOUSE_ATLAS_NAMES,HOUSE_STYLES.slice(0,3));
 const b64=HOUSE_ATLAS_URI.split(',')[1];
 const bytes=Buffer.from(b64,'base64');
 assert.equal(bytes.subarray(0,4).toString(),'RIFF');
 assert.equal(bytes.subarray(8,12).toString(),'WEBP');
 assert.equal(bytes.readUInt32LE(4)+8,bytes.length);
 assert.ok(bytes.length>30000&&bytes.length<60000);
 assert.equal(HOUSE_ATLAS_TILE_PIXELS,256);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'5d92e8625e3ba3e18eb3e7671564e013f2b1d1ec763bfa68b776fa932e87f7ef',
  'the in-game texture must be the new 256px three-city redraw, not the old atlas');
 // VP8X canvas width/height (3 bytes, little-endian, stored as size-1).
 assert.equal(bytes.subarray(12,16).toString(),'VP8X');
 const width=bytes[24]+(bytes[25]<<8)+(bytes[26]<<16)+1;
 const height=bytes[27]+(bytes[28]<<8)+(bytes[29]<<16)+1;
 assert.equal(width,768);
 assert.equal(height,256);
 assert.ok((bytes[20]&0x10)!==0,'expect WebP alpha channel for overlay');
});

test('regional styles are safe and the actual renderer remains a 2D Sprite',()=>{
 assert.equal(safeHouseStyle('BURMECIA'),'burmecia');
 assert.equal(safeHouseStyle('Lindblum'),'lindblum');
 assert.equal(safeHouseStyle('n/a'),'alexandria');
 class Material{constructor(props){Object.assign(this,props)}}
 class Sprite{constructor(mat){this.material=mat;this.userData={};
  this.center={set:(x,y)=>{this.pivot=[x,y]}};
  this.scale={set:(x,y,z)=>{this.size=[x,y,z]}};
 }}
 const sprite=makeHouseSprite({SpriteMaterial:Material,Sprite}, {id:'texture'},.42,.44);
 assert.deepEqual(sprite.size,[.42,.44,1]);
 assert.deepEqual(sprite.pivot,[.5,.20],'house is anchored at feet/ground');
 assert.equal(sprite.material.transparent,true);
 assert.equal(sprite.material.depthWrite,false);
 assert.equal(sprite.material.map.id,'texture');
 assert.equal(sprite.renderOrder,6);
 assert.equal(makeHouseSprite({SpriteMaterial:Material,Sprite},null),null);
});

test('embedded image can be split into three UV-aligned strips without network requests',async()=>{
 class Vec2{constructor(){this.x=0;this.y=0}set(x,y){this.x=x;this.y=y}}
 class Texture{constructor(){this.offset=new Vec2();this.repeat=new Vec2()}
  clone(){return new Texture()}dispose(){this.disposed=true}}
 class TextureLoader{async loadAsync(src){
  assert.ok(src.startsWith('data:image/webp;base64,')||src.endsWith('burmecia-atlas-12.webp')||src.endsWith('lindblum-atlas-12.webp')||src.endsWith('cleyra-atlas-12.webp')||src.endsWith('treno-atlas-12.webp')||src.endsWith('blackmage-atlas-12.webp'));
  return new Texture();
 }}
 const THREE={TextureLoader,SRGBColorSpace:'srgb',LinearFilter:2,NearestFilter:3};
 const atlas=await loadHouseAtlas(THREE);
 for(let i=0;i<3;i++){
  const item=atlas.textures[HOUSE_STYLES[i]];
  assert.ok(item);
  assert.ok(Math.abs(item.repeat.x-1/3)<1e-9);
  assert.ok(Math.abs(item.offset.x-i/3)<1e-9);
  assert.equal(item.colorSpace,'srgb');
  assert.equal(item.magFilter,2,'smooth filtering for 256px overhead house illustrations');
 }
 atlas.dispose();
 assert.equal(BURMECIA_VARIANTS.length,12);
 assert.equal(houseVariant('burmecia',12,atlas.textures),BURMECIA_VARIANTS[0]);
 assert.ok(BURMECIA_VARIANTS.every(x=>atlas.textures[x].disposed));
 assert.ok(LINDBLUM_VARIANTS.every(x=>atlas.textures[x].disposed));
 assert.equal(LINDBLUM_HOUSES.length,3);
 assert.equal(houseVariant('lindblum',3,atlas.textures),LINDBLUM_HOUSES[0]);
 assert.equal(houseVariant('lindblum',1,{}),'lindblum');
 assert.equal(CLEYRA_VARIANTS.length,12);
 assert.equal(CLEYRA_HOUSES.length,4);
 assert.equal(houseVariant('cleyra',4,atlas.textures),CLEYRA_HOUSES[0]);
 assert.ok(CLEYRA_VARIANTS.every(x=>atlas.textures[x].disposed));
 assert.equal(TRENO_VARIANTS.length,12);
 assert.equal(TRENO_HOUSES.length,4);
 assert.equal(houseVariant('treno',4,atlas.textures),TRENO_HOUSES[0]);
 assert.ok(TRENO_VARIANTS.every(x=>atlas.textures[x].disposed));
 assert.equal(BLACKMAGE_VARIANTS.length,12);
 assert.equal(BLACKMAGE_HOUSES.length,3);
 assert.equal(houseVariant('blackmage',3,atlas.textures),BLACKMAGE_HOUSES[0]);
 assert.ok(BLACKMAGE_VARIANTS.every(x=>atlas.textures[x].disposed));
 assert.ok(HOUSE_STYLES.every(x=>atlas.textures[x].disposed));
});

test('main game exposes pre-founding comparison and three switchable city styles',()=>{
 const html=readFileSync(new URL('../authentic.html',import.meta.url),'utf8');
 assert.match(html,/data-house-preview="all"/);
 for(const city of HOUSE_STYLES)assert.match(html,new RegExp('data-house-style="'+city+'"'));
 assert.match(html,/function showHouseComparison\(city='burmecia'\)/);
 assert.match(html,/houseTextures:houseAtlas\?\.textures\|\|null,houseStyle/);
 assert.match(html,/cityBuilder\?\.setHouseStyle\(houseStyle\)/);
 assert.match(html,/function clearHousePreview\(\)/);
});

test('house visuals are compact and characters remain readable on phone',()=>{
 const html=readFileSync(new URL('../authentic.html',import.meta.url),'utf8');
 const builder=readFileSync(new URL('../village-builder.js',import.meta.url),'utf8');
 assert.match(html,/UNIT_WORLD_HEIGHT=\.083/);
 assert.match(html,/makeHouseSprite\(THREE,atlas\.textures\[styles\[index\]\],houseSpriteWidth\(CITY_TILE,n\)\)/);
 assert.match(builder,/house:\{w:HOUSE_FOOTPRINT,h:HOUSE_FOOTPRINT\}/);
 assert.equal(HOUSE_FOOTPRINT,2);
 assert.equal(houseSpriteWidth(.12),.24*Math.SQRT2*.96);
 assert.match(builder,/houseSpriteWidth\(CITY_TILE,w\)/);
 assert.match(html,/view\.span=2\.1;setCamera\(\)/);
});

test('Burmecia atlas contains twelve actual 256×320 sprites with alpha',()=>{
 const b=readFileSync(new URL('../assets/buildings/burmecia-atlas-12.webp',import.meta.url));
 assert.equal(b.subarray(0,4).toString(),'RIFF');assert.equal(b.subarray(8,12).toString(),'WEBP');
 assert.equal(b.readUInt32LE(4)+8,b.length);assert.ok((b[20]&16)!==0);
 assert.equal(b.readUIntLE(24,3)+1,1024);assert.equal(b.readUIntLE(27,3)+1,960);
});

test('sprite foundation is not cut by flat terrain: adjust only view-space depth',()=>{
 class Material{constructor(p){Object.assign(this,p)}}
 class Sprite{constructor(material){this.material=material;this.userData={};this.center={set(){}};this.scale={set(){}}}}
 const s=makeHouseSprite({SpriteMaterial:Material,Sprite},{id:'test'});
 const shader={vertexShader:'mvPosition.xy += rotatedPosition;\n gl_Position = projectionMatrix * mvPosition;'};
 s.material.onBeforeCompile(shader);
 assert.match(shader.vertexShader,/mvPosition\.z \+= max\(0\.0, -rotatedPosition\.y\)/);
 assert.ok(shader.vertexShader.includes('mvPosition.xy += rotatedPosition;'));
 assert.notEqual(s.material.depthTest,false);
});

test('Lindblum atlas contains 12 transparent 256x320 sprites and a dedicated preview',()=>{
 const b=readFileSync(new URL('../assets/buildings/lindblum-atlas-12.webp',import.meta.url));
 assert.equal(b.subarray(0,4).toString(),'RIFF');assert.equal(b.subarray(8,12).toString(),'WEBP');
 assert.equal(b.readUInt32LE(4)+8,b.length);assert.ok((b[20]&16)!==0);
 assert.equal(b.readUIntLE(24,3)+1,1024);assert.equal(b.readUIntLE(27,3)+1,960);
 assert.equal(LINDBLUM_VARIANTS.length,12);
 assert.match(readFileSync(new URL('../authentic.html',import.meta.url),'utf8'),/data-house-preview="lindblum"/);
});

test('Cleyra atlas has 12 alpha sprites and dedicated comparison',()=>{
 const b=readFileSync(new URL('../assets/buildings/cleyra-atlas-12.webp',import.meta.url));
 assert.equal(b.subarray(0,4).toString(),'RIFF');assert.equal(b.subarray(8,12).toString(),'WEBP');
 assert.equal(b.readUInt32LE(4)+8,b.length);assert.ok((b[20]&16)!==0);
 assert.equal(b.readUIntLE(24,3)+1,1024);assert.equal(b.readUIntLE(27,3)+1,960);
 assert.equal(safeHouseStyle('Cleyra'),'cleyra');
 assert.match(readFileSync(new URL('../authentic.html',import.meta.url),'utf8'),/data-house-preview="cleyra"/);
});

test('Treno atlas has 12 alpha sprites and dedicated comparison',()=>{
 const b=readFileSync(new URL('../assets/buildings/treno-atlas-12.webp',import.meta.url));
 assert.equal(b.subarray(0,4).toString(),'RIFF');assert.equal(b.subarray(8,12).toString(),'WEBP');
 assert.equal(b.readUInt32LE(4)+8,b.length);assert.ok((b[20]&16)!==0);
 assert.equal(b.readUIntLE(24,3)+1,1024);assert.equal(b.readUIntLE(27,3)+1,960);
 assert.equal(safeHouseStyle('Treno'),'treno');
 assert.match(readFileSync(new URL('../authentic.html',import.meta.url),'utf8'),/data-house-preview="treno"/);
});

test('Black Mage Village has 12 transparent 256x320 sprites and a dedicated preview',()=>{
 const b=readFileSync(new URL('../assets/buildings/blackmage-atlas-12.webp',import.meta.url));
 assert.equal(b.subarray(0,4).toString(),'RIFF');assert.equal(b.subarray(8,12).toString(),'WEBP');
 assert.equal(b.readUInt32LE(4)+8,b.length);assert.ok((b[20]&16)!==0);
 assert.equal(b.readUIntLE(24,3)+1,1024);assert.equal(b.readUIntLE(27,3)+1,960);
 assert.match(readFileSync(new URL('../authentic.html',import.meta.url),'utf8'),/data-house-preview="blackmage"/);
});
