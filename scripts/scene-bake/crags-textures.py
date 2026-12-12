"""Bake the shipped Crags terrain atlases from assets/render-quality-t840u. Requires Pillow and NumPy.

The color atlas is sRGB albedo + linear roughness in alpha. The data atlas is tangent normal XY
and ambient occlusion in B. Sources and licenses: assets/render-quality-t840u/TEXTURES.md.
"""
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SOURCE = ROOT / 'assets/render-quality-t840u/textures'
OUTPUT = ROOT / 'public/hd/crags-textures'
LAYERS = ('meadow-sward', 'gravel-trail', 'seep-mud', 'moss-bank', 'crag-face', 'abbey-flags')

def shrink(data, size):
    return np.stack([np.asarray(Image.fromarray(c).resize((size, size), Image.Resampling.BOX))
                     for c in data.astype(np.float32).transpose(2, 0, 1)], axis=-1)

def pack(edge, name):
    gutter = edge // 32
    size = edge - 2*gutter
    color = Image.new('RGBA', (3*edge, 2*edge))
    relief = Image.new('RGB', color.size)
    def read(layer, kind):
        return np.asarray(Image.open(SOURCE / f'{layer}-{kind}').convert('RGB'), dtype=np.float32) / 255
    def pixels(data):
        return Image.fromarray(np.pad(np.rint(np.clip(data, 0, 1)*255).astype('uint8'),
                                      ((gutter,gutter),(gutter,gutter),(0,0)), mode='wrap'))
    for i, layer in enumerate(LAYERS):
        rgb = read(layer, 'albedo.webp')
        linear = shrink(np.where(rgb <= .04045, rgb/12.92, ((rgb+.055)/1.055)**2.4), size)
        srgb = np.where(linear <= .0031308, 12.92*linear, 1.055*linear**(1/2.4)-.055)
        normal = shrink(read(layer, 'normal-gl.png')*2-1, size)
        normal /= np.maximum(np.linalg.norm(normal, axis=-1, keepdims=True), .0001)
        orm = shrink(read(layer, 'orm.png'), size)
        at = ((i%3)*edge, (i//3)*edge)
        rough = np.rint(orm[:,:,1]*63)/63
        cavity = np.rint(orm[:,:,0]*31)/31
        levels = 127 if edge == 512 else 63
        xy = np.rint((normal[:,:,:2]*.5+.5)*levels)/levels
        color.paste(pixels(np.dstack((srgb, rough))), at)
        relief.paste(pixels(np.dstack((xy, cavity))), at)
    color.save(OUTPUT / f'gorge-{name}-surface.webp', quality=88, method=6, alpha_quality=95)
    # XY and AO are independent data channels: avoid lossy chroma subsampling.
    relief.save(OUTPUT / f'gorge-{name}-relief.webp', lossless=True, method=6)

if __name__ == '__main__':
    pack(512, 'full')
    pack(256, 'compact')
