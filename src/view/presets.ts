/**
 * Names of every presentation preset the view implements, kept free of three.js so data tests can import them.
 * Content refers to these by string (AbilityDef.vfx, ProjectileEffect.visual, ZoneEffect.visual, StatusDef.vfx,
 * VisualDef.weapon / headgear / extras). Each list is backed by an exhaustive implementation (a switch with a never
 * default or a Record over the union) in rig.ts, fx.ts or classFx.ts, so a name listed here cannot be left
 * unimplemented, and tests/view/presets.test.ts proves every name the content uses is listed.
 */

/** cast (wind-up) presets drawn by FxSystem.casting */
export const CORE_CASTS = ['none', 'charge_glow', 'weapon_glow', 'ground_rune'] as const;
/** cast presets of the later classes, drawn by ClassFx */
export const CLASS_CASTS = ['rune_circle', 'sigil_hand', 'prayer', 'fiend_brand', 'bow_draw', 'storm_carve'] as const;
export type CoreCast = (typeof CORE_CASTS)[number];
export type ClassCast = (typeof CLASS_CASTS)[number];

/** release presets drawn by FxSystem.release */
export const CORE_RELEASES = ['none', 'slash_arc', 'spin', 'thrust', 'slam', 'shockwave', 'roar', 'nova', 'beam', 'heal_burst', 'buff_aura', 'blink',
  'point', 'tether', 'rallyCall', 'summonCall', 'brace'] as const;
/** release presets of the later classes, drawn by ClassFx */
export const CLASS_RELEASES = [
  'bolt_cast', 'meteor', 'smite', 'hallow', 'vanish', 'backstab', 'hammer_throw', 'frost_nova',
  'cinder_cast', 'summon_rift', 'arrow_loose', 'trap_toss', 'totem_plant', 'lightning', 'gust',
] as const;
export type CoreRelease = (typeof CORE_RELEASES)[number];
export type ClassRelease = (typeof CLASS_RELEASES)[number];

/** projectile looks (ProjectileEffect.visual); the first seven predate the later classes */
export const PROJECTILE_PRESETS = [
  'bolt', 'orb', 'arrow', 'wave', 'shard', 'bomb', 'axe', 'arcane_bolt', 'frost_shard', 'fire_lance', 'holy_bolt', 'hammer', 'dagger',
  'ember_flick', 'brimstone', 'hunt_arrow', 'barbed_arrow', 'gale_spark',
] as const;
export type ProjectilePreset = (typeof PROJECTILE_PRESETS)[number];

/** status aura presets (StatusDef.vfx) drawn by FxSystem.auras / ClassFx.aura */
export const CORE_STATUS_VFX = ['bared', 'burn', 'chill', 'shock', 'mark', 'shield', 'regen', 'enrage', 'stun', 'ward', 'bleed', 'poison',
  'binding', 'mouthSeal'] as const;
export const CLASS_STATUS_VFX = ['venom', 'blessing', 'bulwark', 'veil', 'snared'] as const;
export type CoreStatusVfx = (typeof CORE_STATUS_VFX)[number];
export type ClassStatusVfx = (typeof CLASS_STATUS_VFX)[number];

const has = (list: readonly string[], v: string): boolean => list.includes(v);
export const isCoreCast = (v: string): v is CoreCast => has(CORE_CASTS, v);
export const isClassCast = (v: string): v is ClassCast => has(CLASS_CASTS, v);
export const isCoreRelease = (v: string): v is CoreRelease => has(CORE_RELEASES, v);
export const isClassRelease = (v: string): v is ClassRelease => has(CLASS_RELEASES, v);
export const isProjectilePreset = (v: string): v is ProjectilePreset => has(PROJECTILE_PRESETS, v);
export const isCoreStatusVfx = (v: string): v is CoreStatusVfx => has(CORE_STATUS_VFX, v);
export const isClassStatusVfx = (v: string): v is ClassStatusVfx => has(CLASS_STATUS_VFX, v);

export const SURFACE_SKINS    = ['default', 'stone', 'ghost', 'ghost_water', 'ghost_fire'] as const;
export const SURFACE_OVERLAYS = ['frozen', 'rime', 'calcify', 'petrified', 'phased', 'veil'] as const;
export const SURFACE_RIMS     = ['none', 'eclipse', 'fullmoon'] as const;
