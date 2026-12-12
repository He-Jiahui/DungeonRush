import type { ScoreLayer, SourceAudio } from '../../../assets/greywolf/audio.js';
import type { Level } from './arrange';
import { playBar } from './orchestra';
import { LOOP_BARS, scoreBar, type Cue, type Score } from './scores';

/** Schedule against the audio clock. Changing intensity never restarts the musical phrase. */
export class ScorePlayer {
  private active?: { score: Score; cue: Cue; layer: ScoreLayer; bar: number; next: number };

  constructor(private readonly engine: Pick<SourceAudio, 'createScoreLayer'>) {}

  stop(fade = .55) {
    this.active?.layer.fade(fade);
    this.active = undefined;
  }

  update(score: Score, cue: Cue, level: Level, urgency = 0) {
    let part = this.active;
    if (!part || part.score !== score || part.cue !== cue) {
      const opening = part?.score === score && part.cue === 'encounter' && part.bar === 1 && cue === 'combat';
      if (part && opening && part.next > part.layer.output.context.currentTime + .4) return;
      const layer = this.engine.createScoreLayer();
      const now = layer.output.context.currentTime;
      let next = now + .04;
      if (part) {
        // Join the outgoing grid on a sixteenth; the boss entrance should never wait for a whole bar.
        const grid = 15 / part.score.tempo[part.cue];
        if (opening) next = Math.max(next, part.next);
        else next += ((part.next - next) % grid + grid) % grid;
        this.stop(next - now + (cue === 'explore' ? .86 : .34));
      }
      this.active = part = { score, cue, layer, bar: 0, next };
    }
    const now = part.layer.output.context.currentTime;
    if (part.next < now) part.next = now + .04; // resume after a hidden tab without replaying missed bars
    if (part.next > now + .4) return;
    const bar = scoreBar(score, cue, part.bar, level, urgency);
    playBar(part.layer, score, cue, part.next, bar.notes);
    part.next += bar.duration;
    part.bar = (part.bar + 1) % LOOP_BARS[cue];
  }
}
