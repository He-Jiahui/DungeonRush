import type { World } from './world';
import type { EffectCtx, Entity, EffectDef, Vec2, Selection, ScatterEffect } from '../core/types';
import { groundPoint } from '../core/groundCast';
import { vdist } from '../core/math';
type Picked = { target: number | null; point: Vec2 };
const locks = new WeakMap<object, Map<Selection, Picked | null>>();
function choose(w: World, ctx: EffectCtx, s: Selection): Picked | null {
  const { caster } = ctx;
  let target = ctx.target;
  if (s.mode === 'self') target = caster;
  if (s.mode === 'nearest' || s.mode === 'casting')
    target =
      w
        .enemiesOf(caster)
        .filter(
          (e) =>
            vdist(e.pos, caster.pos) <= s.range &&
            (s.mode !== 'casting' || e.action?.phase === 'windup' || e.action?.phase === 'channel'),
        )
        .sort((a, b) => vdist(a.pos, caster.pos) - vdist(b.pos, caster.pos) || a.id - b.id)[0] ?? null;
  if (s.mode === 'ground' || s.mode === 'mouse') {
    const p =
      s.mode === 'mouse' ? (caster.intent.cursorPoint ?? caster.intent.aimPoint ?? ctx.aimPoint) : ctx.aimPoint;
    return { target: null, point: groundPoint(w, caster.pos, s.range, p) };
  }
  if (!target?.alive || vdist(target.pos, caster.pos) > s.range) return null;
  return { target: target.id, point: { ...target.pos } };
}
export function lockSelections(
  w: World,
  ctx: EffectCtx,
  effects: readonly EffectDef[],
  when: Selection['sample'],
) {
  const action = ctx.caster.action;
  if (!action) return;
  let map = locks.get(action);
  if (!map) locks.set(action, (map = new Map()));
  for (const e of effects) if (e.selectAt?.sample === when) map.set(e.selectAt, choose(w, ctx, e.selectAt));
}
export function selectedContext(w: World, ctx: EffectCtx, s: Selection) {
  const map = ctx.caster.action ? locks.get(ctx.caster.action) : undefined;
  const pick = map?.has(s) ? map.get(s) : choose(w, ctx, s);
  if (!pick) return null;
  const target = pick.target === null ? null : w.getEntity(pick.target);
  if (pick.target !== null && !target?.alive) return null;
  return {
    ...ctx,
    target: target ?? null,
    aimPoint: pick.point,
    origin: s.center === 'caster' ? ctx.origin : pick.point,
  };
}
const warnings = new WeakMap<object, number[]>();
export function cancelWarnings(w: World, actor: Entity) {
  const a = actor.action;
  if (!a) return;
  if (a.phase === 'windup') for (const id of warnings.get(a) ?? []) w.removeZone(id);
  warnings.delete(a);
}
export function scatter(w: World, ctx: EffectCtx, e: ScatterEffect) {
  const a = ctx.caster.action,
    points: Vec2[] = [];
  for (let i = 0; i < e.count; i++) {
    let chosen: Vec2 | undefined;
    for (let j = 0; j < 32; j++) {
      const r = Math.sqrt(w.rng.next()) * e.radius,
        angle = w.rng.next() * Math.PI * 2;
      const p = w.nearestWalkable(
        { x: ctx.aimPoint.x + r * Math.sin(angle), z: ctx.aimPoint.z + r * Math.cos(angle) },
        0.1,
      );
      if (vdist(p, ctx.aimPoint) <= e.radius + 0.001 && points.every((q) => vdist(p, q) >= e.spacing)) {
        chosen = p;
        break;
      }
    }
    if (!chosen) continue;
    points.push(chosen);
    const delay =
      (a?.phase === 'windup' && e.afterCast ? Math.max(0, a.duration - a.t) : 0) +
      e.delay +
      Math.floor(i / e.perWave) * e.interval;
    const zone = w.spawnZone({
      ownerId: ctx.caster.id,
      team: ctx.caster.team,
      abilityId: ctx.abilityId,
      yaw: ctx.yaw,
      pos: chosen,
      amountMult: ctx.amountMult,
      def: {
        type: 'zone',
        at: 'aim',
        shape: e.shape,
        delay,
        duration: 0,
        visual: e.visual,
        onTick: e.onHit,
        residue: e.residue,
      },
    });
    const meta = w.hazardMeta.get(zone.id);
    if (meta) {
      meta.impactFx = e.impactFx;
      if (e.followWarning && ctx.target)
        meta.trackPoint = {
          target: ctx.target.id,
          dx: chosen.x - ctx.target.pos.x,
          dz: chosen.z - ctx.target.pos.z,
          lockBefore: e.lockBefore ?? 0,
        };
    }
    if (a && e.afterCast) {
      const ids = warnings.get(a) ?? [];
      ids.push(zone.id);
      warnings.set(a, ids);
    }
  }
}
