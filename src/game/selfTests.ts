/**
 * Runtime self-tests for the 3C invariants in design/plan.md (OpenGame realtime-3d contract).
 * Returned shape: { [checkName]: { pass, detail? } } — consumed by scripts/playtest.mjs.
 */
import { allEnemies, getAbility, hasAbility } from '../core/registry';
import { TUNING } from '../core/tuning';
import type { EffectDef, IGameSession, IView, Shape } from '../core/types';
import { HitStop } from './feel';

export interface SelfTestResult { pass: boolean; detail?: string }

function firstDamageShape(effects: readonly EffectDef[]): Shape | null {
  for (const e of effects) {
    if (e.type === 'damage') return e.shape;
    if (e.type === 'zone') return e.shape;
    if (e.type === 'projectile') return { kind: 'line', length: e.range, width: e.radius * 2 };
  }
  return null;
}

export function runSelfTests(session: IGameSession | null, view: IView, liveHitStop: HitStop): Record<string, SelfTestResult> {
  const out: Record<string, SelfTestResult> = {};

  // 1. finite, in-bounds entities
  if (session) {
    const bad: string[] = [];
    for (const e of session.world.entities) {
      const finite = Number.isFinite(e.pos.x) && Number.isFinite(e.pos.z) && Number.isFinite(e.vel.x) && Number.isFinite(e.vel.z) && Number.isFinite(e.hp);
      if (!finite) bad.push(e.name + '#' + e.id + ' non-finite');
      else if (e.alive && !e.dashing && !session.world.isWalkable(e.pos, 0.05)) bad.push(e.name + '#' + e.id + ' inside solid');
    }
    out.entitiesFiniteAndWalkable = { pass: bad.length === 0, detail: bad.slice(0, 5).join('; ') || session.world.entities.length + ' entities ok' };
  } else {
    out.entitiesFiniteAndWalkable = { pass: true, detail: 'no session' };
  }

  // 2. camera never inside a solid cell
  if (session) {
    const cam = view.debugState().camera;
    const finite = Number.isFinite(cam.x) && Number.isFinite(cam.y) && Number.isFinite(cam.z);
    const wallTop = session.world.layout.theme.wallHeight;
    const inside = cam.y < wallTop && !session.world.isWalkable({ x: cam.x, z: cam.z }, 0);
    out.cameraClear = { pass: finite && !inside, detail: 'camera ' + cam.x.toFixed(2) + ',' + cam.y.toFixed(2) + ',' + cam.z.toFixed(2) };
  } else {
    out.cameraClear = { pass: true, detail: 'no session' };
  }

  // 3. hit-stop always restores time scale (overlapping hits 30 ms apart)
  {
    const hs = new HitStop();
    hs.trigger(0.05);
    let scale = hs.update(0.03);
    hs.trigger(0.11);
    let t = 0;
    let frozen = 0;
    while (t < 0.5) {
      scale = hs.update(1 / 120);
      if (scale < 1) frozen += 1 / 120;
      t += 1 / 120;
    }
    const ok = scale === 1 && !hs.active && frozen <= 0.13 && frozen >= 0.09;
    out.hitStopRestores = { pass: ok, detail: 'frozen ' + frozen.toFixed(3) + 's, final scale ' + scale + ', live active=' + liveHitStop.active };
  }

  // 4. shake trauma decays to rest in bounded time
  {
    const trauma = view.debugState().trauma;
    out.shakeBounded = { pass: Number.isFinite(trauma) && trauma >= 0 && trauma <= 1.0001 && TUNING.feel.traumaDecay > 0, detail: 'trauma ' + trauma.toFixed(3) };
  }

  // 5. telegraph honesty + fairness over the registered hostile roster
  {
    const problems: string[] = [];
    let checked = 0;
    for (const def of allEnemies()) {
      for (const id of def.abilities) {
        if (!hasAbility(id)) { problems.push(def.id + ' references unknown ability ' + id); continue; }
        const a = getAbility(id);
        checked++;
        if (a.castTime <= 0) continue;
        const shape = firstDamageShape(a.effects);
        if (shape && a.telegraph === 'none' && shape.kind !== 'target') problems.push(id + ' has a wind-up but hides its telegraph');
        if (typeof a.telegraph === 'object' && shape && shape.kind !== 'target' && a.telegraph.kind !== shape.kind) problems.push(id + ' telegraph kind differs from hit shape');
      }
    }
    out.telegraphHonesty = { pass: problems.length === 0, detail: problems.slice(0, 5).join('; ') || checked + ' hostile abilities ok' };
  }

  // 6. run state is sane and leavable
  if (session) {
    const r = session.run;
    const remaining = r.timeLimit - r.elapsed - r.penalty;
    const ok = ['intro', 'active', 'complete', 'failed'].includes(r.phase) && Number.isFinite(remaining) && r.deaths >= 0 && r.forces >= 0 && r.roomIndex >= 0 && r.roomIndex < r.rooms.length;
    out.runStateSane = { pass: ok, detail: r.phase + ' room ' + r.roomIndex + '/' + r.rooms.length + ' remaining ' + remaining.toFixed(1) + 's' };
  } else {
    out.runStateSane = { pass: true, detail: 'hub' };
  }

  return out;
}
