import setRows from './sets.json';
import specialRows from './specials.json';
import type { AttrKey } from './attributes';
import type { Slot } from './budget';
import type { Role } from '../../core/types';
type SetSlot = Exclude<Slot, 'weapon' | 'relic'>;
export interface PowerTrigger {
  kind: string;
  filter?: Record<string, unknown>;
  chance?: number;
}
interface Power {
  trigger?: PowerTrigger;
  condition?: unknown;
  effects: string[];
  icd?: number;
  family?: string;
  cue: {
    glyph: string;
    show: 'buffStrip' | 'procFlash' | 'worldRing' | 'frameMark' | 'itemOnly';
    family?: 'orange' | 'gold';
  };
}
export interface SetDef {
  id: string;
  spec: string;
  name: string;
  emblem: string;
  setLine: { attr: AttrKey };
  pieces: Record<SetSlot, { name: string; baseVariant: string }>;
  bonus2: { attune: { attunement: number; extra: { attr: AttrKey; value: number } } };
  bonus4: { bind: { notation: string[] } };
  bonus6: { crown: Power };
  text: { b2: string; b4: string; b6: string };
}
export interface SpecialDef extends Power {
  id: string;
  name: string;
  grades: ('orange' | 'gold')[];
  category: string;
  form: 'fixed' | 'triggered' | 'conditional' | 'transform';
  magnitude: { base: number; unit: string; scaleWith?: AttrKey; scaleShare?: number };
  stacking: 'refresh' | 'unique' | { stacks: number };
  slots?: Slot[];
  roles?: Role[];
  affinity?: string[];
  tags: string[];
  text: string;
}
export const SETS: readonly SetDef[] = setRows as SetDef[];
export const SPECIALS: readonly SpecialDef[] = specialRows as SpecialDef[];
