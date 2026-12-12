// Run from the repository root with the local motion library directory as the argument.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { deflateSync } from 'node:zlib';
import { AnimationMixer, Quaternion, Vector3 } from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';

const root = process.argv[2];
if (!root) throw Error('Usage: node scripts/actors/bake-mixamo-motion.mjs <motion-library-directory>');

const pro = folder => name => `daz Mixamo官网/${folder}/${name}.fbx`;
const male = pro('男性运动包');
const mage = pro('专业魔法师动画包');
const shield = pro('专业剑和盾包');
const archer = pro('专业弓箭射手包');
const axe = pro('专业近战斧头包');
const undead = pro('可怕的僵尸包');
const brute = pro('生物怪兽包');
const official = (folder, name) => `Mixamo官方动作库/${folder}/${name}.fbx`;
const cast = (file, contact, end = 1) => ({ file, contact, end });
const cycle = (file, direction, start = 0, end = 1) => ({ file, direction, start, end, loop: true });
const still = file => ({ file, loop: true });
const clips = {
  idle: still(male('idle')),
  walk: cycle(male('walking'), [0, 1]),
  run: cycle(male('standard_run'), [0, 1]),
  back: cycle(mage('Standing_Walk_Back'), [0, -1]),
  runBack: cycle(mage('Standing_Run_Back'), [0, -1]),
  left: cycle(male('left_strafe_walking'), [1, 0]),
  right: cycle(male('right_strafe_walking'), [-1, 0]),
  runLeft: cycle(male('left_strafe'), [1, 0]),
  runRight: cycle(male('right_strafe'), [-1, 0]),
  lift: { file: male('jump'), start: .08, end: .38 },
  air: { file: male('jump'), start: .38, end: .64 },
  land: { file: male('jump'), start: .64, end: .88 },
  dashF: { file: archer('standing_dodge_forward'), end: .83 },
  dashB: { file: archer('standing_dodge_backward'), end: .83 },
  dashL: { file: archer('standing_dodge_left'), end: .83 },
  dashR: { file: archer('standing_dodge_right'), end: .83 },
  guard: cast(shield('sword_and_shield_block'), .52),
  guardHold: still(shield('sword_and_shield_block_idle')),
  bash: { ...cast(shield('sword_and_shield_attack_2'), .55, .97), start: .48 },
  chop: cast(shield('sword_and_shield_slash'), .46, .87),
  slice: cast(shield('sword_and_shield_slash_4'), .45),
  shieldHeavy: cast(shield('sword_and_shield_attack_3'), .57, .88),
  thrust: cast(official('10', 'thrust_slash'), .48),
  heavy: cast(axe('standing_melee_attack_downward'), .46, .85),
  sweep: cast(axe('standing_melee_attack_horizontal'), .46, .88),
  spin: cast(axe('standing_melee_attack_360_high'), .51),
  pole: cast(official('38', 'slash_advance'), .50),
  dual: cast(official('22', 'double_dagger_stab'), .45),
  jab: { ...cast(official('22', 'double_dagger_stab'), .45), mirror: true },
  dualFinish: cast(official('35', 'stable_sword_outward_slash'), .48),
  claw: cast(undead('zombie_punching'), .48),
  clawReturn: { ...cast(undead('zombie_punching'), .48), mirror: true },
  clawRake: cast(brute('mutant_swiping'), .51),
  kick: cast(shield('sword_and_shield_kick'), .48),
  bow: cast(archer('standing_aim_recoil'), .40),
  aim: { file: archer('standing_aim_overdraw'), end: .70 },
  toss: cast(official('25', 'throw'), .51),
  cast: cast(mage('Standing_1H_Magic_Attack_01'), .48),
  spellOrb: cast(mage('Standing_1H_Magic_Attack_02'), .40, .77),
  spellVolley: cast(mage('Standing_1H_Magic_Attack_03'), .48),
  spellBeam: cast(mage('Standing_2H_Magic_Attack_01'), .51),
  spellWard: cast(mage('Standing_2H_Magic_Attack_03'), .48),
  spellGround: cast(mage('Standing_2H_Magic_Area_Attack_01'), .58),
  spellNova: cast(mage('Standing_2H_Magic_Area_Attack_02'), .56),
  spellSummon: cast(mage('Standing_2H_Cast_Spell_01'), .59),
  raise: cast(mage('standing_1H_cast_spell_01'), .58),
  channel: { file: mage('standing_1H_cast_spell_01'), start: .31, end: .64, loop: true },
  channelBeam: { file: mage('Standing_2H_Magic_Attack_01'), start: .44, end: .74, loop: true },
  channelRite: { file: mage('Standing_2H_Cast_Spell_01'), start: .36, end: .7, loop: true },
  hit: cast(mage('Standing_React_Large_From_Front'), .41),
  hitLeft: { ...cast(mage('Standing_React_Small_From_Left'), .37), additive: true },
  hitRight: { ...cast(mage('Standing_React_Small_From_Right'), .37), additive: true },
  hitBack: { ...cast(mage('Standing_React_Small_From_Back'), .37), additive: true },
  fall: { file: mage('Standing_React_Death_Backward'), end: .87 },
  undeadIdle: still(undead('zombie_idle')),
  undeadWalk: cycle(undead('zombie_walk'), [0, 1]),
  undeadRun: cycle(undead('zombie_running'), [0, 1]),
  undeadClaw: cast(undead('zombie_attack'), .49),
  undeadBite: cast(undead('zombie_biting'), .53),
  undeadCry: cast(undead('zombie_scream'), .46),
  undeadHit: cast(undead('zombie_reaction_hit'), .40),
  undeadFall: { file: undead('zombie_death'), end: .9 },
  bruteIdle: still(brute('mutant_breathing_idle')),
  bruteWalk: cycle(brute('mutant_walking'), [0, 1]),
  bruteRun: cycle(brute('mutant_run'), [0, 1]),
  brutePunch: cast(brute('mutant_punch'), .51),
  bruteSwipe: cast(brute('mutant_swiping'), .51),
  bruteLeap: cast(brute('mutant_jump_attack'), .58),
  bruteRoar: cast(brute('mutant_roaring'), .50),
  bruteFall: { file: brute('mutant_dying'), end: .9 },
};

const names = ['Hips', 'Spine', 'Spine2', 'Head', 'RightArm', 'RightForeArm', 'RightHand',
  'LeftArm', 'LeftForeArm', 'LeftHand', 'RightUpLeg', 'RightLeg', 'LeftUpLeg', 'LeftLeg'];
const parents = [-1, 0, 1, 2, 2, 4, 5, 2, 7, 8, 0, 10, 0, 12];
const mirrored = [0, 1, 2, 3, 7, 8, 9, 4, 5, 6, 12, 13, 10, 11];
const down = new Vector3(0, -1, 0);
const parsed = new Map();

function source(file) {
  if (parsed.has(file)) return parsed.get(file);
  const bytes = readFileSync(join(root, file));
  const rig = new FBXLoader().parse(Uint8Array.from(bytes).buffer, '');
  rig.updateMatrixWorld(true);
  const find = name => {
    const bone = rig.getObjectByName(name) ?? rig.getObjectByName(`mixamorig${name}`);
    if (!bone?.isBone) throw Error(`${file}: Missing Mixamo bone ${name}`);
    return bone;
  };
  const bones = names.map(find);
  const feet = [find('RightFoot'), find('LeftFoot')];
  const bind = bones.map(bone => bone.getWorldQuaternion(new Quaternion()).invert());
  const align = names.map(() => new Quaternion());
  for (const index of [4, 5, 7, 8, 10, 12]) {
    const point = bones[index].getWorldPosition(new Vector3());
    const limb = bones[index + 1].getWorldPosition(new Vector3()).sub(point).normalize();
    align[index].setFromUnitVectors(down, limb);
  }
  align[6].copy(align[5]);
  align[9].copy(align[8]);
  for (const [index, foot] of [[11, feet[0]], [13, feet[1]]]) {
    const knee = bones[index].getWorldPosition(new Vector3());
    align[index].setFromUnitVectors(down, foot.getWorldPosition(new Vector3()).sub(knee).normalize());
  }
  const animation = rig.animations[0];
  if (!animation || animation.duration < .15 || !animation.tracks.some(track => track.name.endsWith('Hips.quaternion')))
    throw Error(`${file}: No usable FBX animation`);
  const mixer = new AnimationMixer(rig);
  mixer.clipAction(animation).play();
  const hipHeight = bones[0].getWorldPosition(new Vector3()).y;
  const value = { rig, bones, feet, bind, align, mixer, hipHeight, duration: animation.duration, sha256: createHash('sha256').update(bytes).digest('hex') };
  parsed.set(file, value);
  return value;
}

function sample(src, time) {
  src.mixer.setTime(Math.min(time, src.duration - 1e-6));
  src.rig.updateMatrixWorld(true);
  const world = src.bones.map((bone, i) => bone.getWorldQuaternion(new Quaternion()).multiply(src.bind[i]).multiply(src.align[i]));
  return world.map((q, i) => parents[i] < 0 ? q : world[parents[i]].clone().invert().multiply(q).normalize());
}

function cycleOffset(src, start, duration, direction) {
  if (!direction) return 0;
  const right = new Vector3(), left = new Vector3();
  let best = -Infinity, offset = 0;
  for (let i = 0; i < 48; i++) {
    const phase = i / 48;
    sample(src, start + duration * phase);
    src.feet[0].getWorldPosition(right);
    src.feet[1].getWorldPosition(left);
    const height = Math.abs(right.y - left.y);
    const score = (right.x - left.x) * direction[0] + (right.z - left.z) * direction[1] - height * .6;
    if (score > best) {
      best = score;
      offset = phase;
    }
  }
  return offset;
}

const bank = {};
const sources = {};
for (const [id, { file, start = 0, end = 1, loop, direction, mirror, additive, contact }] of Object.entries(clips)) {
  const src = source(file);
  const duration = (end - start) * src.duration;
  const sampleRate = direction || loop ? 36 : 45;
  const frames = Math.ceil(duration * sampleRate) + 1;
  const bytes = Buffer.alloc(frames * names.length * 8);
  const last = names.map(() => new Quaternion());
  const hip = new Vector3();
  const hips = [];
  const offset = cycleOffset(src, start * src.duration, duration, direction);
  const inverse = additive ? sample(src, start * src.duration).map(q => q.invert()) : undefined;
  const loopStart = loop ? sample(src, start * src.duration) : undefined;
  const startHeight = src.bones[0].getWorldPosition(hip).y;
  const seamWidth = Math.min(.18, .10 / duration);
  for (let frame = 0; frame < frames; frame++) {
    const position = frame / (frames - 1) + offset;
    const phase = loop ? position % 1 : position;
    const pose = sample(src, start * src.duration + phase * duration);
    const seamPhase = loop ? Math.max(0, (phase - (1 - seamWidth)) / seamWidth) : 0;
    const loopBlend = seamPhase * seamPhase * (3 - 2 * seamPhase);
    const height = src.bones[0].getWorldPosition(hip).y;
    hips.push(Math.round(((height + (startHeight - height) * loopBlend) / src.hipHeight - 1) * 1000));
    for (let i = 0; i < names.length; i++) {
      const index = mirror ? mirrored[i] : i;
      const q = pose[index];
      if (loopStart && loopBlend) q.slerp(loopStart[index], loopBlend);
      if (inverse) q.premultiply(inverse[index]);
      if (mirror) q.set(q.x, -q.y, -q.z, q.w);
      if (q.dot(last[i]) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
      last[i].copy(q);
      q.normalize().toArray().forEach((v, k) => bytes.writeInt16LE(Math.round(v * 32767), ((frame * names.length + i) * 4 + k) * 2));
    }
  }
  bank[id] = { duration: +duration.toFixed(5), frames, contact, hips, data: deflateSync(bytes, { level: 9 }).toString('base64') };
  sources[id] = { ...clips[id], sampleRate, sha256: src.sha256 };
}

writeFileSync('src/art/mixamo-motion.json', JSON.stringify(bank) + '\n');
writeFileSync('src/art/mixamo-motion-sources.json', JSON.stringify(sources, null, 2) + '\n');
console.log(`${Object.keys(bank).length} motions from ${parsed.size} FBX files`);
