import {graphRequest,acceptGraphInput} from '../timeline/flows';
import { Playback } from '../montage/playback';
import { programFor } from '../montage/compile';
import {callCandidate} from './gathering';
import { areaSkill, groundPoint } from '../core/groundCast';
import { autoAreaPoint, autoEnemy } from './autoTarget';
import { assistHalfAngle, chooseCast } from './castAssist';
import { warnedWardTarget } from './wardAssist';
import {modifiedCast as statusCast} from '../core/castModifiers';
import {gearCast} from './gear/casts';
import {packCast} from '../mechanics/castBudget';
import { hasAbility,getStatus } from '../core/registry';
import { EQUIPPED_SLOTS, INPUT_BUFFER } from '../core/types';
import { angleDiff, DEG, vdist, yawDir, yawTo } from '../core/math';
import type { AbilityDef, AbilityState, ActionState, AimInput, Entity, UseCheck, Vec2 } from '../core/types';
import { beginStrike } from './strikeFeedback';
import type { World } from './world';

function modifiedCast(e:Entity, base:AbilityDef, world?:World, target?:Entity|null) {
  const cast = statusCast(e, base, world, target);
  const gear = gearCast(e, cast.def);
  return { ...cast, def: gear.def, potency: cast.potency * gear.potency, consume: gear.consume };
}
/** a basic-chain step may cut its predecessor's recovery once this fraction of it has elapsed */
const CHAIN_CANCEL_AT = 0.5;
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
    const player = w.rt(e).playback;
    const allowed = def.tags?.some(tag => tag !== 'dodge' && player?.window(tag));
    if (!allowed && a.phase === 'recovery') {
      const prev = findState(e, a.abilityId);
      const chainOpen=player?.window('link') ?? a.t>=a.duration*CHAIN_CANCEL_AT;
      const chainCut = transition?.interrupt || (!!prev && prev.def.comboNext === id || !!transition) && chainOpen;
      if(def.tags?.includes('dodge') && player?.window('dodge') === false)return {check:'busy',state};
      if (!def.cancelsRecovery && !chainCut) return { check: 'busy', state };
    } else if (!allowed && !def.cancelsWindup && !transition?.interrupt) {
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

function beginAction(w: World, e: Entity, st: AbilityState, plan: UsePlan): void {
  const transition=acceptGraphInput(w,e,st.def.id);
  const {def,potency,consume,mods,echo}=modifiedCast(e,st.def,w,plan.target);
  const r = w.rt(e);w.gear.beforeCast(e,def);
  packCast(w,e,def,true);
  if (e.action) { r.playback?.logic?.send('cancelled',def.id); w.endAction(e); }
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

  if (e.kind === 'player' && !plan.preserveLock && plan.target && plan.target.team !== e.team) e.targetId = plan.target.id;
  const action: ActionState = {
    ...(transition?.blend!==undefined?{blendSeconds:transition.blend}:{}),
    castId: trace.id, abilityId: def.id, section: 0, phase: 'windup', t: 0, duration: 0, yaw: plan.yaw, aimPoint: plan.aimPoint,
    targetId: plan.target ? plan.target.id : null, tickLeft: 0, telegraph: null,
  };
  const call=def.effects.find(eff=>eff.type==='callPack' || (eff.type==='custom' && eff.id==='mw.call'));
  if(call)action.calledPackMember=callCandidate(w,e,call.type==='callPack'?call.range:30)?.id??null;
  e.action = action;
  const player = r.playback = new Playback(w, e, def, action, st.def.castTime, !!transition);
  player.prepare(transition?.section);
  const { duration: cast, telegraph } = action;
  r.fixedPlacement = !!plan.fixedPlacement;
  e.yaw = plan.yaw;
  r.actionTick = w.tick;
  const ground = def.telegraph;
  const fixedGround = ground && typeof ground === 'object' && ground.kind !== 'target' &&
    !('at' in ground && ground.at === 'target') && !def.tracking && !(def.moveMult && def.moveMult > 0);
  r.groundWarning = e.team === 'hostile' && cast >= 1 && fixedGround ? [] : null;
  w.withCast(trace, () => {
    w.emit({ type: 'abilityStart', id: e.id, abilityId: def.id, castTime: cast, telegraph, interruptible: !!def.interruptible, yaw: plan.yaw });
    if (e.action === action) player.begin();
  });
}

export function advanceActions(w: World, dt: number) {
  for (const e of w.entities.slice()) {
    if (!e.action || !e.alive) continue;
    const r = w.rt(e);
    if (r.actionTick === w.tick) continue;
    if (!r.playback || !findState(e, e.action.abilityId)) w.endAction(e);
    else r.playback.advance(dt);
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
      if (e.action && r.playback?.window('buffer')===false && checkUse(w,e,id,undefined).check==='busy') continue;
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
    const frames = res.state && programFor(res.state.def).states.find(n => n.class === 'InputBuffer' && n.params?.frames !== undefined)?.params?.frames;
    if (q.age > (typeof frames === 'number' ? frames / 60 : INPUT_BUFFER) + 1e-9) {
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
