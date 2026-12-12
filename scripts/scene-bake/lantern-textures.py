"""Repack Lantern Town's streamed layers from the pinned original _next directory."""
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
import json
from pathlib import Path
import sys

from PIL import Image


def encode(image, fmt='WEBP', **options):
    stream = BytesIO()
    image.save(stream, fmt, **options)
    return stream.getvalue()


def quantize(channel, step):
    return channel.point([min(255, round(i / step) * step) for i in range(256)])


def color_page(image, size, cols=1, rows=1):
    # The fourth channel is height. Filter it independently of the pigment, without premultiplication.
    old = image.width // cols
    if image.size != (cols * old, rows * old):
        raise ValueError('Unexpected layer grid')
    result = Image.new(image.mode, (cols * size, rows * size))
    for y in range(rows):
        for x in range(cols):
            tile = image.crop((x * old, y * old, (x+1) * old, (y+1) * old))
            channels = [c.resize((size, size), Image.Resampling.LANCZOS) for c in tile.split()]
            result.paste(Image.merge(image.mode, channels), (x * size, y * size))
    return result


def compress(image):
    alpha = image.getchannel('A') if image.mode == 'RGBA' else None
    for step, quality in [(1, 90), (4, 89), (8, 87), (8, 81), (16, 79), (16, 72), (16, 64)]:
        if alpha is not None:
            image.putalpha(quantize(alpha, step))
        data = encode(image, quality=quality, method=5)
        if len(data) < 256000:
            return data
    raise ValueError(f'Layer exceeds budget at {image.size}: {len(data)}')


def ground(image, shadow):
    # R and G hold two independent signals. Preserve the discrete ground height in G.
    w, h = image.width // 2, image.height // 2
    red, green, blue = image.split()
    red = red.resize((w,h), Image.Resampling.BOX)
    green = green.resize((w,h), Image.Resampling.BOX if shadow else Image.Resampling.NEAREST)
    blue = blue.resize((w,h), Image.Resampling.NEAREST)
    for step in (1, 2, 4, 8, 16):
        rgb = Image.merge('RGB', (quantize(red, step), quantize(green, step) if shadow else green, blue))
        data = encode(rgb, lossless=True, method=6) if shadow else encode(rgb, 'PNG', optimize=True)
        if len(data) < 256000:
            return data
    raise ValueError('Ground light map exceeds budget')


def bake(source, target):
    manifest = json.loads((source / 'manifest.json').read_bytes())
    if manifest['tex']['512']['size'] != 512 or source.resolve() == target.resolve():
        raise ValueError('Supply the original town in a separate directory')
    tasks = []
    for tier, page in manifest['tex'].items():
        page['size'] = int(tier) // 2
        for name in page['pages']:
            tasks.append((name, page, 'page'))
    # The sharpen pass allocates by key. The normal pass uses the size in the selected record.
    for tier, size in [('1024', 512), ('2048', 768)]:
        layer = manifest['texl'].pop(tier)
        layer['size'] = size
        manifest['texl'][str(size)] = layer
        tasks.extend((name, layer, 'color') for name in layer['files'] if name)
    normals = manifest['texn']['1024']
    normals['size'] = 640
    tasks.extend((name, normals, 'normal') for name in normals['files'] if name)

    def layer_bytes(task):
        name, layer, kind = task
        size = layer['size']
        with Image.open(source / (name + '.webp')) as image:
            if kind == 'normal':
                # Normal XY and roughness. Area filtering retains the average slope of each footprint.
                return compress(image.convert('RGB').resize((size, size), Image.Resampling.BOX))
            return compress(color_page(image, size, layer.get('cols', 1), layer.get('rows', 1)))

    files = {}
    with ThreadPoolExecutor(max_workers=3) as workers:
        for (name, layer, kind), data in zip(tasks, workers.map(layer_bytes, tasks)):
            files[name + '.webp'] = data
            if kind != 'page':
                layer['each'][name] = len(data)
    for page in manifest['tex'].values():
        page['bytes'] = sum(len(files[n + '.webp']) for n in page['pages'])
    for layer in [*manifest['texl'].values(), normals]:
        layer['bytes'] = sum(layer['each'].values())
    for key in ('gao','gsh'):
        info = manifest[key]
        with Image.open(source / info['file']) as image:
            data = ground(image, key == 'gsh')
        info.update(w=info['w']//2, h=info['h']//2, bytes=len(data), v=info['v']+1)
        files[info['file']] = data
    manifest['gao']['texel'] *= 2
    # The bake ID is also embedded in the meshes. Only the texture URL revision may change.
    target.mkdir(parents=True, exist_ok=True)
    for name, data in files.items():
        (target / name).write_bytes(data)
    (target / 'manifest.json').write_text(json.dumps(manifest, separators=(',', ':')) + '\n')
    print(len(files), 'repacked images;', sum(map(len, files.values())), 'bytes; largest', max(map(len, files.values())))


if __name__ == '__main__':
    bake(Path(sys.argv[1]), Path(sys.argv[2]))
