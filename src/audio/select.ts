/**
 * Event → sound selection (pure). Turns SimEvents into play / duck / stop-cast actions using small lookups that
 * the caller provides, so the whole table is testable under node with mock entities and abilities.
 * Never throws on unknown ids or keys: every path falls back to a generic preset.
 */
import type { AbilityDef, EnemyTier, FeelTier, School, SimEvent, Team, Vec2 } from '../core/types';
import {passiveBrace,fallbackCue,hostileMark,VERB_CUE} from '../view/cues';
import { DUCK, type DuckSpec } from './mix';
import { hasPreset, type HitTier } from './presets';
import { PRI, type Priority } from './recipe';
import { getStatus, hasStatusDef } from '../core/registry';
import {waveContact} from '../core/waveContact';

export interface EntityInfo {
  team: Team;
  tier: EnemyTier | null;
  kind: 'player' | 'companion' | 'enemy';
}

export interface SelectState {
  /** enemy forces requirement already met this run (the chime plays once) */
  forcesDone: boolean;
}

export interface SoundCtx {
  playerId: number;
  entity(id: number | null): EntityInfo | undefined;
  /** resolved ability def for this caster, or the registry def; undefined when unknown */
  ability(casterId: number | null, abilityId: string | undefined): AbilityDef | undefined;
  /** current position of an entity; null when unknown (the sound then plays centred) */
  positionOf(id: number): Vec2 | null;
  /** team and centre of a live zone */
  zone(id: number): { team: Team; pos: Vec2; abilityId?: string; ownerId?: number; delay?: number } | undefined;
  hush?: boolean;
  state: SelectState;
}

export interface PlayAction {
  kind: 'play';
  simTick?: number;
  simTime?: number;
  castId?: number;
  pulseIndex?: number;
  key: string;
  /** context gain multiplier (before spatial attenuation and preset gain) */
  gain: number;
  /** pitch multiplier before random variation */
  pitch: number;
  /** world position for distance / pan; null = centred, full volume */
  pos: Vec2 | null;
  /** overrides the preset priority when set */
  priority?: Priority;
  /** extra sustain in seconds for stretchable layers (casts) */
  hold?: number;
  /** remember the voice as this entity's cast sound so it can be cut on interrupt / death */
  castOwner?: number;
}
export type SoundAction = PlayAction | { kind: 'duck'; spec: DuckSpec } | { kind: 'stopCast'; id: number };

export function newSelectState(): SelectState {
  return { forcesDone: false };
}

const play = (key: string, pos: Vec2 | null, gain = 1, extra: Partial<PlayAction> = {}): PlayAction => ({ kind: 'play', key, gain, pitch: 1, pos, ...extra });

/** feel tier → hit tier; 'none' still sounds (as a quieter small hit) */
export function hitTierOf(feel: FeelTier | undefined): HitTier {
  return feel === 'large' ? 'large' : feel === 'medium' ? 'medium' : 'small';
}

const SCHOOL_SET = new Set<string>(['physical', 'fire', 'frost', 'storm', 'shadow', 'holy', 'nature', 'arcane']);
export const schoolOf = (s: string | undefined): School => (s && SCHOOL_SET.has(s) ? (s as School) : 'physical');

export function hitKey(school: string | undefined, feel: FeelTier | undefined): string {
  return `hit.${schoolOf(school)}.${hitTierOf(feel)}`;
}

/** AbilityDef.sfx accepts a full preset key ('rel.slam') or a short name resolved against rel. / cast. prefixes */
export function resolveSfxKey(sfx: string | undefined, prefixes: readonly string[]): string | null {
  if (!sfx) return null;
  if (hasPreset(sfx)) return sfx;
  for (const p of prefixes) if (hasPreset(p + sfx)) return p + sfx;
  return null;
}

const RELEASE_BY_VFX: Record<string, string> = {
  slash_arc: 'rel.swing',
  thrust: 'rel.thrust',
  slam: 'rel.slam',
  shockwave: 'rel.slam',
  spin: 'rel.spin',
  nova: 'rel.nova',
  beam: 'rel.beam',
  heal_burst: 'rel.healcast',
  buff_aura: 'rel.buff',
  roar: 'rel.roar',
  blink: 'move.blink',
};
const RELEASE_BY_ANIM: Record<string, string> = {
  swing_r: 'rel.swing',
  swing_l: 'rel.swing',
  overhead: 'rel.heavy',
  thrust: 'rel.thrust',
  spin: 'rel.spin',
  slam: 'rel.slam',
  shield_bash: 'rel.bash',
  roar: 'rel.roar',
  shoot: 'rel.shot',
};

/**
 * Release sound for an ability: AbilityDef.sfx → vfx.release → dash / blink effects → anim → tags → effects → spell
 * release by school. Always resolves to an existing preset key.
 */
export function releaseKey(def: AbilityDef | undefined, feel: FeelTier): string {
  if (!def) return feel === 'large' ? 'rel.heavy' : 'rel.swing';
  const school = schoolOf(def.school);
  const tags = def.tags ?? [];
  const explicit = resolveSfxKey(def.sfx, ['rel.', 'move.', '']);
  if (explicit) return explicit;
  if (def.sfx === 'boss_swing') return 'rel.heavy';
  if (def.sfx === 'boss_slam') return 'rel.slam';
  const heavy = feel === 'large' || def.feel === 'large' || tags.includes('heavy');
  const vfxRelease = def.vfx?.release;
  // A basic overhead can still miss. Its weight comes from the contact event.
  if (vfxRelease === 'slam' && tags.includes('basic') && tags.includes('melee'))
    return def.comboNext ? 'rel.swing' : 'rel.heavy';
  if (vfxRelease === 'slash_arc' && heavy) return 'rel.heavy';
  if (vfxRelease && RELEASE_BY_VFX[vfxRelease]) return RELEASE_BY_VFX[vfxRelease];
  if (def.effects.some((e) => e.type === 'dash') || tags.includes('dodge')) return 'move.dash';
  const anim = def.vfx?.anim;
  if (anim === 'shoot') return school === 'physical' ? 'rel.shot' : `rel.cast.${school}`;
  if (anim === 'swing_r' || anim === 'swing_l') return heavy ? 'rel.heavy' : 'rel.swing';
  if (anim && RELEASE_BY_ANIM[anim]) return RELEASE_BY_ANIM[anim];
  if (tags.includes('heal')) return 'rel.healcast';
  if (tags.includes('taunt')) return 'rel.roar';
  if (tags.includes('summon')) return 'rel.summon';
  if (tags.includes('defensive')) return 'rel.buff';
  if (tags.includes('ranged') || def.effects.some((e) => e.type === 'projectile')) return school === 'physical' ? 'rel.shot' : `rel.cast.${school}`;
  if (tags.includes('aoe') && school !== 'physical') return 'rel.nova';
  if (tags.includes('heavy')) return 'rel.heavy';
  if (tags.includes('melee') || tags.includes('basic')) return 'rel.swing';
  if (def.effects.some((e) => e.type === 'heal' || e.type === 'shield')) return 'rel.healcast';
  if (def.effects.some((e) => e.type === 'damage' && (e.shape.kind === 'circle' || e.shape.kind === 'ring'))) return school === 'physical' ? 'rel.slam' : 'rel.nova';
  if (school === 'physical') return heavy ? 'rel.heavy' : 'rel.swing';
  return `rel.cast.${school}`;
}

/**
 * Collapses same-key plays from one batch (an AoE that hits 20 enemies in one tick) into a single voice that is a
 * little louder per extra hit, keeping the loudest instance's position. Cast plays are never merged.
 */
export function mergePlays(actions: readonly SoundAction[]): SoundAction[] {
  const out: SoundAction[] = [];
  const index = new Map<string, number>();
  const counts = new Map<string, number>();
  for (const a of actions) {
    if (a.kind !== 'play' || a.castOwner !== undefined) {
      out.push(a);
      continue;
    }
    const group = `${a.simTick ?? ''}/${a.castId ?? ''}/${a.pulseIndex ?? ''}/${a.key}`;
    const at = index.get(group);
    if (at === undefined) {
      index.set(group, out.length);
      counts.set(group, 1);
      out.push({ ...a });
      continue;
    }
    const prev = out[at] as PlayAction;
    counts.set(group, (counts.get(group) ?? 1) + 1);
    if (a.gain > prev.gain) {
      prev.gain = a.gain;
      prev.pos = a.pos;
    }
    if (a.priority !== undefined && (prev.priority === undefined || a.priority > prev.priority)) prev.priority = a.priority;
  }
  for (const [key, n] of counts) {
    if (n > 1) (out[index.get(key)!] as PlayAction).gain *= 1 + 0.1 * Math.min(4, n - 1);
  }
  return out;
}

const RELEASE_GAIN: Record<FeelTier, number> = { none: 0.7, small: 0.8, medium: 1, large: 1.15 };

/** casts shorter than this are treated as instant (no charge sound) */
export const MIN_CAST_SOUND = 0.15;
/** hostile wind-ups at least this long get the warning swell */
export const LONG_WINDUP = 0.9;
export const MAX_CAST_HOLD = 3;

function deathKey(tier: EnemyTier | null): string {
  switch (tier) {
    case 'minion':
      return 'death.minion';
    case 'elite':
      return 'death.elite';
    case 'miniboss':
    case 'boss':
      return 'death.boss';
    default:
      return 'death.normal';
  }
}

/** appends the actions for one event to out */
export function selectSounds(ev: SimEvent, ctx: SoundCtx, out: SoundAction[]): void {
  const first = out.length;
  appendSounds(ev, ctx, out);
  for (let i = first; i < out.length; i++) {
    const action = out[i];
    if (action.kind !== 'play') continue;
    if (ev.simTick !== undefined) action.simTick = ev.simTick;
    if (ev.simTime !== undefined) action.simTime = ev.simTime;
    if (ev.castId !== undefined) action.castId = ev.castId;
    const pulse=ev.pulseIndex ?? (ev.type==='abilityPulse' ? ev.index : undefined);
    if (pulse!==undefined) action.pulseIndex=pulse;
  }
}

function appendSounds(ev: SimEvent, ctx: SoundCtx, out: SoundAction[]): void {
  const pid = ctx.playerId;
  if(ev.type==='presentationCue'&&ev.cue.type==='soundCue'){out.push(play(ev.cue.sound,ev.id===pid?null:ev.point,ev.cue.gain));return;}
  switch (ev.type) {
    case 'damage': {
      const toPlayer = ev.targetId === pid;
      const fromPlayer = ev.srcId === pid;
      const target = ctx.entity(ev.targetId);
      const pos = toPlayer ? null : ev.pos;
      if (ev.absorbed > 0) out.push(play('hit.absorb', pos, ev.amount > 0 ? .46 : toPlayer ? .9 : .7));
      if (ev.amount <= 0) return;
      const allyHush = !fromPlayer && ctx.entity(ev.srcId)?.team === 'party' ? (ctx.hush ? 0.501 : 0.78) : 1;
      const repeating = ev.dot || ev.pulseIndex!==undefined;
      // A projectile collision precedes dodge, pavise and shield resolution. Only
      // a settled hit carries the swept contact point and warrants the body sound.
      if (ev.contact && !repeating) out.push(play('proj.impact', ev.contact, .5));
      const tierGain = ev.primary===false && !repeating ? .68 : ev.feel === 'none' ? 0.7 : 1;
      if (toPlayer) {
        const heavy = ev.feel === 'large' || ev.crit;
        out.push(
          play(
            heavy ? 'hurt.player.heavy' : 'hurt.player',
            null,
            repeating ? 0.5 : 1,
            repeating ? { priority: PRI.NORMAL } : {},
          ),
        );
        if (!repeating) out.push(play(hitKey(ev.school, ev.feel), null, 0.55));
        return;
      }
      const party = target?.team === 'party';
      const priority: Priority = repeating ? PRI.LOW : fromPlayer ? PRI.HIGH : party ? PRI.NORMAL : PRI.LOW;
      out.push(
        play(hitKey(ev.school, ev.feel), pos, (repeating ? 0.45 : fromPlayer ? 1 : 0.75) * tierGain * allyHush, {
          priority,
          pitch: fromPlayer && !repeating && ev.feel === 'medium' ? .92 : 1,
        }),
      );
      if (ev.crit && !repeating)
        out.push(
          play('hit.crit', pos, (fromPlayer ? 1 : 0.6) * allyHush, { priority: fromPlayer ? PRI.HIGH : PRI.LOW }),
        );
      if (ev.killed && target?.team !== 'party') out.push(play('hit.kill', pos, fromPlayer ? 1 : 0.7));
      return;
    }
    case 'shieldChange': {
      if (ev.phase==='absorb') return; // The damage event mixes one impact across all absorbing layers.
      const pos=ev.targetId===pid ? null : ev.pos;
      const gain={gain:.52,break:.8,expire:.25,dispel:.62}[ev.phase];
      out.push(play('shield.'+ev.phase,pos,gain));
      return;
    }
    case 'blast':
      out.push(play('field.blast',ev.pos,.9,{priority:PRI.HIGH}));
      return;
    case 'aidResolved':
      if(ev.recipients.length)out.push(play(ev.outcome==='linked'?'warn.windup':'rel.buff',ev.pos,.55));
      return;
    case 'spawn':
      if(ev.reinforcement)out.push(play('rel.summon',ev.reinforcement.pos,.6));
      return;
    case 'fixation':
      out.push(play(ev.phase==='start'?'warn.windup':'proj.fade',ev.pos,ev.targetId===pid?.85:.55));
      return;
    case 'zoneDischarged':
      out.push(play(ev.consumed!==null?'hit.storm.large':'hit.storm.small',ev.pos,ev.consumed!==null?.72:.45));
      return;
    case 'distraction':
      out.push(play('coin.drop',ev.pos,.62));
      return;
    case 'weaponReturn':
      out.push(play(ev.phase==='launch'?'proj.whiff':'shield.gain',ev.phase==='launch'?ev.from:ev.to,.53));
      return;
    case 'trapsReadied':
    case 'comboPrepared':
      out.push(play('rel.buff',ev.pos,.37));
      return;
    case 'healthPaid':
      out.push(play('shield.gain',ev.targetId===pid?null:ev.targetPos,.66));
      return;
    case 'drainSettled':
      if(ev.healed>0)out.push(play('drain.return',ev.pos,ev.srcId===pid?.66:.40));
      return;
    case 'statusProgress':
      if(ev.applied && hasStatusDef(ev.statusId) && getStatus(ev.statusId).surface==='frozen')
        out.push(play('status.freeze',ev.pos,ev.srcId===pid?.75:.55));
      return;
    case 'statusSpread':
      out.push(play('status.spread',ev.pos,ev.srcId===pid?.62:.38));
      return;
    case 'heal': {
      if (ev.amount <= 0) return;
      const big = ev.crit || (!ev.hot && ev.amount >= 120);
      const toPlayer = ev.targetId === pid;
      out.push(play(big ? 'heal.big' : 'heal.tick', toPlayer ? null : ev.pos, ev.hot ? 0.6 : 1));
      return;
    }
    case 'strikeOutcome':
      if (ev.id === pid || ev.targetId === pid) {
        const miss = ev.outcome === 'miss';
        out.push(play(miss ? 'miss.air' : 'hit.block', miss || ev.targetId === pid ? null : ev.pos, miss ? .55 : .8));
      }
      return;
    case 'dodged':
      if(ev.how==='cover'){
        out.push(play('hit.absorb',ev.targetId===pid?null:ev.pos,ev.targetId===pid?.90:.56));
        return;
      }
      out.push(play('dodge.perfect', ev.targetId === pid ? null : ev.pos, ev.targetId === pid ? 1 : 0.6));
      return;
    case 'death': {
      out.push({ kind: 'stopCast', id: ev.id });
      if (ev.team === 'party') {
        if (ev.id === pid) {
          out.push(play('death.player', null));
          out.push({ kind: 'duck', spec: DUCK.playerDeath });
        } else out.push(play('death.party', null, 0.9));
        return;
      }
      out.push(play(deathKey(ev.tier), ev.tier === 'boss' || ev.tier === 'miniboss' ? null : ev.pos));
      return;
    }
    case 'revive':
      out.push(play('revive', null, ev.id === pid ? 1 : 0.75));
      return;
    case 'abilityStart': {
      if (!(ev.castTime >= MIN_CAST_SOUND)) return;
      const caster = ctx.entity(ev.id);
      const def = ctx.ability(ev.id, ev.abilityId);
      const hostile = caster?.team === 'hostile';
      if (!hostile && def?.timedEffects?.some(k => k.phase === 'windup' && k.effect.type === 'soundCue')) return;
      const boss = caster?.tier === 'boss' || caster?.tier === 'miniboss';
      const hold = Math.min(MAX_CAST_HOLD, Math.max(0, ev.castTime - 0.3));
      const castPos = posOf(ev, ctx);
      if(hostile && def?.effects.some(e=>e.type==='zone' && e.wash)){
        out.push(play('cast.holy',castPos,.56,{hold,castOwner:ev.id}));
        return;
      }
      const explicit = resolveSfxKey(def?.sfx, ['cast.']);
      const castKey = explicit && explicit.startsWith('cast.') ? explicit : `cast.${schoolOf(def?.school)}`;
      out.push(
        play(castKey, castPos, hostile ? 0.7 : 0.85, {
          hold,
          castOwner: ev.id,
          priority: ev.id === pid ? PRI.HIGH : undefined,
        }),
      );
      if (hostile) {
        const m = hostileMark(ev.abilityId, def, ev.telegraph, caster?.tier);
        const verb = ev.interruptible ? 'interrupt' : m.verb;
        const key = fallbackCue(VERB_CUE[verb]);
        if (key && (ev.interruptible || m.severity > 1 || ev.telegraph || (ev.castTime >= LONG_WINDUP && boss)))
          out.push(
            play(key, castPos, boss ? 1.1 : 0.85, {
              hold: ev.interruptible ? 0 : Math.min(MAX_CAST_HOLD, Math.max(0, ev.castTime - 0.62)),
              castOwner: ev.interruptible ? undefined : ev.id,
              priority: ev.interruptible || m.severity === 3 ? PRI.CRITICAL : PRI.HIGH,
            }),
          );
        if (m.severity === 3 && key !== 'warn.windup')
          out.push(play('warn.windup', castPos, 0.85, { priority: PRI.CRITICAL }));
      }
      return;
    }
    case 'abilityRelease': {
      out.push({ kind: 'stopCast', id: ev.id });
      const caster = ctx.entity(ev.id);
      const def = ctx.ability(ev.id, ev.abilityId);
      if(def?.effects.some(e=>(e.type==='zone' && e.wash) || e.type==='callPack' || e.type==='reinforcements' || (e.type==='damage' && e.impactField==='blast')))return;
      const key = releaseKey(def, ev.feel);
      const mine = ev.id === pid;
      const boss = caster?.tier === 'boss' || caster?.tier === 'miniboss';
      const priority: Priority = mine || boss ? PRI.HIGH : caster?.team === 'party' ? PRI.NORMAL : PRI.LOW;
      out.push(
        play(
          key,
          mine ? null : ev.pos,
          RELEASE_GAIN[ev.feel] * (mine ? 1 : ctx.hush && caster?.team === 'party' ? 0.4 : 0.8),
          { priority, pitch: boss ? 0.85 : 1 },
        ),
      );
      return;
    }
    case 'interrupted':
      out.push({ kind: 'stopCast', id: ev.id });
      out.push(play('interrupt', posOf(ev, ctx), 1.1, { priority: PRI.HIGH }));
      return;
    case 'staggered':
      out.push({ kind: 'stopCast', id: ev.id });
      out.push(play('stagger', posOf(ev, ctx), 1, { priority: PRI.HIGH }));
      return;
    case 'combo': {
      const key = hasPreset(`combo.${ev.primer}`) ? `combo.${ev.primer}` : 'combo';
      out.push(play(key, ev.srcId === pid ? null : ev.pos, ev.srcId === pid ? 1 : 0.8));
      return;
    }
    case 'abilityPulse':
      out.push(play('cast.pulse', ev.pos, ev.id === pid || ctx.entity(ev.id)?.team === 'hostile' ? .85 : .48));
      return;
    case 'projectileSpawn':
      if (ev.pos) out.push(play('proj.whiff', ev.pos, .34));
      return;
    case 'projectileHit':
      if (ev.targetId === null) out.push(play('proj.terrain', ev.pos, .75));
      return;
    case 'projectileEnd':
      if (ev.reason === 'range') out.push(play('proj.fade', ev.pos, .33, {pitch:.78}));
      else if (ev.reason === 'landing') out.push(play('proj.terrain', ev.pos, .75));
      return;
    case 'repositioned':
      out.push(play(ev.placement==='behindTarget'?'move.blink':'rel.slam',ev.to,ev.srcId===pid?.72:.48));
      return;
    case 'dash':
      out.push(
        play('move.dash', ev.id === pid ? null : ev.from, ev.id === pid ? 0.9 : 0.6, {
          priority: ev.id === pid ? PRI.HIGH : PRI.LOW,
        }),
      );
      return;
    case 'taunt':
      out.push(play('taunt', posOf({ id: ev.byId }, ctx), 0.8));
      return;
    case 'abilityFailed':
      if (ev.id === pid && (ev.reason === 'cooldown' || ev.reason === 'cost' || ev.reason === 'locked'))
        out.push(play('deny.soft', null, 0.7));
      return;
    case 'statusApplied':
      if (ev.id === pid && passiveBrace(ev.statusId))
        out.push(play('warn.windup', ctx.positionOf(ev.srcId ?? ev.id), 0.8, { priority: PRI.HIGH }));
      return;
    case 'zoneSpawn': {
      const z = ctx.zone(ev.id);
      if (z?.team === 'hostile' && z.abilityId && (z.delay ?? 0) > 0.34) {
        const m = hostileMark(
          z.abilityId,
          ctx.ability(z.ownerId ?? null, z.abilityId),
          null,
          ctx.entity(z.ownerId ?? null)?.tier,
        );
        const key = fallbackCue(VERB_CUE[m.verb]);
        if (key) out.push(play(key, z.pos, 0.8, { priority: PRI.HIGH }));
      }
      return;
    }
    case 'zoneArmed': {
      if(ev.field?.kind==='wave'){
        const here=ctx.positionOf(pid), shape=ev.field.shape;
        const pos=shape && here ? waveContact(shape,here) : ev.field.pos;
        const distance=here?Math.hypot(here.x-pos.x,here.z-pos.z):0;
        const cue=ev.field.abilityId==='boss.bellwarden.toll'?'wave.toll':
          ev.field.abilityId==='boss.bellwarden.ropes'?'wave.rope':hitKey(ev.field.school,'medium');
        out.push(play(cue,pos,.82/(1+.14*distance)));
        return;
      }
      const z = zoneInfo(ev.id, ctx);
      out.push(play(z.hostile ? 'zone.armed.hostile' : 'zone.armed.friendly', z.pos, z.hostile ? 0.9 : 0.7));
      return;
    }
    case 'door':
      out.push(play(ev.open ? 'door.open' : 'door.close', null, 0.8));
      return;
    case 'runPhase':
      if (ev.phase === 'active') out.push(play('clock.start', null, 0.8));
      return;
    case 'beatCue':out.push(play('heal.tick',ev.pos,1,{pitch:2**(ev.note/5)}));return;
    case 'stationUse':out.push(play('checkpoint',null,.55));return;
    case 'tokenEarn':out.push(play('wave.cleared',null,.65));return;
    case 'waveStart':
      out.push(play('wave.start', null));
      return;
    case 'waveCleared':
      if (ev.wave < ev.of) out.push(play('wave.cleared', null));
      return;
    case 'roomCleared':
      out.push(play('room.cleared', null));
      return;
    case 'forces':
      if (!ctx.state.forcesDone && ev.required > 0 && ev.value >= ev.required) {
        ctx.state.forcesDone = true;
        out.push(play('forces.complete', null));
      }
      return;
    case 'checkpoint':
      out.push(play('checkpoint', null, 0.8));
      return;
    case 'bossEngage':
      out.push({ kind: 'duck', spec: DUCK.bossEngage });
      out.push(play('sting.boss', null));
      return;
    case 'bossPhase':
      if (ev.phase > 1) out.push(play('sting.phase', null));
      return;
    case 'bossDefeated':
      out.push({ kind: 'duck', spec: DUCK.bossDefeated });
      out.push(play('sting.bossDefeated', null));
      return;
    case 'timerPenalty':
      out.push(play('clock.penalty', null));
      return;
    case 'wipe':
      out.push({ kind: 'duck', spec: DUCK.wipe });
      out.push(play('sting.wipe', null));
      return;
    case 'announce':
      if (ev.style === 'danger') {
        out.push({ kind: 'duck', spec: DUCK.danger });
        out.push(play('alert.danger', null));
      } else if (ev.style === 'warning') out.push(play('alert.warning', null));
      return;
    case 'runComplete':
      out.push({ kind: 'duck', spec: DUCK.results });
      out.push(play(ev.result.success ? 'sting.victory' : 'sting.defeat', null));
      return;
    default:
      return;
  }
}

/** position of an entity-scoped event; the player's own sounds are centred */
function posOf(ev: { id: number }, ctx: SoundCtx): Vec2 | null {
  if (ev.id === ctx.playerId) return null;
  return ctx.positionOf(ev.id);
}

function zoneInfo(id: number, ctx: SoundCtx): { hostile: boolean; pos: Vec2 | null } {
  const z = ctx.zone(id);
  return z ? { hostile: z.team === 'hostile', pos: z.pos } : { hostile: true, pos: null };
}
