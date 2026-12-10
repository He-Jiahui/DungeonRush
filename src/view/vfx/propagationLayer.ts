import * as THREE from 'three';
import type { SimEvent } from '../../core/types';
import type { GroundFn } from '../ground';
type Link = Extract<SimEvent, { type: 'skillLink' }>;
type Wave = Extract<SimEvent, { type: 'skillWave' }>;
const palette = {
  lightning: [0xedfcff, 0x5684ff],
  prism: [0xfffbd5, 0xf3ae53],
  mend: [0xd6ffe9, 0x35c5a9],
  ricochet: [0xfff1ca, 0xf1934c],
  radiance: [0xfff4be, 0xfbb85b],
} as const;
const mat = (color: number, opacity: number) =>
  new THREE.MeshBasicMaterial({
    color,
    opacity,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    toneMapped: false,
  });
interface Live {
  age: number;
  life: number;
  root: THREE.Group;
  draw: (t: number) => void;
}
/** Motion runs on the simulation clock; source and destination are the host's chosen positions. */
export class PropagationLayer {
  private slots: Live[] = [];
  constructor(
    private parent: THREE.Object3D,
    private ground: GroundFn,
  ) {}
  handle(ev: Link | Wave, reduced: boolean) {
    const g = new THREE.Group(),
      gain = reduced ? 0.45 : 0.88;
    g.name = ev.type === 'skillWave' ? 'Combat wavefront' : 'Combat link';
    this.parent.add(g);
    const [light, color] = palette[ev.style];
    let life: number, draw: Live['draw'];
    if (ev.type === 'skillWave') {
      life = ev.radius / ev.speed + 0.15;
      const count = 64;
      const band = (width: number, c: number) => {
        const geom = new THREE.PlaneGeometry(1, 1, count, 1),
          m = new THREE.Mesh(geom, mat(c, gain));
        m.frustumCulled = false;
        g.add(m);
        return (radius: number, opacity: number) => {
          const p = geom.getAttribute('position');
          for (let i = 0; i <= count; i++) {
            const th = (2 * Math.PI * i) / count;
            for (let j = 0; j < 2; j++) {
              const r = Math.max(0, radius - width * j),
                x = ev.pos.x + r * Math.sin(th),
                z = ev.pos.z + r * Math.cos(th);
              p.setXYZ(j * (count + 1) + i, x, this.ground(x, z) + 0.11 + j * 0.03, z);
            }
          }
          p.needsUpdate = true;
          m.material.opacity = opacity * gain;
        };
      };
      const front = band(0.13, light),
        wash = band(0.5, color),
        echo = band(0.065, color);
      draw = (t) => {
        const r = Math.min(ev.radius, t * ev.speed),
          fade = Math.min(1, Math.max(0, (life - t) / 0.15));
        front(r, fade * 0.9);
        wash(r - 0.06, fade * 0.28);
        echo(Math.max(0, r - 0.55), fade * 0.53);
      };
    } else {
      const duration = Math.max(0.045, ev.duration),
        tail = ev.style === 'mend' ? 0.2 : 0.13;
      life = duration + tail;
      const dx = ev.to.x - ev.from.x,
        dz = ev.to.z - ev.from.z,
        len = Math.hypot(dx, dz) || 1;
      const curve: THREE.Vector3[] = [];
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        const mask = Math.sin(Math.PI * u);
        const seed = (ev.castId ?? 0) * 0.73 + ev.index * 7 + i * 29;
        const bend =
          ev.style === 'lightning' ? Math.sin(seed) * 0.28 * mask : ev.style === 'mend' ? mask * 0.22 : 0;
        const x = ev.from.x + dx * u + (dz / len) * bend,
          z = ev.from.z + dz * u - (dx / len) * bend;
        curve.push(
          new THREE.Vector3(
            x,
            this.ground(x, z) +
              1.02 +
              mask * (ev.style === 'mend' ? 0.68 : ev.style === 'lightning' ? Math.cos(seed) * 0.24 : 0.15),
            z,
          ),
        );
      }
      const path = new THREE.CatmullRomCurve3(curve, false, 'centripetal', 0.5),
        segments = 30;
      const tube = (width: number, c: number) => {
        const geo = new THREE.TubeGeometry(path, segments, width, 5, false),
          m = new THREE.Mesh(geo, mat(c, gain));
        g.add(m);
        return (start: number, end: number, opacity: number) => {
          const i = Math.floor(start * segments),
            j = Math.max(i + 1, Math.ceil(end * segments));
          geo.setDrawRange(i * 30, (j - i) * 30);
          m.material.opacity = opacity * gain;
        };
      };
      const core = tube(0.035, light),
        halo = tube(0.092, color);
      const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.13, 1), mat(light, gain));
      g.add(head);
      draw = (t) => {
        const end = Math.min(1, t / duration),
          start = Math.min(0.99, Math.max(0, (t - tail * 0.72) / duration)),
          fade = Math.max(0, Math.min(1, (life - t) / tail));
        core(start, end, fade);
        halo(start, end, fade * 0.24);
        head.position.copy(path.getPoint(end));
        head.scale.setScalar(0.7 + fade * 0.55);
        head.material.opacity = gain * fade;
      };
    }
    if (this.slots.length >= 48) this.remove(this.slots.shift()!);
    draw(0);
    this.slots.push({ root: g, age: 0, life, draw });
  }
  private remove(slot: Live) {
    slot.root.removeFromParent();
    slot.root.traverse((o) => {
      if (o instanceof THREE.Mesh) {
        o.geometry.dispose();
        o.material.dispose();
      }
    });
  }
  update(dt: number) {
    this.slots = this.slots.filter((s) => {
      s.age += dt;
      if (s.age >= s.life) {
        this.remove(s);
        return false;
      }
      s.draw(s.age);
      return true;
    });
  }
  reset() {
    for (const s of this.slots) this.remove(s);
    this.slots = [];
  }
}
