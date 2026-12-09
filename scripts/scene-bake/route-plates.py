"""Assemble upstream project media and actual DungeonRush frames on identical-size plates."""
from pathlib import Path
from PIL import Image, ImageOps, ImageDraw
import sys

directory = Path(sys.argv[1])
frames = [Image.open(path).convert("RGB") for path in sorted(directory.glob("game-*.png"))]
source = Image.open(next(directory.glob("upstream.*"))).convert("RGB")
w, h = frames[0].size
plate = Image.new("RGB", (w * 2, h + 32), "#16191e")
draw = ImageDraw.Draw(plate)
draw.text((10, 8), f"{directory.name} / upstream project frame", fill="white")
draw.text((w + 10, 8), "DungeonRush / seed 7", fill="white")
plate.paste(ImageOps.pad(source, (w, h), color="#16191e"), (0,32))
plate.paste(frames[0 if directory.name == "unsung-vale" else -1], (w,32))
plate.save(directory/"comparison.jpg", quality=90)
frames[0].save(directory/"route-poses.webp", save_all=True, append_images=frames[1:], duration=650, loop=0, quality=84)
