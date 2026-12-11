import type { Entity, HazardPattern, HazardPatternEffect, IWorld } from '../core/types';
import { registerCustomEffect } from '../core/registry';
import { arenaOf, livingParty } from './arena';
import { alternatingRings,parallelLanes,oppositeHalves,marchingBands,lanes, lanesFan, markPlayers, rainOnParty, ripple, rotatingSweep, ST_SPREAD, ST_STACK, tideSweep } from './mechanics';

import {bindGameplay} from '../objects/gameplayData';
const patterns = bindGameplay('rules','bossHazardPatterns',{
  'boss.bellwarden.toll':{kind:'alternatingRings',hazard:'boss.bellwarden.toll.ring',bands:6,counter:'tolls',repeatFromPhase:2},
  'boss.bellwarden.ropes':{kind:'parallelLanes',hazard:'boss.bellwarden.ropes.lane',anchorProp:'bell',gap:4,repeatFromPhase:2},
  'boss.eclipsed.wax':{kind:'oppositeHalves',hazard:'boss.eclipsed.wax.half'},
  'boss.eclipsed.procession':{kind:'marchingBands',hazard:'boss.eclipsed.procession.band',interval:.7},
  'boss.vharn.lances': {kind:'lanes',hazard:'boss.vharn.lances.lane',fan:{fromPhase:3,count:3,keepParty:true}},
  'boss.vharn.kindle': {kind:'mark',hazard:'boss.vharn.kindle.burst',count:2,status:ST_SPREAD},
  'boss.vharn.burden': {kind:'mark',hazard:'boss.vharn.burden.share',count:1,status:ST_STACK},
  'boss.vharn.slagfall': {kind:'rain',impact:'boss.vharn.slagfall.impact',pool:'boss.vharn.slagfall.pool',extra:2},
  'boss.vharn.turn': {kind:'rotation',hazard:'boss.vharn.turn.blade',steps:12,degrees:26,interval:.24},
  'boss.ysolde.ripple': {kind:'bands',hazards:['boss.ysolde.ripple.core','boss.ysolde.ripple.mid','boss.ysolde.ripple.outer']},
  'boss.ysolde.tide': {kind:'crossing',hazard:'boss.ysolde.tide.band',gap:5,interval:.45},
  'boss.ysolde.depths': {kind:'mark',hazard:'boss.ysolde.depths.share',count:1,status:ST_STACK},
  'boss.ysolde.mark': {kind:'mark',hazard:'boss.ysolde.mark.burst',count:2,status:ST_SPREAD},
  'boss.dross.spit': {kind:'rain',impact:'boss.dross.spit.impact',pool:'boss.dross.spit.pool',extra:2,extraFromPhase:2},
  'boss.abbot.undertow': {kind:'lanes',hazard:'boss.abbot.undertow.lane',fan:{fromPhase:2,count:6,keepParty:false}},
  'boss.abbot.bell': {kind:'mark',hazard:'boss.abbot.bell.burst',count:2,status:ST_SPREAD},
  'boss.eclipsed.vigil': {kind:'mark',hazard:'boss.eclipsed.vigil.share',count:1,status:ST_STACK},
  'boss.eclipsed.brand': {kind:'mark',hazard:'boss.eclipsed.brand.burst',count:2,status:ST_SPREAD},
} satisfies Record<string,HazardPattern>);

export function hazardPattern(id:keyof typeof patterns):HazardPatternEffect {
  return {type:'hazardPattern',pattern:patterns[id]};
}

export function applyHazardPattern(w:IWorld,boss:Entity,p:HazardPattern):void {
  const phase=typeof boss.custom.phase==='number'?boss.custom.phase:1;
  switch(p.kind){
    case 'alternatingRings':alternatingRings(w,boss,p,phase);return;
    case 'parallelLanes':parallelLanes(w,boss,p,phase);return;
    case 'oppositeHalves':oppositeHalves(w,boss,p.hazard);return;
    case 'marchingBands':marchingBands(w,boss,arenaOf(w,boss),p.hazard,p.interval);return;
    case 'mark': markPlayers(w,boss,p.hazard,p.count,p.status);return;
    case 'rain': rainOnParty(w,boss,arenaOf(w,boss),p.impact,p.pool,phase >= (p.extraFromPhase??0)?p.extra:0);return;
    case 'lanes': {
      const fan=phase>=p.fan.fromPhase;
      if (!fan || p.fan.keepParty) lanes(w,boss,p.hazard,livingParty(w));
      if (fan) lanesFan(w,boss,p.hazard,p.fan.count,{anchorAlreadyPlaced:p.fan.keepParty});
      return;
    }
    case 'rotation': rotatingSweep(w,boss,p.hazard,p.steps,p.degrees,p.interval);return;
    case 'bands': ripple(w,boss,p.hazards);return;
    case 'crossing': tideSweep(w,boss,p.hazard,arenaOf(w,boss),p.gap,p.interval);return;
  }
}

/** Older callers can still invoke a named effect directly. Both paths use the same pattern. */
export function registerLegacyPatterns(boss:string):void {
  for(const [id,p] of Object.entries(patterns)) if(id.startsWith(boss+'.'))
    registerCustomEffect(id,(w,c)=>applyHazardPattern(w,c.caster,p));
}
