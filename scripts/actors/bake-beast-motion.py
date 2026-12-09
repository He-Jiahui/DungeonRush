"""Blender 3.6 --background --disable-autoexec -P scripts/actors/bake-beast-motion.py -- <DAE directory>.
The animation files live under binaries/data/mods/public/art/animation in Wildfire Games 0 A.D.,
revision 61a3b9507d974084e6badb88a0826bd89a6d5b8b. CC BY-SA 3.0 applies to the retargets.
"""
import base64, json, math, pathlib, struct, sys, zlib
import bpy
from mathutils import Quaternion

source=pathlib.Path(sys.argv[-1]);bank={}
parents=[-1,0,1,2,3,1,5,1,7,0,9,0,11,0,13,14]
rigs={
 'wolf': ('Bone.005 Bone.001 Neck1 Head Jaw1 FrontLeg1_L FrontLeg2_L FrontLeg1_R FrontLeg2_R BackLeg1_L BackLeg2_L BackLeg1_R BackLeg2_R Tail1 Tail2 Tail3',['wolf_walk','wolf_run','wolf_attack_01']),
 'bull': ('Bovidae_pelvis Bovidae_spine1 Bovidae_Neck Bovidae_Head Bovidae_Head Bovidae_FrontThigh_L Bovidae_FrontCalf_left Bovidae_FrontThigh_R Bovidae_FrontCalf_right Bovidae_RearThigh_L Bovidae_RearCalf_left Bovidae_RearThigh_R Bovidae_RearCalf_right Bovidae_Tail Bovidae_TailMid Bovidae_TailTip',['bovidae_walk','bovidae_run','bovidae_attack']),
 'horse': ('Horse_Spine Horse_Spine_2 Horse_Neck Horse_Head Horse_Head Horse_upperarm_L Horse_Forearm_L Horse_upperarm_R Horse_Forearm_R Horse_Thigh_L Horse_Shin_L Horse_Thigh_R Horse_Shin_R Horse_Tail Horse_Tail Horse_Tail',['horse_trot','horse_gallop'])}
axis=Quaternion((1,0,0),-math.pi/2)
for family,(names,files) in rigs.items():
 for filename in files:
    bpy.ops.wm.read_factory_settings(use_empty=True);bpy.ops.wm.collada_import(filepath=str(source/(filename+'.dae')))
    arm=next(o for o in bpy.context.scene.objects if o.type=='ARMATURE');action=arm.animation_data.action
    start,end=action.frame_range;scene=bpy.context.scene;fps=scene.render.fps/scene.render.fps_base;duration=(end-start)/fps
    frames=max(2,math.ceil(duration*20)+1);raw=bytearray();last=[Quaternion() for n in names.split()]
    mapped=[]
    for i,name in enumerate(names.split()):
        bone=arm.pose.bones.get(name)
        if not bone and family=='horse' and i>=13:bone=mapped[0]
        if not bone:raise ValueError((filename,name,list(arm.pose.bones.keys())))
        mapped.append(bone)
    for f in range(frames):
        tick=start+(end-start)*f/(frames-1);scene.frame_set(math.floor(tick),subframe=tick%1)
        world=[]
        for bone in mapped:
            posed=(arm.matrix_world@bone.matrix).to_quaternion();rest=(arm.matrix_world@bone.bone.matrix_local).to_quaternion()
            world.append(axis@posed@rest.inverted()@axis.inverted())
        for i,q in enumerate(world):
            rot=world[parents[i]].inverted()@q if parents[i]>=0 else q.copy();rot.normalize();rot.make_compatible(last[i]);last[i]=rot
            raw.extend(struct.pack('<4h',*(round(max(-1,min(1,n))*32767) for n in (rot.x,rot.y,rot.z,rot.w))))
    bank[filename]={'duration':round(duration,5),'frames':frames,'data':base64.b64encode(zlib.compress(raw,9)).decode()}
pathlib.Path('src/art/beast-motion.json').write_text(json.dumps(bank,separators=(',',':'))+'\n',encoding='utf8');print('Baked',len(bank),'animal clips')
