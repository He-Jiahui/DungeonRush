import { getEnemy, hasEnemy, registerAbilities, registerCustomEffect, registerStatuses } from '../core/registry';
import { vdist } from '../core/math';
import type { Entity, IWorld, Vec2, StatusDef, CallPackEffect, ReinforcementsEffect, SummonWarning } from '../core/types';

export const BODY_CAP = 14;
export const engaged = (w: IWorld) => w.hostiles().filter((e) => e.inCombat);
const linked = new WeakSet<IWorld>();
export function resetChainIfQuiet(w: IWorld): void {
  if (linked.has(w) && !w.entities.some((e) => e.alive && e.inCombat && e.team === 'hostile')) linked.delete(w);
}
export function chainPack(w: IWorld, head: Entity, other: Entity, targetId: number): boolean {
  if (
    w.partyMode === 'solo' ||
    linked.has(w) ||
    other.inCombat ||
    !other.alive ||
    other.packId === null ||
    other.packId === head.packId ||
    other.custom.optional ||
    other.custom.room !== head.custom.room
  )
    return false;
  const members = w.hostiles().filter((e) => e.packId === other.packId);
  if (members.some((e) => e.inCombat) || engaged(w).length + members.length > BODY_CAP) return false;
  linked.add(w);
  w.alertPack(other, targetId);
  return true;
}
export function callCandidate(w:IWorld,e:Entity,range:number):Entity|undefined {
  if (linked.has(w) || w.partyMode === 'solo') return;
  return w
    .hostiles()
    .filter(
      (h) =>
        h.packId !== e.packId &&
        h.packId !== null &&
        h.custom.room === e.custom.room &&
        !h.custom.optional &&
        !h.inCombat &&
        !h.tags.includes('run:boss') &&
        !h.tags.includes('run:wave') &&
        vdist(e.pos, h.pos) <= range,
    )
    .sort((a, b) => vdist(a.pos, e.pos) - vdist(b.pos, e.pos))[0];
}
export function cue(w: IWorld, pos: Vec2, duration: number, radius: number, end?: Vec2): void {
  w.emit({ type: 'gatherTell', pos: { ...pos }, duration, radius, end: end && { ...end } });
}
const packmates = (w: IWorld, e: Entity) =>
  w.hostiles().filter((h) => h === e || (e.packId !== null && h.packId === e.packId));
const summonRules:ReinforcementsEffect={type:'reinforcements',delay:1,radius:2,markerRadius:.8,defaultCount:2};
const callRules:CallPackEffect={type:'callPack',range:30,fallbackStatus:'st.e.rallied'};

export function summonChildren(w:IWorld,e:Entity,split:boolean,rule=summonRules,abilityId?:string):void {
  const params = getEnemy(e.defId).brainParams ?? {};
  const id = params[split ? 'splitId' : 'summonId'] ?? (!split?e.custom.overlaySummon:undefined);
  if (typeof id !== 'string' || !hasEnemy(id) || (split && w.partyMode === 'solo')) return;
  const cap = w.partyMode === 'solo' ? 2 : params.summonCap === 6 ? 6 : 4;
  const count = Math.max(
    0,
    Math.min(
      Number(params[split ? 'splitCount' : 'summonCount'] ?? rule.defaultCount),
      cap - w.hostiles().filter((h) => h.tags.includes('summoner:' + e.id)).length,
      BODY_CAP - engaged(w).length,
    ),
  );
  if(count<=0)return;
  const generation = e.custom.generation;
  const points = Array.from({ length: count }, (_, i) =>
    w.nearestWalkable(
      { x: e.pos.x + rule.radius * Math.sin((i * 2 * Math.PI) / count), z: e.pos.z + rule.radius * Math.cos((i * 2 * Math.PI) / count) },
      getEnemy(id).radius,
    ),
  );
  const delay = split ? 1.5 : rule.delay;
  const warning:SummonWarning|undefined=abilityId?{abilityId,points,radius:rule.markerRadius,start:w.time,until:w.time+delay}:undefined;
  if(warning)(e.summonWarnings??=[]).push(warning);
  else for(const pos of points)cue(w,pos,delay,rule.markerRadius);
  w.schedule(delay, () => {
    if(warning){
      if(!e.summonWarnings?.includes(warning))return;
      e.summonWarnings=e.summonWarnings.filter(active=>active!==warning);
    }
    if (w.getEntity(e.id) !== e || generation !== e.custom.generation || (!split && (!e.alive || !e.inCombat))) return;
    for (const pos of points) {
      if (
        engaged(w).length >= BODY_CAP ||
        w.hostiles().filter((h) => h.tags.includes('summoner:' + e.id)).length >= cap
      )
        break;
      const h = w.spawnEnemy(id, pos, {
        packId: e.packId ?? undefined,
        inCombat: true,
        summonerId: e.id,
        reinforcementAbility:abilityId,
        forces: 0,
        hpMult: Number(e.custom.hpMult),
        dmgMult: Number(e.custom.dmgMult),
      });
      h.custom.room = e.custom.room;
    }
  });
}
export function gatheringDeath(w: IWorld, e: Entity): void {
  if (e.traits?.includes('split')) summonChildren(w, e, true);
  if (e.packId === null || e.team !== 'hostile') return;
  for (const h of packmates(w, e)) {
    if (h.traits?.includes('bond') && (getEnemy(h.defId).brainParams?.bondWith ?? h.defId) === e.defId)
      w.applyStatus(h, w.bloodKinship ? 'st.e.unleashedStride' : 'st.e.unleashed', { srcId: h.id });
  }
}
export function collapse(w: IWorld, e: Entity): boolean {
  if (!e.traits?.includes('reassemble') || e.custom.reassembled) return false;
  e.custom.reassembled = true;
  e.hp = 60 * Number(e.custom.hpMult);
  const duration = w.partyMode === 'solo' ? 6 : 4;
  w.applyStatus(e, 'st.e.fallen', { duration });
  cue(w, e.pos, duration, e.radius * 2);
  return true;
}
export function gatheringAction(w: IWorld, e: Entity, target: Entity): boolean {
  const traits = e.traits;
  if (!traits || e.stunned) return false;
  const params = getEnemy(e.defId).brainParams ?? {};
  if (traits.includes('aura') && w.time >= Number(e.custom.nextAura ?? 0)) {
    e.custom.nextAura = w.time + 0.5;
    const r = Number(params.auraRadius ?? 6);
    cue(w, e.pos, 0.55, r);
    for (const h of w.query(e.pos, r, (h) => h.team === e.team))
      w.applyStatus(h, String(params.auraStatus ?? 'st.e.heldline'), { srcId: e.id, duration: 1 });
  }
  if (e.action) return false;
  if (traits.includes('phase')) {
    e.custom.phaseAt ??= w.time + 4;
    if (w.time >= Number(e.custom.phaseAt)) {
      e.custom.phaseAt = w.time + 10;
      w.applyStatus(e, 'st.phased', { srcId: e.id, duration: params.hollowStride ? 2 : 3 });
    }
    if (w.hasStatus(e, 'st.phased')) {
      const x = target.pos.x - Math.sin(target.yaw) * 2 - e.pos.x,
        z = target.pos.z - Math.cos(target.yaw) * 2 - e.pos.z,
        d = Math.max(1, Math.hypot(x, z));
      e.intent.move = { x: x / d, z: z / d };
      return true;
    }
  }
  if (traits.includes('caller') && !e.custom.called && w.tryUseAbility(e, 'mw.call')) {
    e.custom.called = true;
    return true;
  }
  return traits.includes('summoner') && w.tryUseAbility(e, 'mw.summon');
}
const buff = (
  id: string,
  name: string,
  description: string,
  duration: number,
  extra: Partial<StatusDef> = {},
): StatusDef => ({ id, name, description, duration, kind: 'buff', ...extra });
export function registerGathering(): void {
  registerStatuses([
    buff('st.e.dormant', 'Dormant', 'Motionless until approached or struck.', Infinity),
    buff('st.e.fallen', 'Fallen', 'Break the bones before they rise.', 4, { stun: true }),
    buff('st.e.rallied', 'Rallied', 'Acts faster.', 8, { mods: [{ stat: 'haste', add: 0.15 }] }),
    buff('st.e.unleashed', 'Unleashed', 'Strikes harder and moves faster [×].', 8, {
      mods: [
        { stat: 'damageDealtMult', mul: 1.25 },
        { stat: 'moveSpeed', mul: 1.15 },
      ],
    }),
    buff('st.e.unleashedStride', 'Unleashed Stride', 'Moves faster after losing a partner.', 8, {
      mods: [{ stat: 'moveSpeed', mul: 1.15 }],
    }),
    buff('st.e.heldline', 'Held Line', 'Takes less damage near the guard.', 1, {
      mods: [{ stat: 'damageTakenMult', mul: 0.8 }],
    }),
    buff('st.phased', 'Phased', 'Moves through the fight and takes less damage.', 3, {
      surface: 'phased',
      icon: '◌',
      mods: [
        { stat: 'moveSpeed', mul: 1.2 },
        { stat: 'damageTakenMult', mul: 0.3 },
      ],
    }),
  ]);
  registerAbilities(
    ['call', 'summon'].map((key) => ({
      id: 'mw.' + key,
      vfx: {cast:'charge_glow',anim:'roar',release:key==='call'?'rallyCall':'summonCall',impact:'none',color:0xe5b183},
      name: key === 'call' ? 'Call for Aid' : 'Summon Allies',
      description:
        key === 'call' ? 'Rallies allies or calls a nearby pack.' : 'Calls reinforcements to marked positions.',
      cooldown: 12,
      castTime: 2,
      recovery: 0.3,
      range: 0,
      targeting: 'none',
      interruptible: true,
      tags: ['gather'],
      effects:[key==='call'?callRules:summonRules],
    })),
  );
  registerCustomEffect('mw.summon',(w,c)=>summonChildren(w,c.caster,false,summonRules,c.abilityId));
  registerCustomEffect('mw.call',(w,c)=>callPack(w,c.caster,callRules,c.abilityId));
}

export function callPack(w:IWorld,caster:Entity,rule:CallPackEffect,abilityId?:string):void {
  // A null selection is a deliberate fallback. Older authored handlers may have set callTarget themselves.
  const chosen=caster.action?.calledPackMember;
  const other=w.getEntity(chosen===undefined?Number(caster.custom.callTarget):chosen??-1);
  const target=w.topThreat(caster);
  const linked=!!(other && target && vdist(caster.pos,other.pos)<=rule.range && chainPack(w,caster,other,target.id));
  const allies=linked && other?packmates(w,other):packmates(w,caster).filter(h=>w.applyStatus(h,rule.fallbackStatus,{srcId:caster.id}));
  w.emit({type:'aidResolved',id:caster.id,abilityId,outcome:linked?'linked':'rallied',pos:{...caster.pos},
    recipients:allies.map(h=>({id:h.id,pos:{...h.pos}}))});
}
