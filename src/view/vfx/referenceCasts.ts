import {axes,liveClips,liveEvents} from '../../timeline/axis';
import {fxObject} from '../../objects/catalog';
import {authoredSourceClip, expandFx, impactClip} from '../../objects/render';
import { effectPayloads } from '../../core/effectPayloads';
import {spells} from '../../timeline/assets';
import {roomCastById} from '../../run/beats/casts';
import * as THREE from 'three';
import { castDuration, contactTail } from '../../core/castDuration';
import { allClasses, getAbility, hasAbility } from '../../core/registry';
import type { Settings, SimEvent, Vec2, WorldView } from '../../core/types';
import type { GroundFn } from '../ground';
import type { ClarityGovernor } from '../clarity';
import { SOURCE_SPELL_ORDER } from '../clarity';
import {src_view_vfx_referenceBindings as bindings} from '../../objects/gameplayResources';
import {src_view_vfx_sourceBindings as sources} from '../../objects/gameplayResources';
import { SourceSpell, SourceNodePass, loadSourceSpell } from './sourceSpellRuntime.js';
import { SourceWarmup, sourceWarmupKey } from './sourceWarmup.js';
import { NodeSpellWarmup } from './nodeSpellWarmup.js';
import { SpellBackdrop, spellTargetState } from './spellBackdrop';
import type { NativeFrame } from '../webgpu/frame';
import { decodePrograms } from '../warmupWorkers';
import { track } from '../scenes/assets';

interface Binding {pack:string;placement:string;color:string}
interface Source {family:string;key:string;placement:string}
export const referenceBindings: Readonly<Record<string, Binding | undefined>> = bindings;
const originals: Record<string,Source> = sources;
const equivalents = new Map<string,Source>();

/** Extend the explicit bindings within the same cast shape, school and action roles. */
export function sourceForAbility(id:string):Source|undefined {
  const axis=axes.get(id);
  if(axis)return axis.source??undefined;
  if (originals[id]) return originals[id];
  if (equivalents.has(id)) return equivalents.get(id);
  if (!hasAbility(id)) return;
  const ability = getAbility(id);
  if (!ability.hudTags && !allClasses().some(c => c.specs?.some(s => s.pool.includes(id) || Object.values(s.kit).includes(id)))) return;
  const placement = ability.targeting === 'none' ? 'self' : ability.targeting === 'direction' ? 'line'
    : ability.targeting === 'ground' ? 'ground' : 'target';
  let best = -Infinity, found:Source|undefined;
  for (const [candidate, source] of Object.entries(originals)) {
    const a = getAbility(candidate);
    const score = (source.placement === placement ? 16 : 0) + (a.school === ability.school ? 8 : 0)
      + (Boolean(a.channel) === Boolean(ability.channel) ? 3 : 0)
      + (ability.tags ?? []).filter(t => a.tags?.includes(t)).length;
    if (score > best) { best = score; found = { ...source, placement }; }
  }
  if (found) equivalents.set(id,found);
  return found;
}

function sourcesForLoadout(id:string):Source[] {
  const axis=axes.get(id), base=sourceForAbility(id);
  const replacement=axis && authoredSourceClip(axis);
  const sources=base && !replacement && axis?.sourceGain!==0 ? [base] : [];
  const clips=axis?[...liveClips(axis)]:[];
  if (replacement) clips.push(replacement);
  if (axis) for (const effect of effectPayloads(liveEvents(axis).map(key=>key.effect))) {
    if (effect.type==='scatter' && effect.impactFx) clips.push(impactClip(effect.impactFx));
  }
  for(const clip of clips){
    if(clip.kind!=='fx')continue;
    for(const leaf of expandFx(clip)){
      const source=!leaf.emitter && spells.get(leaf.clip.asset);
      if(source)sources.push(source);
    }
  }
  return sources;
}
function loadoutSources(ids:readonly string[]) {
  const variants=new Map<string,{id:string;source:Source}>();
  for(const id of new Set(ids))for(const source of sourcesForLoadout(id)){
    const key=sourceWarmupKey(source,source.placement==='line'?1:0);
    if(!variants.has(key))variants.set(key,{id,source});
  }
  return variants;
}
/** Fill the native family's shared promise cache during the playable entry frame. */
export function prefetchSpellPrograms(frame:NativeFrame, world:WorldView) {
  const ids = world.party(true).flatMap(member=>Object.values(member.loadout));
  const families = new Set(Array.from(loadoutSources(ids).values(), v=>v.source.family));
  for (const family of families) {
    // Failed loads are evicted by the native loader. The detailed scene will retry.
    void frame.loadSourcePrograms(family, decodePrograms).catch(()=>{});
  }
}
export function referenceLifetime(id:string) {
  return castDuration(hasAbility(id)?getAbility(id):roomCastById.get(id)!);
}
const RELEASE_SPEED = 2.5;
interface LiveCast {
  id:string; actor:number; castId?:number; channel:boolean; placement:string; group:THREE.Group;
  owner:'self'|'ally'|'hostile';
  stage?:SourceSpell; elapsed:number; stopped:boolean; released:boolean; duration:number;
  launch?:()=>void;
  retain?:boolean;
  recalled?:boolean; layer?:SpellLayer;
}
export interface SpellLayer {tint?:THREE.Color;gain?:number;source:Source; duration:number; speed:number; age:number; scale:number; place:(group:THREE.Group)=>void}
const neutralTint=new THREE.Color(0xffffff);
function sourceGrade(cast:LiveCast){
  if(cast.layer)return cast.layer;
  const gain=axes.get(cast.id)?.sourceGain;
  return gain!==undefined&&gain<1?{tint:neutralTint,gain}:undefined;
}
export class ReferenceCasts {
  private readonly casts = new Set<LiveCast>();
  get hasVisibleStages() {
    for (const cast of this.casts) if (cast.stage && cast.group.visible) return true;
    return false;
  }
  private readonly idle = new Map<string,{stage:SourceSpell; until:number}>();
  private readonly nodes = new SourceNodePass();
  private readonly glsl = new SourceNodePass(false);
  private readonly after=new SpellBackdrop();
  private readonly backdrop = new SpellBackdrop();
  private readonly programs = new SourceWarmup(this.glsl);
  private readonly nodePrograms = new NodeSpellWarmup(this.nodes);
  private readonly nativeGLSLPrograms = new NodeSpellWarmup(this.glsl);
  private loadoutKey = '';
  private loadoutRequest = 0;
  private readonly companionVariants = new Set<string>();
  // In the editor, a cast stays available after switching away. Track work by the
  // actual sampled variant, so edits to the same skill ID discover new dependencies.
  private previewReady = new Set<string>();
  private previewPending = new Map<string, Promise<void>>();
  private host?: THREE.WebGLRenderer;
  private native?:NativeFrame;
  private readonly surface = new THREE.Mesh(new THREE.BufferGeometry(),
    new THREE.MeshBasicMaterial({ transparent:true, colorWrite:false, depthWrite:false }));
  private readonly size = new THREE.Vector2();
  private clock = 0;
  private frame = -1;
  private restored?:WorldView['restoredCasts'];
  private playerId = 0;
  shaderSamples() { return [this.surface, this.backdrop.shaderSample]; }
  constructor(private parent:THREE.Object3D, private ground:GroundFn, private clarity:ClarityGovernor,
    readonly viewCamera?:THREE.PerspectiveCamera) {
    this.surface.geometry.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,0,0,0,0,0],3));
    this.surface.frustumCulled = false;
    this.surface.renderOrder = SOURCE_SPELL_ORDER;
    this.surface.name = 'Source spell node pass';
    this.surface.onAfterRender = (renderer,_scene,camera) => {
      if (!('isWebGLRenderer' in renderer)) return;
      if (!this.casts.size || camera.userData.reflectionPass || !(camera as THREE.PerspectiveCamera).isPerspectiveCamera) return;
      if (this.frame === renderer.info.render.frame) return;
      this.frame = renderer.info.render.frame;
      renderer.getDrawingBufferSize(this.size);
      const graded:LiveCast[]=[];
      const nodeStages:SourceSpell[] = [];
      const glslStages:SourceSpell[] = [];
      for (const cast of this.casts) {
        const stage = cast.stage;
        if (!stage) continue;
        stage.root.visible=cast.group.visible;
        if (!stage.root.visible) continue;
        stage.root.matrix.copy(cast.group.matrixWorld);
        stage.root.matrixAutoUpdate = false;
        stage.root.matrixWorldNeedsUpdate = true;
        const grade=sourceGrade(cast);
        if(grade?.tint && (grade.tint.getHex()!==0xffffff||grade.gain!==1))graded.push(cast);
        else (stage.source.nodeRenderer ? nodeStages : glslStages).push(stage);
        stage.view(camera,this.size.x,this.size.y);
      }
      for(const c of graded)c.stage!.root.visible=false;
      if(nodeStages.length || glslStages.length){
        const hostState=spellTargetState(renderer);
        this.glsl.render(renderer,camera,glslStages,hostState);
        this.nodes.render(renderer,camera,nodeStages,hostState);
      }
      if(graded.length)for(const s of [...nodeStages,...glslStages])s.root.visible=false;
      for (const cast of graded) {
        const stage = cast.stage!, layer = sourceGrade(cast)!;
        const state = this.backdrop.capture(renderer);
        const pass = stage.source.nodeRenderer ? this.nodes : this.glsl;
        pass.render(renderer, camera, [stage], state);
        this.backdrop.grade(renderer, camera, this.after, layer.tint!, layer.gain ?? 1);
        stage.root.visible = false;
      }
    };
  }
  drawNative(frame:NativeFrame,camera:THREE.PerspectiveCamera) {
    if (!this.casts.size) return;
    const nodes:SourceSpell[]=[], glsl:SourceSpell[]=[], graded:{stage:SourceSpell;tint:THREE.Color;gain?:number}[]=[];
    for(const cast of this.casts) {
      const stage=cast.stage;
      if(!stage)continue;
      stage.root.visible=false;
      if(!cast.group.visible)continue;
      stage.root.matrix.copy(cast.group.matrixWorld);
      stage.root.matrixAutoUpdate=false;
      stage.root.matrixWorldNeedsUpdate=true;
      stage.view(camera,frame.world.width,frame.world.height);
      const style=sourceGrade(cast);
      if(style?.tint && (style.tint.getHex()!==0xffffff || style.gain!==1))graded.push({stage,tint:style.tint,gain:style.gain});
      else (stage.source.nodeRenderer?nodes:glsl).push(stage);
    }
    const draw=(stages:SourceSpell[])=>{
      const pass=stages[0].source.nodeRenderer?this.nodes:this.glsl;
      for(const stage of stages){
        const depth=stage.source.lib.frame.uSceneDepth;
        if(depth){
          const packed=frame.spellDepth(camera);
          depth.value=pass===this.glsl?packed:frame.softDepthTexture(stage.family);
        }
      }
      pass.setupLights(stages[0]);
      const writes=new Set<THREE.Material>();
      for(const stage of stages)stage.root.traverse((object:THREE.Object3D)=>{
        const m=(object as THREE.Mesh).material;
        for(const mat of Array.isArray(m)?m:[m])if(mat?.depthWrite){writes.add(mat);mat.depthWrite=false;}
      });
      try {
        pass.drawStages(frame.renderer,camera,stages,frame);
      } finally {
        for(const mat of writes)mat.depthWrite=true;
        for(const stage of stages)stage.root.visible=false;
      }
    };
    if(glsl.length||nodes.length)frame.spell(()=>{
      if(glsl.length)draw(glsl);
      if(nodes.length)draw(nodes);
    });
    for(const cast of graded)frame.spell(()=>draw([cast.stage]),cast.tint,cast.gain);
  }

  preload(_name:string, ids:readonly string[] = [], host?:THREE.WebGLRenderer,native?:NativeFrame) {
    if (typeof document === 'undefined') return;
    return this.prepareSources(loadoutSources(ids),host,native);
  }
  private prepareSources(variants:ReturnType<typeof loadoutSources>,host?:THREE.WebGLRenderer,native?:NativeFrame,
    playerIds?:ReadonlySet<string>) {
    const start = ({id,source}: {id:string;source:Source}, after?:Promise<unknown>) =>
      this.prepareSource(id,source,host,native,after).catch(error=>console.error(`Prepare spell ${id}`,error));
    const primary: Promise<unknown>[] = [], companions = [];
    for (const variant of variants.values()) {
      if (playerIds && !playerIds.has(variant.id)) companions.push(variant);
      else primary.push(start(variant));
    }
    const ready = Promise.all(primary);
    // Fetch the whole party now, but submit only one companion-only sample at
    // a time after the player's kit. Live casts can still request it directly.
    let background: Promise<unknown> = ready;
    for (const variant of companions) background = start(variant, background);
    return ready;
  }
  private prepareSource(id:string,source:Source,host?:THREE.WebGLRenderer,native?:NativeFrame,after?:Promise<unknown>) {
    const generation=this.programs.generation;
    const request=this.loadoutRequest;
    const loaded=loadSourceSpell(source.family,source.key);
    if(!host && !native)return loaded;
    const turn = after?.then(() => {
      if (request === this.loadoutRequest) return new Promise<void>(resolve => setTimeout(resolve, 16));
    });
    const programs = native?.loadSourcePrograms(source.family, decodePrograms);
    return track(Promise.all([loaded, turn, programs]).then(([lib,,converted])=>{
      if(after && request!==this.loadoutRequest)return;
      if(generation!==this.programs.generation)return;
      const distance=source.placement==='line'?Math.max(1.5,(hasAbility(id)?getAbility(id):roomCastById.get(id)!).range):0;
      if(native)return this.warmNative(native,lib,distance,converted);
      return (lib.nodeRenderer ? this.nodePrograms : this.programs).request(host,lib,distance);
    }));
  }
  preparePreview(ids:readonly string[]) {
    const jobs:Promise<void>[]=[];
    for(const [variant,{id,source}] of loadoutSources(ids)){
      const key=`${this.native?.spellSamples ?? 0}:${variant}`;
      if(this.previewReady.has(key))continue;
      let job=this.previewPending.get(key);
      if(!job){
        job=this.prepareSource(id,source,this.host,this.native).then(()=>{
          if(this.previewPending.get(key)===job)this.previewReady.add(key);
        }).finally(()=>{
          if(this.previewPending.get(key)===job)this.previewPending.delete(key);
        });
        this.previewPending.set(key,job);
      }
      jobs.push(job);
    }
    return jobs.length ? Promise.all(jobs).then(()=>{}) : undefined;
  }
  clearPreviewWarmup() {
    this.loadoutRequest++;
    this.companionVariants.clear();
    this.previewPending.clear();
    this.previewReady.clear();
    this.programs.retain(new Set());
    this.nodePrograms.retain(new Set());
    this.nativeGLSLPrograms.retain(new Set());
    this.loadoutKey='';
  }
  prepareLoadout(ids:readonly string[],host?:THREE.WebGLRenderer,native?:NativeFrame,companionIds:readonly string[] = []) {
    this.host = host;
    this.native = native;
    this.loadoutRequest++;
    // First occurrence owns the variant, including effects shared with a companion.
    const variants=loadoutSources([...ids,...companionIds]);
    const sources=new Set(variants.keys());
    const key=[...sources].sort().join('|');
    if(this.loadoutKey!==key){
      this.programs.retain(sources);
      this.nodePrograms.retain(sources);
      this.nativeGLSLPrograms.retain(sources);
      this.loadoutKey=key;
    }
    const player = new Set(ids);
    this.companionVariants.clear();
    for (const [variant, {id}] of variants) if (!player.has(id)) this.companionVariants.add(variant);
    if(typeof document!=='undefined')return this.prepareSources(variants,host,native,player);
  }
  private async warmNative(frame:NativeFrame,lib:Awaited<ReturnType<typeof loadSourceSpell>>,distance:number,converted?:boolean) {
    if(lib.nodeRenderer)return this.nodePrograms.request(frame.renderer,lib,distance,frame);
    const generation=this.programs.generation;
    if((converted ?? await frame.loadSourcePrograms(lib.family, decodePrograms)) && generation===this.programs.generation){
      return this.nativeGLSLPrograms.request(frame.renderer,lib,distance,frame);
    }
  }
  private remove(cast:LiveCast, reuse=true) {
    cast.stopped = true;
    const stage=cast.stage;
    if(stage) {
      stage.root.removeFromParent();
      const key=this.cacheKey(cast);
      if(reuse && !this.idle.has(key) && this.idle.size < 5) {
        stage.manager.clear();
        stage.particles.reset();stage.decals.clear();stage.fissures?.clear();stage.bursts.clear();stage.lights.reset();
        this.idle.set(key,{stage,until:this.clock+(cast.retain ? 8 : 2)});
      } else stage.dispose();
    }
    cast.group.removeFromParent();
    this.casts.delete(cast);
    if (!this.casts.size) this.surface.removeFromParent();
  }
  private cacheKey(cast:LiveCast):string {
    const source=cast.group.userData.source as string;
    // One spare per visible lane, still subject to the global five-stage cap.
    return cast.retain && cast.owner==='ally' ? `ally:${source}` : source;
  }
  handle(ev:SimEvent, world:WorldView, player:number, settings:Settings, age=0, layer?:SpellLayer) {
    this.playerId=player;
    if ((ev.type === 'damage' || ev.type === 'heal') && ev.castId !== undefined) {
      for (const cast of this.casts) {
        if (!cast.layer && cast.castId === ev.castId && cast.actor === ev.srcId && cast.released && !cast.channel)
          cast.duration = Math.min(cast.duration, cast.elapsed + contactTail);
      }
      return;
    }
    if (ev.type === 'wipe') {
      for (const cast of this.casts) this.remove(cast);
      this.restored=world.restoredCasts;
      return;
    }
    if (ev.type === 'death' || ev.type === 'despawn' || ev.type === 'interrupted' || ev.type === 'abilityEnd') {
      for (const cast of this.casts) {
        if (cast.actor !== ev.id || ('abilityId' in ev && ev.abilityId !== cast.id)) continue;
        if ('abilityId' in ev && ev.castId !== undefined && cast.castId !== ev.castId) continue;
        if (cast.layer && ev.type === 'abilityEnd') continue;
        if(cast.layer && ev.type==='interrupted'){this.remove(cast);continue;}
        if (!cast.released || (cast.channel && ev.type !== 'abilityEnd')) this.remove(cast);
        else if (cast.channel) {
          cast.channel = false;
          cast.duration = Math.min(cast.duration, cast.elapsed + contactTail);
        }
      }
      return;
    }
    if (ev.type !== 'abilityStart' && ev.type !== 'abilityRelease') return;
    const source = layer?.source ?? sourceForAbility(ev.abilityId), actor = world.getEntity(ev.id);
    if (!layer && axes.get(ev.abilityId)?.sourceGain===0)return;
    if (!layer && source && fxObject(source.family+'/'+source.key))return;
    if (!source || (ev.type==='abilityStart' && !actor)) return;
    const released = ev.type==='abilityRelease';
    if (released && age >= (layer?.duration??referenceLifetime(ev.abilityId))) {
      for (const cast of this.casts)
        if (cast.actor === ev.id && cast.id === ev.abilityId && cast.castId === ev.castId) this.remove(cast);
      return;
    }
    if (!released && !(ev.castTime>0 && source.family==='linear' && source.key==='beam')) {
      this.preload('',[ev.abilityId]);
      return;
    }
    const at:Vec2 = released ? (source.placement === 'ground' || source.placement === 'target' ? ev.aimPoint : ev.pos) : actor!.pos;
    const current = !layer && [...this.casts].find(c=>!c.layer && c.actor===ev.id && c.id===ev.abilityId &&
      (ev.castId!==undefined ? c.castId===ev.castId : !c.released));
    if (current) {
      if (current.released===released && age>current.elapsed) {
        current.elapsed=age;
        if(current.stage)this.seek(current);
      }
      if (released && !current.released) {
        current.released=true; current.elapsed=age; current.duration=referenceLifetime(current.id);
        current.group.position.set(at.x,this.ground(at.x,at.z),at.z);
        current.group.rotation.y=ev.yaw;
        if(current.stage)this.seek(current);
      }
      return;
    }
    const ability = hasAbility(ev.abilityId)?getAbility(ev.abilityId):roomCastById.get(ev.abilityId)!;
    // Hidden donor stages still own emitters, lights and GPU buffers. Bound residents as
    // well as draw calls, including pending imports during a burst or a full LAN snapshot.
    const owner=ev.id===player?'self':actor?.team==='hostile'?'hostile':'ally';
    const limit = settings.quality === 'low' ? 5 : 8;
    if (this.casts.size >= limit) {
      const rank = (who: LiveCast['owner'], channel: boolean) => (who === 'self' ? 4 : who === 'hostile' ? 2 : 0) + Number(channel);
      let retire: LiveCast | undefined;
      for (const live of this.casts) {
        if (!retire || rank(live.owner,live.channel) < rank(retire.owner,retire.channel)) retire=live;
      }
      if (!retire || rank(retire.owner,retire.channel) > rank(owner,!!ability.channel)) return;
      this.remove(retire);
    }
    const group = new THREE.Group();
    group.name = `Reference cast ${ev.abilityId}`;
    group.position.set(at.x,this.ground(at.x,at.z),at.z);
    group.rotation.y = ev.yaw;
    group.userData.source = `${source.family}/${source.key}`;
    const cast:LiveCast = {id:ev.abilityId, actor:ev.id, castId:ev.castId, group, owner, channel:!!ability.channel,
      retain:!!this.native && settings.quality==='high' && !ability.channel,
      layer,elapsed:age, stopped:false, released, placement:source.placement, duration:layer?.duration??(released?referenceLifetime(ev.abilityId):ev.castTime)};
    this.parent.add(group);
    this.casts.add(cast);
    if (!this.native && !this.surface.parent) this.parent.add(this.surface);
    if (typeof document === 'undefined') return;
    const launch=()=>loadSourceSpell(source.family,source.key).then(async lib => {
      // The base cast and warning are already live. Add the HD stage once its
      // shaders have linked, provided the cast is still on screen.
      if (cast.stopped) return;
      if(this.native && !lib.nodeRenderer && !await this.native.loadSourcePrograms(lib.family, decodePrograms))return;
      if (cast.stopped) return;
      const distance = source.placement === 'line' ? Math.max(1.5, ability.range) : 0;
      if (this.companionVariants.has(sourceWarmupKey(source, distance))) {
        // A fast pull can beat the background queue. Promote this sample and
        // share its promise instead of synchronously compiling on a live draw.
        if (this.native) await this.warmNative(this.native, lib, distance);
        else if (this.host) await (lib.nodeRenderer ? this.nodePrograms : this.programs).request(this.host, lib, distance);
      } else if (this.host && !lib.nodeRenderer) {
        await this.programs.request(this.host, lib, distance);
      }
      if (cast.stopped) return;
      const key=this.cacheKey(cast);
      const cached=this.idle.get(key);
      this.idle.delete(key);
      const root = cached?.stage.root ?? new THREE.Group();
      root.matrix.identity();root.matrixWorldNeedsUpdate=true;root.visible=true;
      (lib.nodeRenderer ? this.nodes.scene : this.glsl.scene).add(root);
      if (lib.nodeRenderer) this.nodes.scene.environment = lib.environment;
      const seed=cast.castId ?? cast.actor;
      cast.stage = cached?.stage ?? new SourceSpell(lib,root,seed);
      if(cached)cast.stage.rng.seed=seed|0;
      cast.stage.glow=1;
      if(this.viewCamera) cast.stage.view(this.viewCamera,this.size.x || 1,this.size.y || 1);
      cast.stage.start(source.placement === 'line' ? Math.max(ability.range,1.5) : 0);
      this.seek(cast);
    }).catch(error => { this.remove(cast,false); console.error(`Start spell ${cast.id}`, error); });
    // Admission runs synchronously before the import promise resolves. Preserve
    // the original clock and seek if an occluded ally becomes visible later.
    if(this.native && owner==='ally' && released && !cast.channel && settings.fxDensity!=='full')cast.launch=launch;
    else void launch();
  }
  private seek(cast:LiveCast) {
    const stage=cast.stage!;
    const charge = stage.family==='linear' && stage.key==='beam' ? stage.source.lib.settings.beam.charge : 0;
    const target = cast.released ? charge + (cast.layer?.age??0) + cast.elapsed * (cast.layer?.speed??(cast.channel ? 1 : RELEASE_SPEED))
      : charge*Math.min(.999,cast.elapsed/cast.duration);
    while(stage.elapsed + 1e-6 < target) {
      const dt=Math.min(1/60,target-stage.elapsed);
      if(!this.step(cast,dt,this.clock-target+stage.elapsed+dt)) return;
    }
  }
  private step(cast:LiveCast,dt:number,time:number) {
    const stage=cast.stage!;
    if(cast.released && !cast.recalled && cast.elapsed >= cast.duration - .045) {
      cast.recalled=true;
      stage.dismiss();
    }
    if(stage.advance(dt,time)) return true;
    this.remove(cast);
    return false;
  }
  update(dt:number, world:WorldView, settings:Settings, player=this.playerId) {
    this.clock += dt;
    for(const [key,entry] of this.idle) if(this.clock>=entry.until) {
      entry.stage.dispose();this.idle.delete(key);
    }
    if(world.restoredCasts && this.restored!==world.restoredCasts) {
      this.restored=world.restoredCasts;
      for(const entry of this.restored) if(!entry.clipKey)this.handle(entry.event,world,player,settings,entry.age);
    }
    const full=settings.fxDensity==='full', essential=settings.fxDensity==='essential';
    const allyLimit=essential ? 0 : full ? 3 : 1;
    let allies=0, self=0, hostiles=0;
    // Show the newest casts first. Hidden stages keep their original timing for LAN and persistent zones.
    for(const cast of Array.from(this.casts).reverse()){
      cast.group.visible=cast.owner==='ally' ? ++allies<=allyLimit
        : cast.owner==='self' ? ++self<=(essential?1:2) : ++hostiles<=2;
      const scale=(cast.layer?.scale??1)*(cast.owner==='ally'?.24:.40)*(full?1.10:essential?.76:1);
      cast.group.scale.set(scale,scale*.62,cast.placement==='line'?.75*(cast.layer?.scale??1):scale);
      if(cast.stage) {
        const nearWarning=this.clarity.overlap({x:cast.group.position.x,z:cast.group.position.z},1)===0;
        cast.stage.glow=(cast.owner==='ally'?.15:.34)*(settings.reduceFlash?.5:1)*(nearWarning?.65:1);
      }
    }
    for (const cast of this.casts) {
      cast.elapsed += dt;
      if (cast.released && cast.elapsed >= cast.duration) { this.remove(cast); continue; }
      if(cast.group.visible && cast.launch){
        const launch=cast.launch;
        cast.launch=undefined;
        launch();
      }
      if(cast.layer)cast.layer.place(cast.group);
      else if (!cast.released || cast.placement === 'self') {
        const p = world.getEntity(cast.actor)?.pos;
        if (p) cast.group.position.set(p.x,this.ground(p.x,p.z),p.z);
      }
      const stage = cast.stage;
      if (!stage) {
        if (typeof document === 'undefined' && cast.elapsed >= cast.duration) this.remove(cast);
        continue;
      }
      if(this.viewCamera) stage.view(this.viewCamera,this.size.x || 1,this.size.y || 1);
      // Keep the original step size. Reconstructing dt from two accumulated clocks can move a
      // floor(rate * dt) emission into the next tick and change every subsequent random draw.
      if(cast.released && dt>0) this.step(cast,dt * (cast.layer?.speed??(cast.channel ? 1 : RELEASE_SPEED)),this.clock);
      else if(!cast.released) this.seek(cast);
    }
  }
  clearAuthoredLayers(){
    for(const cast of this.casts)if(cast.layer)this.remove(cast);
  }
  reset(reuse = false) {
    for (const cast of this.casts) this.remove(cast,reuse);
    if (!reuse) {
      for (const {stage} of this.idle.values()) stage.dispose();
      this.idle.clear();
    }
    this.restored=undefined;
  }
  dispose() {
    this.loadoutRequest++;
    this.nativeGLSLPrograms.retain(new Set());
    this.nodePrograms.retain(new Set());
    this.reset(); this.programs.dispose(); this.nodes.dispose(); this.glsl.dispose(); this.surface.removeFromParent();
    this.surface.geometry.dispose(); this.surface.material.dispose(); this.backdrop.dispose();this.after.dispose();
  }
}
