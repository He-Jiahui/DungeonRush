import type { Vec2 } from '../../core/types';
import type { LabelKey as MsgKey } from '../../i18n/types';
export type BeatId = string;
export const BEAT_TYPES = [
  'counterattack',
  'pull',
  'surge',
  'gauntlet',
  'sabotage',
  'hunt',
  'escort',
  'toll',
  'hold',
  'carry',
  'quell',
  'feed',
  'rescue',
  'kindle',
  'chase',
  'defend',
  'lure',
  'slip',
  'weigh',
  'seize',
  'cleanse',
  'recover',
] as const;
export type BeatType = (typeof BEAT_TYPES)[number];
export type BeatGrade = 'full' | 'partial' | 'lapsed';
export type SlotType = BeatType | 'lesson' | 'pledge' | 'reckoning' | 'miniboss' | 'boss';
export const slots = ['start', 'trash2', 'arena3', 'trash4', 'miniboss', 'arena6', 'rest', 'boss'] as const;
export type RouteSlot = (typeof slots)[number];
export interface BeatBlueprint {
  keystone?: import('../keystones').Keystone['task'];
  id: BeatId;
  room: string;
  type: SlotType;
  title: MsgKey;
  instruction: MsgKey;
  slot: RouteSlot;
  params: { points: Vec2[]; budgets: number[] };
  /** Total budgeted body ceiling (actual rosters are seeded); forces are the authored spend. */
  budget: { bodies: number; forces: number };
  pocket?: { kind: 'tool' | 'ally' | 'boon' | 'scout'; id: string };
}
export interface ThreadDef {
  id: string;
  label: MsgKey;
  tokenMax: 4;
  spendAtBoss: string;
}
export interface DungeonBeatScript {
  dungeonId: string;
  thread: ThreadDef;
  beats: BeatBlueprint[];
}
export interface BeatResult {
  aidSpent?: true;
  room: string;
  type: BeatType;
  grade: BeatGrade;
}
export interface Actor extends Vec2 {
  fixtureKind?: import('../fixtureSites').FixtureKind;
  targetId?: number;
  contested?: boolean;
  anchor?: Vec2;
  kind: 'station' | 'item' | 'mover' | 'works' | 'captive' | 'watch' | 'zone';
  progress: number;
  done: boolean;
  meter: number;
  cooldown: number;
  used: boolean;
  carrier?: number;
  radius?: number;
  yaw?: number;
  rays?: number[];
  work?: number;
  lit?: boolean;
  usable?: boolean;
}
export interface LiveBeat {
  keystone?: import('../keystones').Keystone['task'];
  id: BeatId;
  room: string;
  type: SlotType;
  title: MsgKey;
  instruction: MsgKey;
  actors: Actor[];
  meter: { value: number; max: number; label: MsgKey; centre?: number; tolerance?: number };
  tokens: number;
  grade?: BeatGrade;
  cue?: number;
  notes?: number[];
  path?: Vec2[];
  scout?: Vec2[];
  tasks?: { from: Vec2; to: Vec2; role: string }[];
  hideMeter?: boolean;
}
