/**
 * Priest kit: every button does what its description says in the real simulation, the shared combo system sees its
 * primer and detonator, each talent and gear perk changes what it claims, the companion build is legal, the damage
 * and healing land in the healer band, and the AI companion / autoplay brains can play the class without ids.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getAbility, hasAbility, hasStatusDef, registerAbilities } from '../../src/core/registry';
import { applyStatMods } from '../../src/core/stats';
import { GEAR_SLOTS, SIM_DT, SLOT_KEYS } from '../../src/core/types';
import type { AbilityDef, ClassKit, ClassPerk, EffectDef, Entity, IWorld, PartyMemberSpec, RunState, SimEvent, SlotKey, StatMod, TalentMod } from '../../src/core/types';
import { createWorld, registerSimContent, ST_STAGGERED } from '../../src/sim';
import { makeTestLayout, makeTestMemberSpec, registerTestDummy, TEST_DUMMY_ID } from '../../src/sim/testing';
import {
  CLASS_DEFS, PLAYER_ABILITIES, PLAYER_STATUSES, PERKS, STARTER_BASES, STARTER_ILVL, getItemBase, makeItem, registerClassContent, registerClassKit,
} from '../../src/data';
import { checkAllocate, kitAbilityIds, levelStats, resolveAbility } from '../../src/meta/progression';
import { createAutoplayBrain, createCompanionBrain, registerAi } from '../../src/ai';
import { meta, newProfile } from '../../src/meta';
import { PRIEST_KIT, PRIEST_FLAG_TWOFOLD } from '../../src/data/priest';

const KIT: ClassKit = PRIEST_KIT;
const CASTER = 'mob.test.priest_caster';
const LONG_CAST = 'test.priest.longcast';

/** sim + founding content + this kit; safe when installContent() already registered the kit */
function install(): void {
  if (!hasStatusDef(ST_STAGGERED)) registerSimContent();
  registerClassContent();
  registerClassKit(KIT);
  registerAi();
  registerTestDummy();
  registerTestDummy('mob.test.priest_bag', { stats: { maxHp: 1e8, power: 0, crit: 0, poise: 0 }, radius: 0.6 });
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

test('priest: kit shape, namespaces, presentation hooks and original names', () => {
  const cls = KIT.def;
  assert.equal(cls.key, 'priest');
  assert.equal(cls.id, 'class.priest');
  assert.equal(cls.role, 'healer');
  assert.equal(KIT.abilities.length, 36);
  assert.deepEqual(kitAbilityIds(cls).sort(), KIT.abilities.filter(a=>kitAbilityIds(KIT.def).includes(a.id)).map(a=>a.id).sort());
  for (const a of KIT.abilities.filter(a=>kitAbilityIds(KIT.def).includes(a.id))) {
    assert.ok(a.id.startsWith('priest.'), a.id);
    assert.ok(a.school && a.feel && a.vfx && a.icon && a.tags && a.tags.length > 0, a.id + ' presentation');
    assert.ok(a.description.length > 20 && /\d/.test(a.description), a.id + ' description states numbers');
    assert.notEqual(a.targeting, 'enemy', a.id);
    assert.ok(a.recovery >= 0.15 && a.recovery <= 0.45, a.id + ' recovery');
    const heals = effectsDeep([...a.effects, ...(a.channelEffects ?? [])]).some((e) => e.type === 'heal' || e.type === 'revive');
    assert.ok(a.castTime <= (heals ? 0.8 : 0.35), a.id + ' wind-up');
  }
  for (const s of KIT.statuses) assert.ok(s.id.startsWith('st.priest.'), s.id);
  for (const t of cls.talents) assert.ok(t.id.startsWith('priest.t.'), t.id);
  assert.equal(KIT.perks.length, 4);
  for (const p of KIT.perks) assert.ok(p.id.startsWith('perk.priest.') && p.mods.length > 0, p.id);
  for (const id of Object.keys(KIT.customEffects ?? {})) assert.ok(id.startsWith('priest.'), id);
  // chain, dodge and ult rules every class follows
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
  // names: no clash with the founding classes (abilities, talents, statuses, perks, class names)
  const mine = new Set([
    cls.name, cls.resourceName, ...KIT.abilities.map((a) => a.name), ...cls.talents.map((t) => t.name), ...KIT.statuses.map((s) => s.name), ...KIT.perks.map((p) => p.name),
  ]);
  const founding = CLASS_DEFS.filter((c) => c.key !== cls.key);
  const theirs = new Set([
    ...founding.flatMap((c) => [c.name, c.resourceName, ...c.talents.map((t) => t.name), ...c.branchNames]),
    ...PLAYER_ABILITIES.filter((a) => !a.id.startsWith('priest.')).map((a) => a.name),
    ...PLAYER_STATUSES.map((s) => s.name), ...PERKS.filter((p) => !p.id.startsWith('perk.priest.')).map((p) => p.name),
  ]);
  for (const n of mine) assert.ok(!theirs.has(n), 'name already used by another class: ' + n);
  for (const b of cls.branchNames) assert.ok(!theirs.has(b), 'branch name already used: ' + b);
});

test('priest: combo participation, interrupt and healer AI hooks are visible in the effect structure', () => {
  const all = kitDefs().flatMap((a) => effectsDeep([...a.effects, ...(a.channelEffects ?? [])]));
  assert.ok(all.some((e) => e.type === 'status' && e.status === 'st.marked'), 'primer');
  assert.ok(all.some((e) => e.type === 'detonate'), 'detonator');
  assert.ok(all.some((e) => e.type === 'interrupt'), 'interrupt');
  assert.ok(all.some((e) => e.type === 'cleanse'), 'cleanse');
  assert.ok(all.some((e) => e.type === 'shield'), 'absorb shield');
  const ult = getAbility(KIT.def.loadout.ult);
  assert.ok(ult.effects.some((e) => e.type === 'revive'), 'ultimate revives (top level, where the healer AI looks)');
  // smart single-target heals: top-level heal on the contextual target with ally targeting
  for (const id of ['priest.prayer', 'priest.rite']) {
    const a = getAbility(id);
    assert.equal(a.targeting, 'ally');
    assert.ok(a.effects.some((e) => e.type === 'heal' && e.shape.kind === 'target'), id);
  }
});

test('priest: talent tree is 3 x 4 with stat nodes, capstones and satisfiable gates; companion build spends 20 points legally', () => {
  const cls = KIT.def;
  assert.equal(cls.talents.length, 12);
  assert.equal(cls.branchNames.length, 3);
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

function priestAt(world: IWorld, x: number, z: number, opts: Parameters<typeof specOf>[0] = {}): Entity {
  return world.spawnPartyMember(specOf(opts), { x, z }, 0);
}

test('priest: the psalm chain advances 1 → 2 → 3 with the stated damage, and the finisher mends the most wounded ally within 12 m', () => {
  const { world, events } = sandbox(2);
  const p = priestAt(world, 20, 10);
  const bag = world.spawnEnemy('mob.test.priest_bag', { x: 20, z: 18 }, { inCombat: true });
  const hurt = ally(world, 24, 10);
  const worse = ally(world, 16, 12);
  const far = ally(world, 20, 25);
  hurt.hp = 1400;
  worse.hp = 700;
  far.hp = 100; // most wounded, but 15 m away
  const power = p.stats.power;
  step(world, 4, () => {
    p.intent.aimYaw = 0;
    p.intent.use.push(KIT.def.loadout.basic);
  });
  const rel = ofType(events, 'abilityRelease').filter((e) => e.id === p.id).map((e) => e.abilityId);
  assert.deepEqual(rel.slice(0, 4), ['priest.psalm1', 'priest.psalm2', 'priest.psalm3', 'priest.psalm1']);
  const dmg = ofType(events, 'damage').filter((e) => e.srcId === p.id && e.targetId === bag.id);
  const by = (id: string): number[] => dmg.filter((e) => e.abilityId === id).map((e) => e.amount);
  assert.ok(near(by('priest.psalm1')[0], 0.15 * power), 'step 1 ' + by('priest.psalm1')[0]);
  assert.ok(near(by('priest.psalm2')[0], 0.17 * power), 'step 2 ' + by('priest.psalm2')[0]);
  assert.ok(near(by('priest.psalm3')[0], 0.3 * power), 'finisher ' + by('priest.psalm3')[0]);
  const mends = ofType(events, 'heal').filter((e) => e.srcId === p.id && e.abilityId === 'priest.psalm3');
  assert.ok(mends.length >= 1);
  assert.ok(mends.every((h) => h.targetId === worse.id), 'only the most wounded ally in range is mended');
  assert.ok(near(mends[0].amount, 0.3 * power * p.stats.healPower), 'mend ' + mends[0].amount);
  assert.ok(!mends.some((h) => h.targetId === far.id));
});

test('priest: Twofold Hymn makes the finisher mend the two most wounded allies', () => {
  const { world, events } = sandbox(3);
  const p = priestAt(world, 20, 10, { talents: { 'priest.t.twofold': 1 } });
  assert.ok(p.tags.includes(PRIEST_FLAG_TWOFOLD));
  world.spawnEnemy('mob.test.priest_bag', { x: 20, z: 18 }, { inCombat: true });
  const a = ally(world, 24, 10);
  const b = ally(world, 16, 12);
  const c = ally(world, 18, 8);
  a.hp = 1000;
  b.hp = 600;
  c.hp = 1900;
  world.tryUseAbility(p, 'priest.psalm3', { yaw: 0 });
  step(world, 0.6);
  const healed = new Set(ofType(events, 'heal').filter((e) => e.abilityId === 'priest.psalm3').map((e) => e.targetId));
  assert.deepEqual([...healed].sort(), [a.id, b.id].sort());
});

test('priest: Hymnal Flare detonates a primer on its target (combo event, bonus damage, Piety refund)', () => {
  const { world, events } = sandbox(4);
  const p = priestAt(world, 20, 10);
  const bag = world.spawnEnemy('mob.test.priest_bag', { x: 20, z: 18 }, { inCombat: true });
  world.applyStatus(bag, 'st.sundered', { srcId: p.id });
  p.resource = 50;
  assert.ok(world.tryUseAbility(p, 'priest.psalm3', { yaw: 0, targetId: bag.id }));
  step(world, 0.8);
  const combos = ofType(events, 'combo').filter((e) => e.srcId === p.id);
  assert.equal(combos.length, 1);
  assert.equal(combos[0].primer, 'sunder');
  assert.ok(!world.hasStatus(bag, 'st.sundered'), 'primer consumed');
  const hits = ofType(events, 'damage').filter((e) => e.srcId === p.id && e.abilityId === 'priest.psalm3').map((e) => e.amount);
  assert.equal(hits.length, 2, 'flare + detonation');
  // 4 Piety gain + 4 refund on top of regeneration
  assert.ok(p.resource >= 58, 'resource ' + p.resource);
});

test('priest: Word of Stillness interrupts a casting enemy at range, silences it and Marks it (primer)', () => {
  const { world, events } = sandbox(5);
  const p = priestAt(world, 20, 4);
  const caster = world.spawnEnemy(CASTER, { x: 20, z: 21 }, { inCombat: true });
  assert.ok(world.tryUseAbility(caster, LONG_CAST, { yaw: Math.PI }));
  step(world, 0.3);
  assert.ok(use(world, p, 'priest.hush', caster));
  step(world, 0.8);
  const intr = ofType(events, 'interrupted').filter((e) => e.id === caster.id);
  assert.equal(intr.length, 1);
  assert.equal(intr[0].byId, p.id);
  assert.equal(caster.action?.abilityId === LONG_CAST && caster.action.phase === 'windup', false);
  assert.ok(caster.abilities.find((a) => a.def.id === LONG_CAST)!.lockout > 0, 'locked out');
  assert.ok(world.hasStatus(caster, 'st.priest.stilled') && caster.silenced, 'silenced');
  assert.ok(world.hasStatus(caster, 'st.marked'), 'Marked');
  const dmg = ofType(events, 'damage').find((e) => e.srcId === p.id && e.abilityId === 'priest.hush');
  assert.ok(dmg && near(dmg.amount, 0.45 * p.stats.power * 1, 2), 'damage ' + dmg?.amount);
  assert.equal(p.abilities.find((a) => a.def.id === 'priest.hush')!.charges, 0, 'on cooldown');
});

test('priest: Graven Prayer winds up 0.8 s, costs 30 Piety and heals the targeted ally for 280% power', () => {
  const { world, events } = sandbox(6);
  const p = priestAt(world, 20, 10);
  const a = ally(world, 30, 10, 5000);
  a.hp = 500;
  p.resource = 100;
  assert.ok(use(world, p, 'priest.prayer', a));
  assert.ok(near(p.resource, 70, 0.01));
  step(world, 0.7);
  assert.equal(ofType(events, 'heal').filter((e) => e.abilityId === 'priest.prayer').length, 0, 'not before the wind-up ends');
  step(world, 0.2);
  const h = ofType(events, 'heal').filter((e) => e.abilityId === 'priest.prayer');
  assert.equal(h.length, 1);
  assert.equal(h[0].targetId, a.id);
  assert.ok(near(h[0].amount, 2.8 * p.stats.power * p.stats.healPower), 'heal ' + h[0].amount);
});

test('priest: Tending Rite heals 35% at once, then Tended heals 20% power per second for 10 s, and cleanses one harmful effect', () => {
  const { world, events } = sandbox(7);
  const p = priestAt(world, 20, 10);
  const foe = world.spawnEnemy(TEST_DUMMY_ID, { x: 35, z: 35 });
  const a = ally(world, 24, 10, 8000);
  a.hp = 1000;
  world.applyStatus(a, 'st.chilled', { srcId: foe.id });
  assert.ok(use(world, p, 'priest.rite', a));
  assert.ok(!world.hasStatus(a, 'st.chilled'), 'cleansed');
  assert.ok(world.hasStatus(a, 'st.priest.tended'));
  step(world, 10.5);
  const heals = ofType(events, 'heal').filter((e) => e.srcId === p.id && e.targetId === a.id);
  const direct = heals.filter((e) => !e.hot);
  const ticks = heals.filter((e) => e.hot);
  assert.equal(direct.length, 1);
  assert.ok(near(direct[0].amount, 0.35 * p.stats.power * p.stats.healPower), 'instant ' + direct[0].amount);
  assert.equal(ticks.length, 10, 'ten ticks');
  assert.ok(near(ticks[0].amount, 0.2 * p.stats.power * p.stats.healPower), 'tick ' + ticks[0].amount);
  assert.ok(!world.hasStatus(a, 'st.priest.tended'), 'expired after 10 s');
});

test('priest: Votive Mantle absorbs 160% power for 10 s, has 2 charges, and heals 50% power when it fades', () => {
  const { world, events } = sandbox(8);
  const p = priestAt(world, 20, 10);
  const a = ally(world, 24, 10, 8000);
  a.hp = 4000;
  p.resource = 100;
  assert.ok(use(world, p, 'priest.mantle', a));
  const expected = 1.6 * p.stats.power * p.stats.healPower;
  assert.ok(near(a.shield, expected, 0.5), 'shield ' + a.shield);
  step(world, 0.3);
  assert.ok(use(world, p, 'priest.mantle', p), 'second charge');
  step(world, 0.3);
  assert.equal(world.canUse(p, 'priest.mantle'), 'cooldown');
  const hpBefore = a.hp;
  step(world, 10);
  assert.ok(a.shield < 1, 'absorb gone after 10 s');
  const fade = ofType(events, 'heal').filter((e) => e.targetId === a.id && e.srcId === p.id);
  assert.equal(fade.length, 1, 'one fade heal');
  assert.ok(near(fade[0].amount, 0.5 * p.stats.power * p.stats.healPower), 'fade heal ' + fade[0].amount);
  assert.ok(a.hp > hpBefore);
  // the shield really soaks damage
  const b = ally(world, 26, 10, 8000);
  use(world, p, 'priest.mantle', b);
  const taken = world.dealDamage(null, b, 100, { canCrit: false });
  assert.equal(taken, 0, 'absorbed');
});

test('priest: Undying Canticle raises the fallen, heals 100% then 45% power every second of a 4 s song', () => {
  const { world, events } = sandbox(9);
  const p = priestAt(world, 20, 10);
  const fallen = ally(world, 26, 10);
  const hurt = ally(world, 14, 12, 20000);
  const out = ally(world, 20, 36);
  world.kill(fallen, null);
  assert.ok(fallen.downed && !fallen.alive);
  world.kill(out, null);
  hurt.hp = 1000;
  assert.ok(world.tryUseAbility(p, 'priest.ult', {}));
  step(world, 6);
  assert.ok(fallen.alive && !fallen.downed, 'revived');
  assert.ok(near(fallen.hp, fallen.stats.maxHp * 0.4, fallen.stats.maxHp * 0.4 + 1) && fallen.hp > 0);
  assert.ok(!out.alive, 'out of range stays down');
  const h = ofType(events, 'heal').filter((e) => e.srcId === p.id && e.targetId === hurt.id && e.abilityId === 'priest.ult');
  assert.equal(h.length, 5, 'opening heal + 4 song ticks, got ' + h.length);
  const unit = p.stats.power * p.stats.healPower;
  assert.ok(near(h[0].amount, 1 * unit), 'opening ' + h[0].amount);
  for (const t of h.slice(1)) assert.ok(near(t.amount, 0.45 * unit), 'tick ' + t.amount);
  assert.ok(ofType(events, 'revive').some((e) => e.id === fallen.id && e.byId === p.id));
});

test('priest: Drifting Step carries 6 m with i-frames and cancels a wind-up', () => {
  const { world, events } = sandbox(10);
  const p = priestAt(world, 10, 20);
  const a = ally(world, 30, 20, 5000);
  a.hp = 100;
  p.resource = 100;
  use(world, p, 'priest.prayer', a);
  step(world, 0.2);
  assert.equal(p.action?.abilityId, 'priest.prayer');
  p.intent.move = { x: 0, z: 1 };
  assert.ok(world.tryUseAbility(p, 'priest.glide', { yaw: 0 }), 'dodge cancels the prayer');
  world.step(SIM_DT);
  assert.ok(p.invulnerable, 'untouchable in transit');
  assert.equal(world.dealDamage(null, p, 200, { canCrit: false }), 0);
  step(world, 0.4, () => { p.intent.move = { x: 0, z: 0 }; });
  assert.ok(near(p.pos.z, 26, 0.6), 'travelled ' + (p.pos.z - 20).toFixed(2));
  assert.ok(ofType(events, 'dodged').some((e) => e.targetId === p.id));
  assert.equal(p.abilities.find((s) => s.def.id === 'priest.glide')!.charges, 1, 'one charge left');
});

// ───────────── talents and perks ─────────────

test('priest: each talent changes what it claims', () => {
  const t = (id: string, rank = 1): Record<string, number> => ({ [id]: rank });
  const heal = (a: AbilityDef): number => effectsDeep(a.effects).reduce((n, e) => n + (e.type === 'heal' ? e.amount.power ?? 0 : 0), 0);
  const dmg = (a: AbilityDef): number => effectsDeep(a.effects).reduce((n, e) => n + (e.type === 'damage' ? e.amount.power ?? 0 : 0), 0);
  const shield = (a: AbilityDef): number => effectsDeep(a.effects).reduce((n, e) => n + (e.type === 'shield' ? e.amount.power ?? 0 : 0), 0);
  // stat nodes
  assert.ok(near(specOf({ talents: t('priest.t.mercy', 5) }).stats.healPower - specOf().stats.healPower, 0.15, 1e-9));
  assert.ok(near(specOf({ talents: t('priest.t.voice', 2) }).stats.power - specOf().stats.power, 6, 1e-9));
  assert.ok(near(specOf({ talents: t('priest.t.breath', 3) }).stats.resourceRegen - specOf().stats.resourceRegen, 3, 1e-9));
  // ability rewrites
  const pr = resolved('priest.prayer', t('priest.t.prayer', 3));
  assert.ok(near(heal(pr), 2.8 * 1.08 ** 3, 1e-9) && pr.cost === 24);
  assert.ok(specOf({ talents: t('priest.t.twofold') }).flags.includes(PRIEST_FLAG_TWOFOLD));
  const ult = resolved('priest.ult', t('priest.t.canticle'));
  assert.equal(ult.cooldown, 65);
  assert.ok(ult.effects.some((e) => e.type === 'status' && e.status === 'st.priest.tended'));
  const word = resolved('priest.hush', t('priest.t.word', 2));
  assert.ok(near(dmg(word), 0.45 * 1.15 ** 2, 1e-9) && word.cooldown === 8);
  assert.ok(near(dmg(resolved('priest.psalm3', t('priest.t.echo', 2))), 0.75 * 1.15 ** 2, 1e-9));
  const still = resolved('priest.hush', t('priest.t.stillness'));
  assert.ok(still.effects.some((e) => e.type === 'damage' && e.shape.kind === 'circle' && e.shape.radius === 4));
  assert.ok(near(shield(resolved('priest.mantle', t('priest.t.mantle', 3))), 1.6 * 1.12 ** 3, 1e-9));
  const rite = resolved('priest.rite', t('priest.t.linger', 2));
  const tended = rite.effects.find((e) => e.type === 'status');
  assert.ok(tended && tended.type === 'status' && near(tended.duration ?? 0, 10 * 1.25 ** 2, 1e-9));
  const plenty = resolved('priest.mantle', t('priest.t.plenty'));
  assert.ok(plenty.effects.some((e) => e.type === 'shield' && e.shape.kind === 'circle' && e.shape.radius === 6));
});

test('priest: Echoing Stillness bursts around the target and Marks its neighbours; Mantle of Plenty shields allies around the target', () => {
  {
    const { world } = sandbox(11);
    const p = priestAt(world, 20, 4, { talents: { 'priest.t.stillness': 1 } });
    const a = world.spawnEnemy('mob.test.priest_bag', { x: 20, z: 18 }, { inCombat: true });
    const b = world.spawnEnemy('mob.test.priest_bag', { x: 22.5, z: 19 }, { inCombat: true });
    const c = world.spawnEnemy('mob.test.priest_bag', { x: 30, z: 18 }, { inCombat: true });
    assert.ok(use(world, p, 'priest.hush', a));
    step(world, 0.8);
    assert.ok(world.hasStatus(a, 'st.marked') && world.hasStatus(b, 'st.marked'), 'target and neighbour Marked');
    assert.ok(!world.hasStatus(c, 'st.marked'), 'outside 4 m untouched');
  }
  {
    const { world } = sandbox(12);
    const p = priestAt(world, 20, 10, { talents: { 'priest.t.plenty': 1 } });
    const a = ally(world, 26, 10);
    const b = ally(world, 28, 12);
    const c = ally(world, 36, 10);
    use(world, p, 'priest.mantle', a);
    const unit = p.stats.power * p.stats.healPower;
    assert.ok(near(a.shield, 2.2 * unit, 1), 'target gets both shields ' + a.shield);
    assert.ok(near(b.shield, 0.6 * unit, 1), 'neighbour ' + b.shield);
    assert.equal(c.shield, 0);
  }
});

test('priest: gear perks rewrite the kit', () => {
  const perk = (id: string): ClassPerk => KIT.perks.find((p) => p.id === id)!;
  assert.equal(withPerk('priest.glide', perk('perk.priest.glide')).charges, 3);
  assert.equal(withPerk('priest.rite', perk('perk.priest.rite')).cost, 10);
  const pr = withPerk('priest.prayer', perk('perk.priest.prayer'));
  const h = pr.effects.find((e) => e.type === 'heal');
  assert.ok(h && h.type === 'heal' && near(h.amount.power ?? 0, 2.8 * 1.12, 1e-9));
  assert.equal(withPerk('priest.hush', perk('perk.priest.word')).cooldown, 8);
  // and they reach a spawned entity through the spec
  const { world } = sandbox(13);
  const p = world.spawnPartyMember(specOf({ perks: [perk('perk.priest.glide')] }), { x: 20, z: 20 }, 0);
  assert.equal(p.abilities.find((s) => s.def.id === 'priest.glide')!.charges, 3);
});

// ───────────── numbers in the healer band ─────────────

/** design baselines (tests/data/balance.test.ts): healer 40 dps and 90 hps on a deeply hurt ally, level 1 starter gear */
test('priest: sustained damage and healing on a target dummy sit in the healer band', () => {
  const { world, events } = sandbox(7, 40);
  const spec = specOf({ gear: true, crit: 0.05 });
  const p = world.spawnPartyMember(spec, { x: 20, z: 15 }, 0);
  const bag = world.spawnEnemy('mob.test.priest_bag', { x: 20, z: 20 }, { inCombat: true });
  const s = meta.buildMemberSpec(newProfile(), 'tank', { isPlayer: false, playerRole: 'healer' });
  s.stats = { ...s.stats, maxHp: 1e6 };
  s.passives = [];
  const tank = world.spawnPartyMember(s, { x: 21.5, z: 18.5 }, 0);
  const seq = ['priest.ult', 'priest.mantle', 'priest.rite', 'priest.hush', 'priest.prayer'];
  let damage = 0;
  let healing = 0;
  let combos = 0;
  const healBy: Record<string, number> = {};
  world.onEvent((ev) => {
    if (ev.type === 'damage' && ev.srcId === p.id && ev.targetId === bag.id) damage += ev.amount;
    if (ev.type === 'heal' && ev.srcId === p.id && ev.targetId === tank.id) {
      healing += ev.amount;
      const k = (ev.abilityId ?? 'other') + (ev.hot ? ' (hot)' : '');
      healBy[k] = (healBy[k] ?? 0) + ev.amount / 60;
    }
    if (ev.type === 'combo' && ev.srcId === p.id) combos++;
  });
  step(world, 60, () => {
    tank.hp = 1000;
    p.intent.aimYaw = yawTo(p, bag);
    for (const id of seq) {
      if (id === 'priest.prayer' && p.resource < 45) continue;
      if (world.canUse(p, id) !== 'ok') continue;
      const target = getAbility(id).targeting === 'ally' || id === 'priest.ult' ? tank : bag;
      if (use(world, p, id, target)) return;
    }
    p.intent.use.push(KIT.def.loadout.basic);
  });
  const dps = damage / 60;
  const hps = healing / 60;
  console.log('  priest dps ' + dps.toFixed(1) + ' (healer baseline 40) hps ' + hps.toFixed(1) + ' (baseline 90) combos ' + combos + '\n    hps by source ' + JSON.stringify(healBy, (_k, v: unknown) => (typeof v === 'number' ? Math.round(v) : v)));
  assert.ok(dps >= 28 && dps <= 52, 'dps ' + dps.toFixed(1));
  assert.ok(hps >= 70 && hps <= 120, 'hps ' + hps.toFixed(1));
  assert.ok(events.length > 0);
});

// ───────────── AI playability ─────────────

interface Usage { casts: Record<string, number>; heals: number; healOn: Record<number, number>; interrupts: number; combos: number; revives: number; deaths: number; telegraphHits: number; telegraphed: number; seconds: number; alive: number }

function partyFight(seed: number, pack: string[], hpMult: number, killAt?: number, dmgMult = 1, founding = false): Usage {
  const world = createWorld({ layout: makeTestLayout(50, 50), seed });
  const profile = newProfile();
  const tank = world.spawnPartyMember(meta.buildMemberSpec(profile, 'tank', { isPlayer: false }), { x: 25, z: 12 }, 0);
  tank.brain = createCompanionBrain('tank');
  const dps = world.spawnPartyMember(meta.buildMemberSpec(profile, 'dps', { isPlayer: false }), { x: 23, z: 11 }, 0);
  dps.brain = createCompanionBrain('dps');
  // founding = the Lumenweaver in the same seat, for a like-for-like comparison
  const pr = world.spawnPartyMember(founding ? meta.buildMemberSpec(profile, 'healer', { isPlayer: false }) : specOf({ gear: true, crit: 0.05, isPlayer: false }), { x: 25, z: 9 }, 0);
  pr.brain = createCompanionBrain('healer');
  const foes = pack.map((id, i) => world.spawnEnemy(id, { x: 20 + (i % 3) * 4, z: 30 + Math.floor(i / 3) * 3 }, { packId: 1, hpMult, dmgMult }));
  world.alertPack(foes[0], tank.id);
  const u: Usage = { casts: {}, heals: 0, healOn: {}, interrupts: 0, combos: 0, revives: 0, deaths: 0, telegraphHits: 0, telegraphed: 0, seconds: 0, alive: 0 };
  const n = Math.round(120 / SIM_DT);
  let killed = false;
  for (let i = 0; i < n; i++) {
    world.step(SIM_DT);
    if (killAt !== undefined && !killed && world.time >= killAt) {
      killed = true;
      world.kill(dps, null);
    }
    for (const ev of world.drainEvents()) {
      if (ev.type === 'abilityRelease' && ev.id === pr.id) u.casts[ev.abilityId] = (u.casts[ev.abilityId] ?? 0) + 1;
      if (ev.type === 'heal' && ev.srcId === pr.id) { u.heals += ev.amount; u.healOn[ev.targetId] = (u.healOn[ev.targetId] ?? 0) + ev.amount; }
      if (ev.type === 'interrupted' && ev.byId === pr.id) u.interrupts++;
      if (ev.type === 'combo' && ev.srcId === pr.id) u.combos++;
      if (ev.type === 'revive' && ev.byId === pr.id) u.revives++;
      if (ev.type === 'death' && ev.team === 'party') u.deaths++;
      if (ev.type === 'abilityStart' && ev.telegraph && foes.some((f) => f.id === ev.id)) u.telegraphed++;
      if (ev.type === 'damage' && ev.targetId === pr.id && ev.abilityId?.startsWith('e.')) {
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

test('priest AI: as the companion healer it keeps a Holdfast + Vesperblade party alive through mixed packs', () => {
  const total: Record<string, number> = {};
  for (const [name, pack] of [['ember', EMBER_PACK], ['tide', TIDE_PACK]] as const) {
    for (const seed of [21, 22]) {
      // dmgMult 2: hard enough that the mantles alone do not cover it
      const u = partyFight(seed, [...pack], 3, undefined, 2);
      const msg = name + ' seed ' + seed + ': ' + JSON.stringify(u);
      console.log('  priest companion ' + msg);
      assert.equal(u.alive, 0, msg);
      assert.equal(u.deaths, 0, msg);
      assert.ok(u.heals > 0, msg);
      assert.ok(u.telegraphHits <= 2, 'priest stood in telegraphs: ' + msg);
      for (const [k, v] of Object.entries(u.casts)) total[k] = (total[k] ?? 0) + v;
    }
  }
  console.log('  priest companion casts over 4 fights ' + JSON.stringify(total));
  for (const id of ['priest.mantle', 'priest.psalm3', 'priest.hush']) assert.ok((total[id] ?? 0) > 0, id + ' never used: ' + JSON.stringify(total));
});

test('priest AI: a badly hurt ally gets Tending Rite and Graven Prayer; the rite also clears a harmful effect', () => {
  const world = createWorld({ layout: makeTestLayout(40, 40), seed: 24 });
  const leaderSpec = makeTestMemberSpec('tank', { name: 'Leader', isPlayer: true });
  leaderSpec.stats.maxHp = 3000;
  const leader = world.spawnPartyMember(leaderSpec, { x: 20, z: 20 }, 0);
  const pr = world.spawnPartyMember(specOf({ gear: true, isPlayer: false }), { x: 20, z: 10 }, 0);
  pr.brain = createCompanionBrain('healer');
  const bag = world.spawnEnemy('mob.test.priest_bag', { x: 20, z: 24 }, { inCombat: true });
  bag.threat[leader.id] = 100;
  const casts: Record<string, number> = {};
  let healed = 0;
  let cleansed = false;
  world.applyStatus(leader, 'st.chilled', { srcId: bag.id, duration: 30 });
  const n = Math.round(14 / SIM_DT);
  for (let i = 0; i < n; i++) {
    // something keeps hurting the leader
    if (i % 60 === 0) leader.hp = Math.max(1, leader.hp - 900);
    world.step(SIM_DT);
    for (const ev of world.drainEvents()) {
      if (ev.type === 'abilityRelease' && ev.id === pr.id) casts[ev.abilityId] = (casts[ev.abilityId] ?? 0) + 1;
      if (ev.type === 'heal' && ev.srcId === pr.id && ev.targetId === leader.id) healed += ev.amount;
      if (ev.type === 'statusRemoved' && ev.id === leader.id && ev.statusId === 'st.chilled' && !ev.expired) cleansed = true;
    }
  }
  console.log('  priest heal drill casts ' + JSON.stringify(casts) + ' healed ' + Math.round(healed) + ' cleansed ' + cleansed);
  assert.ok((casts['priest.rite'] ?? 0) > 0, 'rite ' + JSON.stringify(casts));
  assert.ok((casts['priest.prayer'] ?? 0) > 0, 'prayer ' + JSON.stringify(casts));
  assert.ok(healed > 1500, 'healed ' + healed);
  assert.ok(cleansed, 'the debuff was cleansed');
});

test('priest AI: the Undying Canticle raises a fallen companion mid-fight', () => {
  const u = partyFight(23, [...EMBER_PACK], 3, 6);
  console.log('  priest revive fight ' + JSON.stringify(u));
  assert.ok(u.revives >= 1, 'revived: ' + JSON.stringify(u));
  assert.ok((u.casts['priest.ult'] ?? 0) >= 1);
});

test('priest AI: autoplay (solo priest) walks to the objective, fights what it meets and clears it', () => {
  const world = createWorld({ layout: makeTestLayout(70, 30), seed: 41 });
  const objective = { x: 62, z: 15 };
  const fakeRun = { objectivePos: objective, checkpoint: { x: 5, z: 15 } } as unknown as RunState;
  const p = world.spawnPartyMember(specOf({ gear: true, crit: 0.05 }), { x: 5, z: 15 }, Math.PI / 2);
  p.brain = createAutoplayBrain('healer', () => fakeRun);
  const pack = [
    world.spawnEnemy('mob.ember.thrall', { x: 33, z: 14 }, { packId: 4, hpMult: 0.42, dmgMult: 0.7 }),
    world.spawnEnemy('mob.ember.slinger', { x: 36, z: 17 }, { packId: 4, hpMult: 0.42, dmgMult: 0.7 }),
    world.spawnEnemy('mob.ember.hound', { x: 35, z: 12 }, { packId: 4, hpMult: 0.42, dmgMult: 0.7 }),
  ];
  const casts: Record<string, number> = {};
  let died = false;
  let lowest = 1;
  const n = Math.round(90 / SIM_DT);
  for (let i = 0; i < n; i++) {
    world.step(SIM_DT);
    lowest = Math.min(lowest, p.hp / p.stats.maxHp);
    for (const ev of world.drainEvents()) {
      if (ev.type === 'abilityRelease' && ev.id === p.id) casts[ev.abilityId] = (casts[ev.abilityId] ?? 0) + 1;
      if (ev.type === 'death' && ev.id === p.id) died = true;
    }
    if (pack.every((h) => !h.alive) && Math.hypot(p.pos.x - objective.x, p.pos.z - objective.z) < 2) break;
  }
  console.log('  priest autoplay casts ' + JSON.stringify(casts) + ' lowest hp ' + Math.round(lowest * 100) + '%');
  assert.ok(pack.every((h) => !h.alive), 'pack cleared');
  assert.ok(!died, 'survived');
  assert.ok(Math.hypot(p.pos.x - objective.x, p.pos.z - objective.z) < 2, 'reached the objective');
});
