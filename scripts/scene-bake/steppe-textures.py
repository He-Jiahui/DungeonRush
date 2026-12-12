"""Pack the Ashwind ground and outcrops from the materials credited in assets/render-quality-t840u/TEXTURES.md."""
from io import BytesIO
from pathlib import Path
import sys

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'assets/render-quality-t840u/textures'
OUTPUT = ROOT / 'public/hd/steppe-textures'
LAYERS = ('meadow-sward', 'gravel-trail', 'seep-mud', 'crag-face')


def sample(layer, suffix, side):
    image = Image.open(SOURCE / f'{layer}-{suffix}').convert('RGB')
    data = np.asarray(image, dtype=np.float32) / 255
    if suffix == 'albedo.webp':
        data = np.where(data < .04045, data / 12.92, ((data + .055) / 1.055)**2.4)
    size = side * 15 // 16
    return np.stack([np.asarray(Image.fromarray(c).resize((size, size), Image.Resampling.BOX))
                     for c in data.transpose(2, 0, 1)], axis=-1)


def atlas(side, relief):
    sheet = Image.new('RGB' if relief else 'RGBA', (side * 2, side * 2))
    edge = side // 32
    for i, layer in enumerate(LAYERS):
        orm = sample(layer, 'orm.png', side)
        if relief:
            n = sample(layer, 'normal-gl.png', side) * 2 - 1
            n /= np.maximum(.0001, np.linalg.norm(n, axis=-1, keepdims=True))
            # Keep zero slope exactly representable. Lossless RGB keeps the two axes independent.
            xy = np.round(n[:, :, :2] * 15) * 8 + 128
            channels = np.dstack((xy, np.round(orm[:, :, 0] * 7) * (255 / 7)))
        else:
            linear = sample(layer, 'albedo.webp', side)
            srgb = np.where(linear < .0031308, linear * 12.92, 1.055 * linear**(1 / 2.4) - .055)
            channels = np.dstack((srgb, np.round(orm[:, :, 1] * 31) / 31)) * 255
        tile = np.pad(np.rint(channels).clip(0, 255).astype('uint8'), ((edge, edge), (edge, edge), (0, 0)), mode='wrap')
        sheet.paste(Image.fromarray(tile), (i % 2 * side, i // 2 * side))
    return sheet


def bake():
    OUTPUT.mkdir(parents=True, exist_ok=True)
    for name, side, relief in [('ward-surface', 320, False), ('ward-relief', 224, True)]:
        image = atlas(side, relief)
        stream = BytesIO()
        image.save(stream, 'WEBP', lossless=relief, quality=88, method=6)
        data = stream.getvalue()
        if len(data) >= 256000:
            raise ValueError(f'{name} exceeds the transfer budget ({len(data)} bytes)')
        (OUTPUT / f'{name}.webp').write_bytes(data)
        print(name, image.size, len(data))


if __name__ == '__main__':
    bake()
