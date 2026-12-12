"""Filter one oversized standalone arena texture before assigning its content hash."""
from io import BytesIO
import sys

import numpy as np
from PIL import Image, ImageFile

# Full-chroma optimized JPEG needs the whole encoded pass in memory when writing to BytesIO.
ImageFile.MAXBLOCK = 4 * 1024 * 1024


def compress(name, data):
    original = Image.open(BytesIO(data))
    if original.mode == 'RGBA':
        if original.getchannel('A').getextrema() != (255, 255):
            raise ValueError(f'{name} uses alpha, review its channel layout')
        original = original.convert('RGB')
    normal = 'normal' in name.lower()
    if original.mode == 'RGB' and not normal:
        r, g, b = original.split()
        if r.tobytes() == g.tobytes() == b.tobytes():
            original = r
    jpeg = name.lower().endswith(('.jpg', '.jpeg'))
    for side in ([640, 512, 448, 384] if normal else [768, 640, 512, 448, 384]):
        image = original.copy()
        image.thumbnail((side, side), Image.Resampling.LANCZOS, reducing_gap=None)
        if normal:
            v = np.asarray(image, dtype=np.float32) / 127.5 - 1
            v /= np.maximum(1e-6, np.linalg.norm(v, axis=2, keepdims=True))
            image = Image.fromarray(np.rint((v + 1) * 127.5).astype('uint8'))
        if jpeg:
            for quality in (93, 90, 87, 84):
                buf = BytesIO()
                image.save(buf, 'JPEG', quality=quality, optimize=True, subsampling=0)
                if buf.tell() < 256000:
                    return buf.getvalue()
        else:
            if image.mode == 'RGB':
                image = image.quantize(colors=256, dither=Image.Dither.NONE)
            buf = BytesIO()
            image.save(buf, 'PNG', optimize=True)
            if buf.tell() < 256000:
                return buf.getvalue()
    raise ValueError(f'Cannot fit {name} under 256 KB')


if __name__ == '__main__':
    sys.stdout.buffer.write(compress(sys.argv[1], sys.stdin.buffer.read()))
