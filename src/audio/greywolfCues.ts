/** Dungeon rules select the cue; the source engine owns its voice, spatialization and synthesis. */
const cues: Record<string, string> = {
  'contact.stone':'arrow_hit_stone', 'contact.metal':'arrow_hit_shield', 'contact.spirit':'spark', 'contact.body':'cloth',
  'rel.swing':'swing1', 'rel.thrust':'swing3', 'rel.heavy':'longsword_swing2', 'rel.spin':'longsword_swing3',
  'weapon.gather':'longsword_swing1', 'miss.air':'swing2', 'hit.block':'block',
  'hit.physical.medium':'hit_flesh_longsword',
  'rel.slam':'longsword_bass', 'rel.bash':'shield_bash', 'rel.shot':'bow_release', 'rel.roar':'gob_attack',
  'rel.healcast':'heal_start', 'rel.buff':'relic', 'rel.summon':'undead_groan', 'rel.beam':'frost_lance',
  'rel.nova':'frost_nova', 'rel.cast.frost':'frost_release', 'rel.cast.shadow':'silence_release',
  'cast.physical':'sword_draw', 'cast.frost':'frost_charge', 'cast.pulse':'spark', 'cast.holy':'heal_start',
  'shield.gain':'relic', 'shield.break':'frost_shatter', 'shield.expire':'cloth', 'shield.dispel':'silence_release',
  'coin.drop':'loot', 'drain.return':'silence_hit', 'status.spread':'spark', 'status.freeze':'frost_shatter',
  'field.blast':'guard_break', 'wave.toll':'mine_bell', 'wave.rope':'mine_rope',
  'hit.absorb':'hit_shield', 'hit.crit':'hit_head_crack', 'hit.kill':'killmarker', 'hurt.player':'player_hurt',
  'hurt.player.heavy':'hit_flesh_heavy', 'dodge.perfect':'backstep', 'move.dash':'dash', 'move.blink':'frost_blink',
  'warn.windup':'gob_alert', 'warn.interrupt':'spotted', interrupt:'longsword_parry', stagger:'guard_break',
  'proj.impact':'arrow_hit_flesh', 'proj.terrain':'arrow_hit_stone', 'proj.whiff':'arrow_fly', 'proj.fade':'cloth',
  'zone.armed.hostile':'steel_trap_arm', 'zone.armed.friendly':'steel_trap_place', 'door.open':'chest_open',
  'door.close':'hit_wood', 'death.party':'player_death', 'death.player':'player_death', 'death.boss':'undead_groan',
  'heal.big':'heal_done', 'heal.tick':'heal_start', revive:'heal_done', taunt:'gob_alert', 'deny.soft':'denied',
  'wave.start':'spotted', 'wave.cleared':'loot', 'room.cleared':'relic', 'forces.complete':'extract_ready',
  checkpoint:'extract_ready', 'clock.start':'ui_start', 'clock.penalty':'stamina_out', 'alert.warning':'gob_alert',
  'alert.danger':'spotted', 'sting.boss':'gob_attack', 'sting.phase':'guard_break', 'sting.bossDefeated':'killmarker',
  'sting.wipe':'player_death', 'sting.victory':'extract_done', 'sting.defeat':'lost',
  'ui.click':'ui_click', 'ui.hover':'ui_hover', 'ui.confirm':'ui_start', 'ui.deny':'denied', 'ui.equip':'sword_draw',
  'ui.talent':'relic', 'ui.upgrade':'loot', 'ui.victory':'extract_done', 'ui.defeat':'ui_back',
};
export function sourceCue(key: string): string {
  if (cues[key]) return cues[key];
  if (key.startsWith('hit.frost.')) return key.endsWith('.large') ? 'frost_shatter' : 'frost_hit';
  if (key.startsWith('hit.')) return key.endsWith('.large') ? 'hit_flesh_heavy' : 'hit_flesh';
  if (key.startsWith('death.')) return 'gob_death';
  if (key.startsWith('combo')) return 'hitmarker_head';
  return 'spark';
}
