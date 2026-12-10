import type { GlyphLayer } from './billboards';
import type { ClarityGovernor } from './clarity';
import { FRIENDLY_GOLD } from './palette';
import * as THREE from 'three';
import type { RunState, Vec2 } from '../core/types';
import { objectiveMaterial } from './vfx/objectiveMaterial';
import { Disposer } from './util';
/** Fixed pools: no scene-graph allocation on a tick, and no collider for any marker. */
export function beatMarkers(root: THREE.Group, d: Disposer, ground: (x: number, z: number) => number) {
  const disc = d.add(new THREE.CircleGeometry(1, 48));
  const rows = Array.from({ length: 20 }, () => {
    const mat = d.add(objectiveMaterial());
    const mark = new THREE.Mesh(disc, mat);
    mark.rotation.x = -Math.PI / 2;
    mark.renderOrder = 6;
    mark.visible = false;
    root.add(mark);
    return { mark, u: mat.uniforms };
  });
  const bar = d.add(new THREE.BoxGeometry(0.15, 0.07, 1)),
    ink = d.add(
      new THREE.MeshBasicMaterial({ color: FRIENDLY_GOLD, transparent: true, opacity: 0.8, depthWrite: false }),
    );
  const lines = Array.from({ length: 160 }, () => {
    const m = new THREE.Mesh(bar, ink);
    root.add(m);
    m.visible = false;
    return m;
  });
  let used = 0;
  function line(a: Vec2, b: Vec2, height = 0.18) {
    const m = lines[used];
    if (!m) return;
    used++;
    const x = (a.x + b.x) / 2,
      z = (a.z + b.z) / 2;
    m.position.set(x, ground(x, z) + height, z);
    m.scale.z = Math.hypot(b.x - a.x, b.z - a.z);
    m.rotation.y = Math.atan2(b.x - a.x, b.z - a.z);
    m.visible = true;
  }
  const gold = new THREE.Color(FRIENDLY_GOLD);
  return (s: RunState, focus: Vec2, glyphs: GlyphLayer, governor: ClarityGovernor) => {
    const b = s.beat;
    used = 0;
    rows.forEach(({ mark, u }, i) => {
      const a = b?.actors[i];
      mark.visible = !!(a && !a.done && !b?.grade && (b?.keystone !== 'sequence' || a.usable));
      if (!a || !mark.visible) return;
      const distance = Math.hypot(focus.x - a.x, focus.z - a.z);
      if (distance > 40 && a.kind !== 'watch') {
        mark.visible = false;
        return;
      }
      const y = a.y ?? ground(a.x, a.z);
      mark.position.set(a.x, y + 0.11, a.z);
      const r = a.radius ?? 2.2;
      mark.scale.setScalar(r);
      const overlap = governor.overlap(a, r + 1),
        gain = governor.attention.state === 'hush' ? 0.6 : 1;
      u.uAlpha.value = (a.cooldown ? 0.25 : a.kind === 'zone' ? 0.65 : 0.90) * gain;
      u.uFill.value = overlap === 0 ? 0 : overlap === 1 ? 0.5 : 1;
      u.uLit.value = a.lit || b?.cue === i ? 1 : 0;
      u.uArea.value = a.kind === 'zone' ? 1 : 0;
      if (a.kind !== 'watch') {
        const tile =
          b?.cue === i || a.lit
            ? 41
            : a.kind === 'item'
              ? 36
              : a.kind === 'works'
                ? 39
                : a.kind === 'captive' || a.kind === 'mover'
                  ? 38
                  : a.kind === 'zone'
                    ? 37
                    : a.progress
                      ? 40
                      : 29;
        glyphs.add(
          a.x,
          y + (b?.keystone === 'priority' ? 2.9 : a.fixtureKind ? 2.4 : 1.2),
          a.z,
          distance <= 12 ? 0.72 : distance * 0.008,
          distance <= 12 || b?.cue === i || a.lit ? tile : 7,
          gold,
          gain * (a.cooldown ? 0.4 : 0.9),
        );
      }
      if (distance > 12 && a.kind !== 'watch') {
        mark.visible = false;
        return;
      }
      let progress = a.progress;
      if (!progress && ['works', 'captive', 'mover'].includes(a.kind)) progress = a.meter / Math.max(100, a.meter);
      u.uProgress.value = Math.min(1, progress || 0);
      if (a.kind === 'watch') {
        mark.visible = false;
        let last: Vec2 | undefined;
        a.rays?.forEach((len, k) => {
          const angle = (a.yaw ?? 0) + ((k - 4) * Math.PI) / 24;
          const end = { x: a.x + Math.sin(angle) * len, z: a.z + Math.cos(angle) * len };
          line(a, end);
          if (last) line(last, end);
          last = end;
        });
      }
      if (a.work)
        for (let k = 0; k < Math.ceil(a.work); k++) {
          const t = (2 * Math.PI * k) / Math.ceil(a.work),
            x = Math.sin(t),
            z = Math.cos(t);
          line({ x: a.x + x * r, z: a.z + z * r }, { x: a.x + x * (r - 0.4), z: a.z + z * (r - 0.4) });
        }
    });
    if (b && !b.grade) {
      for (const t of b.tasks ?? []) {
        line(t.from, t.to);
        const p = t.from;
        line({ x: p.x - 0.34, z: p.z }, { x: p.x + 0.34, z: p.z }, 2.4);
      }
      b.path?.forEach((p, i) => {
        if (i) line(b.path![i - 1], p);
        else if (b.type === 'chase') for (const a of b.actors.filter((a) => !a.done)) line(a, p);
        else if (b.actors[0]) line(b.actors[0], p);
      });
      for (const p of b.scout ?? []) line({ x: p.x - 1, z: p.z }, { x: p.x + 1, z: p.z }, 1.8);
    }
    for (let i = used; i < lines.length && lines[i].visible; i++) lines[i].visible = false;
  };
}
