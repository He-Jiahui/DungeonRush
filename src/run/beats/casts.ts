import type { AbilityDef, Entity, IWorld } from '../../core/types';

import {bindGameplay} from '../../objects/gameplayData';
import {registeredSkill} from '../../montage/catalog';
import {currentAsset} from '../../objects/project';
import {hasAbility,getAbility} from '../../core/registry';

function roomCast(id:string, name:string, castTime:number, color:number): AbilityDef {
  return { id, name, description:name, castTime, recovery:.25, cooldown:0, range:0,
    interruptible:true, targeting:'none', telegraph:'none', tags:['objective'], effects:[],
    vfx:{cast:'charge_glow', release:'buff_aura', impact:'none', anim:'cast_up', color} };
}

export const roomCasts = [
  roomCast('beat.stoke','Restart bellows',4,0xf9a04a),
  roomCast('beat.shiftWhistle','Shift whistle',2.5,0xe4b979),
  roomCast('beat.choirLine','Drowned verse',5,0x7fbde1),
  roomCast('beat.patrolCall','Call the watch',2.5,0xd0a564),
  roomCast('beat.siltBell','Silt the bell',2.5,0xa9b48a),
  roomCast('beat.pourGuest','Pour for the guest',2.5,0xaf80bd),
].map(def=>registeredSkill(bindGameplay('ability',def.id,def)));
export const roomCastById = new Map(roomCasts.map(def => [def.id,def]));

/** Objective calls use the normal cast/interrupt machinery. A room-local definition avoids editing the shared enemy kit. */
export function call(w: IWorld, e: Entity, id: string, seconds?: number) {
  id=currentAsset('skill',id);
  if (e.action || !e.alive || e.stunned || e.silenced) return false;
  const base = roomCastById.get(id)??(hasAbility(id)?getAbility(id):undefined);
  if (!base) throw Error('Unknown objective cast ' + id);
  const def = seconds === undefined ? base : { ...base, castTime:seconds };
  const state = e.abilities.find(s => s.def.id === id);
  if (state) state.def = def;
  else e.abilities = [...e.abilities, {def, charges:1, cooldownLeft:0, lockout:0}];
  return w.tryUseAbility(e, id);
}
