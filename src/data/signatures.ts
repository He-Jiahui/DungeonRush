import type { AbilityDef, ClassDef, EffectDef, SpecDef } from '../core/types';
import index from './signatureIndex.json';
import type { SigForm, SigTint, VfxSignature } from './sigForms';

const variants: Readonly<Record<string, number>> = index.variants;
const overrides: Readonly<Record<string, { form?: string; carrier?: string; tint?: string; beat?: string }>> = index.OV;
const emblems: Readonly<Record<string, string[]>> = index.SPECSIG;

/** Look through effect carriers; nested payloads describe the hit, not its delivery shape. */
function flatten(list: readonly EffectDef[], out: EffectDef[]) {
  for (const e of list) {
    out.push(e);
    for (const key of ['onHit', 'onExpire', 'onArrive', 'onTick', 'bonus', 'onEnd'] as const) {
      const children = (e as Partial<Record<typeof key, EffectDef[]>>)[key];
      if (children) flatten(children, out);
    }
  }
  return out;
}
export function resolveSignature(a: AbilityDef, cls: ClassDef, spec: SpecDef): VfxSignature {
  const tags = a.tags ?? [],
    duty = a.hudTags ?? [],
    fx = flatten([...a.effects, ...(a.channelEffects ?? [])], []);
  const has = (type: EffectDef['type']) => fx.some((e) => e.type === type);
  const zone = fx.find((e) => e.type === 'zone'),
    shot = fx.find((e) => e.type === 'projectile');
  const shapes = fx.flatMap((e) => ('shape' in e && e.shape ? [e.shape] : []));
  const shape = shapes.find((s) => s.kind !== 'target') ?? shapes[0];
  const melee = (a.range ?? 0) <= 6,
    ally = a.targeting === 'ally',
    basic = tags.includes('basic'),
    early = basic && !!a.comboNext;
  const dmg = duty.includes('aoe_damage') || duty.includes('single_damage'),
    group = duty.some((t) => t.startsWith('group_'));
  const heals = has('heal') || duty.includes('single_heal') || duty.includes('group_heal');
  const shield = has('shield') || duty.some((t) => t.includes('shield') || t.includes('damage_reduction'));
  const summon = duty.includes('summon') || tags.includes('summon') || tags.includes('totem');
  function derived(): SigForm {
    if (tags.includes('dodge'))
      return has('dash')
        ? tags.includes('blink') || a.vfx?.release === 'blink' || a.vfx?.release === 'vanish'
          ? 'step'
          : 'roll'
        : has('shield')
          ? 'ward'
          : 'stance';
    if (has('revive')) return 'rise';
    // Circle High directs the existing hawk; its call silhouette does not require a summon HUD tag.
    if (zone?.visual === 'hawk_circle') return 'call';
    if (summon)
      return tags.includes('totem') || zone?.visual?.includes('post') || zone?.visual === 'heal_circle'
        ? 'post'
        : 'call';
    if (tags.includes('trap') || zone?.trap || zone?.visual?.startsWith('snare_')) return 'trap';
    if (has('interrupt')) return 'kick';
    if (heals && (!dmg || ally))
      return ally && a.channel ? 'tether' : zone || shape?.kind === 'circle' || group ? 'bloom' : 'mend';
    if (shield && !dmg && !has('dash'))
      return zone
        ? zone.shape.kind === 'line'
          ? 'wall'
          : 'field'
        : group
          ? 'rally'
          : has('shield') || ally
            ? 'ward'
            : 'stance';
    if (duty[0] === 'cleanse' || (ally && has('cleanse'))) return 'wash';
    if ((duty[0] === 'taunt' || duty[0] === 'group_taunt') && !has('dash')) return 'taunt';
    if (a.targeting === 'none' && ((!a.range && has('status')) || duty[0] === 'empower') && !has('damage') && !zone)
      return 'stance';
    if (has('dash')) return a.targeting === 'ground' ? 'leap' : 'lunge';
    if (zone)
      return ((zone.delay ?? 0) >= 0.4 && !zone.duration) ||
        tags.includes('delayed') ||
        /sky|rain/.test(zone.visual ?? '')
        ? 'skyfall'
        : zone.shape.kind === 'line'
          ? 'wall'
          : 'field';
    if (shot)
      return tags.includes('charged') || tags.includes('heavy')
        ? 'bolt'
        : (shot.pierce ?? 0) > 0 || shot.visual === 'wave'
          ? 'lance'
          : a.channel || (shot.count ?? 1) > 1
            ? 'volley'
            : 'dart';
    if (a.channel)
      return !melee && a.targeting === 'enemy' ? 'tether' : shape?.kind === 'cone' ? 'volley' : melee ? 'spin' : 'nova';
    if (shape?.kind === 'cone') return melee ? 'arc' : 'wave';
    if (shape?.kind === 'line') return shape.length <= 6 ? 'thrust' : 'lance';
    if (shape?.kind === 'circle' || shape?.kind === 'ring')
      return shape.at && shape.at !== 'self' ? 'seal' : tags.includes('melee') ? 'slam' : 'nova';
    if (duty.includes('crowd_control') && !basic) return 'bind';
    if (!has('damage') && has('custom') && duty[0] !== 'single_damage' && duty.includes('aoe_damage'))
      return melee ? 'nova' : 'chain';
    if (melee) return basic ? 'arc' : 'thrust';
    if (basic) return 'dart';
    if (a.castTime >= 0.5 || tags.includes('heavy')) return 'bolt';
    return has('status') && a.cooldown ? 'brand' : 'snap';
  }
  const ov = overrides[a.id] ?? {},
    authored = a.vfx?.sig;
  // The raw OV spells Parting Throw “orb”; Appendix A and Fable's resolved row both say bolt.
  const form = derived();
  const finalForm = authored?.form ?? (ov.form === 'orb' ? 'bolt' : (ov.form as SigForm | undefined)) ?? form;
  const tint: SigTint =
    form === 'kick'
      ? 'interrupt'
      : form === 'wash'
        ? 'cleanse'
        : form === 'taunt'
          ? 'role'
          : ['rise', 'bloom', 'mend'].includes(form) || (finalForm === 'tether' && heals)
            ? 'heal'
            : ['ward', 'rally'].includes(form) || (['wall', 'field'].includes(form) && shield && !dmg)
              ? 'shield'
              : ['stance', 'roll', 'step'].includes(form)
                ? 'class'
                : (a.school ?? 'physical');
  const flags: string[] = [];
  const primer = fx.find(
    (e) => e.type === 'status' && /^st\.(sundered|shocked|ignited|chilled|marked)$/.test(e.status),
  );
  if (primer?.type === 'status') flags.push('prime:' + primer.status.match(/sunder|shock|ignite|chill|mark/)![0]);
  if (has('detonate')) flags.push('det');
  if (tags.includes('ultimate')) flags.push('ult');
  if (fx.some((e) => e.type === 'displace' && e.mode === 'pull')) flags.push('pull');
  if (fx.some((e) => (e.type === 'displace' && e.mode === 'push') || (e.type === 'damage' && !!e.knockback)))
    flags.push('push');
  if (summon && !['post', 'call'].includes(finalForm)) flags.push('summon');
  const motif = index.MOTIF[cls.key],
    [emblem, trim] = emblems[spec.id];
  return {
    form: finalForm,
    classKey: cls.key,
    motif: motif.motif,
    emblem,
    trim: Number(trim),
    body: parseInt(motif.body, 16),
    carrier:
      (ov.carrier as VfxSignature['carrier']) ??
      (['kick', 'taunt'].includes(finalForm)
        ? shape?.kind === 'cone'
          ? 'cone'
          : shape?.kind === 'line'
            ? 'line'
            : shape?.kind === 'circle' && (shape.at === 'aim' || shape.at === 'target')
              ? 'spot'
              : shape?.kind === 'circle' || shape?.kind === 'ring'
                ? 'ring'
                : 'target'
        : null),
    tint: (ov.tint as SigTint) ?? tint,
    beat:
      (ov.beat as VfxSignature['beat']) ??
      (form === 'skyfall'
        ? 'drop'
        : ['field', 'wall', 'post', 'call'].includes(form) || (zone && form === 'bloom')
          ? 'pulse'
          : ['trap', 'ward', 'stance', 'tether', 'rally', 'spin'].includes(form) || a.channel
            ? 'hold'
            : early
              ? 'tick'
              : a.castTime >= 0.3
                ? 'swell'
                : ['arc', 'wave', 'lance', 'lunge', 'leap', 'thrust'].includes(form)
                  ? 'sweep'
                  : 'snap'),
    loudness: tags.includes('ultimate')
      ? 3
      : tags.includes('dodge') || early
        ? 0
        : basic
          ? 1
          : tags.includes('heavy') ||
              a.cooldown >= 12 ||
              ['field', 'wall', 'skyfall', 'post', 'call', 'rally', 'rise'].includes(form)
            ? 2
            : 1,
    variant: (variants[a.id] ?? 1) as VfxSignature['variant'],
    flags,
    ...authored,
  };
}
