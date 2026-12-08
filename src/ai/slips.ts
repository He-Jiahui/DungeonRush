import { makeRng, hashString } from '../core/math';
import { bandOf, slipTuning } from '../mechanics/library';
export type Slip = keyof typeof slipTuning.rates;
export type Delay = keyof typeof slipTuning.delays;
export const drill = (depth: number) => Math.max(0, Math.min(1, (depth - 1) / 14));
export const curve = (row: { depth1: number; floor: number }, depth: number) =>
  row.floor + (row.depth1 - row.floor) * (1 - drill(depth));
export const delay = (id: Delay, depth?: number) => (depth === undefined ? 0.12 : curve(slipTuning.delays[id], depth));
export type SlipResult = 'taken' | 'passed' | 'fatal' | 'trouble' | 'budget';
export class SlipLedger {
  readonly rng;
  readonly entries: {
    member: number;
    event: string;
    kind: Slip;
    at: number;
    chance: number;
    roll: number | null;
    result: SlipResult;
  }[] = [];
  private cache = new Map<string, SlipResult>();
  private damage: { member: number; at: number; amount: number }[] = [];
  constructor(
    worldSeed: number,
    readonly depth: number | undefined,
  ) {
    this.rng = makeRng(hashString('slate') ^ worldSeed);
  }
  charge(member: number, at: number, amount: number) {
    this.damage = this.damage.filter((x) => at - x.at <= 30);
    this.damage.push({ member, at, amount });
  }
  decide(
    member: number,
    event: string,
    kind: Slip,
    at: number,
    maxHp: number,
    fatal: boolean,
    trouble: boolean,
    ground = false,
  ): SlipResult {
    const key = [member, event, kind].join(':');
    const prior = this.cache.get(key);
    if (prior && !(fatal && prior !== 'fatal') && !(trouble && prior === 'taken')) return prior;
    let result: SlipResult = 'passed',
      roll: number | null = null;
    const chance = this.depth === undefined ? 0 : curve(slipTuning.rates[kind], this.depth);
    if (fatal || kind === 'SL-K') result = 'fatal';
    else if (trouble) result = 'trouble';
    else if (chance > 0 && (roll = this.rng.next()) < chance) {
      const taken = this.entries.filter((e) => e.result === 'taken');
      const saturated = taken.filter((e) => e.event === event).length >= (bandOf(this.depth!) <= 2 ? 2 : 1);
      const gap =
        ground && taken.some((e) => e.member === member && at - e.at < 8 && /^SL-(T[23]|D[12]|H[12])$/.test(e.kind));
      const hurt = this.damage.filter((e) => e.member === member && at - e.at <= 30).reduce((a, e) => a + e.amount, 0);
      result = gap || saturated || hurt > maxHp * 0.35 ? 'budget' : 'taken';
    }
    this.cache.set(key, result);
    this.entries.push({ member, event, kind, at, chance, roll, result });
    if (this.entries.length > 1024) this.entries.shift();
    if (this.cache.size > 2048) this.cache.delete(this.cache.keys().next().value!);
    return result;
  }
}
