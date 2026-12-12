import cues from '../src/audio/sample-cues.json' with { type: 'json' };
export const sampleFiles = Object.keys(cues).map(name => `sfx/${name}.ogg`);
export const musicBank = 'assets/audio/dungeon-ensemble.mp3';
