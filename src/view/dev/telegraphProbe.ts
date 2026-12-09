/** Tiny framebuffer readbacks of the shipped decal shader. Only the visual fixture imports this module. */
import * as THREE from 'three';
import { DecalPool, DK, DS } from '../decals';
import type { Verb } from '../cues';
import { DANGER_FILL, DANGER_RIM } from '../palette';

export function telegraphProbe(renderer: THREE.WebGLRenderer) {
  const n = 160,
    target = new THREE.WebGLRenderTarget(n, n),
    scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-4, 4, 4, -4, 0.1, 20);
  camera.position.set(0, 10, 0);
  camera.up.set(0, 0, -1);
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  const time = { value: 0 },
    pool = new DecalPool(scene, 1, time);
  const color = new THREE.Color(DANGER_FILL),
    rim = new THREE.Color(DANGER_RIM);
  const prev = renderer.getRenderTarget(),
    clear = renderer.getClearColor(new THREE.Color()),
    alpha = renderer.getClearAlpha(),
    auto = renderer.autoClear;
  const pix = new Uint8Array(n * n * 4);
  const draw = (kind: number, a: number, b: number, style: number, progress: number, verb: Verb = 'avoid', yaw = 0, pattern = 0) => {
    pool.begin();
    pool.next()!.look(style, color, rim, progress, 1, { verb, pattern }).shape(kind, 0, 0, yaw, a, b);
    pool.end();
    renderer.clear();
    renderer.render(scene, camera);
    renderer.readRenderTargetPixels(target, 0, 0, n, n, pix);
  };
  const read = (x: number, z: number, channel = 3) =>
    pix[4 * (Math.floor(((4 - z) * n) / 8) * n + Math.floor(((x + 4) * n) / 8)) + channel];
  const interior = () => {
    let sum = 0;
    for (let i = -19; i <= 19; i++) for (let j = -19; j <= 19; j++) sum += read(i * 0.05, j * 0.05);
    return sum;
  };
  // The fourth circular moment locates the four heads without depending on their absolute starting angle.
  const bearing = (t: number) => {
    time.value = t;
    draw(DK.circle, 2, 0, DS.target, 1);
    let x = 0,
      y = 0;
    for (let k = 0; k < 256; k++) {
      const a = (k * Math.PI) / 128;
      let weight = 0;
      for (const r of [1.9, 2.0, 2.1, 2.2]) weight += read(r * Math.sin(a), r * Math.cos(a));
      x += Math.cos(4 * a) * weight;
      y += Math.sin(4 * a) * weight;
    }
    return Math.atan2(y, x);
  };
  const delta = () => {
    const a = bearing(0),
      b = bearing(0.35);
    return Math.atan2(Math.sin(b - a), Math.cos(b - a)) / 4;
  };
  try {
    renderer.autoClear = true;
    renderer.setRenderTarget(target);
    renderer.setClearColor(0, 0);
    draw(DK.circle, 3, 0, DS.teleHostile, 0.18);
    const early = read(1.35, 0.44, 0);
    draw(DK.circle, 3, 0, DS.teleHostile, 0.82);
    const late = read(1.35, 0.44, 0);
    draw(DK.ring, 1.1, 3, DS.teleHostile, 0.85, 'gap');
    const ring = [read(0, 0), read(1.8, 0), read(3.8, 0)];
    draw(DK.line, 3, 1.4, DS.teleHostile, 0.85, 'avoid', Math.PI / 2);
    const lane = [read(1.6, 0), read(0, 2.2)];
    draw(DK.cone, 3, 80, DS.teleHostile, 0.85, 'frontal');
    const cone = [read(0, 1.6), read(0, -1.6)];
    draw(DK.circle, 3, 0, DS.teleHostile, 0.95, 'stack');
    const stack = read(0, 0);
    draw(DK.circle, 3, 0, DS.teleHostile, 0.79, 'spread');
    const spreadEarly = read(0, 0);
    draw(DK.circle, 3, 0, DS.teleHostile, 0.81, 'spread');
    const spreadLate = read(0, 0);
    const friendly = [null, 1, 0].map((priority) => {
      pool.setMasks(
        priority === null
          ? []
          : [{ shape: { kind: 'circle', radius: 4, pos: { x: 0, z: 0 }, yaw: 0 }, priority: priority as 0 | 1 }],
      );
      draw(DK.circle, 3, 0, DS.teleFriendly, 0.68);
      return interior();
    });
    pool.setMasks([]);
    draw(DK.circle, 2, 0, DS.hostileBase, 1, 'avoid', 0, 1);
    const arrowForward = [read(0,1.52),read(0,-1.52)];
    draw(DK.circle, 2, 0, DS.hostileBase, 1, 'avoid', Math.PI, 1);
    const arrowReversed = [read(0,1.52),read(0,-1.52)];
    draw(DK.ring, 1.1, 3, DS.placement, 1);
    const placementHole = read(0,0);
    const placementRim = Math.max(...[2.90,2.95,2.98].map(r=>read(r,0)));
    const placementOutside = read(3.4,0);
    pool.setMasks([{shape:{kind:'circle',pos:{x:0,z:0},yaw:0,radius:4},priority:0}]);
    draw(DK.ring, 1.1, 3, DS.placement, 1);
    const contestedRim = Math.max(...[2.90,2.95,2.98].map(r=>read(r,0)));
    pool.setMasks([]);
    const rotation = delta();
    pool.reduceMotion = true;
    const reducedRotation = delta();
    return { early, late, ring, lane, cone, stack, spreadEarly, spreadLate, friendly, rotation, reducedRotation,
      placementHole, placementRim, placementOutside, contestedRim, arrowForward, arrowReversed };
  } finally {
    renderer.setRenderTarget(prev);
    renderer.setClearColor(clear, alpha);
    renderer.autoClear = auto;
    pool.dispose();
    target.dispose();
  }
}
