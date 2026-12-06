import * as THREE from 'three';
import type { PropDef, ThemeDef } from '../core/types';
import { PartSet } from './parts';
import { hash2, mixHex, scaleHex } from './util';

type Kind = PropDef['kind'];

/** unit-scale prop geometry per kind, coloured from the theme (original procedural shapes) */
export function buildProp(kind: Kind, t: ThemeDef): { body: THREE.BufferGeometry | null; glow: THREE.BufferGeometry | null } {
  const ps = new PartSet();
  const stone = mixHex(t.wall, 0xffffff, 0.08);
  const dark = scaleHex(t.wall, 0.6);
  const trim = t.trim;
  const accent = t.accent;
  const glow = t.glow;
  const H = t.wallHeight;
  switch (kind) {
    case 'pillar':
      ps.add(new THREE.BoxGeometry(1.15, 0.35, 1.15), trim, [0, 0.175, 0]);
      ps.add(new THREE.CylinderGeometry(0.42, 0.48, H - 0.7, 8), stone, [0, H / 2, 0]);
      ps.add(new THREE.BoxGeometry(1.1, 0.4, 1.1), trim, [0, H - 0.2, 0]);
      ps.add(new THREE.CylinderGeometry(0.5, 0.5, 0.08, 8), glow, [0, 1.6, 0], [0, 0, 0], [1, 1, 1], 1.4);
      break;
    case 'brazier':
      for (let k = 0; k < 3; k++) {
        const a = (k / 3) * Math.PI * 2;
        ps.add(new THREE.CylinderGeometry(0.04, 0.05, 0.95, 5), dark, [Math.sin(a) * 0.22, 0.45, Math.cos(a) * 0.22], [Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25]);
      }
      ps.add(new THREE.CylinderGeometry(0.42, 0.22, 0.3, 8), trim, [0, 1.0, 0]);
      ps.add(new THREE.TorusGeometry(0.42, 0.04, 4, 12), dark, [0, 1.15, 0], [Math.PI / 2, 0, 0]);
      ps.add(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 8), glow, [0, 1.12, 0], [0, 0, 0], [1, 1, 1], 2.4);
      ps.add(new THREE.ConeGeometry(0.26, 0.75, 6), mixHex(glow, 0xffe2a0, 0.4), [0, 1.5, 0], [0, 0, 0], [1, 1, 1], 3.2, 1);
      ps.add(new THREE.ConeGeometry(0.13, 0.5, 5), 0xfff2c8, [0.02, 1.42, 0.03], [0, 0.6, 0], [1, 1, 1], 3.6, 1);
      break;
    case 'crate':
      ps.add(new THREE.BoxGeometry(0.9, 0.9, 0.9), mixHex(trim, 0x6a4a2a, 0.6), [0, 0.45, 0]);
      for (const y of [0.12, 0.78]) ps.add(new THREE.BoxGeometry(0.94, 0.09, 0.94), dark, [0, y, 0]);
      ps.add(new THREE.BoxGeometry(0.08, 0.92, 0.94), dark, [0, 0.45, 0], [0, 0, 0.78]);
      break;
    case 'crystal':
      ps.add(new THREE.DodecahedronGeometry(0.45, 0), dark, [0, 0.15, 0], [0, 0, 0], [1.2, 0.5, 1.1]);
      for (let k = 0; k < 5; k++) {
        const a = k * 2.1 + 0.4;
        const h = 0.9 + hash2(k, 7) * 1.1;
        ps.add(new THREE.OctahedronGeometry(0.22, 0), accent, [Math.sin(a) * 0.22 * (k > 0 ? 1 : 0), h * 0.45, Math.cos(a) * 0.22 * (k > 0 ? 1 : 0)], [Math.sin(a) * 0.3, a, Math.cos(a) * 0.3], [0.7, h * 2.2, 0.7], 2.2);
      }
      break;
    case 'statue':
      ps.add(new THREE.BoxGeometry(1.2, 0.6, 1.2), trim, [0, 0.3, 0]);
      ps.add(new THREE.CylinderGeometry(0.3, 0.55, 1.6, 7), stone, [0, 1.4, 0]);
      ps.add(new THREE.ConeGeometry(0.42, 0.85, 7), stone, [0, 2.45, -0.04]);
      ps.add(new THREE.SphereGeometry(0.18, 7, 5), dark, [0, 2.3, 0.1]);
      ps.add(new THREE.BoxGeometry(0.16, 0.9, 0.16), stone, [-0.42, 1.65, 0.12], [-0.5, 0, 0.3]);
      ps.add(new THREE.BoxGeometry(0.16, 0.9, 0.16), stone, [0.42, 1.65, 0.12], [-0.5, 0, -0.3]);
      ps.add(new THREE.OctahedronGeometry(0.12, 0), glow, [0, 1.9, 0.48], [0, 0, 0], [1, 1.4, 1], 2.4);
      break;
    case 'rubble':
      for (let k = 0; k < 6; k++) {
        const r = 0.18 + hash2(k, 3) * 0.3;
        ps.add(new THREE.DodecahedronGeometry(r, 0), k % 2 ? stone : dark, [(hash2(k, 1) - 0.5) * 1.4, r * 0.5, (hash2(k, 2) - 0.5) * 1.4], [k, k * 0.7, 0], [1, 0.6, 1]);
      }
      break;
    case 'banner':
      ps.add(new THREE.CylinderGeometry(0.05, 0.06, 3.2, 6), dark, [0, 1.6, 0]);
      ps.add(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 5), dark, [0, 3.05, 0.05], [0, 0, Math.PI / 2]);
      ps.add(new THREE.BoxGeometry(0.95, 1.7, 0.03), accent, [0, 2.15, 0.08]);
      ps.add(new THREE.ConeGeometry(0.48, 0.3, 3), accent, [0, 1.2, 0.08], [Math.PI, Math.PI / 6, 0], [1, 1, 0.06]);
      ps.add(new THREE.OctahedronGeometry(0.16, 0), glow, [0, 2.3, 0.11], [0, 0, 0], [1, 1.3, 0.2], 2.2);
      break;
    case 'chest':
      ps.add(new THREE.BoxGeometry(0.95, 0.5, 0.62), mixHex(trim, 0x5a3a1e, 0.55), [0, 0.25, 0]);
      ps.add(new THREE.CylinderGeometry(0.31, 0.31, 0.95, 8, 1, false, 0, Math.PI), mixHex(trim, 0x5a3a1e, 0.45), [0, 0.5, 0], [0, 0, Math.PI / 2]);
      for (const x of [-0.32, 0.32]) ps.add(new THREE.BoxGeometry(0.08, 0.82, 0.66), 0xc89a3a, [x, 0.41, 0]);
      ps.add(new THREE.BoxGeometry(0.14, 0.16, 0.05), glow, [0, 0.5, 0.33], [0, 0, 0], [1, 1, 1], 2.4);
      break;
    case 'altar':
      ps.add(new THREE.BoxGeometry(1.8, 0.85, 1.1), stone, [0, 0.425, 0]);
      ps.add(new THREE.BoxGeometry(2.0, 0.14, 1.3), trim, [0, 0.92, 0]);
      ps.add(new THREE.CylinderGeometry(0.4, 0.4, 0.02, 6), glow, [0, 1.0, 0], [0, 0, 0], [1, 1, 1], 2.6);
      ps.add(new THREE.OctahedronGeometry(0.16, 0), glow, [0, 1.35, 0], [0, 0, 0], [1, 1.6, 1], 3, 1);
      break;
    case 'stalagmite':
      ps.add(new THREE.ConeGeometry(0.45, 2.2, 6), stone, [0, 1.1, 0]);
      ps.add(new THREE.ConeGeometry(0.28, 1.3, 5), dark, [0.38, 0.65, 0.12], [0, 0, -0.15]);
      ps.add(new THREE.ConeGeometry(0.2, 0.8, 5), stone, [-0.3, 0.4, -0.2], [0.1, 0, 0.2]);
      break;
    case 'chain': {
      const top = H + 0.2;
      for (let k = 0; k < 9; k++) ps.add(new THREE.TorusGeometry(0.09, 0.025, 4, 8), dark, [0, top - 0.17 * k, 0], [0, k % 2 ? Math.PI / 2 : 0, 0]);
      ps.add(new THREE.TorusGeometry(0.16, 0.035, 4, 10, Math.PI * 1.4), trim, [0, top - 1.62, 0], [0, 0, Math.PI * 0.8]);
      break;
    }
    case 'bones':
      for (let k = 0; k < 5; k++) ps.add(new THREE.CylinderGeometry(0.035, 0.03, 0.45, 5), 0xd8cfb8, [(hash2(k, 9) - 0.5) * 0.9, 0.04, (hash2(k, 8) - 0.5) * 0.9], [Math.PI / 2, k * 1.3, 0]);
      ps.add(new THREE.SphereGeometry(0.13, 7, 5), 0xe2d9c2, [0.1, 0.1, 0.05]);
      break;
  }
  return ps.build();
}
