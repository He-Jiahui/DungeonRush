"""Pack original paint into a padded sRGB atlas. Each model keeps its source UVs."""
from io import BytesIO
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw
from antiquity import texture_images

root = Path('.cache/actor-sources')
files = [None,'animal_cattle_black.png','horse_bay_01.png','animal_wolf.png','animal_goat.png','animal_hawk.png','bat/bat_tex.jpg','bat/bat_parts.jpg','TentacleGreen.png','metal.jpg','leather.jpg','shirtblack.jpg','chain_diffuse.jpg','animal_crow.png']
size = 256
atlas = Image.new('RGB', (size * 4, size * 8), 'white')
for slot, name in enumerate(files):
    if not name: continue
    img = Image.open(root / name).convert('RGB').resize((size-4,size-4),Image.Resampling.LANCZOS)
    if slot in (9,10,11,12):
        img = ImageOps.colorize(ImageOps.grayscale(img), (66,63,59), (241,235,226))
    tile = img.resize((size,size)); tile.paste(img,(2,2))
    atlas.paste(tile,(slot%4*size,slot//4*size))
# Overlapping scale plates for the new lake-serpent surface.
scales=Image.new('RGB',(size,size),(93,109,110));draw=ImageDraw.Draw(scales)
for row in range(-1,17):
    for col in range(-1,13):
        x=col*24+12*(row%2); y=row*16
        draw.polygon([(x-12,y),(x,y-6),(x+12,y),(x+9,y+7),(x,y+13),(x-9,y+7)],fill=(189,199,195),outline=(107,129,130))
        draw.line([(x-9,y+2),(x,y+10),(x+7,y+5)],fill=(216,224,211),width=2)
atlas.paste(scales,(3*size,3*size))
fantasy = root/'opendungeons/materials/textures'
originals = ('Defender','DarkElfCloth','DarkElfSkin','DarkElfHorns','DarkElfHair',
             'Adventurer','MonkBody','MonkHair','MonkHead','Cultist','Wizard')
paint = [Image.open(fantasy/(name+'.png')).convert('RGB') for name in originals]
paint.extend(img for _,img in texture_images())
assert 16 + len(paint) == 32
for slot,img in enumerate(paint,16):
    img = img.resize((size-4,size-4),Image.Resampling.LANCZOS)
    tile = img.resize((size,size)); tile.paste(img,(2,2))
    atlas.paste(tile,(slot%4*size,slot//4*size))
# Keep the authored 2/256 inset and accessory layout. Reduce the packed sheet,
# not individual UV islands, and leave room for the shared surface detail map.
paint = atlas.resize((4 * 224, 8 * 224), Image.Resampling.LANCZOS)
for quality in range(86, 73, -2):
    encoded = BytesIO()
    paint.save(encoded, 'WEBP', quality=quality, method=6)
    if encoded.tell() < 256_000:
        Path('public/actors/character-paint.webp').write_bytes(encoded.getvalue())
        break
else:
    raise ValueError('Character paint exceeds the 256 KB shipping budget')
