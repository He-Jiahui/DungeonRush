"""Record source repeatability separately from visual port error."""
import json
import sys
from pathlib import Path
from PIL import Image, ImageChops, ImageStat

root = Path(sys.argv[1])
fps = int(sys.argv[2])
frames = []
reference_error = []
game_error = []
peak = -1
for original in sorted((root / "original").glob("*.png")):
    left = Image.open(original).convert("RGB")
    right = Image.open(root / "game" / original.name).convert("RGB")
    repeat = Image.open(root / "repeat" / original.name).convert("RGB")
    difference = ImageChops.difference(left, right)
    reference_error.append(sum(ImageStat.Stat(ImageChops.difference(left, repeat)).mean) / 3)
    game_error.append(sum(ImageStat.Stat(difference).mean) / 3)
    tile = Image.new("RGB", (left.width * 3, left.height))
    tile.paste(left)
    tile.paste(right, (left.width, 0))
    tile.paste(difference.point(lambda x: min(255, x * 3)), (left.width * 2, 0))
    frames.append(tile)
    activity = sum(ImageStat.Stat(left).sum)
    if activity > peak:
        tile.save(root / "keyframe.png")
        peak = activity
if peak <= 0:
    raise RuntimeError("original clip has no visible output")
frames[0].save(root / "compare.webp", save_all=True, append_images=frames[1:], duration=round(1000/fps), loop=0, quality=88)
print(json.dumps({"frames": len(frames), "mae": sum(game_error)/len(frames), "repeatMAE": sum(reference_error)/len(frames),
                  "withinRepeatability": all(g <= s for g, s in zip(game_error, reference_error))}))
