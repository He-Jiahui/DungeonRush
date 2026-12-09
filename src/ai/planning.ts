import { alreadyCovered, answerAt, incomingStop } from '../sim/castAssist';
import { getStatus, hasStatusDef } from '../core/registry';
import { vdist } from '../core/math';
import type { Entity } from '../core/types';
import { pattern } from '../mechanics/library';
import { analyzeKit, isReady, fire, type KitAbility } from './kit';
import type { PartyBB } from './party';
import { allEffectsOf, hpPct } from './common';
import { delay } from './slips';
export function clutchHeld(bb: PartyBB, k: KitAbility) {
  const s = bb.slate;
  if (
    !s ||
    !(
      k.healAoe ||
      k.def.hudTags?.some((t) => t === 'group_damage_reduction' || t === 'group_shield' || t === 'group_heal')
    )
  )
    return false;
  const f = s.forecast.find(
    (f) => f.severity === 'breaker' && (pattern(f.patternId)?.tags.includes('pulse') || f.patternId === 'MP-007'),
  );
  if (!f) return false;
  if (!s.firstClutch) s.firstClutch = f.event;
  if (s.firstClutch !== f.event) return false;
  const party = bb.world.party();
  return (
    !party.some((m) => s.effective(m) < (s.band === 1 ? 0.15 : 0.25)) &&
    party.some(
      (m) =>
        m.kind === 'player' &&
        analyzeKit(m).all.some(
          (a) =>
            a.def.hudTags?.some((t) => t === 'group_damage_reduction' || t === 'group_heal') && isReady(bb.world, m, a),
        ),
    )
  );
}
function remaining(kit: KitAbility, target: Entity, loss: number) {
  let reduction = 1,
    shield = 0;
  allEffectsOf(kit.def, (e) => {
    if (e.type === 'shield')
      shield +=
        (e.amount.base ?? 0) +
        (e.amount.power ?? 0) * target.stats.power +
        (e.amount.targetMaxHpPct ?? e.amount.casterMaxHpPct ?? 0) * target.stats.maxHp;
    if (e.type === 'status' && hasStatusDef(e.status)) {
      const d = getStatus(e.status);
      if (d.invulnerable) reduction = 0;
      for (const mod of d.mods ?? []) if (mod.stat === 'damageTakenMult') reduction *= mod.mul ?? 1;
    }
  });
  return target.hp - Math.max(0, loss - shield * (1 - target.stats.armor) * target.stats.damageTakenMult) * reduction;
}
/** Pick who will be in most danger after the tell, including overlapping forecasts and existing shields. */
export function foreWardTarget(bb: PartyBB) {
  const s = bb.slate;
  if (!s) return;
  let best: (typeof s.forecast)[number] | undefined, lowest = Infinity;
  for (const f of s.forecast) {
    const left = f.at - bb.now, m = bb.world.getEntity(f.member);
    if (left < .5 || left > 1.5 || f.loss <= 0 || !m?.alive) continue;
    const health = s.effective(m);
    if (!best || health < lowest || (health === lowest && (f.at < best.at || (f.at === best.at && f.loss > best.loss)))) {
      best = f; lowest = health;
    }
  }
  return best;
}
export function planGuard(bb: PartyBB) {
  const { self, world, kit, slate: s } = bb;
  if (!s) return false;
  const f = s.forecast
    .filter((x) => x.member === self.id && x.at - bb.now <= 0.6 && (!x.avoidable || self.rooted))
    .sort((a, b) => b.loss - a.loss)[0];
  if (!f) return false;
  const gate = bb.role === 'tank' ? 0.6 : 0.4;
  if (f.severity === 'strike' && self.hp - f.loss > self.stats.maxHp * gate) return false;
  if ((bb.role === 'tank' && f.severity === 'strike') || bb.role === 'dps') {
    if (
      s.slips.decide(
        self.id,
        f.event,
        bb.role === 'tank' ? 'SL-T1' : 'SL-D6',
        bb.now,
        self.stats.maxHp,
        f.fatal,
        s.trouble,
      ) === 'taken'
    )
      return false;
  }
  const opts = kit.defensives
    .filter((k) => isReady(world, self, k) && !clutchHeld(bb, k) && !k.mobility)
    .sort((a, b) => a.def.cooldown - b.def.cooldown);
  const k = opts.find((k) => remaining(k, self, f.loss) >= 0.35 * self.stats.maxHp) ?? opts.at(-1);
  return !!k && fire(world, self, k, { targetId: self.id, point: self.pos });
}
export function canCleanse(bb: PartyBB, ally: Entity) {
  if (!bb.slate) return true;
  const w = bb.world,
    s = bb.slate;
  return ally.statuses.some((st) => {
    const d = getStatus(st.id);
    if (!d.dispellable) return false;
    if (d.stun || d.root || d.silence) return true;
    if (d.pattern === 'MP-088')
      return st.timeLeft <= 0.4 * st.duration || w.party().every((m) => m === ally || vdist(m.pos, ally.pos) >= 5);
    if (d.pattern === 'MP-091') return st.stacks >= 2;
    if (d.slow && s.phase !== 'Steady') return false;
    return st.duration - st.timeLeft >= delay('SD-H2', s.depth);
  });
}
export function bindThreat(bb: PartyBB) {
  if (!bb.slate || bb.role !== 'dps') return false;
  const { world: w, self } = bb;
  for (const h of bb.engaged) {
    if (
      h.tier === 'boss' ||
      h.tier === 'miniboss' ||
      h.tags.includes('rank.great') ||
      h.stunned ||
      h.silenced ||
      h.rooted
    )
      continue;
    const act = h.action && h.abilities.find((k) => k.def.id === h.action!.abilityId)?.def;
    if (bb.depth !== undefined && bb.depth >= 3 && act?.interruptible &&
        !bb.slate.forecast.some(f => f.source === h.id && f.fatal)) continue;
    const protects =
      (act && act.pattern && !act.interruptible) ||
      w.topThreat(h)?.role === 'healer' ||
      (h.custom.huntUntil && Number(h.custom.huntUntil) > w.time);
    if (!protects) continue;
    const incoming = act ? incomingStop(w,h) : null;
    for (const k of bb.kit.controls) {
      if (!isReady(w, self, k) || vdist(self.pos, h.pos) > k.reach + h.radius) continue;
      const answer = incoming && answerAt(w,self,k.def,h);
      if (answer && answer.rank >= 2 && alreadyCovered(incoming,answer)) continue;
      if (
        fire(w, self, k, { targetId: h.id, point: h.pos, yaw: Math.atan2(h.pos.x - self.pos.x, h.pos.z - self.pos.z) })
      )
        return true;
    }
  }
  return false;
}
