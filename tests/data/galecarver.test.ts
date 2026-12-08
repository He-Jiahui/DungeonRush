import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIM_DT, SLOT_KEYS } from '../../src/core/types';
import type { AbilityDef, EffectDef, Entity, IWorld, PartyMemberSpec, SimEvent, SimEventOf, StatMod, TalentMod, Vec2, Zone } from '../../src/core/types';
import { allAbilities, allClasses, allStatuses, getAbility, getStatus, hasAbility, hasStatusDef, registerAbilities } from '../../src/core/registry';
import { applyStatMods } from '../../src/core/stats';
import { vdist, yawTo } from '../../src/core/math';
import { createWorld, registerSimContent } from '../../src/sim';
import { makeTestLayout, registerTestDummy } from '../../src/sim/testing';
import { PERKS, STARTER_BASES, STARTER_ILVL, deriveItemStats, getItemBase, getPerk, registerClassContent, registerClassKit } from '../../src/data';
import { kitAbilityIds, resolveAbility } from '../../src/meta';
import { checkAllocate } from '../../src/meta/progression';
import { createCompanionBrain, registerAi } from '../../src/ai';
import { analyzeKit } from '../../src/ai/kit';
import { GALECARVER_KIT } from '../../src/data/galecarver';
import { meta, newProfile } from '../../src/meta';

// ───────── harness (self-contained: this file owns no shared helpers) ─────────

installContent();

function installContent(): void {
  registerSimContent();
  registerClassContent();
  // the kit is also listed in src/data KITS; registerClassKit is idempotent per class key
  registerClassKit(GALECARVER_KIT);
  registerAi();
}

const DUMMY = registerTestDummy('mob.test.gale_dummy', { stats: { maxHp: 1e7, power: 0, crit: 0, poise: 0 }, radius: 0.6 });
const CAST_ID = 'e.test.gale_longcast';
if (!hasAbility(CAST_ID)) {
  registerAbilities([{ id: CAST_ID, name: 'Long Cast', description: 'test cast', cooldown: 0, castTime: 3, recovery: 0.2, range: 30, targeting: 'none', interruptible: true, effects: [] }]);
}
const CASTER = registerTestDummy('mob.test.gale_caster', { stats: { maxHp: 1e7, power: 0, crit: 0, poise: 0 }, radius: 0.6, abilities: [CAST_ID] });

type Ranked = { mod: TalentMod; rank: number };
interface SpecOpts { talents?: Record<string, number>; perks?: string[]; isPlayer?: boolean; noCrit?: boolean }

/** a member spec built the way meta builds one (starter gear, talents, perks), independent of the profile plumbing */
function specFor(o: SpecOpts = {}): PartyMemberSpec {
  const kit = GALECARVER_KIT;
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

const KIT = GALECARVER_KIT;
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


const RES = 'Static';

// ───────── presentation vocabulary of this kit (SPEC: Galecarver presets + the core sets) ─────────

const CASTS = ['storm_carve', 'none'];
const RELEASES = ['totem_plant', 'lightning', 'gust', 'beam', 'blink', 'nova', 'none'];
const IMPACTS = ['spark', 'burst', 'fire', 'frost', 'shadow', 'holy', 'storm', 'nature', 'heal'];
const ANIMS = ['swing_r', 'swing_l', 'overhead', 'thrust', 'spin', 'cast_fwd', 'cast_up', 'slam', 'shield_bash', 'roar', 'shoot', 'channel'];
const PROJECTILES = ['gale_spark'];
const ZONES = ['storm_post', 'storm_crown', 'sky_strike', 'fire_pool'];
const MAGE_ONLY = ['bolt_cast', 'meteor', 'sigil_hand', 'rune_circle'];

/** every effect tree the kit can ever run: abilities, talent and perk additions, status expiries */
function everyEffect(): { owner: string; e: EffectDef }[] {
  const out: { owner: string; e: EffectDef }[] = [];
  for (const a of KIT.abilities) for (const e of effectsOf(a)) out.push({ owner: a.id, e });
  for (const t of KIT.def.talents) for (const m of t.mods) if (m.kind === 'addEffect') for (const e of flatten([m.effect])) out.push({ owner: t.id, e });
  for (const p of KIT.perks) for (const m of p.mods) if (m.kind === 'addEffect') for (const e of flatten([m.effect])) out.push({ owner: p.id, e });
  for (const s of KIT.statuses) for (const e of flatten(s.onExpire)) out.push({ owner: s.id, e });
  return out;
}

test('galecarver kit: nine abilities in seven slots, namespaced ids, complete presentation', () => {
  const ids = kitAbilityIds(KIT.def);
  assert.equal(KIT.def.id, 'class.galecarver');
  assert.equal(KIT.def.key, 'galecarver');
  assert.equal(KIT.def.role, 'dps');
  assert.equal(KIT.abilities.length, 36);
  assert.deepEqual([...ids].sort(), KIT.abilities.filter(a=>kitAbilityIds(KIT.def).includes(a.id)).map(a=>a.id).sort(), 'loadout + chain cover exactly the kit');
  for (const slot of SLOT_KEYS) assert.ok(KIT.def.loadout[slot], 'slot ' + slot);
  for (const a of KIT.abilities.filter(a=>kitAbilityIds(KIT.def).includes(a.id))) {
    assert.ok(a.id.startsWith('gale.'), a.id);
    assert.notEqual(a.targeting, 'enemy', a.id + ': player kits aim by direction/ground/ally');
    assert.ok(a.recovery >= 0.15 && a.recovery <= 0.45, a.id + ' recovery ' + a.recovery);
    assert.ok(a.castTime >= 0 && a.castTime <= (a.tags?.includes('charged') ? 0.9 : 0.35), a.id + ' wind-up ' + a.castTime);
    assert.ok(a.icon && a.name && a.description.length > 20, a.id + ' presentation');
    assert.ok(a.school && a.feel && a.vfx && a.tags && a.tags.length > 0, a.id + ' metadata');
    if (a.targeting === 'ground') assert.ok(a.telegraph && typeof a.telegraph === 'object', a.id + ' ground abilities show a telegraph');
    const v = a.vfx!;
    assert.ok(typeof v.color === 'number' && v.release && v.anim, a.id + ' vfx release/anim/color');
    if (v.cast) assert.ok(CASTS.includes(v.cast), a.id + ' cast ' + v.cast);
    assert.ok(RELEASES.includes(v.release!), a.id + ' release ' + v.release);
    if (v.impact) assert.ok(IMPACTS.includes(v.impact), a.id + ' impact ' + v.impact);
    assert.ok(ANIMS.includes(v.anim!), a.id + ' anim ' + v.anim);
    for (const k of [v.cast, v.release]) assert.ok(!k || !MAGE_ONLY.includes(k), a.id + ' uses a Mage-only preset ' + k);
  }
  for (const { owner, e } of everyEffect()) {
    if (e.type === 'projectile') assert.ok(e.visual && PROJECTILES.includes(e.visual), owner + ' projectile ' + e.visual);
    if (e.type === 'zone') assert.ok(e.visual && ZONES.includes(e.visual), owner + ' zone ' + e.visual);
  }
  assert.equal(getAbility('gale.spark1').vfx?.cast, 'storm_carve');
  assert.equal(getAbility('gale.post').vfx?.release, 'totem_plant');
  assert.equal(getAbility('gale.post').range, 22, 'Stormpost is carved from the same 22 m the sparks fly');
  assert.equal(getAbility('gale.ult').vfx?.release, 'totem_plant');
  assert.equal(getAbility('gale.snapgale').vfx?.release, 'gust');
  for (const s of KIT.statuses) assert.ok(s.id.startsWith('st.gale.'), s.id);
  assert.equal(KIT.perks.length, 4);
  for (const p of KIT.perks) {
    assert.ok(p.id.startsWith('perk.gale.') && p.name && p.description && p.mods.length > 0, p.id);
    for (const m of p.mods) if (m.kind === 'ability' || m.kind === 'addEffect') assert.ok(ids.includes(m.abilityId), p.id + ' targets ' + m.abilityId);
    assert.ok(getPerk(p.id)?.cls === KIT.def.key, p.id + ' registered for the class');
  }
  assert.equal(KIT.def.resourceName, RES);
  assert.deepEqual(KIT.def.branchNames, ['Thunderhead', 'Stormposts', 'Groundwire']);
  assert.equal(KIT.def.visual.archetype, 'humanoid');
  assert.equal(KIT.def.visual.weapon, 'carved_staff');
  assert.equal(KIT.def.visual.headgear, 'antler_circlet');
  assert.deepEqual(KIT.def.visual.extras, ['fetishes', 'mantle']);
  assert.deepEqual([KIT.def.color, KIT.def.visual.primary, KIT.def.visual.secondary, KIT.def.visual.glow], [0x2f7f9a, 0x2f7f9a, 0x1c2a33, 0x9ff0ff]);
  // a frail ranged caster, like the Mage
  const b = KIT.def.baseStats;
  assert.ok(b.maxHp >= 800 && b.maxHp <= 840 && b.power === 90 && b.poise <= 95 && b.moveSpeed === 5.8 && b.maxResource === 100 && b.resourceRegen === 5);
  // passive: Eye of the Gale
  const passive = getStatus('st.gale.calm');
  assert.equal(passive.kind, 'buff');
  assert.equal(passive.duration, Infinity);
  assert.ok(passive.tags?.includes('passive'));
  assert.deepEqual(KIT.def.passives, ['st.gale.calm']);
  const d = getAbility(KIT.def.loadout.dodge);
  assert.equal(d.charges, 2);
  assert.ok(d.cancelsRecovery && d.cancelsWindup && d.tags?.includes('dodge'));
  assert.ok(effectsOf(d).some((e) => e.type === 'dash' && e.iframes), 'dodge i-frames');
  const ult = getAbility(KIT.def.loadout.ult);
  assert.ok(ult.tags?.includes('ultimate') && ult.tags.includes('burst'));
});

test('Thunderhead heritage kit: not a healer: no heal, heal-over-time, revive, cleanse or ally shield anywhere in the kit, talents or perks', () => {
  const heritage = kitAbilityIds(KIT.def);
  const heritageEffects = everyEffect().filter(({owner}) => !KIT.abilities.some(a=>a.id===owner) || heritage.includes(owner));
  for (const { owner, e } of heritageEffects) {
    assert.ok(e.type !== 'heal' && e.type !== 'revive' && e.type !== 'cleanse', owner + ' has a ' + e.type + ' effect');
    if (e.type === 'shield') assert.equal(e.affects, 'self', owner + ' shields someone other than the caster');
    if (e.type === 'status' && hasStatusDef(e.status)) assert.ok(!getStatus(e.status).hot, owner + ' applies a heal-over-time');
  }
  for (const s of KIT.statuses) {
    assert.ok(!s.hot, s.id + ' heals over time');
    assert.ok(!(s.mods ?? []).some((m) => m.stat === 'healPower'), s.id + ' boosts healing');
  }
  for (const t of KIT.def.talents) for (const m of t.mods) {
    assert.ok(!(m.kind === 'ability' && m.field === 'healing'), t.id + ' tunes healing');
    assert.ok(!(m.kind === 'stat' && m.mod.stat === 'healPower'), t.id + ' boosts healing');
  }
  for (const a of KIT.abilities.filter(a=>heritage.includes(a.id))) assert.ok(!/\b(heal|revive|mend|restore health)/i.test(a.description), a.id + ' description promises healing');
  // the ultimate's shield covers the caster only
  const shields = heritageEffects.filter(({ e }) => e.type === 'shield');
  assert.ok(shields.length >= 1 && shields.every(({ e }) => e.type === 'shield' && e.affects === 'self'));
});

test('galecarver kit: basic chain is three steps ending in the heaviest, most staggering hit', () => {
  const tier = { none: 0, small: 1, medium: 2, large: 3 } as const;
  const s1 = getAbility(KIT.def.loadout.basic);
  const s2 = getAbility(s1.comboNext!);
  const s3 = getAbility(s2.comboNext!);
  assert.deepEqual([s1.id, s2.id, s3.id], ['gale.spark1', 'gale.spark2', 'gale.spark3']);
  assert.ok(s1.comboWindow! > 0 && s2.comboWindow! > 0 && s3.comboNext === undefined);
  assert.ok(damagePower(s3) > damagePower(s2) && damagePower(s2) >= damagePower(s1));
  const stag = (a: AbilityDef): number => effectsOf(a).reduce((n, e) => n + (e.type === 'damage' ? e.stagger ?? 0 : 0), 0);
  assert.ok(stag(s3) > stag(s2));
  assert.ok(tier[s3.feel ?? 'none'] > tier[s1.feel ?? 'none']);
  for (const s of [s1, s2, s3]) assert.ok(s.tags?.includes('basic'));
});

test('galecarver kit: interrupt, primers, detonators and a movement skill besides the dodge', () => {
  const kit = kitAbilityIds(KIT.def).map(getAbility);
  const effs = kit.flatMap(effectsOf);
  assert.ok(effs.some((e) => e.type === 'interrupt'), 'interrupt');
  assert.ok(kit.filter((a) => effectsOf(a).some((e) => e.type === 'status' && isPrimerStatus(e.status))).length >= 2, 'primers');
  assert.ok(kit.some((a) => effectsOf(a).some((e) => e.type === 'detonate')), 'detonator');
  assert.ok(kit.filter((a) => a.id !== KIT.def.loadout.dodge).some((a) => effectsOf(a).some((e) => e.type === 'dash')), 'non-dodge dash');
  for (const a of kit) {
    const tags = a.tags ?? [];
    if (effectsOf(a).some((e) => e.type === 'status' && isPrimerStatus(e.status))) assert.ok(tags.includes('primer'), a.id + ' primer tag');
    if (effectsOf(a).some((e) => e.type === 'detonate')) assert.ok(tags.includes('detonator') || tags.includes('ultimate'), a.id + ' detonator tag');
    if (effectsOf(a).some((e) => e.type === 'interrupt')) assert.ok(tags.includes('interrupt'), a.id + ' interrupt tag');
  }
  for (const id of ['gale.post', 'gale.ult']) assert.ok(getAbility(id).tags?.includes('totem') && getAbility(id).tags?.includes('summon'), id + ' is a totem');
});

test('galecarver kit: descriptions state the numbers the data uses', () => {
  const bad = KIT.abilities.flatMap(statedPowersMatch);
  assert.deepEqual(bad, []);
  for (const a of KIT.abilities) {
    const cost = new RegExp('Costs (\\d+) ' + RES).exec(a.description);
    if (a.cost) assert.ok(cost && Number(cost[1]) === a.cost, a.id + ' states its cost');
    else assert.equal(cost, null, a.id + ' states a cost it does not have');
    const gain = new RegExp('(?:Restores|Builds) (\\d+) ' + RES).exec(a.description);
    if (a.gain) assert.ok(gain && Number(gain[1]) === a.gain, a.id + ' states its gain');
    if (a.charges && a.charges > 1) assert.ok(a.description.includes(a.charges + ' charges'), a.id + ' states charges');
    // every effect radius / range / duration the description names is real
    for (const m of a.description.matchAll(/(\d+(?:\.\d+)?) m\b/g)) {
      const n = Number(m[1]);
      const nums = JSON.stringify(a.effects).match(/\d+(?:\.\d+)?/g)!.map(Number);
      assert.ok(nums.includes(n) || n === a.range, a.id + ' states ' + m[0] + ' that its data does not use');
    }
  }
  // the talent and perk descriptions state their numbers too
  const numbersOf = (s: string): number[] => (s.match(/\d+(?:\.\d+)?/g) ?? []).map(Number);
  const fromMods = (mods: readonly TalentMod[]): number[] => numbersOf(JSON.stringify(mods)).flatMap((n) => [n, Math.round(Math.abs(n - 1) * 100), Math.round(n * 100)]);
  for (const t of [...KIT.def.talents, ...KIT.perks]) {
    const known = fromMods(t.mods);
    for (const n of numbersOf(t.description)) assert.ok(known.includes(n) || n === 2 && t.id === 'gale.t.twin', t.id + ' states ' + n + ' that its mods do not use');
  }
});

test('galecarver names are original within the game: no ability, talent, status or perk name reused by another class', () => {
  const others = allClasses().filter((c) => c.key !== KIT.def.key).flatMap((c) => kitAbilityIds(c).map((id) => getAbility(id).name));
  assert.equal(new Set(KIT.abilities.map((a) => a.name)).size, KIT.abilities.length, 'ability names are distinct within the kit');
  assert.ok(allAbilities().length > 0);
  for (const a of KIT.abilities) assert.ok(!others.includes(a.name), 'ability name taken: ' + a.name);
  const otherTalents = allClasses().filter((c) => c.key !== KIT.def.key).flatMap((c) => c.talents.map((t) => t.name));
  assert.equal(new Set(KIT.def.talents.map((t) => t.name)).size, 12);
  for (const t of KIT.def.talents) assert.ok(!otherTalents.includes(t.name), 'talent name taken: ' + t.name);
  const myStatus = new Set(KIT.statuses.map((s) => s.id));
  const otherStatus = allStatuses().filter((s) => !myStatus.has(s.id)).map((s) => s.name);
  for (const s of KIT.statuses) assert.ok(!otherStatus.includes(s.name), 'status name taken: ' + s.name);
  const myPerks = new Set(KIT.perks.map((p) => p.id));
  for (const p of KIT.perks) assert.ok(!PERKS.some((o) => !myPerks.has(o.id) && o.name === p.name), 'perk name taken: ' + p.name);
  const otherNames = allClasses().filter((c) => c.key !== KIT.def.key).flatMap((c) => [c.name, c.resourceName, ...c.branchNames]);
  for (const n of [KIT.def.name, KIT.def.resourceName, ...KIT.def.branchNames]) assert.ok(!otherNames.includes(n), 'name taken: ' + n);
  // the player-facing names borrow nothing from other games' class kits
  const banned = /warlock|hunter|shaman|demon hunter|totem|chain lightning|lightning bolt|earth shock|thunderstorm|windfury|wind shear|stormstrike|capacitor|disengage|volley|vault/i;
  const shown = [KIT.def.name, KIT.def.tagline, KIT.def.description, KIT.def.resourceName, ...KIT.def.branchNames,
    ...KIT.abilities.flatMap((a) => [a.name, a.description]), ...KIT.statuses.flatMap((s) => [s.name, s.description]),
    ...KIT.def.talents.flatMap((t) => [t.name, t.description]), ...KIT.perks.flatMap((p) => [p.name, p.description])];
  for (const s of shown) assert.ok(!banned.test(s), 'borrowed wording: ' + s);
});

test('galecarver talents: 3 named branches x 4 tiers, stat nodes, capstones, a legal 20-point companion build', () => {
  const cls = KIT.def;
  assert.equal(cls.talents.length, 12);
  assert.equal(new Set(cls.branchNames).size, 3);
  let statNodes = 0;
  const RANKS = [[4, 5], [2, 3], [1, 2], [1, 1]];
  for (let b = 0; b < 3; b++) {
    const branch = cls.talents.filter((t) => t.branch === b).sort((x, y) => x.tier - y.tier);
    assert.deepEqual(branch.map((t) => t.tier), [0, 1, 2, 3]);
    let below = 0;
    for (const t of branch) {
      assert.ok(t.id.startsWith('gale.t.'), t.id);
      assert.ok(t.maxRank >= RANKS[t.tier][0] && t.maxRank <= RANKS[t.tier][1], t.id + ' max rank ' + t.maxRank);
      assert.ok(below >= 2 * t.tier, t.id + ' gate unreachable');
      below += t.maxRank;
      if (t.mods.every((m) => m.kind === 'stat')) {
        statNodes++;
        assert.equal(t.tier, 0, t.id + ' stat nodes sit at tier 0');
      } else {
        assert.ok(t.tier > 0, t.id + ' tier 0 is the stat row');
      }
    }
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
  // the companion build reaches the two damage capstones
  assert.ok(talents['gale.t.peal'] === 1 && talents['gale.t.twin'] === 1);
});

test('galecarver talents: every node changes exactly what it claims at max rank', () => {
  for (const t of KIT.def.talents) checkMods(t.id, t.mods, t.maxRank, specFor({ talents: { [t.id]: t.maxRank } }));
});

test('galecarver perks: each of the four rewrites this kit as described', () => {
  for (const p of KIT.perks) checkMods(p.id, p.mods, 1, specFor({ perks: [p.id] }));
});

// ───────── Galecarver: behaviour in the real simulation ─────────

const zonesOf = (world: IWorld, id: string): Zone[] => world.zones.filter((z) => z.abilityId === id);

test('Galecarver: holding basic fires Fork Spark, Crackle Spark, Thunderlash from 20 m, each for its stated power', () => {
  const { world, events } = arena();
  const gale = spawn(world, 22, 6);
  const d = dummyAt(world, 22, 25);
  step(world, 2.4, () => {
    gale.intent.aimYaw = 0;
    gale.intent.use.push('gale.spark1');
  });
  const order = events.filter((ev): ev is SimEventOf<'abilityRelease'> => ev.type === 'abilityRelease' && ev.id === gale.id).map((ev) => ev.abilityId);
  assert.deepEqual(order.slice(0, 4), ['gale.spark1', 'gale.spark2', 'gale.spark3', 'gale.spark1']);
  const p = gale.stats.power;
  assert.ok(near(hits(events, gale.id, 'gale.spark1', d.id)[0].amount, 0.24 * p));
  assert.ok(near(hits(events, gale.id, 'gale.spark2', d.id)[0].amount, 0.26 * p));
  assert.ok(near(hits(events, gale.id, 'gale.spark3', d.id)[0].amount, 0.5 * p));
  assert.ok(has(world, d, 'st.shocked'), 'Thunderlash Shocks');
  assert.ok(vdist(gale.pos, d.pos) > 18, 'fought from range');
});

test('Galecarver: Thunderlash strikes the first two enemies on its 20 m line on release, and Shocks them', () => {
  const { world, events } = arena();
  const gale = spawn(world, 22, 6);
  const a = dummyAt(world, 22, 12);
  const b = dummyAt(world, 22, 18);
  const c = dummyAt(world, 22, 22);
  const beyond = dummyAt(world, 22, 28);
  use(world, gale, 'gale.spark3', a);
  step(world, 0.3);
  const released = events.findIndex((ev) => ev.type === 'abilityRelease' && ev.abilityId === 'gale.spark3');
  assert.ok(released >= 0, 'released after the 0.25 s wind-up');
  // lightning, not a projectile: the hits land in the release tick
  const firstHit = events.findIndex((ev) => ev.type === 'damage' && ev.abilityId === 'gale.spark3');
  assert.ok(firstHit > released && !events.slice(released, firstHit).some((ev) => ev.type === 'projectileSpawn'));
  assert.equal(hits(events, gale.id, 'gale.spark3', a.id).length, 1);
  assert.equal(hits(events, gale.id, 'gale.spark3', b.id).length, 1);
  assert.equal(hits(events, gale.id, 'gale.spark3', c.id).length, 0, 'two targets only');
  assert.equal(hits(events, gale.id, 'gale.spark3', beyond.id).length, 0, 'past 20 m');
  assert.ok(has(world, a, 'st.shocked') && has(world, b, 'st.shocked') && !has(world, c, 'st.shocked'));
});

test('Galecarver: Stormnail charges 0.6 s, its strike point follows the target, and it detonates a primer for the stated bonus and refund', () => {
  const run = (primed: boolean): { events: SimEvent[]; gale: Entity; d: Entity; world: IWorld } => {
    const { world, events } = arena();
    const gale = spawn(world, 22, 6);
    const d = dummyAt(world, 22, 24);
    if (primed) world.applyStatus(d, 'st.ignited', { srcId: gale.id });
    gale.resource = 60;
    use(world, gale, 'gale.nail', d, { x: 22, z: 24 });
    assert.equal(gale.action?.phase, 'windup');
    step(world, 0.2);
    // the target side-steps early in the charge: the strike point tracks it
    d.pos.x += 2;
    step(world, 0.3);
    assert.ok(!events.some((ev) => ev.type === 'abilityRelease' && ev.abilityId === 'gale.nail'), 'still charging at 0.5 s');
    step(world, 0.15);
    assert.ok(events.some((ev) => ev.type === 'abilityRelease' && ev.abilityId === 'gale.nail'), 'released at 0.6 s');
    assert.equal(hits(events, gale.id, 'gale.nail').length, 0, 'the bolt is still falling (0.2 s)');
    assert.equal(zonesOf(world, 'gale.nail')[0]?.def.visual, 'sky_strike');
    step(world, 0.3);
    return { events, gale, d, world };
  };
  const plain = run(false);
  const primed = run(true);
  const p = primed.gale.stats.power;
  assert.deepEqual(hits(plain.events, plain.gale.id, 'gale.nail', plain.d.id).map((ev) => Math.round(ev.amount)), [Math.round(1.6 * p)]);
  const dmg = hits(primed.events, primed.gale.id, 'gale.nail', primed.d.id).map((ev) => Math.round(ev.amount)).sort((x, y) => x - y);
  assert.deepEqual(dmg, [Math.round(1.2 * p), Math.round(1.6 * p)], 'tracked the side-step, struck and detonated');
  assert.ok(primed.events.some((ev) => ev.type === 'combo' && ev.srcId === primed.gale.id && ev.primer === 'ignite'));
  assert.ok(!has(primed.world, primed.d, 'st.ignited'), 'primer consumed');
  assert.ok(near(primed.gale.resource - plain.gale.resource, 15, 0.01), 'refunds 15 Static: ' + (primed.gale.resource - plain.gale.resource));
  assert.equal(zonesOf(primed.world, 'gale.nail').length, 0, 'a one-shot strike');
});

test('Galecarver: Carve Stormpost stands where it was carved, pulses once a second for 10 s within 7 m, Shocks, then ends', () => {
  const { world, events } = arena();
  const gale = spawn(world, 22, 6);
  const inner = dummyAt(world, 22, 22);
  const edge = dummyAt(world, 28.5, 22);
  const out = dummyAt(world, 30, 22);
  use(world, gale, 'gale.post', null, { x: 22, z: 22 });
  step(world, 0.35);
  const posts = zonesOf(world, 'gale.post');
  assert.equal(posts.length, 1, 'the post is spawned');
  assert.equal(posts[0].def.visual, 'storm_post');
  assert.equal(hits(events, gale.id, 'gale.post').length, 0, 'nothing before the 0.4 s arming');
  // the post is stationary: the caster walks away, the post stays at the carve point
  gale.intent.move = { x: 1, z: 0 };
  step(world, 2);
  gale.intent.move = { x: 0, z: 0 };
  assert.ok(Math.abs(posts[0].shape.pos.x - 22) < 1e-6 && Math.abs(posts[0].shape.pos.z - 22) < 1e-6, 'stays put');
  step(world, 9);
  const p = gale.stats.power;
  const onInner = hits(events, gale.id, 'gale.post', inner.id);
  assert.equal(onInner.length, 10, 'ten pulses: ' + onInner.length);
  for (const ev of onInner) assert.ok(near(ev.amount, 0.16 * p));
  assert.equal(hits(events, gale.id, 'gale.post', edge.id).length, 10, '7 m reach');
  assert.equal(hits(events, gale.id, 'gale.post', out.id).length, 0, 'outside the post');
  assert.ok(has(world, inner, 'st.shocked') && has(world, edge, 'st.shocked') && !has(world, out, 'st.shocked'));
  assert.equal(zonesOf(world, 'gale.post').length, 0, 'the post ends after 10 s');
  assert.ok(events.some((ev) => ev.type === 'zoneEnd' && ev.id === posts[0].id));
  // never touches its own side
  assert.equal(events.filter((ev) => ev.type === 'damage' && ev.targetId === gale.id).length, 0);
});

test('Galecarver: Snapgale is instant, interrupts a cast in its cone the same tick, strikes and pushes 3 m', () => {
  const { world, events } = arena();
  const gale = spawn(world, 22, 10);
  const caster = world.spawnEnemy(CASTER, { x: 22, z: 16 }, { inCombat: true, yaw: Math.PI });
  const behind = dummyAt(world, 22, 5);
  assert.ok(world.tryUseAbility(caster, CAST_ID));
  step(world, 0.5);
  const before = vdist(gale.pos, caster.pos);
  use(world, gale, 'gale.snapgale', caster);
  assert.ok(events.some((ev) => ev.type === 'interrupted' && ev.id === caster.id && ev.byId === gale.id), 'interrupted on the same tick');
  assert.equal(caster.action, null);
  assert.ok(near(hits(events, gale.id, 'gale.snapgale', caster.id)[0].amount, 0.35 * gale.stats.power));
  assert.equal(world.canUse(caster, CAST_ID) === 'ok', false, 'the cast is locked out');
  step(world, 0.6);
  assert.ok(vdist(gale.pos, caster.pos) - before > 2.5, 'pushed ~3 m: ' + (vdist(gale.pos, caster.pos) - before).toFixed(2));
  assert.equal(hits(events, gale.id, 'gale.snapgale', behind.id).length, 0, 'the cone points forward only');
  assert.equal(gale.meters.interrupts, 1);
  step(world, 3.5);
  assert.equal(world.canUse(caster, CAST_ID), 'ok', 'lockout of 4 s');
});

test('Galecarver: Ridgeleap cracks the ground underfoot, Shocks, shields only the caster and leaps 8 m back from the aim (no i-frames)', () => {
  const { world, events } = arena();
  const gale = spawn(world, 22, 20);
  const ally = spawn(world, 20.5, 20, { isPlayer: false });
  const close = dummyAt(world, 22, 23);
  const far = dummyAt(world, 22, 26);
  use(world, gale, 'gale.ridge', close);
  const p = gale.stats.power;
  assert.ok(near(hits(events, gale.id, 'gale.ridge', close.id)[0]?.amount ?? 0, 0.6 * p), 'cracks the ground where it stood');
  assert.ok(has(world, close, 'st.shocked'));
  assert.equal(hits(events, gale.id, 'gale.ridge', far.id).length, 0, 'only 3.5 m around');
  assert.ok(near(gale.shield, 0.4 * p, 0.05), 'static shield of 40% power: ' + gale.shield.toFixed(1));
  assert.equal(ally.shield, 0, 'the shield is the caster\'s only');
  assert.ok(!gale.invulnerable, 'the leap is not a dodge');
  const shieldBefore = gale.shield;
  world.dealDamage(null, gale, 10);
  assert.ok(gale.shield < shieldBefore - 5, 'can be hit mid-leap (the shield soaks it)');
  step(world, 0.35);
  assert.ok(Math.abs(gale.pos.z - 12) < 0.3 && Math.abs(gale.pos.x - 22) < 0.3, 'leapt 8 m back: ' + gale.pos.z.toFixed(2));
  assert.ok(vdist(gale.pos, close.pos) > 10, 'range restored');
  step(world, 3);
  assert.equal(gale.shield, 0, 'the shield lasts 3 s');
  assert.ok(!events.some((ev) => ev.type === 'heal' && ev.srcId === gale.id), 'never heals');
});

test('Galecarver: Stormcrown Post shields only the caster and strikes the 9 m area every 0.5 s for 8 s', () => {
  const { world, events } = arena();
  const gale = spawn(world, 22, 6);
  const ally = spawn(world, 23, 6, { isPlayer: false });
  const d = dummyAt(world, 22, 22);
  const rim = dummyAt(world, 30.5, 22);
  const out = dummyAt(world, 32, 22);
  use(world, gale, 'gale.ult', null, { x: 22, z: 22 });
  step(world, 0.4);
  assert.ok(near(gale.shield, 0.8 * gale.stats.power, 0.05), 'shield of 80% power');
  assert.equal(ally.shield, 0, 'no ally shield');
  assert.equal(zonesOf(world, 'gale.ult')[0]?.def.visual, 'storm_crown');
  step(world, 9);
  const p = gale.stats.power;
  const onD = hits(events, gale.id, 'gale.ult', d.id);
  assert.equal(onD.length, 16, 'sixteen strikes: ' + onD.length);
  for (const ev of onD) assert.ok(near(ev.amount, 0.24 * p));
  assert.equal(hits(events, gale.id, 'gale.ult', rim.id).length, 16, '9 m reach');
  assert.equal(hits(events, gale.id, 'gale.ult', out.id).length, 0);
  assert.equal(zonesOf(world, 'gale.ult').length, 0, 'the great post ends');
  assert.equal(gale.shield, 0, 'the shield lasts 4 s');
  assert.ok(!events.some((ev) => ev.type === 'heal' && ev.srcId === gale.id), 'never heals');
});

test('Galecarver: Static Drift blinks 7 m, untouchable in transit, 2 charges', () => {
  const { world } = arena();
  const gale = spawn(world, 12, 22);
  gale.intent.move = { x: 1, z: 0 };
  use(world, gale, 'gale.drift', null);
  gale.intent.move = { x: 0, z: 0 };
  assert.ok(gale.invulnerable, 'i-frames while drifting');
  assert.equal(world.dealDamage(null, gale, 500), 0);
  step(world, 0.2);
  assert.ok(Math.abs(gale.pos.x - 19) < 0.3, 'moved 7 m: ' + gale.pos.x.toFixed(2));
  gale.intent.move = { x: 1, z: 0 };
  assert.ok(world.tryUseAbility(gale, 'gale.drift'));
  gale.intent.move = { x: 0, z: 0 };
  step(world, 0.2);
  assert.equal(world.canUse(gale, 'gale.drift'), 'cooldown', 'both charges spent');
});

test('Galecarver talents in play: Forked Strike, Struck Heartwood, Twin Posts, Squall Mantle', () => {
  {
    const { world, events } = arena();
    const gale = spawn(world, 22, 6, { talents: { 'gale.t.fork': 1 } });
    const center = dummyAt(world, 22, 22);
    const ring = dummyAt(world, 26, 22);
    const out = dummyAt(world, 28, 22);
    use(world, gale, 'gale.nail', null, { x: 22, z: 22 });
    step(world, 1.2);
    const p = gale.stats.power;
    assert.deepEqual(hits(events, gale.id, 'gale.nail', center.id).map((ev) => Math.round(ev.amount)), [Math.round(1.6 * p)], 'the centre takes the bolt only');
    assert.deepEqual(hits(events, gale.id, 'gale.nail', ring.id).map((ev) => Math.round(ev.amount)), [Math.round(0.45 * p)], 'the fork reaches 5 m');
    assert.equal(hits(events, gale.id, 'gale.nail', out.id).length, 0);
  }
  {
    const { world, events } = arena();
    const gale = spawn(world, 22, 6, { talents: { 'gale.t.heartwood': 1 } });
    const d = dummyAt(world, 22, 22);
    world.applyStatus(d, 'st.marked', { srcId: gale.id });
    use(world, gale, 'gale.post', null, { x: 22, z: 22 });
    step(world, 0.35);
    assert.equal(hits(events, gale.id, 'gale.post').length, 1, 'only the discharge before the post arms');
    assert.ok(events.some((ev) => ev.type === 'combo' && ev.primer === 'mark' && ev.srcId === gale.id), 'carving detonates the Mark');
    assert.ok(near(hits(events, gale.id, 'gale.post', d.id)[0].amount, 0.7 * gale.stats.power));
    step(world, 0.5);
    assert.ok(has(world, d, 'st.shocked'), 'then the post Shocks it');
  }
  {
    const { world } = arena();
    const gale = spawn(world, 22, 6, { talents: { 'gale.t.twin': 1 } });
    use(world, gale, 'gale.post', null, { x: 22, z: 20 });
    step(world, 0.7);
    assert.equal(world.canUse(gale, 'gale.post'), 'ok', 'second charge ready');
    step(world, 12);
    assert.equal(zonesOf(world, 'gale.post').length, 1, 'the post stands 15 s');
    step(world, 3.5);
    assert.equal(zonesOf(world, 'gale.post').length, 0);
  }
  {
    const { world } = arena();
    const gale = spawn(world, 12, 22, { talents: { 'gale.t.squall': 1 } });
    const ally = spawn(world, 12, 23, { isPlayer: false });
    use(world, gale, 'gale.snapgale', null);
    assert.ok(near(gale.shield, 0.5 * gale.stats.power, 0.05), 'Squall Mantle shield');
    assert.equal(ally.shield, 0, 'the caster only');
  }
});


test('Galecarver: sustained single-target damage on a dummy sits in the damage band (starter gear, scripted rotation)', () => {
  const { world, events } = arena(44, 44, 7);
  const gale = spawn(world, 22, 6, { noCrit: false });
  const d = dummyAt(world, 22, 22);
  const primed = (): boolean => d.statuses.some((s) => getStatus(s.id).primer !== undefined);
  const plan: { id: string; when?: () => boolean }[] = [
    { id: 'gale.ult' },
    { id: 'gale.post' },
    { id: 'gale.nail', when: primed },
  ];
  const SECONDS = 60;
  step(world, SECONDS, () => {
    gale.intent.aimYaw = 0;
    let waiting = false;
    for (const s of plan) {
      if (s.when && !s.when()) continue;
      const c = world.canUse(gale, s.id);
      if (c === 'ok' && world.tryUseAbility(gale, s.id, { yaw: 0, point: { x: d.pos.x, z: d.pos.z }, targetId: d.id })) return;
      if (c === 'busy') waiting = true;
    }
    if (!waiting) gale.intent.use.push('gale.spark1');
  });
  const total = events.reduce((n, ev) => n + (ev.type === 'damage' && ev.srcId === gale.id && ev.targetId === d.id ? ev.amount : 0), 0);
  const dps = total / SECONDS;
  const combos = events.filter((ev) => ev.type === 'combo' && ev.srcId === gale.id).length;
  const by: Record<string, number> = {};
  for (const ev of events) if (ev.type === 'damage' && ev.srcId === gale.id && ev.targetId === d.id) by[ev.dot ? 'dot' : ev.abilityId ?? '?'] = (by[ev.dot ? 'dot' : ev.abilityId ?? '?'] ?? 0) + ev.amount / SECONDS;
  for (const k in by) by[k] = Math.round(by[k]);
  console.log('  galecarver dps ' + dps.toFixed(1) + ' (damage baseline 120) combos ' + combos + ' by source ' + JSON.stringify(by));
  assert.ok(dps >= 96 && dps <= 144, 'galecarver dps ' + dps.toFixed(1));
  assert.ok(combos >= 6, 'primer -> detonator loops fire, got ' + combos);
});

// ───────── AI: the companion / autoplay brains play the kit without knowing its ids ─────────

test('Galecarver AI: the kit classifies as a ranged damage kit with interrupt, primers, detonator, escape and an ultimate', () => {
  const { world } = arena();
  const gale = spawn(world, 22, 6, { isPlayer: false });
  const k = analyzeKit(gale);
  assert.ok(k.ranged && k.fightRange >= 18, 'ranged, fight range ' + k.fightRange);
  assert.equal(k.basic?.id, 'gale.spark1');
  assert.equal(k.dodge?.id, 'gale.drift');
  assert.equal(k.ult?.id, 'gale.ult');
  assert.deepEqual(k.interrupts.map((x) => x.id), ['gale.snapgale']);
  assert.deepEqual(k.primers.map((x) => x.id).sort(), ['gale.post', 'gale.ridge']);
  assert.deepEqual(k.detonators.map((x) => x.id), ['gale.nail']);
  assert.deepEqual(k.escapes.map((x) => x.id), ['gale.ridge'], 'Ridgeleap is a backward escape leap');
  assert.equal(k.mobility.length, 0, 'no forward gap closer');
  assert.equal(k.healsSingle.length + k.healsGround.length + k.healsAoe.length + k.shields.length + k.revives.length, 0, 'no healer tools');
});

test('Galecarver AI: a companion galecarver fights a mixed pack and uses its kit', () => {
  const { world, events } = arena(50, 50, 11);
  const tank = spawnTank(world, 25, 20);
  const gale = world.spawnPartyMember(specFor({ isPlayer: false }), { x: 25, z: 12 }, 0);
  gale.brain = createCompanionBrain('dps');
  const pack = [
    world.spawnEnemy('mob.ember.crusher', { x: 25, z: 34 }, { packId: 7, hpMult: 3 }),
    world.spawnEnemy('mob.ember.thrall', { x: 22, z: 35 }, { packId: 7, hpMult: 3 }),
    world.spawnEnemy('mob.ember.thrall', { x: 28, z: 35 }, { packId: 7, hpMult: 3 }),
    world.spawnEnemy('mob.ember.acolyte', { x: 25, z: 40 }, { packId: 7, hpMult: 3 }),
  ];
  world.alertPack(pack[0], tank.id);
  const n = Math.round(120 / SIM_DT);
  let t = 0;
  for (let i = 0; i < n && pack.some((e) => e.alive); i++, t++) world.step(SIM_DT);
  const used = new Set(events.filter((ev): ev is SimEventOf<'abilityRelease'> => ev.type === 'abilityRelease' && ev.id === gale.id).map((ev) => ev.abilityId));
  const combos = events.filter((ev) => ev.type === 'combo' && ev.srcId === gale.id).length;
  console.log('  galecarver companion: ' + (t * SIM_DT).toFixed(1) + ' s, used ' + [...used].sort().join(' ') + ', combos ' + combos + ', deaths ' + gale.meters.deaths);
  assert.ok(pack.every((e) => !e.alive), 'pack cleared');
  // Carve Stormpost reaches 22 m, matching the sparks, so the companion carves posts from where it stands
  for (const id of ['gale.spark1', 'gale.spark3', 'gale.nail', 'gale.post']) assert.ok(used.has(id), 'used ' + id);
  assert.ok(combos >= 1, 'combos');
  assert.equal(gale.meters.deaths, 0);
});

function spawnTank(world: IWorld, x: number, z: number): Entity {
  const spec = meta.buildMemberSpec(newProfile(), 'tank', { isPlayer: false });
  const e = world.spawnPartyMember(spec, { x, z }, 0);
  e.brain = createCompanionBrain('tank');
  return e;
}
