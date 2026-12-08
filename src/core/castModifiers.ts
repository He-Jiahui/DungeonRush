import type { AbilityDef, WorldView, Entity } from './types';
import { getStatus } from './registry';
import { vdist } from './math';
function castModifiers(
  e: Pick<Entity, 'statuses' | 'id'>,
  def: AbilityDef,
  world?: Pick<WorldView, 'zones'>,
  target?: Pick<Entity, 'pos'> | null,
) {
  return e.statuses.flatMap((s) => {
    const mod = getStatus(s.id).castModifier;
    if (
      mod?.targetInOwnedZone &&
      (!world ||
        !target ||
        !world.zones.some(
          (zone) =>
            zone.ownerId === e.id &&
            zone.abilityId === mod.targetInOwnedZone &&
            zone.shape.kind === 'circle' &&
            vdist(target.pos, zone.shape.pos) <= (zone.shape.radius ?? 0),
        ))
    )
      return [];
    return mod &&
      (!mod.requiresWindup || def.castTime > 0) &&
      (!mod.ability || mod.ability === def.id) &&
      (!mod.tag || def.tags?.includes(mod.tag))
      ? [{ s, mod }]
      : [];
  });
}
export function modifiedCast(
  e: Pick<Entity, 'statuses' | 'id' | 'stats'>,
  base: AbilityDef,
  world?: Pick<WorldView, 'zones'>,
  target?: Pick<Entity, 'pos'> | null,
) {
  const mods = castModifiers(e, base, world, target);
  let def = base,
    potency = 1,
    echo = 0;
  if (mods.length) {
    def = { ...base };
    for (const { mod } of mods) {
      for (const field of ['cost', 'castTime', 'cooldown', 'gain'] as const)
        if (mod[field] !== undefined) def[field] = (def[field] ?? 0) * mod[field]!;
      if (mod.moveMult !== undefined) def.moveMult = mod.moveMult;
      echo = Math.max(echo, mod.echo ?? 0);
      potency *= mod.potency ?? 1;
      if (mod.extra) def.effects = [...def.effects, ...mod.extra];
      if (mod.nextStep) def.comboNext = mod.nextStep;
    }
  }
  if (def.cost && e.stats.thrift) def = { ...def, cost: Math.max(1, def.cost * (1 - e.stats.thrift)) };
  return { def, potency, mods, echo };
}
