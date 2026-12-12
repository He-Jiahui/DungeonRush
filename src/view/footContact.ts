import { Box3, MathUtils, Matrix4, Vector3, type InstancedMesh, type Object3D } from 'three';
import type { GroundFn } from './ground';
import { HB, type RigTemplate } from './rig';

interface Sole {
  bone: number;
  local: Vector3;
  width: number;
  length: number;
}

const fits = new WeakMap<RigTemplate, Sole[]>();
const point = new Vector3(), stamp = new Matrix4();

/** Measure the bottom of the footwear, not a guessed offset from the hip. Robes
 * and capes that hang near the floor are weighted to other joints. */
export function fitSoles(rig: RigTemplate): readonly Sole[] {
  const cached = fits.get(rig);
  if (cached) return cached;
  const { position, skinIndex, skinWeight } = rig.body.attributes;
  const soles: Sole[] = [];
  const h = rig.height;
  for (const bone of [HB.knR, HB.knL]) {
    const box = new Box3();
    for (let i = 0; i < position.count; i++) {
      if (position.getY(i) > h * .075 || skinIndex.getX(i) !== bone || skinWeight.getX(i) < .6) continue;
      box.expandByPoint(point.fromBufferAttribute(position, i));
    }
    if (box.isEmpty()) continue;
    const local = box.getCenter(new Vector3());
    local.y = box.min.y;
    local.applyMatrix4(rig.inverses[bone]);
    // The soft falloff covers the outer half of the shared radial texture.
    soles.push({bone, local,
      width: MathUtils.clamp((box.max.x - box.min.x) * 2.25, h * .13, h * .25),
      length: MathUtils.clamp((box.max.z - box.min.z) * 2, h * .20, h * .39),
    });
  }
  fits.set(rig, soles);
  return soles;
}

/** Fit a tangent plane at the actual landing point. A sharp drop is not a
 * ramp: omit the contact instead of stretching a dark patch across the gap. */
export function contactStamp(out: Matrix4, at: Vector3, pose: Matrix4, width: number, length: number,
  height: number, floor: number, ground: GroundFn): boolean {
  const { x, z } = at;
  const y = ground(x, z);
  if (Math.abs(y - floor) > .24) return false;
  const planted = 1 - MathUtils.smoothstep(at.y - y, height * .016, height * .108);
  if (planted < .04) return false;
  const d = Math.min(.18, width * .34);
  const dx = (ground(x+d,z) - ground(x-d,z)) / (2*d);
  const dz = (ground(x,z+d) - ground(x,z-d)) / (2*d);
  if (dx*dx + dz*dz > .55) return false;
  const forwardX = pose.elements[8], forwardZ = pose.elements[10];
  const span = Math.hypot(forwardX, forwardZ);
  if (span < .001) return false;
  const s = forwardX / span, c = forwardZ / span;
  width *= planted;
  length *= planted;
  out.set(c*width, 0, s*length, x,
    (c*dx - s*dz)*width, 1, (s*dx + c*dz)*length, y + .013,
    -s*width, 0, c*length, z,
    0, 0, 0, 1);
  return true;
}

export function addFootContacts(target: InstancedMesh, rig: RigTemplate, bones: Object3D[],
  native: Record<string, Object3D> | undefined, scale: number, floor: number, ground: GroundFn) {
  if (rig.archetype !== 'humanoid' && rig.archetype !== 'golem') return;
  for (const sole of fitSoles(rig)) {
    const foot = native?.[sole.bone === HB.knR ? 'footR' : 'footL'];
    if (native && !foot) continue;
    const pose = foot ?? bones[sole.bone];
    if (foot) {
      // Modular guards have their own ankle joints and a different rest skeleton.
      foot.getWorldPosition(point);
      point.y -= rig.height * scale * .046;
    } else point.copy(sole.local).applyMatrix4(pose.matrixWorld);
    if (contactStamp(stamp, point, pose.matrixWorld, sole.width*scale, sole.length*scale, rig.height*scale, floor, ground))
      target.setMatrixAt(target.count++, stamp);
  }
}
