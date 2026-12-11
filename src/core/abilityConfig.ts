import {src_data_ability_timing as timing} from '../objects/gameplayResources';
import {src_data_ability_visuals as visuals} from '../objects/gameplayResources';
import type { VfxSpec } from './types';

/** Preserve the specific fields of each ability when spreading its rule data. */
export function abilityTiming<K extends keyof typeof timing>(id: K): (typeof timing)[K] {
  return { ...timing[id] };
}

export function abilityVisual(id: keyof typeof visuals): VfxSpec {
  return { ...visuals[id] };
}
