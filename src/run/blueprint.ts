/**
 * Dungeon blueprints: the hand-designed macro layout of a dungeon (carved by `carve`) plus its encounter tables.
 * The layout builder and the run director both read the same blueprint, so pack anchors, wave budgets and boss
 * placement always agree with the geometry they were designed for.
 */
import type { DungeonInfo, PartyMode, ProjectileWind, Rng, RoomKind, Vec2 } from '../core/types';
import type { LayoutCanvas } from './canvas';

/** one weighted entry of a spawn table; cost is spent from a pack / wave budget (equal to the enemy's forces value) */
export interface SpawnEntry {
  id: string;
  cost: number;
  weight: number;
  /** Encounter tuning for a party size. The body and its forces cost are shared. */
  byMode?: Partial<Record<PartyMode, { weight?: number; max?: number }>>;
  /** most of this enemy in one pack / wave */
  max?: number;
  /** spawns this many at once (minion swarms) when the budget allows */
  group?: number;
}

export interface SpawnTable {
  entries: SpawnEntry[];
  elitePool?: SpawnEntry[];
  /** enemy used when a pack / wave asks for an elite */
  elite: { id: string; cost: number };
  /** hard cap on bodies per pack / wave so pulls stay readable */
  maxCount: number;
}

export interface PackSpec {
  recipe?:string;
  formation?: 'ring' | 'ranks' | 'scatter' | 'posts';
  posts?: Vec2[];
  facing?: number;
  stance?: 'wander' | 'hold' | 'dormant';
  patrol?: Vec2[];
  court?: { id: string; head: boolean };
  ambush?: boolean;
  /** guaranteed first enemy id from the spawn table (wilderness teacher / lead) */
  lead?: string;
  room: string;
  /** world-space anchor (metres) */
  at: Vec2;
  budget: number;
  table: string;
  elite?: boolean;
  /** optional packs are not needed to clear their room; they exist for enemy forces and are seeded */
  optional?: boolean;
  /** the pack only exists when this world position is floor (a seeded alcove / wing) */
  needsFloorAt?: Vec2;
}

export interface WaveSpec {
  recipe?:string;
  table?: string;
  ambush?: boolean;
  /** guaranteed first enemy id from the spawn table */
  lead?: string;
  budget: number;
  elite?: boolean;
}

export interface ArenaSpec {
  room: string;
  table: string;
  waves: WaveSpec[];
}

export interface BossSpec {
  room: string;
  enemyId: string;
  final: boolean;
  /** On an open map, summon the boss when this progress seal opens. */
  summonAtGate?: string;
  /** Encounter-specific endurance. Compact source landmarks have room for fewer simultaneous hazards. */
  healthScale?: number;
  /** Solo endurance for an encounter whose open sightlines allow uninterrupted casting. */
  soloHealthScale?: number;
  /** Space available to evade the guardian's area attacks at the authored landmark. */
  damageScale?: number;
}

/** level-design pacing beat for a room (checked by tests with the level-design skill's sawtooth rule) */
export interface BeatSpec {
  room: string;
  type: 'teach' | 'combat' | 'rest' | 'climax';
  intensity: number;
}

export interface RoomSpec {
  id: string;
  kind: RoomKind;
  name: string;
  /** wing of the instance this room belongs to (RoomRuntime.zone; falls back to the carved RoomDef.zone) */
  zone?: string;
  /** seconds a competent depth-1 party needs from entering to clearing (adaptive difficulty compares against it) */
  expectedClear: number;
}

export interface AmbientSpec {
  id: string;
  rooms: string[];
  kind: 'scenery' | 'hazard' | 'modifier' | 'spawn-style' | 'overlay';
  period?: number;
  warn?: number;
  spots?: Vec2[];
  lane?: [number, number, number, number];
}
export interface OverlaySpec {
  rect?: [number, number, number, number];
  room: string;
  kind: 'unlit' | 'wornway' | 'scale';
  at: Vec2;
  radius: number;
}
export interface Blueprint {
  /** On open keystone maps either side pack can supply the last forces needed at the gate. */
  alternateForcesPacks?: boolean;
  projectileWind?: ProjectileWind;
  ambient?: AmbientSpec[];
  overlays?: OverlaySpec[];
  info: DungeonInfo;
  /** rooms in route order; ids match the rooms carved by `carve` */
  rooms: RoomSpec[];
  cols: number;
  rows: number;
  spawn: Vec2;
  spawnYaw: number;
  /** carve rooms, doors, props and lights into the canvas; rng drives the seeded variation only */
  carve(canvas: LayoutCanvas, rng: Rng): void;
  tables: Record<string, SpawnTable>;
  packs: PackSpec[];
  arenas: ArenaSpec[];
  bosses: BossSpec[];
  beats: BeatSpec[];
}

/** door ids encode the rooms they join: `<fromRoomId>><toRoomId>` in route order */
export const doorId = (from: string, to: string): string => from + '>' + to;
export function doorRooms(id: string): { from: string; to: string } | null {
  const i = id.indexOf('>');
  return i > 0 ? { from: id.slice(0, i), to: id.slice(i + 1) } : null;
}
