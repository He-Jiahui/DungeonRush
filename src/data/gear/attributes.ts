import {bindGameplay} from '../../objects/gameplayData';
/** MB-246 §5. Values are fractions for advanced lines and rating points for secondaries. */
export const PRIMARY = bindGameplay('rules','primaryAttributes',{
  maxHp: 10,
  maxResource: 0.6,
  physAtk: 1,
  magAtk: 1,
  physDef: 4,
  magDef: 4,
  healAtk: 1,
} as const);
export const SECONDARY = bindGameplay('rules','secondaryAttributes',{
  brawn: { softCap: 600, slots: 'grips, charm, signet' },
  acuity: { softCap: 600, slots: 'grips, charm, signet' },
  deftness: { softCap: 600, slots: 'grips, boots, charm' },
  hardiness: { softCap: 800, slots: 'helm, armor, boots' },
  upwell: { softCap: 750, slots: 'charm, signet, relic' },
  attunement: { softCap: 900, slots: 'all except weapon' },
  resolve: { softCap: 600, slots: 'all' },
  pierce: { softCap: 600, slots: 'weapon, grips, signet' },
  siphon: { softCap: 320, slots: 'weapon, signet' },
  bearing: { softCap: 1200, slots: 'helm, boots' },
  rally: { softCap: 750, slots: 'armor, helm' },
  opportune: { softCap: 750, slots: 'grips, charm, signet' },
} as const);
export const ADVANCED = bindGameplay('rules','advancedAttributes',{
  brisk: { base: 0.02, cap: 0.4, tank: 1, healer: 1, dps: 1 },
  cadence: { base: 0.02, cap: 0.3, tank: 1, healer: 1, dps: 1 },
  crescendo: { base: 0.025, cap: 0.25, tank: 1, healer: 1, dps: 1 },
  footwork: { base: 0.03, cap: 0.3, tank: 1, healer: 1, dps: 1.2 },
  stride: { base: 0.015, cap: 0.15, tank: 1, healer: 1, dps: 1 },
  sharpsight: { base: 0.015, cap: 0.5, tank: 0.5, healer: 1, dps: 1.2 },
  ruin: { base: 0.04, cap: 1.0, tank: 0.3, healer: 0.6, dps: 1.2 },
  echo: { base: 0.015, cap: 0.25, tank: 0.5, healer: 0, dps: 1.2 },
  sweep: { base: 0.02, cap: 0.3, tank: 1, healer: 0, dps: 1 },
  reaping: { base: 0.025, cap: 0.3, tank: 0.3, healer: 0, dps: 1.2 },
  breakforce: { base: 0.03, cap: 0.4, tank: 1.2, healer: 0, dps: 1 },
  grip: { base: 0.025, cap: 0.3, tank: 1, healer: 0.6, dps: 1 },
  snapback: { base: 0.05, cap: 0.5, tank: 1, healer: 0.6, dps: 1 },
  flow: { base: 0.025, cap: 0.4, tank: 1, healer: 1.2, dps: 1 },
  thrift: { base: 0.015, cap: 0.2, tank: 0.8, healer: 1.2, dps: 1 },
  brace: { base: 0.02, cap: 0.3, tank: 1.5, healer: 0.3, dps: 0.3 },
  sidestep: { base: 0.01, cap: 0.15, tank: 0.6, healer: 0.6, dps: 1 },
  weathering: { base: 0.025, cap: 0.3, tank: 1, healer: 1, dps: 1 },
  knit: { base: 0.0015, cap: 0.015, tank: 1.2, healer: 0.6, dps: 0.8 },
  shieldcraft: { base: 0.03, cap: 0.4, tank: 1, healer: 1.2, dps: 0.3 },
  bloom: { base: 0.03, cap: 0.4, tank: 0.3, healer: 1.3, dps: 0.2 },
  brinkmend: { base: 0.03, cap: 0.4, tank: 0.3, healer: 1.3, dps: 0.2 },
  fester: { base: 0.03, cap: 0.4, tank: 0.3, healer: 0.3, dps: 1.2 },
  linger: { base: 0.02, cap: 0.25, tank: 1, healer: 1, dps: 1 },
  reach: { base: 0.015, cap: 0.2, tank: 1, healer: 1, dps: 1 },
  menace: { base: 0.06, cap: 0.6, tank: 1.5, healer: 0.8, dps: 0.8 },
} as const);
export type AttrKey = keyof typeof PRIMARY | keyof typeof SECONDARY | keyof typeof ADVANCED;
export const MAX_REFINEMENT = 3;
export const REFINEMENT_PER_RANK = .08;
export type ItemLine = { attr: AttrKey; q: number; rank?:number } | { attr: 'kit'; perkId: string; q: number };
export type ItemSpecial = { id: string; roll: number };
export const isAdvanced = (k: string): k is keyof typeof ADVANCED => Object.hasOwn(ADVANCED, k);
export const isSecondary = (k: string): k is keyof typeof SECONDARY => Object.hasOwn(SECONDARY, k);
export const isAttribute = (k: string): k is AttrKey =>
  Object.hasOwn(PRIMARY, k) || isAdvanced(k) || isSecondary(k);
