import type { Entity, IWorld } from '../../core/types';
/** Objective calls use the normal cast/interrupt machinery. A room-local definition avoids editing the shared enemy kit. */
export function call(w: IWorld, e: Entity, id: string, name: string, seconds: number) {
  if (e.action || !e.alive || e.stunned || e.silenced) return false;
  if (!e.abilities.some((s) => s.def.id === id))
    e.abilities = [
      ...e.abilities,
      {
        def: {
          id,
          name,
          description: name,
          cooldown: 0,
          castTime: seconds,
          recovery: 0.25,
          range: 0,
          interruptible: true,
          targeting: 'none',
          telegraph: 'none',
          tags: ['objective'],
          effects: [],
        },
        charges: 1,
        cooldownLeft: 0,
        lockout: 0,
      },
    ];
  return w.tryUseAbility(e, id);
}
