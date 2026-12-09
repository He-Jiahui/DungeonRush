// Retarget the supplied Mixamo leg motion to identity-bind DungeonRush bones.
// Root translation is deliberately excluded: the simulation owns travelled distance.
import { readFileSync, writeFileSync } from 'node:fs';
import { AnimationMixer, Quaternion } from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';

const result = {};
for (const name of ['Walk','Run']) {
  const bytes = readFileSync(`references/SoldierThirdPersonThreeJS/public/animations/${name}.fbx`);
  const root = new FBXLoader().parse(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'');
  root.updateMatrixWorld(true);
  const legs = ['RightUpLeg','RightLeg','LeftUpLeg','LeftLeg'].map(id => {
    const joint = root.getObjectByName('mixamorig'+id);
    return {joint, bind:joint.quaternion.clone().invert(), parent:joint.parent.getWorldQuaternion(new Quaternion())};
  });
  const clip = root.animations[0], mixer = new AnimationMixer(root);
  mixer.clipAction(clip).play();
  const frames = [];
  for (let i=0;i<32;i++) {
    mixer.setTime(i/32*clip.duration);
    frames.push(legs.flatMap(({joint,bind,parent}) => parent.clone().multiply(joint.quaternion)
      .multiply(bind).multiply(parent.clone().invert()).normalize().toArray().map(v=>Math.round(v*32767))));
  }
  result[name.toLowerCase()] = frames;
}
writeFileSync('src/art/locomotion.json',JSON.stringify(result)+'\n');
