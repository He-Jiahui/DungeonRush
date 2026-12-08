import type { ClassKey, School } from '../core/types';
export const SIG_FORMS = [
  'arc',
  'thrust',
  'slam',
  'spin',
  'lunge',
  'dart',
  'bolt',
  'lance',
  'volley',
  'chain',
  'wave',
  'nova',
  'seal',
  'field',
  'wall',
  'skyfall',
  'trap',
  'post',
  'brand',
  'snap',
  'bind',
  'kick',
  'taunt',
  'tether',
  'mend',
  'bloom',
  'ward',
  'rally',
  'wash',
  'rise',
  'stance',
  'step',
  'roll',
  'leap',
  'call',
] as const;
export type SigForm = (typeof SIG_FORMS)[number];
export type SigBeat = 'tick' | 'snap' | 'sweep' | 'swell' | 'drop' | 'pulse' | 'hold';
export type SigTint = School | 'role' | 'class' | 'heal' | 'shield' | 'cleanse' | 'interrupt';
export interface VfxSignature {
  form: SigForm;
  carrier: 'cone' | 'line' | 'spot' | 'ring' | 'target' | null;
  beat: SigBeat;
  tint: SigTint;
  loudness: 0 | 1 | 2 | 3;
  variant: 1 | 2 | 3;
  flags: readonly string[];
  classKey: ClassKey;
  motif: string;
  emblem: string;
  trim: number;
  body: number;
}
