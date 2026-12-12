import type { LobbyState } from './protocol';

export type Visibility = 'public' | 'private';
export interface PublicRoom {
  code: string;
  leader: string;
  dungeonId: string;
  depth: number;
  phase: LobbyState['phase'];
  players: number;
  full: boolean;
}
