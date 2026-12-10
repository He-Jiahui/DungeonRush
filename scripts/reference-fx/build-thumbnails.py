"""Build compact animated catalogue entries from the verified game-renderer capture sequences."""
import json
from pathlib import Path
from PIL import Image

root = Path('playtest-out/native-casts/comparisons')
out = Path('public/objects/thumbs')
out.mkdir(parents=True, exist_ok=True)
rows = {}
for report in sorted(root.glob('*/comparison.json')):
    data = json.loads(report.read_text(encoding='utf-8'))
    key = data['family'] + '/' + data['key']
    frames = [report.parent/'game'/f'{i:04}.png' for i in range(data['measurements']['game']['frames'])]
    if not frames or not all(f.exists() for f in frames):
        raise ValueError(f'Incomplete capture: {key}')
    images = []
    for file in frames:
        with Image.open(file) as image:
            thumb = image.convert('RGB'); thumb.thumbnail((192,128), Image.Resampling.LANCZOS); images.append(thumb)
    name = key.replace('/', '-') + '.webp'
    images[0].save(out/name,save_all=True,append_images=images[1:],duration=round(1000/data['framesPerSecond']),loop=0,quality=66,method=2)
    rows[key] = {'duration': round(data['seconds'],3),'thumb':'objects/thumbs/'+name}
if len(rows)!=56: raise ValueError(f'Expected 56 source spells, found {len(rows)}')
Path('src/objects/captures.json').write_text(json.dumps(rows,indent=2)+'\n',encoding='utf-8')
print('Baked',len(rows),'game captures')
