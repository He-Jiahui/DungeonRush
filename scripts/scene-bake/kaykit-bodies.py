"""Bake the CC0 Adventurers GLBs for DungeonRush. Run with Python, Pillow and numpy.

Pass a directory containing Knight.glb, Rogue.glb, Mage.glb and Barbarian.glb
from the upstream Characters/gltf folder pinned in NOTICE.
"""
import argparse
import base64
import json
import struct
import zlib
from collections import defaultdict
from io import BytesIO
from pathlib import Path

import numpy as np
from PIL import Image


BONES = ("root hips spine chest head upperarm.r lowerarm.r hand.r upperarm.l "
         "lowerarm.l hand.l upperleg.r lowerleg.r upperleg.l lowerleg.l").split()
SIZES = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
FORMATS = {5121: "u1", 5123: "<u2", 5125: "<u4", 5126: "<f4"}


def bake(path):
    data = path.read_bytes()
    length = struct.unpack_from("<I", data, 12)[0]
    doc = json.loads(data[20:20 + length])
    binary = memoryview(data)[28 + length:]

    def view(index):
        desc = doc["bufferViews"][index]
        start = desc.get("byteOffset", 0)
        return binary[start:start + desc["byteLength"]]

    def array(index):
        a = doc["accessors"][index]
        width = SIZES[a["type"]]
        return np.frombuffer(view(a["bufferView"]), FORMATS[a["componentType"]],
                             a["count"] * width, a.get("byteOffset", 0)).reshape(-1, width)

    skin = doc["skins"][0]
    joints = skin["joints"]
    nodes = doc["nodes"]
    parents = {child: i for i, node in enumerate(nodes) for child in node.get("children", [])}
    bind = dict(zip(joints, np.linalg.inv(array(skin["inverseBindMatrices"]).reshape(-1, 4, 4).transpose(0, 2, 1))))
    joint_for = {nodes[i]["name"]: i for i in joints}
    anchors = np.array([bind[joint_for[name]][:3, 3] for name in BONES])
    turns = {}
    for suffix, angle in (("r", 76), ("l", -76)):
        c, s = np.cos(np.radians(angle)), np.sin(np.radians(angle))
        pivot = anchors[BONES.index("upperarm." + suffix)].copy()
        rot = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
        for limb in ("upperarm.", "lowerarm.", "hand."):
            idx = BONES.index(limb + suffix)
            turns[idx] = (pivot, rot)
            anchors[idx] = pivot + rot @ (anchors[idx] - pivot)

    def body_joint(index):
        while nodes[index]["name"] not in BONES:
            index = parents[index]
        return BONES.index(nodes[index]["name"])

    pixels = np.array(Image.open(BytesIO(view(doc["images"][0]["bufferView"]))).convert("RGB"))
    output = defaultdict(lambda: ({}, [], []))
    top = 0
    for index, node in enumerate(nodes):
        if "mesh" not in node:
            continue
        attached = "skin" not in node
        if attached and node["name"] not in {path.stem + suffix for suffix in ("_Cape", "_Helmet", "_Hat")}:
            continue
        for prim in doc["meshes"][node["mesh"]]["primitives"]:
            attrs = prim["attributes"]
            points = array(attrs["POSITION"]).copy()
            if attached:
                p = parents[index]
                points *= node.get("scale", [1, 1, 1])
                xyz, w = np.split(np.array(node.get("rotation", [0, 0, 0, 1])), [3])
                cross = 2 * np.cross(xyz, points)
                points = points + w * cross + np.cross(xyz, cross)
                points += node.get("translation", [0, 0, 0])
                points = points @ bind[p][:3, :3].T + bind[p][:3, 3]
                ids = np.full(len(points), body_joint(p))
            else:
                weights = array(attrs["WEIGHTS_0"])
                dominant = array(attrs["JOINTS_0"])[np.arange(len(points)), weights.argmax(axis=1)]
                ids = np.array([body_joint(joints[k]) for k in dominant])
            for bone, (pivot, rotation) in turns.items():
                mask = ids == bone
                points[mask] = (points[mask] - pivot) @ rotation.T + pivot
            top = max(top, float(points[:, 1].max()))
            uv = array(attrs["TEXCOORD_0"])
            for tri in array(prim["indices"]).reshape(-1, 3):
                bone = int(np.bincount(ids[tri]).argmax())
                x, y = np.clip((uv[tri].mean(axis=0) * pixels.shape[1::-1]).astype(int), 0, np.array(pixels.shape[1::-1]) - 1)
                r, g, b = map(int, pixels[y, x])
                # The source maps are flat palettes. Group identical triangle colours for the native rig.
                verts, positions, indices = output[bone, (r << 16) | (g << 8) | b]
                for v in tri:
                    pos = tuple(np.rint((points[v] - anchors[bone]) * 4096).astype(int).tolist())
                    if pos not in verts:
                        verts[pos] = len(verts)
                        positions.extend(pos)
                    indices.append(verts[pos])
    pieces = [dict(bone=bone, color=color, cloth=False, p=p, i=i)
              for (bone, color), (_, p, i) in output.items()]
    packed = zlib.compress(json.dumps(pieces, separators=(",", ":")).encode(), 9)
    return dict(anchors=anchors.round(6).tolist(), height=round(top, 5),
                packed=base64.b64encode(packed).decode())


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("sources", type=Path)
    args = parser.parse_args()
    catalog = {"kay" + name: bake(args.sources / (name + ".glb")) for name in ("Knight", "Mage", "Rogue", "Barbarian")}
    Path("src/art/adventurer-bodies.json").write_text(json.dumps(catalog, separators=(",", ":")) + "\n", encoding="utf-8")
