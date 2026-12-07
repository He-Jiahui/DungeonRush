/**
 * Lazy Rapier compat loader (same engine @react-three/rapier wraps).
 * Ext clone: /Volumes/Ext/worktrees/_ref/pmndrs__react-three-rapier (MIT).
 * npm: @dimforge/rapier3d-compat@0.19.2 — WASM init only; do not replace sim collision yet.
 */
import type RAPIER from '@dimforge/rapier3d-compat';

let ready: Promise<typeof RAPIER> | null = null;

export function loadRapier(): Promise<typeof RAPIER> {
  if (!ready) {
    ready = import('@dimforge/rapier3d-compat').then(async (mod) => {
      const R = (mod.default ?? mod) as typeof RAPIER & { init?: () => Promise<void> };
      if (typeof R.init === 'function') await R.init();
      return R as typeof RAPIER;
    });
  }
  return ready;
}

/** Smoke: build a tiny world and drop one dynamic cuboid. */
export async function rapierSmoke(): Promise<{ ok: true; y: number }> {
  const R = await loadRapier();
  const world = new R.World({ x: 0, y: -9.81, z: 0 });
  const body = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(0, 2, 0));
  world.createCollider(R.ColliderDesc.cuboid(0.25, 0.25, 0.25), body);
  for (let i = 0; i < 30; i++) world.step();
  const y = body.translation().y;
  world.free();
  return { ok: true, y };
}
