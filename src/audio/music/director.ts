/**
 * Music state selection with hysteresis (pure). Derives the target state, intensity level and timer urgency from
 * a few run facts each frame; holds combat / boss for a while after they end so the score does not flap when a
 * pack dies and the next one is pulled a moment later. The player quantizes changes to the map's beat grid.
 */
import type { RunPhase } from '../../core/types';
import type { Flavour, Level, MusicState } from './arrange';

export interface MusicInputs {
  hasSession: boolean;
  /** state chosen by setMusic, used when there is no session */
  manual: MusicState;
  phase: RunPhase | null;
  /** weighted count of hostiles in combat (minion 0.5, normal 1, elite 2) */
  threat: number;
  /** A visible pack just outside combat range. */
  nearby?: boolean;
  bossActive: boolean;
  bossPhase: number;
  bossPhases: number;
  /** seconds left on the run clock, null when not applicable */
  timeLeft: number | null;
  flavour: Flavour;
}

export interface MusicTarget {
  state: MusicState;
  /** Anticipation and the first call on a sudden pull, before the full combat ostinato. */
  encounter?: boolean;
  flavour: Flavour;
  level: Level;
  /** smoothed 0..1 intensity */
  intensity: number;
  /** 0 none, 1 last minute (ticking on beats), 2 last 15 s (ticking on eighths) */
  urgency: 0 | 1 | 2;
  /** what plays after a one-shot cadence ends */
  fallback: MusicState;
}

export const MUSIC_TUNING = {
  combatExitHold: 5,
  bossExitHold: 3,
  encounterHold: 2,
  /** threat that maps to full combat intensity */
  threatFull: 8,
  smoothRate: 1.2,
  levelUp: [0.35, 0.7] as const,
  levelDown: [0.2, 0.5] as const,
  urgencyAt: 60,
  urgentAt: 15,
};

export class MusicDirector {
  private combatHold = 0;
  private bossHold = 0;
  private nearbyHold = 0;
  private intensity = 0;
  private level: Level = 0;
  private lastPhase = 1;

  update(dtIn: number, inp: MusicInputs): MusicTarget {
    const dt = Number.isFinite(dtIn) && dtIn > 0 ? Math.min(dtIn, 0.25) : 0;
    const T = MUSIC_TUNING;
    if (!inp.hasSession) {
      this.reset();
      return { state: inp.manual, flavour: inp.flavour, level: 0, intensity: 0, urgency: 0, fallback: 'menu' };
    }
    if (inp.phase === 'complete' || inp.phase === 'failed') {
      this.reset();
      return { state: inp.phase === 'complete' ? 'victory' : 'defeat', flavour: inp.flavour, level: 0, intensity: 0, urgency: 0, fallback: 'none' };
    }

    const threat = Number.isFinite(inp.threat) ? Math.max(0, inp.threat) : 0;
    const surprise = threat > 0 && !this.combatHold && !this.nearbyHold && !this.bossHold;
    this.nearbyHold = inp.nearby ? T.encounterHold : Math.max(0, this.nearbyHold - dt);
    this.combatHold = threat > 0 ? T.combatExitHold : Math.max(0, this.combatHold - dt);
    if (inp.bossActive) this.lastPhase = Math.max(1, Math.floor(inp.bossPhase) || 1);
    this.bossHold = inp.bossActive ? T.bossExitHold : Math.max(0, this.bossHold - dt);

    let state: MusicState;
    let raw: number;
    if (this.bossHold > 0) {
      state = 'boss';
      const phases = Math.max(1, Math.floor(inp.bossPhases) || 1);
      raw = phases <= 1 ? 0.5 : (this.lastPhase - 1) / (phases - 1);
    } else if (this.combatHold > 0) {
      state = 'combat';
      raw = Math.min(1, threat / T.threatFull);
    } else {
      state = 'explore';
      raw = inp.phase === 'intro' ? 0 : 0.15;
    }
    this.intensity += (raw - this.intensity) * (1 - Math.exp(-T.smoothRate * dt));
    if (!Number.isFinite(this.intensity)) this.intensity = 0;

    if (state === 'boss') this.level = Math.max(0, Math.min(2, this.lastPhase - 1)) as Level;
    else this.level = nextLevel(this.level, this.intensity);

    let urgency: 0 | 1 | 2 = 0;
    if (inp.phase === 'active' && inp.timeLeft !== null && Number.isFinite(inp.timeLeft) && inp.timeLeft > 0) {
      urgency = inp.timeLeft <= T.urgentAt ? 2 : inp.timeLeft <= T.urgencyAt ? 1 : 0;
    }
    // A surprise pull requests the opening once. The player knows its exact length in this map's metre.
    const encounter = inp.phase === 'active' && (state === 'explore' && this.nearbyHold > 0 || state === 'combat' && surprise);
    return { state, encounter, flavour: inp.flavour, level: this.level, intensity: this.intensity, urgency, fallback: 'none' };
  }

  reset(): void {
    this.combatHold = 0;
    this.bossHold = 0;
    this.nearbyHold = 0;
    this.intensity = 0;
    this.level = 0;
    this.lastPhase = 1;
  }
}

/** intensity → level with separate up / down thresholds */
export function nextLevel(current: Level, intensity: number): Level {
  const { levelUp, levelDown } = MUSIC_TUNING;
  let l = current;
  if (l < 2 && intensity > levelUp[l as 0 | 1]) l = (l + 1) as Level;
  else if (l > 0 && intensity < levelDown[(l - 1) as 0 | 1]) l = (l - 1) as Level;
  return l;
}
