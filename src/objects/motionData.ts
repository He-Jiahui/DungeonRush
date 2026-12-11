import { unzlibSync, zlibSync } from 'fflate';
import { activeProject } from './project';
/** Per-frame local translations and unit quaternions for the mapped joints of a target skeleton. */
export interface BakedMotion {
  id: string;
  name: string;
  target: string;
  source: string;
  bones: string[];
  frames: number;
  duration: number;
  data: string;
}
export const bakedMotions = new Map((activeProject.motions ?? []).map((m) => [m.id, m]));
const decoded = new WeakMap<BakedMotion, Float32Array>();
export function packMotion(values: Float32Array) {
  const bytes = zlibSync(new Uint8Array(values.buffer, values.byteOffset, values.byteLength));
  let s = '';
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
}
export function motionSamples(m: BakedMotion) {
  const cache = decoded.get(m);
  if (cache) return cache;
  if (
    !m.bones.length ||
    new Set(m.bones).size !== m.bones.length ||
    !Number.isInteger(m.frames) ||
    m.frames < 2 ||
    !(m.duration > 0) ||
    !Number.isFinite(m.duration)
  )
    throw Error('重定向动画采样无效');
  const count = m.frames * m.bones.length * 7;
  if (count > 16000000) throw Error('重定向动画超出单片段采样容量');
  const bytes = unzlibSync(Uint8Array.from(atob(m.data), (v) => v.charCodeAt(0)));
  if (bytes.length !== count * 4) throw Error('重定向动画的采样数量与骨架不匹配');
  const samples = new Float32Array(bytes.buffer, bytes.byteOffset, count);
  if (!samples.every(Number.isFinite)) throw Error('动画含无效的姿势');
  decoded.set(m, samples);
  return samples;
}
