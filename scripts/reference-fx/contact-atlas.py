"""Pack short contact accents from the checked-in 4x4 upstream renders. Requires Pillow."""
import json
from pathlib import Path

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parents[2]
CELL = 80
# Source ids refer to the original AbilityManager renders produced by bake.mjs.
SOURCES = [
    ("spark", "dps.kc.recall", 3), ("burst", "tank.br.heave", 3),
    ("fire", "mage.eq.ult", 3), ("frost", "mage.hf.hail", 3),
    ("storm", "gale.th.skip", 2), ("shadow", "priest.dc.smoke", 4),
    ("holy", "heal.sl.ult", 3), ("nature", "mask.sh.ult", 2),
    ("heal", "pal.sc.ult", 3), ("shield", "ash.fl.warden", 3),
    ("cleanse", "mask.rm.ult", 3), ("pulse", "priest.dc.requiem", 3),
    ("arcane", "mage.ult", 3), ("ember", "mage.eq.charline", 4),
    ("launch", "mage.lodestar", 3), ("binding", "snare.gl.net", 4),
]


def main():
    atlas = Image.new("RGB", (8 * CELL, len(SOURCES) * CELL))
    bindings = json.loads((ROOT / "src/view/vfx/referenceBindings.json").read_text())
    manifest = {}
    for row, (cue, skill, start) in enumerate(SOURCES):
        source = ROOT / "public/hd" / ("fx-" + bindings[skill]["pack"])
        info = json.loads((source / (skill + ".json")).read_text(encoding="utf-8"))
        sheet = Image.open(source / (skill + ".webp")).convert("RGB")
        size = sheet.width // 4
        cells = []
        silhouette = Image.new("L", (size, size))
        for i in range(start, start + 8):
            x, y = i % 4 * size, i // 4 * size
            cell = sheet.crop((x, y, x + size, y + size))
            cells.append(cell)
            r, g, b = cell.split()
            silhouette = ImageChops.lighter(silhouette, ImageChops.lighter(r, ImageChops.lighter(g, b)))
        box = silhouette.point(lambda n: 255 if n > 26 else 0).getbbox()
        if not box:
            raise ValueError("Empty source frame sequence for " + skill)
        for i, cell in enumerate(cells):
            tile = cell.crop(box)
            tile.thumbnail((CELL-4, CELL-4), Image.Resampling.LANCZOS)
            atlas.paste(tile, (i*CELL + (CELL-tile.width)//2, row*CELL + (CELL-tile.height)//2))
        manifest[cue] = {"row":row,"skill":skill,"source":info["source"],"revision":info["revision"],
                         "preset":info["key"],"firstFrame":start}
    atlas.save(ROOT / "public/scenes/contact-accents.webp", quality=92, method=6)
    (ROOT / "src/view/vfx/contactSources.json").write_bytes((json.dumps(manifest,indent=2)+"\n").encode())


if __name__ == "__main__":
    main()
