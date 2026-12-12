import { unzlibSync } from 'three/addons/libs/fflate.module.js';

export function rotationSamples(entry: { data: string; frames: number }): Int16Array {
  const packed = entry.data.startsWith('d2:');
  const payload = packed ? entry.data.slice(3) : entry.data;
  const bytes = unzlibSync(Uint8Array.from(atob(payload), char => char.charCodeAt(0)));
  if (!packed) return new Int16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength / 2);

  const count = bytes.length / 2;
  const stride = count / entry.frames;
  if (!Number.isInteger(stride) || stride <= 0) throw Error('Invalid motion frame size');
  const result = new Int16Array(count);
  let cursor = 0;
  for (let component = 0; component < stride; component++) {
    let delta = 0, value = 0;
    for (let i = component; i < count; i += stride) {
      const residual = bytes[cursor] | (bytes[count + cursor] << 8);
      cursor++;
      delta = (delta + residual) & 0xffff;
      value = (value + delta) & 0xffff;
      result[i] = value;
    }
  }
  return result;
}
