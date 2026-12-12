"""Finish the native and frost texture bakes. Requires Pillow and NumPy."""
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path

import numpy as np
from PIL import Image

HD = Path('public/hd')
NATIVE = HD / 'fx-native'
LIMIT = 256_000


def encode(data, role, side, quality):
    image = Image.open(BytesIO(data))
    if max(image.size) <= side and len(data) < LIMIT:
        return data
    image.thumbnail((side, side), Image.Resampling.LANCZOS, reducing_gap=None)
    if role == 'normal':
        # Filter vectors, not colours. Preserve the two tangent channels at full resolution.
        normals = np.asarray(image, dtype=float) / 127.5 - 1
        normals /= np.maximum(np.linalg.norm(normals, axis=2, keepdims=True), 1e-6)
        image = Image.fromarray(np.rint((normals + 1) * 127.5).astype(np.uint8))
    buf = BytesIO()
    if role == 'dendrite':
        image.save(buf, 'WEBP', quality=quality, method=6)
    else:
        image.save(buf, 'JPEG', quality=quality, optimize=True, subsampling=0)
    result = buf.getvalue()
    if len(result) >= LIMIT:
        raise ValueError(f'{role}: {len(result)} bytes exceeds the FX budget')
    return result


def main():
    manifest = NATIVE / 'sources.json'
    original = manifest.read_bytes()
    catalog = json.loads(original)
    assets = catalog['families']['extended']['assets']
    changes = {}
    for role, side, quality in [('color', 640, 92), ('normal', 512, 85), ('roughness', 512, 93),
                                ('ao', 512, 93), ('dendrite', 768, 92)]:
        path = HD / 'fx-mage/dendrite.webp' if role == 'dendrite' else NATIVE / f'stone-{role}.jpg'
        data = path.read_bytes()
        result = encode(data, role, side, quality)
        if role != 'dendrite':
            entry = assets[f'public/textures/cathedral/{role}.jpg']
            if entry['file'] != path.name or entry['sha256'] != sha256(data).hexdigest():
                raise ValueError(f'{path}: source bake does not match its manifest')
            if result != data:
                entry.setdefault('sourceSha256', entry['sha256'])
                entry['sha256'] = sha256(result).hexdigest()
        if result != data:
            changes[path] = data, result
    if not changes:
        return
    if catalog != json.loads(original):
        changes[manifest] = original, (json.dumps(catalog, ensure_ascii=False, indent=2) + '\n').encode()
    if any(path.read_bytes() != data for path, (data, _) in changes.items()):
        raise RuntimeError('Texture bake changed during compression; rerun when complete')
    for path, (data, result) in changes.items():
        path.write_bytes(result)
        print(f'{path}: {len(data)} -> {len(result)} bytes')


if __name__ == '__main__':
    main()
