import { pressureHit } from '../core/castResponse';
import { EQUIPPED_SLOTS } from '../core/types';
import { overchargePost, overchargeRadius } from '../data/galePosts';
import { modifiedCast } from '../core/castModifiers';
import type { SlotKey, AbilityState, ReplicatedEntity, WorldView, AbilityDef, EnemyTier, ResolvedShape } from '../core/types';
export const VERBS = [
  'avoid',
  'frontal',
  'tankbuster',
  'spread',
  'stack',
  'soak',
  'interrupt',
  'jump',
  'gap',
  'hide',
  'swap',
  'brace',
  'switch',
] as const;
export type Verb = (typeof VERBS)[number];
export type Severity = 1 | 2 | 3;
export interface VerbMark {
  verb: Verb;
  severity: Severity;
  also?: Verb;
}
// MB-242 join: concrete boss ability ids, shared by the cast, scripted child zones and audio.
const named: Record<string, [Verb, Severity, Verb?]> = {
  'herd.stampede': ['avoid', 3],
  'weather.lightning': ['avoid', 2, 'hide'],
  grassfire: ['avoid', 1],
  rockfall: ['avoid', 2],
  'dross.sweep': ['frontal', 2],
  'dross.anvil': ['tankbuster', 3],
  'dross.spit': ['avoid', 2],
  'dross.heart': ['interrupt', 3],
  'vharn.arc': ['frontal', 2],
  'vharn.brand': ['tankbuster', 3],
  'vharn.lances': ['avoid', 2],
  'vharn.pyre': ['interrupt', 3],
  'vharn.slagfall': ['avoid', 2],
  'abbot.censer': ['frontal', 2],
  'abbot.litany': ['interrupt', 3],
  'ysolde.lash': ['frontal', 2],
  'ysolde.crush': ['tankbuster', 3],
  'ysolde.shards': ['avoid', 2],
  'ysolde.storm': ['avoid', 2],
  'ysolde.hymn': ['interrupt', 3],
  'bellwarden.clapper': ['frontal', 2],
  'bellwarden.peal': ['tankbuster', 3],
  'eclipsed.crescent': ['frontal', 2],
  'eclipsed.verdict': ['tankbuster', 3],
  'eclipsed.litany': ['interrupt', 3],
  'e.acolyte.bolt': ['interrupt', 2],
  'e.cantor.reproach': ['interrupt', 2],
  'e.crusher.quake': ['gap', 2, 'jump'],
  'e.chanter.dirge': ['interrupt', 2, 'brace'],
  'e.bomber.fuse': ['interrupt', 3, 'avoid'],
  'e.crusher.slam': ['frontal', 2],
  'e.templar.arc': ['jump', 2],
  'e.sentinel.sweep': ['jump', 2],
  'affix.groundswell': ['jump', 2],
  'affix.lastgasp': ['avoid', 2],
  'vharn.kindle': ['spread', 2],
  'vharn.burden': ['stack', 3],
  'vharn.turn': ['swap', 2],
  'vharn.ring': ['gap', 3],
  'abbot.bell': ['spread', 2],
  'abbot.undertow': ['jump', 2],
  'ysolde.ripple': ['jump', 2, 'swap'],
  'ysolde.tide': ['gap', 3],
  'ysolde.depths': ['stack', 3],
  'ysolde.mark': ['spread', 2],
  'ysolde.ring': ['gap', 3],
  'bellwarden.toll': ['swap', 2, 'jump'],
  'bellwarden.ropes': ['gap', 2, 'jump'],
  'bellwarden.knell': ['interrupt', 3, 'hide'],
  'eclipsed.wax': ['swap', 2],
  'eclipsed.procession': ['swap', 3],
  'eclipsed.vigil': ['stack', 3],
  'eclipsed.brand': ['spread', 2],
  'eclipsed.dark': ['gap', 3],
  'vharn.searing': ['brace', 1],
  'ysolde.deepcold': ['brace', 1],
  'eclipsed.umbral': ['brace', 1],
};
export function hostileMark(
  id: string,
  def: AbilityDef | undefined,
  shape: ResolvedShape | null,
  tier?: EnemyTier | null,
  lingers = false,
): VerbMark {
  if (pressureHit(def)) return { verb: def?.interruptible ? 'interrupt' : 'brace', severity: 3,
    also: id === 'boss.bellwarden.knell' ? 'hide' : def?.interruptible ? 'brace' : undefined };
  const fixed = named[id.replace(/^boss\./, '')];
  if (fixed) return { verb: fixed[0], severity: fixed[1], also: fixed[2] };
  const tags = def?.tags ?? [];
  const power = Math.max(0, ...(def?.effects ?? []).flatMap((e) => (e.type === 'damage' ? [e.amount.power ?? 0] : [])));
  const severity: Severity =
    tags.includes('signature') || tags.includes('tankbuster') || power >= 3 || /stampede/.test(id)
      ? 3
      : tier === 'boss' || tier === 'miniboss' || tier === 'elite' || lingers || power >= 2
        ? 2
        : 1;
  const verb: Verb = tags.includes('tankbuster')
    ? 'tankbuster'
    : tags.includes('stack')
      ? 'stack'
      : tags.includes('spread')
        ? 'spread'
        : tags.includes('soak')
          ? 'soak'
          : def?.interruptible
            ? 'interrupt'
            : shape?.low
              ? 'jump'
              : shape?.kind === 'ring'
                ? 'gap'
                : shape?.kind === 'cone' && !def?.effects.some((e) => e.type === 'zone')
                  ? 'frontal'
                  : 'avoid';
  return { verb, severity, also: verb === 'interrupt' && shape ? 'avoid' : undefined };
}
export const clarityOf = (s: Severity, p: number, inside: boolean, personal = false): 0 | 1 =>
  s === 3 || personal || (s === 2 && (p >= 0.8 || inside)) ? 0 : 1;
export const VERB_CUE: Record<Verb, string> = {
  avoid: 'warn.windup',
  frontal: 'warn.windup',
  tankbuster: 'warn.buster',
  spread: 'warn.mark.spread',
  stack: 'warn.mark.stack',
  soak: 'warn.mark.stack',
  interrupt: 'warn.interrupt',
  jump: 'warn.low',
  gap: 'warn.windup',
  hide: 'warn.lethal',
  swap: 'warn.windup',
  brace: 'warn.brace',
  switch: 'cue.switch',
};
export const fallbackCue = (key: string) =>
  key === 'warn.interrupt' ? key : key.startsWith('warn.') ? 'warn.windup' : null;
export const verbTile = (v: Verb) => 16 + VERBS.indexOf(v);

/** Transition facts; the HUD and audio can consume them without advancing any simulation timer. */
export function readyEdge(wasCooling: boolean, cooling: boolean, ultimate: boolean, interrupt: boolean) {
  return wasCooling && !cooling && (ultimate || interrupt);
}

export const passiveBrace = (id: string) =>
  id === 'st.boss.vharn.searing' || id === 'st.boss.ysolde.deepcold' || id === 'st.boss.eclipsed.umbral';
/** Match the actual resolved payload, including projectile, zone and dash carriers. */
export function detonates(def: AbilityDef, primers: readonly string[], overchargedPost = false): boolean {
  if (!primers.length) return false;
  const walk = (effects: readonly import('../core/types').EffectDef[] | undefined): boolean =>
    !!effects?.some((e) => {
      if (e.type === 'custom') {
        switch (e.id) {
          case 'dps.discharge':
          case 'mask.bite':
          case 'snare.breath':
          case 'snare.chop':
            return true;
          case 'ash.flare':
            return primers.includes('ignite');
          case 'gale.overcharge':
            return overchargedPost && primers.includes('shock');
        }
      }
      if(e.type==='detonateZone')return walk([overchargedPost?e.burst:e.fallback]);
      if (e.type === 'detonate') return !e.primers || e.primers.some((p) => primers.includes(p));
      if(e.type==='branch')return walk(e.then)||walk(e.otherwise);
      if(e.type==='withStacks')return walk(e.effects)||walk(e.otherwise);
      if(e.type==='damageResponse'||e.type==='chain')return walk(e.effects);
      if(e.type==='selectEnemies')return walk(e.effects)||walk(e.firstEffects);
      return (
        ('onHit' in e && walk(e.onHit)) ||
        ('onTick' in e && walk(e.onTick)) ||
        ('onArrive' in e && walk(e.onArrive)) ||
        ('onExpire' in e && walk(e.onExpire)) ||
        ('onEnd' in e && walk(e.onEnd))
      );
    });
  return walk(def.effects) || walk(def.channelEffects);
}

/** The key requests the equipped chain root; during its combo window the sim executes the next step. */
export function slotAction(p: ReplicatedEntity, key: SlotKey) {
  const root = p.abilities.find(a => a.def.id === p.loadout[key]);
  if (!root || !p.comboNext || p.comboTimer <= 0) return root;
  let next = root.def.comboNext;
  for (let i = 0; next && i < p.abilities.length; i++) {
    const step = p.abilities.find(a => a.def.id === next);
    if (!step || next === p.comboNext) return step ?? root;
    next = step.def.comboNext;
  }
  return root;
}
export function anySlotAction(p: ReplicatedEntity, test: (a: AbilityState) => boolean) {
  return EQUIPPED_SLOTS.some(key => { const a = slotAction(p, key); return !!a && test(a); });
}

/** Shared availability for HUD and world: both consume the caster's resolved cost/extra effects. */
export function detonationReady(
  p: ReplicatedEntity,
  a: AbilityState,
  target: ReplicatedEntity | undefined,
  primers: readonly string[],
  world: WorldView,
) {
  if (
    !target?.alive ||
    target.team === p.team ||
    !p.alive ||
    !primers.length ||
    p.stunned ||
    (p.silenced && !a.def.tags?.includes('basic')) ||
    !a.charges ||
    a.lockout > 0 ||
    p.statuses.some((s) => s.id === 'st.phased')
  )
    return false;
  const busy = p.action;
  if (
    (busy &&
      (busy.phase === 'recovery'
        ? !a.def.cancelsRecovery && !(a.def.id === p.comboNext && busy.t >= 0.5 * busy.duration)
        : !a.def.cancelsWindup)) ||
    (p.dashing && !a.def.cancelsRecovery)
  )
    return false;
  const def = modifiedCast(p, a.def, world, target).def;
  if ((def.cost ?? 0) > p.resource + 1e-9) return false;
  const distance = Math.hypot(p.pos.x - target.pos.x, p.pos.z - target.pos.z);
  if (distance - target.radius > def.range + 1e-6) return false;
  const consume=def.effects.find(e=>e.type==='detonateZone');
  const post=consume || a.def.id==='gale.th.overcharge'?overchargePost(world.zones,p.id,target.pos,consume?.abilities):undefined;
  return detonates(def, primers, !!post && Math.hypot(post.shape.pos.x - target.pos.x, post.shape.pos.z - target.pos.z) <= overchargeRadius(post,consume?.burst.shape.radius)*(1+(p.stats.reach??0)) + target.radius);
}
