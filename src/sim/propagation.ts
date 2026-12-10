import type { ChainEffect, EffectCtx, PulseWaveEffect, Entity } from '../core/types';
import { vdist } from '../core/math';
import type { World } from './world';
/** Fix the first split at release. Bounces choose the next living recipient after the prior arrival. */
export function runChain(w: World, c: EffectCtx, e: ChainEffect) {
  const first = c.target;
  if (!first || (e.includeFirst && !first.alive) || e.count <= 0) return;
  const seen = new Set([first.id]);
  const eligible = (u: Entity) =>
    u.alive &&
    (e.candidates === 'allies'
      ? u.team === c.caster.team && u.hp < u.stats.maxHp
      : e.candidates === 'hostiles'
        ? u.team === 'hostile'
        : u.team !== c.caster.team);
  const near = (from: Entity) =>
    w.entities
      .filter((u) => eligible(u) && !seen.has(u.id) && vdist(u.pos, from.pos) <= e.range)
      .sort((a, b) => {
        if (e.candidates === 'allies') {
          const hp = a.hp / a.stats.maxHp - b.hp / b.stats.maxHp;
          if (hp) return hp;
        }
        return vdist(a.pos, from.pos) - vdist(b.pos, from.pos) || a.id - b.id;
      });
  const hop = (from: Entity, to: Entity, index: number, done?: () => void) => {
    const delay = e.hopTime ?? 0;
    seen.add(to.id);
    if (e.style && c.abilityId)
      w.emit({
        type: 'skillLink',
        id: c.caster.id,
        abilityId: c.abilityId,
        fromId: from.id,
        toId: to.id,
        from: { ...from.pos },
        to: { ...to.pos },
        style: e.style,
        index,
        duration: delay,
      });
    const arrive = () => {
      if (!eligible(to) || w.getEntity(to.id) !== to) return;
      w.applyEffects(c.caster, e.effects, {
        ...c,
        target: to,
        amountMult: (c.amountMult ?? 1) * (e.falloff ?? 1) ** index,
      });
      done?.();
    };
    if (delay > 0) w.schedule(delay, arrive);
    else arrive();
  };
  if (e.anchor === 'first') {
    const targets = near(first);
    if (e.includeFirst) targets.unshift(first);
    targets.slice(0, e.count).forEach((unit, i) => hop(i === 0 && unit === first ? c.caster : first, unit, i));
    return;
  }
  function bounce(from: Entity, index: number) {
    if (index >= e.count) return;
    const to = index === 0 && e.includeFirst ? first : near(from)[0];
    if (to && eligible(to)) hop(from, to, index, () => bounce(to, index + 1));
  }
  bounce(e.includeFirst ? c.caster : first, 0);
}
/** Resolve the front against current positions at simulation tick boundaries. One hit per expanding band. */
export function runPulseWave(w: World, c: EffectCtx, e: PulseWaveEffect) {
  const origin = {
      ...(e.at === 'aim' ? c.aimPoint : e.at === 'target' ? (c.target?.pos ?? c.aimPoint) : c.caster.pos),
    },
    start = w.time,
    seen = new Set<number>();
  let last = 0;
  if (c.abilityId)
    w.emit({
      type: 'skillWave',
      id: c.caster.id,
      abilityId: c.abilityId,
      pos: origin,
      radius: e.radius,
      speed: e.speed,
      style: e.style,
    });
  const advance = () => {
    const radius = Math.min(e.radius, (w.time - start) * e.speed);
    for (const unit of w.entities) {
      if (
        !unit.alive ||
        seen.has(unit.id) ||
        (e.affects === 'self'
          ? unit !== c.caster
          : e.affects === 'allies'
            ? unit.team !== c.caster.team
            : e.affects === 'enemies'
              ? unit.team === c.caster.team
              : false)
      )
        continue;
      const d = vdist(unit.pos, origin);
      if (d > radius + unit.radius || d + unit.radius < last) continue;
      seen.add(unit.id);
      w.applyEffects(c.caster, e.effects, { ...c, target: unit, origin, aimPoint: origin });
    }
    last = radius;
    if (radius + 1e-7 < e.radius) w.schedule(1 / 60, advance);
  };
  advance();
}
