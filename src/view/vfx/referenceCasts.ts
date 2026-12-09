import * as THREE from 'three';
import { getAbility } from '../../core/registry';
import type { Settings, SimEvent, Vec2, WorldView } from '../../core/types';
import type { GroundFn } from '../ground';
import type { ClarityGovernor } from '../clarity';
import { loadHdPack } from '../hdPacks';
import bindings from './referenceBindings.json';
import { nativeBeam } from './nativeBeam';

interface Binding { pack: string; placement: string; color: string }
export const referenceBindings: Readonly<Record<string, Binding | undefined>> = bindings;
const beam = 'mage.ss.trailing', horizon = 'mage.ss.well', cryo = 'mage.hf.ult';
const clamp = THREE.MathUtils.clamp;
const eased = (a: number, b: number, n: number) => THREE.MathUtils.smoothstep(n, a, b);
const floorPlane = () => new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);

export function referenceLifetime(id: string) {
  if (id === horizon || id === cryo) return 4;
  if (id === beam) return .64;
  const ability = getAbility(id);
  if (ability.channel) return ability.channel.duration;
  if (ability.tags?.includes('ultimate')) return 2.4;
  return ability.cooldown < 1 ? .48 : 1.05;
}

interface Cast {
  caster: number; id: string; group: THREE.Group; materials: THREE.MeshBasicMaterial[];
  age: number; duration: number; strength: number; yaw: number; at: Vec2; windup: boolean;
  channel: boolean;
  sheet?: THREE.Sprite; native?: ReturnType<ReturnType<typeof nativeBeam>['instantiate']>;
  update?: (progress: number, gain: number, motion: boolean) => void;
}
interface PackTextures { files: Map<string, Uint8Array>; textures: Map<string, THREE.Texture>; requested: Set<string> }

/** All clocks consume sim delta, including LAN replay. Every mesh is cosmetic. */
export class ReferenceCasts {
  private active: Cast[] = [];
  private packs = new Map<string, PackTextures>();
  private loading = new Set<string>();
  private disposed = false;
  private nativeBeam?: ReturnType<typeof nativeBeam>;
  private readonly unit = new THREE.SphereGeometry(1, 24, 16);
  private readonly dome = new THREE.SphereGeometry(1, 28, 13, 0, Math.PI * 2, 0, Math.PI / 2);
  private readonly torus = new THREE.TorusGeometry(1, .042, 6, 64);
  private readonly floor = floorPlane();
  private readonly tube = new THREE.CylinderGeometry(1, 1, 1, 16, 1, true).rotateX(Math.PI / 2);
  private readonly crystal = new THREE.OctahedronGeometry(1);
  constructor(private parent: THREE.Object3D, private ground: GroundFn, private clarity: ClarityGovernor) {}

  preload(name: string, ids: readonly string[] = []) {
    if (this.disposed) return;
    const requested = new Set<string>();
    for (const id of ids) if (referenceBindings[id]?.pack === name) {
      requested.add(id + '.webp');
      if (id === cryo) requested.add('dendrite.webp');
      if (id === beam) requested.add('nova.shader.json');
    }
    const pack = this.packs.get(name) ?? {files:new Map<string,Uint8Array>(), textures:new Map(), requested:new Set<string>()};
    this.packs.set(name,pack);
    for (const file of requested) {
      const key = name + '/' + file;
      if (pack.files.has(file) || this.loading.has(key)) continue;
      this.loading.add(key);
      void loadHdPack('fx-' + name, [file]).then(files => {
        const bytes = files.get(file);
        if (this.disposed || !bytes) return;
        pack.files.set(file,bytes);
        if (file === 'nova.shader.json') this.nativeBeam = nativeBeam(bytes);
        else this.texture(name,file);
      }).finally(()=>this.loading.delete(key));
    }
  }
  private texture(pack: string, file: string): THREE.Texture | undefined {
    const p = this.packs.get(pack);
    if (!p) return;
    if (p.requested.has(file)) return p.textures.get(file);
    const bytes = p.files.get(file);
    if (!bytes) return;
    p.requested.add(file);
    if (bytes && typeof createImageBitmap === 'function') {
      void createImageBitmap(new Blob([new Uint8Array(bytes)], {type: 'image/webp'}), {imageOrientation: 'flipY'}).then(image => {
        if (this.disposed) { image.close(); return; }
        const tex = new THREE.Texture(image);
        tex.colorSpace = file === 'dendrite.webp' ? THREE.NoColorSpace : THREE.SRGBColorSpace;
        tex.needsUpdate = true;
        p.textures.set(file, tex);
      }).catch(() => {});
    }
  }
  private mesh(c: Cast, shape: THREE.BufferGeometry, color: THREE.ColorRepresentation, solid = false) {
    const m = new THREE.MeshBasicMaterial({color, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: solid ? THREE.NormalBlending : THREE.AdditiveBlending, toneMapped: false});
    const mesh = new THREE.Mesh(shape, m);
    c.materials.push(m); c.group.add(mesh); return mesh;
  }
  handle(ev: SimEvent, world: WorldView, playerId: number, settings: Settings) {
    if (ev.type === 'death' || ev.type === 'despawn' || ev.type === 'interrupted' || ev.type === 'abilityEnd' || ev.type === 'wipe') {
      for (const c of this.active.slice()) {
        if (ev.type==='wipe') {this.remove(c);continue;}
        if(ev.id!==c.caster || ('abilityId' in ev && ev.abilityId!==c.id))continue;
        if(c.windup || c.channel) this.remove(c);
      }
      return;
    }
    if (ev.type !== 'abilityRelease' && ev.type !== 'abilityStart') return;
    const id = ev.abilityId, b = referenceBindings[id];
    if (!b) return;
    const who = world.getEntity(ev.id);
    if (!who) return;
    const windup = ev.type === 'abilityStart';
    if (windup && (!ev.castTime || ![cryo, horizon, beam].includes(id))) return;
    if (settings.quality !== 'low') this.preload(b.pack,[id]);
    const own = ev.id === playerId;
    const group = new THREE.Group();
    const at = ev.type === 'abilityStart' ? (ev.telegraph?.pos ?? who.action?.aimPoint ?? who.pos)
      : (b.placement === 'self' || b.placement === 'line' ? ev.pos : ev.aimPoint);
    const pos = (id === beam && windup) ? who.pos : at;
    const cast: Cast = {caster: ev.id, id, group, age: 0, duration: windup ? ev.castTime : referenceLifetime(id),
      strength: own ? 1 : .48, materials: [], yaw: ev.yaw, windup, channel:!!getAbility(id).channel, at: {...pos}};
    for (const prev of this.active.slice())
      if (prev.windup && prev.id === id && prev.caster === ev.id) this.remove(prev);
    const max = settings.quality === 'low' ? 4 : 9;
    if (this.active.length >= max) {
      const victim = this.active.find(c => c.caster !== playerId);
      if (!own && !victim) return;
      this.remove(victim ?? this.active[0]);
    }
    group.name = 'Reference cast ' + id;
    group.position.set(pos.x, this.ground(pos.x, pos.z) + .065, pos.z);
    group.rotation.y = b.placement === 'line' ? ev.yaw : 0;
    this.active.push(cast); this.parent.add(group);
    if (windup) { this.charge(cast, b.color); return; }
    if (id === beam) this.nova(cast);
    else if (id === horizon) this.well(cast);
    else if (id === cryo) this.frost(cast);
  }
  private charge(c: Cast, color: string) {
    const orb = this.mesh(c, this.unit, color);
    orb.position.y = c.id === beam ? 1.3 : .37;
    const rim = this.mesh(c, this.torus, color);
    rim.rotation.x = -Math.PI / 2;
    c.update = (p,g) => {
      orb.scale.setScalar(.12 + p * .38); orb.material.opacity = g * .7;
      rim.scale.setScalar(.8 - p * .48); rim.material.opacity = g * p;
    };
  }
  /** Nova Beam — three coaxial passes, travelling shock discs, charge, burn and collapse. */
  private nova(c: Cast) {
    const colors = [0xf3ffff, 0x64dfff, 0x4d8aff];
    const rods = colors.map(color => this.mesh(c, this.tube, color));
    const rings = Array.from({length: 7}, () => this.mesh(c, this.torus, 0x94f8ff));
    const cap = this.mesh(c, this.unit, 0xcbffff);
    const length = getAbility(beam).range;
    c.update = (p,g,motion) => {
      const front = length * eased(0,.18,p);
      const width = 1 - eased(.65,1,p);
      for (const [i, rod] of rods.entries()) {
        const radius = (.095 + i * .20) * width;
        rod.scale.set(radius, radius, front);
        rod.position.set(0, 1.12, front/2);
        rod.material.opacity = g * [1,.55,.16][i] * width;
      }
      for (const [i, ring] of rings.entries()) {
        const t = (i/7 + (motion ? p * .7 : 0)) % 1;
        ring.position.set(0, 1.12, front * t);
        ring.scale.setScalar((.22 + .43*t) * width);
        ring.material.opacity = g * width * .85;
      }
      cap.position.set(0, 1.12, front); cap.scale.setScalar(.44*width); cap.material.opacity = g*width;
    };
  }
  /** HorizonAbility timestamps are expressed in the upstream 6.30-second clock. */
  private well(c: Cast) {
    const core=this.mesh(c,this.unit,0x0b0417,true), disk=this.mesh(c,this.torus,0xffb667);
    const halo=this.mesh(c,this.torus,0xb68dff), shock=this.mesh(c,this.dome,0xdebcff);
    const rings=Array.from({length:3},()=>this.mesh(c,this.torus,0xa799ff));
    core.position.y=disk.position.y=halo.position.y=1.55;
    disk.rotation.x=1.15; disk.rotation.z=.25; halo.rotation.x=.61;
    for(const r of rings) r.rotation.x=Math.PI/2;
    c.update=(p,g,motion)=>{
      const t=p*6.30;
      const acc=eased(.06,.57,t)*(1-eased(1.86,2,t));
      const boom=eased(2.34,2.88,t)*(1-eased(2.9,5.95,t));
      core.scale.setScalar(.94*acc); core.material.opacity=g*acc;
      disk.scale.set(1.98*acc,1.32*acc,acc); disk.material.opacity=g*acc;
      halo.scale.setScalar(1.15*acc); halo.material.opacity=g*acc*.85;
      shock.scale.set(5*eased(2.34,2.88,t),2.6*boom,5*eased(2.34,2.88,t));
      shock.material.opacity=.22*g*boom;
      rings.forEach((r,i)=>{
        const v=(i/3+(motion?t*.52:0))%1;
        r.scale.setScalar(5*(1-v)); r.material.opacity=g*((1-v)*acc*.45+.24*boom);
      });
    };
  }
  /** CryoAbility grows six ice clusters, closes the dome, and shatters from the core. */
  private frost(c: Cast) {
    const ice=this.mesh(c,this.dome,0x88d9ff), floor=this.mesh(c,this.floor,0xa3ecff);
    const floorGrowth={value:0};
    floor.material.onBeforeCompile=shader=>{
      shader.uniforms.frostGrowth=floorGrowth;
      shader.fragmentShader='uniform float frostGrowth;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #ifdef USE_MAP
          vec3 branch=texture2D(map, vMapUv).rgb;
          float r=length(vMapUv-.5)*2.;
          vec3 reveal=1.-smoothstep(vec3(frostGrowth)-vec3(.14,.22,.28),vec3(frostGrowth)-vec3(0.,.04,.08),vec3(r));
          vec3 ink=branch*reveal;
          float mask=clamp(dot(ink,vec3(.96,.92,.84)),0.,1.);
          vec3 iceColor=mix(vec3(.14,.68,.96),vec3(.84,.98,1.),smoothstep(.42,.94,ink.r*.95+ink.g*.22));
          diffuseColor.rgb=iceColor;diffuseColor.a*=mask;
        #endif
      `);
    };
    const crystals=new THREE.InstancedMesh(this.crystal, new THREE.MeshBasicMaterial({color:0xabedff,
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}),48);
    c.group.add(crystals); c.materials.push(crystals.material);
    const shape=new THREE.Object3D(), nova=this.mesh(c,this.unit,0xe1fbff);
    const rootY=c.group.position.y;
    c.update=(p,g,motion)=>{
      const t=p*6.55, growth=eased(.37,1.62,t), fade=1-eased(4.55,6.55,t), blast=eased(3.04,4.5,t);
      const fern=this.texture('mage','dendrite.webp');
      if(fern&&!floor.material.map){floor.material.map=fern;floor.material.needsUpdate=true;}
      floorGrowth.value=growth*1.28;
      floor.scale.setScalar(8);floor.material.opacity=fern?g*fade*.72:0;
      const canopy=eased(1,1.78,t)*(1-eased(3.04,3.5,t));
      ice.scale.set(7.2*canopy,4.25*canopy,7.2*canopy);ice.material.opacity=g*canopy*.19;
      nova.position.y=1.5; nova.scale.setScalar((.25+eased(1.84,3.04,t)*.8)*(1-blast));nova.material.opacity=g*canopy;
      for(let i=0;i<48;i++){
        const a=2*Math.PI*(Math.floor(i/8)/6)+Math.sin(i*5.3)*.17;
        const radius=5.8+(i%8)*.22+(motion?blast*.5:0);
        const x=Math.sin(a)*radius,z=Math.cos(a)*radius;
        const h=(.55+(i%5)*.19)*growth*fade;
        shape.position.set(x,this.ground(c.at.x+x,c.at.z+z)-rootY+.5*h+(motion?blast*(1.2+i%3):0),z);
        shape.rotation.set(.27*Math.sin(a),i,.32*Math.cos(a));
        shape.scale.set(.24*h,1.35*h,.24*h);shape.updateMatrix();crystals.setMatrixAt(i,shape.matrix);
      }
      crystals.instanceMatrix.needsUpdate=true;crystals.material.opacity=g*fade*.83;
    };
  }
  update(dt: number, world: WorldView, settings: Settings) {
    for (const c of this.active.slice()) {
      c.age+=dt;
      if(c.age>=c.duration) {this.remove(c);continue;}
      const b=referenceBindings[c.id]!;
      if (b.placement==='self' || (c.windup && c.id===beam)) {
        const actor=world.getEntity(c.caster);
        if(actor){c.at.x=actor.pos.x;c.at.z=actor.pos.z;c.group.position.set(c.at.x,this.ground(c.at.x,c.at.z)+.065,c.at.z);}
      }
      const progress=c.age/c.duration;
      const overlap=this.clarity.overlap(c.at);
      const partyGain=c.strength<1 && this.clarity.attention.state!=='calm' ? .68 : 1;
      const gain=c.strength*partyGain*(settings.reduceFlash ? .38 : 1)*(overlap < 2 ? .35 : 1)*this.clarity.attention.gain;
      c.update?.(progress,gain,!settings.reduceMotion);
      if(c.id===beam && settings.quality!=='low' && this.nativeBeam) {
        if(!c.native){
          for(const o of c.group.children)o.visible=false;
          c.native=this.nativeBeam.instantiate(c.group);
        }
        c.native.update(progress,gain,c.yaw,getAbility(beam).range,c.group.position,c.windup);
      }
      if(c.windup || c.id===beam || settings.quality==='low')continue;
      const tex=this.texture(b.pack,c.id+'.webp');
      if(!tex)continue;
      if(!c.sheet) {
        const frameTexture=tex.clone();frameTexture.repeat.set(.25,.25);frameTexture.needsUpdate=true;
        const m=new THREE.SpriteMaterial({map:frameTexture,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});
        const s=new THREE.Sprite(m);s.name=c.id+' source frames';
        const r=c.id===cryo?8:c.id===horizon?5:clamp(getAbility(c.id).range*.25,2.5,6);
        if(b.placement==='line') {s.position.z=r*.65;}
        s.position.y=r*.29; s.scale.setScalar(2.3*r);
        c.group.add(s);c.sheet=s;
      }
      const frame=Math.min(15,Math.floor(progress*16));
      c.sheet.material.map!.offset.set((frame%4)/4,(3-Math.floor(frame/4))/4);
      c.sheet.material.opacity=gain*(1-eased(.85,1,progress))*(c.id===cryo||c.id===horizon?.58:1);
    }
  }
  private remove(c: Cast) {
    c.group.removeFromParent();
    for(const m of c.materials)m.dispose();
    c.native?.dispose();
    for(const o of c.group.children)if(o instanceof THREE.InstancedMesh)o.dispose();
    c.sheet?.material.map?.dispose(); c.sheet?.material.dispose();
    this.active.splice(this.active.indexOf(c),1);
  }
  reset(){for(const c of this.active.slice())this.remove(c);}
  dispose(){
    this.reset();this.disposed=true;
    for(const p of this.packs.values())for(const tex of p.textures.values()){(tex.image as ImageBitmap).close();tex.dispose();}
    for(const geo of [this.floor,this.unit,this.tube,this.torus,this.dome,this.crystal])geo.dispose();
    this.packs.clear();
    this.nativeBeam?.dispose();
  }
}
