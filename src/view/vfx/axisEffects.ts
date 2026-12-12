import type {ClarityGovernor} from '../clarity';
import {PropagationLayer} from './propagationLayer';
import {EffectMasks} from './materialMasks';
import {CastSurfaces,isCastSurface} from './castSurfaces';
import {CastLight} from './castLight';
import {ScatterVolume} from './scatterVolume';
import {FlightWake,projectileFlightY} from './flightWake';
import {playerSignature} from '../signatureLayer';
import {hashStr} from '../util';
import { AuthoredParticles, authoredSourceClip, emitterPoints, expandFx, impactClip, placeLeaf, type Leaf } from '../../objects/render';
import { fxObject } from '../../objects/catalog';
import {envelopeGain} from '../../objects/render';
import * as THREE from 'three';
import { axes, clipTrigger, fxInstances, windupClipRate, type AxisClip } from '../../timeline/axis';
import { viewMontage } from '../../montage/catalog';
import { viewFx } from '../../montage/sampling';
import { fxClip } from '../../montage/projection';
import { rulerFrame, type RulerCursor } from './skillTimeline';
import { parts, spells } from '../../timeline/assets';
import { sampleChannel } from '../../timeline/automation';
import { beamPool, pillarPool, shellPool, type MeshPool } from '../fxpools';
import type { FxDeps } from '../fx';
import type { SimEvent, WorldView, Vec2 } from '../../core/types';
import type { ReferenceCasts } from './referenceCasts';

interface Cue {
  /** Nested leaves keep the parent instance's local clock, including delayed starts. */
  origin: number;
  baseTint: THREE.Color;
  ruler?: number;
  leaf: Leaf;
  particles?: AuthoredParticles;
  tint: THREE.Color;
  gain: number;
  clip: AxisClip;
  id: string;
  actor: number;
  target?: number;
  shot?: number;
  cast?: number;
  point: Vec2;
  yaw: number;
  age: number;
  rate: number;
  launched: boolean;
  color: number;
  seed: number;
  signatureShot?:boolean;
  wake?:FlightWake;
  speed?:number;
}
export class AxisEffects {
  private readonly cursors = new Map<number, RulerCursor>();
  private readonly masks=new EffectMasks();
  private readonly bounce=new THREE.Color();
  private readonly groundTint=new THREE.Color();
  readonly emitterSample=emitterPoints(1,this.masks.get('glint'));
  private readonly pigmentSample=emitterPoints(1,this.masks.get('splinter'));
  private propagation:PropagationLayer;
  readonly surfaces:CastSurfaces;
  private readonly radiance?:CastLight;
  private readonly dust?:ScatterVolume;
  private readonly pose=new THREE.Object3D();
  private readonly tint=new THREE.Color();
  readonly paintedFlights=new Set<number>();
  private readonly cues: Cue[] = [];
  private readonly spare: AuthoredParticles[] = [];
  private readonly expanded = new Map<AxisClip, Pick<Cue,'leaf'|'origin'|'baseTint'|'gain'>[]>();
  private pools?: Record<'beam'|'burst'|'pillar', MeshPool>;
  private restored?: WorldView['restoredCasts'];
  private readonly pos = new THREE.Vector3();
  constructor(
    private d: FxDeps,
    private source: ReferenceCasts,
    private floor: (x: number, z: number) => number,
    private clarity?:ClarityGovernor,
  ) {
    const camera=d.camera?.camera??source.viewCamera;
    this.propagation=new PropagationLayer(d.parent,floor,camera);
    const light=d.camera && new CastLight(d.parent,d.camera.camera,d.settings(),
      (p,r)=>(this.clarity?.overlap(p,r)??2)===2,()=>{if(d.renderer)d.renderer.shadowMap.needsUpdate=true;});
    this.radiance=light;
    if(light)this.dust=new ScatterVolume(d.parent);
    this.surfaces=new CastSurfaces(d.parent,floor,camera,light);
    // Native pipelines include blend state. Warm the pigment and light draws at entry.
    this.pigmentSample.material.blending=THREE.NormalBlending;
    this.emitterSample.add(this.pigmentSample);
  }
  prepareEmitters(ids: readonly string[], spawn?: Vec2) {
    // Prime the dormant spot over the party, not the world origin. The first
    // shadow draw then binds the local actor meshes before a contact frame.
    const light=this.radiance?.light;
    if (spawn && light && !light.intensity) {
      const y=this.floor(spawn.x,spawn.z);
      light.position.set(spawn.x,y+3.5,spawn.z);
      light.target.position.set(spawn.x,y,spawn.z);
    }
    // Reserve one frame's existing quota, prioritizing the player's area contacts.
    // Do not preallocate arbitrary user textures or large editor emitters.
    const assets = new Map<string, NonNullable<Leaf['emitter']>>();
    for (const id of ids) {
      const m = viewMontage(id);
      if (!m) continue;
      for (const entry of viewFx(m).events) {
        if (entry.trigger !== 'hit') continue;
        for (const {emitter:e} of expandFx(entry)) {
          if (!e || !e.texture.startsWith('builtin:') || e.rate*e.life+e.burst>256) continue;
          assets.set(`${e.texture}:${Math.ceil(e.rate*e.life)+e.burst}`, e);
        }
      }
    }
    const variants=[...assets.values()];
    if (variants.length) for (let i=this.spare.length; i<30; i++) {
      this.spare.push(new AuthoredParticles(variants[i%variants.length],0,this.masks));
    }
  }
  shaderSamples(full:boolean) {
    // The view can be constructed with menu settings and rebound at another tier.
    // Match the shadow sampler count of the first real cast before compiling.
    this.radiance?.begin(0,this.d.settings());
    const samples:THREE.Object3D[]=[this.emitterSample,...this.surfaces.shaderSamples(full)];
    if(this.dust)samples.push(this.dust.mesh);
    for(const p of this.spare)samples.push(p.group);
    return samples;
  }
  handle(e: SimEvent, w: WorldView, age = 0, only?: string, preview?: AxisClip[], resolve = fxObject) {
    if(e.type==='skillLink'||e.type==='skillWave'){this.propagation.handle(e,!!this.d.settings().reduceFlash);return;}
    if (e.type === 'objectFx') {
      const key=e.timelineKey?.startsWith('$fx:')?e.timelineKey.slice(4):undefined;
      const cue=key&&viewMontage(e.abilityId)?.notifies.find(n=>n.key===key);
      const clip:AxisClip=cue&&cue.fx ? {...fxClip(cue,0),trigger:'release',event:undefined,
        at:(cue.on?cue.at:0)+Number(cue.params?.delay??0)} : impactClip(e.asset);
      this.handle(
        {
          type: 'abilityRelease',
          id: e.id,
          castId: e.castId,
          abilityId: e.abilityId,
          pos: cue ? w.getEntity(e.id)?.pos??e.point : e.point,
          aimPoint: e.point,
          yaw: e.yaw,
          feel: 'small',
        },
        w,
        age,
        undefined,
        [clip],
      );
      return;
    }
    if (e.type === 'wipe') {
      this.reset();
      return;
    }
    // Delayed and repeated FX can outlive the action that triggered them.
    if (e.type === 'death' || e.type === 'despawn' || e.type === 'interrupted') {
      this.filterCues(
        (q) =>
          q.actor !== e.id ||
          ('castId' in e && e.castId !== undefined && e.castId !== q.cast) ||
          q.shot !== undefined ||
          q.clip.trigger === 'hit',
      );
      return;
    }
    const shot = e.type === 'projectileSpawn' ? w.projectiles.find((p) => p.id === e.id) : undefined;
    const id = 'abilityId' in e ? e.abilityId : shot?.abilityId;
    if (!id) return;
    const trigger = clipTrigger(e);
    if (!trigger) return;
    const axis = axes.get(id);
    const m = viewMontage(id);
    let clips = preview ?? (m && viewFx(m).events);
    if (!preview && axis && e.type === 'abilityRelease') {
      const source = authoredSourceClip(axis);
      if (source) clips = [...(clips ?? []), source];
    }
    if (!clips?.length) return;
    const actor = shot?.ownerId ?? ('srcId' in e ? e.srcId : 'id' in e ? e.id : null);
    if (typeof actor !== 'number') return;
    const entity = w.getEntity(actor);
    if (!entity) return;
    const target = ('targetId' in e ? e.targetId : (entity.action?.targetId ?? entity.targetId)) ?? undefined;
    const point = ('aimPoint' in e ? e.aimPoint : 'pos' in e ? e.pos : entity.action?.aimPoint) ?? entity.pos;
    for (const entry of clips) {
      // Nested emitters inherit the root trigger, event and key. Avoid resolving
      // their assets and compiling their curves for unrelated combat events.
      if (entry.kind !== 'fx' || entry.trigger !== trigger ||
          (entry.event && entry.event !== e.timelineKey) || (only && entry.key !== only)) continue;
      const rate = preview ? 1 : windupClipRate(entry, axis, e);
      if (!rate || entry.gain === 0 && !entry.curves?.gain) continue;
      // A simultaneous pack hit fans out one authored tree across many targets.
      // Never share draft or custom-resolver results, even within the same draw.
      const shared = !preview && resolve === fxObject;
      let leaves = shared ? this.expanded.get(entry) : undefined;
      if (!leaves) {
        // Colours are read-only inputs. Compute the authored product once per
        // leaf and batch, not once per victim of the same hit.
        leaves = fxInstances(entry).flatMap(instance => expandFx(instance, resolve)).map(leaf=>({
          leaf,
          origin: leaf.clip.at - (leaf.instanceStart ?? leaf.clip.at),
          baseTint: leaf.nodes.reduce((color,n)=>color.multiply(new THREE.Color(n.fx.tint)),new THREE.Color(0xffffff)),
          gain: leaf.nodes.reduce((k,n)=>k*n.fx.brightness*n.fx.opacity,1),
        }));
        if (shared) this.expanded.set(entry, leaves);
      }
      for (const {leaf,origin,baseTint,gain} of leaves) {
        const clip = leaf.clip;
        const t = age * rate - clip.at;
        if (t >= clip.duration) continue;
        this.cues.push({
          leaf,
          origin,
          tint: new THREE.Color(),
          baseTint,
          gain,
          id,
          actor,
          target,
          cast: e.castId,
          shot: shot?.id,
          point: { ...point },
          yaw: 'yaw' in e && typeof e.yaw === 'number' ? e.yaw : entity.yaw,
          age: t,
          rate,
          clip,
          launched: false,
          color: m?.look?.color ?? this.d.looks.ability(id).color,
          seed:hashStr(id+':'+clip.key)+(e.castId??actor),
          signatureShot:shot?.team==='party' && !!playerSignature(id),
          wake:shot && clip.anchor==='projectile' && clip.asset==='charge'?new FlightWake():undefined,
          speed:shot?.def.speed,
        });
      }
    }
  }
  private position(q: Cue, w: WorldView, out: THREE.Vector3) {
    const { anchor } = q.clip,
      body = this.d.actors.get(q.actor);
    const target = q.target === undefined ? undefined : this.d.actors.get(q.target);
    const shot = q.shot === undefined ? undefined : w.projectiles.find((p) => p.id === q.shot);
    const point = anchor === 'projectile' && shot ? shot.pos : anchor === 'caster' && body ? body : q.point;
    const y=anchor==='projectile' && shot
      ?projectileFlightY(shot,this.floor,point.x,point.z,q.point.x,q.point.z,!!q.signatureShot)
      :this.floor(point.x,point.z)+(anchor==='projectile'?1:.06);
    out.set(point.x,y,point.z);
    if (body && (anchor === 'handL' || anchor === 'handR')) body.socket(anchor, out);
    else if (body && anchor === 'weapon') body.castPoint(out);
    else if (anchor === 'target' && target) out.set(target.x, target.chestY(), target.z);
    const c = Math.cos(q.yaw),
      s = Math.sin(q.yaw);
    const t = q.age + q.origin, x = sampleChannel(q.clip,'x',t), z = sampleChannel(q.clip,'z',t);
    out.x += x * c + z * s;
    out.y += sampleChannel(q.clip,'y',t);
    out.z += z * c - x * s;
  }
  update(dt: number, w: WorldView, player: number) {
    this.expanded.clear();
    this.propagation.update(dt);
    this.paintedFlights.clear();
    if (w.restoredCasts && this.restored !== w.restoredCasts) {
      this.cursors.clear();
      this.filterCues(() => false);
      this.source.clearAuthoredLayers();
      this.restored = w.restoredCasts;
      for (const r of this.restored) if (r.clipKey) this.handle(r.event, w, r.age, r.clipKey);
    }
    for (const id of this.cursors.keys()) if (!w.getEntity(id)?.action) this.cursors.delete(id);
    for (const actor of w.entities ?? []) {
      const a = actor.action, m = a && viewMontage(a.abilityId);
      if (!a || !m || !viewFx(m).ruler.length) continue;
      const { cursor, cues } = rulerFrame(a, m, this.cursors.get(actor.id));
      this.cursors.set(actor.id, cursor);
      for (const n of cues) {
        this.filterCues(q => q.ruler === undefined || q.actor !== actor.id || q.clip.key !== n.key);
        const start = this.cues.length;
        this.handle({ type:'abilityStart', id:actor.id, abilityId:a.abilityId, castId:a.castId,
          castTime:a.duration, yaw:a.yaw, telegraph:a.telegraph, interruptible:false }, w, cursor.at,
          undefined, [fxClip(n,0)]);
        if (n.duration !== undefined) for (let i=start; i<this.cues.length; i++) {
          const q=this.cues[i];
          q.ruler=cursor.at-q.age;
          q.rate=0;
        }
      }
    }
    for (const pool of Object.values(this.pools ?? {})) pool.begin();
    const settings=this.d.settings(),quota=settings.fxDensity==='essential'?8:settings.quality==='low'?14:30;
    const theme=w.layout?.theme;
    this.surfaces.begin(dt,settings,theme);
    // Keep school hues recognizable. Pigment borrows a little sky and ground colour;
    // luminous cores keep the caster's palette. The object editor uses a neutral stage.
    if(theme)this.bounce.setHex(theme.key).lerp(this.groundTint.setHex(theme.floor),.35).multiplyScalar(.46).addScalar(.54);
    else this.bounce.setRGB(1,1,1);
    let emitted=0;
    for (const q of this.cues) {
      const { clip } = q;
      if (q.ruler !== undefined) {
        const c = this.cursors.get(q.actor);
        q.age = c && c.cast === q.cast ? c.at - q.ruler : clip.duration;
      }
      if (q.shot !== undefined && !w.projectiles.some((p) => p.id === q.shot)) {
        q.age = clip.duration;
        continue;
      }
      // If the frame straddles a short cue, sample its visible midpoint once.
      // Advance by the original elapsed time so catch-up does not lengthen a cast.
      const nextAge=q.age+dt*q.rate;
      const crossed=q.age<0 && nextAge>=clip.duration;
      if(crossed)q.age=clip.duration*.5;
      if (q.age >= 0 && q.age < clip.duration) {
        // Keep clocks advancing for later admission. Projectile wakes still
        // record their path while hidden, so a freed slot can draw the trail.
        if(q.leaf.emitter ? emitted>=quota : !q.wake && isCastSurface(clip.asset) &&
            this.surfaces.full(clip.asset) && !spells.has(clip.asset)){
          if(q.particles)q.particles.group.visible=false;
          q.age=nextAge;
          continue;
        }
        this.position(q, w, this.pos);
        const ally=q.actor!==player&&w.getEntity(q.actor)?.team==='party';
        const warning=this.clarity?.overlap(this.pos,.5)??2;
        const secondary=clip.key==='afterglow'||clip.key==='settle';
        const attenuation=(warning===0?.34:warning===1?.65:1)*(ally?.65:1)*(settings.reduceFlash?.55:1);
        if(secondary && (warning===0||settings.fxDensity==='essential')){
          if(q.particles)q.particles.group.visible=false;q.age=nextAge;continue;
        }
        const time = q.age + q.origin;
        const yaw = q.yaw + sampleChannel(clip,'yaw',time) * Math.PI / 180;
        q.tint.setRGB(Math.max(0,sampleChannel(clip,'red',time)),Math.max(0,sampleChannel(clip,'green',time)),
          Math.max(0,sampleChannel(clip,'blue',time))).multiply(q.baseTint);
        const source = spells.get(clip.asset);
        if (q.leaf.emitter) {
          if (!q.particles) {
            const seed = q.cast ?? q.actor;
            for (let i=this.spare.length-1; i>=0; i--) {
              const slot = this.spare[i];
              if (!slot.restart(q.leaf.emitter, seed)) continue;
              q.particles = slot;
              this.spare[i] = this.spare[this.spare.length-1];
              this.spare.pop();
              break;
            }
            q.particles ??= new AuthoredParticles(q.leaf.emitter, seed, this.masks);
            this.d.parent.add(q.particles.group);
          }
          emitted++;
          const g = q.particles.group;g.visible=true;
          g.position.copy(this.pos);
          g.rotation.set(0, yaw, 0);
          g.scale.setScalar(1);
          placeLeaf(q.leaf, q.age, g);
          q.particles.draw(
            q.age * clip.speed + clip.trim,
            q.leaf.emissionEnd??(clip.duration*clip.speed+clip.trim),
            q.tint,
            q.gain*attenuation*envelopeGain(q.leaf,q.age), this.floor, this.bounce,
          );
        } else if (source && !q.launched) {
          q.launched = true;
          this.source.handle(
            {
              type: 'abilityRelease',
              id: q.actor,
              abilityId: q.id,
              castId: q.cast,
              yaw,
              pos: { ...q.point },
              aimPoint: { ...q.point },
              feel: 'small',
            },
            w,
            player,
            this.d.settings(),
            q.age,
            {
              source,
              tint: q.tint,
              get gain(){return q.gain*envelopeGain(q.leaf,q.age);},
              duration: clip.duration,
              speed: clip.speed,
              age: clip.trim,
              scale: 1,
              place: (g) => {
                this.position(q, w, g.position);
                g.rotation.set(0, yaw, 0);
                placeLeaf(q.leaf, q.age, g);
              },
            },
          );
        } else if (clip.asset in parts) this.draw(q, yaw,attenuation*envelopeGain(q.leaf,q.age),warning);
      }
      q.age = nextAge;
    }
    this.filterCues((q) => q.age < q.clip.duration);
    this.surfaces.end();
    if(this.dust && this.radiance){
      if(this.clarity?.attention.state==='hush')this.dust.clear();
      else this.dust.update(dt,this.radiance.light,w.layout,this.d.camera.camera,this.floor,settings);
    }
    for (const pool of Object.values(this.pools ?? {})) pool.end();
  }
  private draw(q:Cue,yaw:number,gain:number,warning:number) {
    const clip=q.clip,kind=clip.asset,k=1;
    const t=THREE.MathUtils.clamp((q.age*clip.speed+clip.trim)/clip.duration,0,1);
    const settings=this.d.settings();
    const life=THREE.MathUtils.clamp(q.age/clip.duration,0,1);
    // Use the actual clip clock for fades. The source may be trimmed or played
    // at another speed, and a windup slash can continue into a release slice.
    if(kind==='charge'&&!q.wake){
      const windup=clip.trigger==='start';
      const pickup = windup ? .33 + .67 * THREE.MathUtils.smoothstep(life, 0, .32) : 1;
      const settle = THREE.MathUtils.smoothstep(life, windup ? .88 : .56, 1);
      gain *= pickup * (1 - settle * (windup ? .65 : 1));
    }
    if(clip.blend>0&&!q.wake){
      const span=Math.min(clip.blend,clip.duration*.5);
      gain*=THREE.MathUtils.smoothstep(Math.min(q.age,clip.duration-q.age),0,span);
    }
    if(isCastSurface(kind)){
      const look=this.d.looks.ability(q.id),pose=this.pose;
      pose.position.copy(this.pos);pose.rotation.set(0,yaw,0);pose.scale.setScalar(k);
      placeLeaf(q.leaf,q.age,pose);pose.updateMatrix();
      q.wake?.record(pose.position,this.d.time.value,q.speed??0,Math.min(3.2,Math.abs(pose.scale.x)*4.8));
      const simple=settings.quality==='low'||settings.fxDensity==='essential';
      const admitted=this.surfaces.draw(kind,pose,{
        phase:t,school:look.school??'arcane',color:this.tint.setHex(q.color).multiply(q.tint),
        gain:q.gain*gain*(settings.reduceFlash ? .58 : 1),seed:q.seed,
        grounded:clip.anchor==='ground'||clip.anchor==='caster',
        faceHit:clip.anchor==='target'&&clip.trigger==='hit'&&!look.heal,
        reverse:look.clip==='swing_l',reducedMotion:!!settings.reduceMotion,simple,
        spill:!simple&&!settings.reduceFlash&&warning===2,wake:q.wake,
      });
      if(admitted && q.wake && q.shot!==undefined)this.paintedFlights.add(q.shot);
      return;
    }
    const {parent,time}=this.d;
    this.pools??={beam:beamPool(parent,12,time),burst:shellPool(parent,12,time),pillar:pillarPool(parent,8,time)};
    const mesh=this.pools[kind as keyof NonNullable<typeof this.pools>].next();
    if(!mesh)return;
    const u=mesh.material.uniforms;
    mesh.position.copy(this.pos);mesh.rotation.set(0,yaw,0);
    u.uColor.value.setHex(q.color).multiply(q.tint).multiplyScalar(q.gain*gain);
    u.uAlpha.value=(1-t*.64)*(1-THREE.MathUtils.smoothstep(life,.58,1))*(settings.reduceFlash?.4:.9);
    if(kind==='beam')mesh.scale.set(.1*k,.1*k,3*k);
    else if(kind==='burst')mesh.scale.setScalar(k*(.15+t));
    else mesh.scale.set(.4*k,2*k,.4*k);
    placeLeaf(q.leaf,q.age,mesh);
  }
  private filterCues(keep: (q: Cue) => boolean) {
    let n=0;
    for (const q of this.cues) {
      if (keep(q)) this.cues[n++] = q;
      else if (q.particles) {
        q.particles.group.removeFromParent();
        const cap = this.d.settings().quality==='low' ? 14 : 30;
        // A full list of unused loadout variants must not starve a new effect.
        if (this.spare.length >= cap) this.spare.shift()!.dispose();
        this.spare.push(q.particles);
      }
    }
    this.cues.length=n;
  }
  reset() {
    this.expanded.clear();
    this.cursors.clear();
    this.propagation.reset();
    this.paintedFlights.clear();this.surfaces.clear();this.dust?.clear();
    this.filterCues(() => false);
    for (const slot of this.spare) slot.dispose();
    this.spare.length=0;
    this.restored = undefined;
    for (const pool of Object.values(this.pools ?? {})) {
      pool.begin();
      pool.end();
    }
  }
  dispose() {
    this.reset();
    this.pigmentSample.geometry.dispose();
    this.pigmentSample.material.dispose();
    this.masks.dispose();
    this.emitterSample.geometry.dispose();
    this.emitterSample.material.dispose();
    this.propagation.dispose();this.surfaces.dispose();this.dust?.dispose();
    for (const pool of Object.values(this.pools ?? {})) pool.dispose();
  }
}
