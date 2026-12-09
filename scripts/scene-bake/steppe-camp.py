"""Bake the pinned LanternTown hand_cart and log_bowl for daylight (no town light bake).
Usage: python -B scripts/scene-bake/steppe-camp.py /path/to/zalo__LanternTown public/scenes
Requires bpy 5.3, numpy and Pillow, offline only. See NOTICE and LICENSES/MIT-LanternTown.txt.
"""

import gzip
import importlib.util
import json
import os
from pathlib import Path
import struct
import sys

import bpy
import numpy as np
from PIL import Image
from mathutils.bvhtree import BVHTree

source, output = (Path(p).resolve() for p in sys.argv[1:])
sys.dont_write_bytecode = True
sys.path.insert(0, str(source))
os.environ["TSQ_ASSET_DIR"] = "release"
from tk import asm, core, final, join, surf, tex

catalog = surf.material_catalog()
tiles = {}
atlas = Image.new("RGB", (1024, 1024), "white")


def tile(lib):
    if lib in tiles:
        return tiles[lib]
    path = source / "materials" / (lib + ".py")
    entry = catalog[lib]
    if path.exists():
        spec = importlib.util.spec_from_file_location("camp_" + lib, path)
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        meta = {**entry, **getattr(mod, "META", {})}
        canvas = tex.Canvas(256, meta.get("tile", 1), seed=meta.get("seed", 1))
        maps = mod.build(canvas)
        rgb = tex._full(canvas, maps["albedo"], 3)
        rough, metal = (
            float(np.mean(maps.get(k, v))) for k, v in [("rough", 0.85), ("metal", 0)]
        )
        if lib == "canvas":
            # Original stripe material: two cloth tints over the same woven albedo.
            rgb = rgb * np.where(
                (np.arange(256) // 64 % 2)[None, :, None],
                np.asarray(core.hex_rgb("#ae9d80")),
                np.asarray(core.hex_rgb("#736d51")),
            )
        if not np.isfinite(rgb).all():
            raise ValueError(f"Non-finite source albedo: {lib}")
        image = Image.fromarray(np.uint8(255 * np.clip(tex.lin2srgb(rgb), 0, 1) + 0.5))
    else:
        image, rough, metal = Image.new("RGB", (256, 256), "white"), 0.65, 0
    layer = len(tiles)
    assert layer < 16
    atlas.paste(image, (layer % 4 * 256, layer // 4 * 256))
    tiles[lib] = (layer, rough, metal)
    return tiles[lib]


def bake(asset, variant, overrides):
    core.clear_scene()
    mod = asm.load_asset(asset)
    params = asm.variant_params(mod, variant, overrides)
    core._reset_state(params["seed"])
    mod.build(core.P(params), core.Rng(f"{asset}/{params['seed']}"))
    obj = join([o for o in list(bpy.context.scene.objects) if o.type == "MESH"], asset)
    final._clean(obj, [])
    # Preserve the original cavity, dirt and wear independently of the outdoor sun and shadows.
    v, f = final._tri_soup([obj])
    bvh = BVHTree.FromPolygons(v.tolist(), f.tolist(), all_triangles=True)
    final._bake_masks(obj, bvh, 0.85, mod.META, params["seed"])
    dec = obj.modifiers.new("Field detail", "DECIMATE")
    dec.ratio = 0.43
    core.apply_modifiers(obj)
    m = obj.data
    m.calc_loop_triangles()
    masks = m.attributes["_mask"].data
    vertices, indices = {}, []
    materials = []
    for mat in m.materials:
        lib = mat["tsq_lib"]
        layer, rough, metal = tile(lib)
        knobs = json.loads(mat.get("tsq_params", "{}"))
        tint = (
            np.array(mat.get("tsq_tint", (1.0, 1.0, 1.0)))
            if lib != "canvas"
            else np.ones(3)
        )
        size = catalog[lib].get("tile", [1, 1])
        size = np.resize(size, 2)
        materials.append(
            (
                layer,
                tint,
                np.maximum(0.01, size) / knobs.get("scale", 1),
                rough,
                metal,
                knobs.get("glow", 0),
            )
        )
    for tri in m.loop_triangles:
        layer, tint, size, rough, metal, glow = materials[tri.material_index]
        for k in tri.loops:
            i = m.loops[k].vertex_index
            x, y, z = m.vertices[i].co
            nx, ny, nz = m.corner_normals[k].vector
            ao, dirt, wear, _ = masks[i].color
            c = np.maximum(
                0, tint * (0.5 + 0.5 * ao) * (1 - 0.35 * dirt) * (1 + 0.15 * wear)
            )
            uv = np.array(m.uv_layers[0].data[k].uv) / size
            # 20 bytes: millimetres, signed normal, texture layer, half UVs, sRGB tint, rough/metal/emission.
            record = struct.pack(
                "<3h3bB2e6B",
                *(round(v * 1000) for v in (x, z, -y)),
                *(round(v * 127) for v in (nx, nz, -ny)),
                layer,
                uv[0],
                -uv[1],
                *np.rint(255 * np.clip(tex.lin2srgb(c), 0, 1)).astype(int),
                round(255 * np.clip(rough, 0, 1)),
                round(255 * np.clip(metal, 0, 1)),
                round(16 * min(15, glow)),
            )
            indices.append(vertices.setdefault(record, len(vertices)))
    assert len(vertices) < 65536
    print(asset, len(vertices), "vertices,", len(indices) // 3, "triangles")
    return (
        struct.pack("<II", len(vertices), len(indices))
        + b"".join(vertices)
        + np.asarray(indices, dtype="<u2").tobytes()
    )


cart = bake(
    "hand_cart",
    "sack_barrow",
    dict(
        canopy=True,
        length=1.95,
        width=0.88,
        canopy_height=1.38,
        paint="#695744",
        trim="#786447",
        canopy_color="#ae9d80",
        stripe_color="#736d51",
        lettering="",
        prices="",
        stencil="",
        lantern=True,
    ),
)
fire = bake("brazier", "log_bowl", dict(poker=False))
mesh_dir = output.parent / "hd" / "steppe"
mesh_dir.mkdir(parents=True, exist_ok=True)
(mesh_dir / "drove-camp.mesh.gz").write_bytes(
    gzip.compress(b"DRC1" + cart + fire, mtime=0)
)
atlas.save(output.parent / "hd" / "steppe-textures" / "drove-materials.webp", quality=90, method=6)
