import type { AbilityDef, EffectDef } from '../../core/types';
import { timingTags } from '../../core/abilityTags';
import { effectPayloads } from '../../core/effectPayloads';
import { getStatus, hasStatusDef } from '../../core/registry';
import { KITS } from '../../data';
import type { Modifier } from './marks';

// Borrowed skills retain the colour of the class that owns the ability.
const owners = new Map(KITS.flatMap(kit => kit.abilities.map(a => [a.id, kit.def] as const)));
const ultimates = new Set(KITS.flatMap(kit => (kit.def.specs ?? []).map(spec => spec.kit.ult)));

function periodic(effect: EffectDef): boolean {
  if (effect.type === 'zone') {
    return !effect.oncePerTarget && !effect.trap && effect.duration > (effect.interval ?? 0.5) && effect.onTick.length > 0;
  }
  // These custom effects schedule repeated heals directly instead of applying a status.
  if (effect.type === 'custom') return ['mage.sear', 'ash.warm', 'mask.moss'].includes(effect.id);
  if (effect.type !== 'status' || !hasStatusDef(effect.status)) return false;
  const status = getStatus(effect.status);
  return !!(status.hot || status.dot || status.periodicHeal);
}

function affectsArea(effect: EffectDef): boolean {
  if (effect.affects === 'self' || (effect.type === 'damage' && effect.maxTargets === 1)) return false;
  return 'shape' in effect && !!effect.shape && effect.shape.kind !== 'target';
}

export function skillLayers(def: AbilityDef) {
  const owner = owners.get(def.id);
  if (!owner) return undefined;
  const duties = timingTags(def);
  const tags = def.tags ?? [];
  const effects = effectPayloads([...def.effects, ...(def.channelEffects ?? [])]);
  const mods: Modifier[] = [];
  if (duties.includes('channel')) mods.push('channel');
  if (duties.includes('charge') || tags.includes('charged')) mods.push('charged');
  if (tags.includes('aoe') || duties.some(t => t === 'aoe_damage' || t.startsWith('group_')) || effects.some(affectsArea)) mods.push('area');
  if (tags.includes('hot') || tags.includes('dot') || effects.some(periodic)) mods.push('overtime');
  if (duties.includes('empower')) mods.push('empower');
  return { subject: 'skill.' + def.id, school: def.school ?? 'physical', owner, mods: mods.slice(0, 2),
    ultimate: ultimates.has(def.id) || tags.includes('ultimate') };
}
