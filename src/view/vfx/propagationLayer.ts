import * as THREE from 'three';
import type { SimEvent } from '../../core/types';
import type { GroundFn } from '../ground';
import { EffectMasks } from './materialMasks';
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
const bandSegments = 64, trailSegments = 30;
const waveLift = .029;
const ringDirections = (n: number) => Array.from({length:n + 1}, (_, i) => {
  const angle = i * 2 * Math.PI / n;
  return {sin: Math.sin(angle), cos: Math.cos(angle)};
});
const bandDirections = ringDirections(bandSegments);
const forward = new THREE.Vector3(0,0,1);
type Part = THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial | THREE.MeshLambertMaterial>;
function makeParts(name: string, geometries: THREE.BufferGeometry[], masks: EffectMasks, wave: boolean) {
  const root = new THREE.Group();
  root.name = name;
  const parts = geometries.map((geometry,i): Part => {
    const body = i === 1;
    const options = {
      map: wave ? masks.get(i===0?'crest':body?'wash':'echo') : i===2?null:masks.get(body?'sheath':'filament'),
      transparent: true, depthWrite: false,
      blending: body ? THREE.NormalBlending : THREE.AdditiveBlending,
      side: THREE.DoubleSide, forceSinglePass: true,
    };
    // The wash picks up the room light and shadows; the moving crest carries its own light.
    const material = wave && body ? new THREE.MeshLambertMaterial(options) : new THREE.MeshBasicMaterial(options);
    const part = new THREE.Mesh(geometry, material);
    part.receiveShadow = wave && body;
    part.renderOrder=body ? 26 : i===0 ? 27 : 28;
    return part;
  });
  root.add(...parts);
  return {root, parts};
}
type Parts = ReturnType<typeof makeParts>;
function trailGeometry() {
  const geometry = new THREE.BufferGeometry(), indices: number[] = [];
  const count = (trailSegments+1)*2;
  geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(count*3),3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(count*2),2).setUsage(THREE.DynamicDrawUsage));
  for(let j=0;j<count-2;j+=2) indices.push(j,j+1,j+2,j+2,j+1,j+3);
  geometry.setIndex(indices);
  return geometry;
}
/** Share one arc-length path and project its width toward the active camera. Sample the
 * moving endpoints exactly so the light travels with the head even on a short hop. */
function trail(path: THREE.CatmullRomCurve3, core: Part, outer: Part, camera?: THREE.Camera) {
  const points = path.getSpacedPoints(trailSegments);
  const tangents = points.map((_,i)=>new THREE.Vector3().subVectors(points[Math.min(i+1,trailSegments)],points[Math.max(i-1,0)]).normalize());
  const bounds = new THREE.Sphere().setFromPoints(points);
  bounds.radius += .18;
  core.geometry.boundingSphere = bounds;
  outer.geometry.boundingSphere = bounds;
  const point=new THREE.Vector3(), side=new THREE.Vector3(), eye=new THREE.Vector3();
  return (start:number, end:number) => {
    const first=Math.floor(start*trailSegments), last=Math.ceil(end*trailSegments);
    core.geometry.setDrawRange(first*6,(last-first)*6);
    outer.geometry.setDrawRange(first*6,(last-first)*6);
    for (let i=first;i<=last;i++) {
      const t=THREE.MathUtils.clamp(i/trailSegments,start,end), u=(t-start)/Math.max(end-start,.0001);
      if(t===i/trailSegments)point.copy(points[i]);else path.getPointAt(t,point);
      if(camera)eye.subVectors(camera.position,point);else eye.set(0,1,0);
      side.crossVectors(tangents[i],eye);
      if(side.lengthSq()<1e-8)side.crossVectors(tangents[i],Math.abs(tangents[i].y)<.9?up:forward);
      side.normalize();
      const taper=(.24+.76*Math.sin(Math.PI*u)**.65)*(.76+.24*u);
      for(const mesh of [core,outer]) {
        const {position,uv}=mesh.geometry.attributes, width=(mesh===core?.053:.15)*taper;
        for(let j=0;j<2;j++) {
          const offset=(2*j-1)*width, index=2*i+j;
          position.setXYZ(index,point.x+side.x*offset,point.y+side.y*offset,point.z+side.z*offset);
          uv.setXY(index,u,j);
        }
      }
    }
    for(const mesh of [core,outer]){
      mesh.geometry.attributes.position.needsUpdate=true;
      mesh.geometry.attributes.uv.needsUpdate=true;
    }
  };
}
const up = new THREE.Vector3(0,1,0);
interface Live {
  age: number;
  life: number;
  release: () => void;
  draw: (t: number) => void;
}
/** Motion runs on the simulation clock; source and destination are the host's chosen positions. */
export class PropagationLayer {
  private slots: Live[] = [];
  private readonly masks=new EffectMasks();
  private readonly headGeometry=new THREE.OctahedronGeometry(.12);
  private readonly links=new ObjectPool(
    ()=>makeParts('Combat link',[trailGeometry(),trailGeometry(),this.headGeometry],this.masks,false),
    (set:Parts)=>set.root.removeFromParent());
  private readonly waves=new ObjectPool(()=>{
    const set=makeParts('Combat wavefront',Array.from({length:3},()=>new THREE.PlaneGeometry(1,1,bandSegments,1)),this.masks,true);
    for(const part of set.parts){
      part.geometry.boundingSphere=new THREE.Sphere();
      (part.geometry.attributes.position as THREE.BufferAttribute).setUsage(THREE.DynamicDrawUsage);
    }
    return set;
  },(set:Parts)=>set.root.removeFromParent());
  constructor(
    private parent: THREE.Object3D,
    private ground: GroundFn,
    private camera?: THREE.Camera,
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
        if(m.material instanceof THREE.MeshLambertMaterial){
          m.material.emissive.copy(m.material.color).multiplyScalar(.25);
          m.material.color.multiplyScalar(.70);
        }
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
              const y=this.ground(x,z)+waveLift;
              minY=Math.min(minY,y);maxY=Math.max(maxY,y);
              p.setXYZ(j * (bandSegments + 1) + i, x, y, z);
            }
          }
          p.needsUpdate = true;
          if(m.receiveShadow)geom.computeVertexNormals();
          const bounds=geom.boundingSphere!;
          bounds.center.set(ev.pos.x,(minY+maxY)*.5,ev.pos.z);
          bounds.radius=Math.hypot(radius,(maxY-minY)*.5)+.001;
          m.material.opacity = opacity * gain;
        };
      };
      const front = band(set.parts[0],.22, light),
        wash = band(set.parts[1],.85, color),
        echo = band(set.parts[2],.16, color);
      draw = (t) => {
        const r = Math.min(ev.radius, t * ev.speed),
          fade = Math.min(1, Math.max(0, (life - t) / 0.15));
        front(r, fade * 0.9);
        wash(r - .05, fade * .75);
        echo(Math.max(0, r - .64), fade * .44);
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
      const writeTrail=trail(path,inner,outer,this.camera), direction=new THREE.Vector3();
      inner.material.color.setHex(light);
      outer.material.color.setHex(color);
      head.material.color.setHex(light);
      draw = (t) => {
        const end = Math.min(1, t / duration),
          start = Math.min(0.99, Math.max(0, (t - tail * 0.72) / duration)),
          fade = Math.max(0, Math.min(1, (life - t) / tail));
        writeTrail(start,end);
        inner.material.opacity = gain*fade;
        outer.material.opacity = gain*fade*.84;
        path.getPointAt(end,head.position);
        head.quaternion.setFromUnitVectors(forward,path.getTangentAt(end,direction));
        head.scale.set(.62,.62,1.35).multiplyScalar(.55+.45*fade);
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
    this.masks.dispose();
  }
}
