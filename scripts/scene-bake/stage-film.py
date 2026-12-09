"""Make lossless keyframes and an H.264 review reel from paired browser captures."""
import json
import pathlib
import subprocess
import sys

import imageio_ffmpeg
import numpy as np
from PIL import Image

root = pathlib.Path(sys.argv[1])
metrics = []
for i, source in enumerate(sorted(root.glob("original-*.png"))):
    a = np.asarray(Image.open(source).convert("RGB"))
    b = np.asarray(Image.open(root / f"dungeon-{i:02}.png").convert("RGB"))
    repeat = np.asarray(Image.open(root / f"repeat-{i:02}.png").convert("RGB"))
    delta = np.abs(a.astype(np.int16) - b)
    colors = [len(np.unique(img.reshape(-1, 3), axis=0)) for img in [a,b]]
    if min(colors) < 50:
        raise ValueError(f"Empty capture {i}: {colors}")
    diff = np.minimum(delta * 4, 255).astype(np.uint8)
    Image.fromarray(diff).save(root / f"diff-{i:02}.png")
    Image.fromarray(np.concatenate([a, b, diff], axis=1)).save(root / f"paired-{i:02}.png")
    repeat_diff = np.abs(a.astype(np.int16)-repeat)
    metrics.append({"frame":i,"different":int(np.count_nonzero(np.any(delta,axis=2))),"repeatDifferent":int(np.count_nonzero(np.any(repeat_diff,axis=2))),"pixels":a.shape[0]*a.shape[1],"meanRgbDifference":float(delta.mean()),"meanRepeatDifference":float(repeat_diff.mean()),"colors":colors})
subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), "-loglevel", "error", "-y", "-framerate", "6", "-i", str(root / "paired-%02d.png"), "-c:v", "libx264", "-pix_fmt", "yuv420p", str(root / "comparison.mp4")], check=True)
(root/"difference.json").write_text(json.dumps(metrics,indent=2)+"\n",encoding="utf-8")
print(root, "changed", [r["different"] for r in metrics], flush=True)
