"""Extract phase contact sheets from decoded game recordings. Pass the path to FFmpeg."""
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(".cache/quality/timeline-samples")
PHASES = {
    "combo": ("windup", "release", "contact", "residue", "recovery"),
    "heavy": ("windup", "release", "contact", "residue", "recovery"),
    "miss": ("windup", "release", "recovery"),
    "projectile": ("windup", "release", "travel", "contact", "residue"),
    "support": ("windup", "contact", "residue", "shield", "recovery"),
    "channel": ("windup", "release", "pulse1", "pulse2", "pulse3", "recovery"),
    "interrupt": ("windup", "release", "pulse1", "interrupt", "after"),
    "floor": ("windup", "release", "armed", "contact", "residue"),
}


def sample_frames(report, phases):
    def midpoint(seq):
        return seq[len(seq) // 2]
    for stage in phases:
        if stage.startswith("pulse") and stage[-1].isdigit():
            draws = report["phases"]["pulse"]
            starts = [f for i, f in enumerate(draws) if i == 0 or f > draws[i - 1] + 1]
            yield min(starts[int(stage[-1]) - 1] + 3, draws[-1])
        elif stage == "after":
            yield min(report["frames"] - 1, report["phases"]["interrupt"][-1] + 32)
        elif stage == "shield":
            # The first post-release draw of the second, instant support spell.
            events = [e for e in report["events"] if e["type"] == "shieldChange" and e["phase"] == "gain"]
            assert events
            yield midpoint([f for f in report["phases"]["contact"] if f >= report["phases"]["release"][-1]])
        else:
            indices = report["phases"][stage]
            yield midpoint(indices) if stage in ("residue", "recovery") else indices[min(3, len(indices)-1)]


def main(codec):
    for quality in ("high", "low"):
        for name, stages in PHASES.items():
            stem = ROOT / "current" / f"{name}-{quality}"
            data = json.loads(stem.with_suffix(".json").read_bytes())
            indices = list(sample_frames(data, stages))
            w, h = 480, 270
            rgb = subprocess.check_output([codec, "-loglevel", "error", "-i", str(stem.with_suffix(".webm")),
                                          "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"])
            assert len(rgb) == data["frames"] * w * h * 3
            panel = Image.new("RGB", (3*w, ((len(stages)+2)//3)*(h+24)), "#14181c")
            draw = ImageDraw.Draw(panel)
            for i, (n, stage) in enumerate(zip(indices, stages)):
                pixels = rgb[n*w*h*3:(n+1)*w*h*3]
                x, y = (i % 3)*w, (i // 3)*(h+24)
                panel.paste(Image.frombytes("RGB", (w,h), pixels), (x,y+24))
                draw.text((x+7,y+5), f"{name} / {quality}   {stage}   {n/data['fps']:.2f} s", fill="white")
            panel.save(ROOT / f"{name}-{quality}-stages.jpg", quality=94)


if __name__ == "__main__":
    main(sys.argv[1])
