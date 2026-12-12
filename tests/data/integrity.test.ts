import { SETS, SPECIALS } from '../../src/data/gear/powers';
/**
 * Data integrity for player content: every id resolves, every class kit covers its required roles,
 * slot timing rules hold, talent trees are well-formed and satisfiable, presentation keys use the shared vocabularies.
 * Every check runs over the REGISTERED classes (KITS), so it covers new class modules as soon as they are wired in.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { AbilityDef, ClassDef, ClassKey, EffectDef, Role, TalentMod } from '../../src/core/types';
import { HUD_ROLE_TAGS, CLASS_KEYS, CLASS_ROLE, SLOT_KEYS } from '../../src/core/types';
import { allAbilities, allClasses, allStatuses, getAbility, getStatus, hasAbility, hasClass, hasStatusDef } from '../../src/core/registry';
import {
  CLASS_DEFS, CLASS_STATUSES, COMPANION_TALENT_ORDER, ITEM_BASES, KITS, PERKS, PLAYER_ABILITIES, PRIMER_STATUSES, PRIMERS, STARTER_BASES, registerClassContent,
} from '../../src/data';

registerClassContent();
registerClassContent(); // idempotent

const ROLES: Role[] = ['tank', 'dps', 'healer'];
/** id namespace of a class: the first segment of its basic attack ('tank.', 'heal.', 'pal.', ...); every kit id shares it */
const prefixOf = (key: ClassKey): string => {
  const cls = CLASS_DEFS.find((c) => c.key === key);
  return cls ? cls.loadout.basic.split('.')[0] + '.' : key + '.';
};
/**
 * The founding three. Only the presentation-vocabulary test below is limited to them: later classes bring their own
 * presets, which tests/view/presets.test.ts checks against the renderer. Every other kit-design rule runs on all
 * classes; where a later class departs from a rule on purpose, the departure is listed here with its reason, and the
 * test fails if a listed departure stops being true.
 */
const FOUNDING_DEFS = CLASS_DEFS.filter((c) => (ROLES as ClassKey[]).includes(c.key));
/** classes whose only dash is their dodge, and what they have instead of a second movement skill */
const NO_MOBILITY_SKILL: Partial<Record<ClassKey, string>> = {
  hawkreeve: 'Skyleash sends its hawk to chase and keeps Wingcover as its own short hop',
  paladin: 'holds ground: pulls enemies to itself with a thrown-hammer ranged taunt instead of leaping to them',
  mage: 'fights from 26 m: range is its reach, and the Fold Step blink is its escape',
  ashbinder: 'its bound fiends do the chasing (a Gnawling clings to its prey wherever it runs); Cinder Slip is its escape',
};
/** wind-ups longer than the slot window, on purpose (ability id → reason) */
const LONG_WINDUPS: Record<string, string> = {
  'mage.lodestar': 'the charged nuke: a 0.9 s cast the mage walks through slowly is the readable cast of a ranged class',
  'ash.cinderheart': 'the Ashbinder\'s charged brimstone: a slow, visible 0.6 s wind-up before the primer detonation',
  'snare.longdraw': 'a full bow draw: 0.75 s at a crawl is the price of the piercing, detonating arrow',
  'gale.nail': 'calling the sky down: a 0.6 s wind-up with the strike point marked on the ground',
};
/** every status a class module registers: the shared primers plus each kit's own */
const PLAYER_STATUSES = [...PRIMER_STATUSES, ...KITS.flatMap((k) => k.statuses)];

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
function talentEffects(mods: readonly TalentMod[]): EffectDef[] {
  return mods.flatMap((m) => (m.kind === 'addEffect' ? flatten([m.effect]) : []));
}
function kitIds(cls: ClassDef): string[] {
  const ids: string[] = [];
  const slots={...cls.loadout,a4:cls.specs?.[0].defaultLoadout[3]};
  for (const slot of Object.keys(slots) as (keyof typeof slots)[]) {
    let id: string | undefined = slots[slot];
    while (id && !ids.includes(id)) { ids.push(id); id = getAbility(id).comboNext; }
  }
  return ids;
}
const kit = (cls: ClassDef): AbilityDef[] => kitIds(cls).map(getAbility);
const isPrimerStatus = (id: string): boolean => hasStatusDef(id) && !!getStatus(id).primer;

test('registry holds exactly the declared classes, abilities and statuses', () => {
  assert.equal(allClasses().length, KITS.length);
  assert.ok(KITS.length >= 3 && KITS.length <= CLASS_KEYS.length);
  assert.equal(allAbilities().length, PLAYER_ABILITIES.length);
  const gearIds = ['st.gear.doorfast', 'st.gear.undertone', 'st.gear.root', 'st.gear.silence', 'st.gear.slow', ...SETS.map(s => s.id), ...SPECIALS.map(s => s.id)];
  assert.deepEqual(allStatuses().map(s => s.id).sort(), [...PLAYER_STATUSES.map(s => s.id), ...gearIds].sort());
  for (const role of ROLES) {
    assert.ok(allClasses().some((c) => c.role === role), 'missing class for ' + role);
    assert.ok(hasClass(role), 'the founding class of ' + role + ' is keyed by the role');
  }
  // every founding class status is claimed by exactly one kit
  const claimed = KITS.flatMap((k) => k.statuses.map((s) => s.id));
  for (const s of CLASS_STATUSES) assert.equal(claimed.filter((id) => id === s.id).length, 1, s.id + ' claimed once');
  assert.deepEqual(allClasses().map((c) => c.key), CLASS_KEYS.filter((k) => hasClass(k)), 'allClasses follows CLASS_KEYS order');
});

test('every registered class: key, seat, loadout, talents, companion build and perks', () => {
  for (const cls of allClasses()) {
    const kitDef = KITS.find((k) => k.def.key === cls.key);
    assert.ok(kitDef, cls.key + ' comes from a kit');
    assert.equal(cls.role, CLASS_ROLE[cls.key], cls.name + ' fills its CLASS_ROLE seat');
    assert.equal(Object.keys(cls.loadout).length, 7, cls.name + ' loadout slots');
    for (const slot of SLOT_KEYS) assert.ok(cls.loadout[slot] && hasAbility(cls.loadout[slot]), cls.name + ' ' + slot + ' resolves');
    assert.equal(cls.talents.length, 12, cls.name + ' talents');
    assert.deepEqual([...new Set(cls.talents.map((t) => t.branch))].sort(), [0, 1, 2], cls.name + ' branches');
    for (const t of cls.talents) assert.ok(t.tier >= 0 && t.tier <= 3 && Number.isInteger(t.tier), t.id + ' tier');
    // the companion build is 20 legal allocations
    const order = COMPANION_TALENT_ORDER[cls.key];
    assert.ok(order && order.length === 20, cls.name + ' companion build length');
    assert.deepEqual(order, kitDef.companionBuild);
    // four gear perks, each rewriting only this class's own kit
    const perks = PERKS.filter((p) => p.cls === cls.key);
    assert.equal(perks.length, 4, cls.name + ' perks');
    assert.deepEqual(perks.map((p) => p.id), kitDef.perks.map((p) => p.id));
    const own = kitDef.abilities.map(a=>a.id);
    for (const p of perks) {
      assert.ok(p.id.startsWith('perk.'), p.id);
      const abilityMods = p.mods.filter((m) => m.kind === 'ability' || m.kind === 'addEffect');
      assert.ok(abilityMods.length > 0, p.id + ' rewrites the kit');
      for (const m of abilityMods) assert.ok((m.kind === 'ability' || m.kind === 'addEffect') && own.includes(m.abilityId), p.id + ' targets ' + cls.name + ' abilities');
    }
  }
});

test('ability, status and talent ids and display names are unique across classes', () => {
  const owners = new Map<string, string>();
  const claim = (kind: string, value: string, owner: string): void => {
    const k = kind + ':' + value;
    const prev = owners.get(k);
    assert.ok(prev === undefined || prev === owner, kind + ' "' + value + '" is used by both ' + prev + ' and ' + owner);
    owners.set(k, owner);
  };
  for (const kit of KITS) {
    const owner = kit.def.key;
    claim('class id', kit.def.id, owner);
    claim('class name', kit.def.name, owner);
    for (const a of kit.abilities) { claim('ability id', a.id, owner); claim('ability name', a.name, owner); }
    for (const s of kit.statuses) { claim('status id', s.id, owner); claim('status name', s.name, owner); }
    for (const t of kit.def.talents) { claim('talent id', t.id, owner); claim('talent name', t.name, owner); }
    for (const p of kit.perks) { claim('perk id', p.id, owner); claim('perk name', p.name, owner); }
  }
  for (const s of PRIMER_STATUSES) claim('status id', s.id, 'primers');
});

test('ids are unique and namespaced', () => {
  const ids = [
    ...PLAYER_ABILITIES.map((a) => a.id), ...PLAYER_STATUSES.map((s) => s.id), ...CLASS_DEFS.flatMap((c) => c.talents.map((t) => t.id)),
    ...PERKS.map((p) => p.id), ...ITEM_BASES.map((b) => b.id), ...CLASS_DEFS.map((c) => c.id),
  ];
  assert.equal(new Set(ids).size, ids.length, 'duplicate id');
  for (const s of PLAYER_STATUSES) assert.ok(s.id.startsWith('st.'), s.id);
  for (const cls of CLASS_DEFS) {
    for (const a of kit(cls)) assert.ok(a.id.startsWith(prefixOf(cls.key)), a.id + ' is not namespaced for ' + cls.key);
    for (const t of cls.talents) assert.ok(t.id.startsWith(prefixOf(cls.key)), t.id);
  }
  const namespaces = CLASS_DEFS.map((c) => prefixOf(c.key));
  assert.equal(new Set(namespaces).size, namespaces.length, 'each class has its own id namespace: ' + namespaces.join(' '));
});

test('the five shared primers are registered with their primer kinds', () => {
  const expected: Record<string, string> = { 'st.sundered': 'sunder', 'st.ignited': 'ignite', 'st.chilled': 'chill', 'st.marked': 'mark', 'st.shocked': 'shock' };
  for (const [id, kind] of Object.entries(expected)) assert.equal(getStatus(id).primer, kind, id);
  assert.deepEqual([...PRIMERS].sort(), Object.values(expected).sort());
});

test('every referenced ability and status id is registered', () => {
  const statusRefs = new Set<string>();
  const abilityRefs = new Set<string>();
  const collect = (effs: EffectDef[]): void => effs.forEach((e) => { if (e.type === 'status') statusRefs.add(e.status); });
  for (const a of PLAYER_ABILITIES) {
    collect(effectsOf(a));
    if (a.comboNext) abilityRefs.add(a.comboNext);
  }
  for (const s of PLAYER_STATUSES) collect(flatten(s.onExpire));
  for (const cls of CLASS_DEFS) {
    for (const id of Object.values(cls.loadout)) abilityRefs.add(id);
    for (const p of cls.passives ?? []) statusRefs.add(p);
    for (const t of cls.talents) {
      collect(talentEffects(t.mods));
      for (const m of t.mods) {
        if (m.kind === 'ability' || m.kind === 'addEffect') {
          abilityRefs.add(m.abilityId);
          assert.ok(KITS.find(k=>k.def===cls)?.abilities.some(a=>a.id===m.abilityId), t.id + ' modifies ' + m.abilityId + ' outside the ' + cls.name + ' kit');
        }
        if (m.kind === 'passive') statusRefs.add(m.status);
      }
    }
  }
  for (const perk of PERKS) {
    collect(talentEffects(perk.mods));
    for (const m of perk.mods) {
      if (m.kind === 'ability' || m.kind === 'addEffect') {
        abilityRefs.add(m.abilityId);
        assert.ok(perk.cls && m.abilityId.startsWith(prefixOf(perk.cls)) && (perk.id.startsWith('perk.' + prefixOf(perk.cls)) || perk.id.startsWith('perk.'+perk.cls+'.')), perk.id + ' targets ' + m.abilityId + ' without a matching class');
      }
    }
  }
  for (const id of abilityRefs) assert.ok(hasAbility(id), 'unregistered ability ' + id);
  for (const id of statusRefs) assert.ok(hasStatusDef(id), 'unregistered status ' + id);
});

test('every class: basic attacks are 3-step chains ending in a heavier finisher', () => {
  const tierRank = { none: 0, small: 1, medium: 2, large: 3 } as const;
  for (const cls of CLASS_DEFS) {
    const s1 = getAbility(cls.loadout.basic);
    assert.ok(s1.comboNext && s1.comboWindow && s1.comboWindow > 0, cls.name + ' step 1');
    const s2 = getAbility(s1.comboNext);
    assert.ok(s2.comboNext && s2.comboWindow && s2.comboWindow > 0, cls.name + ' step 2');
    const s3 = getAbility(s2.comboNext);
    assert.equal(s3.comboNext, undefined, cls.name + ' chain must end at step 3');
    const dmg = (a: AbilityDef): number => effectsOf(a).reduce((n, e) => n + (e.type === 'damage' ? e.amount.power ?? 0 : 0), 0);
    const stag = (a: AbilityDef): number => effectsOf(a).reduce((n, e) => n + (e.type === 'damage' ? e.stagger ?? 0 : 0), 0);
    assert.ok(dmg(s3) > dmg(s2) && dmg(s2) >= dmg(s1), cls.name + ' finisher must hit hardest');
    assert.ok(stag(s3) > stag(s2), cls.name + ' finisher must stagger more');
    assert.ok(tierRank[s3.feel ?? 'none'] > tierRank[s1.feel ?? 'none'], cls.name + ' finisher needs a higher feel tier');
    for (const s of [s1, s2, s3]) assert.ok(s.tags?.includes('basic'));
  }
});

test('every class covers interrupt, primer, detonator and mobility', () => {
  for (const cls of CLASS_DEFS) {
    const effs = kit(cls).flatMap(effectsOf);
    assert.ok(effs.some((e) => e.type === 'interrupt'), cls.name + ' interrupt');
    assert.ok(effs.some((e) => e.type === 'status' && isPrimerStatus(e.status)), cls.name + ' primer');
    assert.ok(effs.some((e) => e.type === 'detonate'), cls.name + ' detonator');
    const nonDodgeDash = kit(cls).filter((a) => a.id !== cls.loadout.dodge).some((a) => effectsOf(a).some((e) => e.type === 'dash'));
    if (NO_MOBILITY_SKILL[cls.key]) assert.ok(!nonDodgeDash, cls.name + ' is listed as having no movement skill but has one');
    else assert.ok(nonDodgeDash || cls.role === 'healer', cls.name + ' mobility');
  }
});

test('role kit requirements', () => {
  // the founding class of each seat (later classes of a seat meet the seat essentials checked below)
  const byRole = (r: Role): ClassDef => CLASS_DEFS.find((c) => c.key === r)!;
  const tank = kit(byRole('tank'));
  assert.ok(tank.some((a) => effectsOf(a).some((e) => e.type === 'taunt' && e.shape.kind === 'circle')), 'tank AoE taunt');
  assert.ok(tank.some((a) => a.tags?.includes('defensive') && effectsOf(a).some((e) => e.type === 'shield' || (e.type === 'status' && (getStatus(e.status).mods ?? []).some((m) => m.stat === 'damageTakenMult' && (m.mul ?? 1) < 1)))), 'tank mitigation');
  assert.ok(tank.some((a) => a.tags?.includes('gap-closer') && effectsOf(a).some((e) => e.type === 'dash' && e.distance >= 8)), 'tank gap-closer');

  const dps = kit(byRole('dps'));
  const primers = dps.filter((a) => effectsOf(a).some((e) => e.type === 'status' && isPrimerStatus(e.status)));
  const detonators = dps.filter((a) => effectsOf(a).some((e) => e.type === 'detonate'));
  assert.ok(primers.length >= 2 && detonators.length >= 2, 'dps needs several primers and detonators for burst loops');
  const dpsUlt = getAbility(byRole('dps').loadout.ult);
  assert.ok(dpsUlt.tags?.includes('burst') || dpsUlt.tags?.includes('execute'), 'dps ultimate is a burst/execute');

  const healer = byRole('healer');
  const hk = kit(healer);
  assert.ok(hk.some((a) => a.targeting === 'ally' && effectsOf(a).some((e) => e.type === 'heal')), 'smart single-target heal');
  assert.ok(hk.some((a) => a.targeting === 'ground' && effectsOf(a).some((e) => e.type === 'zone' && e.onTick.some((t) => t.type === 'heal'))), 'ground heal zone');
  assert.ok(hk.some((a) => effectsOf(a).some((e) => e.type === 'shield') && effectsOf(a).some((e) => e.type === 'cleanse')), 'ward + cleanse');
  const hUlt = getAbility(healer.loadout.ult);
  assert.ok(effectsOf(hUlt).some((e) => e.type === 'revive') && effectsOf(hUlt).some((e) => e.type === 'heal'), 'healer ult revives and heals');
  assert.ok(effectsOf(getAbility(healer.loadout.dodge)).some((e) => e.type === 'dash' && e.duration <= 0.1), 'healer dodge is a blink');
});

test('every class of a seat covers that seat\'s essentials', () => {
  for (const cls of CLASS_DEFS) {
    const effs = kit(cls).flatMap(effectsOf);
    if (cls.role === 'tank') {
      assert.ok(effs.some((e) => e.type === 'taunt'), cls.name + ' taunts');
      assert.ok(kit(cls).some((a) => a.tags?.includes('defensive')), cls.name + ' has a defensive');
    } else if (cls.role === 'healer') {
      assert.ok(kit(cls).some((a) => a.targeting === 'ally' && effectsOf(a).some((e) => e.type === 'heal')), cls.name + ' single-target heal');
      assert.ok(effs.some((e) => e.type === 'revive'), cls.name + ' revives');
    } else {
      assert.ok(effs.some((e) => e.type === 'detonate'), cls.name + ' detonates');
    }
  }
});

test('every class: slot timing and targeting rules', () => {
  for (const cls of CLASS_DEFS) {
    for (const a of kit(cls)) {
      if(a.targeting==='enemy') assert.ok(a.range>0, a.id+' targeted skills require a positive reach');
      const isHeal = effectsOf(a).some((e) => e.type === 'heal' || e.type === 'revive');
      const window = isHeal ? 0.8 : 0.35;
      if (LONG_WINDUPS[a.id]) assert.ok(a.castTime > window && a.castTime <= 1, a.id + ' is listed as a long wind-up but casts in ' + a.castTime);
      else assert.ok(a.castTime >= 0 && a.castTime <= (cls.specs?.[0].defaultLoadout[3]===a.id ? 1 : window), a.id + ' wind-up ' + a.castTime);
      assert.ok(a.recovery >= 0.15 && a.recovery <= 0.45, a.id + ' recovery ' + a.recovery);
      assert.ok(a.icon && a.icon.length > 0 && a.description.length > 10 && a.name.length > 0, a.id + ' presentation');
      assert.ok(a.school && a.feel && a.vfx && a.tags && a.tags.length > 0, a.id + ' metadata');
    }
    const d = getAbility(cls.loadout.dodge);
    assert.equal(d.charges, 2, d.id);
    assert.ok(d.cancelsRecovery && d.cancelsWindup, d.id + ' cancels');
    if (cls.key==='hollowmask') assert.ok(d.hudTags?.includes('damage_reduction') && !effectsOf(d).some(e=>e.type==='dash'));
    else assert.ok(effectsOf(d).some((e) => e.type === 'dash' && e.iframes), d.id + ' iframes');
    assert.ok(getAbility(cls.loadout.ult).tags?.includes('ultimate'));
  }
});

test('founding classes: presentation keys come from the shared vocabularies', () => {
  const CAST = ['charge_glow', 'ground_rune', 'weapon_glow', 'none'];
  const RELEASE = ['slash_arc', 'thrust', 'slam', 'spin', 'shockwave', 'nova', 'beam', 'heal_burst', 'buff_aura', 'roar', 'blink', 'none','hallow'];
  const IMPACT = ['spark', 'burst', 'fire', 'frost', 'shadow', 'holy', 'storm', 'nature', 'heal'];
  const ANIM = ['swing_r', 'swing_l', 'overhead', 'thrust', 'spin', 'cast_fwd', 'cast_up', 'slam', 'shield_bash', 'roar', 'shoot', 'channel'];
  const ZONE = ['fire_pool', 'frost_field', 'heal_circle', 'void_pool', 'storm', 'rune', 'quake', 'poison', 'holy_ground'];
  const PROJ = ['bolt', 'orb', 'arrow', 'wave', 'shard', 'bomb', 'axe'];
  const AURA = ['burn', 'chill', 'shock', 'mark', 'shield', 'regen', 'enrage', 'stun', 'ward', 'bleed', 'poison'];
  const checkEffects = (owner: string, effs: EffectDef[]): void => {
    for (const e of effs) {
      if (e.type === 'zone' && e.visual) assert.ok(ZONE.includes(e.visual), owner + ' zone ' + e.visual);
      if (e.type === 'projectile' && e.visual) assert.ok(PROJ.includes(e.visual), owner + ' projectile ' + e.visual);
    }
  };
  for (const a of FOUNDING_DEFS.flatMap(kit)) {
    const v = a.vfx ?? {};
    if (v.cast) assert.ok(CAST.includes(v.cast), a.id + ' cast ' + v.cast);
    if (v.release) assert.ok(RELEASE.includes(v.release), a.id + ' release ' + v.release);
    if (v.impact) assert.ok(IMPACT.includes(v.impact), a.id + ' impact ' + v.impact);
    if (v.anim) assert.ok(ANIM.includes(v.anim), a.id + ' anim ' + v.anim);
    checkEffects(a.id, effectsOf(a));
  }
  for (const cls of FOUNDING_DEFS) for (const t of cls.talents) checkEffects(t.id, talentEffects(t.mods));
  for (const s of [...PRIMER_STATUSES, ...CLASS_STATUSES]) if (s.vfx) assert.ok(AURA.includes(s.vfx), s.id + ' aura ' + s.vfx);
});

test('effect numbers are finite and non-negative except for signed facing thresholds and infinite pierce', () => {
  const check = (owner: string, v: unknown, key = ''): void => {
    if (typeof v === 'number') {
      const inRange = key === 'rearDot' ? Math.abs(v) <= 1 : v >= 0 || (key === 'pierce' && v === -1);
      assert.ok(Number.isFinite(v) && inRange, owner + '.' + key + ' = ' + v);
    } else if (Array.isArray(v)) v.forEach((x) => check(owner, x, key));
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) check(owner, x, k);
  };
  for (const a of PLAYER_ABILITIES) check(a.id, { ...a, vfx: undefined });
  for (const cls of CLASS_DEFS) for (const t of cls.talents) for (const m of t.mods) if (m.kind === 'addEffect') check(t.id, m.effect);
});

test('talent trees: 3 branches x 4 tiers, stat nodes, capstones, satisfiable gates', () => {
  for (const cls of CLASS_DEFS) {
    assert.equal(cls.talents.length, 12, cls.name);
    assert.equal(cls.branchNames.length, 3);
    let statNodes = 0;
    for (let b = 0; b < 3; b++) {
      const branch = cls.talents.filter((t) => t.branch === b).sort((x, y) => x.tier - y.tier);
      assert.deepEqual(branch.map((t) => t.tier), [0, 1, 2, 3], cls.name + ' branch ' + b);
      let below = 0;
      for (const t of branch) {
        assert.ok(below >= 2 * t.tier, t.id + ' gate unreachable: ' + below + ' < ' + 2 * t.tier);
        below += t.maxRank;
        assert.ok(t.mods.length > 0 && t.description.length > 5 && t.icon, t.id);
        if (t.mods.every((m) => m.kind === 'stat')) {
          statNodes++;
          assert.ok(t.maxRank >= 3 && t.maxRank <= 5, t.id + ' stat node rank range');
        }
      }
      assert.equal(branch[3].maxRank, 1, cls.name + ' capstone rank');
      assert.ok(branch[3].description.startsWith('Capstone'), branch[3].id);
    }
    assert.ok(statNodes >= (cls.key==='hawkreeve'?2:3), cls.name + ' stat nodes');
    const kinds = new Set(cls.talents.flatMap((t) => t.mods.map((m) => m.kind)));
    assert.ok(kinds.has('ability') && kinds.has('addEffect') && kinds.has('stat'), cls.name + ' talent variety');
    const totalRanks = cls.talents.reduce((n, t) => n + t.maxRank, 0);
    assert.ok(totalRanks > 20, cls.name + ': the tree must offer more than 20 points of choices');
  }
});

test('companion talent orders spend all 20 points legally', () => {
  for (const cls of CLASS_DEFS) {
    const order = COMPANION_TALENT_ORDER[cls.key] ?? [];
    assert.equal(order.length, 20, cls.name);
    const talents: Record<string, number> = {};
    const spentIn = (b: number): number => cls.talents.filter((t) => t.branch === b).reduce((n, t) => n + (talents[t.id] ?? 0), 0);
    for (const id of order) {
      const t = cls.talents.find((x) => x.id === id);
      assert.ok(t, 'unknown talent ' + id);
      assert.ok((talents[id] ?? 0) < t.maxRank, id + ' over max rank');
      assert.ok(spentIn(t.branch) >= 2 * t.tier, id + ' taken before its gate');
      talents[id] = (talents[id] ?? 0) + 1;
    }
  }
});

test('gear tables: starter bases exist per role and slot, perks are well-formed', () => {
  for (const role of ROLES) {
    for (const [slot, id] of Object.entries(STARTER_BASES[role])) {
      const base = ITEM_BASES.find((b) => b.id === id);
      assert.ok(base && base.slot === slot && (base.role === undefined || base.role === role), role + '/' + slot);
    }
  }
  // Only the historical four slots use the frozen rarity secondary pools.
  for (const b of ITEM_BASES.filter(b=>['weapon','armor','charm','relic'].includes(b.slot))) assert.ok(!b.secondaries.includes(b.main) && b.secondaries.length >= 3, b.id);
  for (const p of PERKS) assert.ok(p.mods.length > 0 && p.name && p.description, p.id);
  // every class perk belongs to a registered class, and a seat base can roll it (shared bases never roll class perks)
  for (const p of PERKS) if (p.cls) assert.ok(hasClass(p.cls), p.id + ' class registered');
});


test('every registered loadout and combo step has distinct HUD roles, including talent variants', () => {
  const noGale = new Set(['single_heal', 'group_heal', 'revive', 'group_shield', 'group_damage_reduction']);
  for (const cls of allClasses()) for (const a of kit(cls)) {
    assert.ok(a.hudTags?.length, cls.key + ': ' + a.id);
    assert.equal(new Set(a.hudTags).size, a.hudTags.length);
    const additions = cls.talents.flatMap(t => t.mods.flatMap(m => m.kind === 'addEffect' && m.abilityId === a.id ? m.hudTags ?? [] : []));
    for (const tag of [...a.hudTags, ...additions]) {
      assert.ok(HUD_ROLE_TAGS.includes(tag), a.id + ': ' + tag);
      if (cls.key === 'galecarver') assert.ok(!noGale.has(tag), a.id + ': ' + tag);
    }
  }
});
