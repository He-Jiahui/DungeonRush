import type { VfxSpec } from '../core/types';

// Ground warnings already render the simulation shape. The cue here belongs to
// the caster or the affected actor and does not paint a second damage footprint.
export const mechanicVisuals: Readonly<Record<number,VfxSpec>> = {
  10: {cast:'weapon_glow',anim:'slam',release:'slam',impact:'burst',color:0xc6a077},
  18: {cast:'ground_rune',anim:'cast_fwd',release:'none',impact:'fire',color:0xe99563},
  28: {cast:'weapon_glow',anim:'shield_bash',release:'thrust',impact:'burst',color:0xd4af83},
  31: {cast:'weapon_glow',anim:'thrust',release:'tether',impact:'none',color:0xa3b7cb},
  34: {cast:'charge_glow',anim:'cast_up',release:'beam',impact:'shadow',color:0xc089cf},
  36: {cast:'weapon_glow',anim:'shield_bash',release:'brace',impact:'none',color:0xecbf81},
  49: {cast:'charge_glow',anim:'channel',release:'rallyCall',impact:'none',color:0xd59a67},
  50: {cast:'charge_glow',anim:'cast_up',release:'heal_burst',impact:'heal',color:0x8fd5b9},
  60: {cast:'ground_rune',anim:'cast_up',release:'none',impact:'burst',color:0xf1b275},
  67: {cast:'ground_rune',anim:'cast_up',release:'none',impact:'none',color:0x6ad2ba},
  77: {cast:'weapon_glow',anim:'overhead',release:'slam',impact:'burst',color:0xd3a47b},
  78: {cast:'weapon_glow',anim:'thrust',release:'thrust',impact:'spark',color:0xc3a68e},
  83: {cast:'charge_glow',anim:'channel',release:'none',impact:'shadow',color:0xba8ac8},
  87: {cast:'charge_glow',anim:'cast_fwd',release:'none',impact:'nature',color:0xacc680},
  93: {cast:'weapon_glow',anim:'thrust',release:'none',impact:'none',color:0xf3a86b},
  96: {cast:'ground_rune',anim:'cast_fwd',release:'none',impact:'none',color:0xcbb995},
  97: {cast:'charge_glow',anim:'cast_fwd',release:'none',impact:'none',color:0xb39cda},
  98: {cast:'ground_rune',anim:'cast_fwd',release:'none',impact:'none',color:0xb2b3a3},
  101: {cast:'weapon_glow',anim:'swing_l',release:'slash_arc',impact:'spark',color:0xcab7a0},
  102: {cast:'weapon_glow',anim:'thrust',release:'thrust',impact:'spark',color:0xd4bd9f},
};
