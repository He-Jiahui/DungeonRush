"""Extract named placement bounds from the portable bake, retaining UVs and baked linear COLOR_0.
Adapted from zalo/LanternTown/tools/bake2glb.mjs at 35caee91a7f8f2bbebe07b7da8265c80dc333ca6.
Run: python town.py <directory containing town_lo.glb and town.json> public/scenes (Pillow, DracoPy, numpy).
"""

import gzip, io, json, struct, sys
from pathlib import Path
import DracoPy
import numpy as np
from PIL import Image

src, out = map(Path, sys.argv[1:])
town = json.loads((src / "town.json").read_text())
f = (src / "town_lo.glb").open("rb")
f.seek(12)
n, _ = struct.unpack("<II", f.read(8))
doc = json.loads(f.read(n))
f.read(8)
blob = f.read()


def view(index):
    v = doc["bufferViews"][index]
    start = v.get("byteOffset", 0)
    return blob[start : start + v["byteLength"]]


# The same material layer number travels with each vertex, allowing all facades to share one draw.
atlas = Image.new("RGB", (2048, 2048), "white")
for i, m in enumerate(doc["materials"]):
    t = m.get("pbrMetallicRoughness", {}).get("baseColorTexture")
    if not t:
        continue
    tex = doc["textures"][t["index"]]
    ix = tex["extensions"]["EXT_texture_webp"]["source"]
    img = doc["images"][ix]
    im = Image.open(io.BytesIO(view(img["bufferView"]))).convert("RGB")
    if m["name"] == "sky":
        im.save(out / "lantern-sky.webp", quality=84)
        continue
    if m["name"] == "cobble_granite":
        im.save(out / "lantern-cobble.webp", quality=90)
    atlas.paste(
        im.resize((256, 256), Image.Resampling.LANCZOS), ((i % 8) * 256, (i // 8) * 256)
    )
atlas.save(out / "lantern-materials.webp", quality=86)
names = [
    "street_w0",
    "street_w1",
    "south_w0",
    "west_cafe0",
    "hall",
    "gate",
    "ring_lamp",
    "centre",
    "ring_bench",
    "court-floor",
    "st_end",
]
chunks = []
for tag in names:
    i = next(
        i
        for i in town["items"]
        if i["tag"] == ("centre" if tag == "court-floor" else tag)
        and (tag != "centre" or i["p"].startswith("fountain_tiered/"))
    )
    proto = town["protos"][i["p"]]
    lo, hi = np.array(proto["min"]), np.array(proto["max"])
    a = np.deg2rad(i["rot"])
    co, si = np.cos(a), np.sin(a)
    px, py, pz = i["pos"]
    parts = []
    indices = []
    count = 0
    if tag == "court-floor":
        co, si = 1, 0
        lo, hi = np.array([-16, -15, -1]), np.array([16, 15, 0.13])
    for prim in doc["meshes"][0]["primitives"]:
        mat = prim["material"]
        ext = prim["extensions"]["KHR_draco_mesh_compression"]
        mesh = DracoPy.decode(view(ext["bufferView"]))
        attrs = {a["unique_id"]: a["data"] for a in mesh.attributes}
        get = lambda k: attrs[ext["attributes"][k]]
        p = get("POSITION") + np.array(doc["nodes"][0]["translation"])
        dx, dy = p[:, 0] - px, -p[:, 2] - py
        local = (
            np.stack([dx * co + dy * si, p[:, 1] - pz, dx * si - dy * co], axis=1)
            / i["s"]
        )
        mid = local[mesh.faces].mean(axis=1)
        inside = (
            (mid[:, 0] > lo[0] - 0.03)
            & (mid[:, 0] < hi[0] + 0.03)
            & (mid[:, 2] > -hi[1] - 0.03)
            & (mid[:, 2] < -lo[1] + 0.03)
            & (mid[:, 1] > (-0.3 if tag == "court-floor" else 0.055))
            & (mid[:, 1] < hi[2] + 0.03)
        )
        verts = local[mesh.faces]
        if tag == "court-floor":
            if doc["materials"][mat]["name"] not in (
                "flagstone_york",
                "cobble_granite",
                "sett_basalt",
                "stone_smooth",
                "ashlar_limestone",
            ):
                continue
            inside &= (verts[:, :, 1].max(axis=1) < 0.12) & (
                verts[:, :, 1].min(axis=1) > -0.35
            )
        else:
            inside &= (
                (verts[:, :, 0].min(axis=1) >= lo[0] - 0.2)
                & (verts[:, :, 0].max(axis=1) <= hi[0] + 0.2)
                & (verts[:, :, 2].min(axis=1) >= -hi[1] - 0.2)
                & (verts[:, :, 2].max(axis=1) <= -lo[1] + 0.2)
                & (verts[:, :, 1].max(axis=1) <= hi[2] + 0.2)
            )
        faces = mesh.faces[inside]
        if not len(faces):
            continue
        keys, rev = np.unique(faces, return_inverse=True)
        uv = (
            get("TEXCOORD_0")[keys]
            if "TEXCOORD_0" in ext["attributes"]
            else np.zeros((len(keys), 2))
        )
        color = get("COLOR_0")[keys]
        v = np.zeros(
            len(keys),
            dtype=[
                ("p", "<i2", 3),
                ("uv", "<f2", 2),
                ("color", "u1", 4),
                ("layer", "u1"),
            ],
        )
        v["p"] = np.round(local[keys] * 512)
        v["uv"] = uv
        v["color"][:, 0:3] = color[:, 0:3]
        v["color"][:, 3] = color[:, 3] if color.shape[1] == 4 else 255
        v["layer"] = mat
        parts.append(v.tobytes())
        indices.append((rev.flatten() + count).astype("<u4"))
        count += len(keys)
    idx = np.concatenate(indices)
    chunks.append(struct.pack("<II", count, len(idx)) + b"".join(parts) + idx.tobytes())
    print(tag, count, len(idx) // 3)
mesh_dir = out.parent / "hd" / "tallowgate"
mesh_dir.mkdir(parents=True, exist_ok=True)
(mesh_dir / "lantern.mesh.gz").write_bytes(gzip.compress(b"".join(chunks), mtime=0))
