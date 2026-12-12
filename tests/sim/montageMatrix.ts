import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { installContent } from '../../src/content';
import { allAbilities, getAbility } from '../../src/core/registry';
import { SIM_DT, type AbilityDef } from '../../src/core/types';
import { makeTestLayout, makeTestMemberSpec } from '../../src/sim/testing';
import { World } from '../../src/sim/world';
import { KITS } from '../../src/data';

const playable = new Set(KITS.flatMap(k => k.abilities.map(a => a.id)));
// Abilities without a channel or a combo still replay that case; no synthetic phases are inserted.
const scenarios = ['hit', 'miss', 'interruptWindup', 'interruptChannel', 'haste', 'dodge', 'chain'] as const;
type Scenario = typeof scenarios[number];

function replay(def: AbilityDef, scenario: Scenario) {
  const w = new World(makeTestLayout(80, 80), 242);
  const dodge = getAbility(def.id === 'tank.dodge' ? 'tank.br.shoulder' : 'tank.dodge');
  const player = w.spawnPartyMember(makeTestMemberSpec('dps', {
    isPlayer: true, abilities: [def, dodge], loadout: { basic: def.id, dodge: dodge.id },
  }), { x: 40, z: 40 }, 0);
  const enemy = w.spawnEnemy('mob.ember.crusher', { x: 40, z: 41.35 });
  enemy.brain = null;
  const hostile = !playable.has(def.id) && !def.id.startsWith('ai.point');
  const [actor, target] = hostile ? [enemy, player] : [player, enemy];
  if (hostile) {
    actor.abilities = player.abilities;
    actor.loadout = player.loadout;
    player.abilities = [];
  }
  actor.stats.maxResource = actor.resource = 1000;
  if (scenario === 'haste') actor.stats.haste = .37;
  target.hp = target.stats.maxHp = 1e6;
  actor.hp *= .63;
  const aim = { yaw: hostile ? Math.PI : 0, point: { ...target.pos }, targetId: def.targeting === 'ally' ? actor.id : target.id };
  const moveAfterLock = def.targeting === 'enemy';
  if (scenario === 'miss' && !moveAfterLock) w.teleport(target, {x: 3, z: 3});
  w.drainEvents();
  const hash = createHash('sha256');
  const drain = () => {
    const batch = w.drainEvents();
    if (batch.length) hash.update(JSON.stringify(batch));
  };
  assert.ok(w.tryUseAbility(actor, def.id, aim), `${def.id}/${scenario}: ${w.canUse(actor, def.id)}`);
  drain();
  // Acquisition must succeed even for hard-target spells. Move out after locking.
  if (scenario === 'miss' && moveAfterLock) w.teleport(target, {x: 3, z: 3});
  let followed = false;
  const end = Math.ceil(60 * (def.castTime + (def.channel?.duration ?? 0) + def.recovery + (scenario === 'chain' && def.comboNext ? 3 : 1.5)));
  for (let tick = 0; tick < end; tick++) {
    const a = actor.action;
    if (a && a.t >= a.duration / 2 && ((scenario === 'interruptWindup' && a.phase === 'windup') ||
      (scenario === 'interruptChannel' && a.phase === 'channel'))) w.interrupt(actor, {force: true});
    if (!followed && scenario === 'dodge' && a && a.t >= a.duration / 2)
      followed = w.tryUseAbility(actor, dodge.id, aim);
    if (!followed && scenario === 'chain' && def.comboNext && actor.comboNext === def.comboNext)
      followed = w.tryUseAbility(actor, def.id, aim);
    w.step(SIM_DT);
    drain();
  }
  return hash.digest('hex');
}

export function matrix() {
  installContent();
  return Object.fromEntries(allAbilities().map(def => [def.id,
    Object.fromEntries(scenarios.map(s => [s, replay(def, s)]))]));
}
