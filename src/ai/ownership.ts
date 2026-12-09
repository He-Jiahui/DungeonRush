import { alreadyCovered, answerAt, incomingStop } from '../sim/castAssist';
import { castBeats, kickWindow } from '../core/castResponse';
import { vdist } from '../core/math';
import type { AbilityDef, Entity } from '../core/types';
import { pattern, severityOf } from '../mechanics/library';
import { analyzeKit } from './kit';
import { castKey } from './slate';
import { delay } from './slips';
import type { PartyBB } from './party';
const kitCache = new WeakMap<Entity, { length: number; kit: ReturnType<typeof analyzeKit> }>();
function kit(e: Entity) {
  let c = kitCache.get(e);
  if (!c || c.length !== e.abilities.length) {
    c = { length: e.abilities.length, kit: analyzeKit(e) };
    kitCache.set(e, c);
  }
  return c.kit;
}
export function ownsKick(bb: PartyBB, h: Entity, ability: AbilityDef, reserve = false) {
  const s = bb.slate,
    a = h.action;
  if (!a || !kickWindow(h, ability)) return false;
  const incoming = incomingStop(bb.world, h);
  if (incoming && (incoming.by.id === bb.self.id || incoming.arrival < castBeats(h, ability).next - 1e-6)) return false;
  const canLand = (m: Entity, k: AbilityDef) => {
    const answer = answerAt(bb.world, m, k, h);
    return answer?.rank === 3 && !alreadyCovered(incoming, answer);
  };
  if (!s) return !incoming || bb.kit.interrupts.some(k => canLand(bb.self, k.def));
  const row = pattern(ability.pattern),
    sev = row ? severityOf(row, s.band, ability) : 'strike';
  const world = bb.world,
    key = castKey(h, bb.now),
    fatal = sev === 'knell' || s.forecast.some((f) => f.source === h.id && f.fatal);
  const group = world.party(),
    can = (m: Entity, allowance: number) =>
      kit(m).interrupts.some(
        (k) =>
          !k.ult &&
          (world.canUse(m, k.id) === 'ok' ||
            (reserve &&
              m.kind === 'companion' &&
              !!m.action &&
              !m.stunned &&
              !m.silenced &&
              m.abilities.some((st) => st.def === k.def && st.charges > 0 && st.lockout <= 0) &&
              m.resource >= (k.def.cost ?? 0))) &&
          vdist(m.pos, h.pos) <= k.reach + h.radius + allowance &&
          world.lineOfSight(m.pos, h.pos) && (allowance > 0 || canLand(m, k.def)),
      );
  if (bb.self.kind === 'companion' && s.depth >= 3) {
    const humans = group.filter(m => m.kind === 'player');
    const playerCanStop = humans.some(m => can(m, 0));
    const lethal = s.forecast.some(f => f.source === h.id && f.fatal);
    // A human may still be ready but visibly unable to save the victim before the last safe frame.
    const rescueWindow = lethal && castBeats(h, ability).next <= .40;
    if ((playerCanStop && !rescueWindow) || (!lethal && sev !== 'breaker' && sev !== 'knell')) return false;
    if (!lethal && humans.some(m => m.targetId === h.id || row?.playerPrimary === 'kick')) return false;
  }
  const held = group.some(
    (m) => m.kind === 'player' && (m.targetId === h.id || row?.playerPrimary === 'kick') && can(m, 4),
  );
  if (held) {
    const left = a.duration - a.t + (a.phase === 'windup' ? (ability.channel?.duration ?? 0) : 0),
      cover = sev === 'knell' ? 0.8 : 0.45;
    if (left > cover - (fatal ? 0.12 : delay('SD-D1', s.depth))) return false;
    if (!fatal && s.roll(key + ':cover') >= (sev === 'breaker' ? [0.5, 0.75, 0.9, 1] : [0, 0.35, 0.7, 0.9])[s.band - 1])
      return false;
  }
  const order = group
    .filter((m) => m.kind === 'companion' && can(m, 0) && !(m.role === 'healer' && s.phase === 'Spike'))
    .sort((x, y) => {
      const priority = (m: Entity) =>
        m.role === 'healer'
          ? 8
          : !row || 'GHI'.includes(row.family)
            ? m.role === 'tank'
              ? 0
              : 1
            : m.role === 'tank'
              ? 3
              : row.family === 'B'
                ? kit(m).ranged
                  ? 0
                  : 1
                : kit(m).ranged
                  ? 1
                  : 0;
      return priority(x) - priority(y) || vdist(x.pos, h.pos) - vdist(y.pos, h.pos) || x.id - y.id;
    });
  if (order[0] !== bb.self) return false;
  if (
    !fatal &&
    sev !== 'breaker' &&
    order.length === 1 &&
    world
      .hostiles()
      .some(
        (e) =>
          e.inCombat &&
          e.abilities.some(
            (st) =>
              st.def.interruptible &&
              st.def.id !== ability.id &&
              ['breaker', 'knell'].includes(pattern(st.def.pattern)?.severity ?? '') &&
              st.cooldownLeft < (bb.kit.interrupts[0]?.def.cooldown ?? 0),
          ),
      )
  )
    return false;
  return (
    bb.role !== 'dps' ||
    s.slips.decide(
      bb.self.id,
      key,
      sev === 'breaker' ? 'SL-D4' : 'SL-D3',
      bb.now,
      bb.self.stats.maxHp,
      fatal,
      s.trouble,
    ) !== 'taken'
  );
}
