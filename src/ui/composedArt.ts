import type { AbilityDef, SpecDef, TalentDef } from '../core/types';
import { SCHOOL_COLOR } from '../view/palette';
import { h } from './dom';
import { hex } from './format';
import { skillLayers } from './glyphs/composition';
import { mark } from './glyphs/marks';
import { iconArt, roleFallback } from './iconArt';

export function skillArt(def: AbilityDef | undefined, fallback: string): HTMLElement {
  if(def?.display?.iconAsset)return iconArt(def.display.iconAsset,fallback);
  const layers = def && skillLayers(def);
  if (!layers) return iconArt('skill.' + (def?.id ?? ''), fallback);
  return h('span', {
    class: 'dr-composed dr-skill-art', 'aria-hidden': 'true', 'data-school': layers.school,
    'data-owner': layers.owner.key, 'data-ultimate': String(layers.ultimate),
    style: `--school:${hex(SCHOOL_COLOR[layers.school])};--icon-rim:${hex(layers.owner.color)}`,
  }, mark(layers.school, 'school'), iconArt(layers.subject, fallback),
  h('span', { class: 'dr-mods' }, layers.mods.map(mod => mark(mod, 'modifier'))));
}

export function specArt(spec: SpecDef): HTMLElement {
  return h('span', { class: 'dr-composed dr-spec-art', 'aria-hidden': 'true', 'data-role': spec.role },
    iconArt('spec.' + spec.id, roleFallback(spec.role)), mark(spec.role, 'role'));
}

export function talentArt(def: TalentDef, inactive: boolean): HTMLElement {
  return h('span', { class: 'dr-composed dr-talent-art', 'aria-hidden': 'true', 'data-branch': def.branch,
    'data-capstone': String(def.tier === 3) }, iconArt('talent.' + def.id, def.icon ?? '\u2726'),
    inactive ? mark('inactive', 'pin') : null);
}
