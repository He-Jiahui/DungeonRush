"""Measure fixed interiors of three backlit uprights and one lintel in the matched centre camera."""
import json
from pathlib import Path
from statistics import mean, median
from PIL import Image

root = Path("playtest-out/reference-scenery/upstream/stonehenge-solstice")
names = {"source": "camera-centre.png", "before": "game-camera-centre-before-material.png", "after": "game-camera-centre.png"}
regions = {
    "left upright": (52, 116, 146, 222),
    "middle upright": (286, 110, 365, 190),
    "right upright": (507, 122, 561, 204),
    "lintel": (165, 28, 265, 57),
    "sky control": (15, 12, 75, 40),
}
def luma(rgb):
    return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]
images = {name: Image.open(root / filename).convert("RGB") for name, filename in names.items()}
measurements = {}
for label, rect in regions.items():
    levels = {name: round(median(luma(p) for p in im.crop(rect).getdata()), 2) for name, im in images.items()}
    measurements[label] = {"rect": rect, **levels}
stone = [m for k, m in measurements.items() if k != "sky control"]
error = {name: round(mean(abs(row[name] - row["source"]) for row in stone), 2) for name in ("before", "after")}
result = {"units": "median display RGB Rec.709 luma, 0 to 255", "patches": measurements, "meanAbsoluteStoneError": error,
          "errorReductionPercent": round(100 * (1 - error["after"] / error["before"]), 1)}
(root / "material-match.json").write_text(json.dumps(result, indent=2), encoding="utf-8")
print(json.dumps(result))
