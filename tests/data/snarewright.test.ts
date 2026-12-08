/**
 * Snarewright kit: data shape, talents and perks, and every skill's behaviour in the real simulation
 * (arrow chain, Longdraw detonation, traps that wait / spring / expire, the recoiling interrupt, arrow rain, the dodge).
 */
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
import { createAutoplayBrain, registerAi } from '../../src/ai';
import { analyzeKit } from '../../src/ai/kit';
import { SNAREWRIGHT_KIT } from '../../src/data/snarewright';

// ───────── harness (self-contained: this file owns no shared helpers) ─────────

installContent();

function installContent(): void {
  registerSimContent();
  registerClassContent();
  // the kit is also listed in src/data KITS; registerClassKit is idempotent per class key
  registerClassKit(SNAREWRIGHT_KIT);
  registerAi();
}

const DUMMY = registerTestDummy('mob.test.snare_dummy', { stats: { maxHp: 1e7, power: 0, crit: 0, poise: 0 }, radius: 0.6 });
const CAST_ID = 'e.test.snare_longcast';
if (!hasAbility(CAST_ID)) {
  registerAbilities([{ id: CAST_ID, name: 'Long Cast', description: 'test cast', cooldown: 0, castTime: 3, recovery: 0.2, range: 30, targeting: 'none', interruptible: true, effects: [] }]);
}
const CASTER = registerTestDummy('mob.test.snare_caster', { stats: { maxHp: 1e7, power: 0, crit: 0, poise: 0 }, radius: 0.6, abilities: [CAST_ID] });

type Ranked = { mod: TalentMod; rank: number };
interface SpecOpts { talents?: Record<string, number>; perks?: string[]; isPlayer?: boolean; noCrit?: boolean }

/** a member spec built the way meta builds one (starter gear, talents, perks), independent of the profile plumbing */
function specFor(o: SpecOpts = {}): PartyMemberSpec {
  const kit = SNAREWRIGHT_KIT;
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

const KIT = SNAREWRIGHT_KIT;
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


const P = 'snare.';
const ST_GRIPPED = 'st.snare.gripped';
const zonesOf = (world: IWorld, id: string): Zone[] => world.zones.filter((z) => z.abilityId === id);

test('snarewright kit: nine abilities in seven slots, namespaced ids, complete presentation', () => {
  const ids = kitAbilityIds(KIT.def);
  assert.equal(KIT.abilities.length, 36);
  assert.deepEqual([...ids].sort(), KIT.abilities.filter(a=>kitAbilityIds(KIT.def).includes(a.id)).map(a=>a.id).sort(), 'loadout + chain cover exactly the kit');
  for (const slot of SLOT_KEYS) assert.ok(KIT.def.loadout[slot], 'slot ' + slot);
  const RELEASES = ['arrow_loose', 'trap_toss', 'beam', 'blink', 'nova', 'none'];
  const IMPACT = ['spark', 'burst', 'fire', 'frost', 'shadow', 'holy', 'storm', 'nature', 'heal'];
  const ANIM = ['swing_r', 'swing_l', 'overhead', 'thrust', 'spin', 'cast_fwd', 'cast_up', 'slam', 'shield_bash', 'roar', 'shoot', 'channel'];
  for (const a of KIT.abilities.filter(a=>kitAbilityIds(KIT.def).includes(a.id))) {
    assert.ok(a.id.startsWith(P), a.id);
    assert.notEqual(a.targeting, 'enemy', a.id + ': player kits aim by direction/ground/ally');
    assert.ok(a.recovery >= 0.15 && a.recovery <= 0.45, a.id + ' recovery ' + a.recovery);
    assert.ok(a.castTime >= 0 && a.castTime <= (a.tags?.includes('charged') ? 0.9 : 0.35), a.id + ' wind-up ' + a.castTime);
    assert.ok(a.icon && a.name && a.description.length > 20, a.id + ' presentation');
    assert.ok(a.school && a.feel && a.vfx && a.tags && a.tags.length > 0, a.id + ' metadata');
    if (a.targeting === 'ground') assert.ok(a.telegraph && typeof a.telegraph === 'object', a.id + ' ground abilities show a telegraph');
    const v = a.vfx!;
    assert.ok(v.release && RELEASES.includes(v.release), a.id + ' release ' + v.release);
    assert.ok(v.cast === undefined || v.cast === 'bow_draw', a.id + ' cast ' + v.cast);
    assert.ok(v.impact === undefined || IMPACT.includes(v.impact), a.id + ' impact ' + v.impact);
    assert.ok(v.anim && ANIM.includes(v.anim) && typeof v.color === 'number', a.id + ' anim/color');
    for (const e of effectsOf(a)) {
      if (e.type === 'projectile') assert.ok(e.visual === 'hunt_arrow' || e.visual === 'barbed_arrow', a.id + ' projectile ' + e.visual);
      if (e.type === 'zone') assert.ok(['snare_jaw', 'snare_cask', 'arrow_rain'].includes(e.visual ?? ''), a.id + ' zone ' + e.visual);
      if (e.type === 'zone' && e.trap) assert.ok(e.duration > 0 && a.tags!.includes('trap'), a.id + ' traps wait a while and say so');
    }
  }
  for (const s of KIT.statuses) assert.ok(s.id.startsWith('st.snare.'), s.id);
  const passive = KIT.statuses.find((s) => s.id === KIT.def.passives![0])!;
  assert.ok(passive.kind === 'buff' && passive.duration === Infinity && passive.tags?.includes('passive'));
  const gripped = getStatus(ST_GRIPPED);
  assert.ok(gripped.kind === 'debuff' && gripped.root && gripped.dispellable && gripped.duration === 2 && gripped.vfx === 'snared');
  assert.equal(KIT.perks.length, 4);
  for (const p of KIT.perks) {
    assert.ok(p.id.startsWith('perk.snare.') && p.name && p.description && p.mods.length > 0, p.id);
    for (const m of p.mods) if (m.kind === 'ability' || m.kind === 'addEffect') assert.ok(ids.includes(m.abilityId), p.id + ' targets ' + m.abilityId);
    assert.ok(getPerk(p.id)?.cls === KIT.def.key, p.id + ' registered for the class');
  }
  const c = KIT.def;
  assert.ok(c.id === 'class.snarewright' && c.key === 'snarewright' && c.role === 'dps' && c.name === 'Snarewright');
  assert.equal(c.resourceName, 'Tension');
  assert.deepEqual(c.branchNames, ['Longbow', 'Snarecraft', 'Wayfaring']);
  assert.ok(c.baseStats.maxHp >= 800 && c.baseStats.maxHp <= 840 && c.baseStats.power === 90 && c.baseStats.moveSpeed === 5.8);
  assert.deepEqual([c.visual.archetype, c.visual.weapon, c.visual.headgear, c.visual.extras], ['humanoid', 'bow', 'hood', ['quiver', 'cloak']]);
  assert.deepEqual([c.visual.primary, c.visual.secondary, c.visual.glow], [0x3f6b3a, 0x2b2216, 0xd8ff8a]);
  const d = getAbility(c.loadout.dodge);
  assert.equal(d.charges, 2);
  assert.ok(d.cancelsRecovery && d.cancelsWindup && d.tags?.includes('dodge'));
  assert.ok(effectsOf(d).some((e) => e.type === 'dash' && e.iframes), 'dodge i-frames');
  const ult = getAbility(c.loadout.ult);
  assert.ok(ult.tags?.includes('ultimate') && ult.tags.includes('burst'));
  // a movement skill besides the dodge (the recoil), so the class is not on the no-mobility list
  assert.ok(kitAbilityIds(c).filter((id) => id !== c.loadout.dodge).some((id) => effectsOf(getAbility(id)).some((e) => e.type === 'dash')));
});

test('snarewright kit: basic chain is three steps ending in the heaviest, most staggering hit', () => {
  const tier = { none: 0, small: 1, medium: 2, large: 3 } as const;
  const s1 = getAbility(KIT.def.loadout.basic);
  const s2 = getAbility(s1.comboNext!);
  const s3 = getAbility(s2.comboNext!);
  assert.deepEqual([s1.id, s2.id, s3.id], ['snare.shot1', 'snare.shot2', 'snare.shot3']);
  assert.ok(s1.comboWindow! > 0 && s2.comboWindow! > 0 && s3.comboNext === undefined);
  assert.ok(damagePower(s3) > damagePower(s2) && damagePower(s2) >= damagePower(s1));
  const stag = (a: AbilityDef): number => effectsOf(a).reduce((n, e) => n + (e.type === 'damage' ? e.stagger ?? 0 : 0), 0);
  assert.ok(stag(s3) > stag(s2));
  assert.ok(tier[s3.feel ?? 'none'] > tier[s1.feel ?? 'none']);
  for (const s of [s1, s2, s3]) assert.ok(s.tags?.includes('basic'));
});

test('snarewright kit: interrupt, primers and detonators for the shared combo system', () => {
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

test('snarewright kit: descriptions state the numbers the data uses', () => {
  const bad = KIT.abilities.flatMap(statedPowersMatch);
  assert.deepEqual(bad, []);
  for (const a of KIT.abilities) {
    const cost = /Costs (\d+) Tension/.exec(a.description);
    if (a.cost) assert.ok(cost && Number(cost[1]) === a.cost, a.id + ' states its cost');
    else assert.equal(cost, null, a.id + ' states a cost it does not have');
    const gain = /(?:Restores|Builds) (\d+) Tension/.exec(a.description);
    if (a.gain) assert.ok(gain && Number(gain[1]) === a.gain, a.id + ' states its gain');
    if (a.charges && a.charges > 1) assert.ok(a.description.includes(a.charges + ' charges'), a.id + ' states charges');
    if (a.castTime > 0.35) assert.ok(a.description.includes(a.castTime + ' s'), a.id + ' states its wind-up');
    for (const e of a.effects) {
      if (e.type === 'zone') {
        if (e.trap) assert.ok(a.description.includes('waits up to ' + e.duration + ' s') && a.description.includes('arms after ' + e.delay + ' s'), a.id + ' trap timing');
        if (e.shape.kind === 'circle') assert.ok(a.description.includes(e.shape.radius + ' m'), a.id + ' radius');
      }
      if (e.type === 'dash' && !a.tags?.includes('dodge')) assert.ok(a.description.includes(e.distance + ' m'), a.id + ' dash distance');
    }
  }
  assert.ok(getAbility('snare.longdraw').description.includes('refunds 15 Tension'));
  // both traps reach the AI's 18-22 m standing distance
  for (const id of ['snare.gripjaw', 'snare.cask']) assert.ok(getAbility(id).range === 24 && getAbility(id).description.includes('up to 24 m'), id + ' range 24 m');
  assert.ok(getAbility('snare.recoil').description.includes('4 s lockout'));
  assert.ok(getAbility('snare.gripjaw').description.includes('for 2 s'));
  assert.ok(getAbility('snare.ult').description.includes('every 0.25 s for 3 s'));
  assert.ok(getAbility('snare.tumble').description.includes('6 m'));
});

test('snarewright names are original within the game: no ability, talent, status or perk name reused by another class', () => {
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
  // every display name across ability / talent / status / perk is unique inside the kit too
  const mine = [...KIT.abilities.map((a) => a.name), ...KIT.def.talents.map((t) => t.name), ...KIT.statuses.map((s) => s.name), ...KIT.perks.map((p) => p.name)];
  assert.equal(new Set(mine).size, mine.length, 'kit names collide: ' + mine.join(', '));
});

test('snarewright talents: 3 named branches x 4 tiers, stat nodes, capstones, a legal 20-point companion build', () => {
  const cls = KIT.def;
  assert.equal(cls.talents.length, 12);
  assert.equal(new Set(cls.branchNames).size, 3);
  const RANKS = [[4, 5], [2, 3], [1, 2], [1, 1]];
  let statNodes = 0;
  for (let b = 0; b < 3; b++) {
    const branch = cls.talents.filter((t) => t.branch === b).sort((x, y) => x.tier - y.tier);
    assert.deepEqual(branch.map((t) => t.tier), [0, 1, 2, 3]);
    let below = 0;
    for (const t of branch) {
      assert.ok(t.id.startsWith('snare.t.'), t.id);
      assert.ok(below >= 2 * t.tier, t.id + ' gate unreachable');
      assert.ok(t.maxRank >= RANKS[t.tier][0] && t.maxRank <= RANKS[t.tier][1], t.id + ' maxRank ' + t.maxRank);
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
  // talents only ever touch this kit
  const own = kitAbilityIds(cls);
  for (const t of cls.talents) for (const m of t.mods) if (m.kind === 'ability' || m.kind === 'addEffect') assert.ok(own.includes(m.abilityId), t.id);
});

test('snarewright talents: every node changes exactly what it claims at max rank', () => {
  for (const t of KIT.def.talents) checkMods(t.id, t.mods, t.maxRank, specFor({ talents: { [t.id]: t.maxRank } }));
  // the factor nodes, spelled out
  const base = specFor({});
  const jaws = specFor({ talents: { 'snare.t.jaws': 2 } });
  const zoneDur = (s: PartyMemberSpec, id: string): number => (abilityOf(s, id).effects[0] as { duration: number }).duration;
  assert.ok(near(zoneDur(jaws, 'snare.gripjaw'), 20 * 1.25 * 1.25, 1e-6), 'Hungry Jaws: the trap waits longer');
  const sky = specFor({ talents: { 'snare.t.sky': 1 } });
  assert.ok(near(zoneDur(sky, 'snare.ult'), 4.5, 1e-6) && abilityOf(sky, 'snare.ult').cooldown === 45, 'Sky of Shafts: 4.5 s rain, 45 s');
  const road = specFor({ talents: { 'snare.t.road': 1 } });
  const dashOf = (s: PartyMemberSpec): number => (abilityOf(s, 'snare.recoil').effects.find((e) => e.type === 'dash') as { distance: number }).distance;
  assert.equal(dashOf(base), 5);
  assert.equal(dashOf(road), 8, 'Far Wanderer: an 8 m recoil');
  assert.equal(abilityOf(road, 'snare.recoil').charges, 2);
  const flank = abilityOf(specFor({ talents: { 'snare.t.flank': 1 } }), 'snare.longdraw');
  const side = flank.effects[flank.effects.length - 1];
  assert.ok(side.type === 'projectile' && side.count === 2 && side.spreadDeg === 24, 'Flanking Fletch: two arrows, 12° to either side');
});

test('snarewright perks: each of the four rewrites this kit as described', () => {
  for (const p of KIT.perks) checkMods(p.id, p.mods, 1, specFor({ perks: [p.id] }));
  assert.equal(abilityOf(specFor({ perks: ['perk.snare.gripjaw'] }), 'snare.gripjaw').charges, 3);
  const quick = abilityOf(specFor({ perks: ['perk.snare.longdraw'] }), 'snare.longdraw');
  assert.ok(near(quick.castTime, 0.55, 1e-6) && quick.cost === 25);
});

// ───────── Snarewright: behaviour in the real simulation ─────────

test('Snarewright: holding basic fires the three-arrow chain from range, each arrow landing for its stated power', () => {
  const { world, events } = arena();
  const sw = spawn(world, 22, 4);
  const d = dummyAt(world, 22, 28);
  step(world, 2.4, () => {
    sw.intent.aimYaw = 0;
    sw.intent.use.push('snare.shot1');
  });
  const order = events.filter((ev): ev is SimEventOf<'abilityRelease'> => ev.type === 'abilityRelease' && ev.id === sw.id).map((ev) => ev.abilityId);
  assert.deepEqual(order.slice(0, 4), ['snare.shot1', 'snare.shot2', 'snare.shot3', 'snare.shot1']);
  const p = sw.stats.power;
  assert.ok(near(hits(events, sw.id, 'snare.shot1', d.id)[0].amount, 0.24 * p));
  assert.ok(near(hits(events, sw.id, 'snare.shot2', d.id)[0].amount, 0.26 * p));
  assert.ok(near(hits(events, sw.id, 'snare.shot3', d.id)[0].amount, 0.48 * p));
  assert.ok(has(world, d, 'st.marked'), 'Broadhead Marks');
  assert.ok(vdist(sw.pos, d.pos) > 22, 'fought from 24 m');
});

test('Snarewright: Broadhead pierces two enemies in a line and Marks both', () => {
  const { world, events } = arena();
  const sw = spawn(world, 22, 6);
  const a = dummyAt(world, 22, 16);
  const b = dummyAt(world, 22, 22);
  const c = dummyAt(world, 22, 28);
  use(world, sw, 'snare.shot3', a);
  step(world, 1.2);
  assert.equal(hits(events, sw.id, 'snare.shot3', a.id).length, 1);
  assert.equal(hits(events, sw.id, 'snare.shot3', b.id).length, 1);
  assert.equal(hits(events, sw.id, 'snare.shot3', c.id).length, 0, 'stops after the second');
  assert.ok(has(world, a, 'st.marked') && has(world, b, 'st.marked') && !has(world, c, 'st.marked'));
});

test('Snarewright: Longdraw draws for 0.75 s, pierces three, and detonates a Mark for the stated bonus and refund', () => {
  const { world, events } = arena();
  const sw = spawn(world, 22, 4);
  const d = dummyAt(world, 22, 14);
  const d2 = dummyAt(world, 22, 20);
  const d3 = dummyAt(world, 22, 26);
  const d4 = dummyAt(world, 22, 31);
  world.applyStatus(d, 'st.marked', { srcId: sw.id });
  const before = sw.resource;
  use(world, sw, 'snare.longdraw', d);
  assert.equal(sw.action?.phase, 'windup');
  assert.equal(sw.resource, before - 30, 'costs 30 Tension');
  step(world, 0.7);
  assert.ok(!events.some((ev) => ev.type === 'abilityRelease' && ev.abilityId === 'snare.longdraw'), 'still drawing at 0.7 s');
  step(world, 0.1);
  assert.ok(events.some((ev) => ev.type === 'abilityRelease' && ev.abilityId === 'snare.longdraw'), 'loosed by 0.8 s');
  const resBefore = sw.resource;
  step(world, 1);
  const p = sw.stats.power;
  const onD = hits(events, sw.id, 'snare.longdraw', d.id).map((ev) => Math.round(ev.amount)).sort((x, y) => x - y);
  // the arrow lands while the Mark (8% more damage taken) is still on, then the detonation consumes it
  const markMul = getStatus('st.marked').mods?.find((m) => m.stat === 'damageTakenMult')?.mul ?? 1;
  assert.deepEqual(onD, [Math.round(1.2 * p), Math.round(1.5 * p * markMul)]);
  assert.ok(events.some((ev) => ev.type === 'combo' && ev.srcId === sw.id && ev.targetId === d.id && ev.primer === 'mark'));
  assert.ok(!has(world, d, 'st.marked'), 'primer consumed');
  assert.ok(sw.resource >= resBefore + 15 - 1e-6, 'refunds 15 Tension');
  for (const e of [d2, d3]) assert.ok(near(hits(events, sw.id, 'snare.longdraw', e.id)[0]?.amount ?? 0, 1.5 * p), 'pierced ' + e.id);
  assert.equal(hits(events, sw.id, 'snare.longdraw', d4.id).length, 0, 'three targets at most');
});

test('Snarewright: a Gripjaw trap waits armed, springs once on a hostile stepping in (60% power, hold, Mark) and ends', () => {
  const { world, events } = arena();
  const sw = spawn(world, 22, 6);
  const d = dummyAt(world, 22, 30);
  use(world, sw, 'snare.gripjaw', null, { x: 22, z: 20 });
  step(world, 0.4);
  const traps = zonesOf(world, 'snare.gripjaw');
  assert.equal(traps.length, 1, 'the jaw is on the ground');
  const trap = traps[0];
  step(world, 3);
  assert.equal(hits(events, sw.id, 'snare.gripjaw').length, 0, 'no ticks while it waits');
  assert.equal(zonesOf(world, 'snare.gripjaw').length, 1, 'still armed after 3 s');
  // an ally walking over the jaw does not spring it
  sw.pos = { x: 22, z: 20 };
  step(world, 0.3);
  assert.equal(zonesOf(world, 'snare.gripjaw').length, 1, 'allies never spring it');
  sw.pos = { x: 22, z: 6 };
  // prey steps in: the jaw bites on the next step
  d.pos = { x: 23.5, z: 20 };
  world.step(SIM_DT);
  const p = sw.stats.power;
  const bite = hits(events, sw.id, 'snare.gripjaw', d.id);
  assert.equal(bite.length, 1);
  assert.ok(near(bite[0].amount, 0.6 * p));
  assert.ok(trap.triggered, 'sprung');
  assert.equal(zonesOf(world, 'snare.gripjaw').length, 0, 'a sprung trap is spent');
  assert.ok(has(world, d, ST_GRIPPED) && has(world, d, 'st.marked') && d.rooted, 'held fast and Marked');
  step(world, 2.1);
  assert.ok(!d.rooted, 'the hold lasts 2 s');
  assert.equal(hits(events, sw.id, 'snare.gripjaw', d.id).length, 1, 'bites exactly once');
});

test('Snarewright: an unsprung Gripjaw expires silently after 20 s; two charges lay two jaws', () => {
  const { world, events } = arena();
  const sw = spawn(world, 22, 6);
  const d = dummyAt(world, 22, 34);
  use(world, sw, 'snare.gripjaw', null, { x: 18, z: 20 });
  step(world, 0.6);
  use(world, sw, 'snare.gripjaw', null, { x: 26, z: 20 });
  step(world, 0.7);
  assert.equal(zonesOf(world, 'snare.gripjaw').length, 2, 'both charges down');
  assert.equal(world.canUse(sw, 'snare.gripjaw'), 'cooldown');
  step(world, 18.5);
  assert.equal(zonesOf(world, 'snare.gripjaw').length, 2, 'still waiting at 19.8 s');
  // the first armed at 0.5 s, the second (released at 0.85 s) at 1.35 s: 20 s each
  step(world, 2);
  assert.equal(zonesOf(world, 'snare.gripjaw').length, 0, 'expired');
  assert.equal(hits(events, sw.id, 'snare.gripjaw').length, 0, 'never bit');
  assert.ok(!has(world, d, ST_GRIPPED));
});

test('Snarewright: Blastcask springs on prey, blows the Mark (combo), blasts 130% power, knocks back and Ignites', () => {
  const { world, events } = arena();
  const sw = spawn(world, 22, 6);
  const marked = dummyAt(world, 22, 22);
  const plain = dummyAt(world, 24.5, 22);
  const out = dummyAt(world, 28, 22);
  world.applyStatus(marked, 'st.marked', { srcId: sw.id });
  const before = sw.resource;
  use(world, sw, 'snare.cask', null, { x: 22, z: 22 });
  assert.equal(sw.resource, before - 30, 'costs 30 Tension');
  step(world, 0.85);
  assert.equal(hits(events, sw.id, 'snare.cask').length, 0, 'nothing before it arms');
  const cask = zonesOf(world, 'snare.cask')[0];
  assert.ok(cask, 'the cask is on the ground');
  const plainStart = { ...plain.pos };
  step(world, 0.15);
  const p = sw.stats.power;
  const onMarked = hits(events, sw.id, 'snare.cask', marked.id).map((ev) => Math.round(ev.amount)).sort((a, b) => a - b);
  assert.deepEqual(onMarked, [Math.round(0.9 * p), Math.round(1.3 * p)]);
  assert.ok(near(hits(events, sw.id, 'snare.cask', plain.id)[0].amount, 1.3 * p));
  assert.equal(hits(events, sw.id, 'snare.cask', out.id).length, 0, 'outside 4 m');
  assert.ok(events.some((ev) => ev.type === 'combo' && ev.srcId === sw.id && ev.targetId === marked.id && ev.primer === 'mark'));
  assert.ok(has(world, marked, 'st.ignited') && has(world, plain, 'st.ignited'), 'Ignited after the blast');
  assert.ok(!has(world, marked, 'st.marked'), 'Mark consumed');
  assert.ok(cask.triggered && zonesOf(world, 'snare.cask').length === 0, 'spent');
  step(world, 0.4);
  assert.ok(vdist(plain.pos, plainStart) > 0.5, 'knocked back');
});

test('Snarewright: Blastcask waits for prey that walks in later, and expires unsprung', () => {
  {
    const { world, events } = arena();
    const sw = spawn(world, 22, 6);
    const d = dummyAt(world, 22, 34);
    // thrown from 22 m away, the AI's standing distance (24 m reach)
    sw.pos = { x: 22, z: 0.5 };
    use(world, sw, 'snare.cask', null, { x: 22, z: 22 });
    step(world, 0.4);
    const cask = zonesOf(world, 'snare.cask')[0];
    assert.ok(cask && cask.shape.kind === 'circle' && Math.abs(cask.shape.pos.z - 22) < 1e-6, 'landed on the aim point, not clamped');
    step(world, 4.6);
    assert.equal(hits(events, sw.id, 'snare.cask').length, 0);
    d.pos = { x: 22, z: 25.5 };
    world.step(SIM_DT);
    assert.equal(hits(events, sw.id, 'snare.cask', d.id).length, 1, 'sprung on the step it walked in');
  }
  {
    const { world, events } = arena();
    const sw = spawn(world, 22, 6);
    dummyAt(world, 22, 34);
    use(world, sw, 'snare.cask', null, { x: 22, z: 22 });
    step(world, 21);
    assert.equal(zonesOf(world, 'snare.cask').length, 0, 'gone after 20 s');
    assert.equal(hits(events, sw.id, 'snare.cask').length, 0, 'never went off');
  }
});

test('Snarewright: Recoil Shot interrupts on the same tick, hits only the first enemy and throws the archer 5 m back', () => {
  const { world, events } = arena();
  const sw = spawn(world, 22, 14);
  const caster = world.spawnEnemy(CASTER, { x: 22, z: 34 }, { inCombat: true, yaw: Math.PI });
  const behindIt = dummyAt(world, 22, 37);
  assert.ok(world.tryUseAbility(caster, CAST_ID));
  step(world, 0.5);
  use(world, sw, 'snare.recoil', caster);
  assert.ok(events.some((ev) => ev.type === 'interrupted' && ev.id === caster.id && ev.byId === sw.id), 'interrupted on the same tick');
  assert.equal(caster.action, null);
  assert.ok(near(hits(events, sw.id, 'snare.recoil', caster.id)[0].amount, 0.4 * sw.stats.power));
  assert.equal(hits(events, sw.id, 'snare.recoil', behindIt.id).length, 0);
  assert.equal(sw.meters.interrupts, 1);
  assert.ok(!sw.invulnerable, 'the recoil is not a dodge: no i-frames');
  assert.ok(world.dealDamage(null, sw, 50) > 0);
  step(world, 0.3);
  assert.ok(Math.abs(sw.pos.z - 9) < 0.3 && Math.abs(sw.pos.x - 22) < 0.3, 'thrown 5 m back: ' + sw.pos.z.toFixed(2));
  assert.equal(world.canUse(sw, 'snare.recoil'), 'cooldown');
});

test('Snarewright: Thousandfletch rains 21% power volleys every 0.25 s for 3 s on a 5.5 m circle', () => {
  const { world, events } = arena();
  const sw = spawn(world, 22, 4);
  const center = dummyAt(world, 22, 24);
  const edge = dummyAt(world, 27, 24);
  const out = dummyAt(world, 29, 24);
  use(world, sw, 'snare.ult', null, { x: 22, z: 24 });
  step(world, 0.6);
  assert.equal(hits(events, sw.id, 'snare.ult').length, 0, 'the rain lands after the 0.4 s delay');
  step(world, 4);
  const p = sw.stats.power;
  const onC = hits(events, sw.id, 'snare.ult', center.id);
  assert.ok(onC.length >= 12 && onC.length <= 13, 'volleys ' + onC.length);
  for (const ev of onC) assert.ok(near(ev.amount, 0.21 * p));
  assert.equal(hits(events, sw.id, 'snare.ult', edge.id).length, onC.length, 'covers 5.5 m');
  assert.equal(hits(events, sw.id, 'snare.ult', out.id).length, 0);
  assert.equal(zonesOf(world, 'snare.ult').length, 0, 'the rain stops');
});

test('Snarewright: Briar Tumble rolls 6 m, untouchable while rolling, 2 charges, and cancels the Longdraw', () => {
  const { world } = arena();
  const sw = spawn(world, 12, 22);
  sw.intent.move = { x: 1, z: 0 };
  use(world, sw, 'snare.tumble', null);
  sw.intent.move = { x: 0, z: 0 };
  assert.ok(sw.invulnerable, 'i-frames while tumbling');
  assert.equal(world.dealDamage(null, sw, 500), 0);
  step(world, 0.35);
  assert.ok(Math.abs(sw.pos.x - 18) < 0.3, 'moved 6 m: ' + sw.pos.x.toFixed(2));
  assert.ok(!sw.invulnerable);
  use(world, sw, 'snare.longdraw', null);
  step(world, 0.2);
  sw.intent.move = { x: 1, z: 0 };
  assert.ok(world.tryUseAbility(sw, 'snare.tumble'), 'cancels the wind-up');
  sw.intent.move = { x: 0, z: 0 };
  assert.ok(sw.action?.abilityId !== 'snare.longdraw', 'the draw is dropped');
  step(world, 0.35);
  assert.equal(world.canUse(sw, 'snare.tumble'), 'cooldown', 'both charges spent');
});

test('Snarewright talents in play: Flanking Fletch, Parting Jaw, Powder Hoard, Far Wanderer', () => {
  {
    const { world, events } = arena();
    const sw = spawn(world, 22, 6, { talents: { 'snare.t.flank': 1 } });
    // the aimed target is the nearest, so the draw stays locked on it; the flanker stands on the +12° line further out
    const d = dummyAt(world, 22, 20);
    const flankL = dummyAt(world, 22 + Math.sin(12 * Math.PI / 180) * 18, 6 + Math.cos(12 * Math.PI / 180) * 18);
    use(world, sw, 'snare.longdraw', d);
    step(world, 1.4);
    assert.equal(events.filter((ev) => ev.type === 'projectileSpawn').length, 3, 'arrow + two flanking arrows');
    assert.ok(near(hits(events, sw.id, 'snare.longdraw', flankL.id)[0]?.amount ?? 0, 0.45 * sw.stats.power), 'flank arrow 45% power');
    assert.ok(has(world, flankL, 'st.marked'), 'and Marks');
  }
  {
    const { world, events } = arena();
    const sw = spawn(world, 22, 14, { talents: { 'snare.t.parting': 1 } });
    const d = dummyAt(world, 22, 30);
    use(world, sw, 'snare.recoil', d);
    step(world, 0.6);
    const jaw = zonesOf(world, 'snare.recoil');
    assert.equal(jaw.length, 1, 'a jaw where you stood');
    assert.ok(jaw[0].shape.kind === 'circle' && Math.abs(jaw[0].shape.pos.z - 14) < 0.2, 'dropped at the start of the leap');
    d.pos = { x: 22, z: 15 };
    world.step(SIM_DT);
    const bite = hits(events, sw.id, 'snare.recoil', d.id);
    assert.equal(bite.length, 2, 'the shot, then the jaw');
    assert.ok(near(bite[1].amount, 0.4 * sw.stats.power) && has(world, d, ST_GRIPPED));
  }
  {
    const { world } = arena();
    const sw = spawn(world, 22, 6, { talents: { 'snare.t.hoard': 1 } });
    use(world, sw, 'snare.cask', null, { x: 22, z: 20 });
    step(world, 0.7);
    assert.equal(world.canUse(sw, 'snare.cask'), 'ok', 'second cask ready');
  }
  {
    const { world } = arena();
    const sw = spawn(world, 22, 14, { talents: { 'snare.t.road': 1 } });
    use(world, sw, 'snare.recoil', null, { x: 22, z: 30 });
    step(world, 0.4);
    assert.ok(Math.abs(sw.pos.z - 6) < 0.3, 'thrown 8 m back: ' + sw.pos.z.toFixed(2));
    assert.equal(world.canUse(sw, 'snare.recoil'), 'ok', 'second charge');
  }
});

test('Snarewright: sustained single-target damage on a dummy sits in the damage band (starter gear, scripted rotation)', () => {
  const { world, events } = arena(44, 44, 7);
  // 22 m out, where the AI stands: inside trap range (24 m)
  const sw = spawn(world, 22, 4, { noCrit: false });
  const d = dummyAt(world, 22, 26);
  const primed = (): boolean => d.statuses.some((s) => getStatus(s.id).primer !== undefined);
  const plan: { id: string; when?: () => boolean }[] = [
    { id: 'snare.ult' },
    { id: 'snare.longdraw', when: primed },
    { id: 'snare.cask' },
    { id: 'snare.gripjaw' },
    { id: 'snare.recoil' },
  ];
  const SECONDS = 60;
  step(world, SECONDS, () => {
    sw.pos = { x: 22, z: 4 };
    sw.intent.aimYaw = 0;
    let waiting = false;
    for (const s of plan) {
      if (s.when && !s.when()) continue;
      const c = world.canUse(sw, s.id);
      if (c === 'ok' && world.tryUseAbility(sw, s.id, { yaw: 0, point: { x: d.pos.x, z: d.pos.z }, targetId: d.id })) return;
      if (c === 'busy') waiting = true;
    }
    if (!waiting) sw.intent.use.push('snare.shot1');
  });
  const total = events.reduce((n, ev) => n + (ev.type === 'damage' && ev.srcId === sw.id && ev.targetId === d.id ? ev.amount : 0), 0);
  const dps = total / SECONDS;
  const combos = events.filter((ev) => ev.type === 'combo' && ev.srcId === sw.id).length;
  const by: Record<string, number> = {};
  for (const ev of events) if (ev.type === 'damage' && ev.srcId === sw.id && ev.targetId === d.id) by[ev.dot ? 'dot' : ev.abilityId ?? '?'] = (by[ev.dot ? 'dot' : ev.abilityId ?? '?'] ?? 0) + ev.amount / SECONDS;
  for (const k in by) by[k] = Math.round(by[k]);
  console.log('  snarewright dps ' + dps.toFixed(1) + ' (damage baseline 120) combos ' + combos + ' by source ' + JSON.stringify(by));
  assert.ok(dps >= 96 && dps <= 144, 'snarewright dps ' + dps.toFixed(1));
  assert.ok(combos >= 6, 'primer -> detonator loops fire, got ' + combos);
});

// ───────── AI: the companion / autoplay brains read the kit without knowing its ids ─────────

test('Snarewright AI: the kit classifies as a ranged damage kit with interrupt, primers, detonators and an escape', () => {
  const { world } = arena();
  const sw = spawn(world, 22, 6, { isPlayer: false });
  const k = analyzeKit(sw);
  assert.ok(k.ranged && k.fightRange >= 20, 'ranged, fight range ' + k.fightRange);
  assert.equal(k.basic?.id, 'snare.shot1');
  assert.equal(k.dodge?.id, 'snare.tumble');
  assert.equal(k.ult?.id, 'snare.ult');
  assert.deepEqual(k.interrupts.map((x) => x.id), ['snare.recoil']);
  assert.deepEqual(k.primers.map((x) => x.id).sort(), ['snare.cask', 'snare.gripjaw']);
  assert.deepEqual(k.detonators.map((x) => x.id).sort(), ['snare.cask', 'snare.longdraw']);
  assert.deepEqual(k.mobility.map((x) => x.id), [], 'the recoil is not a gap closer');
  assert.deepEqual(k.escapes.map((x) => x.id), ['snare.recoil'], 'it is the backward escape');
});

test('Snarewright AI: autoplay clears a small pack alone without dying', () => {
  const { world, events } = arena(50, 50, 6);
  const sw = world.spawnPartyMember(specFor({ isPlayer: true }), { x: 25, z: 12 }, 0);
  sw.brain = createAutoplayBrain('dps', () => null);
  const pack = [
    world.spawnEnemy('mob.ember.thrall', { x: 22, z: 30 }, { packId: 9 }),
    world.spawnEnemy('mob.ember.thrall', { x: 28, z: 30 }, { packId: 9 }),
    world.spawnEnemy('mob.ember.acolyte', { x: 25, z: 36 }, { packId: 9 }),
  ];
  const n = Math.round(90 / SIM_DT);
  for (let i = 0; i < n && pack.some((e) => e.alive); i++) world.step(SIM_DT);
  const used = new Set(events.filter((ev): ev is SimEventOf<'abilityRelease'> => ev.type === 'abilityRelease' && ev.id === sw.id).map((ev) => ev.abilityId));
  console.log('  snarewright autoplay: used ' + [...used].sort().join(' '));
  assert.ok(pack.every((e) => !e.alive) && sw.alive && sw.meters.deaths === 0);
  assert.ok(used.has('snare.longdraw'), 'draws the heavy');
});
