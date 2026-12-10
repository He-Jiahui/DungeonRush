import { test } from 'node:test';
import assert from 'node:assert/strict';
import { allAbilities, allAffixes, allClasses, allEnemies, allStatuses } from '../../src/core/registry';
import type { VisualDef } from '../../src/core/types';
import { installContent } from '../../src/content';
import { KITS, PERKS } from '../../src/data';
import { deriveLook, deriveStatusLook } from '../../src/view/looks';
import { IMPACT_COLOR, ZONE_LOOKS } from '../../src/view/palette';
import {
  CLASS_CASTS, CLASS_RELEASES, CLASS_STATUS_VFX, CORE_CASTS, CORE_RELEASES, CORE_STATUS_VFX, PROJECTILE_PRESETS,
} from '../../src/view/presets';
import { CLASS_CAST_FX, CLASS_RELEASE_FX, CLASS_STATUS_FX } from '../../src/view/classFx';
import { EXTRA_PARTS, HEADGEAR_PARTS, RigLibrary, WEAPON_PARTS } from '../../src/view/rig';
import { ProjectileShapes } from '../../src/view/fxpools';
import { CLIPS, STANCES } from '../../src/view/anim';

installContent();

/** every object reachable from the content (abilities, statuses, enemies, affixes, kits with talents and perks) */
function walk(roots: unknown[], visit: (o: Record<string, unknown>) => void): void {
  const seen = new Set<unknown>();
  const stack = [...roots];
  while (stack.length) {
    const o = stack.pop();
    if (!o || typeof o !== 'object' || seen.has(o)) continue;
    seen.add(o);
    if (!Array.isArray(o)) visit(o as Record<string, unknown>);
    for (const v of Object.values(o as Record<string, unknown>)) if (v && typeof v === 'object') stack.push(v);
  }
}
const ROOTS = (): unknown[] => [allAbilities(), allStatuses(), allEnemies(), allAffixes(), allClasses(), KITS, PERKS];

function usedVisuals(): { where: string; v: VisualDef }[] {
  const out: { where: string; v: VisualDef }[] = [];
  for (const c of allClasses()) out.push({ where: 'class ' + c.key, v: c.visual });
  for (const e of allEnemies()) out.push({ where: 'enemy ' + e.id, v: e.visual });
  return out;
}

test('content is installed with the later classes and the Moonwake roster', () => {
  const keys = allClasses().map((c) => c.key);
  for (const k of ['paladin', 'rogue', 'mage', 'ashbinder', 'snarewright', 'galecarver', 'priest']) assert.ok(keys.includes(k as never), k + ' registered');
  assert.ok(allEnemies().some((e) => e.visual.weapon === 'halberd'), 'a halberd enemy is registered');
});

test('every weapon, headgear and extra used by a class or enemy has a rig part', () => {
  const missing: string[] = [];
  for (const { where, v } of usedVisuals()) {
    if (v.weapon && !(v.weapon in WEAPON_PARTS)) missing.push(where + ' weapon ' + v.weapon);
    if (v.headgear && !(v.headgear in HEADGEAR_PARTS)) missing.push(where + ' headgear ' + v.headgear);
    for (const x of v.extras ?? []) if (!(x in EXTRA_PARTS)) missing.push(where + ' extra ' + x);
  }
  assert.deepEqual(missing, []);
});

test('the new weapons, headgear and extras actually add geometry to a humanoid', () => {
  const lib = new RigLibrary();
  const base: VisualDef = { archetype: 'humanoid', build: 'medium', primary: 0x8090a0, secondary: 0x303848, glow: 0xffe0a0, weapon: 'none', headgear: 'none', extras: [] };
  const verts = (v: VisualDef): number => {
    const t = lib.get(v);
    return t.body.getAttribute('position').count + (t.glow ? t.glow.getAttribute('position').count : 0);
  };
  /** a cheap fingerprint of the merged geometry (vertex count alone can coincide) */
  const sig = (v: VisualDef): number => {
    const t = lib.get(v);
    let s = 0;
    for (const g of [t.body, t.glow]) {
      if (!g) continue;
      const a = g.getAttribute('position').array as Float32Array;
      for (let i = 0; i < a.length; i += 3) s += a[i] * 1.3 + a[i + 1] * 2.1 + a[i + 2] * 0.7;
    }
    return Math.round(s * 1000);
  };
  const n0 = verts(base);
  const used = usedVisuals().map((u) => u.v);
  const weapons = new Set(used.map((v) => v.weapon).filter((w): w is NonNullable<VisualDef['weapon']> => !!w && w !== 'none'));
  const heads = new Set(used.map((v) => v.headgear).filter((h): h is NonNullable<VisualDef['headgear']> => !!h && h !== 'none'));
  const extras = new Set(used.flatMap((v) => v.extras ?? []));
  for (const w of weapons) assert.ok(verts({ ...base, weapon: w }) > n0, 'weapon ' + w + ' draws something');
  for (const h of heads) assert.notEqual(sig({ ...base, headgear: h }), sig(base), 'headgear ' + h + ' changes the head');
  // drawn elsewhere: shoulder plates come with the arms, embers with the beast tail
  for (const x of extras) if (x !== 'pauldrons' && x !== 'embers') assert.ok(verts({ ...base, extras: [x] }) > n0, 'extra ' + x + ' draws something');
  // weapons that cast from a tip carry a focus; the founding weapons keep the old hand rules
  for (const w of ['wand', 'tome', 'censer', 'shield_hammer', 'halberd', 'scythe'] as const) assert.ok(lib.get({ ...base, weapon: w }).focus, w + ' has a cast focus');
  for (const w of ['sword', 'staff', 'daggers', 'shield_mace', 'orb', 'bow'] as const) assert.equal(lib.get({ ...base, weapon: w }).focus, null, w + ' keeps the hand rules');
  // every registered visual builds
  for (const { where, v } of usedVisuals()) assert.ok(lib.get(v).body.getAttribute('position').count > 0, where);
  lib.dispose();
});

test('every ability cast, release and impact preset is implemented', () => {
  const casts = new Set<string>([...CORE_CASTS, ...CLASS_CASTS]);
  const releases = new Set<string>([...CORE_RELEASES, ...CLASS_RELEASES]);
  const missing: string[] = [];
  for (const def of allAbilities()) {
    const look = deriveLook(def.id, def);
    if (!casts.has(look.cast)) missing.push(def.id + ' cast ' + look.cast);
    if (!releases.has(look.release)) missing.push(def.id + ' release ' + look.release);
    if (look.impact !== 'none' && !(look.impact in IMPACT_COLOR)) missing.push(def.id + ' impact ' + look.impact);
    if (!(look.clip in CLIPS)) missing.push(def.id + ' clip ' + look.clip);
  }
  // anything that spells out a vfx block anywhere in the content (talent and perk add-ons included)
  walk(ROOTS(), (o) => {
    const vfx = o.vfx;
    if (vfx && typeof vfx === 'object') {
      const s = vfx as { cast?: string; release?: string; impact?: string };
      if (s.cast && !casts.has(s.cast)) missing.push('vfx cast ' + s.cast);
      if (s.release && !releases.has(s.release)) missing.push('vfx release ' + s.release);
      if (s.impact && s.impact !== 'none' && !(s.impact in IMPACT_COLOR)) missing.push('vfx impact ' + s.impact);
    }
  });
  assert.deepEqual([...new Set(missing)], []);
});

test('every projectile and zone visual used anywhere in the content is implemented', () => {
  const missing: string[] = [];
  const shapes = new ProjectileShapes();
  let projectiles = 0;
  let zones = 0;
  walk(ROOTS(), (o) => {
    if (o.type === 'projectile' && typeof o.visual === 'string') {
      projectiles++;
      if (!(PROJECTILE_PRESETS as readonly string[]).includes(o.visual)) missing.push('projectile ' + o.visual);
    }
    if (o.type === 'zone' && typeof o.visual === 'string') {
      zones++;
      if (!(o.visual in ZONE_LOOKS)) missing.push('zone ' + o.visual);
    }
  });
  assert.ok(projectiles > 10 && zones > 10, 'walked the content (' + projectiles + ' projectiles, ' + zones + ' zones)');
  assert.deepEqual([...new Set(missing)], []);
  for (const p of PROJECTILE_PRESETS) {
    assert.ok(shapes.geo[p] && shapes.geo[p].getAttribute('position').count > 0, 'projectile shape ' + p);
    assert.equal(typeof shapes.solid[p], 'boolean', 'projectile material flag ' + p);
  }
  shapes.dispose();
});

test('every status aura preset is implemented', () => {
  const auras = new Set<string>([...CORE_STATUS_VFX, ...CLASS_STATUS_VFX]);
  const missing: string[] = [];
  for (const def of allStatuses()) {
    const vfx = deriveStatusLook(def).vfx;
    if (vfx && !auras.has(vfx)) missing.push(def.id + ' vfx ' + vfx);
  }
  walk(ROOTS(), (o) => {
    if (typeof o.vfx === 'string' && (o.kind === 'buff' || o.kind === 'debuff') && !auras.has(o.vfx)) missing.push('status vfx ' + o.vfx);
  });
  assert.deepEqual([...new Set(missing)], []);
});

test('the class preset tables implement exactly the listed names', () => {
  assert.deepEqual(Object.keys(CLASS_CAST_FX).sort(), [...CLASS_CASTS].sort());
  assert.deepEqual(Object.keys(CLASS_RELEASE_FX).sort(), [...CLASS_RELEASES].sort());
  assert.deepEqual(Object.keys(CLASS_STATUS_FX).sort(), [...CLASS_STATUS_VFX].sort());
  for (const fn of [...Object.values(CLASS_CAST_FX), ...Object.values(CLASS_RELEASE_FX), ...Object.values(CLASS_STATUS_FX)]) assert.equal(typeof fn, 'function');
  for (const [w, s] of Object.entries(STANCES)) {
    assert.ok(w in WEAPON_PARTS, 'stance for a real weapon: ' + w);
    for (const v of Object.values(s)) assert.ok(Number.isFinite(v) && Math.abs(v) < 2, 'stance ' + w + ' within reach');
  }
  for (const c of ['thrust_l', 'twin_thrust', 'throw', 'wand_fwd', 'wand_up', 'bless_fwd', 'censer_hold', 'censer_up']) assert.ok(c in CLIPS, 'clip ' + c);
});
