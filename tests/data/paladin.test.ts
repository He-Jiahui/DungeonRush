/**
 * Paladin kit: every button does what its description says in the real simulation, the shared combo system sees its
 * primer and detonator, each talent and gear perk changes what it claims, the companion build is legal, damage and
 * self-sustain land in the tank band, and the AI companion / autoplay brains can tank with it without ids.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getAbility, hasAbility, hasStatusDef, registerAbilities } from '../../src/core/registry';
import { applyStatMods } from '../../src/core/stats';
import { GEAR_SLOTS, SIM_DT, SLOT_KEYS } from '../../src/core/types';
import type { AbilityDef, ClassKit, ClassPerk, EffectDef, Entity, IWorld, PartyMemberSpec, RunState, SimEvent, SlotKey, StatMod, TalentMod } from '../../src/core/types';
import { createWorld, registerSimContent, ST_STAGGERED, ST_TAUNTED } from '../../src/sim';
import { makeTestLayout, makeTestMemberSpec, registerTestDummy, TEST_DUMMY_ID } from '../../src/sim/testing';
import {
  CLASS_DEFS, PLAYER_ABILITIES, PLAYER_STATUSES, PERKS, STARTER_BASES, STARTER_ILVL, getItemBase, makeItem, registerClassContent, registerClassKit,
} from '../../src/data';
import { checkAllocate, kitAbilityIds, levelStats, resolveAbility } from '../../src/meta/progression';
import { createAutoplayBrain, createCompanionBrain, registerAi } from '../../src/ai';
import { meta, newProfile } from '../../src/meta';
import { PALADIN_KIT } from '../../src/data/paladin';

const KIT: ClassKit = PALADIN_KIT;
const CASTER = 'mob.test.pal_caster';
const LONG_CAST = 'test.pal.longcast';
const BAG = 'mob.test.pal_bag';

/** sim + founding content + this kit; safe when installContent() already registered the kit */
function install(): void {
  if (!hasStatusDef(ST_STAGGERED)) registerSimContent();
  registerClassContent();
  registerClassKit(KIT);
  registerAi();
  registerTestDummy();
  registerTestDummy(BAG, { stats: { maxHp: 1e8, power: 0, crit: 0, poise: 0 }, radius: 0.6 });
  if (!hasAbility(LONG_CAST)) {
    registerAbilities([{
      id: LONG_CAST, name: 'Long Cast', description: 'test cast', cooldown: 0, castTime: 3, recovery: 0.2, range: 30,
      targeting: 'direction', interruptible: true, effects: [],
    }]);
  }
  registerTestDummy(CASTER, { stats: { maxHp: 1e6, power: 10, crit: 0, poise: 0 }, abilities: [LONG_CAST] });
}
install();

type Ranked = { mod: TalentMod; rank: number };

/** a level-1 spawn spec built straight from the kit (talents / perks / starter gear optional, crit off by default) */
function specOf(opts: { talents?: Record<string, number>; perks?: ClassPerk[]; gear?: boolean; crit?: number; isPlayer?: boolean; level?: number } = {}): PartyMemberSpec {
  const cls = KIT.def;
  const mods: Ranked[] = [];
  for (const t of cls.talents) {
    const rank = opts.talents?.[t.id] ?? 0;
    if (rank > 0) for (const mod of t.mods) mods.push({ mod, rank });
  }
  for (const p of opts.perks ?? []) for (const mod of p.mods) mods.push({ mod, rank: 1 });
  const statMods: StatMod[] = [];
  if (opts.gear) {
    for (const slot of GEAR_SLOTS) {
      const base = getItemBase(STARTER_BASES[cls.role][slot]);
      if (base) statMods.push(...makeItem('t-' + slot, base, 'common', STARTER_ILVL).stats);
    }
  }
  for (const { mod, rank } of mods) {
    if (mod.kind !== 'stat') continue;
    if (mod.mod.add !== undefined) statMods.push({ stat: mod.mod.stat, add: mod.mod.add * rank });
    if (mod.mod.mul !== undefined) statMods.push({ stat: mod.mod.stat, mul: Math.pow(mod.mod.mul, rank) });
  }
  const stats = applyStatMods(levelStats(cls, opts.level ?? 1), statMods);
  stats.crit = opts.crit ?? 0;
  const flags: string[] = [];
  const passives = [...(cls.passives ?? [])];
  for (const { mod } of mods) {
    if (mod.kind === 'flag' && !flags.includes(mod.flag)) flags.push(mod.flag);
    if (mod.kind === 'passive' && !passives.includes(mod.status)) passives.push(mod.status);
  }
  const loadout: Partial<Record<SlotKey, string>> = {};
  for (const s of SLOT_KEYS) loadout[s] = cls.loadout[s];
  return {
    classId: cls.id, classKey: cls.key, role: cls.role, name: cls.name, isPlayer: opts.isPlayer ?? true, stats,
    abilities: kitAbilityIds(cls).map((id) => resolveAbility(id, mods)), loadout, visual: cls.visual, flags, passives,
  };
}

function rankedOf(talents: Record<string, number>): Ranked[] {
  const out: Ranked[] = [];
  for (const t of KIT.def.talents) for (const mod of t.mods) if ((talents[t.id] ?? 0) > 0) out.push({ mod, rank: talents[t.id] });
  return out;
}
const resolved = (id: string, talents: Record<string, number> = {}): AbilityDef => resolveAbility(id, rankedOf(talents));
const withPerk = (id: string, perk: ClassPerk): AbilityDef => resolveAbility(id, perk.mods.map((mod) => ({ mod, rank: 1 })));

interface Sandbox { world: IWorld; events: SimEvent[] }
function sandbox(seed = 1, size = 40): Sandbox {
  const world = createWorld({ layout: makeTestLayout(size, size), seed });
  const events: SimEvent[] = [];
  world.onEvent((ev) => events.push(ev));
  return { world, events };
}
function step(world: IWorld, seconds: number, each?: () => void): void {
  const n = Math.round(seconds / SIM_DT);
  for (let i = 0; i < n; i++) {
    each?.();
    world.step(SIM_DT);
    world.drainEvents();
  }
}
const ofType = <T extends SimEvent['type']>(events: SimEvent[], type: T): Extract<SimEvent, { type: T }>[] =>
  events.filter((e): e is Extract<SimEvent, { type: T }> => e.type === type);
const near = (a: number, b: number, tol = 1.5): boolean => Math.abs(a - b) <= tol;
const yawTo = (a: Entity, b: Entity): number => Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z);
function use(world: IWorld, e: Entity, id: string, target?: Entity): boolean {
  return world.tryUseAbility(e, id, target ? { yaw: yawTo(e, target), point: { x: target.pos.x, z: target.pos.z }, targetId: target.id } : undefined);
}
/** a plain ally (no abilities) that only stands there */
function ally(world: IWorld, x: number, z: number, maxHp = 2000): Entity {
  const s = makeTestMemberSpec('dps', { name: 'Ally' });
  s.stats.maxHp = maxHp;
  return world.spawnPartyMember(s, { x, z }, 0);
}
function effectsDeep(list: readonly EffectDef[] | undefined, out: EffectDef[] = []): EffectDef[] {
  for (const e of list ?? []) {
    out.push(e);
    if (e.type === 'damage') effectsDeep(e.onHit, out);
    if (e.type === 'projectile') { effectsDeep(e.onHit, out); effectsDeep(e.onExpire, out); }
    if (e.type === 'zone') effectsDeep(e.onTick, out);
    if (e.type === 'dash') effectsDeep(e.onArrive, out);
    if (e.type === 'detonate') effectsDeep(e.bonus, out);
  }
  return out;
}
const kitDefs = (): AbilityDef[] => kitAbilityIds(KIT.def).map(getAbility);

// ───────────── data shape ─────────────

test('paladin: kit shape, namespaces, presentation hooks and original names', () => {
  const cls = KIT.def;
  assert.equal(cls.key, 'paladin');
  assert.equal(cls.id, 'class.paladin');
  assert.equal(cls.role, 'tank');
  assert.equal(KIT.abilities.length, 36);
  assert.deepEqual(kitAbilityIds(cls).sort(), KIT.abilities.slice(0,9).map((a) => a.id).sort());
  for (const a of KIT.abilities.slice(0,9)) {
    assert.ok(a.id.startsWith('pal.'), a.id);
    assert.ok(a.school && a.feel && a.vfx && a.icon && a.tags && a.tags.length > 0, a.id + ' presentation');
    assert.ok(a.description.length > 20 && /\d/.test(a.description), a.id + ' description states numbers');
    assert.notEqual(a.targeting, 'enemy', a.id);
    assert.ok(a.recovery >= 0.15 && a.recovery <= 0.45, a.id + ' recovery');
    const heals = effectsDeep(a.effects).some((e) => e.type === 'heal' || e.type === 'revive');
    assert.ok(a.castTime <= (heals ? 0.8 : 0.35), a.id + ' wind-up');
  }
  for (const s of KIT.statuses) assert.ok(s.id.startsWith('st.pal.'), s.id);
  for (const t of cls.talents) assert.ok(t.id.startsWith('pal.t.'), t.id);
  assert.equal(KIT.perks.length, 4);
  for (const p of KIT.perks) assert.ok(p.id.startsWith('perk.pal.') && p.mods.length > 0, p.id);
  const s1 = getAbility(cls.loadout.basic);
  const s2 = getAbility(s1.comboNext!);
  const s3 = getAbility(s2.comboNext!);
  assert.equal(s3.comboNext, undefined);
  for (const s of [s1, s2, s3]) assert.ok(s.tags?.includes('basic'));
  const dodge = getAbility(cls.loadout.dodge);
  assert.equal(dodge.charges, 2);
  assert.ok(dodge.cancelsRecovery && dodge.cancelsWindup);
  assert.ok(dodge.effects.some((e) => e.type === 'dash' && e.iframes));
  assert.ok(getAbility(cls.loadout.ult).tags?.includes('ultimate'));
  // stats in Holdfast's band: same threat multiplier, a little less health and armor
  const hold = CLASS_DEFS.find((c) => c.key === 'tank')!.baseStats;
  assert.equal(cls.baseStats.threatMult, hold.threatMult);
  assert.ok(cls.baseStats.maxHp <= hold.maxHp && cls.baseStats.maxHp >= hold.maxHp * 0.9);
  assert.ok(cls.baseStats.armor <= hold.armor && cls.baseStats.armor >= hold.armor - 0.03);
  const mine = new Set([
    cls.name, cls.resourceName, ...KIT.abilities.map((a) => a.name), ...cls.talents.map((t) => t.name), ...KIT.statuses.map((s) => s.name), ...KIT.perks.map((p) => p.name),
  ]);
  const others = CLASS_DEFS.filter((c) => c.key !== cls.key);
  const theirs = new Set([
    ...others.flatMap((c) => [c.name, c.resourceName, ...c.talents.map((t) => t.name), ...c.branchNames]),
    ...PLAYER_ABILITIES.filter((a) => !a.id.startsWith('pal.')).map((a) => a.name),
    ...PLAYER_STATUSES.map((s) => s.name), ...PERKS.filter((p) => !p.id.startsWith('perk.pal.')).map((p) => p.name),
  ]);
  for (const n of mine) assert.ok(!theirs.has(n), 'name already used by another class: ' + n);
  for (const b of cls.branchNames) assert.ok(!theirs.has(b), 'branch name already used: ' + b);
});

test('paladin: combo, interrupt, taunt and mitigation hooks are visible in the effect structure the AI reads', () => {
  const defs = kitDefs();
  const all = defs.flatMap((a) => effectsDeep(a.effects));
  assert.ok(all.some((e) => e.type === 'status' && e.status === 'st.sundered'), 'primer');
  assert.ok(all.some((e) => e.type === 'detonate'), 'detonator');
  assert.ok(all.some((e) => e.type === 'interrupt'), 'interrupt');
  // the AoE taunt the tank AI looks for: a top-level taunt circle around the caster (not on the ultimate)
  const stand = getAbility(KIT.def.loadout.a2);
  assert.ok(stand.effects.some((e) => e.type === 'taunt' && e.shape.kind === 'circle' && (e.shape.at ?? 'self') === 'self'));
  // a single-target ranged taunt that reaches a far enemy
  const writ = getAbility(KIT.def.loadout.a1);
  const proj = writ.effects.find((e) => e.type === 'projectile');
  assert.ok(proj && proj.type === 'projectile' && proj.range >= 15 && (proj.onHit ?? []).some((e) => e.type === 'taunt' && e.shape.kind === 'target'));
  // mitigation: a 'defensive' ability with a damage-taken reduction
  assert.ok(defs.some((a) => a.tags?.includes('defensive') && effectsDeep(a.effects).some((e) => e.type === 'status' && (getStatusMods(e.status)).some((m) => m.stat === 'damageTakenMult' && (m.mul ?? 1) < 1))));
});
function getStatusMods(id: string): StatMod[] {
  return KIT.statuses.find((s) => s.id === id)?.mods ?? [];
}

test('paladin: talent tree is 3 x 4 with stat nodes, capstones and satisfiable gates; companion build spends 20 points legally', () => {
  const cls = KIT.def;
  assert.equal(cls.talents.length, 12);
  for (let b = 0; b < 3; b++) {
    const branch = cls.talents.filter((t) => t.branch === b).sort((x, y) => x.tier - y.tier);
    assert.deepEqual(branch.map((t) => t.tier), [0, 1, 2, 3]);
    assert.ok(branch[0].mods.every((m) => m.kind === 'stat') && branch[0].maxRank >= 3 && branch[0].maxRank <= 5, branch[0].id);
    assert.equal(branch[3].maxRank, 1);
    assert.ok(branch[3].description.startsWith('Capstone'), branch[3].id);
    let below = 0;
    for (const t of branch) {
      assert.ok(below >= 2 * t.tier, t.id + ' gate');
      below += t.maxRank;
    }
  }
  assert.ok(cls.talents.reduce((n, t) => n + t.maxRank, 0) > 20);
  assert.equal(KIT.companionBuild.length, 20);
  const talents: Record<string, number> = {};
  for (const id of KIT.companionBuild) {
    const r = checkAllocate(cls, talents, 20, id);
    assert.ok(r.ok, id + ': ' + r.reason);
    talents[id] = (talents[id] ?? 0) + 1;
  }
});

// ───────────── abilities in the sim ─────────────

function palAt(world: IWorld, x: number, z: number, opts: Parameters<typeof specOf>[0] = {}): Entity {
  const e = world.spawnPartyMember(specOf(opts), { x, z }, 0);
  e.resource = 100;
  return e;
}
const stacks = (world: IWorld, e: Entity, id: string): number => world.getStatus(e, id)?.stacks ?? 0;

test('paladin: the hammer chain advances 1 → 2 → 3 with the stated damage, stacks Ringing Guard to 3 and the knell heals per enemy hit', () => {
  const { world, events } = sandbox(2);
  const p = palAt(world, 20, 20);
  const a = world.spawnEnemy(BAG, { x: 19.6, z: 22 }, { inCombat: true });
  world.spawnEnemy(BAG, { x: 21.2, z: 22 }, { inCombat: true });
  p.hp = 600;
  p.resource = 0;
  const power = p.stats.power;
  step(world, 2.2, () => {
    p.intent.aimYaw = 0;
    p.intent.use.push(KIT.def.loadout.basic);
  });
  const rel = ofType(events, 'abilityRelease').filter((e) => e.id === p.id).map((e) => e.abilityId);
  assert.deepEqual(rel.slice(0, 3), ['pal.toll1', 'pal.toll2', 'pal.toll3']);
  const dmg = (id: string): number => ofType(events, 'damage').find((e) => e.srcId === p.id && e.targetId === a.id && e.abilityId === id)!.amount;
  assert.ok(near(dmg('pal.toll1'), 0.12 * power), 'step 1 ' + dmg('pal.toll1'));
  assert.ok(near(dmg('pal.toll2'), 0.14 * power), 'step 2');
  assert.ok(near(dmg('pal.toll3'), 0.25 * power), 'finisher');
  assert.equal(stacks(world, p, 'st.pal.guard'), 3, 'Ringing Guard capped at 3');
  assert.ok(near(p.stats.damageTakenMult, 0.96 ** 3, 1e-6), 'takes 4% less per stack');
  const knell = ofType(events, 'heal').filter((e) => e.abilityId === 'pal.toll3' && e.targetId === p.id);
  assert.ok(knell.length >= 2, 'one heal per enemy hit');
  assert.ok(near(knell[0].amount, 0.015 * p.stats.maxHp), 'heal ' + knell[0].amount);
  assert.ok(p.resource >= 24, 'built Fervor ' + p.resource);
  // a whiff builds no guard
  const w2 = sandbox(3);
  const q = palAt(w2.world, 20, 20);
  w2.world.tryUseAbility(q, 'pal.toll1', { yaw: Math.PI });
  step(w2.world, 0.3);
  assert.equal(stacks(w2.world, q, 'st.pal.guard'), 0);
});

test('paladin: Overrule interrupts a cast, stuns for 1 s and Cracks armour (primer); Writ of Summons then detonates it from range', () => {
  const { world, events } = sandbox(4);
  const p = palAt(world, 20, 20);
  const caster = world.spawnEnemy(CASTER, { x: 20, z: 22.2 }, { inCombat: true });
  assert.ok(world.tryUseAbility(caster, LONG_CAST, { yaw: Math.PI }));
  step(world, 0.3);
  p.resource = 0;
  assert.ok(use(world, p, 'pal.censure', caster));
  step(world, 0.25);
  const intr = ofType(events, 'interrupted').filter((e) => e.id === caster.id);
  assert.equal(intr.length, 1);
  assert.equal(intr[0].byId, p.id);
  assert.ok(caster.stunned && world.hasStatus(caster, 'st.pal.rung'), 'stunned');
  assert.ok(world.hasStatus(caster, 'st.sundered'), 'Cracked');
  const hit = ofType(events, 'damage').find((e) => e.srcId === p.id && e.abilityId === 'pal.censure')!;
  assert.ok(near(hit.amount, 0.5 * p.stats.power), 'censure ' + hit.amount);
  assert.ok(near(p.resource, 10, 0.5), 'built 10 Fervor (+ regeneration): ' + p.resource);
  step(world, 1);
  assert.ok(!caster.stunned, 'stun lasts 1 s');
  // back off and detonate the crack with the thrown hammer
  world.teleport(p, { x: 20, z: 6 });
  const before = p.resource;
  assert.ok(use(world, p, 'pal.writ', caster));
  step(world, 1);
  const combo = ofType(events, 'combo').filter((e) => e.srcId === p.id);
  assert.equal(combo.length, 1);
  assert.equal(combo[0].primer, 'sunder');
  const writHits = ofType(events, 'damage').filter((e) => e.srcId === p.id && e.abilityId === 'pal.writ');
  assert.equal(writHits.length, 2, 'hammer + detonation');
  assert.ok(p.resource >= before + 8 + 8 - 0.5, 'gain 8 + refund 8: ' + before + ' → ' + p.resource);
});

test('paladin: Writ of Summons reaches a far enemy, taunts it for 4 s and takes threat from a busy ally', () => {
  const { world } = sandbox(5);
  const p = palAt(world, 20, 4);
  const healer = ally(world, 30, 30);
  const foe = world.spawnEnemy(BAG, { x: 20, z: 20 }, { inCombat: true });
  foe.threat[healer.id] = 5000;
  assert.equal(world.topThreat(foe)?.id, healer.id);
  assert.ok(use(world, p, 'pal.writ', foe));
  step(world, 0.7);
  const taunt = world.getStatus(foe, ST_TAUNTED);
  assert.ok(taunt && taunt.srcId === p.id, 'taunted by the paladin');
  assert.ok(near(taunt.duration, 4, 1e-6));
  assert.equal(world.topThreat(foe)?.id, p.id);
  step(world, 4);
  assert.equal(world.topThreat(foe)?.id, p.id, 'threat kept after the taunt fades');
});

test('paladin: Sworn Ground taunts and burns enemies within 7 m, renews the taunt while they stay, and heals allies inside', () => {
  const { world, events } = sandbox(6);
  const p = palAt(world, 20, 20);
  const inside = world.spawnEnemy(BAG, { x: 25, z: 20 }, { inCombat: true });
  const outside = world.spawnEnemy(BAG, { x: 29, z: 20 }, { inCombat: true });
  const friend = ally(world, 17, 20, 5000);
  const far = ally(world, 20, 32, 5000);
  friend.hp = 1000;
  far.hp = 1000;
  assert.ok(world.tryUseAbility(p, 'pal.stand', {}));
  step(world, 0.3);
  assert.ok(world.getStatus(inside, ST_TAUNTED)?.srcId === p.id, 'taunted inside');
  assert.ok((world.getStatus(inside, ST_TAUNTED)?.timeLeft ?? 9) <= 1.2, 'the hold is a short one, renewed by the ground');
  assert.ok(!world.hasStatus(outside, ST_TAUNTED), 'not outside 7 m');
  const burst = ofType(events, 'damage').filter((e) => e.srcId === p.id && e.targetId === inside.id);
  assert.ok(near(burst[0].amount, 0.2 * p.stats.power), 'burst ' + burst[0].amount);
  step(world, 4);
  assert.ok(world.hasStatus(inside, ST_TAUNTED), 'taunt renewed every second while the enemy stays');
  step(world, 2.5);
  // the ground lasted 6 s; its last tick's 1.2 s hold has run out by now, as the description says
  assert.ok(!world.hasStatus(inside, ST_TAUNTED), 'the hold lapses about a second after the ground fades');
  const ticks = ofType(events, 'damage').filter((e) => e.srcId === p.id && e.targetId === inside.id).slice(1);
  assert.equal(ticks.length, 6, 'six burn ticks');
  assert.ok(near(ticks[0].amount, 0.08 * p.stats.power), 'tick ' + ticks[0].amount);
  const heals = ofType(events, 'heal').filter((e) => e.srcId === p.id && e.targetId === friend.id);
  assert.equal(heals.length, 6);
  assert.ok(near(heals[0].amount, 0.1 * p.stats.power * p.stats.healPower), 'heal tick ' + heals[0].amount);
  assert.ok(!ofType(events, 'heal').some((e) => e.targetId === far.id), 'allies outside are not healed');
});

test('paladin: Unbowed costs 25 Fervor, halves damage taken for 5 s and heals 8% of max health', () => {
  const { world } = sandbox(7);
  const p = palAt(world, 20, 20);
  p.hp = 800;
  p.resource = 30;
  const before = world.dealDamage(null, p, 400, { canCrit: false });
  const hp0 = p.hp;
  assert.ok(world.tryUseAbility(p, 'pal.unbowed', {}));
  assert.ok(near(p.resource, 5, 0.01));
  assert.ok(near(p.hp - hp0, 0.08 * p.stats.maxHp), 'heal ' + (p.hp - hp0));
  const during = world.dealDamage(null, p, 400, { canCrit: false });
  assert.ok(near(during / before, 0.5, 0.02), 'ratio ' + during + '/' + before);
  assert.ok(p.stats.poise >= KIT.def.baseStats.poise + 150);
  step(world, 5.1);
  assert.ok(!world.hasStatus(p, 'st.pal.unbowed'), 'lasts 5 s');
  assert.equal(world.canUse(p, 'pal.unbowed'), 'cooldown');
});

test('paladin: Last Rampart makes the paladin untouchable for 2.5 s, heals 20%, shields allies within 10 m for 12% of max health, and taunts + hits enemies', () => {
  const { world, events } = sandbox(8);
  const p = palAt(world, 20, 20);
  p.hp = 500;
  const near1 = ally(world, 26, 20, 3000);
  const far1 = ally(world, 20, 32, 3000);
  const foe = world.spawnEnemy(BAG, { x: 20, z: 27 }, { inCombat: true });
  const foeFar = world.spawnEnemy(BAG, { x: 33, z: 33 }, { inCombat: true });
  assert.ok(world.tryUseAbility(p, 'pal.ult', {}));
  step(world, 0.35);
  assert.ok(p.invulnerable, 'untouchable');
  assert.equal(world.dealDamage(null, p, 500, { canCrit: false }), 0);
  assert.ok(near(p.hp, 500 + 0.2 * p.stats.maxHp), 'self heal → ' + p.hp);
  const sh = 0.12 * p.stats.maxHp * p.stats.healPower;
  assert.ok(near(near1.shield, sh, 1) && near(p.shield, sh, 1), 'shields ' + near1.shield + ' / ' + p.shield);
  assert.equal(far1.shield, 0);
  assert.ok(world.getStatus(foe, ST_TAUNTED)?.srcId === p.id && !world.hasStatus(foeFar, ST_TAUNTED));
  const hit = ofType(events, 'damage').find((e) => e.srcId === p.id && e.targetId === foe.id && e.abilityId === 'pal.ult')!;
  assert.ok(near(hit.amount, 0.8 * p.stats.power), 'hit ' + hit.amount);
  step(world, 2.6);
  assert.ok(!p.invulnerable, 'invulnerability ends after 2.5 s');
});

test('paladin: Shieldstep moves 4.5 m with i-frames, cancels a wind-up and adds a Ringing Guard stack', () => {
  const { world, events } = sandbox(9);
  const p = palAt(world, 10, 20);
  world.spawnEnemy(BAG, { x: 10, z: 17 }, { inCombat: true });
  assert.ok(world.tryUseAbility(p, 'pal.censure', { yaw: Math.PI }));
  assert.equal(p.action?.phase, 'windup');
  p.intent.move = { x: 0, z: 1 };
  assert.ok(world.tryUseAbility(p, 'pal.step', { yaw: 0 }), 'dodge cancels the wind-up');
  world.step(SIM_DT);
  assert.ok(p.invulnerable);
  assert.equal(world.dealDamage(null, p, 300, { canCrit: false }), 0);
  step(world, 0.5, () => { p.intent.move = { x: 0, z: 0 }; });
  assert.ok(near(p.pos.z, 24.5, 0.5), 'moved ' + (p.pos.z - 20).toFixed(2));
  assert.equal(stacks(world, p, 'st.pal.guard'), 1);
  assert.ok(ofType(events, 'dodged').some((e) => e.targetId === p.id));
});

// ───────────── talents and perks ─────────────

test('paladin: each talent changes what it claims', () => {
  const t = (id: string, rank = 1): Record<string, number> => ({ [id]: rank });
  const sum = (a: AbilityDef, type: 'damage' | 'heal'): number =>
    effectsDeep(a.effects).reduce((n, e) => n + (e.type === type ? (e.amount.power ?? 0) + (e.amount.casterMaxHpPct ?? 0) : 0), 0);
  assert.ok(near(specOf({ talents: t('pal.t.plate', 4) }).stats.armor - specOf().stats.armor, 0.06, 1e-9));
  assert.ok(near(specOf({ talents: t('pal.t.weight', 3) }).stats.power - specOf().stats.power, 9, 1e-9));
  assert.ok(near(specOf({ talents: t('pal.t.fervor', 4) }).stats.resourceRegen - specOf().stats.resourceRegen, 2, 1e-9));
  const unb = resolved('pal.unbowed', t('pal.t.defiance', 3));
  const st = unb.effects.find((e) => e.type === 'status');
  assert.ok(unb.cost === 16 && st && st.type === 'status' && near(st.duration ?? 0, 5 * 1.15 ** 3, 1e-9));
  assert.ok(near(sum(resolved('pal.toll3', t('pal.t.mending', 2)), 'heal'), 0.015 * 1.3 ** 2, 1e-9));
  assert.ok(specOf({ talents: t('pal.t.vow') }).passives.includes('st.pal.vow'));
  assert.ok(near(sum(resolved('pal.toll3', t('pal.t.resound', 3)), 'damage'), 0.25 * 1.1 ** 3, 1e-9));
  assert.ok(near(sum(resolved('pal.censure', t('pal.t.resound', 3)), 'damage'), 0.5 * 1.1 ** 3, 1e-9));
  const writ = resolved('pal.writ', t('pal.t.longwrit', 2));
  const proj = writ.effects.find((e) => e.type === 'projectile');
  assert.ok(writ.range === 24 && writ.cooldown === 6 && proj && proj.type === 'projectile' && proj.range === 24);
  assert.ok(resolved('pal.stand', t('pal.t.toll')).effects.some((e) => e.type === 'detonate'));
  const broad = resolved('pal.stand', t('pal.t.broad', 3));
  const tc = broad.effects.find((e) => e.type === 'taunt');
  assert.ok(broad.cooldown === 11 && tc && tc.type === 'taunt' && tc.shape.kind === 'circle' && near(tc.shape.radius, 7 * 1.08 ** 3, 1e-9));
  assert.ok(resolved('pal.stand', t('pal.t.shelter')).effects.some((e) => e.type === 'shield'));
  const shared = resolved('pal.ult', t('pal.t.shared'));
  assert.ok(shared.effects.some((e) => e.type === 'cleanse') && shared.effects.some((e) => e.type === 'heal' && e.shape.kind === 'circle'));
});

test('paladin: Final Toll detonates primers as the Ground is laid; Unbroken Vow adds armor; Shared Rampart heals and cleanses the party', () => {
  {
    const { world, events } = sandbox(10);
    const p = palAt(world, 20, 20, { talents: { 'pal.t.toll': 1 } });
    const a = world.spawnEnemy(BAG, { x: 24, z: 20 }, { inCombat: true });
    world.applyStatus(a, 'st.marked', { srcId: p.id });
    world.tryUseAbility(p, 'pal.stand', {});
    step(world, 0.3);
    assert.equal(ofType(events, 'combo').filter((e) => e.srcId === p.id && e.targetId === a.id).length, 1);
  }
  {
    const { world } = sandbox(11);
    const p = palAt(world, 20, 20, { talents: { 'pal.t.vow': 1 } });
    const q = palAt(world, 24, 20);
    assert.ok(world.hasStatus(p, 'st.pal.vow'));
    assert.ok(near(p.stats.armor - q.stats.armor, 0.06, 1e-9));
  }
  {
    const { world } = sandbox(12);
    const p = palAt(world, 20, 20, { talents: { 'pal.t.shared': 1 } });
    const foe = world.spawnEnemy(TEST_DUMMY_ID, { x: 35, z: 35 });
    const friend = ally(world, 25, 20, 3000);
    friend.hp = 1000;
    world.applyStatus(friend, 'st.ignited', { srcId: foe.id });
    world.tryUseAbility(p, 'pal.ult', {});
    step(world, 0.35);
    assert.ok(!world.hasStatus(friend, 'st.ignited'), 'cleansed');
    assert.ok(friend.hp >= 1000 + 0.15 * 3000 - 2, 'healed to ' + friend.hp);
  }
});

test('paladin: gear perks rewrite the kit', () => {
  const perk = (id: string): ClassPerk => KIT.perks.find((p) => p.id === id)!;
  assert.equal(withPerk('pal.step', perk('perk.pal.step')).charges, 3);
  const writ = withPerk('pal.writ', perk('perk.pal.writ'));
  const dmg = effectsDeep(writ.effects).filter((e) => e.type === 'damage').map((e) => (e.type === 'damage' ? e.amount.power ?? 0 : 0));
  assert.ok(near(dmg[0], 0.48, 1e-9) && near(dmg[1], 0.72, 1e-9));
  const stand = withPerk('pal.stand', perk('perk.pal.stand'));
  const zone = stand.effects.find((e) => e.type === 'zone');
  assert.ok(zone && zone.type === 'zone' && near(zone.duration, 7.8, 1e-9));
  assert.equal(withPerk('pal.unbowed', perk('perk.pal.unbowed')).cooldown, 15);
  const { world } = sandbox(13);
  const p = world.spawnPartyMember(specOf({ perks: [perk('perk.pal.step')] }), { x: 20, z: 20 }, 0);
  assert.equal(p.abilities.find((s) => s.def.id === 'pal.step')!.charges, 3);
});

// ───────────── numbers in the tank band ─────────────

const PRIMERS = ['st.sundered', 'st.ignited', 'st.chilled', 'st.marked', 'st.shocked'];
const primed = (e: Entity): boolean => e.statuses.some((s) => PRIMERS.includes(s.id));

/** scripted rotation on a dummy; optional incoming damage every second (pre-mitigation) */
function rotation(world: IWorld, self: Entity, bag: Entity, plan: { id: string; when?: () => boolean }[], basic: string, seconds: number, incoming = 0): { dps: number; died: number | null; selfHeal: number } {
  let damage = 0;
  let selfHeal = 0;
  let died: number | null = null;
  world.onEvent((ev) => {
    if (ev.type === 'damage' && ev.srcId === self.id && ev.targetId === bag.id) damage += ev.amount;
    if (ev.type === 'heal' && ev.targetId === self.id && ev.srcId === self.id) selfHeal += ev.amount;
    if (ev.type === 'death' && ev.id === self.id && died === null) died = world.time;
  });
  const n = Math.round(seconds / SIM_DT);
  for (let i = 0; i < n && self.alive; i++) {
    if (incoming > 0 && i % 60 === 30) world.dealDamage(bag.id, self, incoming, { canCrit: false });
    const gap = Math.hypot(bag.pos.x - self.pos.x, bag.pos.z - self.pos.z) - bag.radius - self.radius;
    self.intent.aimYaw = yawTo(self, bag);
    self.intent.move = gap > 1.2 ? { x: (bag.pos.x - self.pos.x) / (gap + 1), z: (bag.pos.z - self.pos.z) / (gap + 1) } : { x: 0, z: 0 };
    let fired = false;
    for (const step of plan) {
      if (step.when && !step.when()) continue;
      if (world.canUse(self, step.id) === 'ok' && use(world, self, step.id, bag)) { fired = true; break; }
    }
    if (!fired) self.intent.use.push(basic);
    world.step(SIM_DT);
    world.drainEvents();
  }
  return { dps: damage / seconds, died, selfHeal };
}

test('paladin: single-target damage sits in the tank band (Holdfast baseline 60) and it out-heals Holdfast under the same punishment', () => {
  const { world } = sandbox(7, 40);
  const p = world.spawnPartyMember(specOf({ gear: true, crit: 0.05 }), { x: 20, z: 16 }, 0);
  const bag = world.spawnEnemy(BAG, { x: 20, z: 20 }, { inCombat: true });
  const plan = [
    { id: 'pal.ult' }, { id: 'pal.censure' }, { id: 'pal.writ', when: () => primed(bag) }, { id: 'pal.stand' },
  ];
  const r = rotation(world, p, bag, plan, 'pal.toll1', 60);
  console.log('  paladin dps ' + r.dps.toFixed(1) + ' (tank baseline 60)');
  assert.ok(r.dps >= 48 && r.dps <= 66, 'dps ' + r.dps.toFixed(1));

  // the same steady beating on both tanks (starter gear, level 1); each uses its own mitigation below half health
  const beat = (who: 'paladin' | 'holdfast'): { died: number | null; selfHeal: number } => {
    const w = sandbox(8, 40).world;
    const spec = who === 'paladin' ? specOf({ gear: true, crit: 0.05 }) : meta.buildMemberSpec(newProfile(), 'tank', { isPlayer: true });
    const me = w.spawnPartyMember(spec, { x: 20, z: 16 }, 0);
    const b = w.spawnEnemy(BAG, { x: 20, z: 20 }, { inCombat: true });
    const low = (): boolean => me.hp < me.stats.maxHp * 0.5;
    const plans = who === 'paladin'
      ? [{ id: 'pal.unbowed', when: low }, { id: 'pal.ult', when: low }, { id: 'pal.censure' }, { id: 'pal.stand' }]
      : [{ id: 'tank.aegis', when: low }, { id: 'tank.slam' }, { id: 'tank.roar' }];
    return rotation(w, me, b, plans, who === 'paladin' ? 'pal.toll1' : 'tank.bash1', 120, 260);
  };
  const pal = beat('paladin');
  const hold = beat('holdfast');
  console.log('  under 260/s: paladin died at ' + pal.died + ' s (self-heal ' + Math.round(pal.selfHeal) + '), holdfast died at ' + hold.died + ' s (self-heal ' + Math.round(hold.selfHeal) + ')');
  assert.ok(pal.selfHeal > hold.selfHeal, 'paladin heals itself more');
  assert.ok((pal.died ?? 999) > (hold.died ?? 999) || (pal.died === null && hold.died === null), 'paladin lasts longer');
});

// ───────────── AI playability ─────────────

interface Usage { casts: Record<string, number>; taunts: number; interrupts: number; combos: number; deaths: number; telegraphHits: number; telegraphed: number; seconds: number; alive: number; lowest: number }

function partyFight(seed: number, pack: string[], hpMult: number, dmgMult = 1, founding = false): Usage {
  const world = createWorld({ layout: makeTestLayout(50, 50), seed });
  const profile = newProfile();
  const tank = world.spawnPartyMember(founding ? meta.buildMemberSpec(profile, 'tank', { isPlayer: false }) : specOf({ gear: true, crit: 0.05, isPlayer: false }), { x: 25, z: 12 }, 0);
  tank.brain = createCompanionBrain('tank');
  const dps = world.spawnPartyMember(meta.buildMemberSpec(profile, 'dps', { isPlayer: false }), { x: 23, z: 11 }, 0);
  dps.brain = createCompanionBrain('dps');
  const healer = world.spawnPartyMember(meta.buildMemberSpec(profile, 'healer', { isPlayer: false }), { x: 25, z: 9 }, 0);
  healer.brain = createCompanionBrain('healer');
  const foes = pack.map((id, i) => world.spawnEnemy(id, { x: 20 + (i % 3) * 4, z: 30 + Math.floor(i / 3) * 3 }, { packId: 1, hpMult, dmgMult }));
  world.alertPack(foes[0], tank.id);
  const u: Usage = { casts: {}, taunts: 0, interrupts: 0, combos: 0, deaths: 0, telegraphHits: 0, telegraphed: 0, seconds: 0, alive: 0, lowest: 1 };
  const n = Math.round(120 / SIM_DT);
  for (let i = 0; i < n; i++) {
    world.step(SIM_DT);
    u.lowest = Math.min(u.lowest, tank.hp / tank.stats.maxHp);
    for (const ev of world.drainEvents()) {
      if (ev.type === 'abilityRelease' && ev.id === tank.id) u.casts[ev.abilityId] = (u.casts[ev.abilityId] ?? 0) + 1;
      if (ev.type === 'taunt' && ev.byId === tank.id) u.taunts++;
      if (ev.type === 'interrupted' && ev.byId === tank.id) u.interrupts++;
      if (ev.type === 'combo' && ev.srcId === tank.id) u.combos++;
      if (ev.type === 'death' && ev.team === 'party') u.deaths++;
      if (ev.type === 'abilityStart' && ev.telegraph && foes.some((f) => f.id === ev.id)) u.telegraphed++;
      if (ev.type === 'damage' && ev.targetId === tank.id && ev.abilityId?.startsWith('e.')) {
        const def = getAbility(ev.abilityId);
        if (!def.tags?.includes('basic') && def.telegraph !== 'none' && !def.channel) u.telegraphHits++;
      }
    }
    u.seconds = world.time;
    if (foes.every((f) => !f.alive)) break;
  }
  u.alive = foes.filter((f) => f.alive).length;
  return u;
}

const EMBER_PACK = ['mob.ember.thrall', 'mob.ember.thrall', 'mob.ember.slinger', 'mob.ember.acolyte', 'mob.ember.hound', 'mob.ember.crusher'];
const TIDE_PACK = ['mob.tide.husk', 'mob.tide.husk', 'mob.tide.spitter', 'mob.tide.chanter', 'mob.tide.leech', 'mob.tide.sentinel'];

test('paladin AI: as the companion tank it holds mixed packs for a Vesperblade + Lumenweaver party and uses its kit', () => {
  const total: Record<string, number> = {};
  let taunts = 0;
  for (const [name, pack] of [['ember', EMBER_PACK], ['tide', TIDE_PACK]] as const) {
    for (const seed of [21, 22]) {
      const u = partyFight(seed, [...pack], 3);
      const msg = name + ' seed ' + seed + ': ' + JSON.stringify(u);
      console.log('  paladin companion ' + msg);
      assert.equal(u.alive, 0, msg);
      assert.equal(u.deaths, 0, msg);
      assert.ok(u.telegraphHits <= Math.max(2, u.telegraphed * 0.15), 'stood in telegraphs: ' + msg);
      taunts += u.taunts;
      for (const [k, v] of Object.entries(u.casts)) total[k] = (total[k] ?? 0) + v;
    }
  }
  console.log('  paladin companion casts over 4 fights ' + JSON.stringify(total) + ' taunts ' + taunts);
  assert.ok(taunts > 0, 'taunted');
  for (const id of ['pal.toll3', 'pal.censure']) assert.ok((total[id] ?? 0) > 0, id + ' never used: ' + JSON.stringify(total));
});

test('paladin AI: a hostile beating on the healer 15 m away is pulled back with Writ of Summons', () => {
  const world = createWorld({ layout: makeTestLayout(50, 50), seed: 26 });
  const profile = newProfile();
  const pal = world.spawnPartyMember(specOf({ gear: true, isPlayer: false }), { x: 10, z: 10 }, 0);
  pal.brain = createCompanionBrain('tank');
  const healer = world.spawnPartyMember(meta.buildMemberSpec(profile, 'healer', { isPlayer: true }), { x: 10, z: 28 }, 0);
  const foe = world.spawnEnemy('mob.ember.thrall', { x: 10, z: 30 }, { packId: 2 });
  world.alertPack(foe, healer.id);
  foe.threat[healer.id] = 500;
  let writTaunt = false;
  const n = Math.round(4 / SIM_DT);
  for (let i = 0; i < n && !writTaunt; i++) {
    healer.intent.move = { x: 0, z: 0 };
    world.step(SIM_DT);
    for (const ev of world.drainEvents()) if (ev.type === 'taunt' && ev.byId === pal.id && ev.id === foe.id) writTaunt = true;
  }
  const writ = pal.abilities.find((s) => s.def.id === 'pal.writ')!;
  assert.ok(writTaunt && writ.charges === 0, 'the paladin threw the hammer');
  assert.equal(world.topThreat(foe)?.id, pal.id);
});

test('paladin AI: autoplay (solo paladin) finds and clears hostiles', () => {
  const world = createWorld({ layout: makeTestLayout(70, 30), seed: 41 });
  const objective = { x: 62, z: 15 };
  const fakeRun = { objectivePos: objective, checkpoint: { x: 5, z: 15 } } as unknown as RunState;
  const p = world.spawnPartyMember(specOf({ gear: true, crit: 0.05 }), { x: 5, z: 15 }, Math.PI / 2);
  p.brain = createAutoplayBrain('tank', () => fakeRun);
  const pack = [
    world.spawnEnemy('mob.ember.thrall', { x: 33, z: 14 }, { packId: 4, hpMult: 0.42, dmgMult: 0.7 }),
    world.spawnEnemy('mob.ember.slinger', { x: 36, z: 17 }, { packId: 4, hpMult: 0.42, dmgMult: 0.7 }),
    world.spawnEnemy('mob.ember.hound', { x: 35, z: 12 }, { packId: 4, hpMult: 0.42, dmgMult: 0.7 }),
  ];
  const casts: Record<string, number> = {};
  let died = false;
  const n = Math.round(90 / SIM_DT);
  for (let i = 0; i < n; i++) {
    world.step(SIM_DT);
    for (const ev of world.drainEvents()) {
      if (ev.type === 'abilityRelease' && ev.id === p.id) casts[ev.abilityId] = (casts[ev.abilityId] ?? 0) + 1;
      if (ev.type === 'death' && ev.id === p.id) died = true;
    }
    if (pack.every((h) => !h.alive) && Math.hypot(p.pos.x - objective.x, p.pos.z - objective.z) < 2) break;
  }
  console.log('  paladin autoplay casts ' + JSON.stringify(casts) + ' hp ' + Math.round(p.hp) + '/' + Math.round(p.stats.maxHp));
  assert.ok(pack.every((h) => !h.alive), 'pack cleared');
  assert.ok(!died, 'survived');
  assert.ok(Math.hypot(p.pos.x - objective.x, p.pos.z - objective.z) < 2, 'reached the objective');
});
