// Dash Dingo Hybrid — standalone WebGL2 renderer, no CDN dependency.
// Solid archaeological geometry is 3D; character, foliage and props are approved 2D art.
export const HERO_NAMES=['side-idle','side-run-a','side-run-b','side-jump','side-attack','side-hurt',...Array.from({length:4},(_,i)=>'north-'+i),...Array.from({length:4},(_,i)=>'south-'+i)];
export const PROP_NAMES=['gate-frame','gate-door','grass-long','grass-tall','grass-small','plant','totem-small','critter','gem','stair-short','stair-medium','stair-large','stone-carved','stone-pillar','torch'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=a=>{const k=Math.hypot(...a)||1;return a.map(x=>x/k)};
function lookAt(eye,target){const f=norm(sub(target,eye)),r=norm(cross(f,[0,1,0])),u=cross(r,f);return {right:r,up:u,view:new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-dot(r,eye),-dot(u,eye),dot(f,eye),1])};}
function perspective(fov,aspect,n=.1,f=420){const t=1/Math.tan(fov*Math.PI/360);return new Float32Array([t/aspect,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0])}
function mul(a,b){const o=new Float32Array(16);for(let col=0;col<4;col++)for(let row=0;row<4;row++)for(let k=0;k<4;k++)o[col*4+row]+=a[k*4+row]*b[col*4+k];return o;}
const IDENTITY=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);
function modelAt(x,y,z,scale=1,spin=0){const c=Math.cos(spin)*scale,s=Math.sin(spin)*scale;return new Float32Array([c,0,-s,0,0,scale,0,0,s,0,c,0,x,y,z,1]);}
function shader(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;}
function program(gl,v,f){const p=gl.createProgram();gl.attachShader(p,shader(gl,gl.VERTEX_SHADER,v));gl.attachShader(p,shader(gl,gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
const V_MESH=`#version 300 es
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNormal;layout(location=2) in vec3 aColor;
layout(location=3) in vec2 aUV;
layout(location=4) in vec3 aBary;
layout(location=5) in vec3 aEdgeMask;
uniform mat4 uVP;uniform mat4 uModel;
out vec3 vColor;out vec3 vNorm;out vec2 vUV;out vec3 vBary;
flat out vec3 vEdgeMask;
void main(){vec4 wp=uModel*vec4(aPos,1.);gl_Position=uVP*wp;
vNorm=mat3(uModel)*aNormal;vColor=aColor;vUV=aUV;vBary=aBary;vEdgeMask=aEdgeMask;}`;
const F_MESH=`#version 300 es
precision highp float;
in vec3 vColor;in vec3 vNorm;in vec2 vUV;in vec3 vBary;
flat in vec3 vEdgeMask;
uniform float uInkWidth;
uniform sampler2D uTexture;
uniform float uUseTexture;
out vec4 outColor;
void main(){
 vec3 n=normalize(vNorm);
 float light=max(.12,dot(n,normalize(vec3(-.48,.9,.6))));
 float band=light>.80?1.13:light>.38?.95:.70;
 vec3 texColor = uUseTexture>0.5 ? texture(uTexture,vUV).rgb : vec3(1.0);
 vec3 color=clamp(vColor*band*texColor,0.0,1.0);
 vec3 footprint=max(fwidth(vBary)*uInkWidth,vec3(.00001));
 vec3 dist=vBary/footprint;
 float edge=min(min(vEdgeMask.x>.5?dist.x:999.,vEdgeMask.y>.5?dist.y:999.),vEdgeMask.z>.5?dist.z:999.);
 float ink=1.0-smoothstep(.45,1.15,edge);
 vec3 outline=vec3(.135,.16,.14);
 outColor=vec4(mix(color,outline,ink*.90),1.0);
}`;
const V_SPRITE=`#version 300 es
layout(location=0) in vec2 aPos;layout(location=1) in vec2 aUV;uniform mat4 uVP;uniform vec3 uCenter,uRight,uUp;uniform vec2 uSize;uniform vec4 uRect;uniform float uFlip,uTilt;out vec2 vUV;
void main(){vec2 q=vec2(aPos.x*uSize.x,aPos.y*uSize.y);float c=cos(uTilt),sn=sin(uTilt);vec2 local=vec2(q.x*c-q.y*sn,q.x*sn+q.y*c);vec3 p=uCenter+uRight*local.x+uUp*local.y;gl_Position=uVP*vec4(p,1.);vUV=uRect.xy+vec2(mix(aUV.x,1.-aUV.x,uFlip),aUV.y)*uRect.zw;}`;
const F_SPRITE=`#version 300 es
precision mediump float;in vec2 vUV;uniform sampler2D uTexture;uniform float uOpacity;out vec4 outColor;
void main(){vec4 c=texture(uTexture,vUV);if(c.a<.16)discard;outColor=vec4(c.rgb,c.a*uOpacity);}`;
const palette={sand:'#caaf87',edge:'#6c584b',earth:'#956642',soil:'#75503b',grass:'#659b4b',lightgrass:'#b0c46d',stone:'#b5b19a',limestone:'#dec89b',moss:'#729661',tint:'#a7ccc2',shade:'#597478',wood:'#926038',brick:'#aa8062'};
const rgb=hex=>{const s=hex?.startsWith('#')?hex.slice(1):hex||'999999';const v=parseInt(s,16);return [(v>>16&255)/255,(v>>8&255)/255,(v&255)/255]};
// Static triangle builder; irregular rings create rounded stones/columns rather than cubes.
export class Mesh {
 constructor(){this.v=[];this.edges=[];this.texture=null;}
 tri(a,b,c,color,edgeMask=[1,1,1]){const n=norm(cross(sub(b,a),sub(c,a))),col=Array.isArray(color)?color:rgb(color);for(const p of [a,b,c])this.v.push(...p,...n,...col);this.edges.push(edgeMask);}
 quad(a,b,c,d,color){this.tri(a,b,c,color,[1,0,1]);this.tri(a,c,d,color,[1,1,0]);}
 box(x,y,z,w,h,d,color,top=undefined){const a=x-w/2,b=x+w/2,k=z-d/2,l=z+d/2,t=y+h;const p={lbf:[a,y,l],rbf:[b,y,l],rtf:[b,t,l],ltf:[a,t,l],lbb:[a,y,k],rbb:[b,y,k],rtb:[b,t,k],ltb:[a,t,k]};
 this.quad(p.lbf,p.rbf,p.rtf,p.ltf,color);this.quad(p.rbb,p.lbb,p.ltb,p.rtb,color);this.quad(p.lbb,p.lbf,p.ltf,p.ltb,color);this.quad(p.rbf,p.rbb,p.rtb,p.rtf,color);this.quad(p.ltf,p.rtf,p.rtb,p.ltb,top||color);this.quad(p.lbb,p.rbb,p.rbf,p.lbf,color);}
 ring(x,y,z,r0,r1,h,segments=12,color='#b5b19a',jitter=.055){for(let i=0;i<segments;i++){const a=i/segments*Math.PI*2,b=(i+1)/segments*Math.PI*2;const s0=1+jitter*Math.sin(i*9.1),s1=1+jitter*Math.sin((i+1)*9.1);const p0=[x+r0*s0*Math.cos(a),y,z+r0*s0*Math.sin(a)],p1=[x+r0*s1*Math.cos(b),y,z+r0*s1*Math.sin(b)],q0=[x+r1*s0*Math.cos(a),y+h,z+r1*s0*Math.sin(a)],q1=[x+r1*s1*Math.cos(b),y+h,z+r1*s1*Math.sin(b)];this.quad(p0,p1,q1,q0,color);this.tri([x,y+h,z],q0,q1,color,[1,0,0]);}}
 rock(x,y,z,r=1,h=.9,seed=0,color='#aca38c'){const n=9,top=[],bot=[];for(let i=0;i<n;i++){const t=2*Math.PI*i/n,rx=r*(.83+.2*Math.sin(i*5.7+seed)),rz=r*(.70+.14*Math.cos(i*7.9+seed));top.push([x+rx*.77*Math.cos(t),y+h*(.8+.15*Math.sin(i*7+seed)),z+rz*.77*Math.sin(t)]);bot.push([x+rx*Math.cos(t),y,z+rz*Math.sin(t)])}for(let i=0;i<n;i++){let j=(i+1)%n;this.quad(bot[i],bot[j],top[j],top[i],color);this.tri([x,y+h*.95,z],top[i],top[j],i%3===0?'#cbc2a8':color,[1,0,0])}}
 column(x,y,z,height=5,r=.54,color='#b8b29a'){this.ring(x,y,z,r*1.12,r*.97,.3,12,'#776c5d');this.ring(x,y+.28,z,r*.9,r*.82,height-.65,12,color,.045);this.ring(x,y+height-.4,z,r*.98,r*1.3,.35,12,'#d3c3a2');}
 arch(cx,y,z,inner=1.65,outer=2.40,width=1.4,color='#b7ad94'){
 const mid=(inner+outer)/2;this.box(cx-mid,y,z,outer-inner,2.85,width,color);this.box(cx+mid,y,z,outer-inner,2.85,width,color);
 const front=z+width/2,back=z-width/2,seg=11;
 for(let i=0;i<seg;i++){if(i===2||i===8)continue;const a=i/seg*Math.PI,b=(i+1)/seg*Math.PI;
 const pt=(r,t,zv)=>[cx+r*Math.cos(t),y+2.85+r*Math.sin(t),zv];
 const f0=pt(inner,a,front),f1=pt(inner,b,front),f2=pt(outer,b,front),f3=pt(outer,a,front);
 const b0=pt(inner,a,back),b1=pt(inner,b,back),b2=pt(outer,b,back),b3=pt(outer,a,back);
 this.quad(f0,f1,f2,f3,color);this.quad(b3,b2,b1,b0,color);this.quad(f3,f2,b2,b3,'#d2c19e');this.quad(b0,b1,f1,f0,'#877767');this.quad(f0,f3,b3,b0,color);this.quad(f2,f1,b1,b2,color);
 }
 }
 upload(gl,buffer=null){
 // Each triangle vertex carries a barycentric coordinate and the three visible-edge flags.
 // Pass an existing buffer to update it instead of allocating a new one every frame.
 // UV is derived from normalized position so raster textures map onto low-poly geometry.
 let minX=1e9,maxX=-1e9,minY=1e9,maxY=-1e9;
 for(let i=0;i<this.v.length;i+=9){minX=Math.min(minX,this.v[i]);maxX=Math.max(maxX,this.v[i]);minY=Math.min(minY,this.v[i+1]);maxY=Math.max(maxY,this.v[i+1])}
 const rx=Math.max(1e-6,maxX-minX),ry=Math.max(1e-6,maxY-minY);
 const data=new Float32Array(this.v.length/9*17);let target=0;
 for(let t=0;t<this.edges.length;t++){
  const mask=this.edges[t];
  for(let j=0;j<3;j++){
   const src=(t*3+j)*9;
   for(let k=0;k<9;k++)data[target++]=this.v[src+k];
   data[target++]=(this.v[src]-minX)/rx;
   data[target++]=(this.v[src+1]-minY)/ry;
   for(let k=0;k<3;k++)data[target++]=Number(k===j);
   for(let k=0;k<3;k++)data[target++]=mask[k];
  }
 }
 const b=buffer||gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,buffer?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);
 return {buffer:b,n:this.v.length/9};
}
}
// Crop the large transparent margins inside the approved atlases.
// This also keeps sprites physically grounded and avoids postage-stamp character art.
const HERO_BOUNDS=[[60,47,196,246],[46,54,209,246],[44,55,211,246],[53,26,203,246],[20,69,236,246],[42,51,213,246],[62,14,193,246],[60,14,196,246],[61,14,195,246],[61,14,195,246],[57,14,199,246],[57,14,198,246],[58,14,198,246],[55,14,201,246]];
const PROP_BOUNDS=[[10,83,310,312],[40,48,280,312],[10,230,310,312],[76,186,244,312],[79,237,241,312],[59,212,261,312],[71,184,248,312],[61,211,259,312],[100,202,220,312],[91,223,228,312],[71,149,248,312],[59,81,260,312],[21,118,299,312],[78,106,242,312],[90,101,229,312]];
const cropMap=(names,bounds,cell)=>Object.fromEntries(names.map((n,i)=>{const [l,t,r,b]=bounds[i];return [n,[(i%4)*cell+l,(i/4|0)*cell+t,r-l,b-t]]}));
const HERO=cropMap(HERO_NAMES,HERO_BOUNDS,256);
const PROP=cropMap(PROP_NAMES,PROP_BOUNDS,320);
export class Renderer {
 constructor(canvas){const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:false,powerPreference:'default'});if(!gl){this.software=true;this.ctx=canvas.getContext('2d',{alpha:true});this.gl=null;this.canvas=canvas;this.assets={};this.staticBuffers={};this.dynamicMeshes={};this.spriteList=[];this.cam={eye:[0,8,22],target:[0,2,0],fov:48};this.width=960;this.height=540;return;}this.gl=gl;this.canvas=canvas;this.meshProg=program(gl,V_MESH,F_MESH);this.spriteProg=program(gl,V_SPRITE,F_SPRITE);this.meshLoc={vp:gl.getUniformLocation(this.meshProg,'uVP'),model:gl.getUniformLocation(this.meshProg,'uModel'),ink:gl.getUniformLocation(this.meshProg,'uInkWidth'),texture:gl.getUniformLocation(this.meshProg,'uTexture'),useTexture:gl.getUniformLocation(this.meshProg,'uUseTexture')};this.spLoc={};for(const n of ['uVP','uCenter','uRight','uUp','uSize','uRect','uFlip','uTexture','uOpacity','uTilt'])this.spLoc[n]=gl.getUniformLocation(this.spriteProg,n);this.quad=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.quad);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-0.5,0,0,1, 0.5,0,1,1, -0.5,1,0,0, -0.5,1,0,0, 0.5,0,1,1, 0.5,1,1,0]),gl.STATIC_DRAW);this.assets={};this.staticBuffers={};this.dynamicMeshes={};this.spriteList=[];this.cam={eye:[0,8,22],target:[0,2,0],fov:48};this.width=960;this.height=540;gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);}
 async load(){const names={heroes:'./assets/hero-ink.png',props:'../duo/assets/props-atlas.png',boulder:'../duo/assets/boulder.png',colossus:'../duo/assets/colossus.png',dash:'../3d/assets/dash-texture.jpg'};await Promise.all(Object.entries(names).map(async([name,path])=>{const image=new Image();image.src=path;await image.decode();if(this.software){this.assets[name]={image,width:image.width,height:image.height};return;}const gl=this.gl,tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D);this.assets[name]={tex,width:image.width,height:image.height};}));
 this.loadShadow();
 }
 loadShadow(){
 // A small original radial opacity decal anchors characters to 3D ground.
 // It is procedural lighting, not a replacement for the approved illustrated artwork.
 if(this.assets.shadow)return;
 const shadow=document.createElement('canvas');shadow.width=64;shadow.height=64;
 const sg=shadow.getContext('2d');const grad=sg.createRadialGradient(32,32,4,32,32,30);
 grad.addColorStop(0,'rgba(28,38,33,.52)');grad.addColorStop(.55,'rgba(28,38,33,.32)');grad.addColorStop(1,'rgba(28,38,33,0)');
 sg.fillStyle=grad;sg.fillRect(0,0,64,64);
 if(this.software)this.assets.shadow={image:shadow,width:64,height:64};
 else{const gl=this.gl,tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,shadow);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  this.assets.shadow={tex,width:64,height:64};}
 }
 addStatic(mode,mesh){if(this.software){this.staticBuffers[mode]={verts:new Float32Array(mesh.v),edges:mesh.edges,texture:mesh.texture};return}const b=mesh.upload(this.gl);b.texture=mesh.texture;this.staticBuffers[mode]=b}
 setDynamic(mode,mesh){if(this.software){this.staticBuffers[mode]={verts:new Float32Array(mesh.v),edges:mesh.edges,texture:mesh.texture};return}const existing=this.staticBuffers[mode];const b=mesh.upload(this.gl,existing?.buffer);b.texture=mesh.texture;this.staticBuffers[mode]=b}
 setDynamicMesh(key,mesh,transform={}){const t={x:0,y:0,z:0,scale:1,spin:0,...transform};if(this.software){this.dynamicMeshes[key]={verts:new Float32Array(mesh.v),edges:mesh.edges,transform:t,texture:mesh.texture};return}const existing=this.dynamicMeshes[key];const b=mesh.upload(this.gl,existing?.buffer);b.n=mesh.v.length/9;b.transform=t;b.texture=mesh.texture;this.dynamicMeshes[key]=b}
 removeDynamicMesh(key){delete this.dynamicMeshes[key]}
 resize(){const dpr=Math.min(devicePixelRatio||1,2),rect=this.canvas.getBoundingClientRect();const w=Math.max(2,Math.round(rect.width*dpr)),h=Math.max(2,Math.round(rect.height*dpr));if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}this.width=w;this.height=h;if(this.gl)this.gl.viewport(0,0,w,h)}
 addSprite(asset,name,x,y,z,w,h,flip=false,opacity=1,fixed=false,lean=0){this.spriteList.push({asset,name,x,y,z,w,h,flip,opacity,fixed,lean});}
 addShadow(x,y,z,w=2,h=1.1,opacity=.9){this.spriteList.push({asset:'shadow',name:'full',x,y:y+.04,z,w,h,opacity,ground:true,flip:false,fixed:false});}
 setCamera(eye,target,fov=48){this.cam={eye,target,fov}}
 render(mode){this.resize();if(this.software)return this.renderSoftware(mode);const gl=this.gl;gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const {eye,target,fov}=this.cam;const look=lookAt(eye,target),vp=mul(perspective(fov,this.width/this.height),look.view);this.vp=vp;this.look=look;
 gl.disable(gl.BLEND);gl.useProgram(this.meshProg);gl.uniformMatrix4fv(this.meshLoc.vp,false,vp);gl.uniformMatrix4fv(this.meshLoc.model,false,IDENTITY);gl.uniform1f(this.meshLoc.ink,mode==='we'?1.5:1.32);const staticBuf=this.staticBuffers[mode];if(staticBuf){gl.bindBuffer(gl.ARRAY_BUFFER,staticBuf.buffer);this.meshAttrs();if(staticBuf.texture&&this.assets[staticBuf.texture]){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.assets[staticBuf.texture].tex);gl.uniform1i(this.meshLoc.texture,1);gl.uniform1f(this.meshLoc.useTexture,1);}else gl.uniform1f(this.meshLoc.useTexture,0);gl.drawArrays(gl.TRIANGLES,0,staticBuf.n)}
 // Dynamic meshes (animated characters, moving props) share the same toon shader.
 for(const dm of Object.values(this.dynamicMeshes)){if(!dm||!dm.buffer)continue;const t=dm.transform||{};const m=modelAt(t.x||0,t.y||0,t.z||0,t.scale||1,t.spin||0);gl.uniformMatrix4fv(this.meshLoc.model,false,m);gl.bindBuffer(gl.ARRAY_BUFFER,dm.buffer);this.meshAttrs();if(dm.texture&&this.assets[dm.texture]){gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.assets[dm.texture].tex);gl.uniform1i(this.meshLoc.texture,1);gl.uniform1f(this.meshLoc.useTexture,1);}else gl.uniform1f(this.meshLoc.useTexture,0);gl.drawArrays(gl.TRIANGLES,0,dm.n)}
 gl.uniformMatrix4fv(this.meshLoc.model,false,IDENTITY);
 gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.useProgram(this.spriteProg);gl.uniformMatrix4fv(this.spLoc.uVP,false,vp);gl.uniform3fv(this.spLoc.uRight,look.right);gl.uniform3fv(this.spLoc.uUp,look.up);gl.uniform1i(this.spLoc.uTexture,0);gl.bindBuffer(gl.ARRAY_BUFFER,this.quad);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,16,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,16,8);
 this.spriteList.sort((a,b)=>((b.x-eye[0])**2+(b.y-eye[1])**2+(b.z-eye[2])**2)-((a.x-eye[0])**2+(a.y-eye[1])**2+(a.z-eye[2])**2));let current='';for(const s of this.spriteList){const art=this.assets[s.asset];if(!art)continue;const crop=s.asset==='heroes'?HERO[s.name]:s.asset==='props'?PROP[s.name]:[0,0,art.width,art.height];if(!crop)continue;if(current!==s.asset){gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,art.tex);current=s.asset;}const [sx,sy,sw,sh]=crop;gl.uniform4f(this.spLoc.uRect,sx/art.width,sy/art.height,sw/art.width,sh/art.height);gl.uniform3fv(this.spLoc.uRight,s.ground?[1,0,0]:s.fixed?[1,0,0]:look.right);gl.uniform3fv(this.spLoc.uUp,s.ground?[0,0,-1]:s.fixed?[0,1,0]:look.up);gl.uniform3f(this.spLoc.uCenter,s.x,s.y,s.ground?s.z+s.h*.5:s.z);gl.uniform2f(this.spLoc.uSize,s.w,s.h);gl.uniform1f(this.spLoc.uFlip,Number(s.flip));gl.uniform1f(this.spLoc.uOpacity,s.opacity);gl.uniform1f(this.spLoc.uTilt,s.lean||0);gl.drawArrays(gl.TRIANGLES,0,6)}gl.depthMask(true);this.spriteList.length=0;}
renderSoftware(mode){
 // Painter's algorithm is a graceful fallback when the device has no WebGL2.
 // All coordinates are projected from the same real 3D world and camera rig.
 const ctx=this.ctx,eye=this.cam.eye,target=this.cam.target;
 ctx.clearRect(0,0,this.width,this.height);
 const view=lookAt(eye,target),vp=mul(perspective(this.cam.fov,this.width/this.height),view.view);
 const projected=(x,y,z)=>{const a=vp,w=a[3]*x+a[7]*y+a[11]*z+a[15];if(w<.18)return null;return {x:(.5+(a[0]*x+a[4]*y+a[8]*z+a[12])/w*.5)*this.width,y:(.5-(a[1]*x+a[5]*y+a[9]*z+a[13])/w*.5)*this.height,w};};
 const actions=[];const v=this.staticBuffers[mode]?.verts;
 if(v)for(let i=0;i<v.length;i+=51){const a=projected(v[i],v[i+1],v[i+2]),b=projected(v[i+17],v[i+18],v[i+19]),c=projected(v[i+34],v[i+35],v[i+36]);if(!a||!b||!c)continue;if(Math.max(a.x,b.x,c.x)<-80||Math.min(a.x,b.x,c.x)>this.width+80||Math.max(a.y,b.y,c.y)<-80||Math.min(a.y,b.y,c.y)>this.height+80)continue;
 const dx=b.x-a.x,dy=b.y-a.y,ex=c.x-a.x,ey=c.y-a.y;if(Math.abs(dx*ey-dy*ex)<.1)continue;
 const nx=v[i+3],ny=v[i+4],nz=v[i+5];const lt=Math.max(.12,(nx*-.48+ny*.9+nz*.6)/1.19);const band=lt>.78?1.12:lt>.38?.97:.72;
 const color='rgb('+[v[i+6],v[i+7],v[i+8]].map(k=>Math.round(clamp(k*band*255,0,255))).join(',')+')';
 actions.push({depth:(a.w+b.w+c.w)/3,kind:'tri',a,b,c,color,edgeMask:this.staticBuffers[mode].edges[Math.floor(i/51)]||[1,1,1]});}
 const right=view.right,up=view.up;
 // Dynamic meshes (software fallback): project their transformed triangles.
 for(const dm of Object.values(this.dynamicMeshes)){
  if(!dm||!dm.verts)continue;const t=dm.transform||{};const m=modelAt(t.x||0,t.y||0,t.z||0,t.scale||1,t.spin||0);
  const dv=dm.verts;
  for(let i=0;i<dv.length;i+=51){
   const transformPt=(idx)=>{const x=dv[idx],y=dv[idx+1],z=dv[idx+2];
    return {x:m[0]*x+m[4]*y+m[8]*z+m[12],y:m[1]*x+m[5]*y+m[9]*z+m[13],z:m[2]*x+m[6]*y+m[10]*z+m[14],
     nx:m[0]*dv[idx+3]+m[4]*dv[idx+4]+m[8]*dv[idx+5],ny:m[1]*dv[idx+3]+m[5]*dv[idx+4]+m[9]*dv[idx+5],nz:m[2]*dv[idx+3]+m[6]*dv[idx+4]+m[10]*dv[idx+5],
     c:[dv[idx+6],dv[idx+7],dv[idx+8]]};};
   const a0=transformPt(i),b0=transformPt(i+17),c0=transformPt(i+34);
   const a=projected(a0.x,a0.y,a0.z),b=projected(b0.x,b0.y,b0.z),c=projected(c0.x,c0.y,c0.z);
   if(!a||!b||!c)continue;
   if(Math.max(a.x,b.x,c.x)<-80||Math.min(a.x,b.x,c.x)>this.width+80||Math.max(a.y,b.y,c.y)<-80||Math.min(a.y,b.y,c.y)>this.height+80)continue;
   const dx=b.x-a.x,dy=b.y-a.y,ex=c.x-a.x,ey=c.y-a.y;if(Math.abs(dx*ey-dy*ex)<.1)continue;
   const nx=a0.nx,ny=a0.ny,nz=a0.nz;const lt=Math.max(.12,(nx*-.48+ny*.9+nz*.6)/1.19);const band=lt>.78?1.12:lt>.38?.97:.72;
   const color='rgb('+a0.c.map(k=>Math.round(clamp(k*band*255,0,255))).join(',')+')';
   actions.push({depth:(a.w+b.w+c.w)/3,kind:'tri',a,b,c,color,edgeMask:dm.edges[Math.floor(i/51)]||[1,1,1]});
  }
 }
 for(const s of this.spriteList){const art=this.assets[s.asset];if(!art)continue;const crop=s.asset==='heroes'?HERO[s.name]:s.asset==='props'?PROP[s.name]:[0,0,art.width,art.height];if(!crop)continue;
 if(s.ground){const center=projected(s.x,s.y,s.z),left=projected(s.x-s.w*.5,s.y,s.z),near=projected(s.x,s.y,s.z+s.h*.5);
  if(center&&left&&near){const rx=Math.max(2,Math.abs(center.x-left.x)),ry=Math.max(1.5,Math.abs(center.y-near.y));
   actions.push({depth:center.w,kind:'shadow',s,art,x:center.x-rx,y:center.y-ry,w:rx*2,h:ry*2});}
  continue;}
 const rr=s.fixed?[1,0,0]:right,uu=s.fixed?[0,1,0]:up;const tl=projected(s.x-rr[0]*s.w*.5+uu[0]*s.h,s.y-rr[1]*s.w*.5+uu[1]*s.h,s.z-rr[2]*s.w*.5+uu[2]*s.h);
 const br=projected(s.x+rr[0]*s.w*.5,s.y+rr[1]*s.w*.5,s.z+rr[2]*s.w*.5);
 if(!tl||!br)continue;const w=Math.abs(br.x-tl.x),h=Math.abs(br.y-tl.y);if(w<.5||h<.5||Math.min(br.x,tl.x)>this.width||Math.max(br.x,tl.x)<0||Math.min(br.y,tl.y)>this.height||Math.max(br.y,tl.y)<0)continue;
 actions.push({depth:(tl.w+br.w)/2,kind:'sprite',s,art,crop,x:Math.min(tl.x,br.x),y:Math.min(tl.y,br.y),w,h});
 }
 actions.sort((a,b)=>b.depth-a.depth);
 for(const a of actions){if(a.kind==='tri'){
  ctx.fillStyle=a.color;ctx.beginPath();ctx.moveTo(a.a.x,a.a.y);ctx.lineTo(a.b.x,a.b.y);ctx.lineTo(a.c.x,a.c.y);ctx.closePath();ctx.fill();
  // Canvas fallback receives the same intentionally-visible 3D edges, not wireframe diagonals.
  const P=[a.a,a.b,a.c],mask=a.edgeMask;ctx.lineWidth=Math.max(1.0,Math.min(1.7,this.width/650));ctx.strokeStyle='rgba(37,49,41,.79)';
  for(let j=0;j<3;j++)if(mask[j]){const x=P[(j+1)%3],y=P[(j+2)%3];ctx.beginPath();ctx.moveTo(x.x,x.y);ctx.lineTo(y.x,y.y);ctx.stroke();}
 }else if(a.kind==='shadow'){ctx.save();ctx.globalAlpha=a.s.opacity;ctx.drawImage(a.art.image,a.x,a.y,a.w,a.h);ctx.restore();}else{const {s,art,crop,x,y,w,h}=a;ctx.save();ctx.globalAlpha=s.opacity;if(s.lean){ctx.translate(x+w*.5,y+h);ctx.rotate(-s.lean);if(s.flip)ctx.scale(-1,1);ctx.drawImage(art.image,...crop,-w*.5,-h,w,h);}else if(s.flip){ctx.translate(x+w,0);ctx.scale(-1,1);ctx.drawImage(art.image,...crop,0,y,w,h);}else ctx.drawImage(art.image,...crop,x,y,w,h);ctx.restore();}}
 this.spriteList.length=0;
 }
 meshAttrs(){const gl=this.gl;const s=68;
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,s,0);
 gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,s,12);
 gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.FLOAT,false,s,24);
 gl.enableVertexAttribArray(3);gl.vertexAttribPointer(3,2,gl.FLOAT,false,s,36);
 gl.enableVertexAttribArray(4);gl.vertexAttribPointer(4,3,gl.FLOAT,false,s,44);
 gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,3,gl.FLOAT,false,s,56);}
}
