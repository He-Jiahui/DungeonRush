import {flowRelease,graphRequest,acceptGraphInput} from '../timeline/flows';
import {sampleCurve} from '../objects/curve';
import { consumeTrapReadiness } from './followups';
import {callCandidate} from './gathering';
import {lockSelections} from './skillPlacement';
import { areaSkill, groundPoint } from '../core/groundCast';
import { autoAreaPoint, autoEnemy } from './autoTarget';
import { assistHalfAngle, chooseCast } from './castAssist';
import { warnedWardTarget } from './wardAssist';
import { FACING_LOCK, pressureHit } from '../core/castResponse';
import {modifiedCast as statusCast} from '../core/castModifiers';
import {gearCast} from './gear/casts';
import {factor} from './gear/engine';
import {packCast} from '../mechanics/castBudget';
import { hasAbility,getStatus } from '../core/registry';
import { angleDiff, clamp, DEG, vdist, yawDir, yawTo } from '../core/math';
import { EQUIPPED_SLOTS, INPUT_BUFFER } from '../core/types';
import type { AbilityDef, AbilityState, ActionState, AimInput, EffectCtx, Entity, UseCheck, Vec2 } from '../core/types';
import { runEffects } from './effects';
import { beginStrike, finishStrike } from './strikeFeedback';
import { telegraphFor } from './shapes';
import type { World } from './world';

const DEFAULT_COMBO_WINDOW = 1;
function modifiedCast(e:Entity, base:AbilityDef, world?:World, target?:Entity|null) {
  const cast = statusCast(e, base, world, target);
  const gear = gearCast(e, cast.def);
  return { ...cast, def: gear.def, potency: cast.potency * gear.potency, consume: gear.consume };
}
/** a basic-chain step may cut its predecessor's recovery once this fraction of it has elapsed */
const CHAIN_CANCEL_AT = 0.5;
function inWindow(def: AbilityDef | undefined, action: ActionState, kind: 'link'|'dodge'|'buffer') {
  const authored = def?.timingWindows?.filter(w=>w.action===kind);
  if (!authored?.length || !def) return def?.motion?.disabledWindows?.includes(kind) ? false : undefined;
  const channel = def.channel?.duration ?? 0;
  const duration = action.phase==='windup'?def.castTime:action.phase==='channel'?channel:def.recovery;
  const at = (action.phase==='windup'?0:def.castTime+(action.phase==='recovery'?channel:0)) +
    duration*Math.min(1,action.t/Math.max(1e-9,action.duration));
  return authored.some(w=>at+1e-8>=w.at && at<w.at+w.duration);
}

export interface UsePlan {
  fixedPlacement?: boolean;
  preserveLock?: boolean;
  yaw: number;
  aimPoint: Vec2;
  target: Entity | null;
}
export interface UseResult {
  check: UseCheck;
  state?: AbilityState;
  plan?: UsePlan;
}

const finiteOr = (x: number | undefined, fallback: number): number => (x !== undefined && Number.isFinite(x) ? x : fallback);

export function findState(e: Entity, abilityId: string): AbilityState | undefined {
  for (const a of e.abilities) if (a.def.id === abilityId) return a;
  return undefined;
}

export const effectiveCooldown = (def: AbilityDef, e: Entity): number => Math.max(0, def.cooldown) / (1 + e.stats.haste+(def.id===e.loadout.ult?e.stats.crescendo??0:def.id===e.loadout.dodge?e.stats.footwork??0:e.stats.cadence??0));
const hasteScale = (e: Entity): number => 1 / (1 + e.stats.haste+(e.stats.brisk??0));

/** requesting the root of a basic chain while the chain is live resolves to its next step */
function resolveChain(w: World, e: Entity, abilityId: string): string {
  const edge=graphRequest(w,e,abilityId);
  if(edge)return edge.to;
  if (e.comboNext && e.comboTimer > 0 && w.rt(e).chainRoot === abilityId) return e.comboNext;
  return abilityId;
}

function aliveEnemy(w: World, e: Entity, id: number | null): Entity | null {
  if (id === null) return null;
  const t = w.getEntity(id);
  return t && t.alive && !t.custom.nonHittable && t.team !== e.team ? t : null;
}

/** player aim assist for 'direction' abilities: nearest hostile inside a cone that narrows with distance */
function assistTarget(w: World, e: Entity, def: AbilityDef, yaw: number): Entity | null {
  if (def.tags?.includes('dodge')) return null;
  const reach = Math.max(0, def.range) * 1.2;
  if (reach <= 0) return null;
  let best: Entity | null = null;
  let bestD = Infinity;
  for (const c of w.entities) {
    if (!c.alive || c.custom.nonHittable || c.team === e.team) continue;
    const d = vdist(e.pos, c.pos);
    const edge = Math.max(0, d - c.radius);
    if (edge > reach) continue;
    const half = assistHalfAngle(edge, reach);
    if (Math.abs(angleDiff(yaw, yawTo(e.pos, c.pos))) > half) continue;
    if (!w.lineOfSight(e.pos, c.pos)) continue;
    // keep the current soft-lock when it qualifies, so assist does not hop between adjacent targets
    const score = c.id === e.targetId ? -1 : d;
    if (score < bestD) {
      bestD = score;
      best = c;
    }
  }
  return best;
}

function aheadPoint(e: Entity, yaw: number, dist: number): Vec2 {
  const d = yawDir(yaw);
  return { x: e.pos.x + d.x * dist, z: e.pos.z + d.z * dist };
}

function clampGround(w: World, e: Entity, def: AbilityDef, p: Vec2): Vec2 {
  return groundPoint(w,e.pos,def.range,p);
}

const inReach = (e: Entity, t: Entity, range: number): boolean => vdist(e.pos, t.pos) - t.radius <= range + 1e-6;

/** resolves where/at whom an ability goes, per the UseTargeting rules */
function planTargeting(w: World, e: Entity, def: AbilityDef, aim: AimInput | undefined): { check: UseCheck; plan?: UsePlan } {
  const yaw0 = finiteOr(aim?.yaw ?? e.intent.aimYaw, e.yaw);
  const point = aim && aim.point !== undefined ? aim.point : e.intent.aimPoint;
  const tid = aim && aim.targetId !== undefined ? aim.targetId : e.intent.targetId;
  const validPoint = point && Number.isFinite(point.x) && Number.isFinite(point.z) ? point : null;
  const caster = !aim?.placement && e.kind === 'player' && !e.brain
    ? chooseCast(w, e, def, yaw0, validPoint, tid, w.entities, undefined, aim?.automatic)?.target : null;
  if (caster) {
    const aimPoint = def.targeting === 'ground' ? clampGround(w, e, def, caster.pos) : { ...caster.pos };
    return { check: 'ok', plan: { yaw: yawTo(e.pos, caster.pos), aimPoint, target: caster, preserveLock: !!aliveEnemy(w, e, e.intent.targetId) && caster.id !== e.intent.targetId } };
  }
  if (aim?.automatic) {
    const slot = EQUIPPED_SLOTS.find(slot => e.loadout[slot] === def.id);
    if (slot && areaSkill(def, slot)) {
      const point = autoAreaPoint(w, e, def);
      if (point) return {check:'ok', plan:{
        yaw:vdist(e.pos,point) > .05 ? yawTo(e.pos,point) : yaw0,
        aimPoint:{...point}, target:null, fixedPlacement:true,
      }};
    } else if (def.targeting === 'direction' && slot !== 'dodge') {
      const target = autoEnemy(w, e, def);
      if (target) return {check:'ok',plan:{yaw:yawTo(e.pos,target.pos),aimPoint:{...target.pos},target}};
    }
  }
  switch (def.targeting) {
    case 'none': {
      const target = aliveEnemy(w, e, tid) ?? aliveEnemy(w, e, e.targetId);
      return { check: 'ok', plan: { yaw: yaw0, aimPoint: validPoint ? { ...validPoint } : aheadPoint(e, yaw0, def.range), target } };
    }
    case 'direction': {
      if (aim?.placement && validPoint) {
        // Preserve a clicked lane even if a cast starts near it during buffering.
        return { check:'ok', plan:{yaw:yaw0, aimPoint:validPoint, target:null, fixedPlacement:true, preserveLock:true} };
      }
      if (e.kind === 'player') {
        const assisted = assistTarget(w, e, def, yaw0);
        if (assisted) {
          return { check: 'ok', plan: { yaw: yawTo(e.pos, assisted.pos), aimPoint: { x: assisted.pos.x, z: assisted.pos.z }, target: assisted } };
        }
      }
      const target = aliveEnemy(w, e, tid) ?? aliveEnemy(w, e, e.targetId);
      return { check: 'ok', plan: { yaw: yaw0, aimPoint: validPoint ? { ...validPoint } : aheadPoint(e, yaw0, def.range), target } };
    }
    case 'enemy': {
      const explicit = aliveEnemy(w, e, tid);
      let target: Entity | null = aim?.automatic ? autoEnemy(w, e, def)
        : explicit && inReach(e, explicit, def.range) ? explicit : null;
      if (!target && !aim?.automatic) {
        let bestCone: Entity | null = null;
        let bestConeD = Infinity;
        let bestAny: Entity | null = null;
        let bestAnyD = Infinity;
        for (const c of w.entities) {
          if (!c.alive || c.custom.nonHittable || c.team === e.team || !inReach(e, c, def.range)) continue;
          const d = vdist(e.pos, c.pos);
          if (d < bestAnyD) { bestAnyD = d; bestAny = c; }
          if (Math.abs(angleDiff(yaw0, yawTo(e.pos, c.pos))) <= 60 * DEG && d < bestConeD) { bestConeD = d; bestCone = c; }
        }
        target = bestCone ?? bestAny;
      }
      if (!target) {
        // A bind or leash command has no valid recipient. Use the same refusal for an expired lock.
        const bindsOrCommands = def.effects.some(e => (e.type === 'zone' && e.bound?.hold === 'latch') ||
          (e.type === 'followers' && e.order === 'attack') ||
          (e.type === 'custom' && (e.id === 'ash.sic' || e.id === 'hawk.command')));
        return {check:explicit && !bindsOrCommands ? 'range' : 'noTarget'};
      }
      return { check: 'ok', plan: { yaw: yawTo(e.pos, target.pos), aimPoint: { x: target.pos.x, z: target.pos.z }, target } };
    }
    case 'ally': {
      let target: Entity | null = null;
      if (!aim?.automatic && tid !== null) {
        const t = w.getEntity(tid);
        if (t && t.alive && t.team === e.team && inReach(e, t, def.range)) target = t;
      }
      if (!target) {
        let best = Infinity;
        for (const c of w.entities) {
          if (!c.alive || c.team !== e.team || (c !== e && !inReach(e, c, def.range))) continue;
          if (aim?.automatic && !w.lineOfSight(e.pos, c.pos)) continue;
          const frac = c.hp / Math.max(1, c.stats.maxHp);
          if (frac < best - 1e-9) { best = frac; target = c; }
        }
        if (target) target = warnedWardTarget(w, e, def, target);
      }
      if (!target) return { check: 'noTarget' };
      const yaw = target === e ? yaw0 : yawTo(e.pos, target.pos);
      return { check: 'ok', plan: { yaw, aimPoint: { x: target.pos.x, z: target.pos.z }, target } };
    }
    case 'ground': {
      const raw = validPoint ?? aheadPoint(e, yaw0, def.range);
      const p = clampGround(w, e, def, raw);
      const d = Math.hypot(p.x - e.pos.x, p.z - e.pos.z);
      const yaw = d > 0.05 ? yawTo(e.pos, p) : yaw0;
      return { check: 'ok', plan: { yaw, aimPoint: p, fixedPlacement: aim?.placement, target: aliveEnemy(w, e, tid) } };
    }
  }
}

/** full legality check in the documented order: dead, cc, busy, cooldown/charges, lockout, cost, target */
export function checkUse(w: World, e: Entity, requested: string, aim: AimInput | undefined): UseResult {
  if (!e.alive) return { check: 'dead' };
  const id = resolveChain(w, e, requested);
  const state = findState(e, id);
  if (!state) {
    if (!hasAbility(id)) throw new Error('unknown ability id: ' + id + ' (entity ' + e.id + ' ' + e.defId + ')');
    return { check: 'unknown' };
  }
  const def = state.def;
  if(!packCast(w,e,def))return {check:'cooldown',state};
  if (e.stunned || w.hasStatus(e,'st.phased') || w.time < Number(e.custom.wakingUntil ?? 0)) return { check: 'cc', state };
  if (e.silenced && !w.isBasic(e, id)) return { check: 'cc', state };
  const a = e.action;
  if (a) {
    const transition=graphRequest(w,e,requested);
    if (a.phase === 'recovery') {
      const prev = findState(e, a.abilityId);
      const motion=prev?.def.motion;
      const progress=motion&&motion.recover>0?a.t*motion.recover/Math.max(a.duration,1e-9):0;
      const chainOpen=inWindow(prev?.def,a,'link') ?? (motion?progress+1e-8>=motion.link:a.t>=a.duration*CHAIN_CANCEL_AT);
      const chainCut = transition?.interrupt || (!!prev && prev.def.comboNext === id || !!transition) && chainOpen;
      if(def.tags?.includes('dodge')&&!(inWindow(prev?.def,a,'dodge') ?? (!motion||progress+1e-8>=motion.dodge)))return {check:'busy',state};
      if (!def.cancelsRecovery && !chainCut) return { check: 'busy', state };
    } else if (!def.cancelsWindup && !transition?.interrupt) {
      return { check: 'busy', state };
    }
  }
  if (w.rt(e).dash && !def.cancelsRecovery) return { check: 'busy', state };
  if (state.charges <= 0) return { check: 'cooldown', state };
  if (state.lockout > 0) return { check: 'locked', state };
  if ((modifiedCast(e,def).def.cost ?? 0) > e.resource + 1e-9) return { check: 'cost', state };
  const t = planTargeting(w, e, def, aim);
  return { check: t.check, state, plan: t.plan };
}

export function startAbility(w: World, e: Entity, abilityId: string, aim: AimInput | undefined): boolean {
  const res = checkUse(w, e, abilityId, aim);
  if (res.check !== 'ok' || !res.state || !res.plan) return false;
  beginAction(w, e, res.state, res.plan);
  return true;
}

function castTelegraph(def:AbilityDef,caster:Entity,yaw:number,point:Vec2,target:Entity|null){
  const shape=telegraphFor(def,caster.team==='hostile',caster.pos,yaw,point,target);
  if(shape?.kind==='circle' && shape.radius && caster.stats.reach && def.effects.some(e=>e.type==='damage' && e.impactField==='blast'))
    shape.radius*=1+caster.stats.reach;
  return shape;
}

function beginAction(w: World, e: Entity, st: AbilityState, plan: UsePlan): void {
  const transition=acceptGraphInput(w,e,st.def.id);
  const {def,potency,consume,mods,echo}=modifiedCast(e,st.def,w,plan.target);
  const r = w.rt(e);w.gear.beforeCast(e,def);
  packCast(w,e,def,true);
  if (e.action) w.endAction(e);
  const trace = w.newCast();
  beginStrike(trace, e, def);
  r.cast = trace;
  r.castSnapshot=mods.length||def!==st.def||potency!==1?{def,potency,echo}:undefined;
  for(const id of consume)w.removeStatus(e,id);if(def.id===e.loadout.heavy&&e.custom.gearBank)e.custom.gearBank=0;
  if(def.tags?.includes('dodge'))for(const s of e.statuses.slice())if(getStatus(s.id).endOnDodge)w.removeStatus(e,s.id);
  for(const {s,mod} of mods)if(mod.consume){if(s.stacks>1){s.stacks--;w.recomputeStats(e);}else w.removeStatus(e,s.id);}
  if (e.comboNext !== def.id) r.chainRoot = def.comboNext ? def.id : null;
  e.comboNext = null;
  e.comboTimer = 0;

  const cooldown = effectiveCooldown(def, e);
  if (cooldown > 0) {
    st.charges -= 1;
    if (st.cooldownLeft <= 0) st.cooldownLeft = cooldown;
  }
  e.resource = Math.max(0, e.resource - (def.cost ?? 0));

  const scaledCast = (Math.max(0, def.castTime)+(def.id==='boss.vharn.pyre'?.25*Number(e.custom.threadTokens??0):0)) * (def.id.startsWith('ai.point')?1:hasteScale(e)/Number(e.custom.beatHaste??1));
  const pressure = e.team === 'hostile' ? pressureHit(def)?.unavoidable : undefined;
  // The advertised preparation window survives quickening, enrage and objective haste.
  const cast = pressure ? Math.max(1.6, st.def.castTime, scaledCast) : scaledCast;
  if (e.kind === 'player' && !plan.preserveLock && plan.target && plan.target.team !== e.team) e.targetId = plan.target.id;
  const telegraph = castTelegraph(def,e,plan.yaw,plan.aimPoint,plan.target);
  const action: ActionState = {
    ...(transition?.blend!==undefined?{blendSeconds:transition.blend}:{}),
    castId: trace.id, abilityId: def.id, phase: 'windup', t: 0, duration: cast, yaw: plan.yaw, aimPoint: plan.aimPoint,
    targetId: plan.target ? plan.target.id : null, tickLeft: 0, telegraph,
  };
  if (pressure) action.warnedIds = pressure === 'party' ? w.party().map(m => m.id) : plan.target ? [plan.target.id] : [];
  const call=def.effects.find(eff=>eff.type==='callPack' || (eff.type==='custom' && eff.id==='mw.call'));
  if(call)action.calledPackMember=callCandidate(w,e,call.type==='callPack'?call.range:30)?.id??null;
  e.action = action;
  lockSelections(w,effectCtx(w,e,action),[...def.effects,...def.channelEffects??[],...def.timedEffects?.map(k=>k.effect)??[]],'start');
  r.fixedPlacement = !!plan.fixedPlacement;
  e.yaw = plan.yaw;
  r.actionTick = w.tick;
  const ground = def.telegraph;
  const fixedGround = ground && typeof ground === 'object' && ground.kind !== 'target' &&
    !('at' in ground && ground.at === 'target') && !def.tracking && !(def.moveMult && def.moveMult > 0);
  r.groundWarning = e.team === 'hostile' && cast >= 1 && fixedGround ? [] : null;
  w.withCast(trace, () => {
    w.emit({ type: 'abilityStart', id: e.id, abilityId: def.id, castTime: cast, telegraph, interruptible: !!def.interruptible, yaw: plan.yaw });
    timedEffects(w,e,action,def,-Infinity,0);
    if (cast <= 0 && e.action === action) release(w, e, st, action);
  });
}

function actionTarget(w: World, a: ActionState): Entity | null {
  if (a.targetId === null) return null;
  const t = w.getEntity(a.targetId);
  return t && t.alive ? t : null;
}

function effectCtx(w: World, e: Entity, a: ActionState): EffectCtx {
  const cast=w.rt(e).castSnapshot,def=cast?.def??findState(e,a.abilityId)?.def;
  let amountMult=cast?.potency??1;
  if(def?.powerEnvelope?.length){
    const channel=def.channel?.duration??0, release=def.castTime;
    const elapsed=a.duration>0?Math.min(1,a.t/a.duration):1;
    const at=a.phase==='windup'?release*elapsed:a.phase==='channel'?release+channel*elapsed:release+channel+def.recovery*elapsed;
    amountMult*=Math.max(0,sampleCurve(def.powerEnvelope,at));
  }
  return {
    caster: e, abilityId: a.abilityId, origin: { x: e.pos.x, z: e.pos.z }, yaw: a.yaw,
    aimPoint: { x: a.aimPoint.x, z: a.aimPoint.z }, target: actionTarget(w, a), amountMult,
  };
}

function timedEffects(w:World,e:Entity,a:ActionState,def:AbilityDef,from:number,to:number){
  if(!def.timedEffects)return;
  const duration=a.phase==='windup'?def.castTime:a.phase==='channel'?def.channel?.duration??0:def.recovery;
  const scale=a.duration>0?duration/a.duration:1;
  const channelOffset=a.phase==='recovery'?(def.channel?.duration??0):0;
  const due=def.timedEffects.flatMap(k=>{
    const relative=k.phase==='release' && a.phase!=='windup'?k.at-channelOffset:k.phase===a.phase?k.at:NaN;
    if(k.phase==='release' && a.phase==='recovery' && channelOffset>0 && relative<=1e-9)return [];
    return relative>(from===-Infinity?-Infinity:from*scale+1e-9) && relative<=to*scale+1e-9?[{relative,effect:k.effect}]:[];
  }).sort((x,y)=>x.relative-y.relative);
  for(const {effect} of due){
    if(!e.alive||e.action!==a)break;
    w.withCast(w.rt(e).cast,()=>{
      const ctx=effectCtx(w,e,a);
      runEffects(w,[effect],ctx,w.newSerial());
      const echo=w.rt(e).castSnapshot?.echo;
      if(echo && e.alive && effect.type !== 'soundCue' && effect.type !== 'hitPause' && effect.type !== 'camera')runEffects(w,[effect],{...ctx,amountMult:(ctx.amountMult??1)*echo},w.newSerial());
    });
  }
}

function release(w: World, e: Entity, st: AbilityState, a: ActionState): void {
  const def = w.rt(e).castSnapshot?.def??st.def;
  const context = effectCtx(w, e, a);
  lockSelections(w,context,[...def.effects,...def.channelEffects??[],...def.timedEffects?.map(k=>k.effect)??[]],'release');
  // Body separation can move a caster on the release tick. A committed cone or lane lands
  // at the last origin shown to players, even if the caster has since been nudged sideways.
  if (e.team === 'hostile' && (a.telegraph?.kind === 'cone' || a.telegraph?.kind === 'line'))
    context.origin = { ...a.telegraph.pos };
  flowRelease(w,e,def);
  w.emit({
    type: 'abilityRelease', id: e.id, abilityId: def.id, yaw: a.yaw, pos: { ...context.origin },
    aimPoint: { x: a.aimPoint.x, z: a.aimPoint.z }, feel: def.feel ?? 'small',
  });
  consumeTrapReadiness(w,e,def.id);
  const echo = w.rt(e).castSnapshot?.echo ?? 0;
  const strike = w.currentCast?.strike;
  runEffects(w, def.effects, context, w.newSerial());
  if (echo && e.alive) runEffects(w, def.effects, {...context,amountMult:(context.amountMult??1)*echo}, w.newSerial());
  if (strike?.until === 'release') finishStrike(w, strike, e.id, def.id, context.origin);
  if (!e.alive) return;
  if(def.gain&&factor(e,'brimful')&&e.resource>=e.stats.maxResource)e.custom.gearBank=Math.min(30,Number(e.custom.gearBank??0)+def.gain);
  if (def.gain) e.resource = clamp(e.resource + def.gain, 0, Math.max(0, e.stats.maxResource));
  if(def.id===e.loadout.dodge)w.gear.signal(e,{kind:'onDodge',ability:def.id});
  if (def.comboNext) {
    e.comboNext = def.comboNext;
    e.comboTimer = def.comboWindow ?? DEFAULT_COMBO_WINDOW;
  }
  if (e.action !== a) return;
  a.telegraph = null;
  if (def.channel && def.channel.duration > 0) {
    if(def.circuit){w.rt(e).circuit={origin:{...e.pos},visited:new Set()};w.deriveFlags(e);}
    a.phase = 'channel';
    a.t = 0;
    const tempo = a.warnedIds ? 1 : hasteScale(e) / Number(e.custom.beatHaste ?? 1);
    a.duration = def.channel.duration * tempo;
    a.tickLeft = Math.max(1e-3, def.channel.interval) * tempo;
    timedEffects(w,e,a,def,-Infinity,0);
    return;
  }
  toRecovery(w, e, def, a);
}

function toRecovery(w: World, e: Entity, def: AbilityDef, a: ActionState): void {
  if (def.recovery > 0) {
    a.phase = 'recovery';
    a.t = 0;
    a.duration = def.recovery * (def.motion ? hasteScale(e)/Number(e.custom.beatHaste??1) : 1);
    a.telegraph = null;
    timedEffects(w,e,a,def,-Infinity,0);
  } else {
    w.endAction(e);
  }
}

/** tracking: follow the action's target (yaw, aim point) */
function retarget(w: World, e: Entity, def: AbilityDef, a: ActionState): void {
  const t = actionTarget(w, a);
  if (!t || w.rt(e).fixedPlacement) return;
  if (def.targeting === 'ground') {
    a.aimPoint = clampGround(w, e, def, t.pos);
    if (vdist(e.pos, a.aimPoint) > 0.05) a.yaw = yawTo(e.pos, a.aimPoint);
  } else {
    a.yaw = yawTo(e.pos, t.pos);
    a.aimPoint = { x: t.pos.x, z: t.pos.z };
  }
  e.yaw = a.yaw;
}

export function advanceActions(w: World, dt: number): void {
  for (const e of w.entities.slice()) {
    const a = e.action;
    if (!a || !e.alive) continue;
    const r = w.rt(e);
    if (r.actionTick === w.tick) continue;
    const st = findState(e, a.abilityId);
    if (!st) {
      w.endAction(e);
      continue;
    }
    const def = r.castSnapshot?.def??st.def;
    const previous=a.t;
    a.t += dt;
    timedEffects(w,e,a,def,previous,Math.min(a.t,a.duration));
    if(!e.alive || e.action!==a)continue;
    if (a.phase === 'windup') {
      // The previous footprint was visible over the interval that just elapsed.
      if (r.groundWarning && a.telegraph && a.t > a.duration - 1 + 1e-9) {
        const mark = a.telegraph;
        const last = r.groundWarning.at(-1);
        if (!last || mark.pos.x !== last.pos.x || mark.pos.z !== last.pos.z || mark.yaw !== last.yaw) {
          r.groundWarning.push(mark);
        }
      }
      if (def.tracking && a.duration - a.t > FACING_LOCK) retarget(w, e, def, a);
      if (a.t >= a.duration - 1e-9) {
        w.withCast(r.cast, () => release(w, e, st, a));
      } else {
        a.telegraph = castTelegraph(def,e,a.yaw,a.aimPoint,actionTarget(w,a));
      }
    } else if (a.phase === 'channel') {
      if (def.tracking) retarget(w, e, def, a);
      a.tickLeft -= dt;
      const interval = Math.max(1e-3, def.channel?.interval ?? 1) * (a.warnedIds ? 1 : hasteScale(e) / Number(e.custom.beatHaste ?? 1));
      while (a.tickLeft <= 1e-6 && e.action === a && e.alive) {
        a.tickLeft += interval;
        const index = a.pulseIndex = (a.pulseIndex ?? 0) + 1;
        w.withChannelPulse(e, def.id, r.cast, index, () => {
          const route = r.circuit;
          if (def.circuit && route) {
            const target=w.hostiles().filter(t=>t.alive&&!route.visited.has(t.id)&&vdist(t.pos,route.origin)<=def.circuit!.radius&&w.lineOfSight(e.pos,t.pos)).sort((u,v)=>vdist(e.pos,u.pos)-vdist(e.pos,v.pos)||u.id-v.id)[0];
            if (!target || route.visited.size >= def.circuit.maxTargets) return;
            route.visited.add(target.id);
            a.targetId=target.id; a.yaw=yawTo(e.pos,target.pos); a.aimPoint={...target.pos};
            w.applyEffects(e,[{type:'dash',direction:'toTarget',distance:def.circuit.radius*2,duration:0,through:true,iframes:true}],{target,yaw:a.yaw});
          }
          if (def.channelEffects?.length) runEffects(w,def.channelEffects,effectCtx(w,e,a),w.newSerial());
        });
      }
      if (e.action === a && e.alive && a.t >= a.duration - 1e-9) {
        if (r.cast?.strike?.until === 'channel') w.withCast(r.cast, () => finishStrike(w, r.cast?.strike, e.id, def.id, e.pos));
        w.endCircuit(e);
        toRecovery(w, e, def, a);
      }
    } else if (a.t >= a.duration - 1e-9) {
      if (r.cast?.strike?.until === 'recovery') w.withCast(r.cast, () => finishStrike(w, r.cast?.strike, e.id, def.id, e.pos));
      w.endAction(e);
    }
  }
}

const requestPriority = (e: Entity, id: string): number => {
  const st = findState(e, id);
  return st && (st.def.cancelsWindup || st.def.cancelsRecovery) ? 0 : 1;
};

/** Intent.use → input buffer; fires each request as soon as it is legal, expires it after INPUT_BUFFER seconds */
export function processRequests(w: World, e: Entity, dt: number): void {
  const r = w.rt(e);
  const use = e.intent.use;
  if (use.length) {
    for (const id of use) {
      if (e.action && inWindow(findState(e,e.action.abilityId)?.def,e.action,'buffer')===false && checkUse(w,e,id,undefined).check==='busy') continue;
      const q = r.requests.find((x) => x.abilityId === id);
      const point = e.intent.placements?.find(p => p.abilityId === id)?.point;
      let aim: AimInput | undefined = e.kind === 'player' && !e.brain ? {automatic:true} : undefined;
      if (point) {
        aim = {point, placement:true};
        const def = findState(e, id)?.def;
        if (def?.targeting === 'direction') aim.yaw = yawTo(e.pos, point);
      }
      if (q) { q.age = 0; q.aim = aim; }
      else r.requests.push({ abilityId: id, age: 0, last: 'ok', aim });
    }
    use.length = 0;
    if (r.requests.length > 1) r.requests.sort((a, b) => requestPriority(e, a.abilityId) - requestPriority(e, b.abilityId));
  }
  for (let i = 0; i < r.requests.length; ) {
    const q = r.requests[i];
    const res = checkUse(w, e, q.abilityId, q.aim);
    if (res.check === 'ok' && res.state && res.plan) {
      r.requests.splice(i, 1);
      beginAction(w, e, res.state, res.plan);
      continue;
    }
    q.last = res.check;
    q.age += dt;
    const queued=res.state?.def.motion;
    if (q.age > (queued ? queued.buffer/60 : INPUT_BUFFER) + 1e-9) {
      r.requests.splice(i, 1);
      if (e.kind === 'player') w.emit({ type: 'abilityFailed', id: e.id, abilityId: q.abilityId, reason: q.last });
      continue;
    }
    i++;
  }
}

/** cooldown and charge recovery (haste-scaled), interrupt lockouts and the basic-chain window */
export function tickAbilityTimers(e: Entity, dt: number): void {
  for (const st of e.abilities) {
    if (st.lockout > 0) st.lockout = Math.max(0, st.lockout - dt);
    const max = Math.max(1, st.def.charges ?? 1);
    if (st.charges >= max) {
      st.charges = max;
      st.cooldownLeft = 0;
      continue;
    }
    st.cooldownLeft -= dt;
    while (st.cooldownLeft <= 1e-9 && st.charges < max) {
      st.charges++;
      st.cooldownLeft = st.charges < max ? st.cooldownLeft + effectiveCooldown(st.def, e) : 0;
    }
  }
  if (e.comboTimer > 0) {
    e.comboTimer -= dt;
    if (e.comboTimer <= 0) {
      e.comboTimer = 0;
      e.comboNext = null;
    }
  }
}
