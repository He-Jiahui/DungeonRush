// Source key, the formal combat action that displays it, and its placement.
// "line" follows yaw, "ground" follows the resolved point, "self" follows the caster.
export const projects = {
  avatar: 'AvatarCastingAbilitiesThreeJS',
  hand: 'HandCastAbilityThreeJS',
  linear: 'LinearAbiltyCastingThreeJS',
  extended: 'LinearAbiltyCastingExtendedThreeJS',
  ext: 'LinearAbilityExtThreeJS',
  shots: 'VFXPlaygroundGen2ThreeJS',
  shots2: 'VFXPlayground2Gen2ThreeJS',
};

export const casts = {
  avatar: [
    ['fire', 'mage.eq.charline', 'line'], ['water', 'gale.rp.gust', 'line'],
    ['earth', 'tank.bw.wake', 'line'], ['wind', 'snare.wf.sidewind', 'line'],
  ],
  hand: [
    ['flux', 'mage.lodestar', 'line'], ['voidslash', 'dps.rend', 'line'],
    ['glacial', 'mage.hf.hail', 'line'], ['shard', 'dps.toss', 'target'],
    ['frost', 'mage.hf.freeze', 'target'], ['toxic', 'rog.vc.miasma', 'ground'],
    ['phoenix', 'ash.sb.ult', 'ground'], ['monowheel', 'snare.gl.lure', 'ground'],
    ['drone', 'hawk.sl.circle', 'ground'],
  ],
  linear: [
    ['ice', 'mage.hf.quill3', 'line'], ['thunder', 'gale.th.skip', 'line'],
    ['meteor', 'mage.cinderfall', 'ground'], ['beam', 'mage.ss.trailing', 'line'],
    ['snare', 'snare.gl.net', 'ground'], ['glacier', 'mage.hf.furrow', 'line'],
  ],
  extended: [
    ['ward', 'ash.fl.warden', 'ground'], ['acid', 'rog.vc.pearl', 'ground'],
    ['growth', 'mask.sh.ult', 'self'], ['cyber', 'gale.gw.lash', 'line'],
    ['venom', 'rog.vc.dart', 'line'], ['quake', 'tank.br.heave', 'line'],
    ['ink', 'priest.dc.smoke', 'ground'], ['astral', 'mage.ult', 'ground'],
    ['cascade', 'dps.kc.recall', 'target'], ['rend', 'heal.sl.zenith', 'line'],
  ],
  ext: [
    ['pyre', 'mage.eq.ult', 'ground'], ['kraken', 'mask.tf.toss', 'target'],
    ['electrical', 'gale.th.overcharge', 'ground'], ['earth', 'tank.br.ult', 'ground'],
    ['portal', 'mask.rm.garden', 'ground'], ['aether', 'heal.pw.lattice', 'ground'],
    ['firePortal', 'ash.kb.ult', 'ground'],
  ],
  shots: [
    ['prism', 'heal.pw.ult', 'ground'], ['mercury', 'gale.rp.ult', 'ground'],
    ['solar', 'heal.sl.ult', 'ground'], ['chrono', 'snare.fs.ult', 'self'],
    ['aurora', 'pal.sc.ult', 'self'], ['djinn', 'tank.br.mill', 'self'],
    ['cryo', 'mage.hf.ult', 'ground'], ['spore', 'mask.rm.spore', 'ground'],
    ['orbital', 'hawk.lc.skyfall', 'ground'], ['banshee', 'priest.dc.requiem', 'target'],
  ],
  shots2: [
    ['ink', 'rog.sh.ult', 'ground'], ['horizon', 'mage.ss.well', 'ground'],
    ['tempest', 'gale.gw.ult', 'self'], ['paper', 'hawk.sl.ult', 'self'],
    ['blades', 'dps.kc.ult', 'target'], ['eclipse', 'mask.tf.ult', 'self'],
    ['glitch', 'dps.st.discharge', 'self'], ['sakura', 'mask.rm.ult', 'ground'],
    ['starfall', 'ash.kb.mortar', 'ground'], ['maelstrom', 'gale.th.squall', 'ground'],
  ],
};

export const packs = { mage:'mage', gale:'galecarver', tank:'holdfast', snare:'snarewright', dps:'vesperblade',
  rog:'rogue', ash:'ashbinder', hawk:'hawkreeve', mask:'hollowmask', priest:'priest', heal:'lumenweaver', pal:'paladin' };
