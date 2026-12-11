import {bindGameplay} from '../../objects/gameplayData';
import { sealDepth } from '../../core/sealDepth';

/** MB-246 §2: grade is a display ladder; green's budget belongs to the set track. */
export const GRADE_ORDER = ['white', 'green', 'blue', 'purple', 'yellow', 'orange', 'gold'] as const;
export type Grade = (typeof GRADE_ORDER)[number];
export const SLOT_WEIGHT = bindGameplay('rules','slotWeights',{
  weapon: 1,
  helm: 0.55,
  armor: 0.8,
  grips: 0.5,
  boots: 0.5,
  charm: 0.5,
  signet: 0.45,
  relic: 0.5,
} as const);
export type Slot = keyof typeof SLOT_WEIGHT;
/** Equipment lines grow in value as better gear replaces the starter set. */
export const gearStatBonus = (grade: Grade) => grade==='white' ? 1.15 : 1.35;
export const LINE_WEIGHT = bindGameplay('rules','itemLineWeights',[1, 1.5, 1.95, 2.35, 2.7, 3.0, 3.25] as const);
function grade(
  min: number,
  max: number,
  quality: number,
  ilvlBonus: number,
  upgradeCap: number,
  costMult: number,
  salvageBase: number,
  minDepth: number,
  perkChance: number,
  hue: string,
) {
  return { min, max, quality, ilvlBonus, upgradeCap, costMult, salvageBase, minDepth, perkChance, hue };
}
export const GRADE = bindGameplay('rules','equipmentGrades',{
  white: grade(1, 2, 1, 0, 3, 1, 4, 1, 0, '#D9D6CC'),
  green: grade(3, 4, 1.18, 3, 7, 1.6, 30, 3, 0, '#4CC46B'),
  blue: grade(2, 3, 1.1, 2, 5, 1.3, 12, 1, 0, '#4F9DFF'),
  purple: grade(3, 5, 1.22, 4, 7, 1.7, 35, 1, 0.15, '#B35CFF'),
  yellow: grade(5, 7, 1.35, 6, 10, 2.2, 90, 1, 0.4, '#EEE35A'),
  orange: grade(2, 4, 1.3, 6, 10, 2.4, 120, 5, 0.25, '#FF8A2F'),
  gold: grade(3, 4, 1.42, 8, 12, 3, 250, 10, 0.25, '#C98A1C'),
} satisfies Record<Grade, ReturnType<typeof grade>>);
export const LEGACY_GRADE = { common: 'white', rare: 'blue', epic: 'purple', mythic: 'yellow' } as const;
/** All qualities roll against the same base at a given depth and reward source. */
const earlyDropBases = bindGameplay('rules','earlyDropLevels',[10, 11, 13, 16, 19, 22, 23, 25, 27, 29]);
const pityThreshold=bindGameplay('rules','lootPity',{orange:29,gold:79});
export const MAX_HERO_LEVEL = 50;
export function setBaseLevel(level: number): number {
  const rank = Math.min(MAX_HERO_LEVEL, Math.max(1, level));
  // Two timed clears per depth typically bring a class to levels 11, 18, 28 and 38
  // at seals 10, 20, 35 and 50. Carry the original piece through those gear bands.
  const opening = Math.min(10, rank - 1) * 1.75;
  const climb = Math.max(0, Math.min(rank, 38) - 11) * 4.4;
  return Math.floor(10 + opening + climb + Math.max(0, rank - 38));
}
export function dropLevel(depth: number, upgrade: number, source: 0 | 2 | 4, grade: Grade): number {
  const floor = sealDepth(depth);
  const base = earlyDropBases[floor-1] ?? 29 + 3 * (floor-10);
  const clearBonus = floor <= 2 ? 0 : Math.floor(source / 2) + Math.min(3, Math.max(0, upgrade));
  return base + clearBonus + GRADE[grade].ilvlBonus;
}
/** The displayed base includes craftsmanship, but excludes the quality and smithing bonuses. */
export function itemLevelParts(item: {grade:Grade; ilvl:number; upgrade:number; legacy?:boolean}) {
  const quality = item.legacy ? 0 : GRADE[item.grade].ilvlBonus;
  const smithing = 2 * item.upgrade;
  return {base:item.ilvl - quality - smithing, quality, smithing};
}
export const band = (ilvl: number) =>
  ilvl < 40 ? 'Kindle' : ilvl < 65 ? 'Temper' : ilvl < 90 ? 'Forge' : 'Apex';
export function gradeWeights(depth: number, luck: number): Record<Grade, number> {
  const commonWeight = Math.max(8, 50 - 3 * luck);
  return {
    white: depth <= 2 ? commonWeight : 0,
    green: depth >= 3 ? 4 + 0.5 * luck : 0,
    blue: 34 + 0.6 * luck + (depth >= 3 ? commonWeight : 0),
    purple: 12 + 1.3 * luck,
    yellow: 3 + 0.6 * luck,
    orange: depth >= 5 ? 0.8 + 0.3 * luck : 0,
    gold: depth >= 10 ? 0.15 + 0.1 * luck : 0,
  };
}
export function specialRange(grade: Grade, dropIlvl: number): readonly [number, number] {
  if (grade === 'orange') return [1, dropIlvl >= 65 ? 2 : 1];
  if (grade === 'gold') return [2, dropIlvl >= 90 ? 3 : 2];
  return [0, 0];
}
export interface Pity {
  orange: number;
  gold: number;
}
/** Caller supplies eligible tracks (an empty registry cannot yield fake pieces). */
export function drawGrade(
  draw: number,
  weights: Record<Grade, number>,
  pity: Pity,
  timedFirst: boolean,
): Grade {
  const eligible = GRADE_ORDER.filter(
    (g) => weights[g] > 0 && (!timedFirst || (g !== 'white' && g !== 'green')),
  );
  if (!eligible.length) throw new Error('No eligible grade');
  let grade = eligible[eligible.length - 1];
  if (weights.gold && pity.gold >= pityThreshold.gold) grade = 'gold';
  else if (weights.orange && pity.orange >= pityThreshold.orange) grade = 'orange';
  else {
    let r = draw * eligible.reduce((sum, g) => sum + weights[g], 0);
    for (const g of eligible)
      if ((r -= weights[g]) < 0) {
        grade = g;
        break;
      }
  }
  for (const g of ['orange', 'gold'] as const) if (weights[g]) pity[g] = grade === g ? 0 : pity[g] + 1;
  return grade;
}
