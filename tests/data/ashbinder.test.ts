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
import { ASHBINDER_KIT } from '../../src/data/ashbinder';
import { meta, newProfile } from '../../src/meta';

// ───────── harness (self-contained: this file owns no shared helpers) ─────────

installContent();

function installContent(): void {
  registerSimContent();
  registerClassContent();
  // the kit is also listed in src/data KITS; registerClassKit is idempotent per class key
  registerClassKit(ASHBINDER_KIT);
  registerAi();
}

const DUMMY = registerTestDummy('mob.test.ash_dummy', { stats: { maxHp: 1e7, power: 0, crit: 0, poise: 0 }, radius: 0.6 });
const CAST_ID = 'e.test.ash_longcast';
if (!hasAbility(CAST_ID)) {
  registerAbilities([{ id: CAST_ID, name: 'Long Cast', description: 'test cast', cooldown: 0, castTime: 3, recovery: 0.2, range: 30, targeting: 'none', interruptible: true, effects: [] }]);
}
const CASTER = registerTestDummy('mob.test.ash_caster', { stats: { maxHp: 1e7, power: 0, crit: 0, poise: 0 }, radius: 0.6, abilities: [CAST_ID] });

type Ranked = { mod: TalentMod; rank: number };
interface SpecOpts { talents?: Record<string, number>; perks?: string[]; isPlayer?: boolean; noCrit?: boolean }

/** a member spec built the way meta builds one (starter gear, talents, perks), independent of the profile plumbing */
function specFor(o: SpecOpts = {}): PartyMemberSpec {
  const kit = ASHBINDER_KIT;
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
      for(const hit of getStatus(e.status).onStruck??[]) if(hit.type==='custom' && typeof hit.params?.powerPercent==='number') coefs.add(hit.params.powerPercent);
      const p = getStatus(e.status).dot?.amount.power ?? getStatus(e.status).hot?.amount.power;
      if (p !== undefined) coefs.add(Math.round(p * 100));
    }
  }
  const bad: string[] = [];
  for (const m of a.description.matchAll(/(\d+(?:\.\d+)?)% power/g)) if (!coefs.has(Math.round(Number(m[1])))) bad.push(a.id + ': ' + m[0]);
  return bad;
}

const KIT = ASHBINDER_KIT;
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

test('ashbinder kit: nine abilities in seven slots, namespaced ids, complete presentation', () => {
  const ids = kitAbilityIds(KIT.def);
  assert.equal(KIT.def.key, 'ashbinder');
  assert.equal(KIT.def.id, 'class.ashbinder');
  assert.equal(KIT.def.role, 'dps');
  assert.equal(KIT.abilities.length, 36);
  assert.deepEqual([...ids].sort(), KIT.abilities.filter(a=>kitAbilityIds(KIT.def).includes(a.id)).map(a=>a.id).sort(), 'loadout + chain cover exactly the kit');
  for (const slot of SLOT_KEYS) assert.ok(KIT.def.loadout[slot], 'slot ' + slot);
  for (const a of KIT.abilities.filter(a=>kitAbilityIds(KIT.def).includes(a.id))) {
    assert.ok(a.id.startsWith('ash.'), a.id);
    assert.equal(a.targeting === 'enemy', a.id === 'ash.gnawling', a.id + ': only Gnawling binds a chosen enemy');
    assert.ok(a.recovery >= 0.15 && a.recovery <= 0.45, a.id + ' recovery ' + a.recovery);
    assert.ok(a.castTime >= 0 && a.castTime <= (a.tags?.includes('charged') ? 0.9 : 0.35), a.id + ' wind-up ' + a.castTime);
    assert.ok(a.icon && a.name && a.description.length > 20, a.id + ' presentation');
    assert.ok(a.school && a.feel && a.vfx && a.tags && a.tags.length > 0, a.id + ' metadata');
    if (a.targeting === 'ground') assert.ok(a.telegraph && typeof a.telegraph === 'object', a.id + ' ground abilities show a telegraph');
  }
  for (const s of KIT.statuses) assert.ok(s.id.startsWith('st.ash.'), s.id);
  assert.equal(KIT.perks.length, 4);
  for (const p of KIT.perks) {
    assert.ok(p.id.startsWith('perk.ash.') && p.name && p.description && p.mods.length > 0, p.id);
    for (const m of p.mods) if (m.kind === 'ability' || m.kind === 'addEffect') assert.ok(ids.includes(m.abilityId), p.id + ' targets ' + m.abilityId);
    assert.ok(getPerk(p.id)?.cls === KIT.def.key, p.id + ' registered for the class');
  }
  for (const t of KIT.def.talents) assert.ok(t.id.startsWith('ash.t.'), t.id);
  assert.equal(KIT.def.resourceName, 'Kindling');
  const d = getAbility(KIT.def.loadout.dodge);
  assert.equal(d.charges, 2);
  assert.ok(d.cancelsRecovery && d.cancelsWindup && d.tags?.includes('dodge'));
  assert.ok(effectsOf(d).some((e) => e.type === 'dash' && e.iframes), 'dodge i-frames');
  const ult = getAbility(KIT.def.loadout.ult);
  assert.ok(ult.tags?.includes('ultimate') && ult.tags.includes('burst'));
  // no movement skill besides the dodge (the lead lists the class in integrity NO_MOBILITY_SKILL)
  assert.ok(!KIT.abilities.filter((a) => ids.includes(a.id) && a.id !== KIT.def.loadout.dodge).some((a) => effectsOf(a).some((e) => e.type === 'dash')));
});

test('ashbinder presentation uses the shared preset names (no Mage-only presets)', () => {
  const CAST = ['fiend_brand'];
  const RELEASE = ['cinder_cast', 'summon_rift', 'beam', 'blink', 'nova', 'none'];
  const IMPACT = ['spark', 'burst', 'fire', 'frost', 'shadow', 'holy', 'storm', 'nature', 'heal'];
  const ANIM = ['swing_r', 'swing_l', 'overhead', 'thrust', 'spin', 'cast_fwd', 'cast_up', 'slam', 'shield_bash', 'roar', 'shoot', 'channel'];
  const PROJ = ['ember_flick', 'brimstone'];
  const ZONE = ['fiend_latch', 'fiend_colossus', 'fiend_hound', 'fiend_warden', 'fiend_swarm', 'brimstone_gate', 'fire_pool'];
  for (const a of KIT.abilities) {
    const v = a.vfx ?? {};
    if (v.cast) assert.ok(CAST.includes(v.cast), a.id + ' cast ' + v.cast);
    assert.ok(v.release && RELEASE.includes(v.release), a.id + ' release ' + v.release);
    if (v.impact) assert.ok(IMPACT.includes(v.impact), a.id + ' impact ' + v.impact);
    assert.ok(v.anim && ANIM.includes(v.anim), a.id + ' anim ' + v.anim);
    for (const e of effectsOf(a)) {
      if (e.type === 'projectile') assert.ok(e.visual && PROJ.includes(e.visual), a.id + ' projectile ' + e.visual);
      if (e.type === 'zone') assert.ok(e.visual && ZONE.includes(e.visual), a.id + ' zone ' + e.visual);
    }
  }
  const vis = KIT.def.visual;
  assert.equal(vis.archetype, 'humanoid');
  assert.equal(vis.weapon, 'censer');
  assert.equal(vis.headgear, 'horned_hood');
  assert.deepEqual(vis.extras, ['robe', 'embers']);
  assert.deepEqual([vis.primary, vis.secondary, vis.glow], [0x8a1f2a, 0x2a1014, 0xff7a2a]);
  assert.deepEqual(KIT.def.branchNames, ['Fiendbinding', 'Kindled Ruin', 'Ashen Veil']);
  const b = KIT.def.baseStats;
  assert.ok(b.maxHp >= 800 && b.maxHp <= 840 && b.power === 90 && b.moveSpeed === 5.8 && b.maxResource === 100 && b.resourceRegen === 5);
  const passive = KIT.statuses.find((s) => s.id === 'st.ash.banked');
  assert.ok(passive && passive.kind === 'buff' && passive.duration === Infinity && passive.tags?.includes('passive'));
  assert.deepEqual(KIT.def.passives, ['st.ash.banked']);
});

test('ashbinder kit: basic chain is three steps ending in the heaviest, most staggering hit', () => {
  const tier = { none: 0, small: 1, medium: 2, large: 3 } as const;
  const s1 = getAbility(KIT.def.loadout.basic);
  const s2 = getAbility(s1.comboNext!);
  const s3 = getAbility(s2.comboNext!);
  assert.deepEqual([s1.id, s2.id, s3.id], ['ash.flick1', 'ash.flick2', 'ash.flick3']);
  assert.ok(s1.comboWindow! > 0 && s2.comboWindow! > 0 && s3.comboNext === undefined);
  assert.ok(damagePower(s3) > damagePower(s2) && damagePower(s2) >= damagePower(s1));
  const stag = (a: AbilityDef): number => effectsOf(a).reduce((n, e) => n + (e.type === 'damage' ? e.stagger ?? 0 : 0), 0);
  assert.ok(stag(s3) > stag(s2));
  assert.ok(tier[s3.feel ?? 'none'] > tier[s1.feel ?? 'none']);
  for (const s of [s1, s2, s3]) assert.ok(s.tags?.includes('basic'));
});

test('ashbinder kit: interrupt, several primers and detonators for the shared combo system', () => {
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
  // the summons are zones: one that follows the enemy it latches onto, one that stands where it was called
  const zone = (id: string) => effectsOf(getAbility(id)).find((e) => e.type === 'zone');
  const gn = zone('ash.gnawling');
  assert.ok(gn && gn.type === 'zone' && gn.follow === 'target' && gn.at === 'target' && gn.visual === 'fiend_latch');
  const ru = zone('ash.ult');
  assert.ok(ru && ru.type === 'zone' && ru.follow === undefined && ru.at === 'aim' && ru.visual === 'fiend_colossus');
  assert.ok(getAbility('ash.gnawling').tags?.includes('summon') && getAbility('ash.ult').tags?.includes('summon'));
});

test('ashbinder kit: descriptions state the numbers the data uses', () => {
  const bad = KIT.abilities.flatMap(statedPowersMatch);
  assert.deepEqual(bad, []);
  for (const a of KIT.abilities) {
    const cost = /Costs (\d+) Kindling/.exec(a.description);
    if (a.cost) assert.ok(cost && Number(cost[1]) === a.cost, a.id + ' states its cost');
    else assert.equal(cost, null, a.id + ' states a cost it does not have');
    const gain = /(?:Restores|Builds) (\d+) Kindling/.exec(a.description);
    if (a.gain) assert.ok(gain && Number(gain[1]) === a.gain, a.id + ' states its gain');
    if (a.charges && a.charges > 1) assert.ok(a.description.includes(a.charges + ' charges'), a.id + ' states charges');
  }
  const ch = getAbility('ash.cinderheart');
  assert.ok(ch.description.includes(ch.castTime + ' s') && ch.description.includes('refunds 15 Kindling'));
  assert.ok(getAbility('ash.gnawling').description.includes('8 s') && getAbility('ash.gnawling').description.includes('2.5 m'));
  assert.ok(getAbility('ash.gate').description.includes('4.5 m') && getAbility('ash.gate').description.includes('1 s later'));
  assert.ok(getAbility('ash.ult').description.includes('10 bites') && getAbility('ash.ult').description.includes('5 m'));
  assert.ok(getAbility('ash.brand').description.includes('22 m') && getAbility('ash.brand').description.includes('4 s lockout'));
  assert.ok(getAbility('ash.slip').description.includes('7 m'));
});

test('ashbinder names are original within the game: no ability, talent, status or perk name reused by another class', () => {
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
  // every ability, talent, status and perk name is unique across the whole registry too
  const every = [...allAbilities().map((a) => a.name), ...allClasses().flatMap((c) => c.talents.map((t) => t.name)), ...allStatuses().map((s) => s.name), ...PERKS.map((p) => p.name)];
  for (const n of [...KIT.abilities.map((a) => a.name), ...KIT.def.talents.map((t) => t.name), ...KIT.statuses.map((s) => s.name), ...KIT.perks.map((p) => p.name)]) {
    assert.equal(every.filter((x) => x === n).length, 1, 'name used more than once: ' + n + ' ' + JSON.stringify(allAbilities().filter((a) => a.name === n).map((a) => a.id)));
  }
});

test('ashbinder talents: 3 named branches x 4 tiers, stat nodes, capstones, a legal 20-point companion build', () => {
  const cls = KIT.def;
  assert.equal(cls.talents.length, 12);
  assert.equal(new Set(cls.branchNames).size, 3);
  let statNodes = 0;
  const rankRange: Record<number, [number, number]> = { 0: [4, 5], 1: [2, 3], 2: [1, 2], 3: [1, 1] };
  for (let b = 0; b < 3; b++) {
    const branch = cls.talents.filter((t) => t.branch === b).sort((x, y) => x.tier - y.tier);
    assert.deepEqual(branch.map((t) => t.tier), [0, 1, 2, 3]);
    let below = 0;
    for (const t of branch) {
      assert.ok(t.id.startsWith('ash.t.'), t.id);
      assert.ok(below >= 2 * t.tier, t.id + ' gate unreachable');
      assert.ok(t.maxRank >= rankRange[t.tier][0] && t.maxRank <= rankRange[t.tier][1], t.id + ' max rank ' + t.maxRank);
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
  // Fiendbinding buffs the fiends, Kindled Ruin the heart and the gate, Ashen Veil survival
  const targets = (b: number): string[] => cls.talents.filter((t) => t.branch === b).flatMap((t) => t.mods.flatMap((m) => (m.kind === 'ability' || m.kind === 'addEffect' ? [m.abilityId] : [])));
  assert.ok(targets(0).every((id) => id === 'ash.gnawling' || id === 'ash.ult'));
  assert.ok(targets(1).every((id) => id === 'ash.cinderheart' || id === 'ash.gate'));
  assert.ok(targets(2).every((id) => id === 'ash.slip' || id === 'ash.brand'));
  assert.equal(KIT.companionBuild.length, 20);
  const talents: Record<string, number> = {};
  for (const id of KIT.companionBuild) {
    const ok = checkAllocate(cls, talents, 20, id);
    assert.ok(ok.ok, id + ': ' + ok.reason);
    talents[id] = (talents[id] ?? 0) + 1;
  }
});

test('ashbinder talents: every node changes exactly what it claims at max rank', () => {
  for (const t of KIT.def.talents) checkMods(t.id, t.mods, t.maxRank, specFor({ talents: { [t.id]: t.maxRank } }));
});

test('ashbinder perks: each of the four rewrites this kit as described', () => {
  for (const p of KIT.perks) checkMods(p.id, p.mods, 1, specFor({ perks: [p.id] }));
});

// ───────── Ashbinder: behaviour in the real simulation ─────────

test('Ashbinder: holding basic fires the three-step cinder chain from range, each landing for its stated power', () => {
  const { world, events } = arena();
  const ash = spawn(world, 22, 6);
  const d = dummyAt(world, 22, 26);
  step(world, 2.4, () => {
    ash.intent.aimYaw = 0;
    ash.intent.use.push('ash.flick1');
  });
  const order = events.filter((ev): ev is SimEventOf<'abilityRelease'> => ev.type === 'abilityRelease' && ev.id === ash.id).map((ev) => ev.abilityId);
  assert.deepEqual(order.slice(0, 4), ['ash.flick1', 'ash.flick2', 'ash.flick3', 'ash.flick1']);
  const p = ash.stats.power;
  assert.ok(near(hits(events, ash.id, 'ash.flick1', d.id)[0].amount, 0.25 * p));
  assert.ok(near(hits(events, ash.id, 'ash.flick2', d.id)[0].amount, 0.27 * p));
  assert.ok(near(hits(events, ash.id, 'ash.flick3', d.id)[0].amount, 0.5 * p));
  assert.ok(vdist(ash.pos, d.pos) > 19, 'fought from 20 m');
});

test('Ashbinder: Furnace Dart pierces two enemies in a line', () => {
  const { world, events } = arena();
  const ash = spawn(world, 22, 6);
  const a = dummyAt(world, 22, 16);
  const b = dummyAt(world, 22, 22);
  const c = dummyAt(world, 22, 28);
  use(world, ash, 'ash.flick3', a);
  step(world, 1.2);
  assert.equal(hits(events, ash.id, 'ash.flick3', a.id).length, 1);
  assert.equal(hits(events, ash.id, 'ash.flick3', b.id).length, 1);
  assert.equal(hits(events, ash.id, 'ash.flick3', c.id).length, 0, 'stops after the second');
});

test('Ashbinder: Cinderheart charges for 0.6 s, tracks, and detonates an Ignite for the stated bonus and refund', () => {
  const run = (primed: boolean) => {
    const { world, events } = arena();
    const ash = spawn(world, 22, 6);
    const d = dummyAt(world, 22, 26);
    if (primed) world.applyStatus(d, 'st.ignited', { srcId: ash.id });
    ash.resource = 30;
    use(world, ash, 'ash.cinderheart', d);
    assert.equal(ash.action?.phase, 'windup');
    step(world, 0.25);
    d.pos.x += 2; // side-step early in the charge: the wind-up tracks it
    step(world, 0.25);
    const releasedEarly = events.some((ev) => ev.type === 'abilityRelease' && ev.abilityId === 'ash.cinderheart');
    step(world, 1.5);
    return { world, events, ash, d, releasedEarly };
  };
  const plain = run(false);
  const lit = run(true);
  assert.ok(!lit.releasedEarly, 'still charging at 0.5 s');
  const p = lit.ash.stats.power;
  const dmg = hits(lit.events, lit.ash.id, 'ash.cinderheart', lit.d.id).map((ev) => Math.round(ev.amount)).sort((x, y) => x - y);
  assert.deepEqual(dmg, [Math.round(1.2 * p), Math.round(1.6 * p)], 'heart + detonation (it followed the side-step)');
  assert.deepEqual(hits(plain.events, plain.ash.id, 'ash.cinderheart', plain.d.id).map((ev) => Math.round(ev.amount)), [Math.round(1.6 * p)], 'no primer, no bonus');
  assert.ok(lit.events.some((ev) => ev.type === 'combo' && ev.srcId === lit.ash.id && ev.primer === 'ignite'));
  assert.ok(!has(lit.world, lit.d, 'st.ignited'), 'primer consumed');
  assert.ok(near(lit.ash.resource - plain.ash.resource, 15, 0.01), 'refunds 15 Kindling: ' + (lit.ash.resource - plain.ash.resource));
});

test('Ashbinder: Call Gnawling latches a fiend onto the enemy hit; it follows, bites and Ignites everything near it, then leaves after 8 s', () => {
  const { world, events } = arena(50, 50);
  const ash = spawn(world, 22, 6);
  const d = dummyAt(world, 22, 24);
  const near1 = dummyAt(world, 24, 24); // 2 m from the target: inside the Gnawling's 2.5 m reach
  const far = dummyAt(world, 22, 29); // 5 m behind
  use(world, ash, 'ash.gnawling', d);
  step(world, 1);
  const p = ash.stats.power;
  const zone = world.zones.find((z) => z.abilityId === 'ash.gnawling');
  assert.ok(zone, 'the Gnawling is bound');
  assert.equal(zone.followId, d.id, 'it follows the enemy the seed hit');
  assert.ok(vdist(zone.shape.pos, d.pos) < 1e-6);
  const onD = hits(events, ash.id, 'ash.gnawling', d.id).map((ev) => ev.amount);
  assert.ok(onD.some((a) => near(a, 0.25 * p)), 'seed hit for 25% power');
  assert.ok(onD.some((a) => near(a, 0.12 * p)), 'first bite for 12% power');
  assert.ok(has(world, d, 'st.ignited') && has(world, near1, 'st.ignited'), 'bites Ignite the target and its neighbour');
  assert.ok(hits(events, ash.id, 'ash.gnawling', near1.id).every((ev) => near(ev.amount, 0.12 * p)), 'the neighbour only takes bites');
  assert.equal(hits(events, ash.id, 'ash.gnawling', far.id).length, 0);
  // the target walks 9 m away: the Gnawling goes with it, leaving the old neighbour and reaching the one behind
  d.pos.x = 31;
  d.pos.z = 28;
  step(world, 0.1);
  assert.ok(vdist(zone.shape.pos, d.pos) < 1e-6, 'moved with its target');
  const nearBefore = hits(events, ash.id, 'ash.gnawling', near1.id).length;
  step(world, 3);
  assert.equal(hits(events, ash.id, 'ash.gnawling', near1.id).length, nearBefore, 'no more bites where the target used to be');
  // the binding runs out 8 s after the latch
  step(world, 5);
  assert.ok(!world.zones.some((z) => z.abilityId === 'ash.gnawling'), 'gone after 8 s');
  const bites = hits(events, ash.id, 'ash.gnawling', d.id).filter((ev) => near(ev.amount, 0.12 * p)).length;
  assert.equal(bites, 8, 'a bite a second for 8 s');
  step(world, 2);
  assert.equal(hits(events, ash.id, 'ash.gnawling', d.id).filter((ev) => near(ev.amount, 0.12 * p)).length, bites, 'no bites after it leaves');
});

test('Ashbinder: a Gnawling whose target dies hops to a fighting neighbour until its binding runs out', () => {
  const { world, events } = arena();
  const ash = spawn(world, 22, 6);
  const d = dummyAt(world, 22, 24);
  const other = dummyAt(world, 23.5, 24);
  use(world, ash, 'ash.gnawling', d);
  step(world, 1);
  const zone = world.zones.find((z) => z.abilityId === 'ash.gnawling');
  assert.ok(zone);
  other.inCombat = true;
  world.kill(d, ash.id);
  const before = hits(events, ash.id, 'ash.gnawling', other.id).length;
  step(world, 3);
  assert.equal(zone.followId,other.id);
  assert.ok(vdist(zone.shape.pos, other.pos) < 1e-6, 'clings to its new host');
  assert.ok(hits(events, ash.id, 'ash.gnawling', other.id).length >= before + 3, 'keeps biting the enemy beside it');
  step(world, 5);
  assert.ok(!world.zones.some((z) => z.abilityId === 'ash.gnawling'), 'ends on schedule');
});

test('Ashbinder: Choking Brand is instant, interrupts a cast 20 m away and Ignites the first enemy only', () => {
  const { world, events } = arena();
  const ash = spawn(world, 22, 6);
  const caster = world.spawnEnemy(CASTER, { x: 22, z: 26 }, { inCombat: true, yaw: Math.PI });
  const behindIt = dummyAt(world, 22, 27.5);
  assert.ok(world.tryUseAbility(caster, CAST_ID));
  step(world, 0.5);
  use(world, ash, 'ash.brand', caster);
  assert.ok(events.some((ev) => ev.type === 'interrupted' && ev.id === caster.id && ev.byId === ash.id), 'interrupted on the same tick');
  assert.equal(caster.action, null);
  const hit = hits(events, ash.id, 'ash.brand', caster.id)[0];
  assert.ok(hit && near(hit.amount, 0.4 * ash.stats.power) && hit.school === 'shadow');
  assert.ok(has(world, caster, 'st.ignited'));
  assert.equal(hits(events, ash.id, 'ash.brand', behindIt.id).length, 0, 'one target');
  assert.ok(!has(world, behindIt, 'st.ignited'));
  assert.equal(ash.meters.interrupts, 1);
});

test('Ashbinder: Brimstone Gate opens 1 s after release, detonates Ignite (combo), then smoulders for 3 s', () => {
  const { world, events } = arena();
  const ash = spawn(world, 22, 6);
  const lit = dummyAt(world, 22, 24);
  const plain = dummyAt(world, 25.5, 24);
  const out = dummyAt(world, 30, 24);
  world.applyStatus(lit, 'st.ignited', { srcId: ash.id });
  use(world, ash, 'ash.gate', null, { x: 22, z: 24 });
  step(world, 1.2);
  assert.equal(hits(events, ash.id, 'ash.gate').length, 0, 'nothing lands before the delay');
  assert.ok(world.zones.some((z) => z.abilityId === 'ash.gate'), 'the rift is marked');
  step(world, 0.2);
  const p = ash.stats.power;
  const big = (id: number) => hits(events, ash.id, 'ash.gate', id).filter((ev) => ev.amount > 0.5 * p).map((ev) => Math.round(ev.amount)).sort((a, b) => a - b);
  assert.deepEqual(big(lit.id), [Math.round(0.9 * p), Math.round(1.5 * p)]);
  assert.deepEqual(big(plain.id), [Math.round(1.5 * p)]);
  assert.equal(hits(events, ash.id, 'ash.gate', out.id).length, 0);
  assert.ok(events.some((ev) => ev.type === 'combo' && ev.srcId === ash.id && ev.targetId === lit.id && ev.primer === 'ignite'));
  assert.ok(!has(world, lit, 'st.ignited'), 'Ignite consumed');
  step(world, 4);
  // the knockback moved the dummies 1 m; both still stand in the 4.5 m pool
  const pool = (id: number) => hits(events, ash.id, 'ash.gate', id).filter((ev) => near(ev.amount, 0.12 * p));
  assert.equal(pool(lit.id).length, 6, 'pool ticks every 0.5 s for 3 s');
  for (const ev of pool(plain.id)) assert.ok(near(ev.amount, 0.12 * p));
  assert.ok(!world.zones.some((z) => z.abilityId === 'ash.gate'), 'the gate closes');
});

test('Ashbinder: Call the Ruinmaw wards the caster and mauls the 5 m circle 10 times, Igniting', () => {
  const { world, events } = arena();
  const ash = spawn(world, 22, 6);
  const d = dummyAt(world, 22, 24);
  const side = dummyAt(world, 25.5, 24);
  const out = dummyAt(world, 29, 24);
  use(world, ash, 'ash.ult', null, { x: 22, z: 24 });
  step(world, 0.4);
  assert.ok(near(ash.shield, 0.8 * ash.stats.power, 0.05), 'shield of 80% power');
  assert.equal(hits(events, ash.id, 'ash.ult').length, 0, 'rises after 0.6 s');
  step(world, 0.6);
  assert.ok(has(world, d, 'st.ignited'), 'bites Ignite');
  step(world, 7);
  const p = ash.stats.power;
  const onD = hits(events, ash.id, 'ash.ult', d.id);
  assert.equal(onD.length, 10);
  for (const ev of onD) assert.ok(near(ev.amount, 0.4 * p));
  assert.equal(hits(events, ash.id, 'ash.ult', side.id).length, 10, 'the whole circle');
  assert.equal(hits(events, ash.id, 'ash.ult', out.id).length, 0);
  assert.ok(!world.zones.some((z) => z.abilityId === 'ash.ult'), 'the Ruinmaw leaves');
});

test('Ashbinder: Cinder Slip blinks 7 m, untouchable in transit, 2 charges', () => {
  const { world } = arena();
  const ash = spawn(world, 12, 22);
  ash.intent.move = { x: 1, z: 0 };
  use(world, ash, 'ash.slip', null);
  ash.intent.move = { x: 0, z: 0 };
  assert.ok(ash.invulnerable, 'i-frames while slipping');
  assert.equal(world.dealDamage(null, ash, 500), 0);
  step(world, 0.2);
  assert.ok(Math.abs(ash.pos.x - 19) < 0.3, 'moved 7 m: ' + ash.pos.x.toFixed(2));
  assert.ok(!ash.invulnerable, 'i-frames end with the blink');
  ash.intent.move = { x: 1, z: 0 };
  assert.ok(world.tryUseAbility(ash, 'ash.slip'));
  ash.intent.move = { x: 0, z: 0 };
  step(world, 0.2);
  assert.equal(world.canUse(ash, 'ash.slip'), 'cooldown', 'both charges spent');
});

test('Ashbinder: Cinder Slip cancels the Cinderheart wind-up', () => {
  const { world, events } = arena();
  const ash = spawn(world, 22, 6);
  const d = dummyAt(world, 22, 26);
  use(world, ash, 'ash.cinderheart', d);
  step(world, 0.2);
  ash.intent.move = { x: 1, z: 0 };
  assert.ok(world.tryUseAbility(ash, 'ash.slip'), 'dodge out of the charge');
  ash.intent.move = { x: 0, z: 0 };
  step(world, 1.5);
  assert.ok(!events.some((ev) => ev.type === 'abilityRelease' && ev.abilityId === 'ash.cinderheart'), 'the heart was never thrown');
});

test('Ashbinder talents in play: Scorched Threshold self-combos, Long Leash extends, Ashen Mantle shields, Twin Hearths holds 2', () => {
  {
    const { world, events } = arena();
    const ash = spawn(world, 22, 6, { talents: { 'ash.t.threshold': 1 } });
    const d = dummyAt(world, 22, 24);
    use(world, ash, 'ash.gate', null, { x: 22, z: 24 });
    step(world, 0.4);
    assert.ok(has(world, d, 'st.ignited'), 'scorched on cast');
    step(world, 1.2);
    assert.ok(events.some((ev) => ev.type === 'combo' && ev.primer === 'ignite' && ev.srcId === ash.id && ev.targetId === d.id), 'the gate detonates its own scorch');
  }
  {
    const { world, events } = arena();
    const ash = spawn(world, 22, 6, { talents: { 'ash.t.leash': 2 } });
    const d = dummyAt(world, 22, 24);
    use(world, ash, 'ash.gnawling', d);
    step(world, 10);
    assert.ok(world.zones.some((z) => z.abilityId === 'ash.gnawling'), 'still bound past 8 s');
    step(world, 4);
    assert.ok(!world.zones.some((z) => z.abilityId === 'ash.gnawling'));
    const p = ash.stats.power;
    assert.equal(hits(events, ash.id, 'ash.gnawling', d.id).filter((ev) => near(ev.amount, 0.12 * p)).length, 12, '12 s of bites');
  }
  {
    const { world } = arena();
    const ash = spawn(world, 12, 22, { talents: { 'ash.t.mantle': 1 } });
    use(world, ash, 'ash.slip', null);
    assert.ok(near(ash.shield, 0.5 * ash.stats.power, 0.05), 'Ashen Mantle shield');
  }
  {
    const { world } = arena();
    const ash = spawn(world, 22, 6, { talents: { 'ash.t.twin': 1 } });
    const d = dummyAt(world, 22, 26);
    use(world, ash, 'ash.cinderheart', d);
    step(world, 1.2);
    assert.equal(world.canUse(ash, 'ash.cinderheart'), 'ok', 'second charge ready');
  }
});

test('Ashbinder: sustained single-target damage on a dummy sits in the damage band (starter gear, scripted rotation)', () => {
  const { world, events } = arena(44, 44, 7);
  const ash = spawn(world, 22, 6, { noCrit: false });
  const d = dummyAt(world, 22, 24);
  const primed = (): boolean => d.statuses.some((s) => getStatus(s.id).primer !== undefined);
  const plan: { id: string; when?: () => boolean }[] = [
    { id: 'ash.ult' },
    { id: 'ash.gnawling' },
    { id: 'ash.cinderheart', when: primed },
    { id: 'ash.gate', when: primed },
    { id: 'ash.brand', when: () => !primed() },
  ];
  const SECONDS = 60;
  step(world, SECONDS, () => {
    ash.intent.aimYaw = 0;
    let waiting = false;
    for (const s of plan) {
      if (s.when && !s.when()) continue;
      const c = world.canUse(ash, s.id);
      if (c === 'ok' && world.tryUseAbility(ash, s.id, { yaw: 0, point: { x: d.pos.x, z: d.pos.z }, targetId: d.id })) return;
      if (c === 'busy') waiting = true;
    }
    if (!waiting) ash.intent.use.push('ash.flick1');
  });
  const total = events.reduce((n, ev) => n + (ev.type === 'damage' && ev.srcId === ash.id && ev.targetId === d.id ? ev.amount : 0), 0);
  const dps = total / SECONDS;
  const combos = events.filter((ev) => ev.type === 'combo' && ev.srcId === ash.id).length;
  const by: Record<string, number> = {};
  for (const ev of events) if (ev.type === 'damage' && ev.srcId === ash.id && ev.targetId === d.id) by[ev.dot ? 'dot' : ev.abilityId ?? '?'] = (by[ev.dot ? 'dot' : ev.abilityId ?? '?'] ?? 0) + ev.amount / SECONDS;
  for (const k in by) by[k] = Math.round(by[k]);
  console.log('  ashbinder dps ' + dps.toFixed(1) + ' (damage baseline 120) combos ' + combos + ' by source ' + JSON.stringify(by));
  assert.ok(dps >= 96 && dps <= 144, 'ashbinder dps ' + dps.toFixed(1));
  assert.ok(combos >= 6, 'primer -> detonator loops fire, got ' + combos);
});

// ───────── AI: the companion / autoplay brains play the kit without knowing its ids ─────────

test('Ashbinder AI: the kit classifies as a ranged damage kit with interrupt, primers, detonators and an ultimate', () => {
  const { world } = arena();
  const ash = spawn(world, 22, 6, { isPlayer: false });
  const k = analyzeKit(ash);
  assert.ok(k.ranged && k.fightRange >= 20, 'ranged, fight range ' + k.fightRange);
  assert.equal(k.basic?.id, 'ash.flick1');
  assert.equal(k.dodge?.id, 'ash.slip');
  assert.equal(k.ult?.id, 'ash.ult');
  assert.deepEqual(k.interrupts.map((x) => x.id), ['ash.brand']);
  assert.deepEqual(k.primers.map((x) => x.id).sort(), ['ash.brand', 'ash.gnawling']);
  assert.deepEqual(k.detonators.map((x) => x.id).sort(), ['ash.cinderheart', 'ash.gate']);
  assert.equal(k.mobility.length, 0, 'no gap closer: the blink is the dodge');
});

test('Ashbinder AI: a companion ashbinder fights a mixed pack from range, combos and uses its whole kit', () => {
  const { world, events } = arena(50, 50, 11);
  const tank = spawnTank(world, 25, 20);
  const ash = world.spawnPartyMember(specFor({ isPlayer: false }), { x: 25, z: 12 }, 0);
  ash.brain = createCompanionBrain('dps');
  const pack = [
    world.spawnEnemy('mob.ember.crusher', { x: 25, z: 34 }, { packId: 7, hpMult: 3 }),
    world.spawnEnemy('mob.ember.thrall', { x: 22, z: 35 }, { packId: 7, hpMult: 3 }),
    world.spawnEnemy('mob.ember.thrall', { x: 28, z: 35 }, { packId: 7, hpMult: 3 }),
    world.spawnEnemy('mob.ember.acolyte', { x: 25, z: 40 }, { packId: 7, hpMult: 3 }),
  ];
  world.alertPack(pack[0], tank.id);
  const dist: number[] = [];
  let ticks = 0;
  const n = Math.round(120 / SIM_DT);
  for (let i = 0; i < n && pack.some((e) => e.alive); i++) {
    world.step(SIM_DT);
    if (i % 30 === 0 && ash.alive) {
      const live = pack.filter((e) => e.alive);
      if (live.length) dist.push(Math.min(...live.map((e) => vdist(e.pos, ash.pos))));
    }
    ticks++;
  }
  const used = new Set(events.filter((ev): ev is SimEventOf<'abilityRelease'> => ev.type === 'abilityRelease' && ev.id === ash.id).map((ev) => ev.abilityId));
  const combos = events.filter((ev) => ev.type === 'combo' && ev.srcId === ash.id).length;
  const avg = dist.reduce((a, b) => a + b, 0) / Math.max(1, dist.length);
  console.log('  ashbinder companion: ' + (ticks * SIM_DT).toFixed(1) + ' s, used ' + [...used].sort().join(' ') + ', combos ' + combos + ', avg distance to nearest hostile ' + avg.toFixed(1) + ' m, deaths ' + ash.meters.deaths);
  assert.ok(pack.every((e) => !e.alive), 'pack cleared');
  for (const id of ['ash.flick1', 'ash.cinderheart', 'ash.gnawling', 'ash.gate']) assert.ok(used.has(id), 'used ' + id);
  assert.ok(combos >= 1, 'combos');
  assert.ok(avg >= 11, 'keeps its distance through the mixed-pack fight');
  assert.equal(ash.meters.deaths, 0);
});

test('Ashbinder AI: a companion ashbinder snaps casts with Choking Brand', () => {
  const { world, events } = arena(50, 50, 5);
  const tank = spawnTank(world, 25, 20);
  const ash = world.spawnPartyMember(specFor({ isPlayer: false }), { x: 25, z: 12 }, 0);
  ash.brain = createCompanionBrain('dps');
  const pack = [
    world.spawnEnemy('mob.ember.acolyte', { x: 21, z: 34 }, { packId: 8, hpMult: 4 }),
    world.spawnEnemy('mob.tide.chanter', { x: 29, z: 34 }, { packId: 8, hpMult: 4 }),
    world.spawnEnemy('mob.ember.slinger', { x: 25, z: 38 }, { packId: 8, hpMult: 4 }),
  ];
  world.alertPack(pack[0], tank.id);
  const n = Math.round(120 / SIM_DT);
  for (let i = 0; i < n && pack.some((e) => e.alive); i++) world.step(SIM_DT);
  const interrupts = events.filter((ev) => ev.type === 'interrupted' && ev.byId === ash.id).length;
  console.log('  ashbinder vs casters: interrupts ' + interrupts);
  assert.ok(pack.every((e) => !e.alive), 'casters killed');
  assert.ok(interrupts >= 1, 'interrupted at least once');
});

test('Ashbinder AI: autoplay ashbinder clears a pack alone without dying', () => {
  const { world, events } = arena(50, 50, 6);
  const ash = world.spawnPartyMember(specFor({ isPlayer: true }), { x: 25, z: 12 }, 0);
  ash.brain = createAutoplayBrain('dps', () => null);
  const pack = [
    world.spawnEnemy('mob.ember.thrall', { x: 22, z: 30 }, { packId: 9 }),
    world.spawnEnemy('mob.ember.thrall', { x: 28, z: 30 }, { packId: 9 }),
    world.spawnEnemy('mob.ember.acolyte', { x: 25, z: 36 }, { packId: 9 }),
  ];
  const n = Math.round(90 / SIM_DT);
  for (let i = 0; i < n && pack.some((e) => e.alive); i++) world.step(SIM_DT);
  const used = new Set(events.filter((ev): ev is SimEventOf<'abilityRelease'> => ev.type === 'abilityRelease' && ev.id === ash.id).map((ev) => ev.abilityId));
  console.log('  ashbinder autoplay: used ' + [...used].sort().join(' '));
  assert.ok(pack.every((e) => !e.alive) && ash.alive && ash.meters.deaths === 0);
  assert.ok(used.has('ash.cinderheart') && used.has('ash.gnawling'));
});

function spawnTank(world: IWorld, x: number, z: number): Entity {
  // the founding tank, built by meta for a fresh profile, as the party's anchor
  const spec = meta.buildMemberSpec(newProfile(), 'tank', { isPlayer: false });
  const e = world.spawnPartyMember(spec, { x, z }, 0);
  e.brain = createCompanionBrain('tank');
  return e;
}
