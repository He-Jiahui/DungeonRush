import * as THREE from 'three';
import type { PropDef, ThemeDef } from '../core/types';
import { PartSet } from './parts';
import { hash2, mixHex, scaleHex } from './util';

type Kind = PropDef['kind'];

/** per-placement size hints for the citadel set: the room's wall height and an arch's clear span */
export interface PropFit {
  height?: number;
  span?: number;
}

/**
 * Voussoirs of a pointed arch in the local XY plane (z = depth), springing at y = spring from x = ±span/2.
 * Each half is an arc of radius 0.8·span centred inside the opening, so the crown is a little below an equilateral
 * arch: tall enough to walk under, not a spike.
 */
export function addPointedArch(ps: PartSet, span: number, spring: number, ring: number, depth: number, hex: number, segs = 7): number {
  const R = span * 0.8;
  const off = R - span / 2;
  const crownAng = Math.acos(off / R);
  for (const side of [-1, 1]) {
    const cx = -side * off;
    for (let k = 0; k < segs; k++) {
      const a0 = (k / segs) * crownAng;
      const a1 = ((k + 1) / segs) * crownAng;
      const am = (a0 + a1) / 2;
      const rm = R + ring / 2;
      const x = cx + side * Math.cos(am) * rm;
      const y = spring + Math.sin(am) * rm;
      const len = 2 * rm * Math.sin((a1 - a0) / 2) + 0.04;
      ps.add(new THREE.BoxGeometry(len, ring, depth), hex, [x, y, 0], [0, 0, side * (am + Math.PI / 2) - (side > 0 ? Math.PI : 0)]);
    }
  }
  return spring + Math.sqrt(R * R - off * off) + ring;
}

/** the citadel's pale ashlar: the theme's stone pulled toward a cool moonlit grey */
export function citadelStone(t: ThemeDef): number {
  return mixHex(t.wall, 0xc6d0de, 0.45);
}

/** unit-scale prop geometry per kind, coloured from the theme (original procedural shapes) */
export function buildProp(kind: Kind, t: ThemeDef, fit: PropFit = {}): { body: THREE.BufferGeometry | null; glow: THREE.BufferGeometry | null } {
  const ps = new PartSet();
  // the citadel reads as pale ashlar under moonlight: its stone is pulled toward a cool grey so lamps can warm it locally
  const cool = t.style === 'citadel';
  const stone = cool ? citadelStone(t) : mixHex(t.wall, 0xffffff, 0.08);
  const dark = cool ? scaleHex(stone, 0.62) : scaleHex(t.wall, 0.6);
  /** pale dressed stone of the citadel set (columns, arches, statues) */
  const paleOf = (k: number): number => mixHex(stone, 0xffffff, k);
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
    case 'column': {
      // shaft to the room's wall height: square plinth, torus base, slim shaft with entasis, capital and abacus
      const CH = Math.max(4, fit.height ?? H);
      const pale = paleOf(0.14);
      // plinth matches the sim footprint (radius 0.9)
      ps.add(new THREE.CylinderGeometry(0.88, 0.9, 0.5, 8), dark, [0, 0.25, 0], [0, Math.PI / 8, 0]);
      ps.add(new THREE.CylinderGeometry(0.66, 0.72, 0.3, 12), pale, [0, 0.65, 0]);
      ps.add(new THREE.TorusGeometry(0.58, 0.1, 5, 14), pale, [0, 0.82, 0], [Math.PI / 2, 0, 0]);
      const shaft = CH - 2.3;
      ps.add(new THREE.CylinderGeometry(0.46, 0.54, shaft, 12, 3), pale, [0, 0.9 + shaft / 2, 0]);
      ps.add(new THREE.TorusGeometry(0.5, 0.06, 4, 14), mixHex(trim, 0x5f9a8a, 0.4), [0, 0.9 + shaft - 0.2, 0], [Math.PI / 2, 0, 0]);
      ps.add(new THREE.CylinderGeometry(0.85, 0.5, 0.8, 12), pale, [0, CH - 1.0, 0]);
      ps.add(new THREE.BoxGeometry(1.8, 0.4, 1.8), stone, [0, CH - 0.4, 0]);
      break;
    }
    case 'arch': {
      // free-standing gothic arch rib: two piers with bases and capitals carrying a pointed arch
      const span = Math.max(2, fit.span ?? 6);
      const AH = Math.max(5, fit.height ?? H);
      const pale = paleOf(0.12);
      const rise = span * 0.74;
      const spring = Math.max(3, AH * 1.02 - rise);
      for (const sx of [-1, 1]) {
        const x = sx * (span / 2 + 0.5);
        ps.add(new THREE.BoxGeometry(1.4, 0.5, 1.4), dark, [x, 0.25, 0]);
        ps.add(new THREE.BoxGeometry(1.0, spring - 0.9, 1.0), pale, [x, 0.5 + (spring - 0.9) / 2, 0]);
        // clustered shafts on the pier faces
        for (const sz of [-1, 1]) ps.add(new THREE.CylinderGeometry(0.16, 0.16, spring - 0.9, 6), stone, [x, 0.5 + (spring - 0.9) / 2, sz * 0.52]);
        ps.add(new THREE.BoxGeometry(1.3, 0.4, 1.3), stone, [x, spring - 0.2, 0]);
        ps.add(new THREE.ConeGeometry(0.28, 1.1, 4), stone, [x, spring + rise * 0.55, 0], [0, Math.PI / 4, 0]);
      }
      const crown = addPointedArch(ps, span + 1.0, spring, 0.7, 0.95, pale, 8);
      // hood mould riding over the ring, and a copper keystone
      addPointedArch(ps, span + 2.5, spring - 0.1, 0.2, 1.15, scaleHex(pale, 0.9), 8);
      ps.add(new THREE.BoxGeometry(0.6, 1.0, 1.25), mixHex(trim, 0x5f9a8a, 0.45), [0, crown - 0.3, 0]);
      break;
    }
    case 'colossus': {
      // a hooded warden-saint 11 m tall, both hands on the pommel of a sword planted point-down before it. The figure
      // is plain moonlit stone; only its eyes, a thin halo and a ring of votive flames on the plinth glow (bright
      // accents that stay under the bloom threshold, so the silhouette is never lost in a white-out)
      const pale = paleOf(0.16);
      const robe = mixHex(stone, 0x8a96a6, 0.2);
      const fold = scaleHex(robe, 0.82);
      const copper = mixHex(trim, 0x5f9a8a, 0.4);
      // stepped octagonal plinth on the sim footprint (radius 2.6)
      ps.add(new THREE.CylinderGeometry(2.5, 2.6, 0.8, 8), dark, [0, 0.4, 0], [0, Math.PI / 8, 0]);
      ps.add(new THREE.CylinderGeometry(2.15, 2.25, 1.2, 8), stone, [0, 1.4, 0], [0, Math.PI / 8, 0]);
      ps.add(new THREE.CylinderGeometry(2.25, 2.25, 0.2, 8), copper, [0, 2.05, 0], [0, Math.PI / 8, 0]);
      ps.add(new THREE.CylinderGeometry(2.32, 2.32, 0.12, 8), scaleHex(stone, 0.9), [0, 0.86, 0], [0, Math.PI / 8, 0]);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        ps.add(new THREE.CylinderGeometry(0.09, 0.1, 0.22, 6), 0xd8d0bc, [Math.sin(a) * 2.38, 0.97, Math.cos(a) * 2.38]);
        ps.add(new THREE.ConeGeometry(0.06, 0.2, 5), 0xffb860, [Math.sin(a) * 2.38, 1.18, Math.cos(a) * 2.38], [0, 0, 0], [1, 1, 1], 1.5, 1);
      }
      // skirt with deep folds, belted torso, a mantle falling from the shoulders behind
      ps.add(new THREE.CylinderGeometry(1.2, 1.85, 5.0, 12), robe, [0, 4.6, 0]);
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2 + 0.2;
        ps.add(new THREE.BoxGeometry(0.34, 4.8, 0.42), k % 2 ? fold : scaleHex(robe, 0.92), [Math.sin(a) * 1.5, 4.5, Math.cos(a) * 1.5], [0, a, Math.sin(a) * 0.1]);
      }
      ps.add(new THREE.CylinderGeometry(1.32, 1.32, 0.3, 12), copper, [0, 7.05, 0]);
      ps.add(new THREE.CylinderGeometry(1.5, 1.22, 2.4, 12), robe, [0, 8.3, 0]);
      ps.add(new THREE.CylinderGeometry(1.95, 1.75, 6.4, 10, 1, false, Math.PI * 0.6, Math.PI * 0.8), fold, [0, 6.4, -0.25]);
      for (const sx of [-1, 1]) {
        ps.add(new THREE.SphereGeometry(0.85, 8, 6), pale, [sx * 1.4, 9.2, -0.05], [0, 0, 0], [1, 0.72, 1]);
        // upper arm down the side, forearm forward to the pommel
        ps.add(new THREE.CylinderGeometry(0.44, 0.4, 2.0, 8), robe, [sx * 1.6, 8.2, 0.15], [0.15, 0, sx * 0.12]);
        ps.add(new THREE.CylinderGeometry(0.38, 0.32, 1.8, 8), robe, [sx * 0.85, 7.55, 0.85], [1.15, 0, -sx * 0.65]);
        ps.add(new THREE.SphereGeometry(0.34, 7, 5), pale, [sx * 0.24, 7.45, 1.38]);
      }
      // hood: a peaked cowl over a shadowed face with two small pale eyes
      ps.add(new THREE.SphereGeometry(1.0, 10, 8), robe, [0, 9.9, 0], [0, 0, 0], [1, 1.05, 1.05]);
      ps.add(new THREE.ConeGeometry(1.05, 2.1, 10), robe, [0, 11.0, -0.25], [-0.25, 0, 0]);
      ps.add(new THREE.TorusGeometry(0.78, 0.17, 6, 14, Math.PI * 1.25), fold, [0, 9.85, 0.62], [0.12, 0, -Math.PI * 0.125]);
      ps.add(new THREE.SphereGeometry(0.64, 9, 7), 0x101318, [0, 9.75, 0.52], [0, 0, 0], [1, 1.1, 0.72]);
      for (const sx of [-1, 1]) ps.add(new THREE.OctahedronGeometry(0.075, 0), mixHex(glow, 0xe8fff8, 0.3), [sx * 0.2, 9.85, 0.98], [0, 0, 0], [1.5, 0.6, 1], 1.5);
      // the sword: pommel at the hands, guard, blade to the plinth
      ps.add(new THREE.SphereGeometry(0.26, 7, 5), copper, [0, 7.85, 1.42]);
      ps.add(new THREE.CylinderGeometry(0.12, 0.12, 1.1, 6), dark, [0, 7.05, 1.45]);
      ps.add(new THREE.BoxGeometry(2.3, 0.28, 0.34), copper, [0, 6.4, 1.45]);
      for (const sx of [-1, 1]) ps.add(new THREE.ConeGeometry(0.18, 0.45, 4), copper, [sx * 1.3, 6.4, 1.45], [0, 0, -sx * Math.PI / 2]);
      ps.add(new THREE.BoxGeometry(0.66, 4.0, 0.16), pale, [0, 4.25, 1.52]);
      ps.add(new THREE.BoxGeometry(0.1, 3.8, 0.2), scaleHex(pale, 0.8), [0, 4.3, 1.52]);
      ps.add(new THREE.ConeGeometry(0.33, 0.55, 4), pale, [0, 2.0, 1.52], [Math.PI, Math.PI / 4, 0], [1, 1, 0.3]);
      // a thin moon-silver halo ring behind the head
      ps.add(new THREE.TorusGeometry(1.55, 0.05, 4, 40), mixHex(glow, 0xe8f2ff, 0.55), [0, 10.3, -1.05], [0, 0, 0], [1, 1, 1], 1.2);
      break;
    }
    case 'tree': {
      // a gnarled trunk in a stone ring, forking into limbs that reach up into the crown. The crown itself (leaf-cluster
      // cards, sway, moonlit top and dark underside) is drawn by the vegetation view; the prop keeps a few dark inner
      // masses so the heart of the crown reads deep between the cards and the tree still casts a crown-shaped shadow
      const bark = 0x5a524b;
      const barkLit = 0x6f665c;
      const core = 0x1f3631;
      ps.add(new THREE.CylinderGeometry(1.0, 1.1, 0.5, 10, 1, true), stone, [0, 0.25, 0]);
      ps.add(new THREE.TorusGeometry(1.0, 0.12, 4, 16), stone, [0, 0.5, 0], [Math.PI / 2, 0, 0]);
      ps.add(new THREE.CylinderGeometry(0.95, 0.95, 0.05, 10), 0x2a3326, [0, 0.42, 0]);
      // bole: two tapering drums that meet without a step, leaning a little
      ps.add(new THREE.CylinderGeometry(0.33, 0.5, 2.3, 9), bark, [0.04, 1.6, 0], [0, 0, -0.035]);
      ps.add(new THREE.CylinderGeometry(0.23, 0.34, 1.5, 8), barkLit, [0.12, 3.45, 0.02], [0.05, 0, -0.07]);
      // limbs: forks from the top of the bole out and up into the crown's clumps, each with a lighter twig at its end
      const limbs: [number, number, number][] = [[0.3, 1.9, 1.15], [2.1, 1.8, 1.0], [3.9, 2.0, 1.25], [5.2, 1.5, 0.85], [1.2, 1.2, 1.55], [4.6, 0.9, 1.6]];
      for (let k = 0; k < limbs.length; k++) {
        const [a, reach, lift] = limbs[k];
        const x0 = 0.2;
        const y0 = 3.4 + (k % 3) * 0.25;
        const x1 = Math.cos(a) * reach;
        const z1 = Math.sin(a) * reach;
        const y1 = y0 + lift + 0.6;
        const len = Math.hypot(x1 - x0, y1 - y0, z1);
        const mx = (x0 + x1) / 2;
        const my = (y0 + y1) / 2;
        const mz = z1 / 2;
        // a Y-up cylinder tipped onto the segment: pitch about the axis perpendicular to it
        const yaw = Math.atan2(x1 - x0, z1);
        const tilt = Math.acos(Math.min(1, (y1 - y0) / len));
        const g = new THREE.CylinderGeometry(0.07, 0.17, len, 5);
        g.rotateX(tilt);
        g.rotateY(yaw);
        ps.add(g, k % 2 ? bark : barkLit, [mx, my, mz]);
        const t2 = new THREE.CylinderGeometry(0.03, 0.07, 1.0, 4);
        t2.rotateX(0.5 + hash2(k, 12) * 0.4);
        t2.rotateY(yaw + 0.6 * (k % 2 ? 1 : -1));
        ps.add(t2, barkLit, [x1 + Math.sin(yaw) * 0.3, y1 + 0.35, z1 + Math.cos(yaw) * 0.3]);
      }
      for (let k = 0; k < 4; k++) {
        const a = k * 1.7;
        ps.add(new THREE.CylinderGeometry(0.06, 0.16, 0.85, 5), bark, [Math.sin(a) * 0.5, 0.5, Math.cos(a) * 0.5], [Math.cos(a) * 1.1, 0, -Math.sin(a) * 1.1]);
      }
      // dark inner crown masses (well inside the leaf shell)
      for (let k = 0; k < 6; k++) {
        const a = k * 2.399 + 0.6;
        const r = k === 0 ? 0 : 1.2 + hash2(k, 13) * 0.4;
        ps.add(new THREE.IcosahedronGeometry(k === 0 ? 1.2 : 0.95, 0), scaleHex(core, 0.9 + hash2(k, 14) * 0.25), [Math.cos(a) * r, k === 0 ? 5.7 : 5.0 + hash2(k, 15) * 0.6, Math.sin(a) * r], [k, k * 0.7, 0], [1, 0.75, 1]);
      }
      break;
    }
    case 'fountain': {
      // broad octagonal basin with a glowing moonwell surface, a pedestal and an upper bowl
      const pale = paleOf(0.12);
      // basin on the sim footprint (radius 2.6)
      ps.add(new THREE.CylinderGeometry(2.5, 2.6, 0.35, 8), dark, [0, 0.175, 0]);
      ps.add(new THREE.CylinderGeometry(2.3, 2.4, 0.85, 8, 1, true), pale, [0, 0.6, 0]);
      ps.add(new THREE.TorusGeometry(2.35, 0.2, 4, 8), stone, [0, 1.05, 0], [Math.PI / 2, 0, Math.PI / 8]);
      ps.add(new THREE.CylinderGeometry(2.2, 2.2, 0.04, 8), mixHex(glow, 0xdaf6ff, 0.3), [0, 0.8, 0], [0, 0, 0], [1, 1, 1], 0.95);
      ps.add(new THREE.CylinderGeometry(0.5, 0.75, 2.2, 8), pale, [0, 1.6, 0]);
      ps.add(new THREE.CylinderGeometry(1.3, 0.4, 0.5, 8), pale, [0, 2.9, 0]);
      ps.add(new THREE.CylinderGeometry(1.15, 1.15, 0.04, 8), mixHex(glow, 0xdaf6ff, 0.45), [0, 3.12, 0], [0, 0, 0], [1, 1, 1], 1.1);
      ps.add(new THREE.CylinderGeometry(0.16, 0.3, 1.4, 6), stone, [0, 3.8, 0]);
      ps.add(new THREE.OctahedronGeometry(0.3, 0), mixHex(glow, 0xe8fff8, 0.3), [0, 4.7, 0], [0, 0, 0], [1, 1.6, 1], 1.5);
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2 + Math.PI / 8;
        ps.add(new THREE.BoxGeometry(0.4, 1.0, 0.4), stone, [Math.sin(a) * 2.4, 1.15, Math.cos(a) * 2.4], [0, a, 0]);
      }
      break;
    }
    case 'bookshelf': {
      // a double-faced library press on the sim footprint (4.0 × 1.1): books on both faces, so it reads as cover
      const wood = 0x4c3a2c;
      ps.add(new THREE.BoxGeometry(3.8, 4.4, 0.1), scaleHex(wood, 0.7), [0, 2.2, 0]);
      for (const sx of [-1, 1]) ps.add(new THREE.BoxGeometry(0.16, 4.5, 1.1), wood, [sx * 1.92, 2.25, 0]);
      ps.add(new THREE.BoxGeometry(4.0, 0.24, 1.15), wood, [0, 4.52, 0]);
      ps.add(new THREE.BoxGeometry(3.9, 0.2, 1.1), scaleHex(wood, 0.8), [0, 0.1, 0]);
      const books = [0x6b2f2a, 0x2f4a5c, 0x5a5a32, 0x3a2f4a, 0x7a6a4a, 0x2f5a4a, 0x8a5a2a];
      for (const face of [-1, 1]) {
        for (let s = 0; s < 5; s++) {
          const y = 0.22 + s * 0.86;
          ps.add(new THREE.BoxGeometry(3.7, 0.07, 0.5), wood, [0, y, face * 0.28]);
          let x = -1.8;
          let k = 0;
          while (x < 1.75) {
            const w = 0.25 + hash2(s * 13 + k + face * 50, 2) * 0.5;
            const h = 0.48 + hash2(s * 7 + k + face * 50, 3) * 0.24;
            if (x + w > 1.8) break;
            if (hash2(s + face * 9, k + 30) > 0.12) ps.add(new THREE.BoxGeometry(w - 0.03, h, 0.4), books[(s * 5 + k + (face > 0 ? 2 : 0)) % books.length], [x + w / 2, y + 0.04 + h / 2, face * 0.27]);
            x += w;
            k++;
          }
        }
      }
      break;
    }
    case 'pew':
      ps.add(new THREE.BoxGeometry(3.0, 0.12, 0.6), 0x4a3a2c, [0, 0.5, 0]);
      ps.add(new THREE.BoxGeometry(3.0, 0.7, 0.1), 0x45362a, [0, 0.95, -0.3]);
      for (const sx of [-1, 0, 1]) ps.add(new THREE.BoxGeometry(0.12, 0.5, 0.55), 0x3a2e24, [sx * 1.4, 0.25, 0]);
      for (const sx of [-1, 1]) ps.add(new THREE.BoxGeometry(0.1, 1.1, 0.7), 0x3a2e24, [sx * 1.5, 0.6, -0.05]);
      break;
    case 'lamp': {
      // iron lamp post with a warm lantern
      const iron = 0x2a2c2e;
      ps.add(new THREE.CylinderGeometry(0.26, 0.32, 0.4, 8), dark, [0, 0.2, 0]);
      ps.add(new THREE.CylinderGeometry(0.06, 0.09, 3.2, 6), iron, [0, 2.0, 0]);
      ps.add(new THREE.TorusGeometry(0.12, 0.03, 4, 8), iron, [0, 1.1, 0], [Math.PI / 2, 0, 0]);
      ps.add(new THREE.BoxGeometry(0.42, 0.06, 0.42), iron, [0, 3.62, 0]);
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) ps.add(new THREE.BoxGeometry(0.035, 0.5, 0.035), iron, [sx * 0.17, 3.9, sz * 0.17]);
      ps.add(new THREE.ConeGeometry(0.34, 0.32, 4), iron, [0, 4.32, 0], [0, Math.PI / 4, 0]);
      // the glass, and a small white-hot flame inside it (the only part that reaches the bloom)
      ps.add(new THREE.BoxGeometry(0.28, 0.42, 0.28), 0xffb460, [0, 3.88, 0], [0, 0, 0], [1, 1, 1], 1.9, 1);
      ps.add(new THREE.OctahedronGeometry(0.07, 0), 0xfff0d0, [0, 3.86, 0], [0, 0, 0], [1, 1.7, 1], 4.0, 1);
      break;
    }
    case 'bell': {
      // the great bronze bell, fallen on its side with the crown on the flags and the cracked mouth tipped up toward
      // the court: bright bronze, verdigris running down from the shoulder, a notch broken out of the lip. Sized to the
      // sim footprint (radius 2.2) so it is the court's landmark and the mini-boss's cover
      const bronze = 0xb08650;
      const verd = 0x6fb29c;
      const L = 3.4;
      const mouth = 1.62;
      const prof = (u: number): number => 1.0 + (mouth - 1.0) * Math.pow(u, 2.1) + (u > 0.9 ? 0.14 * (u - 0.9) / 0.1 : 0);
      const band = (u0: number, u1: number, k = 6): THREE.Vector2[] => {
        const pts: THREE.Vector2[] = [];
        for (let j = 0; j <= k; j++) {
          const u = u0 + ((u1 - u0) * j) / k;
          pts.push(new THREE.Vector2(prof(u), L * (1 - u) - L / 2));
        }
        return pts.reverse();
      };
      const tilt = Math.PI / 2 + 0.26;
      const at: [number, number, number] = [0.05, 1.42, 0];
      const slices = 14;
      for (let s = 0; s < slices; s++) {
        const phi = (s / slices) * Math.PI * 2;
        const dphi = (Math.PI * 2) / slices + 0.002;
        const streak = hash2(s, 21) > 0.55;
        // shoulder band: verdigris; waist: bronze with green streaks; lip: bronze (one slice broken away)
        ps.add(new THREE.LatheGeometry(band(0, 0.32, 3), 1, phi, dphi), mixHex(bronze, verd, 0.7 + hash2(s, 22) * 0.2), at, [0, 0, tilt]);
        ps.add(new THREE.LatheGeometry(band(0.32, 0.86, 5), 1, phi, dphi), streak ? mixHex(bronze, verd, 0.55) : scaleHex(bronze, 0.92 + hash2(s, 23) * 0.16), at, [0, 0, tilt]);
        if (s !== 3) ps.add(new THREE.LatheGeometry(band(0.86, 1, 2), 1, phi, dphi), scaleHex(bronze, 1.06), at, [0, 0, tilt]);
      }
      // dark interior, read through the mouth and the broken notch
      // (a closed core whose mouth-end face sits a little inside the lip)
      ps.add(new THREE.CylinderGeometry(0.85, mouth * 0.9, L * 0.82, 14), 0x3e2e1c, [at[0] - Math.sin(tilt) * 0.25, at[1] + Math.cos(tilt) * 0.25, 0], [0, 0, tilt]);
      // crown: a cast loop and the stub of its broken yoke
      const cx = at[0] - Math.sin(tilt) * (L / 2 + 0.05);
      const cy = at[1] + Math.cos(tilt) * (L / 2 + 0.05);
      ps.add(new THREE.CylinderGeometry(1.02, 1.02, 0.12, 14), mixHex(bronze, verd, 0.6), [cx, cy, 0], [0, 0, tilt]);
      ps.add(new THREE.TorusGeometry(0.38, 0.12, 5, 10), mixHex(bronze, verd, 0.5), [cx - 0.3, cy + 0.05, 0], [0, Math.PI / 2, 0]);
      ps.add(new THREE.BoxGeometry(3.2, 0.42, 0.46), 0x5a4834, [-0.4, 0.24, -1.55], [0, 0.22, 0.06]);
      for (const x of [-1.4, 0.6]) ps.add(new THREE.BoxGeometry(0.1, 0.5, 0.52), 0x2c2e30, [x, 0.25, -1.55 + x * 0.22], [0, 0.22, 0]);
      // the iron clapper lies where it slid out, still inside the footprint a body is kept out of (2.2 m + its own radius)
      ps.add(new THREE.CylinderGeometry(0.1, 0.12, 1.5, 6), 0x2c2e30, [1.2, 0.18, 1.0], [Math.PI / 2, 0.5, 0], [1, 1, 1]);
      ps.add(new THREE.SphereGeometry(0.3, 7, 5), 0x2c2e30, [1.5, 0.28, 1.55]);
      // a crack running back from the broken notch
      ps.add(new THREE.BoxGeometry(1.6, 0.05, 0.08), 0x120c06, [0.75, 2.85, 0.92], [0.3, 0.2, -0.32]);
      for (let k = 0; k < 7; k++) {
        const r = 0.2 + hash2(k, 3) * 0.3;
        const a = hash2(k, 1) * Math.PI * 2;
        ps.add(new THREE.DodecahedronGeometry(r, 0), k % 2 ? stone : dark, [Math.cos(a) * 2.0, r * 0.4, Math.sin(a) * 2.0], [k, k * 0.7, 0], [1, 0.6, 1]);
      }
      break;
    }
    case 'window': {
      // tall pointed window in a raised stone surround: glowing glass in panes, mullions and a rose in the head
      const W2 = 3.0;
      const sill = 1.4;
      const shaft = 4.6;
      const pale = paleOf(0.12);
      // moonlit glass: teal and silver lancets with a few deep blue and warm amber panes, bright enough to bloom softly
      const panes = [mixHex(glow, 0xbfe8ff, 0.35), mixHex(glow, 0x6f8cff, 0.45), mixHex(glow, 0xe6f6ff, 0.55), mixHex(glow, 0xffc27a, 0.8), mixHex(glow, 0x9ad0ff, 0.3)];
      ps.add(new THREE.BoxGeometry(W2 + 1.1, 0.4, 0.7), pale, [0, sill - 0.2, 0.05]);
      for (const sx of [-1, 1]) ps.add(new THREE.BoxGeometry(0.45, shaft, 0.6), pale, [sx * (W2 / 2 + 0.22), sill + shaft / 2, 0]);
      const crown = addPointedArch(ps, W2 + 0.45, sill + shaft, 0.45, 0.6, pale, 7);
      // glass: lancets as stacked panes, then the pointed head filled by shrinking rows
      const cols = 3;
      for (let i = 0; i < cols; i++) {
        const x = -W2 / 2 + (W2 / cols) * (i + 0.5);
        for (let j = 0; j < 5; j++) {
          const y = sill + 0.1 + j * (shaft / 5);
          ps.add(new THREE.BoxGeometry(W2 / cols - 0.14, shaft / 5 - 0.1, 0.06), panes[(i + j * 2) % panes.length], [x, y + shaft / 10 - 0.05, -0.12], [0, 0, 0], [1, 1, 1], 1.35 + 0.25 * (j / 4));
        }
      }
      const headH = crown - (sill + shaft) - 0.5;
      for (let j = 0; j < 4; j++) {
        const f = j / 4;
        const w = (W2 - 0.1) * (1 - f * 0.85);
        ps.add(new THREE.BoxGeometry(w, headH / 4 - 0.06, 0.06), panes[(j + 1) % panes.length], [0, sill + shaft + (headH / 4) * (j + 0.5), -0.12], [0, 0, 0], [1, 1, 1], 1.6);
      }
      for (let i = 1; i < cols; i++) ps.add(new THREE.BoxGeometry(0.12, shaft, 0.16), stone, [-W2 / 2 + (W2 / cols) * i, sill + shaft / 2, -0.05]);
      for (let j = 1; j < 5; j++) ps.add(new THREE.BoxGeometry(W2, 0.06, 0.1), 0x2a2c30, [0, sill + j * (shaft / 5), -0.06]);
      ps.add(new THREE.TorusGeometry(0.55, 0.08, 4, 14), stone, [0, sill + shaft + headH * 0.45, -0.04]);
      // the rose: a warm amber eye in the cold glass
      ps.add(new THREE.CylinderGeometry(0.47, 0.47, 0.05, 12), mixHex(glow, 0xffc27a, 0.85), [0, sill + shaft + headH * 0.45, -0.1], [Math.PI / 2, 0, 0], [1, 1, 1], 2.0);
      break;
    }
    case 'tomb':
      ps.add(new THREE.BoxGeometry(1.4, 0.3, 2.6), dark, [0, 0.15, 0]);
      ps.add(new THREE.BoxGeometry(1.2, 0.8, 2.4), stone, [0, 0.7, 0]);
      ps.add(new THREE.BoxGeometry(1.32, 0.16, 2.5), paleOf(0.12), [0, 1.18, 0]);
      // effigy on the lid: a recumbent figure, hands folded
      ps.add(new THREE.CylinderGeometry(0.3, 0.38, 1.6, 7), paleOf(0.18), [0, 1.42, 0.1], [Math.PI / 2, 0, 0], [1, 1, 0.55]);
      ps.add(new THREE.SphereGeometry(0.22, 7, 5), paleOf(0.18), [0, 1.42, -0.85]);
      ps.add(new THREE.BoxGeometry(0.5, 0.12, 1.6), mixHex(trim, 0x5f9a8a, 0.45), [0, 1.5, 0.15]);
      break;
    case 'planter':
      // trough on the sim footprint (3.2 × 1.4), brimming: a dark loam bed with low leafy mounds; ferns and flower
      // spikes grow out of it in the vegetation view
      ps.add(new THREE.BoxGeometry(3.1, 0.75, 1.3), paleOf(0.08), [0, 0.375, 0]);
      ps.add(new THREE.BoxGeometry(3.2, 0.12, 1.4), stone, [0, 0.8, 0]);
      ps.add(new THREE.BoxGeometry(2.9, 0.06, 1.1), 0x262c22, [0, 0.84, 0]);
      for (let k = 0; k < 4; k++) ps.add(new THREE.DodecahedronGeometry(0.36, 0), scaleHex(0x2f4c3e, 0.85 + hash2(k, 4) * 0.3), [-1.05 + k * 0.7, 0.86 + hash2(k, 5) * 0.04, (hash2(k, 6) - 0.5) * 0.3], [k, k, 0], [1.1, 0.35, 0.95]);
      break;
    case 'drape': {
      // long hanging cloth from an iron rod at the top of a wall, swallow-tailed, with an emblem
      const top = Math.max(4, (fit.height ?? H) - 1.2);
      const len = Math.min(7, top - 1.2);
      ps.add(new THREE.CylinderGeometry(0.05, 0.05, 2.0, 6), 0x2a2c2e, [0, top, 0.14], [0, 0, Math.PI / 2]);
      for (const sx of [-1, 1]) ps.add(new THREE.SphereGeometry(0.09, 6, 4), mixHex(trim, 0x5f9a8a, 0.5), [sx * 1.0, top, 0.14]);
      ps.add(new THREE.BoxGeometry(1.6, len, 0.04), accent, [0, top - len / 2, 0.16]);
      for (const sx of [-1, 1]) ps.add(new THREE.ConeGeometry(0.4, 0.8, 3), accent, [sx * 0.4, top - len - 0.35, 0.16], [Math.PI, 0, 0], [1, 1, 0.08]);
      ps.add(new THREE.BoxGeometry(1.4, 0.08, 0.05), mixHex(trim, 0xd8c07a, 0.5), [0, top - 0.25, 0.18]);
      ps.add(new THREE.TorusGeometry(0.32, 0.05, 4, 16), glow, [0, top - len * 0.4, 0.19], [0, 0, 0], [1, 1, 1], 1.3);
      ps.add(new THREE.OctahedronGeometry(0.16, 0), glow, [0, top - len * 0.4, 0.19], [0, 0, 0], [1, 1.5, 0.3], 1.4);
      break;
    }
  }
  return ps.build();
}
