/** Scales and pitch helpers for the procedural score (pure). */

export const SCALES = {
  ionian: [0, 2, 4, 5, 7, 9, 11],
  lydian: [0, 2, 4, 6, 7, 9, 11],
  mixolydian: [0, 2, 4, 5, 7, 9, 10],
  melodicMinor: [0, 2, 3, 5, 7, 9, 11],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  aeolian: [0, 2, 3, 5, 7, 8, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  harmonicMinor: [0, 2, 3, 5, 7, 8, 11],
  phrygianDominant: [0, 1, 4, 5, 7, 8, 10],
} as const satisfies Record<string, readonly number[]>;
export type ScaleName = keyof typeof SCALES;

export const midiToHz = (m: number): number => 440 * Math.pow(2, (m - 69) / 12);

/** MIDI note of a scale degree (degrees beyond the scale wrap into higher / lower octaves) */
export function degreeToMidi(scale: ScaleName, root: number, degree: number): number {
  const s = SCALES[scale];
  const n = s.length;
  const d = Math.trunc(degree);
  const oct = Math.floor(d / n);
  const idx = ((d % n) + n) % n;
  return root + oct * 12 + s[idx];
}

/** stacked-thirds chord on a degree: 3 notes, or 4 with the seventh */
export function chordMidis(scale: ScaleName, root: number, degree: number, seventh = false): number[] {
  const out = [0, 2, 4].map((k) => degreeToMidi(scale, root, degree + k));
  if (seventh) out.push(degreeToMidi(scale, root, degree + 6));
  return out;
}
