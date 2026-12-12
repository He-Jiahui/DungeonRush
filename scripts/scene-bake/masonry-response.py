"""Pack cavity and roughness registered to the existing Golden Line stone and tangent relief.
Run from the project root with Pillow and NumPy. No new source art is required.
"""
from pathlib import Path
import numpy as np
from PIL import Image


def blurred(a, radius):
    # Wrap in both directions: masonry repeats in world space, including at the texture edges.
    return sum(np.roll(np.roll(a, x, 1), y, 0) * wx * wy
               for x, wx in [(-radius, .25), (0, .5), (radius, .25)]
               for y, wy in [(-radius, .25), (0, .5), (radius, .25)])


def bake(stem):
    folder = Path('public/scenes')
    def load(suffix):
        return np.asarray(Image.open(folder / (stem + suffix + '.webp')).convert('RGB'), dtype=np.float32) / 255
    rgb, normal = load(''), load('-normal') * 2 - 1
    brightness = rgb @ np.array([.2126, .7152, .0722], dtype=np.float32)
    # Dark *local* depressions identify mortar; a dark block in otherwise even light is not a hole.
    joint = np.clip((blurred(brightness, 6) - brightness - .023) * 5.4, 0, 1)
    relief = np.clip(np.hypot(normal[:, :, 0], normal[:, :, 1]), 0, 1)
    pore = np.clip(abs(blurred(brightness, 2) - brightness) * 4, 0, 1)
    cavity = 1 - joint * .48 - pore * .09
    # The worn face has a broad grazing highlight; gritty joints and cleft brick scatter it.
    polished = np.clip(.55 + (brightness - np.median(brightness)) * 1.35, 0, 1)
    rough = (.61 if stem.endswith('ashlar') else .71) - .14 * polished + .17 * relief + .13 * joint + .09 * pore
    packed = np.uint8(np.round(np.clip(np.stack((cavity, rough, np.zeros_like(rough)), axis=-1), 0, 1) * 255))
    # Six bits per channel is ample for a filtered, linear response map.
    packed = ((packed.astype(np.uint16) + 2) // 4 * 4).clip(0, 255).astype(np.uint8)
    Image.fromarray(packed).save(folder / (stem + '-response.webp'), lossless=True, method=6)


if __name__ == '__main__':
    for material in ('golden-ashlar', 'golden-brick'):
        bake(material)
