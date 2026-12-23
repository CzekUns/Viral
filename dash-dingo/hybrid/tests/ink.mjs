import assert from 'node:assert/strict';
import {Mesh} from '../engine.mjs';
// Regression: outlines follow actual polygon faces but never draw the diagonal
// introduced by turning a four-sided face into two GL triangles.
const mesh=new Mesh();
mesh.quad([0,0,0],[2,0,0],[2,2,0],[0,2,0],'#beb097');
assert.equal(mesh.v.length/9,6);
assert.equal(mesh.edges.length,2);
assert.deepEqual(mesh.edges[0],[1,0,1]);
assert.deepEqual(mesh.edges[1],[1,1,0]);
let uploaded;
const gl={ARRAY_BUFFER:1,STATIC_DRAW:2,createBuffer:()=>({}),bindBuffer:()=>{},bufferData:(_target,data)=>uploaded=data};
const b=mesh.upload(gl);
assert.equal(b.n,6);
assert.equal(uploaded.length,6*15,'Each vertex must have position, normal, color, barycentrics and edge mask');
for(let v=0;v<6;v++){
 const o=v*15;
 assert.equal([...uploaded.slice(o+9,o+12)].reduce((a,c)=>a+c,0),1,'Barycentric vertex coordinate');
 assert.deepEqual([...uploaded.slice(o+12,o+15)],mesh.edges[(v/3)|0]);
}
const world=new Mesh();world.box(0,0,0,2,2,2,'#ac997f');
assert.equal(world.edges.length,12);
assert.equal(world.upload(gl).n,36);
console.log('PASS ink: edge masks hide quad diagonals, atlas vertex stride 60 bytes, solid mesh outlined');
