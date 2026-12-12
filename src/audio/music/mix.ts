import type { Part } from './arrangement';
import type { Note, Voice } from './scores';

// A voice can play the hook, answer it or sit in the backing. Resolve that role
// before adjusting the level so the player and the score room hear the same mix.
export const partFor = (n: Note): Part => {
  if (n.part) return n.part;
  switch (n.voice) {
    case 'choir': case 'hat': case 'snare': case 'kick': return n.voice;
    case 'hardKick': return 'kick';
    case 'viola': case 'cello': case 'horn': case 'reed': case 'flute': return 'strings';
    case 'drive': case 'clean': return 'guitar';
    case 'bass808': case 'reese': case 'acid': return 'bass';
    case 'glassPad': case 'airPad': return 'pad';
    case 'swell': case 'noiseRise': case 'crash': case 'reverse': case 'spark': return 'fx';
    case 'wind': case 'rain': case 'surf': case 'embers': case 'steam': case 'cave': case 'lava': case 'drop': return 'air';
    case 'pipa': case 'qin': case 'sitar': case 'oud': case 'koto': case 'marimba':
    case 'piano': case 'dulcimer': case 'chime': case 'bell': case 'harp': case 'pick': case 'lute': case 'chop': return 'keys';
    default: return 'perc';
  }
};

// dB trims from 50 ms RMS measurements of typical notes, with room for stacked
// chords. Keep small percussion transients and backing figures below the hook.
const melodic: Partial<Record<Voice, number>> = {
  acid: -1, drive: -2, reese: -1, sawLead: -1, choir: 3, flute: 5, horn: 5, trumpet: 5,
  koto: 2, marimba: 2, oud: 2, piano: 3, pipa: 2, qin: 2, reed: 4, sitar: 3, viola: 5, whistle: 6,
};
const backing: Partial<Record<Voice, number>> = {
  bass808: -3, acid: -1, hardKick: -6, kick: -2.5, snare: -2, hat: 2, drive: -4, clean: -1,
  glassPad: 2, airPad: 3, cello: 3, viola: 4, flute: 5, reed: 4, horn: 5,
  bell: 2, chime: 2, dulcimer: 3, harp: 4, lute: 5, piano: 1, pick: 3, marimba: 3, pipa: 2,
  hammer: -3, block: 5, hoof: 6, shaker: 5, tabla: 3, jingle: 4, anvil: 3, taiko: -1,
  wind: 4, cave: 5, drop: 4, rain: 3, surf: 3, steam: 2, lava: -1, swell: 3,
};
export function mixedNote(note: Note): Note {
  const { voice, part } = note;
  const db = part === 'lead' || part === 'reply'
    ? (melodic[voice] ?? 0) + (part === 'reply' ? 2.5 : 0)
    : backing[voice] ?? 0;
  return db ? { ...note, gain: note.gain * 10 ** (db / 20) } : note;
}
