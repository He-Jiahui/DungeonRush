/**
 * Data-level fairness scan over every boss ability, scripted hazard and boss status:
 *  - any hit above 110 damage (at depth-1 baseline power) has at least 1.0 s of warning, and still at least
 *    0.6 s once the late-phase quickening shortens wind-ups;
 *  - unavoidable party-wide damage (signature punishments + creeping dots) stays under 8% of a 950-hp character
 *    per second, and every party-wide punishment can be interrupted;
 *  - bosses never stun or root players; slows stay short;
 *  - telegraph shapes are derivable and projectile fans are telegraphed by a cone that matches the fan;
 *  - boss / add definitions follow the encounter conventions.
 */
import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import type { AbilityDef, EffectDef, EnemyDef } from '../../src/core/types';
import { allAbilities, allEnemies, allStatuses, getStatus, hasAbility, hasBrain, hasStatusDef } from '../../src/core/registry';
import { autoTelegraph } from '../../src/sim';
import { BOSS_INFO } from '../../src/bosses';
import { ARENA_WIDE } from '../../src/bosses/kit';
import { ST_QUICKEN, allHazards } from '../../src/bosses/mechanics';
import { installRegistries } from './harness';

const SQUISHY_HP = 950;
const UNAVOIDABLE_DPS_CAP = SQUISHY_HP * 0.08;
const BIG_HIT = 110;

interface Hit { source: string; amount: number; warning: number; unavoidable: boolean; interruptible: boolean }

let bossDefs: EnemyDef[] = [];
const ownerPower = new Map<string, number>();
const hits: Hit[] = [];

function walk(effects: readonly EffectDef[] | undefined, power: number, source: string, warning: number, def: AbilityDef | null): void {
  for (const e of effects ?? []) {
    switch (e.type) {
      case 'damage': {
        const amount = (e.amount.base ?? 0) + (e.amount.power ?? 0) * power + (e.amount.targetMaxHpPct ?? 0) * SQUISHY_HP;
        const unavoidable = !!def && def.telegraph === 'none' && e.shape.kind === 'circle' && e.shape.radius >= ARENA_WIDE;
        hits.push({ source, amount, warning, unavoidable, interruptible: !!def?.interruptible });
        walk(e.onHit, power, source, warning, def);
        break;
      }
      case 'projectile':
        walk(e.onHit, power, source, warning, def);
        walk(e.onExpire, power, source, warning, def);
        break;
      case 'zone':
        walk(e.onTick, power, source + ' (zone)', warning + (e.delay ?? 0), def);
        break;
      default:
        break;
    }
  }
}

before(() => {
  installRegistries();
  bossDefs = allEnemies().filter((d) => d.id.startsWith('boss.'));
  for (const d of bossDefs) for (const a of d.abilities) ownerPower.set(a, d.stats.power);
  for (const a of allAbilities().filter((x) => x.id.startsWith('boss.'))) {
    const power = ownerPower.get(a.id);
    if (power === undefined) {
      assert.ok(a.effects.length === 0 && a.tags?.includes('hazard'), a.id + ' is not used by any boss or add yet deals effects');
      continue;
    }
    walk(a.effects, power, a.id, a.castTime, a);
  }
  for (const h of allHazards()) {
    const owner = bossDefs.find((d) => d.id === h.owner);
    assert.ok(owner, 'hazard ' + h.id + ' has a registered owner');
    assert.ok(hasAbility(h.abilityId), 'hazard ' + h.id + ' reports a registered ability id');
    const delay = h.zone.delay ?? 0;
    if (h.shareTotal) hits.push({ source: h.id + ' (taken alone)', amount: h.shareTotal * owner.stats.power, warning: delay, unavoidable: false, interruptible: false });
    walk(h.zone.onTick, owner.stats.power, h.id, delay, null);
  }
});

test('every big hit is telegraphed for at least 1.0 s, and at least 0.6 s when quickened', () => {
  const quick = getStatus(ST_QUICKEN).mods?.find((m) => m.stat === 'haste')?.add ?? 0;
  assert.ok(quick > 0 && 1 / (1 + quick) >= 0.85, 'quickening shortens wind-ups to about 0.9x');
  const big = hits.filter((h) => h.amount > BIG_HIT);
  assert.ok(big.length >= 20, 'the scan saw the bosses\' heavy hits (' + big.length + ')');
  for (const h of big) {
    assert.ok(h.warning >= 1.0, h.source + ': ' + h.amount + ' damage with only ' + h.warning + ' s warning');
    assert.ok(h.warning / (1 + quick) >= 0.6, h.source + ': quickened warning under 0.6 s');
  }
});

test('unavoidable party-wide damage stays under 8% of 950 hp per second', () => {
  const party = hits.filter((h) => h.unavoidable);
  assert.ok(party.length >= 4, 'each boss has a party-wide punishment');
  for (const h of party) {
    assert.ok(h.interruptible, h.source + ': party-wide damage must come from an interruptible cast');
  }
  const dots = allStatuses().filter((s) => s.id.startsWith('st.boss.') && s.dot);
  for (const s of dots) {
    const dot = s.dot!;
    const owner = bossDefs.find((d) => s.id.startsWith('st.' + d.id + '.'));
    assert.ok(owner, s.id + ' belongs to a boss');
    const perSecond = ((dot.amount.base ?? 0) + (dot.amount.power ?? 0) * owner.stats.power) / dot.interval;
    // worst case: the dot overlapping that boss's signature punishment, spread over its cast
    const signature = Math.max(0, ...hits.filter((h) => h.unavoidable && h.source.startsWith(owner.id + '.')).map((h) => {
      const def = allAbilities().find((a) => a.id === h.source)!;
      return h.amount / def.castTime;
    }));
    assert.ok(perSecond + signature < UNAVOIDABLE_DPS_CAP, s.id + ': ' + perSecond + '/s + signature ' + signature.toFixed(1) + '/s');
  }
  for (const h of party) {
    const def = allAbilities().find((a) => a.id === h.source)!;
    assert.ok(h.amount / def.castTime < UNAVOIDABLE_DPS_CAP, h.source + ' averages ' + (h.amount / def.castTime).toFixed(1) + '/s over its cast');
  }
});

test('bosses never stun or root players and slows stay short', () => {
  for (const s of allStatuses().filter((x) => x.id.startsWith('st.boss.') && x.kind === 'debuff')) {
    assert.ok(!s.stun && !s.root && !s.silence, s.id + ' must not take control away');
    if (s.slow) assert.ok(s.slow <= 0.4 && s.duration <= 6, s.id + ' slow is mild and short');
  }
});

test('telegraphs resolve and projectile fans are covered by their cone', () => {
  const origin = { x: 0, z: 0 };
  for (const a of allAbilities().filter((x) => x.id.startsWith('boss.') && x.castTime > 0)) {
    if (a.telegraph === 'none') {
      // A pattern advertises its individual zones, each checked by the live honesty monitor.
      const scripted = a.effects.every((e) => e.type === 'custom' || e.type === 'hazardPattern' || (e.type==='partyZones' && (e.zone.delay??0)>=1));
      assert.ok(scripted || a.tags?.includes('signature'), a.id + ': no telegraph is only allowed for scripted patterns and signature casts');
      continue;
    }
    if (a.telegraph === undefined || a.telegraph === 'auto') {
      assert.ok(autoTelegraph(a, origin, 0, { x: 0, z: 5 }, null), a.id + ' derives a telegraph');
      continue;
    }
    const fan = a.effects.find((e) => e.type === 'projectile');
    if (fan && fan.type === 'projectile' && (fan.count ?? 1) > 1) {
      assert.equal(a.telegraph.kind, 'cone', a.id + ' fan telegraph is a cone');
      if (a.telegraph.kind === 'cone') {
        assert.equal(a.telegraph.arcDeg, fan.spreadDeg, a.id + ' cone matches the fan spread');
        assert.equal(a.telegraph.range, fan.range, a.id + ' cone matches the shard range');
      }
    }
  }
});

test('boss and add definitions follow the encounter conventions', () => {
  const bosses = bossDefs.filter((d) => d.tier === 'boss' || d.tier === 'miniboss');
  assert.deepEqual(bosses.map((d) => d.id).sort(), Object.keys(BOSS_INFO).sort());
  for (const d of bosses) {
    const info = BOSS_INFO[d.id];
    assert.equal(info.name, d.name);
    assert.ok(info.intro.length > 0 && info.intro.length <= 80 && info.title.length > 0);
    assert.equal(info.phases, d.tier === 'boss' ? 3 : 2);
    assert.equal(d.forces, 0);
    assert.ok(d.knockbackImmune);
    assert.deepEqual(d.tags, ['boss']);
    assert.ok(d.radius >= 1.4 && d.radius <= 2.0, d.id + ' radius');
    assert.equal(d.visual.build, 'huge');
    assert.ok((d.visual.scale ?? 1) >= 1.8 && (d.visual.scale ?? 1) <= 2.6, d.id + ' scale');
    assert.ok((d.stats.poise ?? 0) > 0, d.id + ' can be broken');
    const speed = d.stats.moveSpeed ?? 4;
    assert.ok(speed >= 4 && speed < 6, d.id + ' is slower than players (6 m/s) but keeps up');
    assert.equal(d.stats.maxHp, d.tier === 'boss' ? 30000 : 12000);
    assert.ok(hasBrain(d.brain) && d.brain === d.id, d.id + ' runs its own brain');
    for (const a of d.abilities) assert.ok(hasAbility(a), a + ' registered');
  }
  for (const d of bossDefs.filter((x) => x.id.includes('.add.'))) {
    assert.equal(d.forces, 0, d.id + ' gives no forces');
    assert.ok(hasBrain(d.brain), d.id + ' has a brain');
    assert.ok(d.abilities.length > 0 && d.abilities.every(hasAbility), d.id + ' abilities registered');
  }
  for (const a of allAbilities().filter((x) => x.id.startsWith('boss.') && x.effects.length > 0)) {
    assert.ok(a.vfx && a.feel, a.id + ' has presentation hints');
    for (const s of statusIds(a.effects)) assert.ok(hasStatusDef(s), a.id + ' references unregistered ' + s);
  }
  for (const s of ['st.boss.ward', 'st.boss.enrage', 'st.boss.quicken', 'st.boss.spread', 'st.boss.stack']) assert.ok(hasStatusDef(s), s);
});

test('signature casts are interruptible and the heavy hits are large-feel', () => {
  for (const a of allAbilities().filter((x) => x.id.startsWith('boss.'))) {
    if (a.tags?.includes('signature')) {
      assert.ok(a.interruptible, a.id + ' interruptible');
      assert.ok(a.castTime >= 2.5, a.id + ' leaves time to interrupt');
      assert.equal(a.feel, 'large');
    }
    if (a.tags?.includes('tankbuster')) assert.equal(a.feel, 'large');
  }
  for (const d of bossDefs.filter((x) => x.tier === 'boss' || x.tier === 'miniboss')) {
    assert.ok(d.abilities.some((id) => allAbilities().find((a) => a.id === id)?.tags?.includes('signature')), d.id + ' has a signature cast');
    assert.ok(d.abilities.some((id) => allAbilities().find((a) => a.id === id)?.tags?.includes('ranged')), d.id + ' pressures range');
  }
});

function statusIds(effects: readonly EffectDef[]): string[] {
  const out: string[] = [];
  for (const e of effects) {
    if (e.type === 'status') out.push(e.status);
    if (e.type === 'damage') out.push(...statusIds(e.onHit ?? []));
    if (e.type === 'projectile') out.push(...statusIds([...(e.onHit ?? []), ...(e.onExpire ?? [])]));
    if (e.type === 'zone') out.push(...statusIds(e.onTick));
  }
  return out;
}
