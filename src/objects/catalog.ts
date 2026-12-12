import {bindTable} from '../objects/gameplayData';
import schoolAccents from './accents.json';
import {activeProject,currentAsset} from './project';
import records from './library';
import {src_objects_captures as captures} from './gameplayResources';
import type { ClassDef, EnemyDef } from '../core/types';
import type { SkillAxis } from '../timeline/axis';
export type V3 = [number, number, number];
export interface Frame {
  t: number;
  position: V3;
  rotation: V3;
  scale: number;
}
export interface Emitter {
  stack?: import('./emitterStack').EmitterOperator[];
  modules?: Partial<Record<'size'|'alpha'|'speed',string>>;
  envelopes?: Partial<Record<'size'|'alpha'|'speed', import('./curve').CurveKey[]>>;
  bindings?: Partial<Record<'rate'|'burst'|'life'|'gravity'|'spread', string>>;
  rate: number;
  burst: number;
  life: number;
  velocity: V3;
  spread: number;
  gravity: number;
  texture: string;
  curve: { t: number; color: string; size: number; alpha: number }[];
}
export interface FxLayer {
  enabledParameter?:string;
  colorParameter?:string;
  velocityParameter?:string;
  muted?: boolean;
  asset: string;
  at: number;
  duration: number;
  trim: number;
  speed: number;
  emitter?: Emitter;
}
export interface FxObject {
  envelopes?:Partial<Record<'gain'|'scale',import('./curve').CurveKey[]>>;
  attributes?: {id:string;name:string;type:'vector'|'color'|'boolean';value:V3|string|boolean;description:string}[];
  modules?: import('./particleGraph').ParticleModule[];
  parameters?: {id:string;name:string;value:number;min:number;max:number;description:string}[];
  version: 1;
  kind: 'fx';
  id: string;
  name: string;
  duration: number;
  loop: boolean;
  tail: number;
  tint: string;
  brightness: number;
  opacity: number;
  frames: Frame[];
  layers: FxLayer[];
}
export interface UnitObject {
  animation?:import('./stateMachine').Machine;
  lifecycle?:import('./stateMachine').Machine;
  profession?:import('./playerSettings').PlayerSettings;
  npc?:import('./npcBehavior').NpcSettings;
  socketBones?: Partial<Record<'weapon'|'handR'|'handL'|'head',string>>;
  growth?: Partial<Record<import('../core/types').StatKey,import('./curve').CurveKey[]>>;
  contributions?: Partial<Record<'gear'|'talent',import('./curve').CurveKey[]>>;
  version: 1;
  kind: 'unit';
  id: string;
  name: string;
  base: string;
  model: string;
  player: boolean;
  stats: Partial<EnemyDef['stats']>;
  visual: EnemyDef['visual'];
  brain: string;
  brainParams: NonNullable<EnemyDef['brainParams']>;
  radius: number;
  abilities: string[];
  loadout?: ClassDef['loadout'];
  sockets?: Record<string, V3>;
  motions: Record<string, string>;
}
export interface SkillObject {
  version: 1;
  kind: 'skill';
  id: string;
  name: string;
  base: string;
  axis: SkillAxis;
}
export type GameObject = FxObject | UnitObject | SkillObject;
export const authored = new Map<string, GameObject>();
export const objectKey = (o: Pick<GameObject, 'kind' | 'id'>) => o.kind + '/' + o.id;
for (const o of activeProject.objects ?? records as unknown as GameObject[]) authored.set(objectKey(o), o);
export const captured: Record<string, { thumb: string; duration: number }> = captures;
export const partTimes: Record<string, number> = {
  slash: 0.28,
  burst: 0.3,
  beam: 0.45,
  charge: 0.7,
  ring: 0.6,
  pillar: 0.42,
};
export const frame = (): Frame => ({ t: 0, position: [0, 0, 0], rotation: [0, 0, 0], scale: 1 });
export const accents=bindTable('accent',schoolAccents as unknown as Record<string,FxObject>);
export function fxObject(id: string): FxObject | undefined {
  const target=currentAsset('fx',id);
  return (authored.get('fx/' + target) as FxObject | undefined)??(Object.hasOwn(accents,target)?accents[target]:undefined)
    ?? (target!==id ? makeFx(target,'native:'+target) : undefined);
}
export function unitObject(id: string): UnitObject | undefined {
  return authored.get('unit/' + currentAsset('unit',id)) as UnitObject | undefined;
}
export function sourceDuration(id: string) {
  id = id.replace(/^native:/, '');
  return fxObject(id)?.duration ?? captured[id]?.duration ?? partTimes[id] ?? 0.5;
}
export function emitter(): Emitter {
  return {
    rate: 24,
    burst: 10,
    life: 0.7,
    velocity: [0, 1.4, 0],
    spread: 0.7,
    gravity: -0.9,
    texture: '',
    curve: [
      { t: 0, color: '#ffe8b2', size: 0.18, alpha: 1 },
      { t: 1, color: '#fe832b', size: 0.03, alpha: 0 },
    ],
  };
}
export function makeFx(id: string, asset?: string): FxObject {
  const duration = asset ? sourceDuration(asset) : 1.2;
  return {
    version: 1,
    kind: 'fx',
    id,
    name: id,
    duration,
    loop: false,
    tail: asset ? 0 : 0.7,
    tint: '#ffffff',
    brightness: 1,
    opacity: 1,
    frames: [frame()],
    layers: [
      {
        asset: asset ?? 'particles',
        at: 0,
        duration,
        trim: 0,
        speed: 1,
        ...(!asset ? { emitter: emitter() } : {}),
      },
    ],
  };
}
export function transformAt(keys: Frame[], t: number): Frame {
  const sorted = keys;
  if (!sorted.length) return frame();
  let i = 0;
  while (i + 1 < sorted.length && sorted[i + 1].t <= t) i++;
  const a = sorted[i],
    b = sorted[i + 1] ?? a,
    k = b.t > a.t ? Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))) : 0;
  const lerp = (v: number, w: number) => v + (w - v) * k;
  return {
    t,
    scale: lerp(a.scale, b.scale),
    position: a.position.map((v, j) => lerp(v, b.position[j])) as V3,
    rotation: a.rotation.map((v, j) => lerp(v, b.rotation[j])) as V3,
  };
}
