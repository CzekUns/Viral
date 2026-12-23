"""Clean incidental ground rules from the six approved side-on sprite cells.

Usage: python tools_make_atlas.py <source_atlas.png> <output.png>
Requires: Pillow, numpy. Never reillustrates/recolors Dash: original RGB pixels remain intact.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter

src=Image.open(sys.argv[1]).convert('RGBA')
a=np.array(src,dtype=np.uint8)
for i in range(6):
    xx=(i%4)*256; yy=(i//4)*256
    cell=a[yy:yy+256,xx:xx+256]
    rgb=cell[:,:,:3].astype(np.int16)
    alpha=cell[:,:,3]
    # Ground reference is a neutral greyscale rule at the bottom of the artwork;
    # protect saturated orange feet and the adjacent black cartoon ink.
    orange=(rgb[:,:,0]>90)&(rgb[:,:,0]>rgb[:,:,1]*1.3)&(rgb[:,:,1]>rgb[:,:,2]*0.88)&(alpha>75)
    near_orange=np.array(Image.fromarray((orange.astype('uint8')*255)).filter(ImageFilter.MaxFilter(11)))>0
    rows=np.arange(256)[:,None]
    # Limit removal strictly to the horizontal ground line. A jumping pose is fully airborne.
    threshold=235 if i==3 else 239
    remove=(rows>=threshold)&(~near_orange)
    alpha[remove]=0
    cell[:,:,3]=alpha
# One-pixel safety ink outside the existing alpha, original painted pixels untouched.
a=np.asarray(Image.fromarray(a,'RGBA')).copy()
orig=Image.fromarray(a[:,:,3],'L')
dilate=orig.filter(ImageFilter.MaxFilter(3))
o=np.array(dilate)
mask=(a[:,:,3]==0) & (o>55)
a[mask,0]=30; a[mask,1]=39; a[mask,2]=33
# Use a conservative opacity for the outermost silhouette.
a[mask,3]=np.maximum(a[mask,3],((o[mask]-a[mask,3])*0.8).astype('uint8'))
Image.fromarray(a,'RGBA').save(sys.argv[2],optimize=True)
print('created',sys.argv[2],src.size)
