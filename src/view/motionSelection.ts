import type combat from '../art/combat-motion.json';
import type mixamo from '../art/mixamo-motion.json';
import type study from '../art/study-motion.json';
import type { StrikeClip } from '../core/weaponAction';
import { nativeMotionRecords } from '../timeline/assets';
import { CLIPS, type Clip } from './anim';
import type { AbilityLook } from './looks';

export type MotionClip = keyof typeof combat | keyof typeof study | keyof typeof mixamo;
export type MotionStyle = 'undead' | 'brute' | 'default';

const strikes: Record<StrikeClip, MotionClip> = {
  bow: 'bow', raise: 'raise', cast: 'cast', kick: 'kick', toss: 'toss', bash: 'bash', dashF: 'dashF', guard: 'guard',
  jian_l1: 'chop', jian_l2: 'slice', jian_l3: 'bash', jian_h1: 'shieldHeavy', TaBuZfromSWO: 'chop',
  qiang_l1: 'thrust', qiang_l2: 'pole', qiang_l3: 'sweep', qiang_h1: 'heavy', qiang_martial: 'pole',
  shuangdao_l1: 'dual', shuangdao_l2: 'jab', shuangdao_l3: 'dualFinish', shuangdao_h1: 'dualFinish', shuangdao_martial: 'dual',
  shoujia_l1: 'claw', shoujia_l2: 'clawReturn', shoujia_l3: 'clawRake', shoujia_h1: 'clawRake', shoujia_martial: 'claw',
  shan_l1: 'cast', shan_l2: 'spellOrb', shan_l3: 'spellVolley', shan_h1: 'spellNova', shan_martial: 'raise',
  umbrella_l1: 'cast', umbrella_l2: 'spellOrb', umbrella_l3: 'spellVolley', umbrella_h1: 'spellGround', umbrella_martial: 'raise',
  two_atk_xuli: 'heavy',
};

const physical = new Map<Clip, MotionClip>([
  [CLIPS.blade_cut, 'dual'], [CLIPS.blade_return, 'jab'], [CLIPS.blade_finisher, 'dualFinish'], [CLIPS.blade_heel, 'kick'],
  [CLIPS.swing_r, 'chop'], [CLIPS.swing_l, 'slice'], [CLIPS.thrust, 'thrust'], [CLIPS.thrust_l, 'jab'], [CLIPS.twin_thrust, 'dual'],
  [CLIPS.spin, 'spin'], [CLIPS.overhead, 'heavy'], [CLIPS.slam, 'heavy'], [CLIPS.shield_bash, 'bash'],
  [CLIPS.throw, 'toss'], [CLIPS.shoot, 'bow'], [CLIPS.shoot_up, 'bow'],
]);

export function selectMotion(clip: Clip, weapon: string, style: MotionStyle, look?: AbilityLook): MotionClip {
  const authored = look?.motion?.clip;
  if (authored && nativeMotionRecords.has(authored)) return authored;
  if (authored === 'dashF' || authored === 'guard' || authored === 'bash' || authored === 'kick' || authored === 'toss') return authored;
  if (look?.summon) return 'spellSummon';
  if (style === 'brute' && look?.dash) return 'bruteLeap';
  if (look?.release === 'roar' || look?.clip === 'roar') {
    if (style === 'undead') return 'undeadCry';
    if (style === 'brute') return 'bruteRoar';
    return 'raise';
  }
  const strike = physical.get(clip);
  if (strike === 'bash' || strike === 'kick') return strike;
  if (look?.heal) return look.ground ? 'spellGround' : 'spellWard';
  if (weapon === 'bow' && (look?.projectile || authored === 'bow' || strike === 'bow')) return 'bow';
  if (strike && look?.clipExplicit && !['bow', 'toss'].includes(strike)) {
    const twoHanded = ['hammer','greatsword','scythe','halberd'].includes(weapon);
    if (twoHanded && (strike === 'slice' || strike === 'chop')) return 'sweep';
    if (twoHanded && strike === 'thrust') return 'pole';
    if (twoHanded && (strike === 'heavy' || strike === 'spin')) return strike;
    if (style === 'brute') return strike === 'slice' || strike === 'spin' ? 'bruteSwipe' : 'brutePunch';
    if (style === 'undead') return strike === 'thrust' ? 'undeadBite' : 'undeadClaw';
    if (strike === 'spin' && weapon.startsWith('shield_')) return 'slice';
    if (authored === 'TaBuZfromSWO' || authored?.startsWith('jian_') || authored?.startsWith('shuangdao_') || authored?.startsWith('shoujia_'))
      return strikes[authored];
    return strike;
  }
  if (look?.release === 'beam' || look?.release === 'chain') return 'spellBeam';
  if (look?.projectile) return look.volley ? 'spellVolley' : 'spellOrb';
  if (look?.ground || look?.zone) return 'spellGround';
  if (look?.release === 'nova' || look?.shape?.kind === 'ring') return 'spellNova';
  if (look?.release === 'buff_aura') return 'spellWard';
  if (look?.channel || /cast|chant|bless|wand|censer/.test(look?.clip ?? '')) return clip === CLIPS.cast_up ? 'raise' : 'cast';
  if (authored) return strikes[authored];
  if (style === 'brute') return strike === 'slice' ? 'bruteSwipe' : 'brutePunch';
  if (style === 'undead') return strike === 'thrust' ? 'undeadBite' : 'undeadClaw';
  return strike ?? 'cast';
}

export function channelMotion(action: MotionClip): MotionClip {
  if (action === 'spellBeam') return 'channelBeam';
  if (action === 'spellGround' || action === 'spellSummon' || action === 'spellNova') return 'channelRite';
  return 'channel';
}
