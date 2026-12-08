import type { Verb } from '../view/cues';
/** 96 × 96 normalized pen paths. World billboards and HUD cast bars share these masters. */
export const VERB_PATH: Record<Verb, string> = {
  avoid: 'M0 -27 A27 27 0 1 1 -.1 -27 M-9 -34 L0 -44 9 -34 M34 -9 L44 0 34 9 M9 34 L0 44 -9 34 M-34 9 L-44 0 -34 -9',
  frontal: 'M-40 -26 L0 36 40 -26 M0 36 V-39',
  tankbuster: 'M-31 -34 H31 V5 L0 40 -31 5 Z M4 -32 L-9 -6 7 0 -6 31',
  spread: 'M-11 -22 L0 -39 11 -22 M22 -11 L39 0 22 11 M11 22 L0 39 -11 22 M-22 11 L-39 0 -22 -11',
  stack: 'M-11 -36 L0 -18 11 -36 M36 -11 L18 0 36 11 M11 36 L0 18 -11 36 M-36 11 L-18 0 -36 -11',
  soak: 'M-11 -36 L0 -18 11 -36 M36 -11 L18 0 36 11 M11 36 L0 18 -11 36 M-36 11 L-18 0 -36 -11 M0 -8 A8 8 0 1 1 -.1 -8',
  interrupt: 'M-39 0 H39 M16 -42 L-15 4 9 4 -16 40',
  jump: 'M-38 22 Q0 -62 38 22 M-14 32 H14',
  gap: 'M-12 -31 H-33 V31 H-12 M12 -31 H33 V31 H12',
  hide: 'M-33 16 H33 M0 -15 A9 9 0 1 1 -.1 -15',
  swap: 'M0 -35 A35 35 0 1 1 -.1 -35 M0 -33 V33 M4 -20 L25 -10 M4 -3 L28 7 M4 14 L22 23',
  brace: 'M0 -29 A29 29 0 1 1 -.1 -29 M0 -41 V-20 M41 0 H20 M0 41 V20 M-41 0 H-20',
  switch: 'M-31 -18 L0 16 31 -18 M0 28 V31',
};
