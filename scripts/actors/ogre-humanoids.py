"""Bake the OpenDungeons humanoids onto DungeonRush's animated rig (Python + numpy).

Source folder: .cache/actor-sources/opendungeons, upstream revision in SOURCES.md.
The geometry, original UVs and up to four skin weights per vertex are retained.
"""
import base64
import json
import struct
import zlib
from functools import lru_cache
from pathlib import Path

import numpy as np
from antiquity import COSTUMES, read_costume


ROOT = Path(".cache/actor-sources/opendungeons/models")
REST = np.array([[0,0,0],[0,.97,0],[0,1.12,0],[0,1.35,0],[0,1.57,-.03],
                 [-.17,1.49,-.07],[-.25,1.20,-.08],[-.32,.96,-.08],
                 [.17,1.49,-.07],[.25,1.20,-.08],[.32,.96,-.08],
                 [-.1,.97,-.02],[-.14,.56,-.02],[.1,.97,-.02],[.14,.56,-.02]])
MOCAP = "Hips LowerBack Spine1 Head RightArm RightForeArm RightHand LeftArm LeftForeArm LeftHand RightUpLeg RightLeg LeftUpLeg LeftLeg"
RIGS = {
    "Defender": MOCAP,
    "DarkElf": MOCAP,
    "Adventurer": "MasterBone C3 C2 Head Upperarm_R Forearm_R Hand_R Upperarm_L Forearm_L Hand_L Upperleg_R Lowerleg_R Upperleg_L Lowerleg_L",
    "Monk": "Hips Spine Spine1 Head Arm_R ForeArm_R Hand_R Arm_L ForeArm_L Hand_L UpLeg_R Leg_R UpLeg_L Leg_L",
    "Cultist": "hips spine chest head upper_arm.R forearm.R hand.R upper_arm.L forearm.L hand.L thigh.R shin.R thigh.L shin.L",
    "Wizard": "cog2 cog spine head arm_r forearm_r hand_r arm_l forearm_l hand_l leg_r lowleg_r leg_l lowleg_l",
}
PAINT = ["Defender", "DarkElfCloth", "DarkElfSkin", "DarkElfHorns", "DarkElfHair",
         "Adventurer", "MonkBody", "MonkHair", "MonkHead", "Cultist", "Wizard", *COSTUMES, "Accessories"]


def chunks(data, start, end):
    while start < end:
        kind, length = struct.unpack_from("<HI", data, start)
        if length < 6 or start + length > end:
            raise ValueError(f"Invalid OGRE chunk at {start}")
        yield kind, start + 6, start + length
        start += length


def engine_axes(p):
    return p[..., [0, 2, 1]] * [1, 1, -1]


def skeleton(name):
    data = (ROOT / (name + ".skeleton")).read_bytes()
    offset = data.index(b"\n") + 1
    local, parent, names = {}, {}, {}
    while offset < len(data):
        kind, length = struct.unpack_from("<HI", data, offset)
        if kind == 0x4000:  # Animation clips follow the bind skeleton.
            break
        if kind == 0x2000:
            end = data.index(b"\n", offset+6)
            label = data[offset+6:end].decode()
            bone, px, py, pz, x, y, z, w = struct.unpack_from("<H7f", data, end+1)
            mat = np.eye(4)
            cross = np.array([[0,-z,y],[z,0,-x],[-y,x,0]])
            mat[:3,:3] += 2*w*cross + 2*(cross @ cross)
            if length == 48:
                mat[:3,:3] *= struct.unpack_from("<3f", data, end+31)
            mat[:3,3] = [px,py,pz]
            local[bone], names[label] = mat, bone
            # OGRE's bone size excludes its variable-length name.
            offset += end - (offset+6) + 1
        elif kind == 0x3000:
            child, ancestor = struct.unpack_from("<HH", data, offset+6)
            parent[child] = ancestor
        offset += length

    @lru_cache(None)
    def world(bone):
        return world(parent[bone]) @ local[bone] if bone in parent else local[bone]

    mapped = {names[label]: i for i, label in enumerate(RIGS[name].split(), 1)}
    anchors = np.zeros_like(REST)
    for bone, joint in mapped.items():
        anchors[joint] = engine_axes(world(bone)[:3,3])
    for bone in local:
        ancestor = bone
        while ancestor not in mapped and ancestor in parent:
            ancestor = parent[ancestor]
        mapped[bone] = mapped.get(ancestor, 1)
    return anchors, mapped


def geometry(data, start, end):
    count, = struct.unpack_from("<I", data, start)
    elements, buffers = {}, {}
    for kind, p, stop in chunks(data,start+4,end):
        if kind == 0x5100:
            for _, q, _ in chunks(data,p,stop):
                stream, _, semantic, offset, slot = struct.unpack_from("<5H",data,q)
                if slot == 0:
                    elements[semantic] = (stream, offset)
        if kind == 0x5200:
            stream, stride = struct.unpack_from("<HH",data,p)
            for _, q, _ in chunks(data,p+4,stop):
                buffers[stream] = (stride,q)

    def read(semantic, width):
        stream, offset = elements[semantic]
        stride, start = buffers[stream]
        return np.ndarray((count,width), "<f4", data, start+offset, (stride,4)).copy()
    return engine_axes(read(1,3)), read(7,2)


def read_mesh(name):
    data = (ROOT / (name+".mesh")).read_bytes()
    _, start, end = next(chunks(data,data.index(b"\n")+1,len(data)))
    shared, shared_weights, parts = None, [], []
    for kind,p,z in chunks(data,start+1,end):
        if kind == 0x5000:
            shared = geometry(data,p,z)
        elif kind == 0x7000:
            shared_weights.append(struct.unpack_from("<IHf",data,p))
        elif kind == 0x4000:
            endname = data.index(b"\n",p)
            material = data[p:endname].decode()
            if material == "DefenderWeapon":
                continue
            share, count, wide = struct.unpack_from("<?I?",data,endname+1)
            ix = np.frombuffer(data, "<u4" if wide else "<u2",count,endname+7)
            g, weights = shared if share else None, shared_weights if share else []
            for sub,q,stop in chunks(data,endname+7+ix.nbytes,z):
                if sub == 0x5000:
                    g = geometry(data,q,stop)
                elif sub == 0x4100:
                    weights.append(struct.unpack_from("<IHf",data,q))
            parts.append((material,g,weights,ix))
    return parts


def align(source, target):
    a, b = source / np.linalg.norm(source), target / np.linalg.norm(target)
    x, y, z = np.cross(a,b)
    cross = np.array([[0,-z,y],[z,0,-x],[-y,x,0]])
    return np.eye(3) + cross + cross @ cross / max(1e-8,1+np.dot(a,b))


def bake(name):
    if name in COSTUMES:
        anchors, remap, parts = read_costume(name)
    else:
        anchors, remap = skeleton(name)
        parts = read_mesh(name)
    floor = min(g[0][ix,1].min() for _,g,_,ix in parts)
    crown = max(g[0][ix,1].max() for _,g,_,ix in parts)
    scale = 1.84/(crown-floor)
    origin = np.array([anchors[1,0],floor,anchors[1,2]])
    target = (anchors-origin)*scale
    target[0] = [0,0,0]
    rotations = [np.eye(3) for _ in REST]
    # Bring the T/A-pose arms to the game's hanging bind pose while retaining
    # the authored neck, shoulders, limb lengths and head proportions.
    for a,b in [(5,6),(6,7),(8,9),(9,10)]:
        rotations[a] = align(anchors[b]-anchors[a], REST[b]-REST[a])
        target[b] = target[a] + rotations[a] @ (anchors[b]-anchors[a])*scale
    for a,b in [(7,6),(10,9)]:
        rotations[a] = rotations[b]
    out = {key:[] for key in ("p","uv","c","j","w","i")}
    for mat,(verts,uv),weights,ix in parts:
        used, indices = np.unique(ix,return_inverse=True)
        joint_weights = np.zeros((len(verts),len(REST)))
        for vertex,bone,weight in weights:
            joint_weights[vertex,remap[bone]] += weight
        w = joint_weights[used]
        # A few armour seam vertices in the source lack weights. Bind them to the
        # nearest weighted surface vertex in this same submesh.
        assigned = np.flatnonzero(w.sum(axis=1) >= .001)
        for v in np.flatnonzero(w.sum(axis=1) < .001):
            nearest = assigned[np.square(verts[used[assigned]] - verts[used[v]]).sum(axis=1).argmin()]
            w[v] = w[nearest]
        w /= w.sum(axis=1,keepdims=True)
        joints = np.argsort(-w,axis=1)[:,:4]
        top = np.take_along_axis(w,joints,axis=1)
        top /= top.sum(axis=1,keepdims=True)
        positions = np.zeros((len(used),3))
        for bone in np.flatnonzero(w.sum(axis=0)):
            posed = (verts[used]-anchors[bone]) @ rotations[bone].T * scale + target[bone]
            positions += posed * w[:,bone,None]
        offset = len(out["p"])//3
        out["i"].extend((indices+offset).tolist())
        out["p"].extend(np.rint(positions*4096).astype(int).ravel().tolist())
        uvs = uv[used].copy()
        uvs[:,1] = 1-uvs[:,1]
        # Source UV islands can end at exactly 1.0 on a tile edge.
        uvs = np.clip(uvs,0,1)
        tile = 16 + PAINT.index(mat.removesuffix("/TWOSIDE"))
        out["uv"].extend(np.column_stack((np.rint(uvs*4095),np.full(len(used),tile))).astype(int).ravel().tolist())
        out["j"].extend(joints.ravel().tolist())
        out["w"].extend(np.rint(255*top).astype(int).ravel().tolist())
        out["c"].extend([0xffffff,0]*len(used))
    cape = target[3] + [0,.14,-.15]
    # Transpose attributes and delta-code each component. This preserves all UVs,
    # bind weights and triangles without charging the base download for JSON numbers.
    packed = bytearray(struct.pack("<II",len(out["p"])//3,len(out["i"])))
    for key,dtype,width in [("p","<i2",3),("uv","<u2",3),("j","u1",4),("w","u1",4),("i","<u2",1)]:
        stream = np.array(out[key],dtype=dtype).reshape(-1,width).T.copy()
        stream[:,1:] -= stream[:,:-1]
        packed.extend(stream.tobytes())
    return {"anchors":np.vstack((target,cape)).round(6).tolist(),
            "packed":base64.b64encode(zlib.compress(packed,9)).decode()}


if __name__ == "__main__":
    catalog = {"od/"+name:bake(name) for name in RIGS}
    catalog.update({"0ad/"+name:bake(name) for name in COSTUMES})
    Path("src/art/dungeon-humanoids.json").write_text(json.dumps(catalog,separators=(",",":"))+"\n",encoding="utf8")
