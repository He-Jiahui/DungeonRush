"""Bake the two VFX materials from the CC0 inputs listed in public/hd/fx-fractures/sources.json.
Usage: python scripts/scene-bake/fx-fractures.py SOURCE_DIR public/hd/fx-fractures (NumPy and Pillow).
Input filenames: Diffuse.jpg, nor_gl.jpg and arm.jpg, respectively.
"""
from pathlib import Path
import hashlib
import sys
import numpy as np
from PIL import Image

src, dest = map(Path, sys.argv[1:3]); dest.mkdir(parents=True, exist_ok=True)
N = 256
checks = {'Diffuse':'da794cd9be3db91e3160cf081109f322','nor_gl':'6f1c575ceed560ae253f65518cf748e2','arm':'b5d698f5f09c32c87473bb5849520a1b'}

def scan(k):
    f = src / (k+'.jpg')
    if hashlib.md5(f.read_bytes()).hexdigest() != checks[k]:
        raise ValueError(f'Unexpected input: {f}')
    return np.asarray(Image.open(f).convert('RGB').resize((N,N), Image.Resampling.LANCZOS), dtype=float)/255

def write(name, arr):
    Image.fromarray(np.rint(np.clip(arr,0,1)*255).astype(np.uint8)).save(dest/(name+'.webp'),lossless=True,method=6)

def norm(v): return v / np.maximum(.00001,np.linalg.norm(v,axis=2,keepdims=True))

grey=scan('Diffuse')@np.array([.2126,.7152,.0722]); normal=norm(scan('nor_gl')*2-1)
# Albedo multiplies the dungeon's paving colour. Normalise illumination-independent
# reflectance, preserving light/dark mineral inclusions (not shadows or specular).
stone=np.clip(.80+(grey-np.median(grey))*2.7,.29,1)
arm=scan('arm'); cavity=arm[:,:,0]; rough=arm[:,:,1]
write('stone-color',np.stack([stone,np.minimum(1,stone*.98+.005),stone*.95],axis=2))
write('stone-normal',normal*.5+.5)
write('stone-surface',np.stack([cavity,.46+.51*rough,np.zeros_like(rough)],axis=2))

# Original cleaved mineral. A warped periodic Voronoi field gives broad cleavage planes;
# the runner-up plane cuts fine seams. Hairline striae run within the planes, not across them.
y,x=np.mgrid[:N,:N]/N; a=2*np.pi; rng=np.random.default_rng(836)
u=(x+.026*np.sin(a*(3*y+x))+.012*np.sin(a*(5*x-4*y)))%1
v=(y+.034*np.sin(a*(2*x-y))+.008*np.cos(a*7*x))%1
seeds=rng.random((22,2)); dist=[]; slopes=rng.uniform(-.38,.38,(len(seeds),2))
for px,py in seeds:
    dx=(u-px+.5)%1-.5;dy=(v-py+.5)%1-.5;dist.append(np.hypot(dx+.28*dy,1.16*dy))
dist=np.array(dist); order=np.argsort(dist,axis=0); ids=order[0]; near=np.take_along_axis(dist,order[:2],axis=0);gap=near[1]-near[0]
seam=np.exp(-(gap/.008)**2);frost=np.exp(-(gap/.027)**2);stri=.5+.5*np.sin(a*(43*x+15*y)+2.1*np.sin(a*(7*x-3*y)))
striae=stri**9*(.35+.65*frost);height=-.008*seam+.0016*striae
nx=slopes[ids,0]-(np.roll(height,-1,1)-np.roll(height,1,1))*N/2
ny=slopes[ids,1]+(np.roll(height,-1,0)-np.roll(height,1,0))*N/2
normal=norm(np.stack([nx,ny,np.ones_like(nx)],axis=2));facet=.49+.24*rng.random(len(seeds))[ids]+.11*striae+.15*frost-.14*seam
write('crystal-color',np.stack([facet*.89,facet*.98,np.minimum(1,facet+.11)],axis=2))
write('crystal-normal',normal*.5+.5)
write('crystal-surface',np.stack([1-.31*seam,.21+.06*stri+.29*frost+.09*striae,np.zeros_like(seam)],axis=2))
