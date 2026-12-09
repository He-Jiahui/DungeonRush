"""Bake source meshes in rest space using Blender 3.6 (run with --disable-autoexec).
Source files and revisions are recorded in public/actors/SOURCES.md.
"""
import base64
import json
import math
import pathlib
import re
import zlib
from collections import defaultdict

import bpy
from mathutils import Vector

ROOT = pathlib.Path.cwd()
SOURCE = ROOT / '.cache/actor-sources'
EXPORT = ROOT / 'src/art/actor-meshes.json'
# Atlas slots. Slot 0 is untextured, slot 15 is reserved for custom scale work.
TILES = ['white','animal_cattle_black','horse_bay_01','animal_wolf','animal_goat','animal_hawk','bat_tex','bat_parts','TentacleGreen','metal','leather','shirtblack','chain_diffuse','animal_crow','wood']
MODELS = {}
HUMAN_PARTS = ('head_', 'cloth_', 'leather_', 'chain_', 'mage_', 'plate_')
HUMAN_JOINTS = ['','Hip','Back','Back','Head','Upperarm.Right','Forearm.Right','Hand.Right','Upperarm.Left','Forearm.Left','Hand.Left','Thigh.Right','Shin.Right','Thigh.Left','Shin.Left']


def xyz(v):
    return Vector((v.x,v.z,-v.y))


def human_joint(name):
    n = name.lower(); left = n.endswith(('.left','.l')); right = n.endswith(('.right','.r'))
    if left or right:
        if 'thigh' in n: return 13 if left else 11
        if any(s in n for s in ('shin','foot','toe','hoof')): return 14 if left else 12
        if 'upperarm' in n or 'shoulder' in n: return 8 if left else 5
        if 'forearm' in n: return 9 if left else 6
        if any(s in n for s in ('hand','finger','thumb')): return 10 if left else 7
    if any(s in n for s in ('head','horn','neck','ear')): return 4
    return 1 if 'hip' in n or 'root' in n else 3


def animal_joint(name):
    n=name.lower(); left=n.endswith(('_l','left')); right=n.endswith(('_r','right'))
    if 'tail' in n: return 16 if 'tip' in n or n.endswith(('3','4')) else 15 if 'mid' in n or n.endswith('2') else 14
    if 'jaw' in n:return 5
    if any(s in n for s in ('head','ear','horn','mouth')):return 4
    if 'neck' in n:return 3
    if left or right:
        front=any(s in n for s in ('front','shoulder','arm','hand','_f_'))
        lower=any(s in n for s in ('calf','foot','hoof','toe','leg2','leg3','forearm','hand','shin','ankle'))
        return (6 if left else 8) + (0 if front else 4) + int(lower)
    return 2 if 'spine' in n or 'chest' in n or 'withers' in n else 1


def material_info(name):
    n=name.lower()
    if 'skin' in n:return ('white',0xc99877,0)
    if 'hair' in n or 'black' in n:return ('white',0x302723,0)
    if any(s in n for s in ('bone','teeth','horn','ivory')):return ('white',0xd7be98,0)
    if 'chain' in n:return ('chain_diffuse',0xbbbdba,0)
    if any(s in n for s in ('steel','metal','iron','armor','silver')):return ('metal',0xb9c5c9,0)
    if any(s in n for s in ('gold','trim','brass','copper')):return ('metal',0xd9b36d,0)
    if any(s in n for s in ('leather','fur','wood','rags')):return ('leather',0xe2c09d,0)
    return ('shirtblack',0xf2e7d2,1)


def export_mesh(key,o,kind,texture=None,arm=None,reduce=1):
    if reduce<1:
        original=o; world=o.matrix_world.copy(); o=o.copy(); o.data=o.data.copy(); o.parent=None; bpy.context.scene.collection.objects.link(o); o.matrix_world=world; o.hide_viewport=False; o.hide_set(False)
        for mod in list(o.modifiers):o.modifiers.remove(mod)
        dec=o.modifiers.new('Game LOD','DECIMATE');dec.ratio=reduce
        bpy.context.view_layer.update()
        o=o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    m=o.data;m.calc_loop_triangles(); uv=m.uv_layers.active
    p=[];weights=[]; joints=[]; tex=[];colors=[];index=[];vertices={}
    points=[xyz(v.co if kind=='prop' else o.matrix_world@v.co) for v in m.vertices]
    # In Flare's rest pose the arms extend horizontally. Lower them at the shoulder
    # before binding to the game's arms-down animation channels.
    def lower(point,bone):
        if bone not in (5,6,7,8,9,10):return point
        side=1 if bone>=8 else -1; joint=arm.data.bones.get('Upperarm.Left' if side==1 else 'Upperarm.Right') or arm.data.bones.get('Upperarm.L' if side==1 else 'Upperarm.R')
        if not joint:return point
        center=xyz(arm.matrix_world@joint.head_local);d=point-center;angle=-side*1.30;c=math.cos(angle);s=math.sin(angle)
        return center+Vector((c*d.x-s*d.y,s*d.x+c*d.y,d.z))
    for tri in m.loop_triangles:
        mat=o.material_slots[tri.material_index].name if len(o.material_slots)>tri.material_index else ''
        tile,color,dye=material_info(mat) if not texture else (('bat_parts' if mat=='bat_parts' else texture),0xffffff,0)
        for li in tri.loops:
            vi=m.loops[li].vertex_index;v=m.vertices[vi];pt=points[vi]; groups=defaultdict(float)
            for g in v.groups:
                n=o.vertex_groups[g.group].name
                if kind=='human':b=human_joint(n)
                elif kind=='beast':b=animal_joint(n)
                elif kind=='bird':b=(1 if pt.x>0 else 2) if any(s in n.lower() for s in ('w_','humerus','ulna','digit')) else 0
                else:b=0
                groups[b]+=g.weight
            groups=sorted(groups.items(),key=lambda item:-item[1])[:4] or [(3 if kind=='human' else 0,1)];total=sum(w for _,w in groups) or 1
            pos=sum((lower(pt,b)*w/total for b,w in groups),Vector((0,0,0))) if kind=='human' else pt
            uv0=uv.data[li].uv if uv else (pos.x*.8+.5,pos.y*.8)
            # DAE UVs sit on the boundary. Keep 1 at the far edge instead of wrapping it to 0.
            us=[max(0,min(1,float(u))) if -.001<=u<=1.001 else u%1 for u in uv0]
            rec=(vi,*[round(u*4095) for u in us],tile,color,dye)
            if rec not in vertices:
                vertices[rec]=len(vertices);p.extend(round(t*4096) for t in pos);tex.extend([*rec[1:3],TILES.index(tile)]);colors.extend([color,dye]);joints.extend([b for b,_ in groups]+[0]*(4-len(groups)));weights.extend([round(w/total*255) for _,w in groups]+[0]*(4-len(groups)))
            index.append(vertices[rec])
    record=dict(p=p,uv=tex,c=colors,j=joints,w=weights,i=index);MODELS[key]=base64.b64encode(zlib.compress(json.dumps(record,separators=(',',':')).encode(),9)).decode()


def open_blend(path):
    bpy.ops.wm.open_mainfile(filepath=str(path),load_ui=False,use_scripts=False)
    for a in bpy.data.armatures:a.pose_position='REST'
    bpy.context.view_layer.update()

for n in ['hero','heroine','skeleton','minotaur']:
    open_blend(SOURCE/(n+'.blend'));arm=max((o for o in bpy.context.scene.objects if o.type=='ARMATURE'),key=lambda a:len(a.data.bones))
    for o in bpy.context.scene.objects:
        if o.type!='MESH':continue
        if n=='hero' and o.name in ('dagger','shortsword','greatsword','longsword','war_hammer','mace','shield','longbow','greatstaff','shortbow','infantry_axe','rod'):
            export_mesh('gear/'+o.name,o,'prop')
        if n in ('hero','heroine') and o.name.startswith(HUMAN_PARTS) or o.name in ('Skeleton','Minotaur'):
            export_mesh(n+'/'+o.name,o,'human',arm=o.find_armature() or arm)
            if len(o.data.polygons)>200:export_mesh(n+'/'+o.name+'-low',o,'human',arm=o.find_armature() or arm,reduce=.55)
    for img in bpy.data.images:
        if img.packed_file:
            out=next((v for k,v in [('distressed_leather','leather'),('metal.jpg','metal'),('shirtblack','shirtblack')] if img.name.startswith(k)),None)
            if out:(SOURCE/(out+'.jpg')).write_bytes(img.packed_file.data)

open_blend(SOURCE/'mite.blend');export_mesh('mite',bpy.data.objects['Antlion'],'beast')

for n,t in [('bull_a','animal_cattle_black'),('horse','horse_bay_01'),('wolf','animal_wolf'),('goat_male','animal_goat'),('hawk','animal_hawk'),('crow','animal_crow')]:
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.wm.collada_import(filepath=str(SOURCE/(n+'.dae')))
    o=next(o for o in bpy.context.scene.objects if o.type=='MESH');kind='bird' if n in ('hawk','crow') else 'beast';export_mesh(n,o,kind,t)
    if len(o.data.polygons)>300:export_mesh(n+'-low',o,kind,t,reduce=.56)
open_blend(SOURCE/'bat/bat_v5.blend');export_mesh('bat',bpy.data.objects['Bat_LP'],'bird','bat_tex',reduce=.18);export_mesh('bat-low',bpy.data.objects['Bat_LP'],'bird','bat_tex',reduce=.065)
open_blend(SOURCE/'leech/Tentacle.blend');export_mesh('leech',bpy.data.objects['Tentacle'],'worm','TentacleGreen');(SOURCE/'TentacleGreen.png').write_bytes(bpy.data.images['TentacleGreen.png'].packed_file.data)
EXPORT.write_text(json.dumps(MODELS,separators=(',',':'))+'\n',encoding='utf8');print('Packed',len(MODELS),'parts',EXPORT.stat().st_size)
