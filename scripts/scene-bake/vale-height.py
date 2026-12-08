"""adapted from Leonxlnx/unsung-vale/src/world/terrain.js at 9f61b0d80b18c6cf661f72372545b3f9214fb455
Run with the path to the pinned public/world directory. Downsample the original core height grid (metres).
"""

from pathlib import Path
import sys, gzip, json
import numpy as np

p = Path(sys.argv[1])
kind = sys.argv[2] if len(sys.argv) > 2 else "core"
meta = json.loads((p / "world.json").read_text())[kind]
m = np.frombuffer(
    gzip.decompress((p / (kind + "_h.bin")).read_bytes()), dtype="<u2"
).reshape(meta["res"], meta["res"])
ix = np.rint(np.linspace(0, meta["res"] - 1, 193)).astype(int)
h = np.rint(
    m[np.ix_(ix, ix)].astype(float) / 65535 * (meta["max"] - meta["min"]) + meta["min"]
).astype(int)
Path(
    "src/view/scenes/vale-" + ("heights" if kind == "core" else "region") + ".json"
).write_text(json.dumps(h.flatten().tolist(), separators=(",", ":")) + "\n")
