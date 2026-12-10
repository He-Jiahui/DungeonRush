import { getEnemy, getAbility } from '../core/registry';
import type { Rng, SpawnOpts } from '../core/types';
import { bandOf, duties, greatKits, recipeWeights, pattern, severityOf, type Band, type PatternDef } from './library';
import { conflict, type Ask } from './conflicts';
import { mechanicAbilities } from './abilities';
export const density = {
  bodyMult: [1.25, 1.4, 1.55, 1.7],
  packCap: [8, 9, 10, 10],
  smallCap: [7, 7, 8, 8],
  total: [1, 1.05, 1.1, 1.15],
};
export const asks = {
  perPack: [3, 4, 6, 8],
  breakers: [1, 1, 2, 3],
  kicks: [1, 2, 3, 4],
  smallKicks: [1, 1, 2, 2],
  weight: { brush: 0, strike: 1, breaker: 2, knell: 4 },
};
export function fits(rows: Ask[], band: Band, met?: ReadonlySet<string>) {
  const unique = [...new Set(rows.map((r) => r.row))],
    sevs = unique.map((r) => severityOf(r, band));
  return (
    !sevs.includes('knell') &&
    sevs.reduce((n, v) => n + asks.weight[v], 0) <= asks.perPack[band - 1] &&
    sevs.filter((s) => s === 'breaker').length <= asks.breakers[band - 1] &&
    !conflict(rows, band, { met })
  );
}
export type Phase = keyof typeof recipeWeights;
export function drawRecipe(rng: Rng, phase: Phase, band: Band, eligible: number[]) {
  const weights = recipeWeights[phase][String(band) as '1'];
  const choices = Object.entries(weights).filter(([id]) => eligible.includes(+id));
  let draw = rng.range(
    0,
    choices.reduce((n, [, w]) => n + w, 0),
  );
  for (const [id, w] of choices) {
    draw -= w;
    if (draw < 0) return +id;
  }
  return 1;
}
const use = new Map(mechanicAbilities.filter((a) => a.pattern).map((a) => [a.pattern!, a.id]));
for (const [n, id] of [
  [1, 'e.acolyte.bolt'],
  [3, 'e.bowman.shot'],
  [6, 'e.chanter.dirge'],
  [21, 'e.templar.charge'],
  [22, 'e.hound.pounce'],
  [35, 'e.chanter.veil'],
  [40, 'mw.call'],
  [41, 'mw.summon'],
  [48, 'e.acolyte.stoke'],
  [77, 'mech.077'],
  [112, 'mech.112'],
] as const)
  use.set('MP-' + String(n).padStart(3, '0'), id);
export const packPatternSkills:ReadonlyMap<string,string> = use;
const passive = new Set(['MP-038', 'MP-039', 'MP-086']);
export interface Body {
  id: string;
  opts: SpawnOpts;
}
export interface Draw {
  authoredCap?: number;
  lead?: string;
  phase: Phase;
  depth: number;
  solo: boolean;
  small: boolean;
  patrol?: boolean;
  court?: boolean;
  elite?: boolean;
  eliteId: string;
  recipe?: number;
  greatLeft: number;
  met: ReadonlySet<string>;
}
export function planPack(base: string[], s: Draw, rng: Rng): Body[] {
  const band = bandOf(s.depth),
    limit = (s.solo ? Math.max(1, band - 1) : band) as Band,
    i = band - 1;
  const id = s.court
    ? 13
    : s.patrol
      ? 9
      : (s.recipe ??
        (s.elite ? 4 : drawRecipe(rng, s.phase, band, [1, 2, 4, ...(s.greatLeft > 0 && band >= 2 ? [7] : [])])));
  const bodies: Body[] = base.map((id) => ({ id, opts: {} }));
  const tags = (b: Body, ...t: string[]) => {
    (b.opts.tags ??= []).push(...t);
  };
  const native = (bs: Body[]): Ask[] =>
    bs.flatMap((b, body) =>
      [
        ...new Set(
          getEnemy(b.id)
            .abilities.map((a) => getAbility(a).pattern)
            .concat(getEnemy(b.id).patterns ?? []),
        ),
      ].flatMap((id) => {
        const r = pattern(id);
        return r ? [{ body, row: r }] : [];
      }),
    );
  const attach = (b: Body, rows: PatternDef[]) => {
    for (const r of rows) {
      tags(b, 'pattern.' + r.id);
      const a = use.get(r.id);
      if (a) (b.opts.abilities ??= []).push(a);
    }
  };
  if (id === 13) return bodies;
  if (id === 4 && !bodies.some((b) => getEnemy(b.id).tier === 'elite')) bodies[0] = { id: s.eliteId, opts: {} };
  if (id === 7 && s.greatLeft > 0) {
    const b = { id: s.eliteId, opts: {} as SpawnOpts },
      def = getEnemy(b.id),
      kits = greatKits
        .filter(
          (k) =>
            ['Anvilhand', 'Tollstand', 'Hailwright', 'Rollkeeper', 'Marrowtithe', 'Stillgaze'].includes(k.name) &&
            (k.name !== 'Stillgaze' || def.family === 'graven' || def.kind === 'construct'),
        )
        .filter((k) => {
          const rows = k.patterns.slice(0, 2).map((id) => pattern(id)!);
          return (
            rows.every((r) => r.stage === 1 && (use.has(r.id) || passive.has(r.id))) &&
            fits([...native([b]), ...rows.map((row) => ({ body: 0, row }))], limit, s.met)
          );
        });
    if (kits.length) {
      const kit = rng.pick(kits);
      b.opts = { hpMult: 2.5, dmgMult: 1.15, forces: 14 };
      tags(
        b,
        'rank.great',
        'kit.' + kit.id.split('.')[1],
        'recipe.PR-07',
        'band.' + band,
        'budget.' + (s.small ? asks.smallKicks : asks.kicks)[limit - 1],
      );
      attach(
        b,
        kit.patterns.slice(0, 2).map((id) => pattern(id)!),
      );
      return [b];
    }
  }
  let duty = false;
  if (id === 2 || id === 9) {
    const choices = bodies.flatMap((b, body) => {
      const e = getEnemy(b.id);
      if (e.tier !== 'normal') return [];
      return duties
        .filter((d) => d.roles.includes(e.role ?? '') && (!s.solo || d.id !== 'duty.caller'))
        .flatMap((d) =>
          d.choices
            .slice(0, band)
            .flat()
            .map((id) => pattern(id)!)
            .filter(
              (r) =>
                r.stage === 1 &&
                r.minBand <= band &&
                r.carriers.includes('duty') &&
                use.has(r.id) &&
                fits([...native(bodies), { body, row: r }], limit, s.met),
            )
            .map((row) => ({ b, d, row })),
        );
    });
    if (choices.length) {
      const { b, d, row } = rng.pick(choices);
      tags(b, 'rank.duty', d.id);
      attach(b, [row]);
      b.opts.hpMult = 1.5;
      b.opts.forces = getEnemy(b.id).forces + 1;
      duty = true;
    }
  }
  const ordinary = bodies.filter((b) => getEnemy(b.id).tier !== 'elite' && b.id !== s.lead && !b.opts.hpMult),
    cap = Math.min(s.authoredCap ?? Infinity, (s.small ? density.smallCap : density.packCap)[i]);
  if (!s.patrol && ordinary.length) {
    const total = Math.min(cap - bodies.length + ordinary.length, Math.round(ordinary.length * density.bodyMult[i]));
    const counts = new Map<Body, number>(ordinary.map((b) => [b, 1]));
    for (let n = ordinary.length; n < total; n++) {
      const source = ordinary[(n - ordinary.length) % ordinary.length];
      counts.set(source, counts.get(source)! + 1);
      bodies.push({ id: source.id, opts: source.opts });
    }
    for (const b of ordinary) {
      const count = counts.get(b)!;
      b.opts.hpMult = b.opts.dmgMult = density.total[i] / count;
      b.opts.forces = getEnemy(b.id).forces / count;
    }
  }
  for (const b of new Set(bodies.map((b) => b.opts)))
    (b.tags ??= []).push(
      'recipe.PR-' + String((id === 2 && !duty) || id === 7 ? 1 : id).padStart(2, '0'),
      'band.' + band,
      'budget.' + (s.small ? asks.smallKicks : asks.kicks)[limit - 1],
    );
  return bodies;
}
