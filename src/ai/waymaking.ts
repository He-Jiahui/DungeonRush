import type { PartyBB } from './party';
import { loadOf } from './slate';
import { pattern } from '../mechanics/library';
import { conflict } from '../mechanics/conflicts';
import { vdist, vlerp, pointInShape } from '../core/math';
import { FAILURE, RUNNING } from './bt';

import type { Entity } from '../core/types';
const gates = [
  'lead',
  'kind',
  'bodies',
  'pressure',
  'mostly-won',
  'load',
  'party',
  'count',
  'conflict',
  'humans',
  'ground',
] as const;
export function mergeGate(facts: readonly boolean[]) {
  return gates.find((_, i) => !facts[i]) ?? null;
}
export function leads(bb: PartyBB) {
  return (
    !!bb.slate &&
    bb.role === 'tank' &&
    bb.leadSetting !== 'follow' &&
    bb.world.partyMode !== 'solo' &&
    !bb.world.party(true).some((m) => m.kind === 'player' && m.role === 'tank')
  );
}
export function checkMerge(bb: PartyBB, candidate: Entity[], engaged: Entity[]) {
  const s = bb.slate!,
    w = bb.world,
    run = bb.getRun()!,
    members = w.party(true),
    humans = members.filter((e) => e.kind === 'player' && e.alive && !e.downed),
    all = [...engaged, ...candidate],
    weight = (group: Entity[]) => group.reduce((n, e) => n + loadOf(e), 0),
    load = weight(engaged),
    next = weight(candidate);
  const asks = all.flatMap((e) =>
    [...new Set(e.abilities.map((a) => a.def.pattern))].flatMap((p) => {
      const r = pattern(p);
      return r ? [{ body: e.id, row: r }] : [];
    }),
  );
  const behind = run.elapsed / run.timeLimit - run.forces / Math.max(1, run.forcesRequired) > 0.1;
  const centre = members.reduce((p, e) => ({ x: p.x + e.pos.x / members.length, z: p.z + e.pos.z / members.length }), {
    x: 0,
    z: 0,
  });
  const zones = w.zones.filter((z) => z.team === 'hostile');
  return mergeGate([
    leads(bb),
    run.rooms[run.roomIndex]?.kind !== 'arena' &&
      !all.some((e) => e.tier === 'boss' || e.tier === 'miniboss' || e.tags.includes('rank.great')),
    all.length <=
      (all.some((e) => e.tags.includes('duty.caller') || e.abilities.some((a) => a.def.pattern === 'MP-042')) ? 8 : 10),
    s.pressure < [0.3, 0.34, 0.38, 0.42][s.band - 1] + (behind ? 0.08 : 0) && bb.now - s.lowSince >= 2.5,
    load <= 3 || engaged.reduce((n, e) => n + e.hp, 0) <= 0.4 * engaged.reduce((n, e) => n + e.stats.maxHp, 0),
    s.pressure + (0.6 * next) / s.loadCap <= 0.55 && load + next <= s.loadCap,
    members.every(
      (e) =>
        e.alive &&
        !e.downed &&
        e.hp >= 0.5 * e.stats.maxHp &&
        (e.role !== 'healer' || e.resource >= 0.45 * e.stats.maxResource),
    ) &&
      bb.kit.defensives.some((k) =>
        bb.self.abilities.some((a) => a.def.id === k.id && (a.charges > 0 || a.cooldownLeft <= 4)),
      ),
    s.extras < (s.band < 3 ? 1 : 2),
    !conflict(asks, s.band) && !s.forecast.some((f) => f.severity === 'breaker' || f.severity === 'knell'),
    humans.length > 0 &&
      humans.every(
        (m) =>
          vdist(m.pos, bb.self.pos) <= 14 &&
          m.hp > 0.6 * m.stats.maxHp &&
          !m.statuses.some((t) => /stack|spread|mark/.test(t.id)),
      ),
    !zones.some(
      (z) =>
        pointInShape(z.shape, centre, 6) ||
        Array.from({ length: 12 }, (_, i) => vlerp(bb.self.pos, candidate[0].pos, i / 11)).some((p) =>
          pointInShape(z.shape, p, 0.5),
        ),
    ),
  ]);
}
const routes = new WeakMap<PartyBB, { at: number; candidates: { group: Entity[]; dist: number; load: number }[] }>();
export function waymake(bb: PartyBB) {
  const s = bb.slate,
    run = bb.getRun();
  if (!s || !run?.objectivePos || run.phase !== 'active' || !leads(bb)) return FAILURE;
  const { world: w, self } = bb;
  const humans = w.party().filter((e) => e.kind === 'player');
  if (!humans.length) return FAILURE;
  const way = s.way,
    engaged = w.hostiles().filter((e) => e.inCombat);
  const stop = (why: string) => {
    way.reason = why;
    way.candidate = null;
    way.pointUntil = 0;
    self.intent.move = { x: 0, z: 0 };
    return engaged.length ? FAILURE : RUNNING;
  };
  const far = Math.max(...humans.map((e) => vdist(e.pos, self.pos)));
  if (far >= 18) return stop('leash');
  const obj = run.objectivePos;
  // Route distances use the same navigable paths the tank will actually walk.
  const cache = routes.get(bb);
  let candidates: { group: Entity[]; dist: number; load: number }[];
  if (cache?.at === s.updated) candidates = cache.candidates;
  else {
    const distance = (from: Entity['pos'], to: Entity['pos']) => {
      const path = bb.nav.findPath(from, to);
      if (!path) return Infinity;
      let prev = from,
        sum = 0;
      for (const p of path) {
        sum += vdist(prev, p);
        prev = p;
      }
      return sum + vdist(prev, to);
    };
    const packs = new Map<number, Entity[]>();
    for (const h of w.hostiles()) {
      if (h.inCombat || !bb.nav.reachable(self.pos, h.pos)) continue;
      const key = h.packId ?? -h.id;
      const group = packs.get(key) ?? [];
      group.push(h);
      packs.set(key, group);
    }
    const required = w
      .hostiles()
      .filter((e) => !e.custom.optional)
      .reduce((a, e) => a + e.forces, run.forces);
    candidates = [...packs.values()]
      .filter((group) => !group[0].custom.optional || required < run.forcesRequired)
      .map((group) => ({
        group,
        dist: distance(self.pos, group[0].pos),
        load: group.reduce((n, e) => n + loadOf(e), 0),
      }))
      .filter(
        (g) =>
          Number.isFinite(g.dist) &&
          g.dist + distance(g.group[0].pos, obj) <= distance(self.pos, obj) + 8 &&
          (!engaged.length || g.dist <= 22),
      )
      .sort((a, b) => (engaged.length ? a.load - b.load : 0) || a.dist - b.dist);
    routes.set(bb, { at: s.updated, candidates });
  }
  let candidate: Entity | undefined;
  for (const { group } of candidates) {
    if (!group[0].alive || group[0].inCombat) continue;
    const refusal = engaged.length ? checkMerge(bb, group, engaged) : null;
    if (engaged.length && bb.lastGateAt !== s.updated) {
      s.counters.mergeAttempts++;
      if (refusal) s.counters.refusals[refusal] = (s.counters.refusals[refusal] ?? 0) + 1;
      bb.lastGateAt = s.updated;
    }
    if (refusal) {
      way.reason = refusal;
      continue;
    }
    candidate = group[0];
    break;
  }
  if (!candidate) {
    if (engaged.length) return stop(way.reason);
    if (far < 12) bb.nav.moveToward(self, w, obj, { stopDist: 1.5 });
    return RUNNING;
  }
  if (humans.some((e) => e.hp <= 0.6 * e.stats.maxHp) || far > (candidate.tier === 'boss' ? 10 : 14))
    return stop('humans');
  if (vdist(self.pos, candidate.pos) > Math.max(16, candidate.aggroRadius + 3)) {
    if (far < 12) bb.nav.moveToward(self, w, candidate.pos, { stopDist: Math.max(16, candidate.aggroRadius + 3) });
    return RUNNING;
  }
  const behind = run.elapsed / run.timeLimit - run.forces / Math.max(1, run.forcesRequired) > 0.1;
  const waiting =
    w.party(true).some((m) => m.downed || (m.role === 'healer' && m.resource < 0.35 * m.stats.maxResource)) ||
    (candidate.tier === 'elite' &&
      !bb.kit.defensives.some((k) =>
        self.abilities.some((a) => a.def.id === k.id && (a.charges > 0 || a.cooldownLeft <= 4)),
      ));
  if (!behind && waiting) {
    if (bb.waitPack !== candidate.id) {
      bb.waitPack = candidate.id;
      bb.waitStarted = bb.now;
    }
    if (bb.now - bb.waitStarted < 6) {
      way.reason = 'waiting';
      return RUNNING;
    }
  }
  const id = candidate.tier === 'boss' ? 'ai.point.boss' : 'ai.point';
  if (way.candidate !== candidate.id || way.pointUntil === 0) {
    if (
      w.tryUseAbility(self, id, {
        point: candidate.pos,
        yaw: Math.atan2(candidate.pos.x - self.pos.x, candidate.pos.z - self.pos.z),
      })
    ) {
      way.candidate = candidate.id;
      way.pointUntil = bb.now + (id.endsWith('.boss') ? 1.2 : 0.8);
      way.reason = 'point';
    }
    return RUNNING;
  }
  if (bb.now < way.pointUntil || self.action?.abilityId === id) return RUNNING;
  if (s.releasedPointAt + 1e-6 < way.pointUntil) {
    way.pointUntil = 0;
    way.reason = 'point-interrupted';
    return RUNNING;
  }
  if (!w.lineOfSight(self.pos, candidate.pos)) return stop('sight');
  const pull = [...bb.kit.taunts, ...bb.kit.mobility, ...bb.kit.damage, ...(bb.kit.basic ? [bb.kit.basic] : [])].find(
    (k) => !k.ult && k.reach + candidate.radius >= vdist(self.pos, candidate!.pos) && w.canUse(self, k.id) === 'ok',
  );
  if (
    pull &&
    w.tryUseAbility(self, pull.id, {
      targetId: candidate.id,
      point: candidate.pos,
      yaw: Math.atan2(candidate.pos.x - self.pos.x, candidate.pos.z - self.pos.z),
    })
  ) {
    w.alertPack(candidate, self.id);
    way.gather = vlerp(candidate.pos, self.pos, Math.min(1, 5 / Math.max(1, vdist(candidate.pos, self.pos))));
    way.reason = 'pulled';
    way.pointUntil = 0;
  } else if (far < 12) bb.nav.moveToward(self, w, candidate.pos, { stopDist: 2 });
  return RUNNING;
}
