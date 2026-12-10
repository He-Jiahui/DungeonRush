"""Read the four pinned Wildfire Games biped costumes and their authored head sockets."""
from pathlib import Path
from xml.etree import ElementTree as ET

import numpy as np
from PIL import Image

ROOT = Path(".cache/actor-sources/0ad-humans")
NS = {"c": "http://www.collada.org/2005/11/COLLADASchema"}
BONES = "hip spine chest head arm_R forearm_R hand_R arm_L forearm_L hand_L thigh_R leg_R thigh_L leg_L".split()
# Each costume has a complete garment mesh and skin. A shared tile holds the heads and hats.
COSTUMES = {
    "Duelist": ("f_armor_dress", "brit/dress_female_boudicca_02.png", [("prop-head", "Boudicca")]),
    "Stormcaller": ("m_armor_pants_tunic_long", "celt/druid_01.png", [("prop-head", "Celt"), ("prop-helmet", "Mistletoe")]),
    "Lightweaver": ("f_dress", "hele/dress_female_01.png", [("prop-head", "Priestess"), ("prop-helmet", "Headdress")]),
    "Trapper": ("m_tunic_long", "han/lamellar_01_lacquered_01.png", [("prop-head", "Archer"), ("prop-helmet", "Ricehat")]),
}
ACCESSORIES = {
    "Boudicca": ("new/head_boudicca", "head/celt_fem_boudicca_1.dds"),
    "Celt": ("new/head_longhair", "head/celt_a.dds"),
    "Mistletoe": ("helmet/celt_mistletoe", "helmet/celt_mistletoe.png"),
    "Priestess": ("new/head_female_c", "head/kart_fem_a_cin.dds"),
    "Headdress": ("helmet/old/kart_healer_hat", "helmet/old/celt_hood_1.dds"),
    "Archer": ("new/dude_head", "head/han_a.png"),
    "Ricehat": ("helmet/han_ricehat", "helmets/han_ricehat.png"),
}


def mesh_file(path):
    return ET.parse(ROOT / "meshes" / (path + ".dae")).getroot()


def source(node, name):
    item = node.find(f'c:source[@id="{name[1:]}"]', NS)
    accessor = item.find("c:technique_common/c:accessor", NS)
    values = item.findtext("c:float_array", namespaces=NS)
    if values is None:
        return item.findtext("c:Name_array", namespaces=NS).split()
    return np.fromstring(values, sep=" ").reshape(-1, int(accessor.get("stride", 1)))


def read_surface(doc):
    mesh = doc.find(".//c:geometry/c:mesh", NS)
    vertices = mesh.find('c:vertices/c:input[@semantic="POSITION"]', NS)
    positions = source(mesh, vertices.get("source"))
    faces = []
    pairs = []
    uv_source = None
    for primitive in list(mesh):
        kind = primitive.tag.split("}")[-1]
        if kind not in ("triangles", "polylist", "polygons"):
            continue
        inputs = primitive.findall("c:input", NS)
        offsets = {i.get("semantic"): int(i.get("offset", 0)) for i in inputs}
        uv_input = next(i for i in inputs if i.get("semantic") == "TEXCOORD" and i.get("set", "0") == "0")
        uv_source = source(mesh, uv_input.get("source"))
        polygons = [np.fromstring(p.text, sep=" ", dtype=int).reshape(-1, 1+max(offsets.values()))
                    for p in primitive.findall("c:p", NS)]
        indices = np.concatenate(polygons)
        if kind == "triangles":
            sizes = [3] * int(primitive.get("count"))
        elif kind == "polygons":
            sizes = [len(p) for p in polygons]
        else:
            sizes = map(int, primitive.findtext("c:vcount", namespaces=NS).split())
        start = len(pairs)
        pairs.extend(indices[:, [offsets["VERTEX"], int(uv_input.get("offset", 0))]])
        for size in sizes:
            for i in range(1, size - 1):
                faces.extend((start, start+i, start+i+1))
            start += size
    unique, lookup = np.unique(pairs, axis=0, return_inverse=True)
    points = positions[unique[:, 0]]
    # Static props carry an object transform in addition to the character's attachment socket.
    node = next((n for n in doc.findall(".//c:visual_scene//c:node", NS)
                 if n.find("c:instance_geometry", NS) is not None), None)
    if node is not None:
        matrix = np.eye(4)
        for child in node:
            kind = child.tag.split("}")[-1]
            if kind not in ("translate", "rotate", "scale", "matrix"):
                continue
            values = np.fromstring(child.text, sep=" ")
            transform = np.eye(4)
            if kind == "matrix":
                transform = values.reshape(4, 4)
            elif kind == "translate":
                transform[:3, 3] = values
            elif kind == "scale":
                transform[:3, :3] = np.diag(values)
            else:
                x, y, z = values[:3] / np.linalg.norm(values[:3])
                cross = np.array([[0,-z,y],[z,0,-x],[-y,x,0]])
                angle = np.radians(values[3])
                transform[:3,:3] += np.sin(angle)*cross + (1-np.cos(angle))*(cross@cross)
            matrix = matrix @ transform
        points = points @ matrix[:3,:3].T + matrix[:3,3]
    return points, uv_source[unique[:, 1], :2], lookup[faces], unique[:, 0]


def texture_images():
    skins = ROOT / "textures/skins"
    for name, (_, file, _) in COSTUMES.items():
        yield name, Image.open(skins / "skeletal" / file).convert("RGB")
    # Preserve a gutter within every cell so mipmaps cannot borrow the next head's skin.
    sheet = Image.new("RGB", (256, 256))
    for i, (_, file) in enumerate(ACCESSORIES.values()):
        image = Image.open(skins / "props" / file).convert("RGB")
        x, y = i % 4 * 64, i // 4 * 128
        sheet.paste(image.resize((64, 128), Image.Resampling.LANCZOS), (x, y))
        sheet.paste(image.resize((60, 124), Image.Resampling.LANCZOS), (x+2, y+2))
    yield "Accessories", sheet


def read_costume(name):
    body, _, attachments = COSTUMES[name]
    doc = mesh_file("skeletal/new/"+body)
    world, parents = {}, {}

    def visit(node, parent=None):
        key = node.get("name")
        local = np.fromstring(node.findtext("c:matrix", namespaces=NS), sep=" ").reshape(4, 4)
        world[key] = world[parent] @ local if parent else local
        parents[key] = parent
        for child in node.findall("c:node", NS):
            visit(child, key)

    for root in doc.findall(".//c:visual_scene/c:node", NS):
        visit(root)
    anchors = np.zeros((15, 3))
    for i, joint in enumerate(BONES, 1):
        anchors[i] = world[joint][:3, 3]
    skin = doc.find(".//c:controller/c:skin", NS)
    weights = skin.find("c:vertex_weights", NS)
    inputs = {i.get("semantic"): i for i in weights.findall("c:input", NS)}
    joint_names = source(skin, inputs["JOINT"].get("source"))
    values = source(skin, inputs["WEIGHT"].get("source")).ravel()
    joffset, woffset = (int(inputs[k].get("offset")) for k in ("JOINT", "WEIGHT"))
    stride = 1 + max(int(i.get("offset")) for i in inputs.values())
    flat = np.fromstring(weights.findtext("c:v", namespaces=NS), sep=" ", dtype=int).reshape(-1, stride)
    bindings = []
    cursor = 0
    for count in map(int, weights.findtext("c:vcount", namespaces=NS).split()):
        bindings.append([(int(row[joffset]), float(values[row[woffset]])) for row in flat[cursor:cursor+count]])
        cursor += count
    remap = {}
    for i, joint in enumerate(joint_names):
        while joint is not None and joint not in BONES:
            joint = parents.get(joint)
        remap[i] = BONES.index(joint)+1 if joint in BONES else 1
    def axes(p):
        return p[..., [0, 2, 1]] * [1, 1, -1]
    points, uv, faces, originals = read_surface(doc)
    # Collada V increases from the bottom. The common baker takes image-space V.
    uv[:, 1] = 1-uv[:, 1]
    parts = [(name, (axes(points), uv), [(i, j, w) for i, v in enumerate(originals) for j,w in bindings[v]], faces)]
    head = joint_names.index("head")
    for socket, prop in attachments:
        points, uv, faces, _ = read_surface(mesh_file("props/"+ACCESSORIES[prop][0]))
        transform = world[socket]
        points = points @ transform[:3,:3].T + transform[:3,3]
        cell = list(ACCESSORIES).index(prop)
        uv = np.clip(uv,0,1)
        uv[:, 0] = ((cell%4)*64+2+60*uv[:, 0])/256
        uv[:, 1] = ((cell//4)*128+2+124*(1-uv[:, 1]))/256
        parts.append(("Accessories",(axes(points),uv),[(i,head,1.) for i in range(len(points))],faces))
    return axes(anchors), remap, parts
