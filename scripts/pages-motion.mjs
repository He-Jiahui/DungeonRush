import { readFile } from 'node:fs/promises';
import { deflateSync, inflateSync } from 'node:zlib';

// Consecutive frames change smoothly. Store second differences for each component
// in time order, with separate low/high byte planes for DEFLATE.
export function packMotion(sample) {
  const input = inflateSync(Buffer.from(sample.data, 'base64'));
  const count = input.length / 2;
  const stride = count / sample.frames;
  if (!Number.isInteger(stride) || stride <= 0) throw Error('Invalid motion frame size');
  const planes = Buffer.allocUnsafe(input.length);
  let out = 0;
  for (let component = 0; component < stride; component++) {
    let previous = 0, previousDelta = 0;
    for (let i = component; i < count; i += stride) {
      const value = input.readInt16LE(i * 2);
      const delta = value - previous;
      const residual = delta - previousDelta;
      planes[out] = residual;
      planes[count + out++] = residual >>> 8;
      previous = value;
      previousDelta = delta;
    }
  }
  const data = 'd2:' + deflateSync(planes, { level: 9 }).toString('base64');
  return data.length < sample.data.length ? { ...sample, data } : sample;
}

export const pagesMotion = {
  name: 'pages-motion',
  setup(build) {
    build.onLoad({ filter: /[/\\]art[/\\](?:beast|combat|mixamo|study)-motion\.json$/ }, async ({path}) => {
      const clips = JSON.parse(await readFile(path, 'utf8'));
      for (const id of Object.keys(clips)) clips[id] = packMotion(clips[id]);
      return { loader: 'json', contents: JSON.stringify(clips) };
    });
  },
};
