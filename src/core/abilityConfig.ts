import timing from '../data/ability-timing.json';
import visuals from '../data/ability-visuals.json';
import type { VfxSpec } from './types';

/** Preserve the specific fields of each ability when spreading its rule data. */
export function abilityTiming<K extends keyof typeof timing>(id: K): (typeof timing)[K] {
  return { ...timing[id] };
}

export function abilityVisual(id: keyof typeof visuals): VfxSpec {
  return { ...visuals[id] };
}
