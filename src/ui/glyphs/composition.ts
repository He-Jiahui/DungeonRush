import type { AbilityDef, EffectDef } from '../../core/types';
import { timingTags } from '../../core/abilityTags';
import { effectPayloads } from '../../core/effectPayloads';
import { getCustomEffect, getStatus, hasStatusDef } from '../../core/registry';
import { KITS } from '../../data';
import type { Modifier } from './marks';

// Borrowed skills retain the colour of the class that owns the ability.
const owners = new Map(KITS.flatMap(kit => kit.abilities.map(a => [a.id, kit.def] as const)));
const ultimates = new Set(KITS.flatMap(kit => (kit.def.specs ?? []).map(spec => spec.kit.ult)));

/** A zone runs target-shaped payloads on each eligible entity. Other payloads run once at its origin. */
function hasAreaPayload(effect: Extract<EffectDef, {type: 'zone'}>): boolean {
  if (effect.neutralDamage !== undefined) return effect.neutralDamage > 0;
  if (effect.bound?.hold === 'guard') return false;
  return effect.onTick.some(child => child.affects !== 'self' &&
    ((child.type === 'status' && !child.shape) || ('shape' in child && child.shape?.kind === 'target')));
}

function deliveryModifiers(def: AbilityDef) {
  let area = false, overtime = false;
  const visitedHandlers = new Set<string>();
  const visited = new Set<string>();
  const effects = effectPayloads([...def.effects, ...(def.channelEffects ?? [])]);
  // A status may apply another status or reapply itself. Expand each definition only once per skill.
  function visitStatus(id: string) {
    if (visited.has(id) || !hasStatusDef(id)) return;
    visited.add(id);
    const s = getStatus(id);
    overtime ||= !!(s.dot || s.hot || s.periodicHeal || s.stationaryStacks);
    for (const payload of [s.onApply, s.onExpire, s.onStruck, s.onAvoid, s.onHolderDeath,
      s.threshold?.effects, s.nextHit?.effects, s.castModifier?.extra, s.projectileModifier?.onHit]) {
      if (payload) effectPayloads(payload, effects);
    }
    if (s.onMaxStacks) visitStatus(s.onMaxStacks);
    if (s.stationaryStacks) visitStatus(s.stationaryStacks.status);
  }
  for (const effect of effects) {
    if (effect.type === 'periodic' && effect.count > 1 && effect.interval > 0) overtime = true;
    if (effect.type === 'zone') {
      area ||= hasAreaPayload(effect);
      const hasTicks = effect.neutralDamage !== undefined ? effect.neutralDamage > 0 :
        effect.bound?.hold !== 'guard' && effect.onTick.length > 0;
      overtime ||= hasTicks && !effect.oncePerTarget && !effect.trap && effect.duration > (effect.interval ?? 0.5);
    } else {
      area ||= effect.affects !== 'self' && !(effect.type === 'damage' && effect.maxTargets === 1) &&
        'shape' in effect && !!effect.shape && effect.shape.kind !== 'target';
      if (effect.type === 'custom' && !visitedHandlers.has(effect.id)) {
        visitedHandlers.add(effect.id);
        const delivery = getCustomEffect(effect.id).delivery;
        if (delivery?.effects) effectPayloads(delivery.effects, effects);
        const pulses = delivery?.pulses;
        if (pulses && pulses.count > 1 && pulses.interval > 0) overtime = true;
      }
      if (effect.type === 'spreadStatus') area=true;
      if (effect.type === 'status' || effect.type==='spreadStatus') visitStatus(effect.status);
    }
  }
  return { area, overtime };
}

export function skillLayers(def: AbilityDef) {
  const owner = owners.get(def.id);
  if (!owner) return undefined;
  const duties = timingTags(def);
  const tags = def.tags ?? [];
  const delivery = deliveryModifiers(def);
  const mods: Modifier[] = [];
  if (duties.includes('channel')) mods.push('channel');
  if (duties.includes('charge') || tags.includes('charged')) mods.push('charged');
  if (tags.includes('aoe') || duties.some(t => t === 'aoe_damage' || t.startsWith('group_')) || delivery.area) mods.push('area');
  if (tags.includes('hot') || tags.includes('dot') || delivery.overtime) mods.push('overtime');
  if (duties.includes('empower')) mods.push('empower');
  return { subject: 'skill.' + def.id, school: def.school ?? 'physical', owner, mods: mods.slice(0, 2),
    ultimate: ultimates.has(def.id) || tags.includes('ultimate') };
}
