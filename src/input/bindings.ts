import type { SlotKey } from '../core/types';

/** gameplay actions that are not ability slots */
export type UiAction = 'pause' | 'lockTarget' | 'interact';
export type MoveAction = 'forward' | 'back' | 'left' | 'right';
export type Action = SlotKey | UiAction | MoveAction;

/** KeyboardEvent.code → action (physical keys, so WASD stays WASD on AZERTY etc.) */
export const KEY_BINDINGS: Readonly<Record<string, Action>> = {
  KeyW: 'forward',
  KeyS: 'back',
  KeyA: 'left',
  KeyD: 'right',
  ArrowUp: 'forward',
  ArrowDown: 'back',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyQ: 'a1',
  KeyE: 'a2',
  KeyR: 'a3',
  KeyF: 'ult',
  Space: 'dodge',
  Tab: 'lockTarget',
  Escape: 'pause',
  KeyG: 'interact',
  Enter: 'interact',
  NumpadEnter: 'interact',
};

/** MouseEvent.button → slot */
export const MOUSE_BINDINGS: Readonly<Record<number, SlotKey>> = { 0: 'basic', 2: 'heavy' };

/** codes whose browser default must be suppressed while gameplay input is live */
export const PREVENT_DEFAULT = new Set(['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

/** standard-mapping gamepad button index → action */
export const PAD_BINDINGS: Readonly<Record<number, Action>> = {
  0: 'dodge',
  1: 'a3',
  2: 'a1',
  3: 'a2',
  4: 'lockTarget',
  5: 'ult',
  6: 'heavy',
  7: 'basic',
  8: 'interact',
  9: 'pause',
  11: 'lockTarget',
};
export const PAD_LABELS: Readonly<Record<SlotKey, string>> = { basic: 'RT', heavy: 'LT', a1: 'X', a2: 'Y', a3: 'B', a4:'LB', ult: 'RB', dodge: 'A' };
export const TRIGGER_THRESHOLD = 0.35;
export const LEFT_DEADZONE = 0.2;
export const RIGHT_DEADZONE = 0.15;
export const RIGHT_CURVE = 1.6;
/** right-stick look speed at full deflection, in mouse-pixel equivalents per second */
export const PAD_LOOK_SPEED = 1100;
/** d-pad zoom speed in wheel notches per second */
export const PAD_ZOOM_RATE = 6;
/** reject single mouse deltas larger than this (some browsers emit a spurious jump when the lock engages) */
export const MAX_MOUSE_DELTA = 400;

/** first key code bound to a slot */
export function codeForSlot(slot: SlotKey): string | null {
  for (const code of Object.keys(KEY_BINDINGS)) if (KEY_BINDINGS[code] === slot) return code;
  return null;
}

/** readable fallback label for a KeyboardEvent.code */
export function codeLabel(code: string): string {
  if (code.startsWith('Key') && code.length === 4) return code.slice(3);
  if (code.startsWith('Digit') && code.length === 6) return code.slice(5);
  if (code.startsWith('Numpad')) return 'Num' + code.slice(6);
  if (code.startsWith('Arrow')) return code.slice(5);
  if (code === 'Escape') return 'Esc';
  return code;
}

/**
 * Radial deadzone with response curve: inside `dead` the stick reads 0; outside, the magnitude is rescaled from
 * [dead, 1] to [0, 1] and raised to `curve`, keeping direction. Output length never exceeds 1.
 */
export function radialDeadzone(x: number, y: number, dead: number, curve = 1, out: { x: number; y: number } = { x: 0, y: 0 }): { x: number; y: number } {
  const fx = Number.isFinite(x) ? x : 0;
  const fy = Number.isFinite(y) ? y : 0;
  const mag = Math.hypot(fx, fy);
  if (mag <= dead || mag === 0) {
    out.x = 0;
    out.y = 0;
    return out;
  }
  const norm = Math.min(1, (mag - dead) / Math.max(1e-6, 1 - dead));
  const scaled = Math.pow(norm, Math.max(0.1, curve));
  out.x = (fx / mag) * scaled;
  out.y = (fy / mag) * scaled;
  return out;
}

/** wheel delta → notches (+ = away from the player / zoom out) */
export function wheelNotches(deltaY: number, deltaMode: number): number {
  if (!Number.isFinite(deltaY)) return 0;
  if (deltaMode === 1) return deltaY / 3;
  if (deltaMode === 2) return Math.sign(deltaY);
  return deltaY / 100;
}
