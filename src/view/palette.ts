import type { Role, School } from '../core/types';

/** Signal hues per damage school (linear-ish sRGB hex; bloom picks up the HDR multiples applied at use). */
export const SCHOOL_COLOR: Record<School, number> = {
  physical: 0xf2e6d0,
  fire: 0xff6a1f,
  frost: 0x7fd6ff,
  storm: 0xa9b4ff,
  shadow: 0x9a3cff,
  holy: 0xffdd7a,
  nature: 0x6dff7a,
  arcane: 0xe05cff,
};

/** Party identity colours (plan.md style direction). */
export const ROLE_COLOR: Record<Role, number> = {
  tank: 0x5b8dff,
  dps: 0xd04cff,
  healer: 0xffe7a0,
};

/** Hostile telegraph fill and rim: saturated orange-red, reserved for danger only. */
export const INSTRUCT_COLOR=0xfff7c9;
export const DANGER_FILL = 0xff3a12;
export const DANGER_RIM = 0xff8a2a;
/** Friendly ground effects. */
export const FRIENDLY_TEAL = 0x3fe0c8;
export const FRIENDLY_GOLD = 0xffcf6a;
export const INTERRUPT_COLOR = 0x9ff6ff;
export const HEAL_COLOR = 0x7dff9a;
export const SHIELD_COLOR = 0xbfe4ff;

export const PRIMER_COLOR: Record<string, number> = {
  sunder: 0xffb347,
  ignite: 0xff5a1f,
  chill: 0x8fe3ff,
  mark: 0xff3b5c,
  shock: 0xd9b8ff,
};
export const PRIMER_GLYPH: Record<string, number> = { sunder: 0, ignite: 1, chill: 2, mark: 3, shock: 4 };

/** Glyph atlas tiles (see glyphs.ts). */
export const GLYPH = { sunder: 0, ignite: 1, chill: 2, mark: 3, shock: 4, star: 5, alert: 6, diamond: 7, cross: 8, rune: 9, ring: 10, pip: 11, sun: 12, drop: 13 } as const;

/** Impact preset → colour; unknown presets fall back to the school colour. */
export const IMPACT_COLOR: Record<string, number> = {
  spark: 0xffe2a8,
  burst: 0xfff0d8,
  fire: 0xff6a1f,
  frost: 0x8fe3ff,
  shadow: 0xa040ff,
  holy: 0xffe08a,
  storm: 0xb9c2ff,
  nature: 0x7dff7a,
  heal: HEAL_COLOR,
};

/** Zone looks: pattern ids understood by the decal shader. */
export const ZONE_PATTERN = { fire: 0, frost: 1, radiant: 2, swirl: 3, storm: 4, rune: 5, quake: 6, starRune: 7, smoke: 8, hallowed: 9, rift: 10, snare: 11, volley: 12, stormward: 13 } as const;
export interface ZoneLook { pattern: number; color: number; rim: number }
export const ZONE_LOOKS: Record<string, ZoneLook> = {
  fire_pool: { pattern: ZONE_PATTERN.fire, color: 0xff5a14, rim: 0xffb04a },
  frost_field: { pattern: ZONE_PATTERN.frost, color: 0x6fc8ff, rim: 0xd8f4ff },
  heal_circle: { pattern: ZONE_PATTERN.radiant, color: 0x63ff9a, rim: 0xd8ffb0 },
  void_pool: { pattern: ZONE_PATTERN.swirl, color: 0x8a2cff, rim: 0xd08cff },
  storm: { pattern: ZONE_PATTERN.storm, color: 0x8f9cff, rim: 0xe8ecff },
  rune: { pattern: ZONE_PATTERN.rune, color: 0xff7ad8, rim: 0xffd0f0 },
  quake: { pattern: ZONE_PATTERN.quake, color: 0xd8742a, rim: 0xffc27a },
  shockwave: { pattern: ZONE_PATTERN.quake, color: 0xd8742a, rim: 0xffc27a },
  poison: { pattern: ZONE_PATTERN.swirl, color: 0x6cff3a, rim: 0xd2ff9a },
  holy_ground: { pattern: ZONE_PATTERN.radiant, color: 0xffd25a, rim: 0xfff2c0 },
  // the later classes: starlight (violet fill, pale gold rim: never the orange-red of danger), soot, consecrated gold
  star_rune: { pattern: ZONE_PATTERN.starRune, color: 0x5d6cff, rim: 0xfff0cc },
  smoke: { pattern: ZONE_PATTERN.smoke, color: 0x7f887c, rim: 0xc4ccbc },
  hallowed: { pattern: ZONE_PATTERN.hallowed, color: 0xffc24a, rim: 0xfff4c8 },
  // Ashbinder: wine-dark brimstone with an amber rim (kept off the orange-red danger family; the props carry the fire)
  fiend_hound: { pattern: ZONE_PATTERN.rift, color: 0x744543, rim: 0xf2c48a },
  fiend_emberling: { pattern: ZONE_PATTERN.rift, color: 0x744543, rim: 0xf2c48a },
  fiend_swarm: { pattern: ZONE_PATTERN.rift, color: 0x744543, rim: 0xf2c48a },
  fiend_warden: { pattern: ZONE_PATTERN.rift, color: 0x744543, rim: 0xf2c48a },
  hawk_follow: { pattern: ZONE_PATTERN.rift, color: 0x60667b, rim: 0xcbd5ee },
  hawk_circle: { pattern: ZONE_PATTERN.rift, color: 0x60667b, rim: 0xcbd5ee },
  fiend_latch: { pattern: ZONE_PATTERN.rift, color: 0x6a1636, rim: 0xffb060 },
  fiend_colossus: { pattern: ZONE_PATTERN.rift, color: 0x7a1838, rim: 0xffa040 },
  brimstone_gate: { pattern: ZONE_PATTERN.rift, color: 0x8a1c40, rim: 0xffc070 },
  // Snarewright: a quiet fletching-green ring for a waiting trap (powder gold for the cask), a scattered volley mark
  snare_jaw: { pattern: ZONE_PATTERN.snare, color: 0x4f7a32, rim: 0xd8ff8a },
  snare_cask: { pattern: ZONE_PATTERN.snare, color: 0x7a6a2a, rim: 0xffe08a },
  arrow_rain: { pattern: ZONE_PATTERN.volley, color: 0x5a7a42, rim: 0xe8ffc0 },
  // Galecarver: a storm-blue ward with spokes under a post, a forked flash under a sky strike
  storm_post: { pattern: ZONE_PATTERN.stormward, color: 0x2a6f8a, rim: 0x9ff0ff },
  storm_crown: { pattern: ZONE_PATTERN.stormward, color: 0x337fa0, rim: 0xc8f8ff },
  sky_strike: { pattern: ZONE_PATTERN.storm, color: 0x5fa8c8, rim: 0xe0fbff },
};
const ZONE_BY_SCHOOL: Record<School, string> = {
  physical: 'quake', fire: 'fire_pool', frost: 'frost_field', storm: 'storm', shadow: 'void_pool',
  holy: 'holy_ground', nature: 'poison', arcane: 'rune',
};
export function zoneLook(preset: string | undefined, school: School, healing: boolean): ZoneLook {
  if (preset && ZONE_LOOKS[preset]) return ZONE_LOOKS[preset];
  if (healing) return ZONE_LOOKS[school === 'nature' ? 'heal_circle' : 'holy_ground'];
  return ZONE_LOOKS[ZONE_BY_SCHOOL[school]];
}

/** Status aura presets → colour. */
export const AURA_COLOR: Record<string, number> = {
  binding: 0xd8caa8,
  mouthSeal: 0xbfa1e3,
  burn: 0xff6a1f,
  chill: 0x8fe3ff,
  shock: 0xc9b8ff,
  mark: 0xff3b5c,
  shield: SHIELD_COLOR,
  regen: HEAL_COLOR,
  enrage: 0xff2a2a,
  stun: 0xfff07a,
  ward: 0xffd25a,
  bleed: 0xd0102a,
  poison: 0x7dff3a,
  venom: 0x9cff4a,
  blessing: 0xffe6a0,
  bulwark: 0xffd27a,
  veil: 0xb4a8d8,
  snared: 0xd8ff8a,
};
