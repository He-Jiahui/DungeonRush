import type { ArenaSpec, PackSpec } from './blueprint';
import { scriptFor } from './beats/scripts';
import type { PartyMode } from '../core/types';
export function authoredPack(authored: PackSpec, depth: number, mode: PartyMode) {
  const spec = { ...authored };
  if (!spec.optional) {
    if (spec.room === 'gallery') spec.court = { id: 'shift', head: spec.at.x === 79 };
    if (spec.room === 'bailey') {
      if (spec.at.x === 104)
        spec.patrol ??= [
          { x: 104, z: 78 },
          { x: 108, z: 96 },
          { x: 136, z: 96 },
          { x: 136, z: 78 },
        ];
      else if (mode !== 'solo') {
        spec.court = { id: 'watch', head: !!spec.elite };
        spec.formation = 'ranks';
        spec.stance = 'hold';
      }
    }
    if (spec.room === 'bailey' && spec.patrol && depth >= 6) spec.lead = 'mob.moon.cantor';
    if (spec.room === 'scriptorium') spec.lead = 'mob.moon.cantor';
    if (spec.room === 'snuffed') spec.lead = 'mob.town.wickless.snuffer';
    if (spec.room === 'longgrass') spec.lead ??= 'mob.steppe.ringbreaker.torchrunner';
    if (spec.room === 'chandlers' && spec.at.x > 105) spec.stance = 'hold';
  }
  return spec;
}
export function authoredWaves(dungeon: string, index: number, spec: ArenaSpec, override?:ArenaSpec['waves']) {
  const recipe = scriptFor(dungeon).beats[index];
  if(override)return {recipe,waves:override};
  const waves = recipe.params.budgets.map((budget, i) => ({
    ...spec.waves[Math.min(i, spec.waves.length - 1)],
    budget,
    elite:
      recipe.params.budgets.length === spec.waves.length
        ? !!spec.waves[i].elite
        : i === recipe.params.budgets.length - 1 && !!spec.waves.at(-1)?.elite,
  }));
  return { waves, recipe };
}
