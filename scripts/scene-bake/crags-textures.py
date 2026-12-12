"""Bake the shipped Crags terrain atlases from assets/render-quality-t840u. Requires Pillow and NumPy.

The color atlas is sRGB albedo + linear roughness in alpha. The data atlas is tangent normal XY
and ambient occlusion in B. Sources and licenses: assets/render-quality-t840u/TEXTURES.md.
"""
from io import BytesIO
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

def pack(edge, *, relief):
    gutter = edge // 32
    size = edge - 2*gutter
    atlas = Image.new('RGB' if relief else 'RGBA', (3*edge, 2*edge))
    def read(layer, kind):
        return np.asarray(Image.open(SOURCE / f'{layer}-{kind}').convert('RGB'), dtype=np.float32) / 255
    def pixels(data):
        return Image.fromarray(np.pad(np.rint(np.clip(data, 0, 1)*255).astype('uint8'),
                                      ((gutter,gutter),(gutter,gutter),(0,0)), mode='wrap'))
    for i, layer in enumerate(LAYERS):
        orm = shrink(read(layer, 'orm.png'), size)
        if relief:
            normal = shrink(read(layer, 'normal-gl.png')*2-1, size)
            normal /= np.maximum(np.linalg.norm(normal, axis=-1, keepdims=True), .0001)
            # Quantize signed slopes around zero before encoding them in [0, 1].
            xy = np.rint(normal[:,:,:2]*20)*.025 + .5
            tile = np.dstack((xy, np.rint(orm[:,:,0]*7)/7))
        else:
            rgb = read(layer, 'albedo.webp')
            linear = shrink(np.where(rgb <= .04045, rgb/12.92, ((rgb+.055)/1.055)**2.4), size)
            srgb = np.where(linear <= .0031308, 12.92*linear, 1.055*linear**(1/2.4)-.055)
            tile = np.dstack((srgb, np.rint(orm[:,:,1]*31)/31))
        atlas.paste(pixels(tile), ((i%3)*edge, (i//3)*edge))
    # XY and AO are independent data channels: avoid lossy chroma subsampling.
    stream = BytesIO()
    atlas.save(stream, 'WEBP', lossless=relief, quality=88, method=6)
    return stream.getvalue()

def bake():
    # The shader uses normalized cells, so both maps keep the same 1/32 wrap gutter.
    files = {}
    for tier, color_edge, relief_edge in [('full', 256, 192), ('compact', 192, 160)]:
        files[f'gorge-{tier}-surface.webp'] = pack(color_edge, relief=False)
        files[f'gorge-{tier}-relief.webp'] = pack(relief_edge, relief=True)
    for name, data in files.items():
        if len(data) >= 256000:
            raise ValueError(f'{name} exceeds the transfer budget ({len(data)} bytes)')
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, data in files.items():
        (OUTPUT / name).write_bytes(data)

if __name__ == '__main__':
    bake()
