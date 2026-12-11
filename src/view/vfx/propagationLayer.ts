import * as THREE from 'three';
import type { SimEvent } from '../../core/types';
import type { GroundFn } from '../ground';
import { ObjectPool } from './upstream/linear-extended/utils/ObjectPool.js';
type Link = Extract<SimEvent, { type: 'skillLink' }>;
type Wave = Extract<SimEvent, { type: 'skillWave' }>;
const palette = {
  lightning: [0xedfcff, 0x5684ff],
  prism: [0xfffbd5, 0xf3ae53],
  mend: [0xd6ffe9, 0x35c5a9],
  ricochet: [0xfff1ca, 0xf1934c],
  radiance: [0xfff4be, 0xfbb85b],
} as const;
const bandSegments = 64, tubeSegments = 30, tubeSides = 5;
const ringDirections = (n: number) => Array.from({length:n + 1}, (_, i) => {
  const angle = i * 2 * Math.PI / n;
  return {sin: Math.sin(angle), cos: Math.cos(angle)};
});
const bandDirections = ringDirections(bandSegments), tubeDirections = ringDirections(tubeSides);
type Part = THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
function makeParts(name: string, geometries: THREE.BufferGeometry[]) {
  const root = new THREE.Group();
  root.name = name;
  const parts = geometries.map((geometry,i) => {
    // A translucent school-coloured body gives the bright edge contrast even on pale terrain.
    // Keep these combat accents below the hostile boundary and action-glyph queues.
    const body = i === 1;
    const part=new THREE.Mesh(geometry, new THREE.MeshBasicMaterial({
      transparent: true, depthWrite: false,
      blending: body ? THREE.NormalBlending : THREE.AdditiveBlending,
      side: THREE.DoubleSide, forceSinglePass: true, toneMapped: false,
    }));
    part.renderOrder=body ? 26 : i===0 ? 27 : 28;
    return part;
  });
  root.add(...parts);
  return {root, parts};
}
type Parts = ReturnType<typeof makeParts>;
function tubeGeometry() {
  const geometry = new THREE.BufferGeometry(), indices: number[] = [];
  const count = (tubeSegments + 1) * (tubeSides + 1);
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage));
  for (let i = 0; i < tubeSegments; i++) {
    for (let j = 0; j < tubeSides; j++) {
      const a = i * (tubeSides + 1) + j, b = a + tubeSides + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  geometry.setIndex(indices);
  return geometry;
}
/** Both concentric tubes use the same arc-length samples and Frenet frame. */
function writeTubes(path: THREE.CatmullRomCurve3, core: Part, halo: Part) {
  const {normals, binormals} = path.computeFrenetFrames(tubeSegments, false);
  const point = new THREE.Vector3(), normal = new THREE.Vector3();
  const inner = core.geometry.attributes.position, outer = halo.geometry.attributes.position;
  let index = 0;
  for (let i = 0; i <= tubeSegments; i++) {
    path.getPointAt(i / tubeSegments, point);
    for (const {sin, cos} of tubeDirections) {
      normal.copy(normals[i]).multiplyScalar(-cos).addScaledVector(binormals[i], sin).normalize();
      inner.setXYZ(index, point.x + .035 * normal.x, point.y + .035 * normal.y, point.z + .035 * normal.z);
      outer.setXYZ(index, point.x + .092 * normal.x, point.y + .092 * normal.y, point.z + .092 * normal.z);
      index++;
    }
  }
  inner.needsUpdate = outer.needsUpdate = true;
  core.geometry.computeBoundingSphere();
  halo.geometry.computeBoundingSphere();
}
interface Live {
  age: number;
  life: number;
  release: () => void;
  draw: (t: number) => void;
}
/** Motion runs on the simulation clock; source and destination are the host's chosen positions. */
export class PropagationLayer {
  private slots: Live[] = [];
  private readonly headGeometry=new THREE.IcosahedronGeometry(.13,1);
  private readonly links=new ObjectPool(
    ()=>makeParts('Combat link',[tubeGeometry(),tubeGeometry(),this.headGeometry]),
    (set:Parts)=>set.root.removeFromParent());
  private readonly waves=new ObjectPool(()=>{
    const set=makeParts('Combat wavefront',Array.from({length:3},()=>new THREE.PlaneGeometry(1,1,bandSegments,1)));
    for(const part of set.parts){
      part.geometry.boundingSphere=new THREE.Sphere();
      (part.geometry.attributes.position as THREE.BufferAttribute).setUsage(THREE.DynamicDrawUsage);
    }
    return set;
  },(set:Parts)=>set.root.removeFromParent());
  constructor(
    private parent: THREE.Object3D,
    private ground: GroundFn,
  ) {}
  handle(ev: Link | Wave, reduced: boolean) {
    if(this.slots.length>=48)this.slots.shift()!.release();
    const pool=ev.type==='skillWave'?this.waves:this.links;
    const set:Parts=pool.acquire();
    this.parent.add(set.root);
    const gain = reduced ? 0.45 : 0.88;
    const [light, color] = palette[ev.style];
    let life: number, draw: Live['draw'];
    if (ev.type === 'skillWave') {
      life = ev.radius / ev.speed + 0.15;
      const band = (m:Part,width: number, c: number) => {
        const geom=m.geometry;
        m.material.color.setHex(c);
        return (radius: number, opacity: number) => {
          radius=Math.max(0,radius);
          const p = geom.getAttribute('position');
          let minY=Infinity,maxY=-Infinity;
          for (let i = 0; i <= bandSegments; i++) {
            const {sin,cos}=bandDirections[i];
            for (let j = 0; j < 2; j++) {
              const r = Math.max(0, radius - width * j),
                x = ev.pos.x + r * sin,
                z = ev.pos.z + r * cos;
              const y=this.ground(x,z)+.11+j*.03;
              minY=Math.min(minY,y);maxY=Math.max(maxY,y);
              p.setXYZ(j * (bandSegments + 1) + i, x, y, z);
            }
          }
          p.needsUpdate = true;
          const bounds=geom.boundingSphere!;
          bounds.center.set(ev.pos.x,(minY+maxY)*.5,ev.pos.z);
          bounds.radius=Math.hypot(radius,(maxY-minY)*.5)+.001;
          m.material.opacity = opacity * gain;
        };
      };
      const front = band(set.parts[0],0.13, light),
        wash = band(set.parts[1],0.5, color),
        echo = band(set.parts[2],0.065, color);
      draw = (t) => {
        const r = Math.min(ev.radius, t * ev.speed),
          fade = Math.min(1, Math.max(0, (life - t) / 0.15));
        front(r, fade * 0.9);
        wash(r - 0.06, fade * 0.48);
        echo(Math.max(0, r - 0.55), fade * 0.32);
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
      const path = new THREE.CatmullRomCurve3(curve, false, 'centripetal', 0.5);
      const [inner,outer,head]=set.parts;
      writeTubes(path,inner,outer);
      const tube = (m:Part,c: number) => {
        m.material.color.setHex(c);
        return (start: number, end: number, opacity: number) => {
          const i = Math.floor(start * tubeSegments),
            j = Math.max(i + 1, Math.ceil(end * tubeSegments));
          m.geometry.setDrawRange(i*tubeSides*6,(j-i)*tubeSides*6);
          m.material.opacity = opacity * gain;
        };
      };
      const core=tube(inner,light), halo=tube(outer,color);
      head.material.color.setHex(light);
      draw = (t) => {
        const end = Math.min(1, t / duration),
          start = Math.min(0.99, Math.max(0, (t - tail * 0.72) / duration)),
          fade = Math.max(0, Math.min(1, (life - t) / tail));
        core(start, end, fade);
        halo(start, end, fade * 0.46);
        path.getPointAt(end,head.position);
        head.scale.setScalar(0.7 + fade * 0.55);
        head.material.opacity = gain * fade;
      };
    }
    draw(0);
    this.slots.push({ release:()=>pool.release(set), age: 0, life, draw });
  }
  update(dt: number) {
    let count=0;
    for(const s of this.slots){
      s.age += dt;
      if (s.age >= s.life) {
        s.release();
        continue;
      }
      s.draw(s.age);
      this.slots[count++]=s;
    }
    this.slots.length=count;
  }
  reset() {
    for (const s of this.slots) s.release();
    this.slots.length=0;
  }
  dispose(){
    this.reset();
    const free=(set:Parts)=>{
      for(const part of set.parts){
        if(part.geometry!==this.headGeometry)part.geometry.dispose();
        part.material.dispose();
      }
    };
    this.links.dispose(free);
    this.waves.dispose(free);
    this.headGeometry.dispose();
  }
}
