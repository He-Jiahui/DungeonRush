// Isolated GPU witness. Uses production lamp meshes/shaders and the near-camera particle governor.
import * as THREE from 'three';
import { buildGlare, buildCones, buildShafts } from '../lampfx';
import { Disposer } from '../util';
import { ParticleSystem, GLOW } from '../particles';
import { ClarityGovernor } from '../clarity';
export function coverageProbe(renderer: THREE.WebGLRenderer) {
  const size = [640, 360],
    d = new Disposer(),
    r = d.add(new THREE.WebGLRenderTarget(size[0], size[1])),
    scene = new THREE.Scene(),
    cam = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 100),
    now = { value: 0 };
  scene.background = new THREE.Color(0);
  const lamps = Array.from({ length: 8 }, (_, i) => ({
    x: ((i % 4) - 1.5) * 0.1,
    y: -0.6,
    z: -4,
    color: 0xffffff,
    strength: 4,
    size: 6,
    flicker: false,
    height: 3,
    radius: 2,
    dx: 0.15,
    dy: -1,
    dz: 0,
    length: 2,
    width: 3,
  }));
  const meshes = [buildGlare(lamps, now, d), buildCones(lamps, d), buildShafts(lamps, now, d)].filter((m) => !!m);
  const share = 0.012;
  for (const m of meshes) {
    (m.material as THREE.ShaderMaterial).uniforms.uCardShare.value = share / 24;
    scene.add(m);
  }
  const prev = renderer.getRenderTarget(),
    pixels = new Uint8Array(size[0] * size[1] * 4);
  renderer.setRenderTarget(r);
  renderer.render(scene, cam);
  renderer.readRenderTargetPixels(r, 0, 0, ...(size as [number, number]), pixels);
  const field = size[0] * Math.floor(0.6 * size[1]);
  let lit = 0;
  for (let i = 0; i < field; i++) if (pixels[i * 4] || pixels[i * 4 + 1] || pixels[i * 4 + 2]) lit++;
  renderer.setRenderTarget(prev);
  d.dispose();
  const particles = new ParticleSystem(1, true, now),
    gov = new ClarityGovernor();
  gov.attention.update(0.3, true, true);
  particles.emit(0, 0, -0.5, 0, 0, 0, new THREE.Color(1, 1, 1), GLOW);
  particles.limitCoverage(cam, gov);
  const nearVisible = particles.mesh.geometry.getAttribute('aVisible').getX(0);
  particles.dispose();
  return { lampInstances: 24, litPixels: lit, fieldPixels: field, share: lit / field, budget: share, nearVisible };
}
