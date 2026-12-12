import {effectPayloads,tracksFieldPulse} from '../../core/effectPayloads';
import type {AbilityDef,ActionState} from '../../core/types';
import {montageTime,viewFx} from '../../montage/sampling';
import {owner,type SkillMontage} from '../../montage/model';

export interface RulerCursor { cast?: number; section: number; at: number }
export function rulerFrame(a: ActionState, m: SkillMontage, last?: RulerCursor) {
  const at = montageTime(a,m), section = a.section;
  const entered = !last || last.cast !== a.castId || last.section !== section || at < last.at;
  const from = entered ? -Infinity : last.at;
  const cues = viewFx(m).ruler.filter(n => n.at <= at && (n.at > from && owner(m,n) === section ||
    entered && n.at < m.sections[section].start && n.at + (n.duration ?? 0) > at));
  return { cursor: { at, section, cast:a.castId }, cues };
}

/** Explicit, per-asset conversion. Inferred procedural stages have no exact serialized equivalent. */
export function bakeLook(m: SkillMontage, def: AbilityDef) {
  if (!m.look) return;
  const inferred = resolveSkillTimeline(def), stages = inferred.stages;
  let track = '$baked';
  while (m.tracks.some(t => t.id === track)) track += '_';
  m.tracks.push({ id:track, name:'烘焙演出' });
  const add = (key: string, asset: string, at: number, duration: number, on?: 'hit'|'pulse'|'projectile') => {
    let id = track + ':' + key;
    while (m.notifies.some(n => n.key === id)) id += '_';
    const tail = !on && at + duration > m.length;
    m.notifies.push({ key:id, class:'Fx', at, track, duration:tail ? undefined : duration,
      on:on && {event:on}, params:tail ? {lifetime:duration} : undefined,
      fx:{ asset, anchor:on === 'hit' ? 'target' : on === 'projectile' ? 'projectile' : asset === 'charge' ? 'handR' : 'caster',
        scale:inferred.size / 2, trim:0, speed:1, offset:[0,0,0], yaw:0, blend:0 } });
  };
  const release = m.notifies.find(n => n.class === 'Commit')?.at ?? 0;
  if (stages.windup !== 'silent') add('prepare','charge',0,release);
  if (stages.release !== 'silent') add('release',inferred.form === 'chain' ? 'slash' : 'ring',release,inferred.life);
  if (stages.travel !== 'silent') add('travel','charge',0,2,'projectile');
  if (stages.pulse !== 'silent') add('pulse','ring',0,inferred.life,'pulse');
  if (stages.contact !== 'silent') add('impact','burst',0,inferred.life,'hit');
  delete m.look;
}

const templates = {
  chain:      {windup:'edge',     release:'cut',     contact:'slash',    residue:'sparks',   size:1.55, life:.22, fragments:4},
  thrust:     {windup:'edge',     release:'thrust',  contact:'pierce',   residue:'sparks',   size:1.95, life:.26, fragments:6},
  crush:      {windup:'compress', release:'stroke',  contact:'fracture', residue:'rubble',   size:3.30, life:.46, fragments:13},
  projectile: {windup:'focus',    release:'launch',  contact:'pierce',   residue:'splinters',size:2.65, life:.34, fragments:9},
  channel:    {windup:'converge', release:'open',    contact:'pulse',    residue:'fade',     size:2.15, life:.30, fragments:4},
  summon:     {windup:'converge', release:'rise',    contact:'bloom',    residue:'fade',     size:2.45, life:.42, fragments:6},
  support:    {windup:'converge', release:'lift',    contact:'bloom',    residue:'motes',    size:2.40, life:.42, fragments:0},
  field:      {windup:'focus',    release:'place',   contact:'fracture', residue:'footprint',size:2.65, life:.42, fragments:8},
  technique:  {windup:'focus',    release:'gesture', contact:'pulse',    residue:'fade',     size:1.70, life:.28, fragments:4},
} as const;
export type TimelineForm=keyof typeof templates;
export function resolveSkillTimeline(def:AbilityDef|null) {
  const effects=def?effectPayloads([...def.effects,...def.channelEffects??[],...def.timedEffects?.map(k=>k.effect)??[]]):[];
  const tags=def?.tags??[];
  const has=(type:string)=>effects.some(e=>e.type===type);
  function form():TimelineForm {
    if(def?.channel)return 'channel';
    if(tags.includes('summon') || has('summon') || has('reinforcements') || def?.vfx?.release==='summonCall')return 'summon';
    if(def?.targeting==='ally'||tags.includes('heal')||(!has('damage')&&(has('shield')||has('cleanse')||has('periodic'))))return 'support';
    if(has('projectile'))return 'projectile';
    if(has('zone')||has('partyZones')||has('hazardPattern')||def?.targeting==='ground')return 'field';
    if(def?.vfx?.release==='thrust')return 'thrust';
    if(tags.includes('heavy')||def?.vfx?.release==='slam'||def?.vfx?.anim==='slam')return 'crush';
    if(tags.includes('basic')||tags.includes('melee')||def?.vfx?.release==='slash_arc')return 'chain';
    return 'technique';
  }
  const key=form(), template=templates[key];
  const ultimate=tags.includes('ultimate')||tags.includes('signature');
  const wash=effects.some(e=>e.type==='zone' && e.wash);
  const hasContact=def?.vfx?.impact!=='none' && (wash||effects.some(e=>['damage','heal','shield','custom','detonate','hazardPattern','groupCheck','partyZones','periodic','fixate','reinforcements','callPack'].includes(e.type)));
  return {...template,form:key,ultimate,size:template.size*(ultimate?1.45:1),
    stages:{
      windup:(def?.castTime??0)>0 && def?.vfx?.cast!=='none'?template.windup:'silent',
      release:def?.vfx?.release==='none'?'silent':template.release,
      travel:has('projectile')?'projectile':'silent',
      field:has('reinforcements')?'marked spawn positions':has('zone')||has('partyZones')||has('hazardPattern')?'zone lifecycle':'silent',
      pulse:def?.channel?'settled channel tick':has('periodic')?'settled periodic tick':
        wash||effects.some(e=>e.type==='zone' && tracksFieldPulse(e))?'settled field tick':'silent',
      contact:hasContact?template.contact:'silent',
      residue:hasContact?template.residue:'silent',
      recovery:(def?.recovery??0)>0?'withdraw':'silent',
      interrupt:def?.interruptible?'collapse':'silent',
    }};
}
