"""Bake the allowlisted browser art. Run from the project root with the pinned Pillow version.

    uv run --no-project --with pillow==12.3.0 python scripts/astra/pack.py

The baker uses the archived full-quality PNGs. Only images in the runtime catalog ship.
"""
from hashlib import sha256
from io import BytesIO
import argparse
from pathlib import Path
import json
import subprocess
from PIL import Image

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--source-root', type=Path, default=Path('.'), help='Optional checkout containing the same pinned PNGs')
source_root = parser.parse_args().source_root
SOURCE = Path('assets/generated/astra')
OUT = Path('public/astra')
META = Path('assets/astra-runtime')
SNAPSHOT = '796135612fdf1339d1d1723584871a536babac82'
ARCHIVE_COMMIT = 'e112e0c0d931ec0a48483b62903f87efbc6b054f'
entries = {e['path']: e for e in json.loads((SOURCE / 'MANIFEST.json').read_text(encoding='utf-8'))}
successor = {e['replaces']: e['path'] for e in entries.values() if e.get('replaces')}
assert len(successor) == sum(bool(e.get('replaces')) for e in entries.values())
catalog, provenance = {}, {}
OUT.mkdir(parents=True, exist_ok=True)
META.mkdir(parents=True, exist_ok=True)


def current(stem):
    path = (SOURCE / (stem + '.png')).as_posix()
    seen = set()
    while path in successor:
        assert path not in seen, path
        seen.add(path)
        path = successor[path]
    return entries[path]


def emit(key, e, size, crop=None, quality=80):
    assert key not in catalog and e['path'] not in successor, key
    raw = (source_root / e['path']).read_bytes()
    if 'checkout_sha256' in e and sha256(raw).hexdigest() == e['checkout_sha256']:
        archive = subprocess.run(
            ['git', '-C', str(source_root), 'cat-file', 'blob', f"{ARCHIVE_COMMIT}:{e['path']}"],
            capture_output=True,
        )
        if archive.returncode:
            raise RuntimeError(f'Baking {key} requires Git history at {ARCHIVE_COMMIT} or --source-root pointing to the original PNGs.')
        raw = archive.stdout
    assert sha256(raw).hexdigest() == e['sha256'], e['path']
    with Image.open(BytesIO(raw)) as original:
        image = original.convert('RGB')
        if crop is not None:
            x, y, w, h = crop
            assert 0 <= x < x+w <= image.width and 0 <= y < y+h <= image.height, key
            image = image.crop((x, y, x+w, y+h))
        image.thumbnail(size, Image.Resampling.LANCZOS)
        out = BytesIO()
        image.save(out, 'WEBP', quality=quality, method=6)
        data = out.getvalue()
        with Image.open(BytesIO(data)) as check:
            check.load()
            assert check.size == image.size and check.format == 'WEBP'
    digest = sha256(data).hexdigest()
    name = key.replace('.', '-') + '-' + digest[:12] + '.webp'
    (OUT / name).write_bytes(data)
    catalog[key] = name
    provenance[key] = dict(path=e['path'], sourceSha256=e['sha256'], batch=e['batch'], cropXYWH=crop,
                           width=image.width, height=image.height, sha256=digest, quality=quality,
                           technical_checks_passed=True)


# The full-body plates have different compositions. Frame the head and the class's primary prop.
# Coordinates are in the final 1024 x 1536 source. The paired studies carry their own named crop cells.
classes = {
    'tank': ('holdfast', 128, 150), 'dps': ('vesperblade', 194, 130), 'healer': ('lumenweaver', 160, 45),
    'paladin': ('paladin', 115, 0), 'rogue': ('rogue', 258, 132), 'mage': ('mage', 124, 125),
    'priest': ('priest', 78, 5), 'ashbinder': ('ashbinder', 115, 0), 'snarewright': ('snarewright', 240, 190),
    'galecarver': ('galecarver', 135, 140), 'hawkreeve': ('hawkreeve', 80, 130), 'hollowmask': ('hollowmask', 124, 95),
}
# Head centers within the framed upper-body sources. At a 24px party-frame size the full
# wardrobe obscures faces; sample a separate square medallion from the same original pixels.
head_centers = {
    'tank': (.51,.19), 'dps': (.37,.23), 'healer': (.40,.21), 'paladin': (.54,.22),
    'rogue': (.62,.24), 'mage': (.55,.23), 'priest': (.52,.25), 'ashbinder': (.42,.26),
    'snarewright': (.65,.21), 'galecarver': (.45,.23), 'hawkreeve': (.48,.22), 'hollowmask': (.46,.38),
}
for key, (slug, left, top) in classes.items():
    emit(f'hero.{key}.0', current('heroes/'+slug), (336, 420), (left, top, 736, 920))
    hx, hy = head_centers[key]
    emit(f'face.{key}.0', current('heroes/'+slug), (112, 112),
         (round(left+736*hx-176), max(0,round(top+920*hy-154)), 352, 352))
    sheet = current(f'heroes/{slug}-spec-portraits')
    for index, side in enumerate(['left', 'right'], 1):
        x, y, w, h = sheet['crop_regions_px'][side]['xywh']
        emit(f'hero.{key}.{index}', sheet, (336, 420), (x, y+20, w, w*5//4))
        # Stormtread's crouched face sits below the raised blade; retain eyes and jaw at HUD size.
        face_top = {'dps': (190, 52), 'healer': (64, 40)}.get(key, (24, 24))[index-1]
        emit(f'face.{key}.{index}', sheet, (112, 112), (x, y+face_top, w, w))
    emit('crest.'+key, current('ui/crests/'+slug+'-standard'), (96, 96))

# Only exact identities in the installed enemy registry. Never present a proposed creature as a live one.
foes = {
    'boss.dross': 'bosses/kiln-warden-dross', 'boss.vharn': 'bosses/vharn-the-unquenched',
    'boss.abbot': 'bosses/silt-abbot', 'boss.ysolde': 'bosses/ysolde-of-the-still-water',
    'boss.bellwarden': 'bosses/bell-warden-ostric', 'boss.eclipsed': 'bosses/saint-ilvane-the-eclipsed',
    'mob.tide.leech': 'enemies/crypt-leech', 'mob.tide.wisp': 'enemies/still-wisp',
    'mob.steppe.cindershod.bowrider': 'enemies/cindershod-bowrider', 'mob.crag.elemental.gust': 'enemies/gorge-gust',
    'mob.crag.elemental.sprite': 'enemies/fallwater-sprite', 'mob.crag.elemental.screeling': 'enemies/screeling',
    'mob.crag.elemental.tor': 'enemies/tor-elemental', 'mob.crag.vermin.rafterbat': 'enemies/rafter-bat',
    'boss.eclipsed.add.mote': 'enemies/duskmote',
}
for key, source in foes.items():
    emit('foe.'+key, current(source), (576, 640))

for e in entries.values():
    if e['category'] == 'vfx/ultimate-signatures' and e['path'] not in successor:
        emit('signature.'+e['ability_id'], e, (576, 384))
for key, folder, slug in [
    ('title','shell','title-threshold'), ('menu','shell','menu-under-the-seal'), ('banner','shell','hub-party-banner'),
    ('party','panels','party-muster'), ('class','panels','class-select-standards'), ('sortie','panels','sortie-route-table'),
    ('gear','panels','inventory-locker'), ('talents','panels','talents-branchwood'), ('records','panels','records-seal-archive'),
    ('results','panels','results-return-tray'), ('victory','panels','victory-deepened-seal'), ('defeat','panels','defeat-broken-seal'),
]:
    emit('plate.'+key, current(f'ui/{folder}/{slug}'), (768, 512))
for grade in ['white', 'green', 'blue', 'purple', 'yellow', 'orange', 'gold']:
    emit('frame.'+grade, current('ui/frames/rarity-'+grade), (128, 128))

routes = {
    'emberfall': ('emberfall-foundry','gate-kiln-night-shift'), 'reliquary': ('drowned-reliquary','choir-in-still-water'),
    'moonwake': ('moonwake-citadel','lamps-of-the-empty-court'), 'steppe': ('ashwind-steppe-drove-road','far-grazing-herds'),
    'tallowgate': ('tallowgate','snuffed-quarter-roofscape'), 'crags': ('shriven-crags','scale-gate-from-roadfoot'),
}
for key, (folder, scene) in routes.items():
    slug = 'ashwind-steppe' if key == 'steppe' else folder
    emit('loading.dg.'+key, current('ui/loading/'+slug+'-vignette'), (960, 640))
    emit('route.dg.'+key, current('scenes/'+folder+'/'+scene), (480, 320))
# These are repeatable colour textures. Opaque creature studies are never used as UV or PBR maps.
emit('overlay.road', current('scenes/ashwind-steppe-drove-road/drove-chalk-track'), (256, 256))
emit('overlay.sky', current('scenes/ashwind-steppe-wardrings/unbroken-ring-rain-shelf'), (768, 512))
emit('overlay.frost', current('materials/frozen-shell'), (256, 256))

def save(name, obj):
    (META / name).write_text(json.dumps(obj, indent=2, sort_keys=True)+'\n')

save('catalog.json', catalog)
save('provenance.json', dict(snapshot=SNAPSHOT, license='Project-generated Astra art for DungeonRush; see the source MANIFEST.json for each generation record.', files=provenance))
for file in OUT.glob('*.webp'):
    if file.name not in catalog.values():
        file.unlink()
print(f'{len(catalog)} browser images, {sum((OUT/n).stat().st_size for n in catalog.values()):,} bytes')
