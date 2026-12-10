"""Compare entire RGB planes with identical bounds, including differences in near and far scenery."""
from itertools import combinations
import json
from pathlib import Path
import sys
from PIL import Image, ImageChops, ImageDraw, ImageStat

root = Path(sys.argv[1])
states = json.loads((root / "states.json").read_text("utf-8"))
names = ["source-a", "source-b", "source-c"]
rows = []
regions = {"all": (0, 0, 800, 450), "sky": (0, 0, 800, 90),
           "train_and_smoke": (0, 90, 800, 235), "foreground": (0, 235, 800, 450)}

for index in sorted({s["index"] for s in states}):
    images = {key: Image.open(root / f"{key}-{index}.png").convert("RGB")
              for key in names + ["integrated", "native"]}
    for region, box in regions.items():
        def mae(a, b):
            difference = ImageChops.difference(images[a].crop(box), images[b].crop(box))
            return sum(ImageStat.Stat(difference).mean) / 3
        baseline = [mae(a, b) for a, b in combinations(names, 2)]
        game = [mae(a, "integrated") for a in names]
        rows.append(dict(index=index, region=region, baseline=baseline, game=game,
                         tolerance=max(baseline), excess=max(0, max(game) - max(baseline)),
                         compositor=mae("native", "integrated")))
    panel = Image.new("RGB", (1600, 926), "#1a2224")
    draw = ImageDraw.Draw(panel)
    for x, label, image in [(0, "Original", images["source-a"]), (800, "DungeonRush", images["integrated"])]:
        panel.paste(image, (x, 26))
        draw.text((x + 10, 6), label, fill="white")
    for x, a, b in [(0, "source-a", "source-b"), (800, "source-a", "integrated")]:
        panel.paste(ImageChops.difference(images[a], images[b]).point(lambda v: min(255, 5*v)), (x, 476))
    panel.save(root / f"comparison-{index}.jpg", quality=94)
whole = [row for row in rows if row["region"] == "all"]
summary = {"baselineMax": max(row["tolerance"] for row in whole),
           "gameMax": max(max(row["game"]) for row in whole),
           "withinPerFrameTolerance": sum(row["excess"] == 0 for row in whole), "frames": len(whole)}
(root / "metrics.json").write_text(json.dumps({"summary": summary, "rows": rows}, indent=2), "utf-8")
