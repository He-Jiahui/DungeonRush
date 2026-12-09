import * as THREE from 'three';
import { allClasses, getAbility, hasAbility } from '../../core/registry';
import type { Settings, SimEvent, Vec2, WorldView } from '../../core/types';
import type { GroundFn } from '../ground';
import type { ClarityGovernor } from '../clarity';
import bindings from './referenceBindings.json';
import sources from './sourceBindings.json';
import { SourceSpell, SourceNodePass, loadSourceSpell } from './sourceSpellRuntime.js';

interface Binding {pack:string;placement:string;color:string}
interface Source {family:string;key:string;placement:string}
export const referenceBindings: Readonly<Record<string, Binding | undefined>> = bindings;
const originals: Record<string,Source> = sources;
const equivalents = new Map<string,Source>();

/** Extend the explicit bindings within the same cast shape, school and action roles. */
export function sourceForAbility(id:string):Source|undefined {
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

export function referenceLifetime(id:string) {
  const ability = getAbility(id);
  return ability.channel?.duration ?? Math.max(ability.recovery,1);
}
interface LiveCast {
  id:string; actor:number; castId?:number; channel:boolean; placement:string; group:THREE.Group;
  stage?:SourceSpell; elapsed:number; stopped:boolean; released:boolean; duration:number; tail:number;
}
export class ReferenceCasts {
  private readonly casts = new Set<LiveCast>();
  private readonly nodes = new SourceNodePass();
  private readonly surface = new THREE.Mesh(new THREE.BufferGeometry(),
    new THREE.MeshBasicMaterial({ transparent:true, colorWrite:false, depthWrite:false }));
  private readonly size = new THREE.Vector2();
  private clock = 0;
  private frame = -1;
  constructor(private parent:THREE.Object3D, private ground:GroundFn, _clarity:ClarityGovernor) {
    this.surface.geometry.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0,0,0,0,0,0,0],3));
    this.surface.frustumCulled = false;
    this.surface.renderOrder = 2000;
    this.surface.name = 'Source spell node pass';
    this.surface.onAfterRender = (renderer,_scene,camera) => {
      if (!this.casts.size || !(camera as THREE.PerspectiveCamera).isPerspectiveCamera) return;
      if (this.frame === renderer.info.render.frame) return;
      this.frame = renderer.info.render.frame;
      renderer.getDrawingBufferSize(this.size);
      const nodeStages:SourceSpell[] = [];
      for (const cast of this.casts) {
        const stage = cast.stage;
        if (!stage) continue;
        if (stage.source.nodeRenderer) {
          stage.root.matrix.copy(cast.group.matrixWorld);
          stage.root.matrixAutoUpdate = false;
          stage.root.matrixWorldNeedsUpdate = true;
          nodeStages.push(stage);
        }
        stage.view(camera,this.size.x,this.size.y);
      }
      this.nodes.render(renderer,camera,nodeStages);
    };
  }
  preload(_name:string, ids:readonly string[] = []) {
    if (typeof document === 'undefined') return;
    for (const id of ids) {
      const source = sourceForAbility(id);
      if (source) void loadSourceSpell(source.family,source.key).catch(error => console.error(`Load spell ${id}`,error));
    }
  }
  private remove(cast:LiveCast) {
    cast.stopped = true;
    cast.stage?.dispose();
    cast.stage?.root.removeFromParent();
    cast.group.removeFromParent();
    this.casts.delete(cast);
    if (!this.casts.size) this.surface.removeFromParent();
  }
  handle(ev:SimEvent, world:WorldView, _player:number, settings:Settings) {
    if (ev.type === 'wipe') { this.reset(); return; }
    if (ev.type === 'death' || ev.type === 'despawn' || ev.type === 'interrupted' || ev.type === 'abilityEnd') {
      for (const cast of this.casts) {
        if (cast.actor !== ev.id || ('abilityId' in ev && ev.abilityId !== cast.id)) continue;
        if ('abilityId' in ev && ev.castId !== undefined && cast.castId !== ev.castId) continue;
        if (!cast.released || (cast.channel && ev.type !== 'abilityEnd')) this.remove(cast);
        else if (cast.channel) cast.channel = false;
      }
      return;
    }
    if (ev.type !== 'abilityStart' && ev.type !== 'abilityRelease') return;
    const source = sourceForAbility(ev.abilityId), actor = world.getEntity(ev.id);
    if (!source || !actor) return;
    if (ev.type === 'abilityStart') {
      this.preload('',[ev.abilityId]);
      return;
    }
    if (ev.castId !== undefined && [...this.casts].some(c => c.castId === ev.castId && c.actor === ev.id)) return;
    const at:Vec2 = source.placement === 'ground' || source.placement === 'target' ? ev.aimPoint : ev.pos;
    const ability = getAbility(ev.abilityId);
    const group = new THREE.Group();
    group.name = `Reference cast ${ev.abilityId}`;
    group.position.set(at.x,this.ground(at.x,at.z)+.025,at.z);
    group.rotation.y = ev.yaw;
    group.userData.source = `${source.family}/${source.key}`;
    const cast:LiveCast = {id:ev.abilityId, actor:ev.id, castId:ev.castId, group, channel:!!ability.channel,
      elapsed:0, stopped:false, released:true, placement:source.placement, duration:referenceLifetime(ev.abilityId),tail:0};
    this.parent.add(group);
    this.casts.add(cast);
    if (!this.surface.parent) this.parent.add(this.surface);
    if (typeof document === 'undefined') return;
    void loadSourceSpell(source.family,source.key).then(lib => {
      if (cast.stopped) return;
      const root = new THREE.Group();
      (lib.nodeRenderer ? this.nodes.scene : group).add(root);
      if (lib.nodeRenderer) this.nodes.scene.environment = lib.environment;
      cast.stage = new SourceSpell(lib,root);
      cast.stage.start(source.placement === 'line' ? Math.max(ability.range,1.5) : 0);
      // The release is authoritative even when the first asset fetch spans several simulation ticks.
      for (let t=0; t<cast.elapsed; t+=1/30) {
        cast.stage.advance(Math.min(1/30,cast.elapsed-t),this.clock-cast.elapsed+t);
      }
      if (settings.reduceFlash && lib.lib.frame.uGlobalGlow) lib.lib.frame.uGlobalGlow.value = .38;
    }).catch(error => { this.remove(cast); console.error(`Start spell ${cast.id}`, error); });
  }
  update(dt:number, world:WorldView, settings:Settings) {
    this.clock += dt;
    for (const cast of this.casts) {
      cast.elapsed += dt;
      if (cast.placement === 'self') {
        const p = world.getEntity(cast.actor)?.pos;
        if (p) cast.group.position.set(p.x,this.ground(p.x,p.z)+.025,p.z);
      }
      const stage = cast.stage;
      if (!stage) {
        if (cast.elapsed > 12 || typeof document === 'undefined' && cast.elapsed >= cast.duration) this.remove(cast);
        continue;
      }
      const frame = stage.source.lib.frame;
      if (frame.uGlobalGlow) frame.uGlobalGlow.value = settings.reduceFlash ? .38 : 1;
      if (stage.effect?.recall && cast.elapsed >= cast.duration) stage.effect.recall();
      if (!stage.advance(dt,this.clock)) cast.tail += dt;
      if (cast.tail >= 1.5) this.remove(cast);
    }
  }
  reset() { for (const cast of this.casts) this.remove(cast); }
  dispose() {
    this.reset(); this.nodes.dispose(); this.surface.removeFromParent();
    this.surface.geometry.dispose(); this.surface.material.dispose();
  }
}
