import type { Disposer } from '../util';
import { picture } from './assets';
import type { Texture } from 'three';

// The field and every stone share one pair per session. Keep the procedural material until both
// channels decode, including after a failed request. Low reuses already bound noise maps.
export function wardAtlas(d: Disposer, enabled: boolean, noise: Texture, relief: Texture) {
  const surface = enabled ? picture(d, 'ward-surface', false, false) : noise;
  const normal = enabled ? picture(d, 'ward-relief', true, false) : relief;
  return {
    wardSurface: { value: surface }, wardRelief: { value: normal },
    wardReady: { get value() { return enabled && surface.image && normal.image ? 1 : 0; } },
  };
}
