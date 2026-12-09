type Point = { x: number; y: number; z: number };
export interface SourceAudio {
  readonly ready: boolean;
  unlock(): void;
  play(name: string, options?: { pos?: Point; gain?: number; pitch?: number }): boolean;
  loop(name: string, options: { pos?: Point; gain: number; pitch?: number }): {
    stop(): void;
    setPos(position: Point): void;
  };
  setListener(pos: Point, forward: Point): void;
  setMusic(state: string): void;
  setVolume(volumes: { master: number; music: number; sfx: number }): void;
  setAmbience(weather: { wind: number; rain: number; shelter?: number }): void;
  setPaused(paused: boolean): void;
  impactDuck(db: number, release: number): void;
  update(seconds: number): void;
  list(): {name: string; variants: number; loop: boolean; internal: boolean}[];
}
export function createAudio(): SourceAudio;
export function synthSound(name: string, variant: number, sampleRate: number): {
  sr: number; ch: Float32Array[]; variants: number; loop: boolean;
} | null;
