/**
 * Brain for boss summons. Delegates to the AI module's generic brain named in brainParams.prefer when it is
 * registered at spawn time, otherwise runs a small built-in chase-and-strike FSM (melee) or keep-range caster.
 */
import {suggestedSteps} from '../timeline/flows';
import type { Brain, Entity, IWorld } from '../core/types';
import { getBrainFactory, hasBrain, registerBrain } from '../core/registry';
import { vdist, yawTo } from '../core/math';
import { getNav } from '../ai/nav';
import { livingParty, nearestTo } from './arena';

export const ADD_BRAIN = 'boss.add';

class AddBrain implements Brain {
  private wait = 0.4;
  constructor(
    private readonly ranged: boolean,
    private readonly keepRange: number,
  ) {}

  update(self: Entity, world: IWorld, dt: number): void {
    self.intent.move.x = 0;
    self.intent.move.z = 0;
    if (!self.alive || !self.inCombat || self.action || self.stunned) return;
    const target = world.topThreat(self) ?? nearestTo(livingParty(world), self.pos);
    if (!target) return;
    self.targetId = target.id;
    self.intent.aimYaw = yawTo(self.pos, target.pos);
    const d = vdist(self.pos, target.pos) - self.radius - target.radius;
    this.wait -= dt;
    // ranged adds need a clear shot; otherwise they close in until they have one
    const clear = !this.ranged || world.lineOfSight(self.pos, target.pos);
    let inRange = false;
    const next=suggestedSteps(world,self);
    const order=next.length?[...self.abilities].sort((a,b)=>Number(next.includes(b.def.id))-Number(next.includes(a.def.id))):self.abilities;
    for (const a of order) {
      if (d > a.def.range || !clear) continue;
      inRange = true;
      if (this.wait > 0 || world.canUse(self, a.def.id) !== 'ok') continue;
      if (world.tryUseAbility(self, a.def.id, { yaw: self.intent.aimYaw, point: target.pos, targetId: target.id })) {
        const aggression = typeof self.custom.aggression === 'number' && self.custom.aggression > 0 ? self.custom.aggression : 1;
        this.wait = (this.ranged ? 1.4 : 0.9) / Math.max(0.25, aggression);
        return;
      }
    }
    const want = this.ranged ? this.keepRange : 0.6;
    if (!inRange || d > want + 1) getNav(world).moveToward(self, world, target.pos, { stopDist: self.radius + target.radius + want });
  }
}

export function registerAddBrain(): void {
  registerBrain(ADD_BRAIN, (self, world, params) => {
    const prefer = typeof params.prefer === 'string' ? params.prefer : '';
    if (prefer && hasBrain(prefer)) return getBrainFactory(prefer)(self, world, params);
    return new AddBrain(params.style === 'ranged', typeof params.keepRange === 'number' ? params.keepRange : 10);
  });
}
