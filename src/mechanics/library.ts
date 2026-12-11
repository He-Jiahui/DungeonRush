import {bindGameplay} from '../objects/gameplayData';
import index from '../../design/PATTERNS-INDEX.json';
import compositions from './compositions.json';
import type { AbilityDef } from '../core/types';

export type Band = 1 | 2 | 3 | 4;
export type Severity = 'brush' | 'strike' | 'breaker' | 'knell';
export interface PatternDef {
  id: string;
  family: string;
  name: string;
  description: string;
  carriers: string[];
  interruptible: 'yes' | 'no' | 'conditional';
  tells: string[];
  severity: Severity;
  lead: string;
  answers: string[];
  signs: string[];
  tags: string[];
  minBand: Band;
  stage: 1 | 2 | 3;
  playerPrimary?: string;
  partyFail?: boolean;
  severityByBand?: Partial<Record<Band, Severity>>;
  existing?: string[];
  notes: string;
}
export const bandOf = (depth: number): Band => (depth < 3 ? 1 : depth < 6 ? 2 : depth < 10 ? 3 : 4);
export const severityOrder: Severity[] = ['brush', 'strike', 'breaker', 'knell'];
export const patterns = new Map((index.patterns as PatternDef[]).map((row) => [row.id,bindGameplay('pattern',row.id,row)]));
export const pattern = (id?: string) => (id ? patterns.get(id) : undefined);
export const duties = bindGameplay('rules','duties',compositions.duties);
export const greatKits = bindGameplay('rules','greatKits',index.greatKits);
export const overlays = [...duties, ...greatKits];
export const recipes = bindGameplay('rules','compositionRecipes',compositions.recipes);
export const recipeWeights = bindGameplay('rules','recipeWeights',index.recipeWeights);
export const slipTuning = bindGameplay('rules','slips',index.slips);
export const glyphTokens = [...index.signs, ...index.answers, ...index.tells, ...index.severities]
  .map((t) => t.id)
  .concat('mech.sign.more', 'mech.rank.duty', 'mech.rank.great')
  .filter((id, i, a) => i === a.indexOf(id));
export const severityOf = (row: PatternDef, band: Band, binding?: AbilityDef): Severity =>
  binding?.severity ?? row.severityByBand?.[band] ?? row.severity;
export function tellOf(ability: AbilityDef, band: Band) {
  const row = pattern(ability.pattern);
  if (!row) return null;
  return {
    classes: row.tells,
    severity: severityOf(row, band, ability),
    lead: ability.castTime,
    heldWindow: ability.castTime + (ability.channel?.duration ?? 0),
  };
}
