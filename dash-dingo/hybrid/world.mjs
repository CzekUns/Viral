import {Mesh} from './engine.mjs';
const r=(i)=>{const a=Math.sin(i*123.541+43.5)*43758.5453;return a-Math.floor(a)};
export const WE_SEGMENTS=[{a:0,b:16,y:0},{a:19,b:34,y:.55},{a:37,b:51,y:.35},{a:54,b:67,y:1},{a:70,b:86,y:.35},{a:89,b:107,y:.65}];
export const WE_GEMS=[{x:10,y:2.1},{x:25,y:2.55},{x:43,y:2.4},{x:61,y:3},{x:76,y:2.25},{x:99,y:2.55}];
export const WE_ENEMIES=[{x:26,a:23,b:31},{x:45,a:39,b:49},{x:78,a:72,b:82},{x:94,a:91,b:101}];
export const NS_OBSTACLES=[{d:20,lane:0},{d:33,lane:-1},{d:44,lane:1},{d:58,lane:0},{d:72,lane:1},{d:87,lane:-1},{d:103,lane:0},{d:118,lane:-1},{d:133,lane:1},{d:147,lane:0}];
export const NS_GEMS=[{d:12,lane:1},{d:31,lane:0},{d:50,lane:-1},{d:69,lane:1},{d:92,lane:-1},{d:119,lane:0},{d:143,lane:1}];
// Breakable crates (gate-door asset) and floating totem shields. Drops are original rewards.
export const WE_CRATES=[{x:12.5,y:0,drop:'relic'},{x:21.5,y:.55,drop:'relic'},{x:40.5,y:.35,drop:'shield'},{x:58,y:1,drop:'relic'},{x:72.5,y:.35,drop:'relic'},{x:84,y:.35,drop:'relic'},{x:93,y:.65,drop:'shield'},{x:100,y:.65,drop:'relic'}];
export const WE_MASKS=[{x:30.5,y:2.35},{x:80.2,y:2.3}];
export const NS_CRATES=[{d:18,lane:0,drop:'relic'},{d:40,lane:-.85,drop:'relic'},{d:64,lane:.85,drop:'shield'},{d:98,lane:0,drop:'relic'},{d:124,lane:-.85,drop:'relic'},{d:150,lane:.85,drop:'relic'}];
export const NS_MASKS=[{d:52,lane:0}];
export const BOSS_ARENA={min:1.6,max:25.2,floorY:0};
const plants=[];
function sceneryRock(m,x,z,s=1,seed=1){m.rock(x,0,z,.8*s,.6*s,seed,'#a49d83');if(seed%3===0)m.rock(x+.55*s,0,z-.2*s,.4*s,.3*s,seed+1,'#c7bd99')}
function fallenPillar(m,x,z,len=2.8){m.box(x,.13,z,len,.45,.8,'#aaa68f');m.rock(x-len*.5,.1,z,.7,.5,20,'#c3b397')}
function platform(m,s,i){const w=s.b-s.a, x=(s.a+s.b)/2,top=s.y;
 m.box(x,top-1.9,0,w,1.9,6.6,i%2?'#9b795a':'#957252');
 m.box(x,top-.24,0,w,.24,7.15,'#b4aa7e','#92ac60');
 m.box(x,top-.055,0,w,.08,6.95,'#78a450','#a1b969');
 // front masonry has discontinuous blocks, rubble, not a row of cubes.
 for(let px=s.a+.8;px<s.b-1.2;px+=2.65){const h=.42+.22*r(px+i);m.rock(px,top-1.8,3.54,.56,h,px*.4,'#c4b397')}
}
function randomBush(m,x,z,i){const xx=x+(r(i)*.55),zz=z+(r(i+1)*.45);sceneryRock(m,xx,zz,.7,i);plants.push({name:'plant',x:xx,y:.05,z:zz+0.15,w:2.6,h:1.55,seed:i})}
export function buildWE(){const m=new Mesh();plants.length=0;const cards=[];
 // A continuous distant cliff and lowered foreground embankment anchor all scenery.
 m.box(54,-4.2,-11.0,115,4.2,17,'#91856b','#91aa72');
 // Foreground intentionally left open; avoids a solid wall in front of the camera.
 for(const [i,s] of WE_SEGMENTS.entries()){
  platform(m,s,i);
  for(let x=s.a+2.7;x<s.b-1;x+=5.2){cards.push({name:'grass-long',x,y:s.y-1.48,z:3.87,w:5.8,h:1.55});}
  for(let k=0;k<3;k++){const x=s.a+2.5+k*4.9,z=-6.5-r(i*5+k)*6;sceneryRock(m,x,z,1.0+k*.3,31+i*5+k);cards.push({name:'plant',x:x+1.3,y:.1,z:z+.25,w:2.5,h:1.65})}
 }
 // ruined portal, half-buried monuments, aqueduct: physically volumetric 3D meshes.
 m.arch(6,0,-6,2.1,2.9,1.6,'#cfbca0');m.box(6,.0,-6.9,7,.65,1.85,'#a99a84');
 cards.push({name:'gate-frame',x:5.8,y:.05,z:-4.8,w:7.0,h:6.25});cards.push({name:'gate-door',x:5.8,y:.05,z:-4.50,w:4.7,h:4.6});
 for(const px of [22,49,84]){m.arch(px,0,-10,2.1,2.72,1.65,'#bdb59b');m.column(px-5,0,-11,4.7,.58,'#b8ab90');m.column(px+5,0,-11,3.5,.64,'#b8ab90');}
 for(const px of [31,58,98]){m.column(px,0,-7.8,2.5+2*r(px),.6,'#cdb797');fallenPillar(m,px+2,-8.5,2.1)}
 for(let i=0;i<25;i++){let x=2+i*4.05,z=-9.2-r(i)*3.2;randomBush(m,x,z,i+70)}
 // Foreground rubble only where a walkable slab actually supports it.
 cards.push(...plants);
 for(const [i,p] of WE_GEMS.entries()) cards.push({name:'gem',x:p.x,y:p.y,z:1.15,w:1.15,h:1.4,gemi:i});
 for(const p of [13,41,69,101])cards.push({name:'stone-pillar',x:p,y:.05,z:5.45,w:2,h:3.6});
 cards.push({name:'torch',x:103.5,y:.65,z:1.8,w:2.0,h:3.3});
 return {mesh:m,cards};
}
export function buildBoss(){const m=new Mesh(),cards=[];
 // Ruined arena: real 3D platform, columns and broken arches behind the guardian.
 m.box(13.5,-1.4,0,27,1.4,9,'#9b8767');
 m.box(13.5,-.16,0,27,.16,9.2,'#beb49a','#c8bda1');
 m.box(13.5,-.7,-4.9,27,1.1,1.1,'#8b7c63','#a3967b');
 for(const x of [0.4,6.2,13.2,20.2,26.6]){m.column(x,0,-4.4,4.2+r(x+3)*1.2,.65,'#bfb297')}
 m.arch(6.4,0,-5.3,2.0,2.8,1.2,'#c7b89c');m.arch(20.4,0,-5.3,2.0,2.8,1.2,'#c7b89c');
 for(let i=0;i<10;i++){const x=1+i*2.6,z=-5.6-r(i)*1.4;m.rock(x,0,z,.8+r(i)*.5,50+i,'#ada58d')}
 for(const x of [2.5,9.5,16.5,24])cards.push({name:'plant',x,y:0,z:-3.4,w:2.8,h:1.85});
 cards.push({name:'torch',x:7,y:.95,z:-3.2,w:1.9,h:3.2});cards.push({name:'torch',x:19,y:.95,z:-3.2,w:1.9,h:3.2});
 cards.push({name:'stone-pillar',x:25.6,y:.05,z:1.4,w:1.8,h:3.2});
 return {mesh:m,cards};
}
export function buildNS(){const m=new Mesh(),cards=[];
 // Actual 3D earth at both sides of the route, so the causeway is not floating in the sky.
 for(let d=0;d<190;d+=8){for(const side of [-1,1]){m.box(side*13,-3.25,-d-4,17.5,3.06,8.05,'#8f7658','#82a065');m.box(side*13,-.25,-d-4,17.3,.14,8.05,'#7c9563','#b2b47a')}}
 // A real 3D causeway extending into depth (forward is -Z), textured 2D accent objects.
 for(let d=0;d<190;d+=8){m.box(0,-.52,-d-4,9.0,.52,8.02,d%16===0?'#ab9b80':'#a79a83');m.box(0,-.05,-d-4,8.6,.05,7.96,'#bdb3a0','#cec9aa');
  for(const x of [-4.6,4.6]){m.box(x,-.25,-d-4,.42,.6,8,'#7c735f');}
  for(let q=0;q<3;q++){let cx=(r(d+q*7)-.5)*7,cz=-d-r(d*q+2)*8;if(Math.abs(cx)>3.2)m.rock(cx,.0,cz,.7,.45,d+q,'#b6ad93')}
 }
 // Road markers are offset, stones and columns show genuine perspective as Dash runs.
 for(let d=15;d<165;d+=21){let x=6.9,z=-d;
  m.column(-x,0,z,2.8+r(d)*2,.66,'#c0b49a');m.column(x,0,z,2.7+r(d+3)*1.5,.6,'#bba98d');
  if(d%2){m.arch(0,0,z,4.7,5.25,1.2,'#b5a98d')}
  m.rock(-7.3,0,z+2,1.5,1.1,d,'#beb29a');m.rock(7.7,0,z-2,1.55,.9,d+4,'#c6b7a2');
  cards.push({name:'plant',x:-7,y:0,z:z+1.6,w:3.0,h:2.1});cards.push({name:'plant',x:7.5,y:0,z:z-.9,w:3.1,h:2.15});
 }
 for(const d of [23,65,112,154]){m.arch(0,0,-d,4.4,5.1,1.55,'#c9b99b');}
 for(let i=0;i<18;i++){const d=5+i*9.5,side=i%2?1:-1;sceneryRock(m,side*(7+r(i+15)*4),-d,.6+r(i)*.65,100+i)}
 for(const [i,o] of NS_GEMS.entries()) cards.push({name:'gem',x:o.lane*2.5,y:.5,z:-o.d,w:1.15,h:1.45,gemi:i});
 return {mesh:m,cards};
}
