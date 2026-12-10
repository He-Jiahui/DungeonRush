/**
 * Source-scene bestiary: the creatures of the thirteen Grey Wolf and scene dungeons. Each one wears the body its
 * scene already dresses (keystones.sourceBodies) and carries its own name, role and kit. Every skill here is new:
 * none of them is a founding, road or shared pressure ability, and none of them is reused by another dungeon.
 */
import type { AbilityDef, CreatureRole, DamageEffect, EffectDef, EnemyDef, School, Shape, StatusDef, VfxSpec } from '../core/types';
import { getEnemy, registerAbilities, registerEnemies, registerStatuses } from '../core/registry';
import { keystones, sourceBodies } from '../run/keystones';

type Text = readonly [english: string, chinese: string];
type Tier = 'minion' | 'normal' | 'elite';

export const sourceRosterChinese: Record<string, string> = {};
const abilities: AbilityDef[] = [];
const statuses: StatusDef[] = [];

const target: Shape = { kind: 'target' };
const IMPACT: Record<School, string> = {
  physical: 'spark', fire: 'fire', frost: 'frost', storm: 'storm', shadow: 'shadow', holy: 'holy', nature: 'nature', arcane: 'burst',
};
const hit = (shape: Shape, power: number, school: School, extra: Partial<DamageEffect> = {}): DamageEffect =>
  ({ type: 'damage', shape, amount: { power }, school, ...extra });

type Body = Omit<AbilityDef, 'id' | 'name' | 'description' | 'school'>;
function skill(id: string, name: Text, desc: Text, school: School, def: Body): string {
  abilities.push({ id, name: name[0], description: desc[0], school, feel: 'medium', ...def });
  sourceRosterChinese[`ability:${id}.name`] = name[1];
  sourceRosterChinese[`ability:${id}.description`] = desc[1];
  return id;
}
function condition(def: StatusDef, zh: Text): string {
  statuses.push(def);
  sourceRosterChinese[`status:${def.id}.name`] = zh[0];
  sourceRosterChinese[`status:${def.id}.description`] = zh[1];
  return def.id;
}
const look = (school: School, color: number, more: VfxSpec): VfxSpec => ({ impact: IMPACT[school], color, ...more });

// ───────────── basics ─────────────

interface Basic { range: number; arc: number; power: number; color: number }
function strike(id: string, name: Text, school: School, o: Basic): string {
  return skill(id, name, [`Strikes a ${o.arc}° arc up to ${o.range} m ahead.`, `向前方${o.range}米、${o.arc}°范围挥击。`], school, {
    cooldown: 1.6, castTime: o.power > 1.1 ? 0.6 : 0.45, recovery: 0.5, range: o.range, targeting: 'direction', tracking: true,
    tags: ['basic', 'melee'], feel: 'small', vfx: look(school, o.color, { cast: 'weapon_glow', release: 'slash_arc', anim: 'swing_r' }),
    effects: [hit({ kind: 'cone', range: o.range, arcDeg: o.arc }, o.power, school)],
  });
}
interface Shot { range: number; power: number; color: number; visual: string }
function shot(id: string, name: Text, school: School, o: Shot): string {
  return skill(id, name, ['Fires a missile that stops at the first foe it meets.', '射出一发命中首个敌人即停止的飞弹。'], school, {
    cooldown: 2, castTime: 0.5, recovery: 0.5, range: o.range, targeting: 'enemy', tracking: true, telegraph: 'none',
    tags: ['basic', 'ranged'], feel: 'small', vfx: look(school, o.color, { cast: 'charge_glow', release: 'none', anim: 'shoot' }),
    effects: [{ type: 'projectile', speed: 20, range: o.range, radius: 0.35, visual: o.visual, onHit: [hit(target, o.power, school)] }],
  });
}

// ───────────── specials ─────────────

interface Fan { count: number; arc: number; range: number; power: number; color: number; visual: string }
function fan(id: string, name: Text, school: School, o: Fan): string {
  return skill(id, name, [`Throws ${o.count} missiles across a ${o.arc}° fan, ${o.range} m long.`, `向${o.range}米长、${o.arc}°的扇面投出${o.count}枚飞弹。`], school, {
    cooldown: 7, castTime: 0.9, recovery: 0.6, range: o.range, targeting: 'direction', telegraph: { kind: 'cone', range: o.range, arcDeg: o.arc },
    tags: ['ranged', 'aoe'], vfx: look(school, o.color, { cast: 'charge_glow', release: 'none', anim: 'shoot' }),
    effects: [{ type: 'projectile', count: o.count, spreadDeg: o.arc, speed: 18, range: o.range, radius: 0.4, visual: o.visual, onHit: [hit(target, o.power, school)] }],
  });
}
interface Wave { range: number; power: number; color: number; cast?: number }
function wave(id: string, name: Text, school: School, o: Wave): string {
  return skill(id, name, [`Sends a slow wave ${o.range} m along the ground. It passes through everyone in its lane.`, `沿地面推出${o.range}米的缓慢冲击波，会穿透路线上的所有人。`], school, {
    cooldown: 8, castTime: o.cast ?? 1.1, recovery: 0.7, range: o.range, targeting: 'direction', tags: ['ranged', 'aoe'], feel: 'medium',
    vfx: look(school, o.color, { cast: 'weapon_glow', release: 'shockwave', anim: 'slam' }),
    effects: [{ type: 'projectile', speed: 9, range: o.range, radius: 0.9, pierce: -1, visual: 'wave', onHit: [hit(target, o.power, school, { stagger: 15 })] }],
  });
}
interface Lob { radius: number; burn: number; power: number; color: number; pool: string }
function lob(id: string, name: Text, school: School, o: Lob): string {
  const linger: EffectDef[] = o.burn > 0 ? [{ type: 'zone', at: 'self', shape: { kind: 'circle', radius: o.radius }, duration: o.burn, interval: 1, visual: o.pool, onTick: [hit(target, o.power * 0.2, school)] }] : [];
  const desc: Text = o.burn > 0
    ? [`Lobs a flask that bursts in a ${o.radius} m circle and keeps burning there for ${o.burn} s.`, `抛出药瓶，在${o.radius}米范围内爆开，并在原地持续燃烧${o.burn}秒。`]
    : [`Lobs a charge that bursts in a ${o.radius} m circle where it lands.`, `抛出一枚落地后在${o.radius}米范围内爆开的弹药。`];
  return skill(id, name, desc, school, {
    cooldown: 7, castTime: 1, recovery: 0.6, range: 15, targeting: 'ground', tags: ['ranged', 'aoe'],
    vfx: look(school, o.color, { cast: 'charge_glow', release: 'none', anim: 'cast_up' }),
    effects: [{ type: 'projectile', lob: true, speed: 13, range: 15, radius: 0.3, visual: 'bomb', onExpire: [hit({ kind: 'circle', radius: o.radius }, o.power, school), ...linger] }],
  });
}
interface Snare { range: number; power: number; slow: number; seconds: number; pull?: number; color: number; visual: string; status: string; statusName: Text }
function snare(id: string, name: Text, school: School, o: Snare): string {
  const pct = Math.round(o.slow * 100);
  const st = condition({ id: o.status, name: o.statusName[0], description: `Slowed by ${pct}%.`, kind: 'debuff', duration: o.seconds, slow: o.slow, dispellable: true, vfx: 'chill' },
    [o.statusName[1], `移动速度降低${pct}%。`]);
  const pull: EffectDef[] = o.pull ? [{ type: 'displace', shape: target, mode: 'pull', distance: o.pull }] : [];
  const desc: Text = o.pull
    ? [`Its missile drags the target ${o.pull} m closer and slows them by ${pct}% for ${o.seconds} s.`, `飞弹命中后将目标拖近${o.pull}米，并使其减速${pct}%，持续${o.seconds}秒。`]
    : [`Its missile slows the target by ${pct}% for ${o.seconds} s.`, `飞弹命中后使目标减速${pct}%，持续${o.seconds}秒。`];
  return skill(id, name, desc, school, {
    cooldown: 8, castTime: 0.8, recovery: 0.6, range: o.range, targeting: 'enemy', tracking: true, tags: ['ranged'],
    vfx: look(school, o.color, { cast: 'charge_glow', release: 'none', anim: 'shoot' }),
    effects: [{ type: 'projectile', speed: 17, range: o.range, radius: 0.45, visual: o.visual, onHit: [hit(target, o.power, school), ...pull, { type: 'status', shape: target, status: st }] }],
  });
}
interface Ricochet { range: number; power: number; hops: number; reach: number; color: number; visual: string }
function ricochet(id: string, name: Text, school: School, o: Ricochet): string {
  return skill(id, name, [`Its missile leaps to ${o.hops} more foes within ${o.reach} m.`, `飞弹命中后会弹射至${o.reach}米内的另外${o.hops}个敌人。`], school, {
    cooldown: 6, castTime: 0.8, recovery: 0.6, range: o.range, targeting: 'enemy', tracking: true, tags: ['ranged'],
    vfx: look(school, o.color, { cast: 'charge_glow', release: 'none', anim: 'cast_fwd' }),
    effects: [{ type: 'projectile', speed: 18, range: o.range, radius: 0.4, visual: o.visual, onHit: [hit(target, o.power, school),
      { type: 'chain', anchor: 'previous', includeFirst: false, count: o.hops, range: o.reach, candidates: 'enemies', effects: [hit(target, o.power * 0.6, school)] }] }],
  });
}
interface Echo { range: number; arc: number; delay: number; power: number; color: number; cast?: number }
function echo(id: string, name: Text, school: School, o: Echo): string {
  const cone: Shape = { kind: 'cone', range: o.range, arcDeg: o.arc };
  return skill(id, name, [`Strikes a ${o.range} m cone, then the same cone again ${o.delay} s later.`, `劈砍前方${o.range}米扇形，${o.delay}秒后同一扇形再次受击。`], school, {
    cooldown: 7, castTime: o.cast ?? 0.9, recovery: 0.7, range: o.range, targeting: 'direction', tags: ['melee', 'aoe'],
    vfx: look(school, o.color, { cast: 'weapon_glow', release: 'slash_arc', anim: 'swing_l' }),
    effects: [hit(cone, o.power, school), { type: 'zone', at: 'self', shape: cone, delay: o.delay, duration: 0, visual: 'rune', onTick: [hit(target, o.power * 0.8, school)] }],
  });
}
interface Whirl { radius: number; seconds: number; power: number; color: number; visual: string }
function whirl(id: string, name: Text, school: School, o: Whirl): string {
  const area: Shape = { kind: 'circle', radius: o.radius };
  return skill(id, name, [`Spins for ${o.seconds} s, striking everything within ${o.radius} m.`, `旋转${o.seconds}秒，持续打击${o.radius}米内的所有目标。`], school, {
    cooldown: 10, castTime: 1, recovery: 0.8, range: o.radius, targeting: 'none', telegraph: area, tags: ['melee', 'aoe'],
    vfx: look(school, o.color, { cast: 'weapon_glow', release: 'spin', anim: 'spin' }),
    effects: [{ type: 'zone', at: 'self', follow: 'caster', shape: area, delay: 0.3, duration: o.seconds, interval: 0.6, visual: o.visual, onTick: [hit(target, o.power, school)] }],
  });
}
interface Rush { distance: number; radius: number; power: number; color: number; cast?: number }
function rush(id: string, name: Text, school: School, o: Rush): string {
  return skill(id, name, [`Rushes up to ${o.distance} m to its target and slams a ${o.radius} m circle on arrival.`, `向目标突进至多${o.distance}米，抵达时冲击${o.radius}米范围。`], school, {
    cooldown: 7, castTime: o.cast ?? 0.8, recovery: 0.7, range: o.distance, targeting: 'enemy', telegraph: { kind: 'line', length: o.distance, width: o.radius * 2 },
    tags: ['melee', 'mobility'], vfx: look(school, o.color, { cast: 'weapon_glow', release: 'slam', anim: 'thrust' }),
    effects: [{ type: 'dash', direction: 'toTarget', distance: o.distance, duration: 0.35, onArrive: [hit({ kind: 'circle', radius: o.radius }, o.power, school, { stagger: 12 })] }],
  });
}
interface Brand { range: number; seconds: number; radius: number; power: number; color: number; status: string; statusName: Text; interruptible?: boolean }
function brand(id: string, name: Text, school: School, o: Brand): string {
  const st = condition({
    id: o.status, name: o.statusName[0], kind: 'debuff', duration: o.seconds, dispellable: true, vfx: 'mark',
    description: `Takes damage every second. When it ends it bursts ${o.radius} m around the bearer.`,
    dot: { interval: 1, amount: { power: o.power * 0.15 }, school },
    onExpire: [hit({ kind: 'circle', radius: o.radius, at: 'target' }, o.power, school)],
  }, [o.statusName[1], `每秒受到伤害，结束时在承受者周围${o.radius}米爆发。`]);
  const prefix: Text = o.interruptible ? ['Interruptible. ', '可打断。'] : ['', ''];
  return skill(id, name, [`${prefix[0]}Brands a foe for ${o.seconds} s. When the brand ends it bursts ${o.radius} m around them, so move away from allies.`,
    `${prefix[1]}为目标打上持续${o.seconds}秒的烙印，结束时在其周围${o.radius}米爆发，请远离队友。`], school, {
    cooldown: 11, castTime: 1.4, recovery: 0.6, range: o.range, targeting: 'enemy', telegraph: 'none', interruptible: !!o.interruptible,
    tags: o.interruptible ? ['ranged', 'signature'] : ['ranged'], vfx: look(school, o.color, { cast: 'charge_glow', release: 'beam', anim: 'cast_fwd' }),
    effects: [{ type: 'status', shape: target, status: st }],
  });
}
type SupportKind = 'ward' | 'rally' | 'empower' | 'mend' | 'harden';
interface Support { kind: SupportKind; radius: number; seconds: number; amount: number; color: number; status?: string; statusName?: Text }
/** Returns [ability, the status the support leaf checks before recasting]. */
function support(id: string, name: Text, school: School, o: Support): [string, string | undefined] {
  const pct = Math.round(o.amount * 100);
  const area: Shape = { kind: 'circle', radius: o.radius, at: 'target' };
  let effects: EffectDef[];
  let desc: Text;
  let st: string | undefined;
  if (o.kind === 'ward') {
    effects = [{ type: 'shield', shape: area, affects: 'allies', amount: { power: o.amount }, duration: o.seconds }];
    desc = [`Interruptible. Shields allies within ${o.radius} m for ${o.seconds} s.`, `可打断。为${o.radius}米内的友军施加护盾，持续${o.seconds}秒。`];
  } else {
    const [en, zh, base] = o.kind === 'rally'
      ? [`Acting ${pct}% faster.`, `行动速度提高${pct}%。`, { mods: [{ stat: 'haste' as const, add: o.amount }], vfx: 'enrage' }]
      : o.kind === 'empower'
        ? [`Dealing ${pct}% more damage [×].`, `造成的伤害提高${pct}% [×]。`, { mods: [{ stat: 'damageDealtMult' as const, mul: 1 + o.amount }], vfx: 'enrage' }]
        : o.kind === 'harden'
          ? [`Taking ${pct}% less damage.`, `受到的伤害降低${pct}%。`, { mods: [{ stat: 'damageTakenMult' as const, mul: 1 - o.amount }], vfx: 'shield' }]
          : [`Recovering health every second.`, '每秒恢复生命。', { hot: { interval: 1, amount: { targetMaxHpPct: o.amount / o.seconds } }, vfx: 'regen' }];
    st = condition({ id: o.status!, name: o.statusName![0], description: en, kind: 'buff', duration: o.seconds, ...base }, [o.statusName![1], zh]);
    effects = [{ type: 'status', shape: o.kind === 'mend' ? target : area, affects: 'allies', status: st, duration: o.seconds }];
    desc = o.kind === 'rally'
      ? [`Interruptible. Allies within ${o.radius} m act ${pct}% faster for ${o.seconds} s.`, `可打断。${o.radius}米内的友军行动加快${pct}%，持续${o.seconds}秒。`]
      : o.kind === 'empower'
        ? [`Interruptible. Allies within ${o.radius} m deal ${pct}% more damage for ${o.seconds} s.`, `可打断。${o.radius}米内的友军造成的伤害提高${pct}%，持续${o.seconds}秒。`]
        : o.kind === 'harden'
          ? [`Interruptible. Allies within ${o.radius} m take ${pct}% less damage for ${o.seconds} s.`, `可打断。${o.radius}米内的友军受到的伤害降低${pct}%，持续${o.seconds}秒。`]
          : [`Interruptible. An ally recovers ${pct}% of its health over ${o.seconds} s.`, `可打断。使一名友军在${o.seconds}秒内恢复${pct}%的生命。`];
  }
  const ability = skill(id, name, desc, school, {
    cooldown: 12, castTime: 1.5, recovery: 0.6, range: 14, targeting: 'ally', telegraph: 'none', interruptible: true,
    tags: ['support', 'buff'], vfx: look(school, o.color, { cast: 'charge_glow', release: o.kind === 'mend' ? 'heal_burst' : 'buff_aura', anim: 'cast_up' }),
    effects,
  });
  return [ability, st];
}
interface Trap { radius: number; arm: number; seconds: number; power: number; slow: number; color: number; status: string; statusName: Text }
function trap(id: string, name: Text, school: School, o: Trap): string {
  const pct = Math.round(o.slow * 100);
  const st = condition({ id: o.status, name: o.statusName[0], description: `Slowed by ${pct}%.`, kind: 'debuff', duration: 2, slow: o.slow, dispellable: true, vfx: 'binding' },
    [o.statusName[1], `移动速度降低${pct}%。`]);
  return skill(id, name, [`Plants a ${o.radius} m trap at a foe's feet. It arms after ${o.arm} s and springs on the next foe to step in within ${o.seconds} s.`,
    `在目标脚下布设${o.radius}米陷阱，${o.arm}秒后生效，${o.seconds}秒内有敌人踏入即触发。`], school, {
    cooldown: 9, castTime: 0.8, recovery: 0.6, range: 14, targeting: 'ground', tags: ['ranged', 'trap'],
    vfx: look(school, o.color, { cast: 'ground_rune', release: 'none', anim: 'cast_fwd' }),
    effects: [{ type: 'zone', at: 'aim', shape: { kind: 'circle', radius: o.radius }, delay: o.arm, duration: o.seconds, trap: true, visual: 'rune',
      onTick: [hit(target, o.power, school), { type: 'status', shape: target, status: st }] }],
  });
}
interface Vortex { radius: number; pull: number; burst: number; delay: number; power: number; color: number }
function vortex(id: string, name: Text, school: School, o: Vortex): string {
  const pull: Shape = { kind: 'circle', radius: o.radius };
  return skill(id, name, [`Drags foes within ${o.radius} m ${o.pull} m inward, then bursts ${o.burst} m around itself ${o.delay} s later.`,
    `将${o.radius}米内的敌人向内拖拽${o.pull}米，${o.delay}秒后在自身周围${o.burst}米爆发。`], school, {
    cooldown: 12, castTime: 1.1, recovery: 0.8, range: o.radius, targeting: 'none', telegraph: pull, tags: ['melee', 'aoe'], feel: 'large',
    vfx: look(school, o.color, { cast: 'ground_rune', release: 'nova', anim: 'cast_up' }),
    effects: [{ type: 'displace', shape: pull, mode: 'pull', distance: o.pull },
      { type: 'zone', at: 'self', shape: { kind: 'circle', radius: o.burst }, delay: o.delay, duration: 0, visual: 'void_pool', onTick: [hit(target, o.power, school)] }],
  });
}
interface Beam { length: number; seconds: number; power: number; color: number }
function beam(id: string, name: Text, school: School, o: Beam): string {
  const lane: Shape = { kind: 'line', length: o.length, width: 1.6 };
  return skill(id, name, [`Interruptible. Channels a ${o.length} m beam for ${o.seconds} s.`, `可打断。引导一道${o.length}米长的光束，持续${o.seconds}秒。`], school, {
    cooldown: 11, castTime: 1, recovery: 0.6, range: o.length, targeting: 'direction', telegraph: lane, interruptible: true,
    channel: { duration: o.seconds, interval: 0.5 }, channelEffects: [hit(lane, o.power, school)],
    tags: ['ranged', 'channel', 'signature'], vfx: look(school, o.color, { cast: 'charge_glow', release: 'beam', anim: 'channel' }),
    effects: [],
  });
}
interface Sunder { range: number; arc: number; power: number; pct: number; stacks: number; seconds: number; color: number; status: string; statusName: Text }
function sunder(id: string, name: Text, school: School, o: Sunder): string {
  const st = condition({ id: o.status, name: o.statusName[0], description: `Takes ${o.pct}% more damage per stack.`, kind: 'debuff', duration: o.seconds,
    maxStacks: o.stacks, mods: [{ stat: 'damageTakenMult', mul: 1 + o.pct / 100 }], dispellable: true, vfx: 'mark' },
  [o.statusName[1], `每层使受到的伤害提高${o.pct}%。`]);
  return skill(id, name, [`Each hit makes the target take ${o.pct}% more damage for ${o.seconds} s, stacking ${o.stacks} times.`,
    `每次命中使目标受到的伤害提高${o.pct}%，持续${o.seconds}秒，最多叠加${o.stacks}层。`], school, {
    cooldown: 5, castTime: 0.7, recovery: 0.6, range: o.range, targeting: 'direction', tracking: true, tags: ['melee'],
    vfx: look(school, o.color, { cast: 'weapon_glow', release: 'slam', anim: 'overhead' }),
    effects: [hit({ kind: 'cone', range: o.range, arcDeg: o.arc }, o.power, school, { onHit: [{ type: 'status', shape: target, status: st }] })],
  });
}
interface Bleed { range: number; power: number; stacks: number; seconds: number; color: number; status: string; statusName: Text }
function bleed(id: string, name: Text, school: School, o: Bleed): string {
  const st = condition({ id: o.status, name: o.statusName[0], description: 'Takes damage every second.', kind: 'debuff', duration: o.seconds,
    maxStacks: o.stacks, dot: { interval: 1, amount: { power: o.power * 0.2 }, school }, dispellable: true, vfx: 'bleed' },
  [o.statusName[1], '每秒受到伤害。']);
  return skill(id, name, [`Leaves a wound for ${o.seconds} s that stacks ${o.stacks} times.`, `造成持续${o.seconds}秒的伤口，最多叠加${o.stacks}层。`], school, {
    cooldown: 4, castTime: 0.5, recovery: 0.5, range: o.range, targeting: 'direction', tracking: true, tags: ['melee'], feel: 'small',
    vfx: look(school, o.color, { cast: 'weapon_glow', release: 'slash_arc', anim: 'swing_l' }),
    effects: [hit({ kind: 'cone', range: o.range, arcDeg: 70 }, o.power, school, { onHit: [{ type: 'status', shape: target, status: st }] })],
  });
}
interface Shatter { inner: number; outer: number; gap: number; power: number; color: number; visual: string }
function shatter(id: string, name: Text, school: School, o: Shatter): string {
  return skill(id, name, [`Erupts ${o.inner} m around itself, then in a ring out to ${o.outer} m ${o.gap} s later.`,
    `先在自身${o.inner}米内爆发，${o.gap}秒后在外圈至${o.outer}米处再次爆发。`], school, {
    cooldown: 11, castTime: 1.1, recovery: 0.8, range: o.outer, targeting: 'none', tags: ['melee', 'aoe'], feel: 'large',
    vfx: look(school, o.color, { cast: 'ground_rune', release: 'shockwave', anim: 'slam' }),
    effects: [
      { type: 'zone', at: 'self', shape: { kind: 'circle', radius: o.inner }, delay: 0.4, duration: 0, visual: o.visual, onTick: [hit(target, o.power, school)] },
      { type: 'zone', at: 'self', shape: { kind: 'ring', inner: o.inner, outer: o.outer }, delay: 0.4 + o.gap, duration: 0, visual: o.visual, onTick: [hit(target, o.power, school)] },
    ],
  });
}
interface Parry { seconds: number; reduction: number; power: number; color: number; status: string; statusName: Text }
/** Returns [ability, guard status] for the guardian brain's brace leaf. */
function parry(id: string, name: Text, school: School, o: Parry): [string, string] {
  const pct = Math.round(o.reduction * 100);
  const st = condition({ id: o.status, name: o.statusName[0], kind: 'buff', duration: o.seconds, frontReduction: o.reduction, vfx: 'ward',
    description: `Frontal hits deal ${pct}% less damage, and each blow is answered.`, onStruck: [hit(target, o.power, school)] },
  [o.statusName[1], `正面受到的伤害降低${pct}%，并反击每次攻击。`]);
  const ability = skill(id, name, [`Raises a guard for ${o.seconds} s: frontal hits deal ${pct}% less damage and each blow is answered.`,
    `架起${o.seconds}秒的防御：正面受到的伤害降低${pct}%，并反击每次攻击。`], school, {
    cooldown: 12, castTime: 0.4, recovery: 0.3, range: 4, targeting: 'none', telegraph: 'none', tags: ['defensive'], feel: 'small',
    vfx: look(school, o.color, { cast: 'weapon_glow', release: 'buff_aura', anim: 'shield_bash' }),
    effects: [{ type: 'status', status: st, affects: 'self', shape: { kind: 'circle', radius: 1 } }],
  });
  return [ability, st];
}
interface Field { radius: number; seconds: number; power: number; slow?: number; color: number; visual: string; status?: string; statusName?: Text }
function field(id: string, name: Text, school: School, o: Field): string {
  const pct = Math.round((o.slow ?? 0) * 100);
  const rider: EffectDef[] = o.slow ? [{ type: 'status', shape: target, status: condition({ id: o.status!, name: o.statusName![0], description: `Slowed by ${pct}%.`,
    kind: 'debuff', duration: 1.5, slow: o.slow, dispellable: true, vfx: 'chill' }, [o.statusName![1], `移动速度降低${pct}%。`]) }] : [];
  const desc: Text = o.slow
    ? [`Seeds a ${o.radius} m field under a foe for ${o.seconds} s that hurts and slows by ${pct}%.`, `在目标脚下生成${o.radius}米区域，持续${o.seconds}秒，造成伤害并减速${pct}%。`]
    : [`Seeds a ${o.radius} m field under a foe for ${o.seconds} s.`, `在目标脚下生成${o.radius}米的伤害区域，持续${o.seconds}秒。`];
  return skill(id, name, desc, school, {
    cooldown: 8, castTime: 1, recovery: 0.6, range: 14, targeting: 'ground', tags: ['ranged', 'aoe'],
    vfx: look(school, o.color, { cast: 'ground_rune', release: 'none', anim: 'cast_fwd' }),
    effects: [{ type: 'zone', at: 'aim', shape: { kind: 'circle', radius: o.radius }, delay: 0.9, duration: o.seconds, interval: 0.75, visual: o.visual, onTick: [hit(target, o.power, school), ...rider] }],
  });
}
interface Blast { range: number; arc: number; push: number; power: number; color: number; cast?: number }
function blast(id: string, name: Text, school: School, o: Blast): string {
  return skill(id, name, [`Blasts a ${o.range} m cone and knocks foes back ${o.push} m.`, `冲击前方${o.range}米扇形，并将敌人击退${o.push}米。`], school, {
    cooldown: 8, castTime: o.cast ?? 1, recovery: 0.7, range: o.range, targeting: 'direction', tags: ['melee', 'aoe'], feel: 'large',
    vfx: look(school, o.color, { cast: 'weapon_glow', release: 'shockwave', anim: 'roar' }),
    effects: [hit({ kind: 'cone', range: o.range, arcDeg: o.arc }, o.power, school, { knockback: o.push, stagger: 20 })],
  });
}
interface Cleave { length: number; width: number; power: number; color: number; cast?: number }
function cleave(id: string, name: Text, school: School, o: Cleave): string {
  return skill(id, name, [`Slams a ${o.length} m line ahead.`, `重击前方${o.length}米长的直线。`], school, {
    cooldown: 7, castTime: o.cast ?? 1.1, recovery: 0.8, range: o.length, targeting: 'direction', tags: ['melee', 'heavy'], feel: 'large',
    vfx: look(school, o.color, { cast: 'weapon_glow', release: 'slam', anim: 'overhead' }),
    effects: [hit({ kind: 'line', length: o.length, width: o.width }, o.power, school, { stagger: 25 })],
  });
}

// ───────────── creatures ─────────────

const TIER: Record<Tier, Pick<EnemyDef, 'stats' | 'forces'> & { radius: number }> = {
  minion: { stats: { maxHp: 110, power: 26, armor: 0, poise: 25, moveSpeed: 5.4 }, forces: 1, radius: 0.42 },
  normal: { stats: { maxHp: 300, power: 30, armor: 0.05, poise: 50, moveSpeed: 4.3 }, forces: 2, radius: 0.48 },
  elite: { stats: { maxHp: 900, power: 55, armor: 0.2, poise: 230, moveSpeed: 3.8 }, forces: 6, radius: 0.8 },
};
interface Creature {
  id: string;
  name: Text;
  tier: Tier;
  role: CreatureRole;
  brain: string;
  params?: Record<string, number | string | boolean>;
  skills: string[];
  forces?: number;
  ranged?: boolean;
}
const creatures: { dungeon: string; c: Creature }[] = [];
function creature(dungeon: string, c: Creature): void {
  creatures.push({ dungeon, c });
  sourceRosterChinese[`enemy:${c.id}.name`] = c.name[1];
}
function enemyDef(dungeon: string, c: Creature): EnemyDef {
  const body = getEnemy(sourceBodies[c.id]);
  const t = TIER[c.tier];
  const key = dungeon.split('.')[1];
  return {
    id: c.id, name: c.name[0], kind: body.kind ?? 'humanoid', faction: 'source.' + key, family: key, role: c.role, tier: c.tier,
    stats: { ...t.stats }, radius: Math.max(t.radius, Math.min(body.radius, 0.9)), forces: c.forces ?? t.forces,
    aggroRadius: 12, knockbackImmune: c.tier === 'elite' || undefined, abilities: c.skills, brain: c.brain, brainParams: c.params,
    tags: [body.kind ?? 'humanoid', 'source', c.ranged ? 'ranged' : 'melee', ...(c.tier === 'elite' ? ['elite'] : [])],
    visual: structuredClone(body.visual),
  };
}

// ───────────── the thirteen rosters ─────────────

type Build = (d: string, c: number) => void;
const sid = (d: string, name: string) => `e.src.${d.split('.')[1]}.${name}`;
const stid = (d: string, name: string) => `st.src.${d.split('.')[1]}.${name}`;

const rosters: Record<string, [color: number, build: Build]> = {
  'gw.courtyard': [0xe0cfa0, (d, c) => {
    const r = keystones[d];
    const [pace, paced] = support(sid(d, 'pacedrum'), ['Pace Drum', '催阵鼓'], 'physical', { kind: 'rally', radius: 8, seconds: 6, amount: 0.25, color: c, status: stid(d, 'pace'), statusName: ['Drum Pace', '鼓点催阵'] });
    creature(d, { id: r.lead, name: ['Drill Captain', '演武队长'], tier: 'normal', role: 'caller', brain: 'ai.caster', forces: 3, ranged: true,
      skills: [shot(sid(d, 'javelin'), ['Practice Javelin', '练习标枪'], 'physical', { range: 16, power: 0.9, color: c, visual: 'arrow' }), pace],
      params: { support: pace, supportStatus: paced!, minRange: 7, maxRange: 14 } });
    const [guard, guarded] = parry(sid(d, 'parryform'), ['Parry Form', '格挡架势'], 'physical', { seconds: 4, reduction: 0.5, power: 0.5, color: c, status: stid(d, 'parry'), statusName: ['Parry Form', '格挡架势'] });
    creature(d, { id: r.escort, name: ['Shield Pupil', '持盾学徒'], tier: 'normal', role: 'bulwark', brain: 'ai.guardian',
      skills: [strike(sid(d, 'pommel'), ['Pommel Tap', '剑柄敲击'], 'physical', { range: 2.6, arc: 80, power: 1, color: c }), guard],
      params: { brace: guard, braceStatus: guarded } });
    const lunge = rush(sid(d, 'lungedrill'), ['Lunge Drill', '弓步突刺'], 'physical', { distance: 6, radius: 1.6, power: 1.2, color: c });
    creature(d, { id: r.swarm, name: ['Sparring Novice', '陪练新兵'], tier: 'minion', role: 'skirmisher', brain: 'ai.flanker',
      skills: [strike(sid(d, 'woodcut'), ['Wooden Cut', '木剑劈'], 'physical', { range: 2.2, arc: 70, power: 0.9, color: c }), lunge],
      params: { leap: lunge, leapMin: 3.5 } });
    creature(d, { id: r.elite, name: ['Weapons Master', '兵器教习'], tier: 'elite', role: 'brute', brain: 'ai.brute',
      skills: [strike(sid(d, 'halberdthrust'), ['Halberd Thrust', '戟杆直刺'], 'physical', { range: 3.6, arc: 50, power: 1, color: c }),
        echo(sid(d, 'steppingthrusts'), ['Stepping Thrusts', '连环突刺'], 'physical', { range: 5, arc: 50, delay: 0.9, power: 1.6, color: c, cast: 1.1 }),
        whirl(sid(d, 'bannerwhirl'), ['Banner Whirl', '旗枪回旋'], 'physical', { radius: 3, seconds: 2.4, power: 0.5, color: c, visual: 'storm' })] });
  }],
  'gw.outpost': [0xff8a3c, (d, c) => {
    const r = keystones[d];
    const [mantle] = support(sid(d, 'ashmantle'), ['Ash Mantle', '灰烬披风'], 'fire', { kind: 'ward', radius: 7, seconds: 6, amount: 3, color: c });
    creature(d, { id: r.lead, name: ['Beacon Signalman', '烽火号手'], tier: 'normal', role: 'caller', brain: 'ai.caster', forces: 3, ranged: true,
      skills: [shot(sid(d, 'flare'), ['Flare Shot', '信号焰弹'], 'fire', { range: 16, power: 0.9, color: c, visual: 'orb' }), mantle],
      params: { support: mantle, minRange: 7, maxRange: 14 } });
    creature(d, { id: r.escort, name: ['Keep Crossbowman', '堡垒弩手'], tier: 'normal', role: 'shooter', brain: 'ai.ranged', ranged: true,
      skills: [shot(sid(d, 'quarrel'), ['Keep Quarrel', '堡垒弩矢'], 'physical', { range: 18, power: 1, color: c, visual: 'arrow' }),
        fan(sid(d, 'pinningvolley'), ['Pinning Volley', '钉射齐发'], 'physical', { count: 3, arc: 24, range: 16, power: 0.8, color: c, visual: 'arrow' })],
      params: { minRange: 8, maxRange: 15 } });
    creature(d, { id: r.swarm, name: ['Firebrand Runner', '引火奔卒'], tier: 'minion', role: 'bomber', brain: 'ai.melee',
      skills: [strike(sid(d, 'torchjab'), ['Torch Jab', '火把戳刺'], 'fire', { range: 2.2, arc: 60, power: 0.9, color: c }),
        lob(sid(d, 'pitchflask'), ['Pitch Flask', '沥青瓶'], 'fire', { radius: 1.8, burn: 3, power: 1, color: c, pool: 'fire_pool' })] });
    creature(d, { id: r.elite, name: ['Keep Warden', '堡垒典狱'], tier: 'elite', role: 'brute', brain: 'ai.brute',
      skills: [strike(sid(d, 'keybar'), ['Key-Bar Blow', '铁闩重击'], 'physical', { range: 3.2, arc: 90, power: 1, color: c }),
        blast(sid(d, 'brazierkick'), ['Brazier Kick', '踢翻火盆'], 'fire', { range: 5.5, arc: 70, push: 3, power: 1.6, color: c, cast: 1.1 }),
        vortex(sid(d, 'chaindrag'), ['Chain Drag', '锁链拖拽'], 'physical', { radius: 7, pull: 3, burst: 3, delay: 1.1, power: 1.7, color: c })] });
  }],
  'gw.sunken_bell_mine': [0x9fb7c2, (d, c) => {
    const r = keystones[d];
    const [whistle, rested] = support(sid(d, 'shiftwhistle'), ['Shift Whistle', '换班哨'], 'physical', { kind: 'mend', radius: 0, seconds: 5, amount: 0.3, color: c, status: stid(d, 'shift'), statusName: ['Second Wind', '换班喘息'] });
    creature(d, { id: r.lead, name: ['Drowned Foreman', '溺亡工头'], tier: 'normal', role: 'caller', brain: 'ai.caster', forces: 3, ranged: true,
      skills: [shot(sid(d, 'lampspark'), ['Lamp Spark', '矿灯火花'], 'fire', { range: 15, power: 0.9, color: c, visual: 'orb' }), whistle],
      params: { support: whistle, supportStatus: rested!, minRange: 7, maxRange: 14 } });
    creature(d, { id: r.escort, name: ['Bone Digger', '白骨掘工'], tier: 'normal', role: 'frontliner', brain: 'ai.melee',
      skills: [strike(sid(d, 'pickswing'), ['Pick Swing', '矿镐挥砍'], 'physical', { range: 2.6, arc: 70, power: 1, color: c }),
        sunder(sid(d, 'rocksplitter'), ['Rock Splitter', '凿岩'], 'physical', { range: 2.8, arc: 60, power: 1.2, pct: 6, stacks: 4, seconds: 8, color: c, status: stid(d, 'cracked'), statusName: ['Cracked', '裂甲'] })] });
    creature(d, { id: r.swarm, name: ['Blast-Cap Imp', '雷管小鬼'], tier: 'minion', role: 'controller', brain: 'ai.melee',
      skills: [strike(sid(d, 'rustynail'), ['Rusty Nail', '锈钉戳'], 'physical', { range: 2, arc: 60, power: 0.9, color: c }),
        trap(sid(d, 'plantedcharge'), ['Planted Charge', '埋设炸药'], 'fire', { radius: 2, arm: 1.2, seconds: 10, power: 1.5, slow: 0.3, color: c, status: stid(d, 'rattled'), statusName: ['Blast-Rattled', '爆震迟滞'] })] });
    creature(d, { id: r.elite, name: ['Bell-Hauler', '拉钟苦力'], tier: 'elite', role: 'brute', brain: 'ai.brute',
      skills: [strike(sid(d, 'chainfist'), ['Chain Fist', '链拳'], 'physical', { range: 3, arc: 80, power: 1, color: c }),
        wave(sid(d, 'tollingwave'), ['Tolling Wave', '钟鸣波'], 'physical', { range: 14, power: 1.6, color: c }),
        shatter(sid(d, 'steamvent'), ['Steam Vent', '蒸汽泄压'], 'fire', { inner: 2.5, outer: 6, gap: 0.9, power: 1.4, color: c, visual: 'quake' })] });
  }],
  'gw.huangquan_ferry': [0x7fa8c8, (d, c) => {
    const r = keystones[d];
    const [oath, sworn] = support(sid(d, 'ferryoath'), ['Ferry Oath', '渡契'], 'shadow', { kind: 'empower', radius: 8, seconds: 6, amount: 0.2, color: c, status: stid(d, 'oath'), statusName: ['Ferry Oath', '渡契'] });
    creature(d, { id: r.lead, name: ['Ferry Tollkeeper', '渡口收钱鬼'], tier: 'normal', role: 'caller', brain: 'ai.caster', forces: 3, ranged: true,
      skills: [shot(sid(d, 'paperember'), ['Paper Ember', '纸钱火'], 'shadow', { range: 15, power: 0.8, color: c, visual: 'orb' }),
        ricochet(sid(d, 'gravecoin'), ['Grave Coin', '冥钱'], 'shadow', { range: 15, power: 0.9, hops: 2, reach: 6, color: c, visual: 'shard' }), oath],
      params: { support: oath, supportStatus: sworn!, minRange: 7, maxRange: 14 } });
    creature(d, { id: r.escort, name: ['Drowned Ferryman', '溺鬼渡卒'], tier: 'normal', role: 'frontliner', brain: 'ai.melee',
      skills: [strike(sid(d, 'oarblow'), ['Oar Blow', '船桨击'], 'physical', { range: 2.8, arc: 90, power: 1, color: c }),
        snare(sid(d, 'mooringhook'), ['Mooring Hook', '系船钩'], 'physical', { range: 12, power: 1, slow: 0.3, seconds: 2.5, pull: 3, color: c, visual: 'axe', status: stid(d, 'moored'), statusName: ['Moored', '被系住'] })] });
    const mist = field(sid(d, 'forgettingmist'), ['Forgetting Mist', '忘川雾'], 'frost', { radius: 2.2, seconds: 4, power: 0.25, slow: 0.25, color: c, visual: 'frost_field', status: stid(d, 'mist'), statusName: ['Forgetful', '失魂'] });
    creature(d, { id: r.swarm, name: ['Soul Lantern', '引魂灯'], tier: 'minion', role: 'drifter', brain: 'ai.floater', ranged: true,
      skills: [shot(sid(d, 'coldflicker'), ['Cold Flicker', '寒焰轻闪'], 'frost', { range: 13, power: 0.9, color: c, visual: 'orb' }), mist],
      params: { pool: mist, hoverMin: 5, hoverMax: 9 } });
    creature(d, { id: r.elite, name: ['Naihe Bridge Guard', '奈何桥守卫'], tier: 'elite', role: 'guardian', brain: 'ai.brute',
      skills: [strike(sid(d, 'soulstaff'), ['Soul-Staff Jab', '魂杖戳'], 'shadow', { range: 3.4, arc: 50, power: 1, color: c }),
        vortex(sid(d, 'undertow'), ['River Undertow', '冥河暗流'], 'frost', { radius: 7, pull: 3, burst: 3, delay: 1.1, power: 1.7, color: c }),
        brand(sid(d, 'unpaidtoll'), ['Unpaid Toll', '欠渡之咒'], 'shadow', { range: 12, seconds: 5, radius: 3, power: 1.4, color: c, status: stid(d, 'toll'), statusName: ['Unpaid Toll', '欠渡之咒'] })] });
  }],
  'gw.yanluo_hall': [0xc04a3a, (d, c) => {
    const r = keystones[d];
    const [stay] = support(sid(d, 'stay'), ['Stay of Sentence', '缓刑令'], 'shadow', { kind: 'ward', radius: 7, seconds: 6, amount: 3, color: c });
    const verdict = brand(sid(d, 'vermilionverdict'), ['Vermilion Verdict', '朱笔判词'], 'fire', { range: 14, seconds: 5, radius: 3, power: 1.3, color: c, interruptible: true, status: stid(d, 'verdict'), statusName: ['Vermilion Verdict', '朱笔判词'] });
    creature(d, { id: r.lead, name: ['Verdict Chanter', '宣判祭司'], tier: 'normal', role: 'caller', brain: 'ai.caster', forces: 3, ranged: true,
      skills: [shot(sid(d, 'inkneedle'), ['Ink Needle', '墨针'], 'shadow', { range: 15, power: 0.9, color: c, visual: 'shard' }), stay, verdict],
      params: { signature: verdict, support: stay, minRange: 7, maxRange: 14 } });
    creature(d, { id: r.escort, name: ['Chain Bailiff', '锁链鬼差'], tier: 'normal', role: 'controller', brain: 'ai.melee',
      skills: [strike(sid(d, 'shackleswing'), ['Shackle Swing', '镣铐甩击'], 'physical', { range: 2.8, arc: 90, power: 1, color: c }),
        snare(sid(d, 'manaclethrow'), ['Manacle Throw', '掷镣'], 'shadow', { range: 12, power: 1, slow: 0.35, seconds: 2.5, color: c, visual: 'axe', status: stid(d, 'manacled'), statusName: ['Manacled', '受镣'] })] });
    creature(d, { id: r.swarm, name: ['Ash Imp', '焚香小鬼'], tier: 'minion', role: 'swarm', brain: 'ai.swarm',
      skills: [strike(sid(d, 'cindernip'), ['Cinder Nip', '灰烬啃咬'], 'fire', { range: 2, arc: 80, power: 0.9, color: c }),
        bleed(sid(d, 'brimstone'), ['Brimstone Scratch', '硫火抓挠'], 'fire', { range: 2.2, power: 0.9, stacks: 3, seconds: 5, color: c, status: stid(d, 'brimstone'), statusName: ['Brimstone Burn', '硫火灼伤'] })] });
    creature(d, { id: r.elite, name: ['Ox-Head Executioner', '牛头行刑者'], tier: 'elite', role: 'brute', brain: 'ai.brute',
      skills: [strike(sid(d, 'tridentprod'), ['Trident Prod', '钢叉戳'], 'physical', { range: 3.6, arc: 45, power: 1, color: c }),
        cleave(sid(d, 'fallingverdict'), ['Falling Verdict', '断罪落刃'], 'shadow', { length: 8, width: 2.2, power: 2.2, color: c, cast: 1.2 }),
        vortex(sid(d, 'hellchains'), ['Hell Chains', '地狱锁链'], 'fire', { radius: 7, pull: 3, burst: 3.2, delay: 1.2, power: 1.6, color: c })] });
  }],
  'scene.stonehenge-solstice': [0xffe08a, (d, c) => {
    const r = keystones[d];
    const [dawn, dawned] = support(sid(d, 'dawnmending'), ['Dawn Mending', '晨光愈合'], 'holy', { kind: 'mend', radius: 0, seconds: 5, amount: 0.3, color: c, status: stid(d, 'dawn'), statusName: ['Dawnlight', '晨光'] });
    creature(d, { id: r.lead, name: ['Sun Seer', '观日祭司'], tier: 'normal', role: 'caller', brain: 'ai.caster', forces: 3, ranged: true,
      skills: [shot(sid(d, 'sunglint'), ['Sun Glint', '日芒'], 'holy', { range: 16, power: 0.9, color: c, visual: 'bolt' }), dawn],
      params: { support: dawn, supportStatus: dawned!, minRange: 7, maxRange: 14 } });
    const shimmer = field(sid(d, 'heatshimmer'), ['Heat Shimmer', '热浪蒸腾'], 'holy', { radius: 2.5, seconds: 4, power: 0.3, color: c, visual: 'holy_ground' });
    creature(d, { id: r.escort, name: ['Solstice Zephyr', '至日微风'], tier: 'normal', role: 'drifter', brain: 'ai.floater', ranged: true,
      skills: [shot(sid(d, 'warmgust'), ['Warm Gust', '暖风扑面'], 'storm', { range: 14, power: 0.9, color: c, visual: 'wave' }), shimmer],
      params: { pool: shimmer, hoverMin: 5, hoverMax: 9 } });
    const roll = rush(sid(d, 'downhillroll'), ['Downhill Roll', '下坡滚撞'], 'physical', { distance: 7, radius: 1.6, power: 1.2, color: c });
    creature(d, { id: r.swarm, name: ['Rolling Pebble', '滚石小灵'], tier: 'minion', role: 'charger', brain: 'ai.leaper',
      skills: [strike(sid(d, 'stonechip'), ['Stone Chip', '碎石撞'], 'physical', { range: 2, arc: 70, power: 0.9, color: c }), roll],
      params: { leap: roll, leapMin: 4 } });
    creature(d, { id: r.elite, name: ['Living Lintel', '活体楣石'], tier: 'elite', role: 'guardian', brain: 'ai.brute',
      skills: [strike(sid(d, 'lintelpress'), ['Lintel Press', '楣石压击'], 'physical', { range: 3.2, arc: 90, power: 1, color: c }),
        wave(sid(d, 'shadowdial'), ['Shadow Dial', '日晷影刃'], 'holy', { range: 16, power: 1.6, color: c }),
        shatter(sid(d, 'coronaburst'), ['Corona Burst', '日冕爆发'], 'holy', { inner: 2.5, outer: 6.5, gap: 1, power: 1.4, color: c, visual: 'holy_ground' })] });
  }],
  'scene.lanterntown': [0xffb347, (d, c) => {
    const r = keystones[d];
    const [dark, hidden] = support(sid(d, 'lightsout'), ['Lights Out', '熄灯掩护'], 'shadow', { kind: 'harden', radius: 8, seconds: 5, amount: 0.25, color: c, status: stid(d, 'dark'), statusName: ['In the Dark', '暗处藏身'] });
    creature(d, { id: r.lead, name: ['Wick Cutter', '剪芯人'], tier: 'normal', role: 'caller', brain: 'ai.caster', forces: 3, ranged: true,
      skills: [shot(sid(d, 'charcoal'), ['Charcoal Pellet', '炭丸'], 'fire', { range: 15, power: 0.9, color: c, visual: 'orb' }), dark],
      params: { support: dark, supportStatus: hidden!, minRange: 7, maxRange: 14 } });
    creature(d, { id: r.escort, name: ['Oil Thrower', '泼油手'], tier: 'normal', role: 'shooter', brain: 'ai.ranged', ranged: true,
      skills: [shot(sid(d, 'glassshard'), ['Glass Shard', '碎瓶片'], 'physical', { range: 15, power: 1, color: c, visual: 'shard' }),
        lob(sid(d, 'lampoil'), ['Lamp-Oil Flask', '灯油瓶'], 'fire', { radius: 2.2, burn: 4, power: 1.1, color: c, pool: 'fire_pool' })],
      params: { minRange: 7, maxRange: 13 } });
    const duck = rush(sid(d, 'duckunder'), ['Duck Under', '钻身绕后'], 'physical', { distance: 6, radius: 1.5, power: 1.1, color: c });
    creature(d, { id: r.swarm, name: ['Alley Pickpocket', '巷口扒手'], tier: 'minion', role: 'skirmisher', brain: 'ai.flanker',
      skills: [strike(sid(d, 'shiv'), ['Shiv', '短刃'], 'physical', { range: 2, arc: 60, power: 0.9, color: c }), duck],
      params: { leap: duck, leapMin: 3.5 } });
    creature(d, { id: r.elite, name: ['Lamp-Post Breaker', '拆灯恶汉'], tier: 'elite', role: 'brute', brain: 'ai.brute',
      skills: [strike(sid(d, 'postswing'), ['Lamp-Post Swing', '灯柱挥击'], 'physical', { range: 3.4, arc: 100, power: 1, color: c }),
        whirl(sid(d, 'wickwhirl'), ['Burning Wick Whirl', '火芯旋舞'], 'fire', { radius: 3.2, seconds: 2.4, power: 0.5, color: c, visual: 'fire_pool' }),
        fan(sid(d, 'shatterglobes'), ['Shatter the Globes', '砸碎灯罩'], 'physical', { count: 5, arc: 60, range: 10, power: 0.9, color: c, visual: 'shard' })] });
  }],
  'scene.golden-line': [0xd9b44a, (d, c) => {
    const r = keystones[d];
    const [steam, steamed] = support(sid(d, 'fullsteam'), ['Full Steam', '全速前进'], 'storm', { kind: 'rally', radius: 8, seconds: 6, amount: 0.25, color: c, status: stid(d, 'steam'), statusName: ['Full Steam', '全速前进'] });
    creature(d, { id: r.lead, name: ['Line Dispatcher', '线路调度员'], tier: 'normal', role: 'caller', brain: 'ai.caster', forces: 3, ranged: true,
      skills: [shot(sid(d, 'hotrivet'), ['Hot Rivet', '热铆钉'], 'fire', { range: 16, power: 0.9, color: c, visual: 'bolt' }), steam],
      params: { support: steam, supportStatus: steamed!, minRange: 7, maxRange: 14 } });
    creature(d, { id: r.escort, name: ['Track Ganger', '铁道工'], tier: 'normal', role: 'frontliner', brain: 'ai.melee',
      skills: [strike(sid(d, 'spikemaul'), ['Spike Maul', '道钉锤'], 'physical', { range: 2.8, arc: 70, power: 1, color: c }),
        blast(sid(d, 'sleeperswing'), ['Sleeper Swing', '枕木横扫'], 'physical', { range: 4, arc: 110, push: 2.5, power: 1.3, color: c })] });
    creature(d, { id: r.swarm, name: ['Coal Runner', '运煤童'], tier: 'minion', role: 'bomber', brain: 'ai.melee',
      skills: [strike(sid(d, 'shovelswat'), ['Shovel Swat', '铲子拍'], 'physical', { range: 2.2, arc: 70, power: 0.9, color: c }),
        lob(sid(d, 'cinderscoop'), ['Cinder Scoop', '一铲煤渣'], 'fire', { radius: 1.8, burn: 0, power: 1.2, color: c, pool: 'fire_pool' })] });
    creature(d, { id: r.elite, name: ['Brake Foreman', '刹车工长'], tier: 'elite', role: 'charger', brain: 'ai.brute',
      skills: [strike(sid(d, 'brakebar'), ['Brake Bar', '制动杆'], 'physical', { range: 3.2, arc: 80, power: 1, color: c }),
        rush(sid(d, 'railrun'), ['Rail Run', '沿轨冲撞'], 'physical', { distance: 10, radius: 2.6, power: 2, color: c, cast: 1.2 }),
        blast(sid(d, 'steamwhistle'), ['Steam Whistle', '汽笛冲击'], 'storm', { range: 6, arc: 70, push: 3.5, power: 1.5, color: c, cast: 1.1 })] });
  }],
  'scene.unsung-vale': [0x9fd7ff, (d, c) => {
    const r = keystones[d];
    const [harmony, harmonised] = support(sid(d, 'harmony'), ['Harmony', '和声'], 'arcane', { kind: 'empower', radius: 8, seconds: 6, amount: 0.2, color: c, status: stid(d, 'harmony'), statusName: ['Harmony', '和声'] });
    creature(d, { id: r.lead, name: ['Echo Singer', '回声歌者'], tier: 'normal', role: 'caller', brain: 'ai.caster', forces: 3, ranged: true,
      skills: [shot(sid(d, 'lowhum'), ['Low Hum', '低吟'], 'arcane', { range: 15, power: 0.8, color: c, visual: 'orb' }),
        ricochet(sid(d, 'sharpnote'), ['Sharp Note', '尖音'], 'arcane', { range: 15, power: 0.9, hops: 1, reach: 5, color: c, visual: 'orb' }), harmony],
      params: { support: harmony, supportStatus: harmonised!, minRange: 7, maxRange: 14 } });
    creature(d, { id: r.escort, name: ['Cliff Javelineer', '崖顶标枪手'], tier: 'normal', role: 'shooter', brain: 'ai.ranged', ranged: true,
      skills: [shot(sid(d, 'featherdart'), ['Feather Dart', '羽镖'], 'physical', { range: 16, power: 1, color: c, visual: 'arrow' }),
        snare(sid(d, 'wingpin'), ['Wing-Pin Javelin', '钉翼标枪'], 'physical', { range: 15, power: 1.1, slow: 0.3, seconds: 2, color: c, visual: 'arrow', status: stid(d, 'pinned'), statusName: ['Pinned', '被钉住'] })],
      params: { minRange: 8, maxRange: 15 } });
    const swoop = rush(sid(d, 'swoop'), ['Swoop', '俯冲'], 'storm', { distance: 7, radius: 1.5, power: 1.2, color: c });
    creature(d, { id: r.swarm, name: ['Vale Swift', '谷燕'], tier: 'minion', role: 'skirmisher', brain: 'ai.leaper',
      skills: [strike(sid(d, 'peck'), ['Peck', '啄击'], 'physical', { range: 2, arc: 70, power: 0.9, color: c }), swoop],
      params: { leap: swoop, leapMin: 4 } });
    creature(d, { id: r.elite, name: ['Chorus Warden', '和声守卫'], tier: 'elite', role: 'guardian', brain: 'ai.brute',
      skills: [strike(sid(d, 'bellstaff'), ['Bell-Staff', '铃杖'], 'physical', { range: 3.2, arc: 90, power: 1, color: c }),
        echo(sid(d, 'echostomp'), ['Echo Stomp', '回声跺地'], 'storm', { range: 5, arc: 120, delay: 1, power: 1.5, color: c, cast: 1 }),
        beam(sid(d, 'shriek'), ['Piercing Shriek', '刺耳尖啸'], 'arcane', { length: 12, seconds: 2, power: 0.5, color: c })] });
  }],
  'scene.night-watch': [0xb7c4ff, (d, c) => {
    const r = keystones[d];
    const [hunt, hunting] = support(sid(d, 'soundhunt'), ['Sound the Hunt', '吹响猎号'], 'physical', { kind: 'rally', radius: 9, seconds: 6, amount: 0.2, color: c, status: stid(d, 'hunt'), statusName: ['On the Hunt', '猎号激励'] });
    creature(d, { id: r.lead, name: ['Patrol Caller', '巡夜传令手'], tier: 'normal', role: 'caller', brain: 'ai.caster', forces: 3, ranged: true,
      skills: [shot(sid(d, 'moonbolt'), ['Moonlit Bolt', '月光弩矢'], 'physical', { range: 17, power: 0.9, color: c, visual: 'arrow' }), hunt],
      params: { support: hunt, supportStatus: hunting!, minRange: 7, maxRange: 14 } });
    creature(d, { id: r.escort, name: ['Leaf-Trail Tracker', '落叶追踪者'], tier: 'normal', role: 'frontliner', brain: 'ai.melee',
      skills: [strike(sid(d, 'kukri'), ['Kukri Cut', '弯刀割'], 'physical', { range: 2.4, arc: 80, power: 1, color: c }),
        trap(sid(d, 'snaretrap'), ['Snare Trap', '捕兽夹'], 'physical', { radius: 1.8, arm: 1, seconds: 12, power: 1.4, slow: 0.35, color: c, status: stid(d, 'snared'), statusName: ['Snared', '被捕兽夹夹住'] })] });
    creature(d, { id: r.swarm, name: ['Night Bat', '夜蝠'], tier: 'minion', role: 'swarm', brain: 'ai.swarm',
      skills: [strike(sid(d, 'wingnip'), ['Wing Nip', '翼尖啃咬'], 'physical', { range: 2, arc: 80, power: 0.9, color: c }),
        bleed(sid(d, 'bloodsip'), ['Blood Sip', '吸血'], 'shadow', { range: 2, power: 0.8, stacks: 3, seconds: 5, color: c, status: stid(d, 'bitten'), statusName: ['Bitten', '被叮咬'] })] });
    creature(d, { id: r.elite, name: ['Moon Lancer', '月下骑枪手'], tier: 'elite', role: 'charger', brain: 'ai.brute',
      skills: [strike(sid(d, 'lancejab'), ['Lance Jab', '骑枪刺'], 'physical', { range: 3.8, arc: 40, power: 1, color: c }),
        rush(sid(d, 'ridedown'), ['Ride Down', '纵马践踏'], 'physical', { distance: 11, radius: 2.4, power: 2, color: c, cast: 1.2 }),
        echo(sid(d, 'crescent'), ['Crescent Arc', '新月斩'], 'shadow', { range: 5, arc: 120, delay: 0.9, power: 1.5, color: c, cast: 1.1 })] });
  }],
  'scene.rune-court': [0xb08cff, (d, c) => {
    const r = keystones[d];
    const [sigil] = support(sid(d, 'sigilshield'), ['Sigil Shield', '符盾'], 'arcane', { kind: 'ward', radius: 7, seconds: 6, amount: 3, color: c });
    const line = beam(sid(d, 'scribedline'), ['Scribed Line', '刻线'], 'arcane', { length: 14, seconds: 2, power: 0.4, color: c });
    creature(d, { id: r.lead, name: ['Runesmith Adept', '符匠学徒'], tier: 'normal', role: 'caller', brain: 'ai.caster', forces: 3, ranged: true,
      skills: [shot(sid(d, 'glyphbolt'), ['Glyph Bolt', '符印飞弹'], 'arcane', { range: 16, power: 0.9, color: c, visual: 'bolt' }), sigil, line],
      params: { signature: line, support: sigil, minRange: 7, maxRange: 13 } });
    creature(d, { id: r.escort, name: ['Sigil Slinger', '投符手'], tier: 'normal', role: 'shooter', brain: 'ai.ranged', ranged: true,
      skills: [shot(sid(d, 'chalkshot'), ['Chalk Shot', '粉笔弹'], 'arcane', { range: 16, power: 1, color: c, visual: 'shard' }),
        trap(sid(d, 'runemine'), ['Rune Mine', '符雷'], 'arcane', { radius: 2, arm: 1.2, seconds: 10, power: 1.5, slow: 0.3, color: c, status: stid(d, 'static'), statusName: ['Rune Static', '符文静电'] })],
      params: { minRange: 8, maxRange: 14 } });
    const circle = field(sid(d, 'staticcircle'), ['Static Circle', '静电符圈'], 'arcane', { radius: 2.2, seconds: 4, power: 0.3, color: c, visual: 'rune' });
    creature(d, { id: r.swarm, name: ['Loose Glyph', '游离符灵'], tier: 'minion', role: 'drifter', brain: 'ai.floater', ranged: true,
      skills: [shot(sid(d, 'arcspark'), ['Arc Spark', '弧光'], 'storm', { range: 13, power: 0.9, color: c, visual: 'orb' }), circle],
      params: { pool: circle, hoverMin: 5, hoverMax: 9 } });
    creature(d, { id: r.elite, name: ['Rune Knight', '符文骑士'], tier: 'elite', role: 'guardian', brain: 'ai.brute',
      skills: [strike(sid(d, 'runeblade'), ['Runeblade', '符文剑'], 'arcane', { range: 3.4, arc: 90, power: 1, color: c }),
        vortex(sid(d, 'invertingglyph'), ['Inverting Glyph', '逆转符印'], 'arcane', { radius: 7, pull: 3, burst: 3, delay: 1.1, power: 1.7, color: c }),
        echo(sid(d, 'sevenrunes'), ['Seven-Rune Sweep', '七符横扫'], 'arcane', { range: 5, arc: 100, delay: 1, power: 1.5, color: c, cast: 1 })] });
  }],
  'scene.bending-yard': [0x8fd18a, (d, c) => {
    const r = keystones[d];
    const [breeze, lifted] = support(sid(d, 'liftingbreeze'), ['Lifting Breeze', '托风术'], 'storm', { kind: 'rally', radius: 8, seconds: 6, amount: 0.25, color: c, status: stid(d, 'breeze'), statusName: ['Lifted', '乘风'] });
    creature(d, { id: r.lead, name: ['Wind Disciple', '驭风门徒'], tier: 'normal', role: 'caller', brain: 'ai.caster', forces: 3, ranged: true,
      skills: [shot(sid(d, 'airblade'), ['Air Blade', '风刃'], 'storm', { range: 16, power: 0.9, color: c, visual: 'wave' }), breeze],
      params: { support: breeze, supportStatus: lifted!, minRange: 7, maxRange: 14 } });
    const down = field(sid(d, 'downdraft'), ['Downdraft', '下沉气流'], 'storm', { radius: 2.4, seconds: 4, power: 0.25, slow: 0.3, color: c, visual: 'storm', status: stid(d, 'pressed'), statusName: ['Pressed Down', '气流压制'] });
    creature(d, { id: r.escort, name: ['Bound Gale', '缚风灵'], tier: 'normal', role: 'drifter', brain: 'ai.floater', ranged: true,
      skills: [shot(sid(d, 'buffet'), ['Buffet', '风击'], 'storm', { range: 13, power: 0.9, color: c, visual: 'orb' }), down],
      params: { pool: down, hoverMin: 5, hoverMax: 9 } });
    creature(d, { id: r.swarm, name: ['Pebble Imp', '石子小鬼'], tier: 'minion', role: 'bomber', brain: 'ai.melee',
      skills: [strike(sid(d, 'pelt'), ['Pelt', '砸石'], 'physical', { range: 2.2, arc: 70, power: 0.9, color: c }),
        lob(sid(d, 'stonetoss'), ['Stone Toss', '掷石'], 'nature', { radius: 1.8, burn: 0, power: 1.2, color: c, pool: 'quake' })] });
    creature(d, { id: r.elite, name: ['Earthshaper', '塑土力士'], tier: 'elite', role: 'brute', brain: 'ai.brute',
      skills: [strike(sid(d, 'stonefist'), ['Stone Fist', '岩拳'], 'nature', { range: 3.2, arc: 90, power: 1, color: c }),
        wave(sid(d, 'faultwave'), ['Fault Wave', '地裂波'], 'nature', { range: 15, power: 1.6, color: c }),
        shatter(sid(d, 'risingpillars'), ['Rising Pillars', '拔地石柱'], 'nature', { inner: 2.5, outer: 6, gap: 0.9, power: 1.4, color: c, visual: 'quake' })] });
  }],
  'scene.ritual-circle': [0xffd27a, (d, c) => {
    const r = keystones[d];
    const [votive, glowing] = support(sid(d, 'votivemending'), ['Votive Mending', '还愿疗伤'], 'holy', { kind: 'mend', radius: 0, seconds: 5, amount: 0.3, color: c, status: stid(d, 'votive'), statusName: ['Votive Glow', '还愿烛光'] });
    const wick = brand(sid(d, 'wickbrand'), ['Wick Brand', '烛芯烙印'], 'fire', { range: 14, seconds: 5, radius: 3, power: 1.3, color: c, interruptible: true, status: stid(d, 'wick'), statusName: ['Wick Brand', '烛芯烙印'] });
    creature(d, { id: r.lead, name: ['Candle Apostle', '烛祭使徒'], tier: 'normal', role: 'caller', brain: 'ai.caster', forces: 3, ranged: true,
      skills: [shot(sid(d, 'hotwax'), ['Hot Wax', '滚烫烛泪'], 'fire', { range: 15, power: 0.9, color: c, visual: 'orb' }), votive, wick],
      params: { signature: wick, support: votive, supportStatus: glowing!, minRange: 7, maxRange: 14 } });
    creature(d, { id: r.escort, name: ['Ash Bearer', '捧灰侍者'], tier: 'normal', role: 'shooter', brain: 'ai.ranged', ranged: true,
      skills: [shot(sid(d, 'ashcup'), ['Ash Cup Toss', '泼灰'], 'shadow', { range: 14, power: 1, color: c, visual: 'orb' }),
        snare(sid(d, 'smother'), ['Smothering Ash', '窒息灰烬'], 'shadow', { range: 13, power: 1, slow: 0.3, seconds: 2.5, color: c, visual: 'orb', status: stid(d, 'smothered'), statusName: ['Smothered', '灰烬窒息'] })],
      params: { minRange: 7, maxRange: 13 } });
    creature(d, { id: r.swarm, name: ['Taper Acolyte', '持烛侍童'], tier: 'minion', role: 'swarm', brain: 'ai.swarm',
      skills: [strike(sid(d, 'taperjab'), ['Taper Jab', '烛杆戳'], 'fire', { range: 2.2, arc: 60, power: 0.9, color: c }),
        bleed(sid(d, 'drippingtaper'), ['Dripping Taper', '滴蜡'], 'fire', { range: 2.2, power: 0.8, stacks: 3, seconds: 5, color: c, status: stid(d, 'wax'), statusName: ['Wax Burn', '烛蜡灼烧'] })] });
    creature(d, { id: r.elite, name: ['Penitent Flagellant', '苦修鞭笞者'], tier: 'elite', role: 'brute', brain: 'ai.brute',
      skills: [strike(sid(d, 'knottedlash'), ['Knotted Lash', '结绳鞭'], 'physical', { range: 3.6, arc: 80, power: 1, color: c }),
        whirl(sid(d, 'circleoflashes'), ['Circle of Lashes', '鞭阵'], 'physical', { radius: 3.4, seconds: 2.4, power: 0.5, color: c, visual: 'rune' }),
        shatter(sid(d, 'burntoffering'), ['Burnt Offering', '焚祭'], 'fire', { inner: 2.5, outer: 6, gap: 1, power: 1.4, color: c, visual: 'fire_pool' })] });
  }],
};

// In deeper keystones a captain exposes one seat. An elite from the same crew can cash in
// that exposure on a completed pulse. Killing the captain, cleansing or stopping the elite all help.
const commands: Record<string,[School,Text,Text]> = {
  'gw.courtyard':['physical',['Duel Challenge','点将令'],['Shield Cadence','盾阵擂鼓']],
  'gw.outpost':['fire',['Paint the Target','烽火照准'],['Powder Requisition','火药殉爆']],
  'gw.sunken_bell_mine':['physical',['Sound the Seam','探脉回音'],['Blast Shift','矿脉起爆']],
  'gw.huangquan_ferry':['frost',['Collect the Fare','索取渡资'],['Break the Mooring','断缆寒潮']],
  'gw.yanluo_hall':['shadow',['Name the Accused','勾名'],['Read the Sentence','宣读刑律']],
  'scene.stonehenge-solstice':['holy',['Trace the Shadow','循影'],['Turn the Lintel','转动楣石']],
  'scene.lanterntown':['fire',['Oil the Wick','浸油'],['Street Ignition','长街连燃']],
  'scene.golden-line':['storm',['Issue a Brake Order','制动号令'],['Rail Discharge','钢轨放电']],
  'scene.unsung-vale':['arcane',['Find the Soloist','选定领唱'],['Break the Chorus','破音']],
  'scene.night-watch':['shadow',['Mark the Quarry','标定猎物'],['Nightfall Horn','入夜猎号']],
  'scene.rune-court':['arcane',['Draw the Anchor','绘制符锚'],['Unbind the Court','术庭解缚']],
  'scene.bending-yard':['nature',['Find the Fault','寻觅断层'],['Shift the Bedrock','撬动地基']],
  'scene.ritual-circle':['fire',['Name the Offering','选祭'],['Collect the Offering','收祭']],
};
export const deepSourceSkills=new Map<string,string>();
function buildCommand(dungeon:string,color:number){
  const [school,focus,pulse]=commands[dungeon], roster=keystones[dungeon];
  const mark=condition({id:stid(dungeon,'exposed'),name:focus[0],kind:'debuff',duration:7,dispellable:true,vfx:'mark',
    description:'Bleeds until cleansed. The elite can consume the mark for an extra hit.',dot:{interval:1,amount:{power:.65},school}},
    [focus[1],'持续失血，可驱散。精英可消耗此标记，追加一次伤害。']);
  deepSourceSkills.set(roster.lead,skill(sid(dungeon,'designation'),focus,
    ['Marks one ally of the tank. Interrupt or cleanse before the elite answers.','点名坦克身旁的一名队员。在精英出手前打断或驱散。'],school,{
      targeting:'enemy',range:22,cooldown:9,castTime:1.85,recovery:.5,telegraph:'none',interruptible:true,tags:['ranged','designation'],
      effects:[hit(target,2.7,school,{unavoidable:'marked',onHit:[{type:'status',status:mark,shape:target}]})],
      vfx:look(school,color,{cast:'charge_glow',release:'beam',anim:'cast_fwd'})}));
  deepSourceSkills.set(roster.elite,skill(sid(dungeon,'reckoning'),pulse,
    ['Interrupt the pulse or shield the party. A marked member takes a second hit.','打断震击或为全队开盾。被标记的队员将额外承受一次重击。'],school,{
      targeting:'none',range:24,cooldown:13,castTime:2.25,recovery:.8,telegraph:'none',interruptible:true,tags:['ranged','aoe'],
      effects:[hit(target,1.65,school,{unavoidable:'party',onHit:[{type:'withStacks',status:mark,minimum:1,consume:'before',effects:[hit(target,1.8,school)]}]})],
      vfx:look(school,color,{cast:'charge_glow',release:'nova',anim:'cast_up'})}));
}
// Build the catalog before the i18n manifest is read. Registry writes occur only at game boot.
for (const [dungeon, [color, build]] of Object.entries(rosters)) {build(dungeon, color);buildCommand(dungeon,color);}

/** Registers the thirteen source rosters. Their scene bodies must already be registered. */
export function registerSourceRoster(): void {
  registerStatuses(statuses);
  registerAbilities(abilities);
  registerEnemies(creatures.map(({ dungeon, c }) => enemyDef(dungeon, c)));
}

