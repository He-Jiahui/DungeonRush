import {effectPayloads} from '../core/effectPayloads';
import type { AbilityDef, EffectDef, FeelTier, School, Shape, StatusDef } from '../core/types';
import { getAbility, getStatus, hasAbility, hasStatusDef } from '../core/registry';
import { HEAL_COLOR, SCHOOL_COLOR } from './palette';
import { CLIPS } from './anim';
import { hashStr } from './util';
import { roomCastById } from '../run/beats/casts';
import { resolveSkillTimeline } from './vfx/skillTimeline';
import { viewMontage } from '../montage/catalog';

/** everything the view needs to present one ability, derived once from its def (with safe fallbacks) */
export interface AbilityLook {
  explicitLinks?:boolean;
  motion?:AbilityDef['motion'];
  timeline:ReturnType<typeof resolveSkillTimeline>;
  id: string;
  clip: string;
  /** true when the def named the clip; otherwise the actor may pick a weapon-appropriate one */
  clipExplicit: boolean;
  release: string;
  impact: string;
  cast: string;
  color: number;
  school: School;
  /** first area shape of a damaging (or healing) effect, for sizing release VFX */
  shape: Shape | null;
  heal: boolean;
  projectile: boolean;
  summon?: boolean;
  ground?: boolean;
  zone?: boolean;
  channel?: boolean;
  volley?: boolean;
  dash: boolean;
  interruptible: boolean;
  feel: FeelTier;
  castTime: number;
}

const IMPACT_BY_SCHOOL: Record<School, string> = {
  physical: 'spark', fire: 'fire', frost: 'frost', storm: 'storm', shadow: 'shadow', holy: 'holy', nature: 'nature', arcane: 'shadow',
};

function effectsOf(def: AbilityDef): EffectDef[] {
  const out: EffectDef[] = [];
  const walk = (list: EffectDef[] | undefined): void => {
    for (const e of list ?? []) {
      out.push(e);
      if (e.type === 'dash') walk(e.onArrive);
    }
  };
  walk(def.effects);
  walk(def.channelEffects);
  if(def.timedEffects)walk(def.timedEffects.map(key=>key.effect));
  return out;
}

function areaShape(e: EffectDef): Shape | null {
  if ((e.type === 'damage' || e.type === 'heal' || e.type === 'shield' || e.type === 'interrupt' || e.type === 'displace' || e.type === 'taunt' || e.type === 'detonate') && e.shape.kind !== 'target') return e.shape;
  return null;
}

export function deriveLook(id: string, def: AbilityDef | null): AbilityLook {
  if (!def) {
    return { id, timeline:resolveSkillTimeline(null), clip: 'swing_r', clipExplicit: false, release: 'none', impact: 'spark', cast: 'none', color: SCHOOL_COLOR.physical, school: 'physical', shape: null, heal: false, projectile: false, dash: false, interruptible: false, feel: 'small', castTime: 0 };
  }
  const fx = effectsOf(def);
  const dmg = fx.find((e) => e.type === 'damage');
  const school: School = def.school ?? (dmg && dmg.type === 'damage' ? dmg.school : undefined) ?? 'physical';
  const heal = fx.some((e) => e.type === 'heal' || e.type === 'revive') && !dmg;
  const projectile = fx.some((e) => e.type === 'projectile');
  const zone = fx.some((e) => e.type === 'zone');
  const dash = fx.some((e) => e.type === 'dash');
  const selfBuff = !dmg && fx.some((e) => e.type === 'shield' || (e.type === 'status' && (!e.shape || e.shape.kind !== 'target')));
  let shape: Shape | null = null;
  for (const e of fx) {
    shape = areaShape(e);
    if (shape && (e.type === 'damage' || e.type === 'heal')) break;
  }
  if (!shape) for (const e of fx) if ((shape = areaShape(e))) break;
  const tags = def.tags ?? [];
  const montage = viewMontage(id);
  const v: NonNullable<AbilityDef['vfx']> = montage && !montage.look
    ? { cast:'none', release:'none', impact:'none' } : (def.vfx ?? {});

  let release = v.release;
  if (!release) {
    if (heal) release = 'heal_burst';
    else if (dash || projectile || zone) release = 'none';
    else if (shape?.kind === 'cone') release = (shape.arcDeg ?? 90) >= 300 ? 'spin' : 'slash_arc';
    else if (shape?.kind === 'line') release = shape.length > 6 ? 'beam' : 'thrust';
    else if (shape?.kind === 'circle') release = (shape.at ?? 'self') === 'self' ? (def.feel === 'large' || shape.radius >= 3.5 ? 'slam' : 'nova') : 'shockwave';
    else if (shape?.kind === 'ring') release = 'shockwave';
    else if (tags.includes('taunt')) release = 'roar';
    else if (selfBuff) release = 'buff_aura';
    else release = 'none';
  }

  const ranged = projectile || tags.includes('ranged') || release === 'beam';
  let clip = v.anim;
  const clipExplicit = !!clip && !!CLIPS[clip];
  if (!clipExplicit) {
    const finisher = tags.includes('basic') && !def.comboNext && (def.feel === 'large' || def.feel === 'medium');
    switch (release) {
      case 'slash_arc': clip = finisher ? 'overhead' : hashStr(id) % 2 ? 'swing_l' : 'swing_r'; break;
      case 'spin': clip = 'spin'; break;
      case 'thrust': clip = 'thrust'; break;
      case 'slam': clip = 'slam'; break;
      case 'shockwave': case 'nova': clip = ranged || heal ? 'cast_up' : 'slam'; break;
      case 'beam': clip = 'cast_fwd'; break;
      case 'heal_burst': clip = 'cast_up'; break;
      case 'roar': clip = 'roar'; break;
      case 'buff_aura': clip = tags.includes('taunt') ? 'roar' : 'cast_up'; break;
      default: clip = projectile ? 'cast_fwd' : dash ? 'thrust' : zone ? 'cast_up' : 'swing_r';
    }
  }

  const ground = def.targeting === 'ground';
  const delivery = effectPayloads([...def.effects, ...def.channelEffects ?? []]);
  const cast = v.cast ?? (def.castTime <= 0 ? 'none' : (heal || zone) && ground ? 'ground_rune' : heal || ranged || def.castTime >= 0.6 ? 'charge_glow' : 'weapon_glow');
  return {
    id,
    timeline:resolveSkillTimeline(def),
    explicitLinks:delivery.some(e=>e.type==='chain'&&!!e.style),
    motion:def.motion,
    clip: clip ?? 'swing_r',
    clipExplicit,
    release,
    impact: v.impact ?? (heal ? 'heal' : IMPACT_BY_SCHOOL[school]),
    cast,
    color: v.color ?? (heal ? (school === 'holy' ? SCHOOL_COLOR.holy : HEAL_COLOR) : SCHOOL_COLOR[school]),
    school,
    shape,
    heal,
    projectile,
    summon: tags.includes('summon') || delivery.some(e => e.type === 'summon' || (e.type === 'zone' && !!e.bound)),
    ground,
    zone,
    channel: !!def.channel,
    volley: release === 'volley' || delivery.filter(e => e.type === 'projectile').length > 1,
    dash,
    interruptible: def.interruptible ?? false,
    feel: def.feel ?? 'small',
    castTime: def.castTime,
  };
}

/** status aura preset, derived when StatusDef.vfx is absent */
export interface StatusLook {
  vfx: string | null;
  primer: string | null;
  stun: boolean;
}
export function deriveStatusLook(def: StatusDef | null): StatusLook {
  if (!def) return { vfx: null, primer: null, stun: false };
  let vfx = def.vfx === 'bared' ? 'mark' : def.vfx ?? null;
  if (!vfx) {
    const dotSchool = def.dot?.school;
    if (def.stun) vfx = 'stun';
    else if (def.invulnerable) vfx = 'ward';
    else if (dotSchool === 'fire') vfx = 'burn';
    else if (dotSchool === 'frost' || (def.slow ?? 0) > 0) vfx = 'chill';
    else if (dotSchool === 'storm') vfx = 'shock';
    else if (dotSchool === 'nature') vfx = 'poison';
    else if (def.dot) vfx = 'bleed';
    else if (def.hot) vfx = 'regen';
    else if (def.kind === 'buff' && (def.mods ?? []).some((m) => m.stat === 'damageDealtMult' && (m.mul ?? 1) > 1)) vfx = 'enrage';
  }
  return { vfx, primer: def.primer ?? null, stun: !!def.stun };
}

export class LookCache {
  private readonly abilities = new Map<string, AbilityLook>();
  private readonly statuses = new Map<string, StatusLook>();
  ability(id: string): AbilityLook {
    let l = this.abilities.get(id);
    if (!l) {
      l = deriveLook(id, hasAbility(id) ? getAbility(id) : roomCastById.get(id) ?? null);
      this.abilities.set(id, l);
    }
    return l;
  }
  status(id: string): StatusLook {
    let l = this.statuses.get(id);
    if (!l) {
      l = deriveStatusLook(hasStatusDef(id) ? getStatus(id) : null);
      this.statuses.set(id, l);
    }
    return l;
  }
  clear(): void {
    this.abilities.clear();
    this.statuses.clear();
  }
}
