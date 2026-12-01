"""Regression: check founding positions against the RAW embedded glTF UV texture.
Run with Python's stdlib only and original FF9 starter ZIP shipped in this repo.
trimesh.visual.uv flips V; it must never be used as raw glTF TEXCOORD_0.
"""
import json,math,struct,zipfile,zlib
from pathlib import Path

SITES={
 "Lindblum":[(-963.18,-797.21),(-926.97,-806.97)],
 "Alexandria":[(-1175.35,-974.65),(-1285.,-940.)],
 "Burmecia":[(-1020.48,-627.88),(-986.97,-728.03)]
}
INVALID={
 "Lindblum":(-992.99,-852.50),
 "Alexandria":(-1201.51,-948.49),
 "Burmecia":(-1022.61,-670.34)
}

def load_png_rgba(image):
 assert image[:8]==b'\x89PNG\r\n\x1a\n'
 p=8;blocks=[]
 while p<len(image):
  n=struct.unpack_from('>I',image,p)[0];kind=image[p+4:p+8]
  value=image[p+8:p+8+n];p+=n+12
  if kind==b'IHDR':
   w,h,depth,color,_,_,interlace=struct.unpack('>IIBBBBB',value)
   assert (depth,color,interlace)==(8,6,0)
  elif kind==b'IDAT':blocks.append(value)
  elif kind==b'IEND':break
 stream=zlib.decompress(b''.join(blocks));stride=w*4;prev=bytearray(stride);rows=[];q=0
 for _ in range(h):
  mode=stream[q];q+=1;row=bytearray(stream[q:q+stride]);q+=stride
  if mode:
   for i in range(stride):
    left=row[i-4] if i>=4 else 0
    up=prev[i];diag=prev[i-4] if i>=4 else 0
    if mode==1:pred=left
    elif mode==2:pred=up
    elif mode==3:pred=(left+up)//2
    elif mode==4:
     p=left+up-diag;a,b,c=abs(p-left),abs(p-up),abs(p-diag)
     pred=left if a<=b and a<=c else up if b<=c else diag
    else:raise ValueError('Unsupported PNG filter '+str(mode))
    row[i]=(row[i]+pred)&255
  rows.append(row);prev=row
 return w,h,rows

def classify(rgb,slope,y):
 r,g,b=rgb;bright=(r+g+b)/3
 if y<=1.6:return 'sea'
 if slope>22:return 'mountain'
 if bright>170 and abs(r-g)<18 and abs(g-b)<22:return 'snow'
 if 70<=bright<171 and abs(r-g)<11 and abs(g-b)<14:return 'rock'
 if g>48 and g>r*1.14 and g>b*1.10 and g-r>13 and g<174:return 'forest'
 if b>100 and b>r*1.25 and b>g*1.10:return 'water'
 return 'plain'

with zipfile.ZipFile(Path('gaia-rts/assets/FF9_GaiaRTS_Starter_Originali.zip')) as archive:
 glb=archive.read('world/FF9_Overworld_Original.glb')
 assert glb[:4]==b'glTF'
 n=struct.unpack_from('<I',glb,12)[0];doc=json.loads(glb[20:20+n]);binary_start=20+n+8
 def read_accessor(idx):
  a=doc['accessors'][idx];v=doc['bufferViews'][a['bufferView']]
  p=binary_start+v['byteOffset']+a.get('byteOffset',0)
  width={'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']]
  typ={5125:'I',5126:'f',5123:'H'}[a['componentType']]
  return memoryview(glb)[p:p+a['count']*width*struct.calcsize(typ)].cast(typ)
 # Diagnostic inventory: conversion groups the original city miniatures by material.
 for m in doc['meshes']:
  print('GAIA_MESH',m.get('name'),[(doc['materials'][p['material']].get('name'),doc['accessors'][p['attributes']['POSITION']].get('min'),doc['accessors'][p['attributes']['POSITION']].get('max')) for p in m['primitives']])
 # Weld equal positions in Object-material, then report actual connected geometry.
 obj=next(m for m in doc['meshes'] if m.get('name')=='Object-material')
 op=obj['primitives'][0];ov=read_accessor(op['attributes']['POSITION']);oi=read_accessor(op['indices'])
 from collections import defaultdict
 parents=list(range(len(ov)//3)); seen={}
 def root(i):
  while parents[i]!=i:
   parents[i]=parents[parents[i]];i=parents[i]
  return i
 def join(a,b):
  a,b=root(a),root(b)
  if a!=b:parents[b]=a
 for i in range(len(ov)//3):
  v=tuple(round(ov[i*3+k],4) for k in range(3))
  if v in seen:join(i,seen[v])
  else:seen[v]=i
 for i in range(0,len(oi),3):
  join(oi[i],oi[i+1]);join(oi[i],oi[i+2])
 groups=defaultdict(list)
 for i in range(0,len(oi),3):groups[root(oi[i])].append(i)
 pieces=[]
 for tris in groups.values():
  ids={oi[t+k] for t in tris for k in range(3)}
  lo=[min(ov[i*3+k] for i in ids) for k in range(3)]
  hi=[max(ov[i*3+k] for i in ids) for k in range(3)]
  pieces.append((lo,hi,len(tris),tris))
 print('GAIA_COMPONENT_COUNT',len(pieces))
 # Merge components whose horizontal bounds overlap, e.g. a roof and wall.
 pp=list(range(len(pieces)))
 def pr(i):
  while pp[i]!=i:pp[i]=pp[pp[i]];i=pp[i]
  return i
 for i,(lo,hi,n,_) in enumerate(pieces):
  for j in range(i):
   a,b,_,_=pieces[j]
   if all(lo[k]<=b[k]+.25 and hi[k]>=a[k]-.25 for k in (0,2)):
    pp[pr(i)]=pr(j)
 merged=defaultdict(list)
 for i,piece in enumerate(pieces):merged[pr(i)].append(piece)
 for i,parts in enumerate(merged.values()):
  lo=[min(p[0][k] for p in parts) for k in range(3)]
  hi=[max(p[1][k] for p in parts) for k in range(3)]
  n=sum(p[2] for p in parts)
  if n>=30:
   print('GAIA_OBJECT',i,'tri',n,'parts',len(parts),'lo',*[round(v,2) for v in lo],'hi',*[round(v,2) for v in hi])
 # Build a small authentic-texture contact sheet of the original object groups.
 import base64,binascii
 ou=read_accessor(op['attributes']['TEXCOORD_0'])
 imgid=doc['textures'][doc['materials'][op['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']
 bv=doc['bufferViews'][doc['images'][imgid]['bufferView']]
 ow,oh,ot=load_png_rgba(glb[binary_start+bv['byteOffset']:binary_start+bv['byteOffset']+bv['byteLength']])
 candidates=[(i,parts) for i,parts in enumerate(merged.values()) if sum(p[2] for p in parts)>=30]
 tw,th=104,104
 iw,ih=tw*6,th*math.ceil(len(candidates)/6)
 canvas=bytearray([36,43,39]*(iw*ih))
 for cell,(cid,parts) in enumerate(candidates):
  triangles=[t for p in parts for t in p[3]]
  projected={}
  for t in triangles:
   for j in range(3):
    i=oi[t+j]
    if i in projected:continue
    x,y,z=ov[i*3:i*3+3]
    projected[i]=((x-z)/math.sqrt(2),(x+z)/math.sqrt(6)-y*math.sqrt(2/3),(x+y+z)/math.sqrt(3))
  lx=min(p[0] for p in projected.values());hx=max(p[0] for p in projected.values())
  ly=min(p[1] for p in projected.values());hy=max(p[1] for p in projected.values())
  scale=min(92/max(.01,hx-lx),86/max(.01,hy-ly))
  pp={i:((x-(lx+hx)/2)*scale+tw/2,(y-(ly+hy)/2)*scale+th/2+5,z) for i,(x,y,z) in projected.items()}
  depths=[-float('inf')]*(tw*th);cx=cell%6*tw;cy=cell//6*th
  for t in triangles:
   ids=[oi[t+k] for k in range(3)]
   a,b,c=[pp[i] for i in ids]
   den=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1])
   if abs(den)<1e-8:continue
   for py in range(max(0,math.floor(min(a[1],b[1],c[1]))),min(th,math.ceil(max(a[1],b[1],c[1]))+1)):
    for px in range(max(0,math.floor(min(a[0],b[0],c[0]))),min(tw,math.ceil(max(a[0],b[0],c[0]))+1)):
     x,y=px+.5,py+.5
     aa=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/den
     bb=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/den
     cc=1-aa-bb
     if min(aa,bb,cc)<-1e-5:continue
     depth=aa*a[2]+bb*b[2]+cc*c[2];ix=py*tw+px
     if depth<depths[ix]:continue
     u=sum(w*ou[2*i] for w,i in zip((aa,bb,cc),ids));v=sum(w*ou[2*i+1] for w,i in zip((aa,bb,cc),ids))
     col=ot[min(oh-1,int(v%1*oh))][4*min(ow-1,int(u%1*ow)):][:4]
     if col[3]<100:continue
     depths[ix]=depth
     dst=((cy+py)*iw+cx+px)*3;canvas[dst:dst+3]=col[:3]
  # label each thumbnail using a simple 3x5 digit font.
  digits=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111','111101111001111']
  for n,ch in enumerate(str(cid)):
   for k,on in enumerate(digits[int(ch)]):
    if on=='1':
     for yy in range(2):
      for xx in range(2):
       ix=((cy+3+k//3*2+yy)*iw+cx+4+n*8+k%3*2+xx)*3;canvas[ix:ix+3]=b'\\xff\\xff\\xff'
 def chunk(t,data):return struct.pack('>I',len(data))+t+data+struct.pack('>I',binascii.crc32(t+data)&0xffffffff)
 raw=b''.join(b'\\x00'+canvas[y*iw*3:(y+1)*iw*3] for y in range(ih))
 png=b'\\x89PNG\\r\\n\\x1a\\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',iw,ih,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b'')
 encoded=base64.b64encode(png).decode()
 for pos in range(0,len(encoded),8000):print('GAIA_SHEET',encoded[pos:pos+8000])
 mesh=next(m for m in doc['meshes'] if m.get('name')=='Terrain-material')
 prim=mesh['primitives'][0];positions=read_accessor(prim['attributes']['POSITION'])
 uv=read_accessor(prim['attributes']['TEXCOORD_0']);indices=read_accessor(prim['indices'])
 image_id=doc['textures'][doc['materials'][prim['material']]['pbrMetallicRoughness']['baseColorTexture']['index']]['source']
 image=doc['images'][image_id];v=doc['bufferViews'][image['bufferView']]
 png=glb[binary_start+v['byteOffset']:binary_start+v['byteOffset']+v['byteLength']]
 W,H,texture=load_png_rgba(png)
 all_bounds=[doc['accessors'][p['attributes']['POSITION']] for mesh in doc['meshes'] for p in mesh['primitives']]
 max_ext=max(max(a['max'][i] for a in all_bounds)-min(a['min'][i] for a in all_bounds) for i in range(3))
 tile=.12/(1100/max_ext)
 model_center_x=(max(a['max'][0] for a in all_bounds)+min(a['min'][0] for a in all_bounds))/2
 model_center_z=(max(a['max'][2] for a in all_bounds)+min(a['min'][2] for a in all_bounds))/2

 def nearby(x,z):
  triangles=[]
  for i in range(0,len(indices),3):
   ids=indices[i:i+3]
   P=[(positions[3*k],positions[3*k+1],positions[3*k+2]) for k in ids]
   loX=min(v[0] for v in P);hiX=max(v[0] for v in P)
   loZ=min(v[2] for v in P);hiZ=max(v[2] for v in P)
   if hiX<x-3 or loX>x+3 or hiZ<z-3 or loZ>z+3:continue
   U=[(uv[2*k],uv[2*k+1]) for k in ids]
   a,b,c=P
   d=(b[2]-c[2])*(a[0]-c[0])+(c[0]-b[0])*(a[2]-c[2])
   if abs(d)<1e-9:continue
   dx1,dz1=b[0]-a[0],b[2]-a[2];dx2,dz2=c[0]-a[0],c[2]-a[2]
   slope=math.degrees(math.atan(math.hypot(
    ((b[1]-a[1])*dz2-(c[1]-a[1])*dz1)/(dx1*dz2-dx2*dz1),
    (dx1*(c[1]-a[1])-dx2*(b[1]-a[1]))/(dx1*dz2-dx2*dz1))))
   triangles.append((P,U,d,slope,loX,hiX,loZ,hiZ))
  return triangles

 def point(tris,x,z):
  best=None;height=-float('inf')
  for P,U,d,slope,lx,hx,lz,hz in tris:
   if not (lx<=x<=hx and lz<=z<=hz):continue
   a,b,c=P
   alpha=((b[2]-c[2])*(x-c[0])+(c[0]-b[0])*(z-c[2]))/d
   beta=((c[2]-a[2])*(x-c[0])+(a[0]-c[0])*(z-c[2]))/d
   gamma=1-alpha-beta
   if min(alpha,beta,gamma)<-1e-4:continue
   y=alpha*a[1]+beta*b[1]+gamma*c[1]
   if y<=height:continue
   u=alpha*U[0][0]+beta*U[1][0]+gamma*U[2][0]
   v=alpha*U[0][1]+beta*U[1][1]+gamma*U[2][1]
   # GLTFLoader sets texture.flipY=false: index the source using *raw* v.
   ix=min(W-1,int((u%1)*W));iy=min(H-1,int((v%1)*H))
   row=texture[iy];j=ix*4
   best=(classify(row[j:j+3],slope,y),y);height=y
  return best

 def count_plot(x,z):
  # Match snapVillageOrigin() after fitWorld(): the world-space tile lattice
  # starts at 0, not at arbitrary raw coordinates. This catches regressions
  # where tiny shifts turn a previously valid region into a protected cell.
  x=model_center_x+(round((x-model_center_x)/tile-8)+8)*tile
  z=model_center_z+(round((z-model_center_z)/tile-8)+8)*tile
  tris=nearby(x,z);allowed=[[False]*16 for _ in range(16)]
  heights=[[0.]*16 for _ in range(16)]
  for tz in range(16):
   for tx in range(16):
    cx=x+(tx+.5-8)*tile;cz=z+(tz+.5-8)*tile
    mid=point(tris,cx,cz)
    if not mid or mid[0]!='plain':continue
    vals=[mid[1]];ok=True
    for dx,dz in ((-.475,-.475),(.475,-.475),(-.475,.475),(.475,.475)):
     q=point(tris,cx+dx*tile,cz+dz*tile)
     if not q or q[0]!='plain':ok=False;break
     vals.append(q[1])
    if ok and max(vals)-min(vals)<=tile*.52:
     allowed[tz][tx]=True;heights[tz][tx]=mid[1]
  for z0 in range(14):
   for x0 in range(14):
    if not all(allowed[z0+dz][x0+dx] for dx in range(3) for dz in range(3)):continue
    levels=[heights[z0+dz][x0+dx] for dx in range(3) for dz in range(3)]
    if max(levels)-min(levels)<=.075*tile/.12:
     return sum(sum(row) for row in allowed)
  return 0

 for name,locations in SITES.items():
  for k,(x,z) in enumerate(locations):
   n=count_plot(x,z)
   assert n>=9,f'{name} candidate #{k+1} fails original GLB UV test'
   print(f'{name} RAW UV candidate #{k+1}: {n}/256 usable cells')
 for name,(x,z) in INVALID.items():
  assert count_plot(x,z)==0, f'Old {name} coordinates must stay rejected'
  print(f'Old {name} site correctly rejected (inverted UV source)')
 print('ORIGINAL GAIA GEOMETRY AND TEXTURE QA PASS')
