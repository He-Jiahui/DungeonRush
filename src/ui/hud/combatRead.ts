import {isTrialMark} from '../../run/keystones';
import { castBeats, liveCast, pressureHit } from '../../core/castResponse';
import { pointInShape } from '../../core/math';
import { markAftershock } from '../../mechanics/encounterTempo';
import { modifiedCast } from '../../core/castModifiers';
import { EQUIPPED_SLOTS, type AbilityDef, type AbilityState, type ISessionView, type ReplicatedEntity, type SlotKey } from '../../core/types';
import { alreadyCovered, chooseCast, incomingStop, type CastChoice, type IncomingStop } from '../../sim/castAssist';
import { slotAction } from '../../view/cues';

export interface CastCall extends CastChoice { slot: SlotKey }
export interface Warning { caster: ReplicatedEntity; member?: ReplicatedEntity; left: number; pulses: number }
export interface CombatRead { pending: Map<number, IncomingStop>; marked: Set<number>; lanes: [Warning?, Warning?]; counts: [number, number]; call?: CastCall; guard?: SlotKey; ward?: AbilityDef; aftershockIn?: number; aftershockAbility?: string }

function ready(p: ReplicatedEntity, a: AbilityState, def: AbilityDef) {
  if (!p.alive || p.stunned || (p.silenced && !def.tags?.includes('basic')) || p.statuses.some(s => s.id === 'st.phased') ||
      !a.charges || a.lockout > 0 || p.resource + 1e-9 < (def.cost ?? 0) || (p.dashing && !def.cancelsRecovery)) return false;
  if (!p.action) return true;
  if (p.action.phase !== 'recovery') return !!def.cancelsWindup;
  return !!def.cancelsRecovery || (p.abilities.find(s => s.def.id === p.action!.abilityId)?.def.comboNext === def.id && p.action.t >= p.action.duration / 2);
}

function preferCall(candidate: CastCall, prior?: CastCall) {
  if (!prior) return true;
  if (candidate.danger !== prior.danger) return candidate.danger > prior.danger;
  if ((candidate.slot === 'ult') !== (prior.slot === 'ult')) return prior.slot === 'ult';
  return candidate.rank !== prior.rank ? candidate.rank > prior.rank : candidate.next < prior.next;
}

/** Read once per HUD update. All inputs (including the local aim) are available on a LAN guest. */
export function readCombat(s: Pick<ISessionView, 'world' | 'player'> & {options: Pick<ISessionView['options'], 'autoplay'>}, bound?: (slot: SlotKey) => boolean, automatic = false): CombatRead {
  const p = s.player, view: CombatRead = { pending: new Map(), marked: new Set(), lanes: [], counts: [0, 0] };
  if (p.alive) {
    for (const zone of s.world.zones) {
      if (zone.team === 'hostile' && (zone.abilityId === markAftershock.id || isTrialMark(zone.abilityId)) && zone.delayLeft > 0 &&
          pointInShape(zone.shape, p.pos, p.radius) && zone.delayLeft < (view.aftershockIn ?? Infinity)) {
        view.aftershockIn = zone.delayLeft; view.aftershockAbility=zone.abilityId;
      }
    }
  }
  const casters: ReplicatedEntity[] = [];
  for (const caster of s.world.entities) {
    const a = caster.action;
    if (caster.team !== 'hostile' || !caster.alive || !a || a.phase === 'recovery') continue;
    const def = liveCast(caster);
    if (!def) continue;
    casters.push(caster);
    const pending = incomingStop(s.world, caster);
    if (pending) view.pending.set(caster.id,pending);
    if (!a.warnedIds?.length) continue;
    const group = pressureHit(def)?.unavoidable === 'party';
    const member = group ? undefined : s.world.getEntity(a.warnedIds[0]);
    if (group ? !a.warnedIds.includes(p.id) || !p.alive : !member?.alive) continue;
    const {next:left,pulses} = castBeats(caster,def);
    if (def.channel && !pulses) continue;
    if (member) view.marked.add(member.id);
    const lane = group ? 1 : 0, prior = view.lanes[lane];
    view.counts[lane]++;
    // Show the personal mark first on an occupied lane, then the earliest impact.
    const personal = member?.id === p.id, priorPersonal = prior?.member?.id === p.id;
    if (!prior || (personal && !priorPersonal) || (personal === priorPersonal && left < prior.left)) view.lanes[lane] = { caster, member, left, pulses };
  }
  if (!casters.length || !p.alive || s.options.autoplay) return view;
  for (const slot of EQUIPPED_SLOTS) {
    const a = slotAction(p, slot);
    if (!a) continue;
    const def = modifiedCast(p, a.def).def;
    if (!ready(p, a, def) || (bound && !bound(slot))) continue;
    if (def.targeting === 'ally' && def.hudTags?.includes('shield')) view.ward ??= def;
    if (slot !== 'ult' && def.targeting === 'none' && def.hudTags?.some(t => t === 'damage_reduction' || t === 'group_damage_reduction' || t === 'shield' || t === 'group_shield') && !def.tags?.includes('dodge')) view.guard ??= slot;
    const choice = chooseCast(s.world, p, a.def, p.intent.aimYaw, p.intent.aimPoint, p.intent.targetId, casters, view.pending, automatic);
    if (!choice || choice.rank < 2 || alreadyCovered(view.pending.get(choice.target.id),choice)) continue; // a snare can aim at a caster, but never promises to stop the cast
    const call = { ...choice, slot };
    if (preferCall(call, view.call)) view.call = call;
  }
  return view;
}
