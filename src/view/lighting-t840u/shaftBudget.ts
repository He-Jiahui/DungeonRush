import type { Settings } from '../../core/types';
import type { AttentionState } from '../clarity';

/** Values from the current draw, after the clarity governor has updated. */
export interface ShaftFrame {
  quality: Settings['quality'];
  postEffects: boolean;
  reduceFlash: boolean;
  attention: AttentionState;
  warningActive: boolean;
}

const budgets = {
  medium: { scale: 1 / 3, steps: 32 },
  high: { scale: 1 / 2, steps: 48 },
} as const;

export function shaftBudget(frame: ShaftFrame) {
  if (frame.quality === 'low' || !frame.postEffects || frame.reduceFlash ||
      frame.warningActive || frame.attention === 'hush') return null;
  return budgets[frame.quality];
}
