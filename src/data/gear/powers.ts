import {bindRows} from '../../objects/gameplayData';
import setRows from './sets.json';
import specialRows from './specials.json';
import type { AttrKey } from './attributes';
import type { Slot } from './budget';
import type { Role } from '../../core/types';
import { activeProject } from '../../objects/project';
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
export const SETS: readonly SetDef[] = bindRows('set',setRows as SetDef[],v=>v.id);
export const SPECIALS: readonly SpecialDef[] = bindRows('special',specialRows as SpecialDef[],v=>v.id);
export interface PowerOverrides {sets:SetDef[];specials:SpecialDef[]}
export const gearPowers:PowerOverrides={sets:[],specials:[]};
export function editSet(value:SetDef){
  const target=SETS.find(s=>s.id===value.id);if(!target)throw Error('套装不存在');
  Object.assign(target,structuredClone(value));gearPowers.sets=gearPowers.sets.filter(s=>s.id!==value.id).concat(target);
}
export function editSpecial(value:SpecialDef){
  const target=SPECIALS.find(s=>s.id===value.id);if(!target)throw Error('特殊效果不存在');
  Object.assign(target,structuredClone(value));gearPowers.specials=gearPowers.specials.filter(s=>s.id!==value.id).concat(target);
}
for(const s of activeProject.gearPowers?.sets??[])editSet(s);
for(const s of activeProject.gearPowers?.specials??[])editSpecial(s);
