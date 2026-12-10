import type { Group } from 'three';

export interface FixtureModel {
  root: Group;
  /** Authoritative progress is reversible while contested. Time is shared run time in seconds. */
  update(progress: number, time: number): void;
}
