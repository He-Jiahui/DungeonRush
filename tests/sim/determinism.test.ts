import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { hashString } from '../../src/core/math';
import { SIM_DT } from '../../src/core/types';
import type { IWorld } from '../../src/core/types';
import { ability, arena, dummy, member, resetContent, status } from './helpers';

beforeEach(resetContent);

function scenario(seed: number): string {
  status({ id: 'st.d.burn', kind: 'debuff', duration: 3, maxStacks: 5, dot: { interval: 0.5, amount: { power: 0.05 } }, primer: 'ignite' });
  const slash = ability('d.slash', {
    recovery: 0.2, cooldown: 0.4, range: 3,
    effects: [{ type: 'damage', shape: { kind: 'cone', range: 3, arcDeg: 120 }, amount: { power: 0.4 }, knockback: 1, stagger: 10, onHit: [{ type: 'status', status: 'st.d.burn' }] }],
  });
  const burst = ability('d.burst', {
    castTime: 0.3, cooldown: 2, range: 8, targeting: 'ground',
    effects: [{ type: 'zone', at: 'aim', shape: { kind: 'circle', radius: 2.5 }, delay: 0.4, duration: 1.5, interval: 0.5, onTick: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.3 } }] }],
  });
  const pop = ability('d.pop', {
    cooldown: 3, range: 6, targeting: 'none',
    effects: [{ type: 'detonate', shape: { kind: 'circle', radius: 6 }, bonus: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 1 } }] }],
  });
  const bolt = ability('d.bolt', { cooldown: 1, range: 15, effects: [{ type: 'projectile', speed: 20, range: 15, radius: 0.3, pierce: 1, onHit: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 0.5 } }] }] });
  const lay = (w: IWorld) => {
    const p = member(w, 'dps', [slash, burst, pop, bolt], 10, 10, true);
    p.stats.crit = 0.3;
    for (let i = 0; i < 6; i++) dummy(w, 14 + (i % 3) * 2, 12 + Math.floor(i / 3) * 3, { packId: 1, extraMods: [{ stat: 'poise', add: 40 }] });
    return p;
  };
  const { world } = arena(40, 40, {}, seed);
  const p = lay(world);
  const ids = ['d.slash', 'd.burst', 'd.pop', 'd.bolt'];
  for (let t = 0; t < 600; t++) {
    const a = t * 0.013;
    p.intent.move = { x: Math.cos(a), z: Math.sin(a * 0.7) };
    p.intent.aimYaw = Math.sin(t * 0.05) * 1.5 + 0.8;
    p.intent.aimPoint = { x: 16 + Math.sin(t * 0.02) * 3, z: 14 };
    if (t % 7 === 0) p.intent.use.push(ids[(t / 7) % ids.length]);
    world.step(SIM_DT);
  }
  const state = world.entities.map((e) => [
    e.id, e.pos.x.toFixed(9), e.pos.z.toFixed(9), e.yaw.toFixed(9), e.hp.toFixed(6), e.alive, e.stagger.toFixed(6),
    e.statuses.map((s) => s.id + ':' + s.stacks + ':' + s.timeLeft.toFixed(6)).join(','), JSON.stringify(e.threat),
  ].join('|'));
  return state.join('\n') + '#' + world.projectiles.length + '#' + world.zones.length + '#' + world.rng.next();
}

test('same seed and same scripted intents give an identical state after 600 ticks', () => {
  const a = scenario(1234);
  resetContent();
  const b = scenario(1234);
  assert.equal(hashString(a), hashString(b));
  assert.equal(a, b);
  resetContent();
  const c = scenario(99);
  assert.notEqual(a, c, 'a different seed changes crit rolls');
  assert.ok(!a.includes('NaN'));
});
