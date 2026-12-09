import { getStatus, hasAbility, registerAbilities, registerCustomEffect, registerStatuses } from '../core/registry';
import type { AbilityDef, EffectDef, Entity, IWorld, Shape, StatusDef } from '../core/types';
import { pattern } from './library';
import { vdist } from '../core/math';
const target: Shape = { kind: 'target' },
  circle = (radius: number, at: 'aim' | 'self' = 'self'): Shape => ({ kind: 'circle', radius, at });
const hit = (shape: Shape, power: number): EffectDef => ({ type: 'damage', shape, amount: { power }, canCrit: false });
const apply = (status: string, shape: Shape = target): EffectDef => ({ type: 'status', shape, status });
const zone = (shape: Shape, duration: number, onTick: EffectDef[], at: 'aim' | 'self' = 'aim'): EffectDef => ({
  type: 'zone',
  at,
  shape,
  duration,
  interval: 1,
  onTick,
});
export const mechanicAbility = (n: number) => 'mech.' + String(n).padStart(3, '0');
const builds: AbilityDef[] = [];
function add(
  n: number,
  castTime: number,
  telegraph: Shape | 'none',
  effects: EffectDef[],
  extra: Partial<AbilityDef> = {},
) {
  const row = pattern('MP-' + String(n).padStart(3, '0'))!;
  builds.push({
    id: mechanicAbility(n),
    pattern: row.id,
    name: row.name,
    description: row.description,
    castTime,
    telegraph,
    effects,
    cooldown: 12,
    range: 18,
    interruptible: row.interruptible !== 'no',
    targeting: 'enemy',
    recovery: 0.5,
    ...extra,
  });
}
const lane: Shape = { kind: 'line', length: 12, width: 2 };
const cone: Shape = { kind: 'cone', range: 6, arcDeg: 90 };
// The mark names one seat; the pulse warns every living seat. Neither is an area to walk out of.
add(1, 1.8, 'none', [{ type: 'damage', shape: target, unavoidable: 'marked', feel: 'medium', amount: { power: 2 }, canCrit: false }], {
  cooldown: 8, range: 28, school: 'arcane', feel: 'medium', tags: ['ranged', 'interrupt'],
  description: 'Names one foe. Interrupt or control the caster, or shield the marked ally before the bolt lands.',
  vfx: { cast: 'charge_glow', release: 'beam', impact: 'spark', anim: 'cast_fwd' },
});
add(5, 2.5, 'none', [{ type: 'damage', shape: target, unavoidable: 'marked', feel: 'large', amount: { power: 1.65, targetMissingHpPct: 0.12 }, canCrit: false }], {
  cooldown: 9, range: 45, school: 'shadow', feel: 'large', tags: ['ranged'],
  vfx: { cast: 'charge_glow', release: 'beam', impact: 'shadow', anim: 'cast_fwd' },
});
add(6, 1.8, 'none', [], {
  description: 'After the wind-up, strikes every warned member each second for 3 seconds. Interrupt the cast or channel, or prepare shields and healing.',
  cooldown: 13, targeting: 'none', range: 28, school: 'shadow', feel: 'medium', tags: ['aoe', 'channel'],
  channel: { duration: 3, interval: 1 },
  channelEffects: [{ type: 'damage', shape: target, unavoidable: 'party', amount: { power: 0.8 }, canCrit: false }],
  vfx: { cast: 'charge_glow', release: 'nova', impact: 'shadow', anim: 'channel' },
});
add(7, 2, 'none', [{ type: 'damage', shape: target, unavoidable: 'party', feel: 'large', amount: { power: 2.3 }, canCrit: false }], {
  description: 'A 2 second wind-up cannot be interrupted. The bell hits every warned member; shield or mitigate before it rings.',
  cooldown: 16, school: 'physical', feel: 'large', vfx: { cast: 'weapon_glow', release: 'shockwave', anim: 'slam' },
});
add(18, 1.1, lane, [zone(lane, 5, [hit(target, 0.5)], 'self')]);
add(28, 1, cone, [hit(cone, 0.65), { type: 'displace', shape: cone, mode: 'push', distance: 3.5 }]);
add(34, 2.4, 'none', [hit(target, 3)]);
add(50, 1.6, 'none', [{ type: 'heal', shape: target, amount: { targetMaxHpPct: 0.2 } }], { targeting: 'ally' });
add(60, 2, circle(3, 'aim'), [{ type: 'custom', id: 'mech.count', params: { partyHitPower: 3 } }], {
  targeting: 'ground',
});
add(67, 1, circle(3, 'aim'), [{ type: 'custom', id: 'mech.wash' }], { targeting: 'ground' });
add(78, 1.2, target, [hit(target, 1), apply('st.mech.notch')]);
add(83, 1.8, 'none', [], {
  channel: { duration: 3, interval: 1 },
  channelEffects: [hit(circle(30), 0.5), apply('st.mech.fray', circle(30))],
});
add(87, 1.2, target, [apply('st.mech.rot')]);
add(93, 1.2, target, [{ type: 'custom', id: 'mech.chase' }]);
add(96, 1.05, circle(2.2, 'aim'), [apply('st.mech.net', circle(2.2, 'aim'))], { targeting: 'ground' });
add(97, 1.8, target, [apply('st.mech.hush')]);
add(98, 1.1, circle(3, 'aim'), [zone(circle(3), 5, [apply('st.mech.web')])], { targeting: 'ground' });
add(102, 1.2, lane, [hit(lane, 2)]);
// These rows lost a false native binding in r2. Their authored actions are still needed in Stage 1.
add(10, 1.4, circle(7.5), [hit(circle(7.5), 3)]);
add(31, 1.2, lane, [{ type: 'displace', shape: lane, mode: 'pull', distance: 6 }]);
add(36, 0.6, 'none', [{ ...apply('st.mech.facing'), affects: 'self' }], { targeting: 'none' });
add(49, 1.8, 'none', [], {
  channel: { duration: 6, interval: 0.5 },
  channelEffects: [{ type: 'status', shape: circle(10), status: 'st.mech.cadence', affects: 'allies' }],
});
add(101, 1.2, { kind: 'cone', range: 6, arcDeg: 180 }, [hit({ kind: 'cone', range: 6, arcDeg: 180 }, 2)]);
add(77, 1.4, target, [hit(target, 3.2)]);
add(112, 1.2, 'none', [{ type: 'custom', id: 'mech.hail' }]);
const status = (
  n: number,
  id: string,
  kind: 'buff' | 'debuff',
  duration: number,
  more: Partial<StatusDef>,
): StatusDef => {
  const r = pattern('MP-' + String(n).padStart(3, '0'))!;
  return { id: 'st.mech.' + id, name: r.name, description: r.description, pattern: r.id, kind, duration, ...more };
};
export const mechanicStatuses = [
  status(78, 'notch', 'debuff', 10, { maxStacks: 10, mods: [{ stat: 'damageTakenMult', mul: 1.08 }] }),
  status(83, 'fray', 'debuff', 12, { maxStacks: 10, mods: [{ stat: 'damageTakenMult', mul: 1.1 }] }),
  status(87, 'rot', 'debuff', 7, { dispellable: true, dot: { interval: 1, amount: { power: 0.7 } } }),
  status(96, 'net', 'debuff', 1.5, { root: true, dispellable: true }),
  status(97, 'hush', 'debuff', 2, { silence: true, dispellable: true }),
  status(98, 'web', 'debuff', 1, { slow: 0.4, dispellable: true }),
  status(36, 'facing', 'buff', 5, { frontReduction: 0.6 }),
  status(49, 'cadence', 'buff', 0.6, {
    description: 'During the channel, allies within 10 m deal 25% more damage [×].',
    mods: [{ stat: 'damageDealtMult', mul: 1.25 }],
  }),
];
export const pointAbilities: AbilityDef[] = [false, true].map((boss) => ({
  id: boss ? 'ai.point.boss' : 'ai.point',
  name: 'Point',
  description: 'Indicate the next pull to the party.',
  castTime: boss ? 1.2 : 0.8,
  cooldown: 0,
  range: 30,
  targeting: 'ground',
  telegraph: { kind: 'line', length: 15, width: 0.6 },
  effects: [],
  moveMult: 1,
  recovery: 0,
}));
export const mechanicAbilities = [...builds, ...pointAbilities];
export function registerMechanicAbilities() {
  if (hasAbility('ai.point')) return;
  registerAbilities(mechanicAbilities);
  registerStatuses(mechanicStatuses);
  registerCustomEffect('mech.hail', (w, c) => {
    for (const m of w.party()) {
      const pos = w.nearestWalkable({ x: m.pos.x + w.rng.range(-2, 2), z: m.pos.z + w.rng.range(-2, 2) }, 0.3);
      w.spawnZone({
        ownerId: c.caster.id,
        team: 'hostile',
        pos,
        abilityId: c.abilityId,
        def: { type: 'zone', at: 'aim', shape: circle(1.6), delay: 1.1, duration: 0, onTick: [hit(target, 1.5)] },
      });
    }
  });
  registerCustomEffect('mech.count', (w, c, params) => {
    const party = w.party();
    if (party.filter((m) => vdist(m.pos, c.aimPoint) <= 3 + m.radius).length < Math.min(3, party.length))
      for (const m of party)
        w.dealDamage(c.caster.id, m, c.caster.stats.power * Number(params.partyHitPower), {
          abilityId: c.abilityId,
          canCrit: false,
        });
  });
  registerCustomEffect('mech.wash', (w, c) => {
    const z = w.spawnZone({
      ownerId: c.caster.id,
      team: 'party',
      pos: c.aimPoint,
      abilityId: c.abilityId,
      def: {
        type: 'zone',
        at: 'aim',
        shape: circle(3),
        duration: 8,
        interval: 0.25,
        onTick: [],
        visual: 'heal_circle',
      },
    });
    const cleanse = () => {
      if (!w.zones.includes(z)) return;
      for (const m of w.party()) {
        if (vdist(m.pos, z.shape.pos) > (z.shape.radius ?? 0)) continue;
        const frays = m.statuses.filter((st) =>
          ['MP-078', 'MP-083', 'MP-084', 'MP-085'].includes(getStatus(st.id).pattern ?? ''),
        );
        if (!frays.length) continue;
        for (const st of frays) w.removeStatus(m, st.id);
        z.shape.radius = (z.shape.radius ?? 3) - 0.6;
        if (z.shape.radius <= 0.5) {
          w.removeZone(z.id);
          return;
        }
      }
      w.schedule(0.25, cleanse);
    };
    cleanse();
  });
  registerCustomEffect('mech.chase', (w, c) => {
    const prey = w
      .party()
      .filter((e) => e.role !== 'tank')
      .sort((a, b) => vdist(a.pos, c.caster.pos) - vdist(b.pos, c.caster.pos))[0];
    if (prey) {
      c.caster.custom.hunt = prey.id;
      c.caster.custom.huntUntil = w.time + 8;
    }
  });
}
// Mechanics which start on a cast or death need the same host event path in local and LAN worlds.
export function watchMechanics(w: IWorld) {
  return w.onEvent((ev) => {
    if (ev.type === 'abilityStart' && ev.abilityId === mechanicAbility(34)) {
      const e = w.getEntity(ev.id);
      if (e) w.addShield(e, e.stats.maxHp * 0.25, ev.castTime, e.id, ev.abilityId);
    }
    if (ev.type === 'spawn' || ev.type === 'death' || ev.type === 'despawn') {
      const child = w.getEntity(ev.id);
      const tag = child?.tags.find((t) => t.startsWith('summoner:'));
      const parent = tag ? w.getEntity(+tag.slice(9)) : undefined;
      if (parent?.tags.includes('pattern.MP-039')) {
        if (w.hostiles().some((h) => h.id !== child?.id && h.tags.includes(tag!)) || ev.type === 'spawn')
          w.applyStatus(parent, 'st.boss.ward', { srcId: parent.id });
        else w.removeStatus(parent, 'st.boss.ward');
      }
    }
    if (ev.type === 'staggered') {
      const e = w.getEntity(ev.id);
      if (e) w.removeStatus(e, 'st.mech.facing');
    }
    if (ev.type === 'damage' && ev.srcId !== null && ev.abilityId) {
      const src = w.getEntity(ev.srcId),
        t = w.getEntity(ev.targetId);
      if (
        src &&
        t &&
        src.abilities.some((a) => a.def.pattern === 'MP-078') &&
        src.abilities.find((a) => a.def.id === ev.abilityId)?.def.tags?.includes('basic')
      )
        w.applyStatus(t, 'st.mech.notch', { srcId: src.id });
    }
    if (ev.type === 'death') {
      const e = w.getEntity(ev.id);
      if (e?.tags.includes('pattern.MP-121'))
        w.spawnZone({
          pos: e.pos,
          ownerId: e.id,
          team: 'hostile',
          abilityId: 'mech.121',
          def: {
            type: 'zone',
            at: 'self',
            shape: circle(3),
            duration: 8,
            interval: 1,
            onTick: [hit(target, 0.7)],
            visual: 'void_pool',
          },
        });
    }
  });
}
