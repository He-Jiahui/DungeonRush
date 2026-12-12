import * as THREE from 'three';
import { sharedLibrary } from '../../../assets/greywolf/library';
import type { RigTemplate } from '../rig';

/** The source skeleton has a neck between chest and head, plus unweighted hair, foot and skirt joints.
 * Keep that tree, fit its deforming joints to the mesh bind pose, and retain the mesh's palette order. */
const paletteNames=['root','hips','spine','chest','head','armR','forearmR','handR','armL','forearmL','handL','thighR','shinR','thighL','shinL','cape'];
export function bindSourceHumanoid(tpl:RigTemplate, parent:THREE.Object3D,party:boolean):THREE.Bone[] {
  const native=sharedLibrary('classic').buildSkeleton(party?'witcher':'goblin',1);
  // Source proportions and +X right / -Z forward are converted once. All authored motion is then local to the fitted skeleton.
  native.root.traverse(j=>{j.position.x*=-1;j.position.z*=-1;});
  parent.add(native.root);
  const bones=tpl.bones.map((spec,i)=>{
    const joint=native.joints[paletteNames[i]];
    const bone=new THREE.Bone();bone.name=paletteNames[i]??spec.name;
    if(joint){
      joint.parent!.add(bone);
      for(const child of [...joint.children])bone.add(child);
      joint.removeFromParent();
    }
    bone.position.copy(spec.local);
    return bone;
  });
  for(const [i,bone] of bones.entries()){
    if(!bone.parent)bones[tpl.bones[i].parent].add(bone);
    // Any extra source joints on a fitted link remain available to native equipment.
    const expected=tpl.bones[i].parent<0?parent:bones[tpl.bones[i].parent];
    for(let node=bone.parent;node&&node!==expected&&!bones.includes(node as THREE.Bone)&&node!==parent;node=node.parent)node.position.set(0,0,0);
  }
  return bones;
}
