/**
 * Target-dummy balance: each class, built by meta from a fresh profile (level 1, starter gear), runs a scripted
 * rotation against a high-hp dummy in the real simulation for 60 s. Sustained dps (and the healer's hps on a
 * badly hurt ally) must land within ±20% of the design/plan.md baselines. Measured numbers are logged.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SIM_DT } from '../../src/core/types';
import type { Brain, Entity, Role } from '../../src/core/types';
import { yawTo, vdist, vnorm, vsub } from '../../src/core/math';
import { createWorld, registerSimContent } from '../../src/sim';
import { makeTestLayout, registerTestDummy } from '../../src/sim/testing';
import { registerClassContent } from '../../src/data';
import { newProfile, meta } from '../../src/meta';

registerSimContent();
registerClassContent();
const DUMMY = registerTestDummy('mob.test.balance_dummy', { stats: { maxHp: 1e8, power: 0, crit: 0, poise: 0 }, radius: 0.6 });

const SECONDS = 60;
/** design/plan.md "Balance baselines" (depth 1, starter gear) */
const BASELINE = { tank: { dps: 60 }, dps: { dps: 120 }, healer: { dps: 40, hps: 90 } };
const TOLERANCE = 0.2;

interface Plan {
  /** abilities in priority order; each fires when legal and its condition holds */
  rotation: { id: string; when?: (self: Entity, dummy: Entity) => boolean }[];
  /** preferred distance from the dummy's edge */
  reach: number;
}

const PRIMER_IDS = ['st.sundered', 'st.ignited', 'st.chilled', 'st.marked', 'st.shocked'];
const primed = (e: Entity): boolean => e.statuses.some((s) => PRIMER_IDS.includes(s.id));

const PLANS: Record<Role, Plan> = {
  tank: {
    reach: 1.2,
    rotation: [
      { id: 'tank.ult' },
      { id: 'tank.slam' },
      { id: 'tank.charge', when: (_s, d) => primed(d) },
      { id: 'tank.roar' },
    ],
  },
  dps: {
    reach: 1.2,
    rotation: [
      { id: 'dps.ult', when: (_s, d) => primed(d) },
      { id: 'dps.rend', when: (_s, d) => primed(d) },
      { id: 'dps.toss', when: (_s, d) => !primed(d) },
      { id: 'dps.step', when: (_s, d) => !primed(d) },
      { id: 'dps.kick' },
    ],
  },
  healer: {
    reach: 5,
    rotation: [
      { id: 'heal.ult', when: (s) => !!s.custom.ally },
      { id: 'heal.ward', when: (s) => !!s.custom.ally },
      { id: 'heal.sanctuary', when: (s) => !!s.custom.ally },
      { id: 'heal.mend', when: (s) => !!s.custom.ally && s.resource >= 45 },
      { id: 'heal.glare' },
    ],
  },
};

/** walks into reach, faces the dummy, fires the highest-priority legal ability, otherwise keeps the basic chain going */
function rotationBrain(plan: Plan, basic: string, dummy: Entity): Brain {
  return {
    update(self, w) {
      const it = self.intent;
      it.aimYaw = yawTo(self.pos, dummy.pos);
      it.aimPoint = { x: dummy.pos.x, z: dummy.pos.z };
      it.targetId = null;
      const gap = vdist(self.pos, dummy.pos) - dummy.radius - self.radius;
      it.move = gap > plan.reach ? vnorm(vsub(dummy.pos, self.pos)) : { x: 0, z: 0 };
      if (gap > plan.reach + 0.5) return;
      // while a wanted ability waits for the current action to finish, stop queueing basics so it goes next
      let waiting = false;
      for (const step of plan.rotation) {
        if (step.when && !step.when(self, dummy)) continue;
        const check = w.canUse(self, step.id);
        if (check === 'ok') {
          const st = self.abilities.find((a) => a.def.id === step.id)!;
          const isAlly = st.def.targeting === 'ally' || st.def.targeting === 'none' || st.def.targeting === 'ground';
          const target = isAlly && self.custom.ally ? (self.custom.ally as Entity) : dummy;
          if (w.tryUseAbility(self, step.id, { yaw: yawTo(self.pos, dummy.pos), point: { x: target.pos.x, z: target.pos.z }, targetId: isAlly ? target.id : null })) return;
        }
        if (check === 'busy') waiting = true;
      }
      if (!waiting) it.use.push(basic);
    },
  };
}

interface Measure { dps: number; hps: number; combos: number; casts: Record<string, number>; damageBy: Record<string, number> }

function measure(role: Role, withAlly: boolean): Measure {
  const world = createWorld({ layout: makeTestLayout(40, 40), seed: 7 });
  const profile = newProfile();
  const spec = meta.buildMemberSpec(profile, role, { isPlayer: true });
  const self = world.spawnPartyMember(spec, { x: 20, z: 16 }, 0);
  const dummy = world.spawnEnemy(DUMMY, { x: 20, z: 20 }, { inCombat: true });
  let ally: Entity | null = null;
  if (withAlly) {
    const allySpec = meta.buildMemberSpec(profile, 'tank', { isPlayer: false, playerRole: role });
    allySpec.stats = { ...allySpec.stats, maxHp: 1e6 };
    allySpec.passives = [];
    ally = world.spawnPartyMember(allySpec, { x: 21.5, z: 18.5 }, 0);
    ally.hp = 1000;
    self.custom.ally = ally;
  }
  self.brain = rotationBrain(PLANS[role], spec.loadout.basic!, dummy);
  let damage = 0, healing = 0, combos = 0;
  const casts: Record<string, number> = {};
  const damageBy: Record<string, number> = {};
  world.onEvent((ev) => {
    if (ev.type === 'damage' && ev.srcId === self.id && ev.targetId === dummy.id) {
      damage += ev.amount;
      const key = ev.abilityId ?? (ev.dot ? 'dot' : 'other');
      damageBy[key] = (damageBy[key] ?? 0) + ev.amount;
    }
    else if (ev.type === 'heal' && ev.srcId === self.id && ally && ev.targetId === ally.id) healing += ev.amount;
    else if (ev.type === 'combo' && ev.srcId === self.id) combos++;
    else if (ev.type === 'abilityRelease' && ev.id === self.id) casts[ev.abilityId] = (casts[ev.abilityId] ?? 0) + 1;
  });
  const ticks = Math.round(SECONDS / SIM_DT);
  for (let i = 0; i < ticks; i++) {
    if (ally) ally.hp = 1000; // keep the ally deep in the red so no heal overflows
    world.step(SIM_DT);
    world.drainEvents();
  }
  for (const k in damageBy) damageBy[k] = Math.round(damageBy[k] / SECONDS);
  return { dps: damage / SECONDS, hps: healing / SECONDS, combos, casts, damageBy };
}

const within = (v: number, target: number): boolean => Math.abs(v - target) <= target * TOLERANCE;

test('Holdfast sustained single-target dps is near the tank baseline', () => {
  const m = measure('tank', false);
  console.log('  tank   dps ' + m.dps.toFixed(1) + ' (target ' + BASELINE.tank.dps + ') combos ' + m.combos + '\n    casts ' + JSON.stringify(m.casts) + '\n    dps by source ' + JSON.stringify(m.damageBy));
  assert.ok(within(m.dps, BASELINE.tank.dps), 'tank dps ' + m.dps.toFixed(1));
});

test('Vesperblade sustained single-target dps is near the damage baseline', () => {
  const m = measure('dps', false);
  console.log('  dps    dps ' + m.dps.toFixed(1) + ' (target ' + BASELINE.dps.dps + ') combos ' + m.combos + '\n    casts ' + JSON.stringify(m.casts) + '\n    dps by source ' + JSON.stringify(m.damageBy));
  assert.ok(within(m.dps, BASELINE.dps.dps), 'dps dps ' + m.dps.toFixed(1));
  assert.ok(m.combos >= 8, 'primer → detonator loops should fire regularly, got ' + m.combos);
});

test('Lumenweaver keeps a hurt ally up while still dealing damage', () => {
  const m = measure('healer', true);
  console.log('  healer dps ' + m.dps.toFixed(1) + ' (target ' + BASELINE.healer.dps + ') hps ' + m.hps.toFixed(1) + ' (target ' + BASELINE.healer.hps + ') combos ' + m.combos + '\n    casts ' + JSON.stringify(m.casts) + '\n    dps by source ' + JSON.stringify(m.damageBy));
  assert.ok(within(m.dps, BASELINE.healer.dps), 'healer dps ' + m.dps.toFixed(1));
  assert.ok(within(m.hps, BASELINE.healer.hps), 'healer hps ' + m.hps.toFixed(1));
});
