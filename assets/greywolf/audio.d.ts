type Point = { x: number; y: number; z: number };
export interface ScoreLayer {
  readonly output: GainNode;
  bow(inst: 'cello' | 'viola', midi: number, t: number, dur: number, vel: number,
    opts: { atk: number; rel: number; bright: number; vib?: number; trem?: number; sus?: number }): void;
  hit(name: 'mus_drum' | 'mus_tek' | 'mus_heart', t: number, gain: number, rate: number): void;
  fade(seconds: number): void;
}
export interface SourceAudio {
  readonly ready: boolean;
  createScoreLayer(): ScoreLayer;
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
