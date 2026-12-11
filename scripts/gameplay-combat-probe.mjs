import { allAbilities, allClasses, allEnemies, allStatuses } from '../src/core/registry.ts';
import { createWorld } from '../src/sim/index.ts';
import { makeTestLayout, makeTestMemberSpec } from '../src/sim/testing.ts';
import { roomCasts } from '../src/run/beats/casts.ts';
import { KITS } from '../src/data/index.ts';

/** A fresh world per case keeps summons, cooldowns and status clocks independent. */
export function combatProbe(digest) {
  const casts = {},
    statuses = {},
    attempts = {};
  const owners = new Map();
  for (const def of allEnemies())
    for (const ability of def.abilities) if (!owners.has(ability)) owners.set(ability, def.id);
  const playerSkills = new Set([
    ...KITS.flatMap((kit) => kit.abilities.map((a) => a.id)),
    ...allClasses().flatMap((c) => [
      ...Object.values(c.loadout),
      ...(c.specs ?? []).flatMap((s) => [...Object.values(s.kit), ...s.pool]),
    ]),
  ]);
  const layout = makeTestLayout(40, 40);
  function arena(enemyId) {
    const w = createWorld({ layout, depth: 3, seed: 242 });
    const party = w.spawnPartyMember(makeTestMemberSpec('tank', { isPlayer: true }), { x: 20, z: 18 }, 0);
    const enemy = w.spawnEnemy(enemyId ?? 'mob.ember.crusher', { x: 20, z: 19.5 });
    enemy.brain = null;
    return { w, party, enemy };
  }
  function observe(w, steps) {
    const events = [];
    for (let i = 0; i < steps; i++) {
      w.step(1 / 60);
      events.push(...w.drainEvents().map((e) => [i, e]));
    }
    return [
      events,
      w.entities.map((e) => [e.defId, e.hp, e.resource, e.shield, e.pos, e.statuses, e.action?.abilityId]),
    ];
  }
  for (const d of [...allAbilities(), ...roomCasts]) {
    const id = d.id,
      owner = owners.get(id),
      { w, party, enemy } = arena(owner);
    const actor = playerSkills.has(id) ? party : enemy;
    const opponent = actor === party ? enemy : party,
      target = d.targeting === 'ally' ? actor : opponent;
    opponent.hp = opponent.stats.maxHp = 100000;
    actor.hp = actor.stats.maxHp * 0.75;
    actor.abilities = [
      ...actor.abilities.filter((s) => s.def.id !== id),
      { def: d, charges: d.charges ?? 1, lockout: 0, cooldownLeft: 0 },
    ];
    actor.resource = Math.max(d.cost ?? 0, actor.stats.maxResource);
    actor.targetId = opponent.id;
    const aim = { yaw: actor === party ? 0 : Math.PI, targetId: target.id, point: { ...target.pos } };
    w.drainEvents();
    const started = w.tryUseAbility(actor, id, aim);
    const reason = started ? 'started' : w.canUse(actor, id);
    attempts[reason] = (attempts[reason] ?? 0) + 1;
    const end = (d.castTime ?? 0) + (d.channel?.duration ?? 0) + (d.recovery ?? 0) + 2;
    const [events, state] = observe(w, Math.min(1800, Math.ceil(60 * end)));
    casts[id] = digest([reason, events, state]);
  }
  for (const def of allStatuses()) {
    const { w, party, enemy } = arena();
    const holder = def.kind === 'debuff' ? enemy : party;
    w.drainEvents();
    w.applyStatus(holder, def.id, { srcId: party.id, duration: 1.5 });
    w.applyStatus(holder, def.id, { srcId: party.id, duration: 1.5 });
    w.dealDamage(holder === enemy ? party.id : enemy.id, holder, 4, { raw: true, canCrit: false });
    statuses[def.id] = digest(observe(w, 120));
  }
  return { casts, statusTicks: statuses, attempts };
}
