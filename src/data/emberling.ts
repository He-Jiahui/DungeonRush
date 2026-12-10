import type {FollowerEffect,ZoneEffect} from '../core/types';

/** Shared Empty-Leash answer for Sic and Feed. The summoning command owns damage credit. */
export const EMBERLING: ZoneEffect = {
  type:'zone', at:'self', shape:{kind:'circle',radius:2}, duration:8, interval:1,
  followSpeed:14, visual:'fiend_emberling', bound:{fiend:'emberling',hold:'heel',cap:1},
  onTick:[{type:'damage',shape:{kind:'target'},amount:{power:.07}}],
};
export const attackWithFollowers=():FollowerEffect=>({type:'followers',order:'attack',ifEmpty:EMBERLING});
