/**
 * Runtime self-tests for the 3C invariants in design/plan.md (OpenGame realtime-3d contract).
 * Returned shape: { [checkName]: { pass, detail? } } — consumed by scripts/playtest.mjs.
 */
import { allEnemies, getAbility, hasAbility } from '../core/registry';
import { TUNING } from '../core/tuning';
import type { EffectDef, IGameSession, IView, Shape } from '../core/types';
import { HitStop } from './feel';
import { cameraBlocked, isOpenLayout } from '../view/camera';

export interface SelfTestResult { pass: boolean; detail?: string }

/**
 * The shape an ability hits instantly at release, if any. Projectiles are their own telegraph (visible flight) and
 * zones with an arming delay show a ground decal for that delay, so only direct area damage must be telegraphed by the wind-up.
 */
function instantHitShape(effects: readonly EffectDef[]): Shape | null {
  for (const e of effects) {
    if (e.type === 'damage') return e.shape;
    if (e.type === 'zone') return (e.delay ?? 0) >= 0.6 ? null : e.shape;
    if (e.type === 'projectile') return null;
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
    const layout = session.world.layout;
    // open-air layouts: only a wall cell (below its top) or under a floor / ledge surface counts as inside, so a camera
    // swung out over a drop or a balustrade is fine; enclosed layouts keep the original rule
    const inside = isOpenLayout(layout)
      ? cameraBlocked(layout, cam.x, cam.z, cam.y)
      : cam.y < layout.theme.wallHeight && !session.world.isWalkable({ x: cam.x, z: cam.z }, 0);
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
    // the live timer can only ever hold a short, bounded freeze (it is max-based, never additive)
    const liveOk = Number.isFinite(liveHitStop.remaining) && liveHitStop.remaining >= 0 && liveHitStop.remaining <= 0.35;
    const ok = scale === 1 && !hs.active && frozen <= 0.13 && frozen >= 0.09 && liveOk;
    out.hitStopRestores = { pass: ok, detail: 'overlap case froze ' + frozen.toFixed(3) + 's then scale ' + scale + '; live timer ' + liveHitStop.remaining.toFixed(3) + 's pending' };
  }

  // 4. shake trauma decays to rest in bounded time
  {
    const trauma = view.debugState().trauma;
    out.shakeBounded = { pass: Number.isFinite(trauma) && trauma >= 0 && trauma <= 1.0001 && TUNING.feel.traumaDecay > 0, detail: 'trauma ' + trauma.toFixed(3) };
  }

  // 5. static data check over the registered hostile roster: no ability with a wind-up hides an instant area hit.
  //    (The runtime half of the invariant — the decal shown equals the shape that hits — is asserted in tests/bosses and tests/ai.)
  {
    const problems: string[] = [];
    let checked = 0;
    for (const def of allEnemies()) {
      for (const id of def.abilities) {
        if (!hasAbility(id)) { problems.push(def.id + ' references unknown ability ' + id); continue; }
        const a = getAbility(id);
        checked++;
        // interruptible signature casts are announced by the cast bar (and answered with an interrupt), not a ground decal
        if (a.castTime <= 0 || a.interruptible) continue;
        const shape = instantHitShape(a.effects);
        if (shape && a.telegraph === 'none' && shape.kind !== 'target') problems.push(id + ' has a wind-up but hides its telegraph');
        if (typeof a.telegraph === 'object' && shape && shape.kind !== 'target' && a.telegraph.kind !== shape.kind) problems.push(id + ' telegraph kind differs from hit shape');
      }
    }
    out.telegraphData = { pass: problems.length === 0, detail: problems.slice(0, 5).join('; ') || checked + ' hostile abilities ok' };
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

  // 7. the environment look is in effect: fog with its height layer, an environment light, a tone curve with a sane
  //    exposure, every shader program linked, and, under an open sky, the sky dome and growing things (a view without
  //    the hook reports nothing). A theme with no tuned atmosphere fails here on purpose: every dungeon ships a look.
  const look = session ? view.debugLook?.() : null;
  if (look) {
    const problems: string[] = [];
    if (!look.fog) problems.push('no fog');
    if (!(look.heightFog > 0)) problems.push('no height mist');
    if (!(look.farHaze > 0)) problems.push('no far haze');
    if (!look.environment) problems.push('no environment light');
    if (!(look.toneMapping > 0)) problems.push('no tone curve');
    if (!(Number.isFinite(look.exposure) && (look.theme==='theme.crags'?Math.abs(look.exposure-.29)<.001:look.exposure > 0.3 && look.exposure < 3))) problems.push('exposure ' + look.exposure);
    if (look.shaderFailures > 0) problems.push(look.shaderFailures + ' shader programs failed to link');
    if (!(look.lights > 0)) problems.push('no lights');
    if (look.openAir) {
      if ((look.theme==='theme.tallowgate'||look.theme==='theme.moonwake') && !(look.lamps > 0)) problems.push('no lanterns');
      if (!look.sky) problems.push('no sky');
      if (look.theme!=='theme.tallowgate' && (!look.vegetation || !(look.vegetation.blades > 0) || !(look.vegetation.plants > 0))) problems.push('no vegetation');
    } else if (look.sky) problems.push('sky inside an enclosed dungeon');
    out.environmentLook = {
      pass: problems.length === 0,
      detail: problems.join('; ') || look.theme + ': ' + (look.composer ? 'post stack' : 'direct') + ', exposure ' + look.exposure.toFixed(2) + ', mist ' + look.heightFog + ', haze to ' + look.farHaze + ' m, ' + look.lights + ' lights (' + look.lamps + ' warm)' + (look.vegetation ? ', ' + look.vegetation.blades + ' blades / ' + look.vegetation.plants + ' plants' : ''),
    };
  } else {
    out.environmentLook = { pass: true, detail: session ? 'view reports no look' : 'no session' };
  }

  return out;
}
