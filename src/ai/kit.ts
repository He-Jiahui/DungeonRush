/**
 * Kit discovery for party brains: classify a member's abilities by slot, tags and effect structure so the
 * companion / autoplay logic never hard-codes ability ids (talents and gear may rewrite the defs).
 */
import { getStatus, hasStatusDef } from '../core/registry';
import type { AbilityDef, AimInput, Entity, IWorld, SlotKey } from '../core/types';
import { EQUIPPED_SLOTS } from '../core/types';
import { allEffectsOf, forEachEffect, powerCoefficient, primaryShape, shapeReach } from './common';

export interface KitAbility {
  id: string;
  def: AbilityDef;
  slot: SlotKey | null;
  basic: boolean;
  dodge: boolean;
  ult: boolean;
  interrupt: boolean;
  taunt: boolean;
  control:boolean; guardsAlly:boolean;
  /** radius of a self-centred taunt (0 when the taunt is not a circle around the caster) */
  tauntRadius: number;
  /** gap closer (a dash that is not the dodge and does not leap backwards) */
  mobility: boolean;
  /** a backward leap that is not the dodge (direction 'back'): a ranged fighter's way to open distance again */
  escape: boolean;
  dashDistance: number;
  /** the dash homes onto the aimed target (lands on it), so it can be spent in melee without throwing the caster out */
  dashToTarget: boolean;
  defensive: boolean;
  healSingle: boolean;
  healGround: boolean;
  /** heal around the caster / party-wide */
  healAoe: boolean;
  shieldAlly: boolean;
  cleanse: boolean;
  revive: boolean;
  primer: boolean;
  detonator: boolean;
  /** summed damage power coefficient (rough value) */
  power: number;
  /** direct heal on the target, as a power coefficient (heal-over-time statuses not counted) */
  healAmount: number;
  /** how far from the target the caster may stand for the ability to connect (m) */
  reach: number;
  /** radius of the main area (ground heal circle, nova) */
  area: number;
}

export interface Kit {
  buffs:KitAbility[];followers:KitAbility[];
  all: KitAbility[];
  basic: KitAbility | null;
  dodge: KitAbility | null;
  ult: KitAbility | null;
  interrupts: KitAbility[];
  taunts: KitAbility[];
  controls: KitAbility[]; guardsAlly:KitAbility[];
  mobility: KitAbility[];
  /** backward leaps (KitAbility.escape) */
  escapes: KitAbility[];
  defensives: KitAbility[];
  healsSingle: KitAbility[];
  healsGround: KitAbility[];
  healsAoe: KitAbility[];
  shields: KitAbility[];
  cleanses: KitAbility[];
  revives: KitAbility[];
  primers: KitAbility[];
  detonators: KitAbility[];
  /** damaging abilities, strongest first (excluding basic, dodge and ult) */
  damage: KitAbility[];
  /** reach of the basic attack: the comfortable fighting distance */
  fightRange: number;
  ranged: boolean;
  signature: string;
}

function appliesPrimer(def: AbilityDef): boolean {
  let found = false;
  allEffectsOf(def, (e) => {
    if (e.type === 'status' && hasStatusDef(e.status) && getStatus(e.status).primer) found = true;
  });
  return found;
}

function analyze(def: AbilityDef, slot: SlotKey | null): KitAbility {
  const tags = def.tags ?? [];
  const has = (t: string): boolean => tags.includes(t);
  let interrupt = def.hudTags?.includes('interrupt')??false;
  let control=!!def.hudTags?.some(t=>t==='crowd_control'||t==='silence'), guardsAlly=!!def.hudTags?.includes('group_damage_reduction');
  let taunt = !!def.hudTags?.some(t=>t==='taunt'||t==='group_taunt');
  let tauntRadius = 0;
  let dash = 0;
  let dashToTarget = false;
  let dashBack = false;
  let healSingle = false;
  let healGround = false;
  let healAoe = false;
  let shieldAlly = false;
  let cleanse = false;
  let revive = false;
  let detonator = false;
  let area = 0;
  let healAmount = 0;
  for (const e of def.effects) {
    if (e.type === 'dash') {
      dash = Math.max(dash, e.distance);
      if (e.direction === 'toTarget') dashToTarget = true;
      if (e.direction === 'back') dashBack = true;
    }
    if (e.type === 'zone') {
      let heals = false;
      forEachEffect(e.onTick, (t) => {
        if (t.type === 'heal') heals = true;
      });
      if (heals) {
        healGround = true;
        area = Math.max(area, shapeReach(e.shape));
      }
    }
    if (e.type === 'heal') {
      healAmount += e.amount.power ?? 0;
      if (e.shape.kind === 'target') healSingle = true;
      else {
        healAoe = true;
        area = Math.max(area, shapeReach(e.shape));
      }
    }
    if (e.type === 'status' && e.shape?.kind === 'circle' && hasStatusDef(e.status) && getStatus(e.status).hot) {
      healAoe = true;
      area = Math.max(area, e.shape.radius);
    }
    if (e.type === 'shield' && e.affects !== 'self') shieldAlly = true;
  }
  allEffectsOf(def, (e) => {
    if(e.type==='displace')control=true;
    if(e.type==='status'&&hasStatusDef(e.status)){const s=getStatus(e.status);control ||= !!(s.stun||s.root||s.silence||s.slow);guardsAlly ||= e.affects==='allies'&&!!(s.redirect||s.mods?.some(m=>m.stat==='damageTakenMult'&&(m.mul??1)<1));}
    if (e.type === 'interrupt') interrupt = true;
    if (e.type === 'taunt') {
      taunt = true;
      if (e.shape.kind === 'circle' && (e.shape.at ?? 'self') === 'self') tauntRadius = Math.max(tauntRadius, e.shape.radius);
    }
    if (e.type === 'cleanse') cleanse = true;
    if (e.type === 'revive') revive = true;
    if (e.type === 'detonate') detonator = true;
  });
  const dodge = slot === 'dodge' || has('dodge');
  const basic = slot === 'basic' || has('basic');
  const ult = slot === 'ult' || has('ultimate');
  const escape = !dodge && dash > 0 && dashBack;
  const mobility = !dodge && dash > 0 && !escape;
  // reach: projectiles fly their range, dashes carry the caster, shapes reach their extent, ally/ground use range
  let reach = def.range;
  const proj = def.effects.find((e) => e.type === 'projectile');
  if (proj && proj.type === 'projectile') reach = Math.min(def.range > 0 ? def.range : proj.range, proj.range);
  else if (mobility) reach = Math.max(2, dash);
  else if (def.targeting === 'direction' || def.targeting === 'none') {
    const shape = primaryShape(def);
    if (shape && shape.kind !== 'target' && !('at' in shape && shape.at && shape.at !== 'self')) reach = shapeReach(shape);
  }
  if (!Number.isFinite(reach) || reach <= 0) reach = Math.max(1.5, def.range || 2);
  const defensive = has('defensive') || (!healSingle && !healGround && def.effects.some((e) => e.type === 'status' && e.affects === 'self') && powerCoefficient(def) === 0);
  return {
    id: def.id,
    def,
    slot,
    basic,
    dodge,
    ult,
    interrupt,
    taunt,
    tauntRadius, control, guardsAlly,
    mobility,
    escape,
    dashDistance: dash,
    dashToTarget,
    defensive,
    healSingle: healSingle && def.targeting === 'ally',
    healGround,
    healAoe,
    shieldAlly,
    cleanse,
    revive,
    primer: has('primer') || appliesPrimer(def),
    detonator: has('detonator') || detonator,
    power: powerCoefficient(def),
    healAmount,
    reach,
    area,
  };
}

/** classify the entity's loadout (falls back to every ability it owns when the loadout is empty) */
export function analyzeKit(self: Entity): Kit {
  const bySlot = new Map<string, SlotKey>();
  for (const s of EQUIPPED_SLOTS) {
    const id = self.loadout[s];
    if (id) bySlot.set(id, s);
  }
  const all: KitAbility[] = [];
  for (const st of self.abilities) {
    const slot = bySlot.get(st.def.id) ?? null;
    // chain follow-ups (basic step 2/3) are driven through the basic slot, not used directly
    if (slot === null && bySlot.size > 0) continue;
    all.push(analyze(st.def, slot));
  }
  const pick = (f: (k: KitAbility) => boolean): KitAbility[] => all.filter(f);
  const basic = all.find((k) => k.slot === 'basic') ?? all.find((k) => k.basic) ?? null;
  const damage = pick((k) => !k.basic && !k.dodge && !k.ult && k.power > 0).sort((a, b) => b.power - a.power);
  const fightRange = basic ? basic.reach : damage.length > 0 ? damage[damage.length - 1].reach : 2.5;
  return {
    all,
    basic,
    dodge: all.find((k) => k.dodge && (k.dashDistance>0 || k.def.hudTags?.includes('mobility'))) ?? null,
    ult: all.find((k) => k.ult) ?? null,
    interrupts: pick((k) => k.interrupt),
    controls:pick(k=>k.control), guardsAlly:pick(k=>k.guardsAlly),
    taunts: pick((k) => k.taunt && !k.ult),
    mobility: pick((k) => k.mobility),
    escapes: pick((k) => k.escape),
    defensives: pick((k) => k.dodge ? !k.def.hudTags?.includes('mobility') && k.dashDistance===0 : k.defensive),
    buffs:pick(k=>!k.ult&&!k.dodge&&!!k.def.hudTags?.includes('empower')),
    followers:pick(k=>k.def.effects.some(e=>e.type==='zone'&&e.followSpeed!==undefined)),
    healsSingle: pick((k) => k.healSingle).sort((a, b) => (b.def.cooldown || 0) - (a.def.cooldown || 0)),
    healsGround: pick((k) => k.healGround),
    // the ultimate is never a routine area heal: it is spent through the party-save / revive logic
    healsAoe: pick((k) => k.healAoe && !k.healGround && !k.ult),
    shields: pick((k) => k.shieldAlly),
    cleanses: pick((k) => k.cleanse),
    revives: pick((k) => k.revive),
    primers: pick((k) => k.primer && !k.basic && !k.dodge && !k.ult),
    detonators: pick((k) => k.detonator && !k.basic && !k.dodge && !k.ult),
    damage,
    fightRange,
    ranged: fightRange > 8,
    signature: self.abilities.map((a) => a.def.id).join('|'),
  };
}

export function isReady(world: IWorld, self: Entity, k: KitAbility | null | undefined): k is KitAbility {
  return !!k && world.canUse(self, k.id) === 'ok';
}

/** fire an ability now with an explicit aim; keeps intent.aimYaw consistent with the action */
export function fire(world: IWorld, self: Entity, k: KitAbility, aim: AimInput): boolean {
  if (aim.yaw !== undefined && Number.isFinite(aim.yaw)) self.intent.aimYaw = aim.yaw;
  if (aim.point) self.intent.aimPoint = { x: aim.point.x, z: aim.point.z };
  if (aim.targetId !== undefined) self.intent.targetId = aim.targetId;
  return world.tryUseAbility(self, k.id, aim);
}
