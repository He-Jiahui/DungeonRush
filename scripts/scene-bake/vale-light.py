"""adapted from Leonxlnx/unsung-vale/src/world/terrain.js at 9f61b0d80b18c6cf661f72372545b3f9214fb455
Bake AO_BAKE and SHADOW_BAKE at the fixed original sun time. Run with public/world as the argument.
"""
from pathlib import Path
import gzip, json, sys
import numpy as np
from PIL import Image

root = Path(sys.argv[1]); meta = json.loads((root / 'world.json').read_text())
maps = {}
for key, desc in meta.items():
    raw = gzip.decompress((root / (key + '_h.bin')).read_bytes())
    maps[key] = np.frombuffer(raw, '<u2').reshape((desc['res'],)*2) * ((desc['max']-desc['min'])/65535.) + desc['min']

def sample(key, x, z):
    m=maps[key]; n=len(m); span=meta[key]['size']; u=np.clip((x/span+.5)*n-.5,0,n-1.001); v=np.clip((z/span+.5)*n-.5,0,n-1.001)
    i=u.astype(int); j=v.astype(int); fu=u-i; fv=v-j
    return (1-fv)*((1-fu)*m[j,i]+fu*m[j,i+1])+fv*((1-fu)*m[j+1,i]+fu*m[j+1,i+1])

n=384; coords=((np.arange(n)+.5)/n-.5)*2048; x,z=np.meshgrid(coords,coords); base=sample('core',x,z); vis=np.zeros_like(base)
for d in range(8):
    a=(d+.5)*np.pi/4; horizon=np.zeros_like(base)
    for i in range(1,11):
        t=48*i*i/100; horizon=np.maximum(horizon,(sample('core',x+t*np.cos(a),z+t*np.sin(a))-base)/t)
    vis+=1-horizon/np.sqrt(1+horizon*horizon)
shadow=np.zeros_like(base); distance=np.zeros_like(base); t=1.; yaw=np.deg2rad(33); slope=np.tan(np.deg2rad(12))
while t<=14000:
    xx=x+t*np.cos(yaw); zz=z+t*np.sin(yaw); heights=sample('region',xx,zz); inside=np.maximum(np.abs(xx),np.abs(zz))<1022; heights[inside]=sample('core',xx[inside],zz[inside]); new=heights-t*slope-base
    distance=np.where(new>shadow,t,distance); shadow=np.maximum(shadow,new); t+=max(1,t*.035)
# R: source sky visibility. G: shadow ceiling, in original world metres. B: penumbra width.
channels=[vis/8,(base+shadow+24)/320,(.35+distance*.012)/32]
Image.fromarray(np.rint(np.clip(np.stack(channels,axis=-1),0,1)*255).astype(np.uint8)).save('public/hd/crags-textures/vale-terrain-light.webp',lossless=True)
