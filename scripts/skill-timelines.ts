import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { installContent } from '../src/content';
import { effectPayloads, tracksFieldPulse } from '../src/core/effectPayloads';
import { allAbilities, allEnemies, getAbility } from '../src/core/registry';
import { KITS } from '../src/data';
import { roomCasts, roomCastById } from '../src/run/beats/casts';
import { deriveLook } from '../src/view/looks';
import { allHazards } from '../src/bosses/mechanics';
import references from '../src/view/vfx/referenceBindings.json';
import {deepSourceSkills} from '../src/ai/sourceRoster';
import {packPatternSkills} from '../src/mechanics/packs';
import {pattern} from '../src/mechanics/library';
import {markAftershock} from '../src/mechanics/encounterTempo';
import {WEAK_LINK} from '../src/mechanics/pressure';
import {axes} from '../src/timeline/axis';
import {validateAxis} from '../src/timeline/validate';

installContent();
const owners = new Map<string, Set<string>>();
function owner(id:string, name:string) {
  const names = owners.get(id) ?? new Set<string>();
  names.add(name);
  owners.set(id,names);
}
for (const kit of KITS) {
  for (const skill of kit.abilities) owner(skill.id,kit.def.key);
  for (const spec of kit.def.specs ?? []) {
    const ids = new Set([...Object.values(spec.kit), ...spec.pool]);
    for (const id of ids) {
      owner(id,spec.id);
      const next = getAbility(id).comboNext;
      if (next) ids.add(next);
    }
  }
}
for (const enemy of allEnemies()) for (const id of enemy.abilities) owner(id,enemy.id);
for(const [enemy,skill] of deepSourceSkills)owner(skill,enemy);
for(const [pattern,skill] of packPatternSkills)owner(skill,`encounter overlay ${pattern}`);
for (const hazard of allHazards()) owner(hazard.abilityId,hazard.owner);
for (const a of allAbilities()) {
  if(a.id.startsWith('mech.') && a.pattern) owner(a.id,`encounter overlay ${a.pattern}`);
  if(a.id.startsWith('ai.point'))owner(a.id,'party route guidance');
}
for(const enemy of allEnemies()){
  if((enemy.tier==='boss' || enemy.tier==='miniboss') && enemy.abilities.includes(WEAK_LINK))
    owner(markAftershock.id,enemy.id);
  if(enemy.traits?.includes('caller'))owner('mw.call',enemy.id);
  if(enemy.traits?.includes('summoner'))owner('mw.summon',enemy.id);
}
const roomOwners:Record<string,string>={
  'beat.stoke':'bellows acolyte','beat.shiftWhistle':'shift leader','beat.choirLine':'choir voices',
  'beat.patrolCall':'patrol cantor','beat.siltBell':'bell encounter boss','beat.pourGuest':'guest encounter boss',
};
for(const a of roomCasts)owner(a.id,roomOwners[a.id]??'room encounter');
const fieldSkills = new Set(['boss.vharn.ring','boss.ysolde.ring','boss.eclipsed.dark']);
const rows = [...allAbilities(),...roomCasts].sort((a,b)=>a.id.localeCompare(b.id)).map(a=>{
  const axis=axes.get(a.id);
  try{validateAxis(axis);}catch(error){throw new Error(`Invalid timeline ${a.id}`,{cause:error});}
  const look = deriveLook(a.id,a);
  const effects = effectPayloads([...a.effects,...a.channelEffects ?? [],...a.timedEffects?.map(k=>k.effect)??[]]);
  const custom = effects.flatMap(e => e.type === 'custom' ? [e.id] : []);
  const field = fieldSkills.has(a.id) || effects.some(e => e.type === 'zone' || e.type==='hazardPattern');
  const origin = roomCastById.has(a.id) ? 'room' : 'registry';
  const mechanic=pattern(a.pattern);
  const stages = {
    timeline:look.timeline.stages, template:look.timeline.form,
    windup: {cue:look.cast, source:a.castTime <= 0 ? 'instant' : a.vfx?.cast ? 'explicit' : 'template'},
    release: {cue:look.release, source:a.vfx?.release ? 'explicit' : field ? 'field' : 'template'},
    contact: {cue:look.impact, source:a.vfx?.impact ? 'explicit' : 'template'},
    pulse: a.channel ? {cue:'abilityPulse',interval:a.channel.interval,duration:a.channel.duration} : null,
    periodic: effects.filter(e=>e.type==='periodic').map(e=>({
      cue:'abilityPulse', count:e.count, interval:e.interval, require:e.require, outcome:e.tick.type,
    })),
    fieldPulses: effects.flatMap(e=>e.type==='zone' && (tracksFieldPulse(e)||e.wash)?[{
      cue:'abilityPulse',at:e.at,interval:e.interval??.5,duration:e.duration,
      outcomes:[...new Set([...(e.wash?['cleanse']:[]),...effectPayloads(e.onTick).flatMap(f=>{
        if(f.type==='resource')return f.reportGain?['resourceRestored']:[];
        return ['damage','heal','cleanse','extendStatus','raiseThreat'].includes(f.type)?[f.type]:[];
      })])],
    }]:[]),
    ...(effects.some(e=>e.type==='fixate')?{fixation:effects.filter(e=>e.type==='fixate').map(e=>({
      cue:'fixation',duration:e.duration,excludeRole:e.excludeRole,
    }))}:{}),
    recovery:a.recovery,
  };
  const missing:string[] = [];
  if (a.pattern && !a.vfx) missing.push('mechanic-specific resolution and response');
  if (!a.vfx?.release && look.release === 'none' && !field && !look.projectile && !look.dash)
    missing.push('release cue or explicit silence');
  return {id:a.id,name:a.name,owners:[...owners.get(a.id) ?? []],origin,pattern:a.pattern,
    ...(mechanic?{mechanic:{tells:mechanic.tells,answers:mechanic.answers,signs:mechanic.signs,lead:mechanic.lead}}:{}),
    targeting:a.targeting,castTime:a.castTime,telegraph:a.telegraph,effects:[...new Set(effects.map(e=>e.type))],
    custom,stages,field,reference:references[a.id as keyof typeof references],
    definition:`src/data/skill-axes/${a.id}.json`,sourceSpell:axis.source,
    keys:axis.events.map(k=>({key:k.key,phase:k.phase,at:k.at,effect:k.effect.type})),clips:axis.clips,
    missing,verification:'validated axis and resolved definition'};
});
const out = process.argv[2] ?? '.cache/quality/skill-timelines.json';
mkdirSync(dirname(out),{recursive:true});
writeFileSync(out,JSON.stringify(rows,null,2)+'\n');
console.log(`${rows.length} definitions, ${rows.filter(r=>r.origin==='room').length} room calls, ${rows.filter(r=>r.custom.length).length} scripted, ${rows.filter(r=>r.stages.pulse).length} channels. ${out}`);
