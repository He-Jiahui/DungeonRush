import { Bone, Group, Quaternion, Vector3, type Object3D } from 'three';
import { RigLibrary } from '../view/rig';
import { previewMotion } from '../view/characterMotion';
import { motionAssets } from '../timeline/assets';
import { importedModels, instantiateModel } from './importedModel';
import { bakedMotions, motionSamples, packMotion, type BakedMotion } from './motionData';
import type { UnitObject } from './catalog';
import type { ClassKey } from '../core/types';
import {sourceModel} from './modelCatalog';

const rotations = [new Quaternion(), new Quaternion()];
const positions = [new Vector3(), new Vector3()];
const indices = new WeakMap<Bone[], Map<string, Bone>>();
export function poseBaked(m: BakedMotion, bones: Bone[], phase: number, rootMotion = true) {
  let lookup = indices.get(bones);
  if (!lookup) {
    lookup = new Map(bones.map((b) => [b.name, b]));
    indices.set(bones, lookup);
  }
  const values = motionSamples(m),
    t = Math.max(0, Math.min(1, phase)) * (m.frames - 1),
    a = Math.floor(t),
    b = Math.min(m.frames - 1, a + 1);
  for (const [i, name] of m.bones.entries()) {
    const joint = lookup.get(name);
    if (!joint) continue;
    const start = (a * m.bones.length + i) * 7,
      end = (b * m.bones.length + i) * 7;
    joint.quaternion
      .copy(rotations[0].fromArray(values, start + 3))
      .slerp(rotations[1].fromArray(values, end + 3), t - a);
    if (rootMotion || joint.parent instanceof Bone)
      joint.position
        .copy(positions[0].fromArray(values, start))
        .lerp(positions[1].fromArray(values, end), t - a);
    else joint.position.fromArray(values, i * 7);
  }
}
export interface MotionRig {
  root: Object3D;
  bones: Bone[];
  sample: (id: string, phase: number) => void;
  dispose: () => void;
}
const rigs = new RigLibrary();
export async function motionRig(model: Pick<UnitObject, 'visual' | 'model' | 'player'>): Promise<MotionRig> {
  const source=sourceModel(model.model),asset = importedModels.get(source);
  if (asset) {
    const obj = await instantiateModel(asset);
    return {
      root: obj.root,
      bones: obj.bones,
      dispose: obj.dispose,
      sample(id, phase) {
        const baked = bakedMotions.get(id);
        if (baked) {
          poseBaked(baked, obj.bones, phase);
          return;
        }
        const a = obj.action(id, 0);
        if (!a) throw Error('源模型没有该动画');
        a.stopFading();
        a.setEffectiveWeight(1);
        a.time = Math.min(0.99999999, phase) * a.getClip().duration;
        obj.mixer.update(0);
      },
    };
  }
  const rig = rigs.get(
      model.visual,
      model.player ? '' : model.model,
    model.player ? (source as ClassKey) : undefined,false,source,
    ),
    root = new Group();
  const bones = rig.bones.map((b) => {
    const n = new Bone();
    n.name = b.name;
    n.position.copy(b.local);
    return n;
  });
  rig.bones.forEach((b, i) => (b.parent < 0 ? root : bones[b.parent]).add(bones[i]));
  return {
    root,
    bones,
    dispose: () => root.clear(),
    sample(id, t) {
      const baked = bakedMotions.get(id);
      if (baked) poseBaked(baked, bones, t);
      else previewMotion(bones, rig, id, t);
    },
  };
}
export function sourceDuration(id: string) {
  return (
    bakedMotions.get(id)?.duration ??
    importedModels.get(id.split('/')[0])?.motions.find((a) => a.id === id)?.duration ??
    motionAssets[id as keyof typeof motionAssets]?.duration
  );
}
export function bakeRetarget(
  source: MotionRig,
  target: MotionRig,
  sourceClip: string,
  targetId: string,
  name: string,
  mapping: Map<string, string>,
  duration: number,
): BakedMotion {
  source.root.updateMatrixWorld(true);
  target.root.updateMatrixWorld(true);
  const rotation = (b: Bone) => b.getWorldQuaternion(new Quaternion()),
    position = (b: Bone) => b.getWorldPosition(new Vector3());
  const sourceBones = new Map(source.bones.map((b) => [b.name, b]));
  const pairs = target.bones
    .filter((b) => sourceBones.has(mapping.get(b.name) ?? ''))
    .map((b) => {
      const src = sourceBones.get(mapping.get(b.name)!)!;
      return {
        b,
        src,
        rest: rotation(b),
        invSource: rotation(src).invert(),
        restSourcePos: position(src),
        restPos: position(b),
      };
    });
  if (!pairs.length) throw Error('请至少匹配一根骨骼');
  if (new Set(pairs.map((p) => p.b.name)).size !== pairs.length)
    throw Error('目标骨骼名称重复，无法唯一绑定');
  const frames = Math.max(2, Math.ceil(duration * 30) + 1),
    size = frames * pairs.length * 7;
  if (!Number.isFinite(size) || size > 16000000) throw Error('请缩短源动作或减少映射的骨骼数');
  const values = new Float32Array(size);
  const height = (bones: Bone[]) => {
    const ys = bones.map((b) => position(b).y);
    return Math.max(...ys) - Math.min(...ys);
  };
  const srcHeight = height(source.bones),
    dstHeight = height(target.bones);
  const ratio = srcHeight > 0.001 && dstHeight > 0.001 ? dstHeight / srcHeight : 1;
  const previous = new Quaternion(),
    parentQ = new Quaternion(),
    point = new Vector3();
  // Parents must be solved first, including when an imported skin's joint array is unordered.
  const depth = (n: Object3D) => {
    let d = 0;
    for (let p = n.parent; p; p = p.parent) d++;
    return d;
  };
  pairs.sort((a, b) => depth(a.b) - depth(b.b));
  for (let frame = 0; frame < frames; frame++) {
    source.sample(sourceClip, frame / (frames - 1));
    source.root.updateMatrixWorld(true);
    for (const [i, pair] of pairs.entries()) {
      const { b, src } = pair,
        offset = (frame * pairs.length + i) * 7;
      src.getWorldQuaternion(previous).multiply(pair.invSource).multiply(pair.rest);
      if (b.parent)
        b.quaternion.copy(b.parent.getWorldQuaternion(parentQ).invert()).multiply(previous).normalize();
      else b.quaternion.copy(previous);
      if (i === 0) {
        src.getWorldPosition(point).sub(pair.restSourcePos).multiplyScalar(ratio).add(pair.restPos);
        b.position.copy(b.parent ? b.parent.worldToLocal(point) : point);
      }
      b.updateWorldMatrix(false, true);
      b.position.toArray(values, offset);
      b.quaternion.toArray(values, offset + 3);
    }
  }
  return {
    id: 'rt.' + (globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36)),
    name,
    source: sourceClip,
    target: targetId,
    bones: pairs.map((p) => p.b.name),
    frames,
    duration,
    data: packMotion(values),
  };
}
