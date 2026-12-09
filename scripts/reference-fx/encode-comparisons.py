"""Export side-by-side MP4s from the measured original and game frames."""
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from html import escape
from PIL import Image, ImageChops


def encoder():
    exe = os.environ.get("CAST_FFMPEG") or shutil.which("ffmpeg")
    if not exe:
        import imageio_ffmpeg
        exe = imageio_ffmpeg.get_ffmpeg_exe()
    return exe


def write_video(exe, folder, sample):
    files = sorted((folder / "original").glob("*.png"))[:sample["frames"]]
    if len(files) != sample["frames"]:
        raise ValueError(f"Missing capture frames for {folder}")
    width, height = Image.open(files[0]).size
    dest = folder / "comparison.mp4"
    temp = folder / "comparison.partial.mp4"
    if dest.exists() and dest.stat().st_mtime_ns >= (folder / "comparison.json").stat().st_mtime_ns:
        subprocess.run([exe, "-v", "error", "-i", str(dest), "-f", "null", "-"], check=True)
        return
    job = subprocess.Popen([
        exe, "-hide_banner", "-loglevel", "error", "-y", "-f", "rawvideo", "-pixel_format", "rgb24",
        "-video_size", f"{width*3}x{height}", "-framerate", str(sample["framesPerSecond"]), "-i", "pipe:0",
        "-an", "-c:v", "libx264", "-threads", "2", "-crf", "16", "-pix_fmt", "yuv420p", "-movflags",
        "+faststart", str(temp)
    ], stdin=subprocess.PIPE)
    with job.stdin:
        for file in files:
            left = Image.open(file).convert("RGB")
            right = Image.open(folder / "game" / file.name).convert("RGB")
            diff = ImageChops.difference(left, right).point(lambda x: min(255, 3*x))
            strip = Image.new("RGB", (width*3, height))
            for column, image in enumerate((left, right, diff)):
                strip.paste(image, (column*width, 0))
            job.stdin.write(strip.tobytes())
    if job.wait():
        raise RuntimeError(f"Could not write {dest}")
    subprocess.run([exe, "-v", "error", "-i", str(temp), "-f", "null", "-"], check=True)
    os.replace(temp, dest)


root = Path(sys.argv[1] if len(sys.argv) > 1 else "playtest-out/native-casts/comparisons")
exe = encoder()
rows = []
for data in sorted(root.glob("*/comparison.json")):
    sample = json.loads(data.read_text(encoding="utf8"))
    write_video(exe, data.parent, sample)
    key = escape(data.parent.name)
    rows.append(f'<details><summary>{key} · {sample["frames"]} 帧 · RGB MAE {sample["mae"]:.6f}</summary>'
                f'<video controls preload="none" poster="{key}/keyframe.png" src="{key}/comparison.mp4"></video>'
                f'<p><a href="{key}/comparison.json">逐招指标</a> · '
                f'<a href="{key}/keyframe.png">无损关键帧</a></p></details>')
if len(rows) != 56:
    raise ValueError(f"Expected 56 measured clips, found {len(rows)}")
(root / "videos.html").write_text(
    '<!doctype html><html lang="zh-CN"><meta charset=utf-8><title>DungeonRush 技能录像对照</title>'
    '<style>body{font:16px system-ui;max-width:900px;margin:2em auto;background:#101216;color:#eee}'
    'details{padding:10px;border-bottom:1px solid #37404a}video{width:100%;max-width:720px}a{color:#afd6fc}</style>'
    '<h1>DungeonRush 技能录像对照</h1><p>从左往右依次为原作、正式施法事件和三倍 RGB 像素差分。'
    '逐招指标使用无损原帧计算。录像以每秒 8 帧采样，按游戏原速播放。</p>'+''.join(rows), encoding="utf8")
print(f"Exported and decoded {len(rows)} MP4 files.")
