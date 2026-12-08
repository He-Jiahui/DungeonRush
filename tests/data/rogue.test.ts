import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIM_DT, SLOT_KEYS } from '../../src/core/types';
import type { AbilityDef, EffectDef, Entity, IWorld, PartyMemberSpec, SimEvent, SimEventOf, StatMod, TalentMod, Vec2 } from '../../src/core/types';
import { allAbilities, allClasses, allStatuses, getAbility, getStatus, hasAbility, hasStatusDef, registerAbilities } from '../../src/core/registry';
import { applyStatMods } from '../../src/core/stats';
import { vdist, yawTo } from '../../src/core/math';
import { createWorld, registerSimContent } from '../../src/sim';
import { makeTestLayout, registerTestDummy } from '../../src/sim/testing';
import { PERKS, STARTER_BASES, STARTER_ILVL, deriveItemStats, getItemBase, getPerk, registerClassContent, registerClassKit } from '../../src/data';
import { kitAbilityIds, resolveAbility } from '../../src/meta';
import { checkAllocate } from '../../src/meta/progression';
import { createAutoplayBrain, createCompanionBrain, registerAi } from '../../src/ai';
import { analyzeKit } from '../../src/ai/kit';
import { ROGUE_KIT } from '../../src/data/rogue';
import { ST_CHOKED, ST_DAZED, ST_VEIL, ST_VENOM, isBehind } from '../../src/data/rogue';
import { meta, newProfile } from '../../src/meta';

// ───────── harness (self-contained: this file owns no shared helpers) ─────────

installContent();

function installContent(): void {
  registerSimContent();
  registerClassContent();
  // CORE may also list the kit in src/data KITS; registerClassKit is idempotent per class key
  registerClassKit(ROGUE_KIT);
  registerAi();
}

const DUMMY = registerTestDummy('mob.test.rogue_dummy', { stats: { maxHp: 1e7, power: 0, crit: 0, poise: 0 }, radius: 0.6 });
const CAST_ID = 'e.test.rogue_longcast';
if (!hasAbility(CAST_ID)) {
  registerAbilities([{ id: CAST_ID, name: 'Long Cast', description: 'test cast', cooldown: 0, castTime: 3, recovery: 0.2, range: 30, targeting: 'none', interruptible: true, effects: [] }]);
}
const CASTER = registerTestDummy('mob.test.rogue_caster', { stats: { maxHp: 1e7, power: 0, crit: 0, poise: 0 }, radius: 0.6, abilities: [CAST_ID] });

type Ranked = { mod: TalentMod; rank: number };
interface SpecOpts { talents?: Record<string, number>; perks?: string[]; isPlayer?: boolean; noCrit?: boolean }

/** a member spec built the way meta builds one (starter gear, talents, perks), independent of the profile plumbing */
function specFor(o: SpecOpts = {}): PartyMemberSpec {
  const kit = ROGUE_KIT;
  const mods: Ranked[] = [];
  for (const t of kit.def.talents) {
    const r = o.talents?.[t.id] ?? 0;
    if (r > 0) for (const mod of t.mods) mods.push({ mod, rank: r });
  }
  for (const id of o.perks ?? []) {
    const p = kit.perks.find((x) => x.id === id);
    assert.ok(p, 'unknown perk ' + id);
    for (const mod of p.mods) mods.push({ mod, rank: 1 });
  }
  const statMods: StatMod[] = [];
  for (const baseId of Object.values(STARTER_BASES[kit.def.role])) statMods.push(...deriveItemStats(getItemBase(baseId)!, [], STARTER_ILVL, 'common'));
  for (const { mod, rank } of mods) {
    if (mod.kind !== 'stat') continue;
    if (mod.mod.add !== undefined) statMods.push({ stat: mod.mod.stat, add: mod.mod.add * rank });
    if (mod.mod.mul !== undefined) statMods.push({ stat: mod.mod.stat, mul: Math.pow(mod.mod.mul, rank) });
  }
  const stats = applyStatMods(kit.def.baseStats, statMods);
  if (o.noCrit) stats.crit = 0;
  const passives = o.noCrit ? [] : [...(kit.def.passives ?? []), ...mods.flatMap((m) => (m.mod.kind === 'passive' ? [m.mod.status] : []))];
  return {
    classId: kit.def.id, classKey: kit.def.key, role: kit.def.role, name: kit.def.name, isPlayer: o.isPlayer ?? true,
    stats, abilities: kitAbilityIds(kit.def).map((id) => resolveAbility(id, mods)), loadout: { ...kit.def.loadout },
    visual: kit.def.visual, flags: mods.flatMap((m) => (m.mod.kind === 'flag' ? [m.mod.flag] : [])), passives,
  };
}

interface Arena { world: IWorld; events: SimEvent[] }
function arena(cols = 44, rows = 44, seed = 3): Arena {
  const world = createWorld({ layout: makeTestLayout(cols, rows), seed });
  const events: SimEvent[] = [];
  world.onEvent((ev) => events.push(ev));
  return { world, events };
}
function spawn(world: IWorld, x: number, z: number, o: SpecOpts = {}, yaw = 0): Entity {
  return world.spawnPartyMember(specFor({ noCrit: true, ...o }), { x, z }, yaw);
}
function dummyAt(world: IWorld, x: number, z: number, yaw = 0): Entity {
  return world.spawnEnemy(DUMMY, { x, z }, { yaw, inCombat: true });
}
function step(world: IWorld, seconds: number, onTick?: () => void): void {
  const n = Math.round(seconds / SIM_DT);
  for (let i = 0; i < n; i++) {
    if (onTick) onTick();
    world.step(SIM_DT);
  }
}
function use(world: IWorld, e: Entity, id: string, target: Entity | null, point?: Vec2): void {
  const aimAt = point ?? (target ? target.pos : { x: e.pos.x + Math.sin(e.yaw) * 5, z: e.pos.z + Math.cos(e.yaw) * 5 });
  const yaw = yawTo(e.pos, aimAt);
  e.intent.aimYaw = yaw;
  assert.ok(world.tryUseAbility(e, id, { yaw, point: { x: aimAt.x, z: aimAt.z }, targetId: target ? target.id : null }), id + ' could not be used: ' + world.canUse(e, id));
}
const hits = (events: SimEvent[], srcId: number, abilityId: string, targetId?: number): SimEventOf<'damage'>[] =>
  events.filter((ev): ev is SimEventOf<'damage'> => ev.type === 'damage' && ev.srcId === srcId && ev.abilityId === abilityId && !ev.dot && (targetId === undefined || ev.targetId === targetId));
const near = (a: number, b: number, tol = 0.02): boolean => Math.abs(a - b) <= Math.max(1e-6, Math.abs(b) * tol);
const has = (world: IWorld, e: Entity, st: string): boolean => world.hasStatus(e, st);

function children(e: EffectDef): EffectDef[] {
  switch (e.type) {
    case 'damage': return e.onHit ?? [];
    case 'projectile': return [...(e.onHit ?? []), ...(e.onExpire ?? [])];
    case 'zone': return e.onTick;
    case 'dash': return e.onArrive ?? [];
    case 'detonate': return e.bonus;
    default: return [];
  }
}
function flatten(list: readonly EffectDef[] | undefined): EffectDef[] {
  const out: EffectDef[] = [];
  const walk = (l: readonly EffectDef[]): void => l.forEach((e) => { out.push(e); walk(children(e)); });
  walk(list ?? []);
  return out;
}
const effectsOf = (a: AbilityDef): EffectDef[] => [...flatten(a.effects), ...flatten(a.channelEffects)];
const damagePower = (a: AbilityDef): number => effectsOf(a).reduce((n, e) => n + (e.type === 'damage' ? e.amount.power ?? 0 : 0), 0);
const isPrimerStatus = (id: string): boolean => hasStatusDef(id) && !!getStatus(id).primer;

/** every "N% power" a description states must be a coefficient the ability (or a status it applies) really uses */
function statedPowersMatch(a: AbilityDef): string[] {
  const coefs = new Set<number>();
  for (const e of effectsOf(a)) {
    if ((e.type === 'damage' || e.type === 'heal' || e.type === 'shield') && e.amount.power !== undefined) coefs.add(Math.round(e.amount.power * 100));
    if (e.type === 'status' && hasStatusDef(e.status)) {
      const p = getStatus(e.status).dot?.amount.power ?? getStatus(e.status).hot?.amount.power;
      if (p !== undefined) coefs.add(Math.round(p * 100));
    }
  }
  const bad: string[] = [];
  for (const m of a.description.matchAll(/(\d+(?:\.\d+)?)% power/g)) if (!coefs.has(Math.round(Number(m[1])))) bad.push(a.id + ': ' + m[0]);
  return bad;
}

const KIT = ROGUE_KIT;
const abilityOf = (spec: PartyMemberSpec, id: string): AbilityDef => {
  const a = spec.abilities.find((x) => x.id === id);
  assert.ok(a, 'missing ability ' + id);
  return a;
};
const firstReach = (a: AbilityDef): number => {
  for (const e of effectsOf(a)) {
    if ('shape' in e && e.shape && e.shape.kind !== 'target') {
      const s = e.shape;
      return s.kind === 'circle' ? s.radius : s.kind === 'cone' ? s.range : s.kind === 'line' ? s.length : s.outer;
    }
  }
  return NaN;
};
const durations = (a: AbilityDef): number[] => effectsOf(a).flatMap((e) =>
  e.type === 'status' ? [e.duration ?? getStatus(e.status).duration] : e.type === 'zone' || e.type === 'shield' || e.type === 'taunt' ? [e.duration] : []);

/** each mod of a talent or perk, applied at the given rank, changes exactly what it names by the stated amount */
function checkMods(label: string, mods: readonly TalentMod[], rank: number, ranked: PartyMemberSpec): void {
  const base = specFor({});
  for (const m of mods) {
    switch (m.kind) {
      case 'stat': {
        const b = base.stats[m.mod.stat]??0;
        const want = m.mod.add !== undefined ? b + m.mod.add * rank : b * Math.pow(m.mod.mul ?? 1, rank);
        assert.ok(near(ranked.stats[m.mod.stat]??0, want, 1e-6), label + ' ' + m.mod.stat + ' ' + ranked.stats[m.mod.stat] + ' != ' + want);
        break;
      }
      case 'ability': {
        const b = abilityOf(base, m.abilityId);
        const r = abilityOf(ranked, m.abilityId);
        const add = (m.add ?? 0) * rank;
        const mul = Math.pow(m.mul ?? 1, rank);
        const f = (1 + add) * mul;
        switch (m.field) {
          case 'pierce': { const before=effectsOf(b).find(e=>e.type==='projectile'); const after=effectsOf(r).find(e=>e.type==='projectile'); assert.equal(after?.pierce,(before?.pierce??0)+add); break; }
          case 'damage': assert.ok(near(damagePower(r), damagePower(b) * f, 1e-6), label + ' damage'); break;
          case 'radius': assert.ok(near(firstReach(r), firstReach(b) * f, 1e-6), label + ' radius'); break;
          case 'duration': {
            const bd = durations(b);
            const rd = durations(r);
            assert.ok(bd.length > 0 && bd.every((d, i) => d === 0 || near(rd[i], d * f, 1e-6)), label + ' duration ' + bd + ' -> ' + rd);
            break;
          }
          case 'healing': break;
          default: {
            const fallback = m.field === 'charges' ? 1 : 0;
            let want = Math.max(0, ((b[m.field] ?? fallback) + add) * mul);
            if (m.field === 'charges') want = Math.max(1, Math.round(want));
            assert.ok(near(r[m.field] ?? fallback, want, 1e-6), label + ' ' + m.field + ' ' + r[m.field] + ' != ' + want);
            assert.notEqual(r[m.field] ?? fallback, b[m.field] ?? fallback, label + ' ' + m.field + ' unchanged');
          }
        }
        break;
      }
      case 'addEffect': {
        const b = abilityOf(base, m.abilityId);
        const r = abilityOf(ranked, m.abilityId);
        assert.equal(r.effects.length, b.effects.length + 1, label + ' adds one effect');
        assert.deepEqual(r.effects[r.effects.length - 1], m.effect, label + ' appended effect');
        break;
      }
      case 'flag':
        assert.ok(ranked.flags.includes(m.flag), label + ' flag ' + m.flag);
        break;
      case 'passive':
        assert.ok(ranked.passives.includes(m.status), label + ' passive ' + m.status);
        break;
    }
  }
}

test('rog kit: nine abilities in seven slots, namespaced ids, complete presentation', () => {
  const ids = kitAbilityIds(KIT.def);
  assert.equal(KIT.abilities.length, 36);
  assert.deepEqual([...ids].sort(), KIT.abilities.filter(a=>ids.includes(a.id)).map((a) => a.id).sort(), 'loadout + chain cover exactly the kit');
  for (const slot of SLOT_KEYS) assert.ok(KIT.def.loadout[slot], 'slot ' + slot);
  for (const a of KIT.abilities.filter(a=>ids.includes(a.id))) {
    assert.ok(a.id.startsWith('rog.'), a.id);
    assert.notEqual(a.targeting, 'enemy', a.id + ': player kits aim by direction/ground/ally');
    assert.ok(a.recovery >= 0.15 && a.recovery <= 0.45, a.id + ' recovery ' + a.recovery);
    assert.ok(a.castTime >= 0 && a.castTime <= (a.tags?.includes('charged') ? 1 : 0.35), a.id + ' wind-up ' + a.castTime);
    assert.ok(a.icon && a.name && a.description.length > 20, a.id + ' presentation');
    assert.ok(a.school && a.feel && a.vfx && a.tags && a.tags.length > 0, a.id + ' metadata');
    if (a.targeting === 'ground') assert.ok(a.telegraph && typeof a.telegraph === 'object', a.id + ' ground abilities show a telegraph');
  }
  for (const s of KIT.statuses) assert.ok(s.id.startsWith('st.rog.'), s.id);
  assert.equal(KIT.perks.length, 4);
  for (const p of KIT.perks) {
    assert.ok(p.id.startsWith('perk.rog.') && p.name && p.description && p.mods.length > 0, p.id);
    for (const m of p.mods) if (m.kind === 'ability' || m.kind === 'addEffect') assert.ok(ids.includes(m.abilityId), p.id + ' targets ' + m.abilityId);
    assert.ok(getPerk(p.id)?.cls === KIT.def.key, p.id + ' registered for the class');
  }
  assert.equal(KIT.def.resourceName, 'Tally');
  const d = getAbility(KIT.def.loadout.dodge);
  assert.equal(d.charges, 2);
  assert.ok(d.cancelsRecovery && d.cancelsWindup && d.tags?.includes('dodge'));
  assert.ok(effectsOf(d).some((e) => e.type === 'dash' && e.iframes), 'dodge i-frames');
  const ult = getAbility(KIT.def.loadout.ult);
  assert.ok(ult.tags?.includes('ultimate') && (ult.tags.includes('burst') || ult.tags.includes('execute')));
});

test('rog kit: basic chain is three steps ending in the heaviest, most staggering hit', () => {
  const tier = { none: 0, small: 1, medium: 2, large: 3 } as const;
  const s1 = getAbility(KIT.def.loadout.basic);
  const s2 = getAbility(s1.comboNext!);
  const s3 = getAbility(s2.comboNext!);
  assert.ok(s1.comboWindow! > 0 && s2.comboWindow! > 0 && s3.comboNext === undefined);
  assert.ok(damagePower(s3) > damagePower(s2) && damagePower(s2) >= damagePower(s1));
  const stag = (a: AbilityDef): number => effectsOf(a).reduce((n, e) => n + (e.type === 'damage' ? e.stagger ?? 0 : 0), 0);
  assert.ok(stag(s3) > stag(s2));
  assert.ok(tier[s3.feel ?? 'none'] > tier[s1.feel ?? 'none']);
  for (const s of [s1, s2, s3]) assert.ok(s.tags?.includes('basic'));
});

test('rog kit: interrupt, several primers and detonators for the shared combo system', () => {
  const kit = kitAbilityIds(KIT.def).map(getAbility);
  const effs = kit.flatMap(effectsOf);
  assert.ok(effs.some((e) => e.type === 'interrupt'), 'interrupt');
  assert.ok(kit.filter((a) => effectsOf(a).some((e) => e.type === 'status' && isPrimerStatus(e.status))).length >= 2, 'primers');
  assert.ok(kit.filter((a) => effectsOf(a).some((e) => e.type === 'detonate')).length >= 2, 'detonators');
  for (const a of kit) {
    const tags = a.tags ?? [];
    if (effectsOf(a).some((e) => e.type === 'status' && isPrimerStatus(e.status))) assert.ok(tags.includes('primer'), a.id + ' primer tag');
    if (effectsOf(a).some((e) => e.type === 'detonate')) assert.ok(tags.includes('detonator') || tags.includes('ultimate'), a.id + ' detonator tag');
    if (effectsOf(a).some((e) => e.type === 'interrupt')) assert.ok(tags.includes('interrupt'), a.id + ' interrupt tag');
  }
});

test('rog kit: descriptions state the numbers the data uses', () => {
  const bad = KIT.abilities.flatMap(statedPowersMatch);
  assert.deepEqual(bad, []);
  for (const a of KIT.abilities) {
    const cost = /Costs (\d+) Tally/.exec(a.description);
    if (a.cost) assert.ok(cost && Number(cost[1]) === a.cost, a.id + ' states its cost');
    else assert.equal(cost, null, a.id + ' states a cost it does not have');
    const gain = /(?:Restores|Builds) (\d+) Tally/.exec(a.description);
    if (a.gain) assert.ok(gain && Number(gain[1]) === a.gain, a.id + ' states its gain');
    if (a.charges && a.charges > 1) assert.ok(a.description.includes(a.charges + ' charges'), a.id + ' states charges');
  }
});

test('rog names are original within the game: no ability, talent, status or perk name reused by another class', () => {
  const mine = new Set(KIT.abilities.map((a) => a.id));
  const others = allClasses().filter((c) => c.key !== KIT.def.key).flatMap((c) => kitAbilityIds(c).map((id) => getAbility(id).name));
  assert.equal(new Set(KIT.abilities.map((a) => a.name)).size, KIT.abilities.length, 'ability names are distinct within the kit');
  assert.ok(allAbilities().length > 0 && mine.size === 36);
  for (const a of KIT.abilities) assert.ok(!others.includes(a.name), 'ability name taken: ' + a.name);
  const otherTalents = allClasses().filter((c) => c.key !== KIT.def.key).flatMap((c) => c.talents.map((t) => t.name));
  for (const t of KIT.def.talents) assert.ok(!otherTalents.includes(t.name), 'talent name taken: ' + t.name);
  const myStatus = new Set(KIT.statuses.map((s) => s.id));
  const otherStatus = allStatuses().filter((s) => !myStatus.has(s.id)).map((s) => s.name);
  for (const s of KIT.statuses) assert.ok(!otherStatus.includes(s.name), 'status name taken: ' + s.name);
  const myPerks = new Set(KIT.perks.map((p) => p.id));
  for (const p of KIT.perks) assert.ok(!PERKS.some((o) => !myPerks.has(o.id) && o.name === p.name), 'perk name taken: ' + p.name);
  const otherNames = allClasses().filter((c) => c.key !== KIT.def.key).flatMap((c) => [c.name, c.resourceName, ...c.branchNames]);
  for (const n of [KIT.def.resourceName, ...KIT.def.branchNames]) assert.ok(!otherNames.includes(n), 'name taken: ' + n);
});

test('rog talents: 3 named branches x 4 tiers, stat nodes, capstones, a legal 20-point companion build', () => {
  const cls = KIT.def;
  assert.equal(cls.talents.length, 12);
  assert.equal(new Set(cls.branchNames).size, 3);
  let statNodes = 0;
  for (let b = 0; b < 3; b++) {
    const branch = cls.talents.filter((t) => t.branch === b).sort((x, y) => x.tier - y.tier);
    assert.deepEqual(branch.map((t) => t.tier), [0, 1, 2, 3]);
    let below = 0;
    for (const t of branch) {
      assert.ok(t.id.startsWith('rog.t.'), t.id);
      assert.ok(below >= 2 * t.tier, t.id + ' gate unreachable');
      below += t.maxRank;
      if (t.mods.every((m) => m.kind === 'stat')) {
        statNodes++;
        assert.equal(t.tier, 0, t.id + ' stat nodes sit at tier 0');
        assert.ok(t.maxRank >= 3 && t.maxRank <= 5);
      } else {
        assert.ok(t.tier > 0, t.id + ' tier 0 is the stat row');
      }
    }
    assert.equal(branch[3].maxRank, 1);
    assert.ok(branch[3].description.startsWith('Capstone'), branch[3].id);
  }
  assert.equal(statNodes, 3);
  const kinds = new Set(cls.talents.flatMap((t) => t.mods.map((m) => m.kind)));
  assert.ok(kinds.has('ability') && kinds.has('addEffect') && kinds.has('stat'));
  assert.ok(cls.talents.reduce((n, t) => n + t.maxRank, 0) > 20, 'more than 20 points of choices');
  assert.equal(KIT.companionBuild.length, 20);
  const talents: Record<string, number> = {};
  for (const id of KIT.companionBuild) {
    const ok = checkAllocate(cls, talents, 20, id);
    assert.ok(ok.ok, id + ': ' + ok.reason);
    talents[id] = (talents[id] ?? 0) + 1;
  }
});

test('rog talents: every node changes exactly what it claims at max rank', () => {
  for (const t of KIT.def.talents) checkMods(t.id, t.mods, t.maxRank, specFor({ talents: { [t.id]: t.maxRank } }));
});

test('rog perks: each of the four rewrites this kit as described', () => {
  for (const p of KIT.perks) checkMods(p.id, p.mods, 1, specFor({ perks: [p.id] }));
});

// ───────── Rogue: behaviour in the real simulation ─────────

/** rogue at (22, 20) facing +z toward a dummy at (22, 22); the dummy faces the rogue unless told otherwise */
function duel(o: SpecOpts = {}, dummyYaw = Math.PI): { world: IWorld; events: SimEvent[]; rog: Entity; d: Entity } {
  const { world, events } = arena();
  const rog = spawn(world, 22, 20, o);
  rog.resource = 0;
  const d = dummyAt(world, 22, 22, dummyYaw);
  return { world, events, rog, d };
}
function settleOn(o: SpecOpts, tally: number, dummyYaw = Math.PI, prep?: (w: IWorld, rog: Entity, d: Entity) => void): { dmg: number; left: number; rog: Entity; world: IWorld; d: Entity } {
  const { world, events, rog, d } = duel(o, dummyYaw);
  rog.resource = tally;
  if (prep) prep(world, rog, d);
  use(world, rog, 'rog.settle', d);
  step(world, 0.5);
  const dmg = hits(events, rog.id, 'rog.settle', d.id).reduce((n, ev) => n + ev.amount, 0);
  return { dmg, left: rog.resource, rog, world, d };
}

test('Rogue: the basic chain advances on hold, builds Tally (10 + 10 + 15) and the twist adds Venom', () => {
  const { world, events, rog, d } = duel();
  rog.stats.resourceRegen = 0;
  rog.baseStats.resourceRegen = 0;
  step(world, 1.2, () => {
    rog.intent.aimYaw = 0;
    rog.intent.use.push('rog.jab1');
  });
  const order = events.filter((ev): ev is SimEventOf<'abilityRelease'> => ev.type === 'abilityRelease' && ev.id === rog.id).map((ev) => ev.abilityId);
  assert.deepEqual(order.slice(0, 3), ['rog.jab1', 'rog.jab2', 'rog.jab3']);
  const p = rog.stats.power;
  assert.ok(near(hits(events, rog.id, 'rog.jab1', d.id)[0].amount, 0.16 * p));
  assert.ok(near(hits(events, rog.id, 'rog.jab2', d.id)[0].amount, 0.18 * p));
  assert.ok(near(hits(events, rog.id, 'rog.jab3', d.id)[0].amount, 0.32 * p));
  assert.ok(has(world, d, ST_VENOM), 'Venom applied');
  assert.ok(rog.resource >= 35, 'tally built: ' + rog.resource);
});

test('Rogue: Venom stacks to 5 and ticks 3% power per stack every second', () => {
  const { world, events, rog, d } = duel();
  world.applyStatus(d, ST_VENOM, { srcId: rog.id, stacks: 9 });
  assert.equal(world.getStatus(d, ST_VENOM)?.stacks, 5, 'capped at 5');
  step(world, 2.05);
  const ticks = events.filter((ev): ev is SimEventOf<'damage'> => ev.type === 'damage' && ev.dot === true && ev.targetId === d.id);
  assert.equal(ticks.length, 2);
  for (const t of ticks) assert.ok(near(t.amount, 0.03 * 5 * rog.stats.power));
});

test('Rogue: Settle the Tally scales with notches spent and only spends whole notches', () => {
  const p = specFor({ noCrit: true }).stats.power;
  const two = settleOn({}, 40);
  assert.ok(near(two.dmg, 0.3 * 2 * p), '2 notches ' + two.dmg);
  const five = settleOn({}, 100);
  assert.ok(near(five.dmg, 0.3 * 5 * p), '5 notches ' + five.dmg);
  assert.ok(five.left < 2, 'spent everything');
  assert.equal(five.rog.custom.rogLastNotches, 5);
  const three = settleOn({}, 70);
  assert.ok(near(three.dmg, 0.3 * 3 * p), '3 notches ' + three.dmg);
  assert.ok(three.left >= 10 && three.left < 12, 'the odd 10 Tally stays: ' + three.left);
  const { world, rog } = duel();
  rog.resource = 39;
  assert.equal(world.canUse(rog, 'rog.settle'), 'cost', 'needs 2 notches');
});

test('Rogue: Settle the Tally hits harder from behind, against a stunned foe, while Veiled and per Venom stack', () => {
  const p = specFor({ noCrit: true }).stats.power;
  const front = settleOn({}, 100, Math.PI).dmg;
  assert.ok(near(settleOn({}, 100, 0).dmg, front * 1.25), 'from behind +25%');
  assert.ok(near(settleOn({}, 100, Math.PI, (w, r, d) => void w.applyStatus(d, ST_DAZED, { srcId: r.id })).dmg, front * 1.25), 'stunned +25%');
  const veiled = settleOn({}, 100, Math.PI, (w, r) => void w.applyStatus(r, ST_VEIL, { srcId: r.id }));
  assert.ok(near(veiled.dmg, front * 1.25), 'Veiled counts as behind');
  assert.ok(!veiled.world.hasStatus(veiled.rog, ST_VEIL), 'the veil is spent');
  const venom = settleOn({}, 100, Math.PI, (w, r, d) => void w.applyStatus(d, ST_VENOM, { srcId: r.id, stacks: 5 })).dmg;
  assert.ok(near(venom, front * 1.25), 'five Venom stacks +25%');
  assert.ok(near(front, 1.5 * p));
});

test('Rogue: Turncloak darts to the target, comes up behind it, detonates its primer and adds 2 Venom', () => {
  const { world, events } = arena();
  const rog = spawn(world, 22, 10);
  rog.resource = 0;
  const d = dummyAt(world, 22, 20, Math.PI); // facing the rogue
  world.applyStatus(d, 'st.marked', { srcId: rog.id });
  use(world, rog, 'rog.turncloak', d);
  assert.ok(rog.invulnerable, 'untouchable while darting');
  step(world, 0.4);
  assert.ok(rog.pos.z > d.pos.z, 'ended behind the target: z ' + rog.pos.z.toFixed(2));
  assert.ok(isBehind(rog, d), 'behind its facing');
  assert.ok(Math.abs(Math.cos(rog.yaw) - Math.cos(yawTo(rog.pos, d.pos))) < 0.05, 'facing the target');
  assert.ok(events.some((ev) => ev.type === 'combo' && ev.srcId === rog.id && ev.primer === 'mark'));
  const p = rog.stats.power;
  const amounts = hits(events, rog.id, 'rog.turncloak', d.id).map((ev) => Math.round(ev.amount)).sort((a, b) => a - b);
  assert.deepEqual(amounts, [Math.round(0.45 * p), Math.round(0.8 * p)]);
  assert.equal(world.getStatus(d, ST_VENOM)?.stacks, 2);
  assert.ok(rog.resource >= 20, 'builds a notch');
});

test('Rogue: Shinsplitter interrupts a cast, stuns for 1 s and Cracks the target', () => {
  const { world, events } = arena();
  const rog = spawn(world, 22, 20);
  rog.resource = 0;
  const caster = world.spawnEnemy(CASTER, { x: 22, z: 22 }, { inCombat: true, yaw: Math.PI });
  assert.ok(world.tryUseAbility(caster, CAST_ID));
  step(world, 0.3);
  use(world, rog, 'rog.kick', caster);
  assert.ok(events.some((ev) => ev.type === 'interrupted' && ev.id === caster.id && ev.byId === rog.id));
  assert.ok(caster.stunned && has(world, caster, ST_DAZED) && has(world, caster, 'st.sundered'));
  assert.ok(near(hits(events, rog.id, 'rog.kick', caster.id)[0].amount, 0.35 * rog.stats.power));
  assert.ok(rog.resource >= 20);
  step(world, 1.1);
  assert.ok(!caster.stunned, 'the stun is short');
});

test('Rogue: Gutter Smoke Chokes and Marks enemies inside the cloud for 6 s', () => {
  const { world, rog } = duel();
  const inside = dummyAt(world, 23, 27);
  const outside = dummyAt(world, 30, 27);
  use(world, rog, 'rog.smoke', null, { x: 22, z: 27 });
  step(world, 0.7);
  assert.ok(has(world, inside, ST_CHOKED) && has(world, inside, 'st.marked'));
  assert.ok(near(inside.stats.damageDealtMult, 0.8), 'deals 20% less damage');
  assert.ok(!has(world, outside, ST_CHOKED) && !has(world, outside, 'st.marked'));
  step(world, 6.6);
  assert.ok(!has(world, inside, ST_CHOKED), 'the cloud has cleared');
});

test('Rogue: Call In Every Debt detonates, fills the Tally, then lands 9 venomous strikes', () => {
  const { world, events, rog, d } = duel();
  world.applyStatus(d, 'st.sundered', { srcId: rog.id });
  use(world, rog, 'rog.ult', d);
  step(world, 0.25);
  assert.ok(events.some((ev) => ev.type === 'combo' && ev.srcId === rog.id && ev.primer === 'sunder'));
  assert.ok(rog.resource >= 99, 'Tally filled: ' + rog.resource);
  step(world, 2.2);
  const strikes = hits(events, rog.id, 'rog.ult', d.id);
  assert.equal(strikes.length, 10, 'detonation + 9 strikes');
  assert.equal(world.getStatus(d, ST_VENOM)?.stacks, 5);
});

test('Rogue: Fade Roll is untouchable, sheds half the threat, Veils, 2 charges', () => {
  const { world, rog, d } = duel();
  d.threat[rog.id] = 100;
  rog.intent.move = { x: -1, z: 0 };
  use(world, rog, 'rog.roll', null);
  rog.intent.move = { x: 0, z: 0 };
  assert.ok(rog.invulnerable);
  assert.equal(d.threat[rog.id], 50);
  assert.ok(has(world, rog, ST_VEIL));
  step(world, 0.3);
  assert.ok(Math.abs(rog.pos.x - 17) < 0.3, 'rolled 5 m: ' + rog.pos.x.toFixed(2));
  assert.ok(world.tryUseAbility(rog, 'rog.roll'));
  step(world, 0.3);
  assert.equal(world.canUse(rog, 'rog.roll'), 'cooldown');
});

test('Rogue talents in play: Ambusher, Full Payout, Burst Veins, Double Coating, Ghostwalk', () => {
  const p = specFor({ noCrit: true }).stats.power;
  assert.ok(near(settleOn({ talents: { 'rog.t.ambush': 1 } }, 100, 0).dmg, 1.5 * p * 1.5), 'Ambusher: +50% from behind');
  const payout = settleOn({ talents: { 'rog.t.payout': 1 } }, 100);
  assert.ok(payout.left >= 40 && payout.left < 42, 'Full Payout refunds 2 notches: ' + payout.left);
  assert.ok(settleOn({ talents: { 'rog.t.payout': 1 } }, 80).left < 2, 'only at 5 notches');
  {
    const { world, events, rog, d } = duel({ talents: { 'rog.t.rupture': 1 } });
    rog.resource = 40;
    world.applyStatus(d, ST_VENOM, { srcId: rog.id, stacks: 4 });
    use(world, rog, 'rog.settle', d);
    step(world, 0.5);
    const amounts = hits(events, rog.id, 'rog.settle', d.id).map((ev) => Math.round(ev.amount)).sort((a, b) => a - b);
    assert.deepEqual(amounts, [Math.round(0.25 * 4 * p), Math.round(0.3 * 2 * p * (1 + 0.05 * 4))].sort((a, b) => a - b), 'burst unscaled by notches');
  }
  {
    const { world, rog, d } = duel({ talents: { 'rog.t.coating': 1 } });
    use(world, rog, 'rog.jab3', d);
    step(world, 0.3);
    assert.equal(world.getStatus(d, ST_VENOM)?.stacks, 2);
  }
  {
    const { world, rog } = duel({ talents: { 'rog.t.ghost': 1 } });
    const start = { x: rog.pos.x, z: rog.pos.z };
    rog.intent.move = { x: -1, z: 0 };
    use(world, rog, 'rog.roll', null);
    rog.intent.move = { x: 0, z: 0 };
    const z = world.zones.find((zz) => zz.abilityId === 'rog.roll');
    assert.ok(z && vdist(z.shape.pos, start) < 0.1, 'smoke left where the roll began');
  }
});

test('Rogue: sustained single-target damage on a dummy sits in the damage band (starter gear, scripted rotation)', () => {
  const { world, events } = arena(44, 44, 7);
  const rog = spawn(world, 22, 20, { noCrit: false });
  const d = dummyAt(world, 22, 22, Math.PI); // facing the rogue: no free positional bonus
  const plan: { id: string; when?: () => boolean }[] = [
    { id: 'rog.ult' },
    { id: 'rog.settle', when: () => rog.resource >= 80 },
    { id: 'rog.turncloak' },
    { id: 'rog.smoke' },
    { id: 'rog.kick' },
  ];
  const SECONDS = 60;
  step(world, SECONDS, () => {
    const yaw = yawTo(rog.pos, d.pos);
    rog.intent.aimYaw = yaw;
    let waiting = false;
    for (const s of plan) {
      if (s.when && !s.when()) continue;
      const c = world.canUse(rog, s.id);
      if (c === 'ok' && world.tryUseAbility(rog, s.id, { yaw, point: { x: d.pos.x, z: d.pos.z }, targetId: d.id })) return;
      if (c === 'busy') waiting = true;
    }
    if (!waiting) rog.intent.use.push('rog.jab1');
  });
  const total = events.reduce((n, ev) => n + (ev.type === 'damage' && ev.srcId === rog.id && ev.targetId === d.id ? ev.amount : 0), 0);
  const dps = total / SECONDS;
  const settles = events.filter((ev) => ev.type === 'abilityRelease' && ev.abilityId === 'rog.settle').length;
  const by: Record<string, number> = {};
  for (const ev of events) if (ev.type === 'damage' && ev.srcId === rog.id && ev.targetId === d.id) by[ev.dot ? 'dot' : ev.abilityId ?? '?'] = (by[ev.dot ? 'dot' : ev.abilityId ?? '?'] ?? 0) + ev.amount / SECONDS;
  for (const k in by) by[k] = Math.round(by[k]);
  console.log('  rogue dps ' + dps.toFixed(1) + ' (damage baseline 120) settles ' + settles + ' by source ' + JSON.stringify(by) + ' behind ' + isBehind(rog, d));
  assert.ok(dps >= 96 && dps <= 144, 'rogue dps ' + dps.toFixed(1));
  assert.ok(settles >= 7, 'finishers every few seconds, got ' + settles);
});

// ───────── AI: the companion / autoplay brains play the kit without knowing its ids ─────────

test('Rogue AI: the kit classifies as a melee kit with a gap closer, interrupt, primers and an ultimate', () => {
  const { world } = arena();
  const rog = spawn(world, 22, 6, { isPlayer: false });
  const k = analyzeKit(rog);
  assert.ok(!k.ranged && k.fightRange < 3, 'melee, fight range ' + k.fightRange);
  assert.equal(k.basic?.id, 'rog.jab1');
  assert.equal(k.dodge?.id, 'rog.roll');
  assert.equal(k.ult?.id, 'rog.ult');
  assert.deepEqual(k.interrupts.map((x) => x.id), ['rog.kick']);
  assert.deepEqual(k.mobility.map((x) => x.id), ['rog.turncloak']);
  assert.deepEqual(k.primers.map((x) => x.id).sort(), ['rog.kick', 'rog.smoke']);
  const fin = k.damage.find((x) => x.id === 'rog.settle');
  assert.ok(fin && !fin.detonator && !fin.mobility, 'the finisher is a plain damage ability: the rotation spends it whenever it is ready and paid for');
});

test('Rogue AI: a companion rogue closes in, spends its Tally and uses its whole kit on a mixed pack', () => {
  const { world, events } = arena(50, 50, 11);
  const tank = spawnTank(world, 25, 20);
  const rog = world.spawnPartyMember(specFor({ isPlayer: false }), { x: 25, z: 12 }, 0);
  rog.brain = createCompanionBrain('dps');
  const pack = [
    world.spawnEnemy('mob.ember.crusher', { x: 25, z: 34 }, { packId: 7, hpMult: 3 }),
    world.spawnEnemy('mob.ember.thrall', { x: 22, z: 35 }, { packId: 7, hpMult: 3 }),
    world.spawnEnemy('mob.ember.thrall', { x: 28, z: 35 }, { packId: 7, hpMult: 3 }),
    world.spawnEnemy('mob.ember.acolyte', { x: 25, z: 40 }, { packId: 7, hpMult: 3 }),
  ];
  world.alertPack(pack[0], tank.id);
  const n = Math.round(120 / SIM_DT);
  let t = 0;
  for (let i = 0; i < n && pack.some((e) => e.alive); i++) {
    world.step(SIM_DT);
    t += SIM_DT;
  }
  const used = new Set(events.filter((ev): ev is SimEventOf<'abilityRelease'> => ev.type === 'abilityRelease' && ev.id === rog.id).map((ev) => ev.abilityId));
  const interrupts = events.filter((ev) => ev.type === 'interrupted' && ev.byId === rog.id).length;
  console.log('  rogue companion: ' + t.toFixed(1) + ' s, used ' + [...used].sort().join(' ') + ', interrupts ' + interrupts + ', deaths ' + rog.meters.deaths);
  assert.ok(pack.every((e) => !e.alive), 'pack cleared');
  for (const id of ['rog.jab1', 'rog.jab3', 'rog.settle', 'rog.turncloak', 'rog.smoke', 'rog.ult']) assert.ok(used.has(id), 'used ' + id);
  assert.equal(rog.meters.deaths, 0);
});

test('Rogue AI: a companion rogue kicks casters out of their casts', () => {
  const { world, events } = arena(50, 50, 5);
  const tank = spawnTank(world, 25, 20);
  const rog = world.spawnPartyMember(specFor({ isPlayer: false }), { x: 25, z: 12 }, 0);
  rog.brain = createCompanionBrain('dps');
  const pack = [
    world.spawnEnemy('mob.ember.acolyte', { x: 21, z: 34 }, { packId: 8, hpMult: 4 }),
    world.spawnEnemy('mob.tide.chanter', { x: 29, z: 34 }, { packId: 8, hpMult: 4 }),
    world.spawnEnemy('mob.ember.slinger', { x: 25, z: 38 }, { packId: 8, hpMult: 4 }),
  ];
  world.alertPack(pack[0], tank.id);
  const n = Math.round(120 / SIM_DT);
  for (let i = 0; i < n && pack.some((e) => e.alive); i++) world.step(SIM_DT);
  const interrupts = events.filter((ev) => ev.type === 'interrupted' && ev.byId === rog.id).length;
  console.log('  rogue vs casters: interrupts ' + interrupts);
  assert.ok(pack.every((e) => !e.alive), 'casters killed');
  assert.ok(interrupts >= 1, 'interrupted at least once');
});

test('Rogue AI: autoplay rogue clears a pack alone without dying', () => {
  const { world, events } = arena(50, 50, 6);
  const rog = world.spawnPartyMember(specFor({ isPlayer: true }), { x: 25, z: 12 }, 0);
  rog.brain = createAutoplayBrain('dps', () => null);
  const pack = [
    world.spawnEnemy('mob.ember.thrall', { x: 22, z: 30 }, { packId: 9 }),
    world.spawnEnemy('mob.ember.thrall', { x: 28, z: 30 }, { packId: 9 }),
    world.spawnEnemy('mob.ember.acolyte', { x: 25, z: 36 }, { packId: 9 }),
  ];
  const n = Math.round(90 / SIM_DT);
  for (let i = 0; i < n && pack.some((e) => e.alive); i++) world.step(SIM_DT);
  const used = new Set(events.filter((ev): ev is SimEventOf<'abilityRelease'> => ev.type === 'abilityRelease' && ev.id === rog.id).map((ev) => ev.abilityId));
  console.log('  rogue autoplay: used ' + [...used].sort().join(' '));
  assert.ok(pack.every((e) => !e.alive) && rog.alive && rog.meters.deaths === 0);
  assert.ok(used.has('rog.settle') && used.has('rog.turncloak'));
});

function spawnTank(world: IWorld, x: number, z: number): Entity {
  const spec = meta.buildMemberSpec(newProfile(), 'tank', { isPlayer: false });
  const e = world.spawnPartyMember(spec, { x, z }, 0);
  e.brain = createCompanionBrain('tank');
  return e;
}
