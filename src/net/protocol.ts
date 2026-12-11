import type {
  ClassKey, SpecIndex, Item, GearSlot, Grade,
  PartySeat,
  CompanionPicks,
  DungeonLayout,
  Intent,
  Role,
  RoleSummary,
  RunOptions,
  RunResult,
} from '../core/types';
import type { Snapshot } from './replicate';
// Never reuse a protocol number for another wire shape.
export const PROTOCOL = 12;

export type WireLayout = Omit<DungeonLayout, 'solid' | 'tiles' | 'elevation'> & {
  elevation?: number[];
  solid: number[];
  tiles: number[];
};
interface SeatBuild {
  classKey: ClassKey;
  spec: SpecIndex;
  loadout: readonly string[];
  summary: RoleSummary;
  bag: Item[];
}
export type ClientMessage =
  | {
      type: 'hello';
      protocol: number;
      contentHash: string;
      catalogHash: string;
      code: string;
      name: string;
      token?: string;
      snapshotReceipts?: true;
      compactSnapshots?: 1 | 2;
    }
  | ({ type: 'sit' | 'swap'; seat: PartySeat } & SeatBuild)
  | ({ type: 'answer'; accept: true } & SeatBuild)
  | { type: 'answer'; accept: false }
  | { type: 'ready'; ready: boolean }
  | { type: 'stand' }
  | { type: 'aiClass'; seat: PartySeat; classKey: ClassKey; spec:SpecIndex }
  | { type: 'aiPicks'; picks: Partial<CompanionPicks>; specs:Partial<Record<PartySeat,SpecIndex>>; prefill: boolean }
  | { type: 'moveWaiting'; id: number }
  | { type: 'leader'; id: number }
  | { type: 'settings'; depth: number; dungeonId: string }
  | { type: 'start' | 'leave' | 'abandon' | 'ack' | 'assist' | 'autoplay' | 'bots' }
  | { type: 'idle'; seq: number }
  | { type: 'syncProbe' }
  | { type: 'seenSnapshot'; tick: number }
  | { type: 'receivedResult'; runId: string }
  | { type: 'input'; seq: number; intent: Intent };
export interface Occupant {
  id: number;
  name: string;
  seat: PartySeat | null;
  classKey: ClassKey | null;
  spec:SpecIndex|null;
  waiting: boolean;
  canMove: boolean;
  ready: boolean;
  online: boolean;
  seal: number;
  cover: boolean;
}
export interface GearPreview {
  score:number;
  pieces:{slot:GearSlot; baseId:string; name:string; ilvl:number; grade:Grade; source:'standard'|'bag'; owner?:string}[];
}
export interface LobbyState {
  aiGear?: Partial<Record<PartySeat,GearPreview>>;
  phase: 'lobby' | 'starting' | 'running' | 'results';
  leader: number | null;
  dungeonId: string;
  depth: number;
  cap: number;
  aiPicks: CompanionPicks;
  prefilled: boolean;
  fielded: Record<PartySeat, { classKey: ClassKey; spec:SpecIndex; human: boolean; name: string; reserved: boolean }>;
  counts: { seated: number; reserved: number; waiting: number; seats: 5; slots: 8 };
  people: Occupant[];
  swap: { from: number; to: number } | null;
}
export type ServerMessage =
  | {
      type: 'welcome';
      id: number;
      token: string;
      protocol: number;
      contentHash: string;
      catalogHash: string;
      buildId: string;
    }
  | { type: 'lobby'; state: LobbyState }
  | { type: 'error'; code: string; fatal?: boolean }
  | {
      type: 'runStart';
      runId: string;
      options: RunOptions;
      playerId: number;
      seed: number;
      seat: PartySeat;
      humans: PartySeat[];
      seats: Record<PartySeat, number>;
      layout: WireLayout;
      assisted: boolean;
    }
  | { type: 'snap'; snap: Snapshot; ack: number }
  | {
      type: 'complete';
      specId:string;
      runId: string;
      result: RunResult;
      seat: PartySeat;
      role: Role;
      classKey: ClassKey;
      playerId: number;
      assisted: boolean;
    }
  | { type: 'status'; phase: string; elapsed: number; deaths: number; deathLimit: number; bossName?: string }
  | { type: 'seatChanged'; seat: PartySeat; entityId: number; human: boolean; name: string }
  | { type: 'syncPong';tick:number }
  | { type: 'left' | 'serverClosing' };
