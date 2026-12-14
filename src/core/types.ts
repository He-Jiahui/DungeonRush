import type { SURFACE_SKINS, SURFACE_RIMS, SURFACE_OVERLAYS } from '../view/presets';
import type { DamageMod } from './damage';
import type { Msg } from '../i18n/types';
/**
 * DungeonRush — SHARED CONTRACT.
 *
 * Every module (sim, data, ai, run, meta, view, ui, input, audio) codes against these types.
 * Conventions (read once, they matter):
 *  - Gameplay is planar. World positions are Vec2 {x, z} in metres on the XZ plane (three.js Y is up, visual only).
 *  - yaw is radians; the forward direction of yaw is (sin(yaw), cos(yaw)). yaw 0 faces +Z. This equals Object3D.rotation.y.
 *  - Time is seconds. The simulation runs at a fixed step SIM_DT (1/60 s) and is deterministic for a given seed + intents.
 *  - The simulation (src/sim, src/ai, src/run, src/data, src/meta, src/core) NEVER imports three.js or touches the DOM,
 *    so it runs headless under node for tests and bot playthroughs.
 *  - Game state lives in plain objects (Entity, Projectile, Zone, RunState). The view only reads them and consumes SimEvents.
 *  - Ids: abilities/statuses/enemies are namespaced strings ("tank.*", "dps.*", "heal.*", "st.*", "mob.*", "e.*", "boss.*", "dg.*", "affix.*").
 */

export const SIM_DT = 1 / 60;

// ───────────────────────────── basic ─────────────────────────────

export interface Vec2 { x: number; z: number; /** Replicated foot elevation on a native multi-storey map. */ y?:number }

export type Team = 'party' | 'hostile';
export type Role = 'tank' | 'dps' | 'healer';
/**
 * A playable class. Several classes can fill each of the three combat roles.
 * The three founding classes are keyed by their role name ('tank' = Holdfast, 'dps' = Vesperblade,
 * 'healer' = Lumenweaver): that is the key version-1 saves and every role-typed call already use, so a Role is
 * always a valid ClassKey. Later classes have their own key.
 */
export type ClassKey = Role | 'paladin' | 'rogue' | 'mage' | 'ashbinder' | 'snarewright' | 'galecarver' | 'priest' | 'hollowmask' | 'hawkreeve';
export const ROLES: readonly Role[] = ['tank', 'dps', 'healer'];
/** every class, grouped by seat (tank, damage, healer) in hub order */
export const CLASS_KEYS: readonly ClassKey[] = ['tank', 'paladin', 'dps', 'rogue', 'mage', 'ashbinder', 'snarewright', 'galecarver', 'healer', 'priest', 'hollowmask', 'hawkreeve'];
/** the party seat each class fills */
export const CLASS_ROLE: Readonly<Record<ClassKey, Role>> = {
  tank: 'tank', paladin: 'tank', dps: 'dps', rogue: 'dps', mage: 'dps', ashbinder: 'dps', snarewright: 'dps', galecarver: 'dps',
  healer: 'healer', priest: 'healer', hollowmask:'tank', hawkreeve:'dps',
};
export type MainAttr = 'brawn' | 'deftness' | 'acuity';
export const CLASS_APTITUDE: Readonly<Record<ClassKey, {attr: MainAttr; coef: number}>> = {
  tank: {attr:'brawn',coef:345}, paladin: {attr:'brawn',coef:345},
  dps: {attr:'deftness',coef:300}, rogue: {attr:'deftness',coef:300}, snarewright: {attr:'deftness',coef:300},
  mage: {attr:'acuity',coef:300}, ashbinder: {attr:'acuity',coef:300}, galecarver: {attr:'acuity',coef:315},
  healer: {attr:'acuity',coef:330}, priest: {attr:'acuity',coef:330},
  hollowmask: {attr:'brawn',coef:345}, hawkreeve: {attr:'deftness',coef:300},
};
export const isClassKey = (v: unknown): v is ClassKey => typeof v === 'string' && Object.prototype.hasOwnProperty.call(CLASS_ROLE, v);
/** classes that can fill a seat, founding class first */
export const classesForRole = (role: Role): ClassKey[] => CLASS_KEYS.filter((k) => CLASS_ROLE[k] === role).sort((a, b) => (a === role ? -1 : b === role ? 1 : 0));
/** Stable saved seat IDs. The player occupies the seat named for their role (DPS 1 for damage). */
export const PARTY_SEATS = ['tank', 'healer', 'dps', 'dps2', 'dps3'] as const;
export type PartySeat = typeof PARTY_SEATS[number];
export type CompanionPicks = Record<PartySeat, ClassKey>;
export const seatRole = (seat: PartySeat): Role => seat === 'dps2' || seat === 'dps3' ? 'dps' : seat;
export const companionSeats = (playerRole: Role): PartySeat[] => PARTY_SEATS.filter(seat => seat !== playerRole);
export const seatNumber = (seat?: PartySeat): number | undefined => seat === 'dps' ? 1 : seat === 'dps2' ? 2 : seat === 'dps3' ? 3 : undefined;
export type School = 'physical' | 'fire' | 'frost' | 'storm' | 'shadow' | 'holy' | 'nature' | 'arcane';
/** Feedback tier for game feel (hit-stop / shake / particles). See .claude/skills/game-feel. */
export type FeelTier = 'none' | 'small' | 'medium' | 'large';
export type EnemyTier = 'minion' | 'normal' | 'elite' | 'miniboss' | 'boss';

export interface Rng {
  /** uniform [0,1) */
  next(): number;
  /** uniform [a,b) */
  range(a: number, b: number): number;
  /** integer in [a,b] inclusive */
  int(a: number, b: number): number;
  pick<T>(arr: readonly T[]): T;
  chance(p: number): boolean;
  /** derive an independent stream */
  fork(label?: string): Rng;
}

// ───────────────────────────── stats ─────────────────────────────

export interface Stats extends Partial<Record<Exclude<import('../data/gear/attributes').AttrKey,'maxHp'|'maxResource'>,number>> {
  weaponHit: number; mainAttr: number; attrCoef: number; gather: number;
  maxHp: number;
  /** offensive scalar; ability amounts are coefficients of power. Baseline player power is 100. */
  power: number;
  /** fraction of incoming damage removed, 0..0.75 (clamped by the sim) */
  armor: number;
  /** 0.2 = 20% faster casts and cooldown recovery */
  haste: number;
  /** crit chance 0..1 */
  crit: number;
  /** critical damage added to Gather on a critical hit */
  critBonus: number;
  /** metres / second */
  moveSpeed: number;
  /** multiplier on healing done (default 1) */
  healPower: number;
  /** multiplier on all damage dealt (default 1) */
  damageDealtMult: number;
  /** multiplier on all damage taken, applied after armor (default 1) */
  damageTakenMult: number;
  /** multiplier on threat generated (tank ≈ 4, others 1) */
  threatMult: number;
  maxResource: number;
  /** resource per second */
  resourceRegen: number;
  /** stagger threshold. 0 = cannot be staggered. Accumulated stagger decays at 20% of poise per second. */
  poise: number;
}
export type StatKey = keyof Stats;
/** final = (base + Σ add) × Π mul. For statuses the mod applies once per stack. */
export interface StatMod { stat: StatKey; add?: number; mul?: number; override?:number }

/** amount = base + power×casterPower + targetMaxHpPct×target.maxHp + casterMaxHpPct×caster.maxHp + targetMissingHpPct×(target.maxHp−target.hp) */
export interface Scaling {
  /** Coefficient of caster power before school-specific attack bonuses. */
  basePower?:number;
  base?: number;
  power?: number;
  targetMaxHpPct?: number;
  casterMaxHpPct?: number;
  targetMissingHpPct?: number;
}

// ───────────────────────────── shapes & effects (ability DSL) ─────────────────────────────

export type Anchor = 'self' | 'aim' | 'target';
export type Shape = { plane?:'ground' } & (
  /** circle centred on anchor (default 'self') */
  | { kind: 'circle'; radius: number; at?: Anchor }
  /** cone from the caster along the action yaw; arcDeg is the full angle */
  | { kind: 'cone'; range: number; arcDeg: number }
  /** rectangle starting at the caster along the action yaw */
  | { kind: 'line'; length: number; width: number }
  /** ring (donut) centred on anchor */
  | { kind: 'ring'; inner: number; outer: number; at?: Anchor }
  /** exactly the contextual target entity (the resolved ability target, or the hit entity inside onHit/onTick/bonus) */
  | { kind: 'target' });

/** who an effect can touch, relative to the caster's team. Default: 'enemies' for damage/status-debuff/interrupt/taunt/displace/detonate, 'allies' for heal/shield/cleanse/revive. */
export type Affects = 'enemies' | 'allies' | 'self' | 'all';

export interface Selection {mode:'target'|'self'|'ground'|'mouse'|'nearest'|'casting';sample:'start'|'release'|'each';range:number;center:'caster'|'point'}
export interface ScatterEffect extends EffectBase {type:'scatter';followWarning?:boolean;lockBefore?:number;impactFx?:string;residue?:ZoneEffect;count:number;radius:number;spacing:number;perWave:number;interval:number;delay:number;afterCast:boolean;shape:Shape;visual:string;onHit:EffectDef[]}
export interface HitVolumeEffect extends EffectBase {
  type:'hitVolume';duration:number;anchor:'caster'|'aim'|'target';follow:boolean;splitDamage:boolean;
  layers:import('./hitVolume').VolumeLayer[];onHit:(DamageEffect|HealEffect|StatusEffect)[];
}
export interface CameraEffect extends EffectBase {type:'camera';shake:number;zoom:number;offset:[number,number,number];focus:boolean;duration:number}
export interface PresentationEffect extends EffectBase {type:'soundCue'|'hitPause';sound:string;gain:number;duration:number}
interface EffectBase {
  selectAt?:Selection;
  affects?: Affects;
  /** 0..1 roll per application (default 1) */
  chance?: number;
}

export interface DamageEffect extends EffectBase {
  impactField?:'blast';
  type: 'damage';
  /** Added to the power coefficient for each stack captured by withStacks. */
  stackPower?:{perStack:number; minimumPower?:number};
  /** Apply critical potency to the authored power coefficient, separately from the actual critical roll. */
  criticalPower?:boolean;
  /** Hostile cast only: resolves on the warned seats, even through a dodge. */
  unavoidable?: 'marked' | 'party';
  shape: Shape;
  amount: Scaling;
  school?: School;
  /** metres of push away from the caster (direction of the hit); ignored by knockback-immune targets */
  knockback?: number;
  /** stagger (poise damage) added to each target hit */
  stagger?: number;
  feel?: FeelTier;
  maxTargets?: number;
  canCrit?: boolean;
  /** extra threat multiplier on top of stats.threatMult */
  threatMult?: number;
  /** effects run once per entity hit, with that entity as the contextual target */
  onHit?: EffectDef[];
}
export interface HealEffect extends EffectBase {
  type: 'heal';
  shape: Shape;
  amount: Scaling;
  /** Use the caster's base power coefficient without heal attack or cast-potency bonuses. */
  basePowerOnly?:boolean;
  ignoreCastPotency?:boolean;
  canCrit?:boolean;
  /** Excess before target modifiers and crit, capped as a fraction of caster power. */
  excessShield?:{capPower:number; duration:number};
  feel?: FeelTier;
}
export interface ShieldEffect extends EffectBase {
  onEnd?:EffectDef[];
  type: 'shield';
  /** Use the authored amount before cast potency and healing power. */
  fixedAmount?:boolean;
  shape: Shape;
  amount: Scaling;
  duration: number;
}
export interface StatusEffect extends EffectBase {
  /** Apply this status with its own unmodified periodic potency. */
  baseSnapshot?:boolean;
  type: 'status';
  /** default: {kind:'target'} when a contextual target exists, else the caster */
  shape?: Shape;
  status: string;
  duration?: number;
  stacks?: number;
}
/** Place a registered combo primer on the contextual victim with the applier's own status scaling. */
export interface PrimeEffect extends EffectBase {
  type:'prime';
  status:string;
  duration?:number;
}
export interface ScaleThreatEffect extends EffectBase {
  type:'scaleThreat';
  keep:number;
}
/** The new follower inherits the owner, ability id and potency of the command that called it. */
export type FollowerEffect = EffectBase & {type:'followers'; ifEmpty:ZoneEffect} & (
  {order:'attack'} | {order:'extend';seconds:number});
export interface ProjectileEffect extends EffectBase {
  type: 'projectile';
  speed: number;
  range: number;
  radius: number;
  /** extra targets pierced after the first; -1 = infinite */
  pierce?: number;
  /** number of projectiles fanned over spreadDeg (default 1) */
  count?: number;
  spreadDeg?: number;
  /** homing turn rate in rad/s toward the resolved target (0 = straight) */
  homing?: number;
  /** lobbed: ignores entities and walls in flight, lands on the aim point, then runs onExpire there */
  lob?: boolean;
  /** run per entity hit (contextual target = hit entity) */
  onHit?: EffectDef[];
  /** run at the end point (range reached, wall hit, or lob landing); anchors 'aim'/'self' resolve to the end point */
  onExpire?: EffectDef[];
  /** view preset: 'bolt' | 'orb' | 'arrow' | 'wave' | 'shard' | 'bomb' | 'axe' */
  visual?: string;
}
export interface Binding {
  fiend: 'gnawling' | 'coalhound' | 'emberling' | 'swarm' | 'ruinmaw' | 'warden' | 'hawk';
  hold: 'heel' | 'latch' | 'post' | 'guard';
  cap?: number;
}
export interface ZoneEffect extends EffectBase {
  onEnter?:EffectDef[];onLeave?:EffectDef[];
  residue?:ZoneEffect;
  /** Friendly field: remove matching status patterns and spend radius per cleansed bearer. */
  wash?:{patterns:readonly string[]; shrink:number; exhaustedRadius:number};
  /** Play one pulse at this field on ticks that actually heal or cleanse a target. */
  supportPulse?: boolean;
  /** Separate combat-log identity when a warned floor impact follows a targeted hit. */
  impactAbilityId?: string;
  fieldCue?: 'hail'|'boundary'|'wave';
  bound?: Binding;
  /** Authored wave number of a fixed sequence; presentation only, replicated with the zone. */
  presentationWave?: 1|2|3;
  neutralDamage?: number;
  drift?: Vec2;
  type: 'zone';
  at: Anchor;
  /** circle / ring are centred on the zone; cone / line start at the zone position along the action yaw */
  shape: Shape;
  /** arming time shown as a ground telegraph before the first tick */
  delay?: number;
  soloDelay?: number;
  /** lifetime after arming. 0 = one burst when the delay ends */
  duration: number;
  /** seconds between ticks while active (default 0.5) */
  interval?: number;
  /** run on each tick per affected entity inside (contextual target = that entity) */
  onTick: EffectDef[];
  /** zone follows this entity */
  follow?: 'caster' | 'target';
  /** Seek the edge of the owner's hostile target or trail beside the owner, in metres per second. */
  followSpeed?: number;
  oncePerTarget?:boolean;
  /** view preset: 'fire_pool' | 'frost_field' | 'heal_circle' | 'void_pool' | 'storm' | 'rune' | 'quake' | 'poison' | 'holy_ground' */
  visual?: string;
  /**
   * A trap: once armed, the zone waits (up to its duration, which must be > 0) without ticking until a living entity
   * hostile to the zone's team is inside its shape, then runs onTick exactly once on everything inside and ends
   * (Zone.triggered is set). A trap whose duration runs out unsprung ends without ticking. interval is ignored.
   */
  trap?: boolean;
}
export interface DashEffect extends EffectBase {
  requireTarget?:boolean;
  arcHeight?:number;
  type: 'dash';
  distance: number;
  /** seconds the dash takes */
  duration: number;
  /** 'aim' = action yaw; 'move' = current move intent (falls back to aim); 'back' = away from aim; 'toTarget' = stop in melee range of the target */
  direction?: 'aim' | 'move' | 'back' | 'toTarget' | 'toAimPoint';
  /** invulnerable while dashing */
  iframes?: boolean;
  /** pass through entities (walls always block) */
  through?: boolean;
  /** run when the dash ends (anchored on the caster's new position) */
  onArrive?: EffectDef[];
}
export interface DisplaceEffect extends EffectBase {
  type: 'displace';
  shape: Shape;
  mode: 'pull' | 'push';
  distance: number;
}
export interface TauntEffect extends EffectBase {
  type: 'taunt';
  shape: Shape;
  duration: number;
}
export interface InterruptEffect extends EffectBase {
  type: 'interrupt';
  shape: Shape;
  /** seconds the interrupted ability stays locked (default 3) */
  lockout?: number;
}
export interface ResourceEffect extends EffectBase {
  type: 'resource';
  reportGain?:boolean;
  /** added to the caster's resource (may be negative) */
  amount: number;
}
export type CircleDamage=DamageEffect & {shape:Extract<Shape,{kind:'circle'}>};
export interface DetonateZoneEffect extends EffectBase {
  type:'detonateZone';abilities:string[];burst:CircleDamage;fallback:CircleDamage;
}
export interface DistractionEffect extends EffectBase {
  type:'distract';radius:number;status:string;keepThreat:number;exemptRole:Role;
}
export interface CountEnemiesEffect extends EffectBase {
  type:'countEnemies';shape:Shape;status:string;cap:number;
}
export interface RaiseThreatEffect extends EffectBase {
  type:'raiseThreat';shape:Shape;amount:number;
}
export interface PoiseStrikeEffect extends EffectBase {
  type:'poiseStrike';damage:number;stagger:number;canCrit?:boolean;sourceOnly?:boolean;
}
export interface ReturnStrikeEffect extends EffectBase {
  type:'returnStrike';delay:number;width:number;amount:Scaling;
}
export interface RearmTrapsEffect extends EffectBase {
  type:'rearmTraps';window:number;fallbackStatus:string;
}
export interface AdvanceComboEffect extends EffectBase {
  type:'advanceCombo';links:number;window:number;
}
export interface RestoreChargesEffect extends EffectBase {
  type: 'restoreCharges';
  ability: string;
  charges: number | 'all';
}
export interface CleanseEffect extends EffectBase {
  kind?: 'buff' | 'debuff';
  type: 'cleanse';
  shape: Shape;
  /** number of dispellable debuffs removed per target (default 1) */
  count?: number;
  /** Heal the cleansed target once, scaled by the number of statuses removed. */
  healPerStatus?: Scaling;
}
/**
 * Skill combo: for every entity in shape that carries a primer status (StatusDef.primer),
 * consume the primer and run bonus effects with that entity as contextual target. Emits a 'combo' event.
 */
export interface DetonateEffect extends EffectBase {
  type: 'detonate';
  returnTrail?:boolean;
  shape: Shape;
  /** primer kinds accepted (StatusDef.primer values). Omit = any primer. */
  primers?: string[];
  bonus: EffectDef[];
  /** resource refunded to the caster per detonation */
  refund?: number;
}
export interface CallPackEffect extends EffectBase {
  type:'callPack'; range:number; fallbackStatus:string;
}
export interface ReinforcementsEffect extends EffectBase {
  type:'reinforcements'; delay:number; radius:number; markerRadius:number; defaultCount:number;
}
export interface SummonWarning {
  abilityId:string; points:Vec2[]; radius:number; start:number; until:number;
}
export interface SummonEffect extends EffectBase {
  type: 'summon';
  team?:'caster'|'opponent';
  lifetime?:number|null;
  enemyId: string;
  count: number;
  at?: Anchor;
  /** scatter radius around the anchor (default 2) */
  radius?: number;
}
export interface ReviveEffect extends EffectBase {
  type: 'revive';
  shape: Shape;
  hpPct: number;
}
/** escape hatch: calls a function registered with registerCustomEffect(id, fn) */
export interface CustomEffect extends EffectBase {
  type: 'custom';
  id: string;
  params?: Record<string, number | string | boolean>;
}

export interface GroupCheckEffect extends EffectBase {
  type: 'groupCheck';
  radius: number;
  seats: number;
  failurePower: number;
}
export interface FixateEffect extends EffectBase {
  type:'fixate';
  duration:number;
  excludeRole:Role;
}
/** Build the casting specialization's own status-backed gauge. */
export interface GaugeEffect extends EffectBase {
  type: 'gauge';
  spec: string;
  status: string;
  stacks?: number;
  bonusTag?: string;
  atStacks?: {count:number; status:string};
}
/** Re-evaluate source marks and current health when the parent hit actually settles. */
export interface SelectPartyEffect extends EffectBase {
  type:'selectParty';
  candidates?:'party'|'allies';
  select:
    | {kind:'linked';status:string;orRange?:number}
    | {kind:'lowestHealth';range:number;from?:'origin';includeRadius?:boolean;injuredOnly?:boolean;
       withoutStatus?:string;extraTargetTag?:string;extraIfBoundTo?:string}
    | {kind:'nearestOther'}
    | {kind:'behindCaster';range:number}
    | {kind:'casterAndTarget'}
    | {kind:'nearby';range:number;from:'origin'|{ownedZone:string};excludeTarget?:boolean};
  requireCasterStatus?:string;
  effects:EffectDef[];
}
export interface SelectEnemiesEffect extends EffectBase {
  type:'selectEnemies';
  select:
    | {kind:'nearestHostile'}
    | {kind:'attackingTarget'}
    | {kind:'markedHostiles'; status:string; range:number}
    | {kind:'preferredTarget'; range:number}
    | {kind:'nearestFirst'; shape:Shape};
  effects:EffectDef[];
  /** Replace the first recipient's payload when the leading impact is stronger. */
  firstEffects?:EffectDef[];
  refund?:number;
}
export interface PulseWaveEffect extends EffectBase {type:'pulseWave';at:Anchor;radius:number;speed:number;style:'mend'|'radiance';affects:Affects;effects:EffectDef[]}
export interface ChainEffect extends EffectBase {
  style?:'lightning'|'prism'|'mend'|'ricochet';hopTime?:number;falloff?:number;
  type:'chain';
  /** A split fixes its recipients at release. A bounce selects its next hop after each impact. */
  anchor:'first'|'previous';
  includeFirst:boolean;
  count:number;
  range:number;
  candidates:'hostiles'|'enemies'|'allies';
  effects:EffectDef[];
}
/** Count confirmed hits on this target separately for each caster. A gap starts a new sequence. */
export interface ConsecutiveHitsEffect extends EffectBase {
  type:'consecutiveHits';
  count:number;
  maxGap:number;
  status:string;
}
/** Capture the subject's stacks once, including when the first blow kills the target. */
export interface WithStacksEffect extends EffectBase {
  type:'withStacks';
  snapshot?:'save'|'read';
  potency?:{perStack:number; replace?:boolean};
  otherwise?:EffectDef[];
  subject?:'caster'|'target';
  status:string;
  minimum?:number;
  consume?:'before'|'after';
  effects:EffectDef[];
}
export interface ExtendStatusEffect extends EffectBase {
  type:'extendStatus';
  statuses:string[];
  seconds:number;
  byCaster?:boolean;
  capAtDuration?:boolean;
}
export interface SpreadStatusEffect extends EffectBase {
  type:'spreadStatus';
  status:string;
  range:number;
  stacks?:number|'captured';
  nearest?:number;
  /** Apply to the primary every time. Only a refresh of the caster's own status spreads. */
  onRefresh?:boolean;
}
export type EffectCondition =
  | { kind:'status'; status:string; byCaster?:boolean }
  | { kind:'behind'; maximumDot:number }
  | { kind:'tier'; tiers:EnemyTier[] }
  | { kind:'healthBelow'; fraction:number }
  | { kind:'flag'; flag:'rooted'|'stunned'|'knockbackImmune' }
  | { kind:'casting' }
  | { kind:'recipient'; is:'caster'|'otherLiving' }
  | { kind:'any'; conditions:EffectCondition[] };
export interface BranchEffect extends EffectBase {
  /** In a field, evaluate separately for each occupant. */
  shape?:{kind:'target'};
  type:'branch';
  subject:'caster'|'target';
  condition:EffectCondition;
  then:EffectDef[];
  otherwise?:EffectDef[];
}
export type HazardPattern =
  | { kind:'alternatingRings'; hazard:string; bands:number; counter:string; repeatFromPhase:number }
  | { kind:'parallelLanes'; hazard:string; anchorProp:PropDef['kind']; gap:number; repeatFromPhase:number }
  | { kind:'oppositeHalves'; hazard:string }
  | { kind:'marchingBands'; hazard:string; interval:number }
  | { kind:'mark'; hazard:string; count:number; status:string }
  | { kind:'rain'; impact:string; pool:string; extra:number; extraFromPhase?:number }
  | { kind:'lanes'; hazard:string; fan:{fromPhase:number; count:number; keepParty:boolean} }
  | { kind:'rotation'; hazard:string; steps:number; degrees:number; interval:number }
  | { kind:'bands'; hazards:readonly string[] }
  | { kind:'crossing'; hazard:string; gap:number; interval:number };
export interface HazardPatternEffect extends EffectBase {
  type:'hazardPattern';
  pattern:HazardPattern;
}
export type RepositionEffect = EffectBase & (
  {type:'reposition'; placement:'behindTarget'; gap:number} |
  {type:'reposition'; placement:'throwBehindCaster'; distance:number}
);
/** Spend whole units after the upfront cast cost and scale the remaining release against its chosen victim. */
export interface NotchFinisherEffect extends EffectBase {
  type:'notchFinisher'; unit:number; limit:number; reach:number; arcDeg:number;
  stackBonus:{status:string; perStack:number};
  opening:{veil:string; rearDot:number; bonus:number; doubleBonusTag:string};
  fullRefund:{tag:string; units:number};
  record:string;
}
export interface DamageResponseEffect extends EffectBase {
  type:'damageResponse';
  effects:EffectDef[];
  response:{kind:'resourceOnCrit';amount:number}|{kind:'drain';fraction:number};
}
export interface CoverEffect extends EffectBase {
  type:'grantCover';
  status:string;
}
export interface PartyZonesEffect extends EffectBase {
  type: 'partyZones';
  scatter: number;
  zone: ZoneEffect;
}
/** Independent ticks after release. A stack bonus is captured once; eligibility is checked at each tick. */
export interface PeriodicEffect extends EffectBase {
  type: 'periodic';
  interval: number;
  count: number;
  require?: {kind:'shielded'} | {kind:'linkedTarget';status:string;range:number} |
    {kind:'markedEnemy';statuses:readonly string[]};
  tick: HealEffect | CleanseEffect | {
    type:'selfHot';
    maxHpPct:number;
    perStack?:{status:string;maxHpPct:number;minimum?:number};
  };
  consume?: readonly string[];
}
export type EffectDef =
  | HitVolumeEffect | PulseWaveEffect | ScatterEffect | CameraEffect | PresentationEffect | DamageEffect | HealEffect | ShieldEffect | StatusEffect | ProjectileEffect | ZoneEffect | DashEffect | CoverEffect | SelectEnemiesEffect
  | DisplaceEffect | TauntEffect | InterruptEffect | ResourceEffect | RestoreChargesEffect | CleanseEffect | DetonateEffect
  | SummonEffect | ReviveEffect | CustomEffect | GroupCheckEffect | PartyZonesEffect | GaugeEffect | HazardPatternEffect | SelectPartyEffect | ChainEffect | BranchEffect | PrimeEffect | ScaleThreatEffect | FollowerEffect | PeriodicEffect | WithStacksEffect | ConsecutiveHitsEffect | ExtendStatusEffect | SpreadStatusEffect | FixateEffect | RepositionEffect | DetonateZoneEffect | DistractionEffect | CountEnemiesEffect | RaiseThreatEffect | PoiseStrikeEffect | ReturnStrikeEffect | RearmTrapsEffect | AdvanceComboEffect | NotchFinisherEffect | DamageResponseEffect | (EffectBase & {type:'payHealth'; fraction:number; floor:number}) | CallPackEffect | ReinforcementsEffect | (EffectBase & {type:'consumeCaster'});

/** context an effect list runs in */
export interface EffectCtx {
  capturedStacks?:number;
  /** Travel direction at contact for a moving projectile. */
  incomingYaw?: number;
  contact?: Vec2;
  boundBite?: boolean;
  zoneTick?:boolean; detonation?:boolean;
  /** Origin for periodic and expiry effects; ledger-only. */
  statusId?: string;
  caster: Entity;
  /** ability the effects came from (for events / meters), if any */
  abilityId?: string;
  /** origin position for 'self'-anchored shapes (caster position unless overridden, e.g. projectile end point) */
  origin: Vec2;
  /** direction for cone / line shapes */
  yaw: number;
  /** ground point for 'aim' anchors */
  aimPoint: Vec2;
  /** contextual target entity (resolved ability target or the hit entity) */
  target: Entity | null;
  /** multiplier applied to damage/heal amounts (talents, channel ramp, etc.). default 1 */
  amountMult?: number;
}
export type CustomEffectFn = ((world: IWorld, ctx: EffectCtx, params: Record<string, number | string | boolean>) => void) & {
  /** Declarative payload for UI composition and cast assist. */
  readonly delivery?: {
    readonly effects?: readonly EffectDef[];
    /** Status this scripted control can actually apply to this candidate at aim time. */
    readonly controlStatus?: (source: ReplicatedEntity, target: ReplicatedEntity) => string | undefined;
    readonly pulses?: {kind: 'heal' | 'cleanse'; count: number; interval: number};
  };
};

// ───────────────────────────── abilities ─────────────────────────────

/** Presentation hints. All optional — the view derives sensible defaults from school + shape. */
export interface VfxSpec {
  sig?: Partial<import('../data/sigForms').VfxSignature>;
  /** during wind-up: 'charge_glow' | 'ground_rune' | 'weapon_glow' | 'none' */
  cast?: string;
  /** at release: 'slash_arc' | 'thrust' | 'slam' | 'spin' | 'shockwave' | 'nova' | 'beam' | 'heal_burst' | 'buff_aura' | 'roar' | 'blink' | 'none' */
  release?: string;
  /** on each entity hit: 'spark' | 'burst' | 'fire' | 'frost' | 'shadow' | 'holy' | 'storm' | 'nature' | 'heal' */
  impact?: string;
  /** 0xRRGGBB tint override */
  color?: number;
  /** procedural animation clip on the caster: 'swing_r' | 'swing_l' | 'overhead' | 'thrust' | 'spin' | 'cast_fwd' | 'cast_up' | 'slam' | 'shield_bash' | 'roar' | 'shoot' | 'channel' */
  anim?: string;
}

export type UseTargeting =
  /** no aim needed (self buffs, novas) */
  | 'none'
  /** uses the aim yaw (melee swings, skillshots, dashes) */
  | 'direction'
  /** needs a hostile target: Intent.targetId, else auto-acquired (nearest hostile within range and ±60° of aim yaw, else nearest within range) */
  | 'enemy'
  /** needs an ally: Intent.targetId if it is an ally in range, else smart-picked (lowest hp% living ally in range, including self; direct player shields account for incoming marks) */
  | 'ally'
  /** uses the aim point, clamped to range and to the nearest walkable position */
  | 'ground';

/** Presentation only: these jobs are independent of AI, audio and combo classification. */
export const HUD_ROLE_TAGS = [
  'damage_reduction', 'group_damage_reduction', 'mobility', 'shield', 'group_shield',
  'group_taunt', 'taunt', 'aoe_damage', 'single_damage', 'group_heal',
  'single_heal', 'silence', 'crowd_control', 'summon', 'revive',
  'interrupt', 'cleanse','empower','charge','channel',
] as const;
export type HudRoleTag = typeof HUD_ROLE_TAGS[number];

export interface AbilityDef {
  /** Non-enumerable host program. Summaries alone travel with the replicated ability kit. */
  readonly montage?: import('../montage/compile').Program;
  display?:{name?:string;description?:string;iconAsset?:string};
  powerEnvelope?:import('../objects/curve').CurveKey[];
  timingWindows?: import('../timeline/axis').TimingWindow[];
  flows?:import('../timeline/flows').SkillFlow[];
  timedEffects?: import('../timeline/axis').BattleKey[];
  /** Weapon clip and simulated action windows for playable class skills. */
  motion?: import('./weaponAction').WeaponAction;
  pattern?: string;
  severity?: import('../mechanics/library').Severity;
  circuit?:{radius:number;maxTargets:number};
  /** Required on player skills; enemy abilities do not appear on the action bar. */
  hudTags?: readonly HudRoleTag[];
  id: string;
  name: string;
  description: string;
  /** a single emoji or 1–2 glyphs used on the action bar */
  icon?: string;
  school?: School;
  /** seconds (scaled by haste: effective = cooldown / (1 + haste)) */
  cooldown: number;
  /** max charges (default 1); each charge recovers one cooldown at a time */
  charges?: number;
  /** resource spent on use */
  cost?: number;
  /** resource gained on release */
  gain?: number;
  /** wind-up before release, seconds (haste-scaled). 0 = instant. During wind-up the telegraph is visible. */
  castTime: number;
  /** after release: effects in channelEffects run every interval for duration */
  channel?: { duration: number; interval: number };
  /** lock-out after release (or after the channel) before the entity can act again */
  recovery: number;
  /** movement speed multiplier while winding up / channelling (default 1 for party, 0 for hostiles) */
  moveMult?: number;
  /** if true the action yaw / aim point keep tracking the target until 0.2 s before release; otherwise they lock at start */
  tracking?: boolean;
  /** can be cancelled by an 'interrupt' effect or a stagger while winding up / channelling (default false) */
  interruptible?: boolean;
  /** max distance to target / aim point; also what the AI uses to decide it is in range */
  range: number;
  targeting: UseTargeting;
  /** ground telegraph shown during wind-up. 'auto' (default when castTime > 0 on hostiles) derives it from the first damaging effect. */
  telegraph?: Shape | 'auto' | 'none';
  /** run once at release */
  effects: EffectDef[];
  /** run on every channel tick */
  channelEffects?: EffectDef[];
  /** free-form: 'basic' | 'heavy' | 'mobility' | 'dodge' | 'defensive' | 'interrupt' | 'taunt' | 'heal' | 'primer' | 'detonator' | 'ultimate' | 'aoe' | 'ranged' | 'melee' | 'summon' ... */
  tags?: string[];
  vfx?: VfxSpec;
  /** audio preset key (optional; audio derives defaults from school/tags) */
  sfx?: string;
  /** basic-attack chains: id of the next step if used again within comboWindow seconds after this step's release */
  comboNext?: string;
  comboWindow?: number;
  /** may be used while another action is in recovery (cancels the recovery). Dodges set this. */
  cancelsRecovery?: boolean;
  /** may be used while winding up another ability (cancels it) — dodges only */
  cancelsWindup?: boolean;
  /** heaviest feel tier of this ability (used for the release, independent of per-hit feel) */
  feel?: FeelTier;
}

/** runtime per-entity ability state */
export interface AbilityState {
  /** resolved def (talent modifiers already applied; never mutate the registry def) */
  def: AbilityDef;
  /** seconds until the next charge is ready (0 when at max charges) */
  cooldownLeft: number;
  charges: number;
  /** seconds this ability is locked by an interrupt */
  lockout: number;
}

export type ActionPhase = 'windup' | 'channel' | 'recovery';
export interface ActionState {
  section: number;
  /** Blend from the preceding graph pose for this many seconds. */
  blendSeconds?:number;
  calledPackMember?:number|null;
  /** Host-assigned identity, stable from windup through any lingering payload. */
  castId?: number;
  pulseIndex?: number;
  abilityId: string;
  phase: ActionPhase;
  /** seconds elapsed in this phase */
  t: number;
  /** total seconds of this phase */
  duration: number;
  yaw: number;
  aimPoint: Vec2;
  targetId: number | null;
  /** Seats warned when a guaranteed hit began. A late arrival never inherits that hit. */
  warnedIds?: number[];
  /** time until next channel tick */
  tickLeft: number;
  /** telegraph resolved in world space (null when none) */
  telegraph: ResolvedShape | null;
}

/** a shape pinned in world space (for telegraph decals and hit tests) */
export interface ResolvedShape {
  low?:boolean;
  kind: 'circle' | 'cone' | 'line' | 'ring';
  pos: Vec2;
  yaw: number;
  radius?: number;
  inner?: number;
  outer?: number;
  range?: number;
  arcDeg?: number;
  length?: number;
  width?: number;
}

// ───────────────────────────── statuses ─────────────────────────────

export interface StatusDef {
  authoredModifiers?:import('../objects/statusAsset').StatusModifier[];
  tickRefresh?:boolean;
  aura?:boolean;
  auraRadius?:number;
  auraTeam?:'allies'|'enemies';
  grantCue?:'bloom'|'vow';
  guardSurface?:'front'|'covered'|'sanctuary';
  pattern?: string;
  surface?: (typeof SURFACE_OVERLAYS)[number];
  surfaceBy?: 'stacks';
  onMaxStacks?: string;
  onApply?:EffectDef[];
  decayOne?:boolean;
  stationaryStacks?:{status:string;interval:number};
  projectileModifier?:{pierce?:number;homing?:number;onHit?:EffectDef[]};
  sustainPeriodic?:{status:string;potency:number};
  schoolVulnerability?:{school:School;multiplier:number};
  periodicHeal?:{radius:number;pct:number};
  timerRate?:{bound?:true;status?:string;zone?:string;mult:number};
  knockbackImmune?:boolean;blockDebuffs?:boolean;breakOnDamage?:boolean;endOnMove?:boolean;endOnDodge?:boolean;endOnJump?:boolean;frontReduction?:number;
  /** Apply to the next direct hit landed by the holder. One stack is spent per hit. */
  nextHit?: { multiplier?: number; effects?: EffectDef[] };
  /** Damage bonus for the applier against this marked target with a listed finisher. */
  finisherBonus?: { abilities: readonly string[]; multiplier: number };
  onStruck?:EffectDef[];
  onAvoid?:EffectDef[];
  threshold?:{below:number;effects:EffectDef[]};
  onHolderDeath?:EffectDef[];
  castModifier?:{targetInOwnedZone?:string;moveMult?:number;requiresWindup?:boolean;echo?:number;ability?:string;tag?:string;cost?:number;castTime?:number;cooldown?:number;potency?:number;gain?:number;extra?:EffectDef[];consume?:boolean;nextStep?:string};
  redirect?:{pct:number};
  /** The bearer receives this share of the applier's effective damage/healing to other targets. */
  convert?:{event:'damage'|'heal';pct:number};
  damageMods?: DamageMod[];
  takenMods?: DamageMod[];
  id: string;
  name: string;
  description: string;
  icon?: string;
  kind: 'buff' | 'debuff';
  /** default duration in seconds (Infinity allowed for auras) */
  duration: number;
  maxStacks?: number;
  refresh?: 'replace' | 'extend' | 'keep';
  mods?: StatMod[];
  /** periodic damage to the holder; amount scales from the applier's stats */
  dot?: { interval: number; amount: Scaling; school?: School };
  /** periodic heal on the holder */
  hot?: { interval: number; amount: Scaling };
  stun?: boolean;
  root?: boolean;
  silence?: boolean;
  /** immune to damage and hostile statuses */
  invulnerable?: boolean;
  /** Attacks whose immunity is earned by taking cover at release. */
  coverFrom?:string;
  /** movement slow 0..1 (strongest wins) */
  slow?: number;
  /** combo primer kind, e.g. 'sunder' | 'ignite' | 'chill' | 'mark' | 'shock'. Detonate effects consume it. */
  primer?: string;
  /** can be removed by cleanse effects (debuffs) */
  dispellable?: boolean;
  /** forces the holder to target the applier (set by taunt effects; the sim handles it) */
  taunt?: boolean;
  /** effects run on the holder when the status expires naturally (caster = applier if alive, else holder) */
  onExpire?: EffectDef[];
  /** view preset for an attached aura: 'burn' | 'chill' | 'shock' | 'mark' | 'shield' | 'regen' | 'enrage' | 'stun' | 'ward' | 'bleed' | 'poison' */
  vfx?: string;
  tags?: string[];
}
export interface StatusInstance {
  modifierTimers?:number[];
  gearSource?:'set'|'special';gearMods?:StatMod[];
  /** End of the stagger-earned portion of a Bared window, in simulation time. */
  breakUntil?: number;
  id: string;
  /** entity id of the applier (null = environment) */
  srcId: number | null;
  timeLeft: number;
  duration: number;
  stacks: number;
  /** time until next dot/hot tick */
  tickLeft: number;
}

// ───────────────────────────── entities ─────────────────────────────

export interface SurfaceDef {
  skin?: (typeof SURFACE_SKINS)[number];
  rim?: (typeof SURFACE_RIMS)[number];
  stone?: 'basalt' | 'marble' | 'ashlar';   // default chosen from the creature's dungeon tag
  tideline?: number;                        // metres above the floor at scale 1; wet and dark below
  seams?: number;                           // 0..1 glowing-crack strength at rest
}
export interface VisualDef {
  surface?: SurfaceDef;
  /** procedural model family */
  archetype: 'humanoid' | 'beast' | 'floater' | 'golem' | 'serpent' | 'swarm';
  build?: 'slim' | 'medium' | 'heavy' | 'huge';
  /** uniform scale (1 = human sized, ~1.8 m tall) */
  scale?: number;
  /** 0xRRGGBB */
  primary: number;
  secondary: number;
  glow?: number;
  weapon?: 'sword' | 'greatsword' | 'axe' | 'hammer' | 'staff' | 'bow' | 'daggers' | 'shield_sword' | 'shield_mace' | 'claws' | 'orb' | 'none'
    | 'wand' | 'tome' | 'shortswords' | 'shield_hammer' | 'censer' | 'halberd' | 'scythe' | 'carved_staff';
  headgear?: 'helm' | 'hood' | 'horns' | 'crown' | 'mask' | 'none' | 'hat' | 'mitre' | 'cowl' | 'winged_helm' | 'circlet' | 'horned_hood' | 'antler_circlet';
  /** extra flair the view may honour: 'cape' | 'pauldrons' | 'halo' | 'embers' | 'frost' | 'tendrils' | 'crystals' | 'robe' | 'tabard' | 'scarf' | 'wings' | 'lantern' | 'quiver' | 'cloak' | 'fetishes' | 'mantle' */
  extras?: string[];
}

export type HeritageSlot = 'basic' | 'heavy' | 'a1' | 'a2' | 'a3' | 'ult' | 'dodge';
export type SlotKey = HeritageSlot | 'a4';
export const EQUIPPED_SLOTS: readonly SlotKey[] = ['basic','heavy','a1','a2','a3','a4','ult','dodge'];
export const SLOT_KEYS: readonly HeritageSlot[] = ['basic', 'heavy', 'a1', 'a2', 'a3', 'ult', 'dodge'];

/** what an entity wants to do this tick — written by input (player) or a Brain (AI), consumed by the sim */
export interface Intent {
  /** Continuous input in EQUIPPED_SLOTS order; absence means no held buttons. */
  held?: number;
  cursorPoint?:Vec2;
  /** Mouse-confirmed skills and gamepad ground casts retain their point in the input buffer. */
  placements?: { abilityId: string; point: Vec2 }[];
  interact?: boolean;
  jump?:boolean;
  /** world-space move direction, length 0..1 */
  move: Vec2;
  /** Body heading for keyboard turns, independent of movement and skill aim. */
  facingYaw?: number;
  /** where the entity is aiming (attack direction) */
  aimYaw: number;
  /** ground point being aimed at (ground-targeted abilities); null = derive from aimYaw at ability range */
  aimPoint: Vec2 | null;
  /** explicit target entity for 'enemy' / 'ally' abilities; null = auto-acquire */
  targetId: number | null;
  /**
   * ability ids requested this tick. The sim buffers each request for INPUT_BUFFER seconds and fires it as soon as legal.
   * Requesting the first id of a basic chain while a chain is in progress advances the chain automatically.
   */
  use: string[];
}
export const INPUT_BUFFER = 0.25;

export interface Brain {
  /** called once per sim tick before intents are applied. Write self.intent and/or call world.tryUseAbility. */
  update(self: Entity, world: IWorld, dt: number): void;
  /** optional: observe sim events of the tick that just finished */
  onEvent?(self: Entity, ev: SimEvent, world: IWorld): void;
}
export type BrainFactory = (self: Entity, world: IWorld, params: Record<string, number | string | boolean>) => Brain;

export interface Entity {
  level?:number;
  flowHint?:{id:string;until:number};
  summonWarnings?:SummonWarning[];
  fixation?:{targetId:number; until:number; abilityId:string; castId?:number}|null;
  gearBuild?:import('../data/gear/build').PowerBuild;
  traits?: CreatureTrait[];
  stance?: 'wander' | 'hold' | 'dormant';
  faded?: boolean;
  air?:number;
  specId?: string;
  damageMods?: DamageMod[];
  partySeat?: PartySeat;
  companionOrdinal?: number;
  id: number;
  kind: 'player' | 'companion' | 'enemy';
  team: Team;
  /** ClassDef.id for party members, EnemyDef.id for enemies */
  defId: string;
  /** party members: the class they play (absent on hostiles and on hand-built test entities) */
  classKey?: ClassKey;
  name: string;
  role: Role | null;
  tier: EnemyTier | null;

  pos: Vec2;
  /** actual velocity over the last step (for animation) */
  vel: Vec2;
  /** facing */
  yaw: number;
  radius: number;

  hp: number;
  /** total absorb remaining */
  shield: number;
  resource: number;
  baseStats: Stats;
  /** baseStats with status mods applied (recomputed by the sim whenever statuses change) */
  stats: Stats;

  alive: boolean;
  /** party members only: dead but revivable */
  downed: boolean;

  abilities: AbilityState[];
  /** party members: slot → ability id */
  loadout: Partial<Record<SlotKey, string>>;
  action: ActionState | null;
  /** id of the next chain step that a 'basic' request will resolve to, or null */
  comboNext: string | null;
  comboTimer: number;

  statuses: StatusInstance[];
  /** derived each tick from statuses / dash state */
  bared: boolean;
  stunned: boolean;
  rooted: boolean;
  silenced: boolean;
  invulnerable: boolean;
  /** currently being moved by a dash effect */
  dashing: boolean;

  intent: Intent;
  brain: Brain | null;

  /** hostiles: threat per party entity id */
  threat: Record<number, number>;
  inCombat: boolean;
  /** hostiles in the same pack aggro together */
  packId: number | null;
  /** where a hostile returns to when it resets */
  homePos: Vec2;
  aggroRadius: number;
  /** current attack / heal focus (brains and player soft-lock write this) */
  targetId: number | null;

  /** accumulated stagger */
  stagger: number;
  knockbackImmune: boolean;

  /** enemy-forces value awarded when this hostile dies */
  forces: number;
  visual: VisualDef;
  /** e.g. 'boss', 'summon', 'affix:volatile' */
  tags: string[];
  /** run meters */
  meters: { damageDone: number; healingDone: number; damageTaken: number; kills: number; deaths: number; interrupts: number; combos: number };
  spawnTime: number;
  deathTime: number | null;
  /** scratch space for brains / scripts (not interpreted by the sim) */
  custom: Record<string, unknown>;
}

export type CreatureKind = 'humanoid' | 'beast' | 'vermin' | 'undead' | 'elemental' | 'construct'
                  | 'fiend' | 'celestial' | 'plant' | 'aquatic';
export type CreatureRole = 'frontliner' | 'bulwark' | 'shooter' | 'caster' | 'controller' | 'summoner' | 'caller'
                  | 'skirmisher' | 'swarm' | 'bomber' | 'drifter' | 'brute' | 'guardian' | 'charger' | 'warcaster';
export type CreatureTrait = 'dormant' | 'hold' | 'patrol' | 'ambush' | 'caller' | 'summoner' | 'phase' | 'reassemble'
                   | 'bond' | 'aura' | 'split' | 'rooted' | 'flee' | 'herd';

export interface EnemyDef {
  patterns?: string[];
  kind?: CreatureKind;
  faction?: string;
  family?: string;
  role?: CreatureRole;
  traits?: CreatureTrait[];
  description?: string;
  id: string;
  name: string;
  tier: EnemyTier;
  /** depth-1, 3-player baseline. Missing keys default to: armor 0, haste 0, crit 0.05, critBonus 0, moveSpeed 4, mults 1, resource 0. */
  stats: Partial<Stats> & { maxHp: number; power: number };
  radius: number;
  /** ability ids (must be registered) */
  abilities: string[];
  /** brain id registered with registerBrain */
  brain: string;
  brainParams?: Record<string, number | string | boolean>;
  /** enemy-forces value */
  forces: number;
  aggroRadius: number;
  knockbackImmune?: boolean;
  visual: VisualDef;
  tags?: string[];
  /** statuses applied on spawn */
  spawnStatuses?: string[];
}

export interface SpawnOpts {
  reinforcementAbility?:string;
  summonTeam?:Team;
  /** Native cards equipped for this encounter. Omitted on a full founding kit. */
  nativeAbilities?: string[];
  abilities?: string[];
  yaw?: number;
  packId?: number | null;
  /** multipliers from depth / party scaling / affixes */
  hpMult?: number;
  dmgMult?: number;
  inCombat?: boolean;
  extraMods?: StatMod[];
  statuses?: string[];
  tags?: string[];
  /** id of the entity that summoned this one */
  summonerId?: number;
  /** override forces value (summons should pass 0) */
  forces?: number;
}

/** everything the sim needs to spawn a party member; produced by meta.buildMemberSpec */
export interface PartyMemberSpec {
  level?:number;
  sealEquipment?:{level:number;reinforced:number};
  gearBuild?:import('../data/gear/build').PowerBuild;
  specId?: string;
  resourceStart?: 'full'|'empty';
  damageMods?: DamageMod[];
  classId: string;
  /** class key (defaults to the founding class of `role` when a hand-built spec leaves it out) */
  classKey?: ClassKey;
  role: Role;
  name: string;
  isPlayer: boolean;
  stats: Stats;
  /** resolved abilities (talent / gear mods applied) */
  abilities: AbilityDef[];
  loadout: Partial<Record<SlotKey, string>>;
  visual: VisualDef;
  /** talent / gear flags for custom logic, e.g. 'tank.thorns' */
  flags: string[];
  /** statuses applied on spawn (passives) */
  passives: string[];
}

// ───────────────────────────── projectiles & zones ─────────────────────────────

export interface Projectile {
  id: number;
  ownerId: number;
  team: Team;
  abilityId?: string;
  pos: Vec2;
  /** visual height hint for lobs: 0..1 progress */
  progress: number;
  vel: Vec2;
  yaw: number;
  radius: number;
  distLeft: number;
  pierceLeft: number;
  hitIds: number[];
  targetId: number | null;
  lobTarget: Vec2 | null;
  def: ProjectileEffect;
  school: School;
  amountMult: number;
}

export interface Zone {
  id: number;
  ownerId: number;
  team: Team;
  abilityId?: string;
  shape: ResolvedShape;
  /** seconds left before it arms (telegraph) */
  delayLeft: number;
  delay: number;
  /** seconds left active after arming */
  timeLeft: number;
  duration: number;
  tickLeft: number;
  def: ZoneEffect;
  school: School;
  followId: number | null;
  amountMult: number;
  /** a trap zone (ZoneEffect.trap) that was sprung by a hostile; set on the step it fires, just before it ends */
  triggered?: boolean;
}

// ───────────────────────────── dungeon layout ─────────────────────────────

export interface ThemeDef {
  id: string;
  name: string;
  /** 0xRRGGBB */
  floor: number;
  wall: number;
  trim: number;
  accent: number;
  fog: number;
  fogDensity: number;
  ambient: number;
  /** key light colour */
  key: number;
  /** emissive hazard / magic colour used on portals, runes */
  glow: number;
  /** wall height in metres */
  wallHeight: number;
  /** ambience hints for audio/view: 'embers' | 'drips' | 'motes' | 'snow' | 'spores' | 'petals' | 'fireflies' */
  particles?: string;
  /**
   * Architecture family the view builds. 'dungeon' (default): low enclosed masonry halls under a black void.
   * 'citadel': an open-air instance — tall ashlar walls with buttresses and crenellations, parapets, a sky dome.
   */
  style?: 'dungeon' | 'citadel' | 'steppe' | 'town' | 'crag';
  /** open-air sky dome colours (omit = enclosed: the background is the fog colour) */
  sky?: { zenith: number; horizon: number; /** moon / sun disc colour (omit = none) */ orb?: number; stars?: boolean };
  /** height of a ledge's parapet (tiles === 3) above the floor it guards, metres (default 1.1) */
  ledgeHeight?: number;
}

/** largest floor-height difference between two neighbouring walkable cells (see DungeonLayout.elevation) */
export const MAX_FLOOR_STEP = 0.5;

export type RoomKind = 'start' | 'corridor' | 'pack' | 'arena' | 'miniboss' | 'boss' | 'treasure';
export interface RoomDef {
  id: string;
  kind: RoomKind;
  name?: string;
  /** axis-aligned bounds in world metres (inside of walls) */
  minX: number; minZ: number; maxX: number; maxZ: number;
  center: Vec2;
  /** where the party respawns / checkpoints for this room */
  entry: Vec2;
  /** points where wave spawns / portals appear */
  portals: Vec2[];
  /** named wing of the instance this room belongs to, e.g. 'Outer Ward' (HUD; several rooms may share one) */
  zone?: string;
  /** wall height of this room in metres (default: theme.wallHeight) */
  wallHeight?: number;
  /** 'open' = courtyard / terrace under the sky; 'hall' = a roofed interior the view spans with ribs or arches (default 'open' when the theme has a sky, else 'hall') */
  ceiling?: 'open' | 'hall';
}
export type DoorSkin = 'firebreak' | 'thornbrake' | 'drovegate' | 'stonegate' | 'marketchain' | 'alleygate' | 'warehouse' | 'portcullis' | 'halldoors' | 'mistwall' | 'rockfall' | 'cloistergate' | 'lightcurtain';
export interface DoorDef {
  skin?: DoorSkin;
  id: string;
  /** grid cell indices that are solid while closed */
  cells: number[];
  pos: Vec2;
  yaw: number;
  /** metres */
  width: number;
  open: boolean;
  /** 'gate' = progress door; 'arena' = locks during an arena fight; 'boss' = needs forces */
  kind: 'gate' | 'arena' | 'boss';
}
export interface PropDef {
  kind: 'pillar' | 'brazier' | 'crate' | 'crystal' | 'statue' | 'rubble' | 'banner' | 'chest' | 'altar' | 'stalagmite' | 'chain' | 'bones'
    /** citadel set: tall column (to the room's wall height), free-standing arch across `span` metres, landmark colossus statue, tree in a stone ring, fountain basin, bookshelf, bench, lamp post, great fallen bell, tall glowing window set against a wall, sarcophagus, hedge planter, hanging drape */
    | 'column' | 'arch' | 'colossus' | 'tree' | 'fountain' | 'bookshelf' | 'pew' | 'lamp' | 'bell' | 'window' | 'tomb' | 'planter' | 'drape';
  pos: Vec2;
  yaw: number;
  scale: number;
  /** true if the prop blocks movement (then it is already rasterised into solid[]) */
  solid: boolean;
  /** arches: clear width in metres between the two piers, across the prop's local X axis */
  span?: number;
}
export interface LightDef { pos: Vec2; height: number; color: number; intensity: number; radius: number; flicker?: boolean }

/** Eastward projectile displacement per metre of flight inside a rectangular span. */
export interface ProjectileWind {
  rect: readonly [number, number, number, number]; // minX, minZ, maxX, maxZ
  eastPerMetre: number;
}

export interface DungeonLayout {
  projectileWind?: ProjectileWind;
  dungeonId: string;
  theme: ThemeDef;
  /** metres per grid cell */
  cell: number;
  cols: number;
  rows: number;
  /** world position of the corner of cell (0,0); cell (c,r) covers x in [origin.x + c*cell, +cell), z in [origin.z + r*cell, +cell) */
  origin: Vec2;
  /** row-major, index = r*cols + c. 1 = blocked (wall, void, closed door, solid prop), 0 = walkable. Mutated when doors open/close. */
  solid: Uint8Array;
  /**
   * row-major. 0 = void (nothing rendered), 1 = floor, 2 = wall, 3 = ledge. Static; doors/props are separate.
   * A ledge is a parapet or the lip of a drop: it blocks movement, line of sight and projectiles in the sim exactly
   * like a wall (solid[] is 1), but the view draws it waist-high so the space beyond reads as open — overlooks,
   * balconies, bridges and terraces are edged with ledges, rooms are closed with walls.
   */
  tiles: Uint8Array;
  /**
   * Optional floor height per cell in metres (row-major, value at the cell centre). VISUAL ONLY: gameplay stays planar
   * on XZ and the sim never reads it. Absent = flat at 0. Neighbouring walkable cells differ by at most MAX_FLOOR_STEP;
   * larger level changes are ramps (the view draws them as stairs) or are separated by wall / ledge cells.
   * For a wall or ledge cell the value is the height of the highest floor it borders.
   */
  elevation?: Float32Array;
  rooms: RoomDef[];
  doors: DoorDef[];
  props: PropDef[];
  lights: LightDef[];
  /** party start position and facing */
  spawn: Vec2;
  spawnYaw: number;
}

// ───────────────────────────── events ─────────────────────────────

export interface FieldCue {
  kind: NonNullable<ZoneEffect['fieldCue']> | 'landing';
  pos: Vec2;
  radius: number;
  school: School;
  shape?:ResolvedShape;
  wave?:ZoneEffect['presentationWave'];
  abilityId?:string;
}
/** Combat events carry the host clock at emission. Older recordings may omit it. */
export type SimEvent = { timelineKey?:string; castId?: number; simTick?: number; simTime?: number; pulseIndex?: number } & (
  | {type:'skillLink';id:number;abilityId:string;fromId:number;toId:number;from:Vec2;to:Vec2;style:NonNullable<ChainEffect['style']>;index:number;duration:number}
  | {type:'skillWave';id:number;abilityId:string;pos:Vec2;radius:number;speed:number;style:PulseWaveEffect['style']}
  | {type:'objectFx';id:number;abilityId:string;asset:string;point:Vec2;yaw:number}
  | {type:'skillCamera';id:number;abilityId?:string;point:Vec2;cue:CameraEffect}
  | {type:'presentationCue';id:number;abilityId?:string;point:Vec2;cue:PresentationEffect}
  | {type:'beatCue';pos:Vec2;note:number}
  | {type:'beatStart';id:string;roomId:string;stream:boolean}
  | {type:'beatResolve';id:string;grade:import('../run/beats/types').BeatGrade}
  | {type:'stationUse';id:string;actor:number;hero:number}
  | {type:'tokenEarn';id:string;tokens:number}
  | {type:'pledgeChosen';id:string;choice:number;hero:number}
  | { type: 'materialImmune'; id: number }
  | { type: 'gatherTell'; pos: Vec2; end?: Vec2; radius: number; duration: number }
  | { type:'blast'; id:number; abilityId?:string; pos:Vec2; radius:number; school:School }
  | { type:'aidResolved'; id:number; abilityId?:string; outcome:'linked'|'rallied'; pos:Vec2; recipients:{id:number;pos:Vec2}[] }
  | { type: 'spawn'; id: number; reinforcement?:{srcId:number;abilityId:string;pos:Vec2} }
  | { type: 'despawn'; id: number }
  | { type: 'damage'; srcId: number | null; targetId: number; amount: number; absorbed: number; crit: boolean; school: School; pos: Vec2; feel: FeelTier; killed: boolean; abilityId?: string; dot?: boolean; overkill?: number; primary?: boolean; incomingYaw?: number; contact?: Vec2; zoneId?:number }
  | { type: 'abilityPulse'; id: number; abilityId: string; pos: Vec2; index: number; zoneId?: number; damageSchool?:School; lane?:{yaw:number;length:number;width:number} }
  | { type: 'groupChecked'; id: number; abilityId?: string; pos: Vec2; required: number; present: number; radius: number }
  | { type:'fixation'; phase:'start'|'end'; id:number; targetId:number; pos:Vec2; abilityId:string }
  | { type: 'shieldChange'; phase: 'gain' | 'absorb' | 'break' | 'expire' | 'dispel'; targetId: number; pos: Vec2;
      amount: number; abilityId?: string; incomingYaw?: number; srcId?:number|null; layerId?:number;
      cause?: {srcId:number|null; abilityId?:string; castId?:number; pulseIndex?:number} }
  | { type: 'cleansed'; targetId: number; srcId: number; statusId: string; pos: Vec2; abilityId?: string; zoneId?:number }
  | { type: 'heal'; srcId: number | null; targetId: number; amount: number; crit: boolean; pos: Vec2; abilityId?: string; hot?: boolean; zoneId?:number }
  | { type: 'dodged'; targetId: number; srcId: number | null; pos: Vec2; how?:'jump'|'cover'; abilityId?:string }
  | { type: 'death'; id: number; killerId: number | null; pos: Vec2; team: Team; tier: EnemyTier | null }
  | { type: 'revive'; id: number; byId: number | null }
  | { type: 'abilityStart'; id: number; abilityId: string; castTime: number; telegraph: ResolvedShape | null; interruptible: boolean; yaw: number }
  | { type: 'abilityRelease'; id: number; abilityId: string; yaw: number; pos: Vec2; aimPoint: Vec2; feel: FeelTier }
  | { type: 'strikeOutcome'; id: number; abilityId: string; pos: Vec2; outcome: 'miss' | 'block'; targetId?: number }
  | { type: 'abilityEnd'; id: number; abilityId: string }
  | { type: 'montageDiagnostic'; id: number; abilityId: string; reason: string }
  | { type: 'abilityFailed'; id: number; abilityId: string; reason: UseCheck }
  | { type: 'interrupted'; id: number; abilityId: string; byId: number | null }
  | { type: 'staggered'; id: number; duration: number }
  | { type: 'statusApplied'; id: number; statusId: string; srcId: number | null; stacks: number; duration: number }
  | {type:'drainSettled';srcId:number;abilityId?:string;pos:Vec2;healed:number;targets:{id:number;pos:Vec2;amount:number}[]}
  | {type:'zoneDischarged';srcId:number;abilityId?:string;consumed:number|null;aim:Vec2;pos:Vec2;radius:number}
  | {type:'distraction';srcId:number;abilityId?:string;pos:Vec2;radius:number;targets:{id:number;pos:Vec2;slowed:boolean}[]}
  | {type:'threatRaised';srcId:number;abilityId?:string;pos:Vec2;amount:number;targets:number[];zoneId?:number}
  | {type:'weaponReturn';phase:'launch'|'catch';srcId:number;abilityId?:string;from:Vec2;to:Vec2;duration:number}
  | {type:'trapsReadied';srcId:number;abilityId?:string;slots:string[];pos:Vec2}
  | {type:'trapQuickened';srcId:number;abilityId:string;zoneId:number;pos:Vec2}
  | {type:'comboPrepared';srcId:number;abilityId?:string;next:string;duration:number;pos:Vec2}
  | {type:'resourceRestored';srcId:number;abilityId?:string;zoneId?:number;amount:number;pos:Vec2}
  | {type:'healthPaid';srcId:number;targetId:number;abilityId?:string;amount:number;pos:Vec2;targetPos:Vec2}
  | {type:'criticalRefund';srcId:number;targetId:number;abilityId?:string;amount:number;pos:Vec2}
  | { type:'statusExtended'; srcId:number; targetId:number; statusId:string; abilityId?:string; seconds:number; pos:Vec2; zoneId?:number }
  | { type:'statusProgress'; srcId:number; targetId:number; statusId:string; abilityId?:string; hits:number; required:number; applied:boolean; pos:Vec2 }
  | { type:'statusSpread'; srcId:number; fromId:number; targetId:number; statusId:string; abilityId?:string; stacks:number; from:Vec2; pos:Vec2 }
  | { type: 'statusRemoved'; id: number; statusId: string; expired: boolean }
  | { type: 'combo'; srcId: number; targetId: number; primer: string; pos: Vec2; abilityId?:string; returnTo?:Vec2 }
  | { type: 'projectileSpawn'; id: number; pos?: Vec2 }
  | { type: 'projectileHit'; id: number; targetId: number | null; pos: Vec2 }
  | { type: 'projectileEnd'; id: number; pos: Vec2; reason?: 'entity' | 'terrain' | 'range' | 'landing' }
  | { type: 'zoneSpawn'; id: number; field?: FieldCue }
  | { type: 'zoneArmed'; id: number; field?: FieldCue }
  | { type: 'zoneEnd'; id: number; triggered?: true; field?: FieldCue }
  | { type: 'repositioned'; id:number; srcId:number; abilityId?:string; placement:RepositionEffect['placement']; from:Vec2; to:Vec2; yaw:number }
  | { type: 'finisherSpent'; id:number; targetId:number|null; abilityId?:string; pos:Vec2; units:number; limit:number; refund:number }
  | { type: 'dash'; id: number; from: Vec2; to: Vec2; duration: number; arcHeight?:number }
  | { type: 'taunt'; id: number; byId: number }
  | { type: 'aggro'; id: number; targetId: number }
  | { type: 'door'; doorId: string; open: boolean }
  // ── emitted by the run director ──
  | { type: 'runPhase'; phase: RunPhase }
  | { type: 'roomEnter'; roomId: string; kind: RoomKind }
  | { type: 'roomCleared'; roomId: string }
  | { type: 'waveStart'; roomId: string; wave: number; of: number }
  | { type: 'waveCleared'; roomId: string; wave: number; of: number }
  | { type: 'forces'; value: number; required: number }
  | { type: 'timerPenalty'; seconds: number; reason: 'death' | 'wipe' }
  | { type: 'wipe' }
  | { type: 'checkpoint'; pos: Vec2 }
  | { type: 'bossEngage'; id: number; defId: string }
  | { type: 'bossPhase'; id: number; phase: number; of: number; defId: string }
  | { type: 'bossDefeated'; id: number; defId: string }
  | { type: 'announce'; msg: Msg; style: 'info' | 'warning' | 'danger' | 'success' | 'boss'; duration?: number }
  | { type: 'runComplete'; result: RunResult });

export type SimEventType = SimEvent['type'];
export type SimEventOf<T extends SimEventType> = Extract<SimEvent, { type: T }>;
export interface RestoredCast {
  event: SimEventOf<'abilityStart'|'abilityRelease'|'damage'|'heal'|'abilityPulse'|'projectileSpawn'>;
  /** Clip to restore silently, including payloads still travelling after release. */
  clipKey?:string;
  /** Seconds since the authoritative event, on the simulation clock. */
  age: number;
}

export type UseCheck = 'ok' | 'cooldown' | 'cost' | 'busy' | 'cc' | 'range' | 'noTarget' | 'dead' | 'locked' | 'unknown';

// ───────────────────────────── world API ─────────────────────────────

export interface AimInput { automatic?: boolean; placement?: boolean; yaw?: number; point?: Vec2 | null; targetId?: number | null }
export type TallySignal =
  | { type: 'damage'; srcId: number | null; targetId: number; dealt: number; absorbed: number; overkill: number; crit: boolean; killed: boolean; abilityId?: string; statusId?: string; absorbs?: { srcId: number | null; abilityId?: string; amount: number }[] }
  | { type: 'heal'; srcId: number | null; targetId: number; healed: number; overheal: number; crit: boolean; hot?: boolean; abilityId?: string; statusId?: string }
  | { type: 'interrupt'; byId: number; targetId: number; abilityId: string }
  | { type: 'cleanse'; byId: number; targetId: number; statusId: string };
export interface DamageOpts {
  boundBite?: boolean;
  detonation?:boolean; direct?:boolean; single?:boolean; proc?:boolean; aoeTargets?:number;
  statusId?: string;
  school?: School;
  canCrit?: boolean;
  abilityId?: string;
  feel?: FeelTier;
  /** metres */
  knockback?: number;
  /** knockback direction origin (default: source position) */
  from?: Vec2;
  stagger?: number;
  dot?: boolean;
  ignoreArmor?: boolean;
  threatMult?: number;
  /** raw: skip the source's damageDealtMult and crit (environment / scripted damage) */
  raw?: boolean;
}
export interface ZoneSpec {
  ownerId: number;
  team: Team;
  pos: Vec2;
  yaw?: number;
  def: ZoneEffect;
  school?: School;
  abilityId?: string;
  followId?: number | null;
  amountMult?: number;
}
export interface ProjectileSpec {
  ownerId: number;
  team: Team;
  pos: Vec2;
  yaw: number;
  def: ProjectileEffect;
  school?: School;
  abilityId?: string;
  targetId?: number | null;
  aimPoint?: Vec2 | null;
  amountMult?: number;
}

/** A known impact, timed on the simulation clock. A numeric strike has already been scaled. */
export interface ForecastBlow { at: number; source: Entity | null; strike: Scaling | number; school?: School; abilityId?: string; unavoidable?: boolean }
export interface ForecastLoss { hpBefore: number; loss: number; absorbed: number }

export interface IWorld {
  enterScene?(layout:DungeonLayout):void;
  readonly depth: number;
  readonly seed: number;
  evalScaling(s:Scaling,caster:Entity,target:Entity|null,kind?:School|'heal'):number;
  estimateLoss(src:Entity,target:Entity,strike:number,def:AbilityDef):number;
  projectBlows(target: Entity, hits: readonly ForecastBlow[]): ForecastLoss[];
  partyMode?: PartyMode;
  bloodKinship?: boolean;
  gatheringEnabled?: boolean;
  readonly time: number;
  readonly tick: number;
  readonly rng: Rng;
  readonly layout: DungeonLayout;
  /** all entities including dead ones (dead hostiles are despawned ~4 s after death; downed party members stay) */
  readonly entities: Entity[];
  readonly projectiles: Projectile[];
  readonly zones: Zone[];

  getEntity(id: number): Entity | undefined;
  /** party members; alive only unless includeDowned */
  party(includeDowned?: boolean): Entity[];
  /** living hostiles */
  hostiles(): Entity[];
  /** living entities hostile to the given entity / team */
  enemiesOf(e: Entity | Team): Entity[];
  /** living entities on the same team (including the entity itself) */
  alliesOf(e: Entity | Team): Entity[];
  /** living entities whose body circle overlaps the circle (pos, radius) */
  query(pos: Vec2, radius: number, filter?: (e: Entity) => boolean): Entity[];
  /** living entities inside a resolved shape (body radius counts) */
  queryShape(shape: ResolvedShape, filter?: (e: Entity) => boolean): Entity[];

  spawnPartyMember(spec: PartyMemberSpec, pos: Vec2, yaw?: number): Entity;
  spawnEnemy(defId: string, pos: Vec2, opts?: SpawnOpts): Entity;
  despawn(id: number): void;

  /** advance one fixed step: brains → intents/abilities → movement → projectiles → zones → statuses → cleanup */
  step(dt: number): void;
  /** returns and clears the events emitted since the last drain */
  drainEvents(): SimEvent[];
  clearInputBuffer(e:Entity):void;

  emit(ev: SimEvent): void;
  /** subscribe to events as they are emitted (run director, boss scripts). Returns an unsubscribe function. */
  onEvent(fn: (ev: SimEvent) => void): () => void;
  onTally(fn: (signal: TallySignal) => void): () => void;
  /** run fn after delay seconds of sim time */
  schedule(delay: number, fn: () => void): void;

  // ── navigation / geometry ──
  isWalkable(pos: Vec2, radius?: number): boolean;
  /** true if the straight segment a→b crosses no solid cell */
  lineOfSight(a: Vec2, b: Vec2): boolean;
  /** distance to the first solid cell along yaw from pos, capped at maxDist */
  raycast(pos: Vec2, yaw: number, maxDist: number): number;
  nearestWalkable(pos: Vec2, radius?: number): Vec2;
  setDoorOpen(doorId: string, open: boolean): void;

  // ── combat ──
  canUse(e: Entity, abilityId: string): UseCheck;
  /** start an ability now (bypasses the input buffer). Returns false (and emits nothing) when not usable. */
  tryUseAbility(e: Entity, abilityId: string, aim?: AimInput): boolean;
  /** cancel the current wind-up/channel if interruptible (or force). Returns true if something was cancelled. */
  interrupt(e: Entity, opts?: { lockout?: number; byId?: number | null; force?: boolean }): boolean;
  /** amount is pre-mitigation. Returns hp actually removed (after armor, shields, invulnerability). */
  dealDamage(srcId: number | null, target: Entity, amount: number, opts?: DamageOpts): number;
  heal(srcId: number | null, target: Entity, amount: number, opts?: { abilityId?: string; canCrit?: boolean; hot?: boolean }): number;
  addShield(target: Entity, amount: number, duration: number, srcId?: number | null, abilityId?: string, onEnd?: EffectDef[]): void;
  applyStatus(target: Entity, statusId: string, opts?: { srcId?: number | null; duration?: number; stacks?: number }): StatusInstance | null;
  removeStatus(target: Entity, statusId: string): boolean;
  hasStatus(e: Entity, statusId: string): boolean;
  getStatus(e: Entity, statusId: string): StatusInstance | undefined;
  /** run an effect list outside of an ability (boss scripts, affixes). Missing ctx fields default from the caster. */
  applyEffects(caster: Entity, effects: EffectDef[], ctx?: Partial<EffectCtx>): void;
  spawnZone(spec: ZoneSpec): Zone;
  spawnProjectile(spec: ProjectileSpec): Projectile;
  answerEmptyLeash(owner: Entity, ctx: Partial<EffectCtx>, ifEmpty?:ZoneEffect): void;
  commandLeash(owner: Entity, prey: Entity, ctx?: Partial<EffectCtx>, ifEmpty?:ZoneEffect): void;
  /** remove a zone before it expires (scripts cancelling their hazards); emits zoneEnd. False when no live zone has that id. */
  removeZone(id: number): boolean;
  addThreat(hostile: Entity, srcId: number, amount: number): void;
  /** highest-threat living party member (respecting taunt), or null */
  topThreat(hostile: Entity): Entity | null;
  /** put the hostile and its pack in combat against target */
  alertPack(hostile: Entity, targetId: number): void;
  /** drop combat: clear threat, statuses optional — used when hostiles reset */
  resetHostile(hostile: Entity, healToFull?: boolean): void;
  kill(e: Entity, killerId?: number | null): void;
  revive(e: Entity, hpPct: number, pos?: Vec2, byId?: number | null): void;
  teleport(e: Entity, pos: Vec2, yaw?: number): void;
  announce(msg: Msg, style?: 'info' | 'warning' | 'danger' | 'success' | 'boss', duration?: number): void;
}

/** grid navigation service — implemented by src/ai/nav.ts as getNav(world): INav (cached per world, reacts to 'door' events) */
export interface INav {
  /** smoothed waypoint path from → to over walkable cells (excluding the start, including the goal), or null if unreachable */
  findPath(from: Vec2, to: Vec2): Vec2[] | null;
  /**
   * Steering helper: writes self.intent.move so the entity walks toward goal along a (cached, periodically refreshed) path.
   * Returns true when within stopDist (default 0.5 m) of the goal (and zeroes intent.move).
   */
  moveToward(self: Entity, world: IWorld, goal: Vec2, opts?: { stopDist?: number; speed?: number }): boolean;
  /** true if a path exists */
  reachable(from: Vec2, to: Vec2): boolean;
}

// ───────────────────────────── classes, talents, gear, profile ─────────────────────────────

export type TalentMod =
  | { kind: 'damage'; mod: DamageMod }
  /** per rank */
  | { kind: 'stat'; mod: StatMod }
  /**
   * per rank, applied to the resolved copy of an ability:
   *  cooldown/cost/castTime/range/charges/recovery → numeric fields on AbilityDef
   *  damage / healing → multiplies (mul) every damage / heal Scaling inside the ability (recursively through onHit, onTick, bonus, ...)
   *  radius → multiplies circle radius / cone range / line length of shapes; duration → status/zone/shield durations
   */
  | { kind: 'ability'; abilityId: string; field: 'cooldown' | 'cost' | 'castTime' | 'range' | 'charges' | 'recovery' | 'damage' | 'healing' | 'radius' | 'duration' | 'gain' | 'pierce'; add?: number; mul?: number }
  /** appends an effect to the ability's effects (rank 1+) */
  | { kind: 'addEffect'; abilityId: string; effect: EffectDef; hudTags?: readonly HudRoleTag[] }
  /** adds a flag to PartyMemberSpec.flags (custom logic) */
  | { kind: 'flag'; flag: string }
  /** adds a passive status applied on spawn */
  | { kind: 'passive'; status: string };

export interface TalentDef {
  id: string;
  name: string;
  description: string;
  icon?: string;
  /** column 0..2 */
  branch: number;
  /** row 0..3; row r needs 2*r points spent in the tree's branch (enforced by meta) */
  tier: number;
  maxRank: number;
  requires?: string;
  mods: TalentMod[];
}

export type SpecIndex = 0 | 1 | 2;
export interface ClassPick { classKey: ClassKey; spec: SpecIndex }
export interface SpecDef {
  resourceCapFixed?:boolean; attunement?:{target:string;perPct:1};
  id: string; index: SpecIndex; name: string; tagline: string; description: string; role: Role;
  baseStats: Stats; resourceName?: string; resourceColor?: number; resourceStart?: 'full'|'empty';
  gauge?: {status:string;states?:string[]; max:number; label:string};
  kit: Record<'basic'|'heavy'|'ult'|'dodge',string>;
  pool: readonly string[]; defaultLoadout: readonly string[]; passives?: string[];
  companionBuild?:string[];
  visual?: Partial<VisualDef>; ai: 'ready'|'player-only';
}
export interface MemberOptions {isPlayer:boolean; playerRole?:ClassKey; loan?:Item[]; spec?:SpecIndex; loadout?:readonly string[]}
export interface ClassDef {
  specs?: readonly SpecDef[];
  id: string;
  /** registry / save key of this class */
  key: ClassKey;
  role: Role;
  name: string;
  tagline: string;
  description: string;
  /** 0xRRGGBB identity colour */
  color: number;
  resourceName: string;
  resourceColor: number;
  /** level-1 stats */
  baseStats: Stats;
  loadout: Record<HeritageSlot, string> & {a4?:string};
  branchNames: [string, string, string];
  talents: TalentDef[];
  visual: VisualDef;
  /** passive statuses always applied */
  passives?: string[];
  /**
   * resource on spawn: 'empty' for pools built by fighting and spent by finishers, 'full' for pools that only drain.
   * Absent = by seat: tanks start empty, everyone else full.
   */
  resourceStart?: 'full' | 'empty';
}

/** a gear perk that rewrites one class's kit (rolled on epic+ items for that class's seat; inert on other classes) */
export interface ClassPerk { id: string; name: string; description: string; mods: TalentMod[] }

/** everything one class module (src/data/<class>.ts) contributes; src/data/index.ts registers it */
export interface ClassKit {
  def: ClassDef;
  /** every ability of the kit, basic-chain follow-ups included */
  abilities: AbilityDef[];
  /** statuses only this class applies (buffs, debuffs, passives). The shared combo primers live in src/data/statuses.ts. */
  statuses: StatusDef[];
  /** talent ids in the order an automatic build (AI companions) takes them: 20 entries = a full level-20 build */
  companionBuild: string[];
  /** four gear perks for this class, ids 'perk.<class>.*' */
  perks: ClassPerk[];
  /** custom effect functions this kit's abilities call ({ type: 'custom', id }), keyed by id '<class>.*' */
  customEffects?: Record<string, CustomEffectFn>;
}

export type GearSlot = import('../data/gear/budget').Slot;
export type Grade = import('../data/gear/budget').Grade;
export const GEAR_SLOTS: readonly GearSlot[] = ['weapon','helm','armor','grips','boots','charm','signet','relic'];
export type Rarity = 'common' | 'rare' | 'epic' | 'mythic';
export interface Item {
  uid: string;
  baseId: string;
  name: string;
  slot: GearSlot;
  grade: Grade;
  dropIlvl:number;
  lines:import('../data/gear/attributes').ItemLine[];
  specials?:import('../data/gear/attributes').ItemSpecial[];
  setId?:string; cls?:ClassKey;
  legacy?:boolean;
  /** item level; stats scale with it */
  ilvl: number;
  /** upgrade steps applied (each adds ilvl) */
  upgrade: number;
  stats: StatMod[];
  /** optional unique perk */
  perk?: { id: string; name: string; description: string; mods?: TalentMod[] };
  icon?: string;
}

export interface SpecProgress {loadout:string[]; talents:Record<string,number>}
export interface RoleProgress {
  spec?:SpecIndex; specs?:Partial<Record<SpecIndex,SpecProgress>>;
  gearByRole?:Partial<Record<Role,Record<GearSlot,Item|null>>>;
  level: number;
  xp: number;
  talents: Record<string, number>;
  gear: Record<GearSlot, Item | null>;
}
export const CAMERA_MODES = ['auto', 'movement', 'target', 'manual'] as const;
export type CameraMode = typeof CAMERA_MODES[number];

export interface Settings {
  companionLead?: 'auto'|'follow';
  areaTargeting?: 'auto'|'manual';
  cameraMode?: CameraMode;
  enemySigns?: 'all'|'elite'|'off';
  folioEntries?: 'found'|'all';
  bindMode?: 'classic'|'numbers'|'hybrid'|'custom';
  customBinds?: import('./bindSettings').CustomBinds;
  tally?: TallyPreferences;
  masterVolume: number;
  sfxVolume: number;
  musicVolume: number;
  /** 0..1 */
  shake: number;
  reduceFlash: boolean; threatProximity?:boolean;
  mouseSensitivity: number;
  invertY: boolean;
  quality: 'low' | 'medium' | 'high';
  /** Distinguishes the original device-selected defaults from a new choice of Auto. */
  graphicsVersion?: 1;
  deviceQuality?: boolean;
  frameRate?: 'adaptive' | 'display' | 30 | 60 | 90;
  resolutionScale?: number;
  actorContour?: 'off' | 'soft' | 'strong';
  textureDetail?: 'auto' | 'compact' | 'full';
  dynamicShadows?: 'auto' | 'on' | 'off';
  postEffects?: 'auto' | 'on' | 'off';
  edgeAA?: 'auto' | 'fxaa' | 'off';
  showDamageNumbers: boolean;
  numberMode?: 'mine'|'all'|'key'|'off';
  fxDensity?: 'full'|'focus'|'essential';
  reduceMotion?: boolean;
  controllerRumble?: boolean;
  /** FOV degrees */
  fov: number;
}
export interface SealRecord {
  tokens?:number;
  depth: number;
  upgrade: number;
  finalTime: number;
  classKey: ClassKey;
  mode: PartyMode | 'lan';
  at: string;
}
export interface SkillPreset { id: string; name: string; skills: (string | null)[] }
export interface TallyPreferences {
  show: boolean; roleView: boolean; slips: boolean;
  mode: import('../tally/types').TallyMode; view: 'party'|'mine'|'hidden'; span: 'fight'|'run';
}
export interface Profile {
  folio?: import('../meta/folio').Folio;
  pity:import('../data/gear/budget').Pity;
  skillPresets: Record<string, SkillPreset[]>;
  sortiePreset: Record<string, string>;
  records: Record<string, SealRecord>;
  timedClears: number;
  lanApplied:string[];
  version: number;
  /** upgrade currency */
  shards: number;
  /** progress per class, keyed by ClassKey (the field keeps its version-1 name: the founding classes are keyed by role) */
  roles: Record<ClassKey, RoleProgress>;
  inventory: Item[];
  /** highest depth cleared in time, per dungeon */
  bestDepth: Record<string, number>;
  /** highest depth the player may start (grows by clearing in time) */
  sealDepth: number;
  /** seat of lastClass (kept in step with it; version-1 builds read this) */
  lastRole: Role;
  /** class picked last in the hub */
  lastClass: ClassKey;
  /** which class the AI companion plays in each seat when that seat is not the player's */
  companions: CompanionPicks;
  companionSpecs?: Partial<Record<PartySeat,SpecIndex>>;
  lastDungeon: string | null;
  lastPartyMode: PartyMode;
  runsCompleted: number;
  settings: Settings;
}

export interface RewardSummary {
  xpGained: number;
  levelsGained: number;
  shards: number;
  items: Item[];
  /** new seal depth after the run */
  sealDepth: number;
  sealDelta: number;
  newBest: boolean;
  /**
   * Set when nothing was written to the profile: 'assisted' = bot-played, fast-forwarded, debug-assisted or started
   * above the profile's Seal Depth; 'abandoned' = the player gave the run up.
   */
  unrewarded?: 'assisted' | 'abandoned';
}

export interface IMeta {
  loadProfile(): Profile;
  saveProfile(p: Profile): void;
  resetProfile(): Profile;
  defaultSettings(): Settings;

  /** every argument named cls below takes a ClassKey; a Role names the founding class of that seat */
  getClass(cls: ClassKey): ClassDef;
  xpToNext(level: number): number;
  talentPoints(p: Profile, cls: ClassKey): { total: number; spent: number; free: number };
  canAllocate(p: Profile, cls: ClassKey, talentId: string): { ok: boolean; reason?: Msg };
  allocate(p: Profile, cls: ClassKey, talentId: string): boolean;
  refundTalents(p: Profile, cls: ClassKey): void;

  equip(p: Profile, cls: ClassKey, itemUid: string): boolean;
  autoEquip(p: Profile, cls: ClassKey): GearSlot[];
  unequip(p: Profile, cls: ClassKey, slot: GearSlot): boolean;
  upgradeCost(item: Item): number;
  /** max upgrade steps for an item */
  upgradeCap(item: Item): number;
  upgradeItem(p: Profile, itemUid: string): boolean;
  salvageValue(item: Item): number;
  salvage(p: Profile, itemUid: string): number;
  /** average equipped item level (empty slots count as 0) */
  gearScore(p: Profile, cls: ClassKey): number;
  /** final sheet stats (class base + level + gear + talents), for the character screen */
  computeStats(p: Profile, cls: ClassKey): Stats;

  /**
   * Build the spawn spec. For companions (isPlayer false) the spec is derived from the PLAYER's overall progress
   * (companions keep pace with the player's level and gear score, with a sensible default talent build).
   * playerRole is the class key the player is on (the name predates classes; a Role is a valid key).
   */
  buildMemberSpec(p: Profile, cls: ClassKey, opts: MemberOptions): PartyMemberSpec;
  /** roll loot + xp + shards + seal progression and write them into the profile (does not save) */
  applyRunResult(p: Profile, result: RunResult, rng: Rng): RewardSummary;
}

// ───────────────────────────── run / session ─────────────────────────────

export type PartyMode = 'party' | 'solo';
export interface RunOptions {
  companionLead?: 'auto'|'follow';
  spec?:SpecIndex; loadout?:string[]; companionSpecs?:Partial<Record<PartySeat,SpecIndex>>;
  seat?: PartySeat; lanSeats?: CompanionPicks;
  dungeonId: string;
  depth: number;
  /** the player's seat */
  role: Role;
  /** the player's class; must fill `role`. Omitted = the founding class of the seat. */
  classKey?: ClassKey;
  /** Class overrides for the four AI seats in Party mode. */
  companions?: Partial<CompanionPicks>;
  /** 'party' = you + four AI companions filling the remaining seats; 'solo' = alone with solo scaling */
  partyMode: PartyMode;
  seed?: number;
  /** drive the player entity with an AI brain (headless tests / attract mode) */
  autoplay?: boolean;
}

export interface AffixDef {
  pattern?: string;
  id: string;
  name: string;
  description: string;
  icon?: string;
  /** first depth at which it can appear */
  minDepth: number;
}

export interface DungeonInfo {
  shape?:Pick<import('../run/beats/types').BeatBlueprint,'room'|'type'|'title'>[];
  thread?:Pick<import('../run/beats/types').ThreadDef,'id'|'label'>;
  recommendedDepth?: number;
  id: string;
  name: string;
  blurb: string;
  theme: ThemeDef;
  /** seconds at depth 1 */
  parTime: number;
  bossName: string;
  minibossName?: string;
  /** rooms in order, for the run-intro card */
  roomCount: number;
}

export type RunPhase = 'intro' | 'active' | 'complete' | 'failed';
export interface RoomRuntime {
  id: string;
  kind: RoomKind;
  name: string;
  /** wing of the instance (RoomDef.zone), when the dungeon names one */
  zone?: string;
  state: 'pending' | 'active' | 'cleared';
  wave: number;
  waves: number;
}
export interface MemberStats { specId?:string; human?: boolean; seatName?: string; partySeat?: PartySeat; companionOrdinal?: number; id: number; name: string; role: Role; classKey?: ClassKey; isPlayer: boolean; damageDone: number; healingDone: number; damageTaken: number; deaths: number; interrupts: number; combos: number }
export interface RunResult {
  beats:import('../run/beats/types').BeatResult[];
  tokens:number;
  specId?:string;
  tally?: import('../tally/summary').TallySummary;
  lan?: true; selfId?: number;
  dungeonId: string;
  depth: number;
  affixes: string[];
  partyMode: PartyMode;
  role: Role;
  /** the player's class (absent on results built before classes existed = the founding class of `role`) */
  classKey?: ClassKey;
  /** boss defeated */
  success: boolean;
  /** finished within the time limit */
  timed: boolean;
  /** seal upgrade steps earned: 0 (overtime or failed), 1, 2 or 3 */
  upgrade: number;
  elapsed: number;
  timeLimit: number;
  /** elapsed + penalties */
  finalTime: number;
  deaths: number;
  deathLimit: number;
  failReason?: 'deaths' | 'abandoned';
  forcesPct: number;
  members: MemberStats[];
  score: number;
}

export interface RunState {
  bastion?: { core: Vec2; phase: 'ready' | 'active' | 'won' | 'lost'; integrity: number; wave: number; remaining: number };
  beat?: import('../run/beats/types').LiveBeat;
  threadTokens:number;
  beats:import('../run/beats/types').BeatResult[];
  pledge?:number;
  pockets:string[];
  lanternBearer?:number; lanternUntil?:number;
  scaleAdvance?:number; protectedLamps?:number[];
  tapers?:number; cairn?:number; pilgrim?:boolean; lauds?:number; braced?:number[];
  wind?: number;
  fallenPiers?: number[];fallenWorks?:number[];outwardPier?:number;
  weighMarks?: Record<number, boolean>;
  looseSeal?: Vec2 | null;
  floorActive?: boolean[];
  scaleAngle?: number;
  options: RunOptions;
  info: DungeonInfo;
  affixes: AffixDef[];
  phase: RunPhase;
  /** seconds allowed */
  timeLimit: number;
  /** run clock (does not advance in 'intro') */
  elapsed: number;
  /** seconds added by deaths / wipes */
  penalty: number;
  deaths: number;
  /** run fails when deaths exceed this */
  deathLimit: number;
  forces: number;
  forcesRequired: number;
  rooms: RoomRuntime[];
  /** index into rooms of the room the party is currently fighting through */
  roomIndex: number;
  /** HUD objective line, e.g. "Clear the Ember Gallery (wave 2/3)" */
  objective: Msg | null;
  /** where the party should go next (HUD waypoint, companion/autoplay navigation); null when fighting in place */
  objectivePos: Vec2 | null;
  checkpoint: Vec2;
  /** entity id of the engaged boss (miniboss or final), else null */
  bossId: number | null;
  bossPhase: number;
  bossPhases: number;
  /** scaling in effect */
  scaling: { hpMult: number; dmgMult: number; partyScale: number; adaptive: number };
  /** respawn timers for downed members: entity id → seconds left */
  respawns: Record<number, number>;
  result: RunResult | null;
}

export interface IRunDirector {
  readonly state: RunState;
  /** call once per sim tick BEFORE world.step */
  update(dt: number): void;
  /** begin the timer (ends the intro) */
  begin(): void;
  /** player gave up */
  abandon(): void;
}

export type RoleSummary = Pick<RoleProgress, 'level' | 'xp' | 'talents' | 'gear'> & { sealDepth: number; spec?:SpecIndex;loadout?:readonly string[] };
export interface SeatSpec {
  peerId?: number;
  bag?: Item[];
  seat: PartySeat;
  classKey: ClassKey;
  name?: string;
  summary: RoleSummary;
}
export const replicatedKeys = [
  'flowHint',
  'summonWarnings',
  'fixation',
  'faded','partySeat','specId','classKey','companionOrdinal','air',
  'id',
  'kind',
  'team',
  'defId',
  'name',
  'role',
  'tier',
  'pos',
  'vel',
  'yaw',
  'radius',
  'hp',
  'shield',
  'resource',
  'stats',
  'alive',
  'downed',
  'abilities',
  'loadout',
  'action',
  'comboNext',
  'comboTimer',
  'statuses',
  'bared', 'stunned',
  'rooted',
  'silenced',
  'invulnerable',
  'dashing',
  'inCombat',
  'targetId','threat',
  'visual',
  'tags',
  'meters',
  'deathTime',
  'stagger',
  'knockbackImmune',
] as const;
export type ReplicatedEntity = Pick<Entity, (typeof replicatedKeys)[number]>;
export interface WorldView
  extends Pick<
    IWorld,
    'time' | 'tick' | 'layout' | 'projectiles' | 'zones' | 'isWalkable' | 'nearestWalkable' | 'lineOfSight' | 'raycast'
  > {
  renderAction?(id:number, now?:number):ActionState|undefined;
  renderPosition?(id: number): (Vec2 & { yaw: number }) | undefined;
  readonly restoredCasts?: readonly RestoredCast[];
  readonly entities: ReplicatedEntity[];
  getEntity(id: number): ReplicatedEntity | undefined;
  party(includeDowned?: boolean): ReplicatedEntity[];
  hostiles(): ReplicatedEntity[];
}
export interface ISessionView {
  readonly tally?: import('../tally/types').TallyView;
  readonly networked?: true;
  readonly options: RunOptions;
  readonly run: RunState;
  readonly world: WorldView;
  readonly playerId: number;
  readonly player: ReplicatedEntity & { intent: Intent };
}
export interface IGameSession extends ISessionView {
  readonly options: RunOptions;
  readonly world: IWorld;
  readonly director: IRunDirector;
  readonly run: RunState;
  /** entity id of the human-controlled party member */
  readonly playerId: number;
  readonly player: Entity;
  /** advance one fixed tick; returns the events emitted during it */
  step(): SimEvent[];
}

// ───────────────────────────── presentation interfaces (browser only) ─────────────────────────────

export interface AimState {
  cursorPoint?:Vec2;
  /** camera-forward yaw projected on the ground */
  yaw: number;
  /** ground point under the crosshair (clamped to a sane distance) */
  point: Vec2;
}

/** Position in browser viewport CSS pixels, independent of render resolution. */
export interface CursorPosition { x: number; y: number }

export type InputAction = 'move' | 'strafe' | 'look' | 'zoom' | 'lockTarget' | 'pause' | 'jump' | 'interact' | 'tallyView' | 'tallyMode' | 'tallyPrevious' | 'tallySpan';

/** raw per-frame control state gathered by the input module */
export interface ControlState {
  cameraMode?: CameraMode;
  draggingCamera?: boolean;
  /** Keyboard turn axis. Absent for camera-relative analog movement. */
  turnX?: number;
  /** Right drag or both buttons steer the body with the view. */
  steerCharacter?: boolean;
  stickLook?: boolean;
  autoArea?: boolean;
  cursor?: CursorPosition;
  targeting?: SlotKey;
  slotEdges?: {slot: SlotKey; down: boolean; dx: number; dy: number; click?: CursorPosition}[];
  jump?:boolean;
  tallyAction?: 'view' | 'next' | 'previous' | 'span';
  /** camera-relative: x = strafe right (+1) / left (−1), y = forward (+1) / back (−1) */
  moveX: number;
  moveY: number;
  /** slots held this frame */
  held: Partial<Record<SlotKey, boolean>>;
  /** slots pressed since the last consume() */
  pressed: SlotKey[];
  /** mouse / stick look delta since last consume (pixels or scaled stick) */
  lookX: number;
  lookY: number;
  zoom: number;
  /** edge-triggered UI buttons */
  pause: boolean;
  lockTarget: boolean;
  interact: boolean;
}

export interface IInput {
  applySettings?(settings:Settings):void;
  feedback?(events:readonly SimEvent[],playerId:number):void;
  attach(target: HTMLElement): void;
  detach(): void;
  /** true while gameplay input is live */
  readonly active: boolean;
  readonly selectedSlot?: SlotKey;
  readonly usingMouse?: boolean;
  /** enable gameplay while leaving the system cursor free */
  capture(): void;
  release(): void;
  /** read and clear edge-triggered state */
  consume(player?: ReplicatedEntity): ControlState;
  /** Local button acknowledgement only. Does not imply a cast or server acceptance. */
  recentPress?(slot: SlotKey): boolean;
  /** human-readable key label for a slot, e.g. 'LMB', 'Q', 'Space' */
  label(slot: SlotKey): string;
  /** human-readable label for a non-ability control, e.g. 'W A S D', 'Mouse', 'Wheel', 'Tab', 'Esc' */
  actionLabel(action: InputAction): string;
}

/** what the view reports about the environment look of the session on screen (self-tests and scripts/playtest.mjs) */
export interface LookStatus {
  theme: string;
  /** an open-air theme (ThemeDef.sky): sky dome, sea of clouds, moon shafts */
  openAir: boolean;
  /** frames go through the post stack (false on the low tier: straight to the canvas) */
  composer: boolean;
  fog: boolean;
  /** density of the height-mist layer (0 = none) */
  heightFog: number;
  /** metres at which the haze has drifted to its far colour (0 = no drift) */
  farHaze: number;
  /** an image-based environment light is bound */
  environment: boolean;
  sky: boolean;
  toneMapping: number;
  exposure: number;
  /** layout lights, and how many of them are warm flickering ones (lanterns, torches, braziers) */
  lights: number;
  lamps: number;
  /** shader programs that failed to link (three's diagnostics; 0 on a healthy frame) */
  shaderFailures: number;
  /** instanced plant counts, null when the theme grows none */
  vegetation: { blades: number; plants: number } | null;
}

export type SceneProgress = (
  phase: 'layout' | 'assets' | 'lighting' | 'render' | 'gpu' | 'ready',
  percent: number, done?: number, total?: number,
) => void;

export interface IView {
  graphicsRecommendation?(): { device: string; quality: Settings['quality']; fps: 30 | 60 | 90 };
  setResolutionScale?(scale: number): void;
  readonly adaptiveLighting?: boolean;
  prewarmLoadout?(abilityIds: readonly string[], dungeonId?: string, companionIds?: readonly string[]): void;
  setGroundPreview?(shape: ResolvedShape | null): void;
  showLoot?(items:readonly Item[]):void;
  /** create renderer, scene, camera rig, post-processing */
  init(canvas: HTMLCanvasElement, settings: Settings): void;
  /** build (or tear down, when null) the dungeon scene for a session */
  setSession(session: ISessionView | null, preview?: boolean): void;
  prewarmPreview?(ids: readonly string[]): Promise<void> | undefined;
  /** Restart an editor take in the identical seeded layout, retaining the compiled scene. */
  rewindPreview?(session: ISessionView, changedTake?: boolean): void;
  setPreviewCamera?(position: {x:number;y:number;z:number}, target: {x:number;y:number;z:number}): void;
  entryReady?(progress?: SceneProgress): Promise<void> | undefined;
  /** feed sim events from the ticks stepped this frame (spawn VFX, shake, floating numbers…) */
  handleEvents(events: SimEvent[]): void;
  /** apply mouse-look to the camera rig */
  look(dx: number, dy: number, zoom: number, stick?: boolean): void;
  followYaw?(heading: number, dt: number, turning?: boolean): void;
  /** current aim derived from the camera */
  getAim(cursor?: CursorPosition): AimState;
  /** render one frame. realDt = wall-clock seconds; simDt = scaled game seconds this frame (0 while hit-stopped / paused); alpha = interpolation 0..1 between sim ticks */
  render(realDt: number, simDt: number, alpha: number, present?: boolean): void;
  resize(width: number, height: number): void;
  applySettings(settings: Settings): void;
  /** project a world position (+height) to CSS pixels; null when behind the camera */
  project(pos: Vec2, height: number): { x: number; y: number } | null;
  /** renderer stats for the debug hook */
  stats(): { drawCalls: number; triangles: number; fps: number };
  /** camera world position + current shake trauma, for self-tests (3C invariant: camera never inside a solid cell) */
  debugState(): { camera: { x: number; y: number; z: number }; trauma: number };
  /** the environment look in effect, null without a session (self-tests) */
  debugLook?(): LookStatus | null;
  dispose(): void;
}

export interface IAudio {
  /** must be called from a user gesture; safe to call repeatedly */
  unlock(): void;
  applySettings(settings: Settings): void;
  handleEvents(events: SimEvent[], session: ISessionView): void;
  /** per-frame update (adaptive music intensity etc.) */
  update(realDt: number, session: ISessionView | null): void;
  /** UI sounds: 'click' | 'hover' | 'confirm' | 'deny' | 'equip' | 'upgrade' | 'talent' | 'victory' | 'defeat' */
  ui(name: string): void;
  /** music state: 'menu' | 'explore' | 'combat' | 'boss' | 'victory' | 'defeat' | 'none' */
  setMusic(state: string): void;
}

/** what the app shell (src/main.ts) exposes to the UI layer */
export interface IApp {
  openLan?():void; readonly lan?: {profileChanged():void;open():void;readonly session:ISessionView|null;readonly leader:boolean;abandon():void;exit():void};
  readonly meta: IMeta;
  profile: Profile;
  readonly session: ISessionView | null;
  readonly view: IView;
  readonly input: IInput;
  readonly audio: IAudio;
  listDungeons(): DungeonInfo[];
  /** affixes that will be active for a dungeon at a depth (deterministic) */
  affixesFor(dungeonId: string, depth: number): AffixDef[];
  timeLimitFor(dungeonId: string, depth: number): number;
  /** deaths allowed before the Seal breaks at a depth */
  deathLimitFor(depth: number, mode: PartyMode): number;
  /** player-facing description of the solo-only passive for a role (shown wherever Solo mode is explained) */
  soloOathText(role: Role): string;
  startRun(opts: RunOptions): void;
  /** leave the run and return to the hub */
  exitRun(): void;
  setPaused(paused: boolean): void;
  readonly paused: boolean;
  /** persist + apply settings */
  updateSettings(patch: Partial<Settings>): void;
  /** save the profile and notify the UI */
  commitProfile(): void;
  /** last run's reward summary (for the results screen) */
  readonly lastReward: RewardSummary | null;
}

export interface IUi {
  init(root: HTMLElement, app: IApp): void;
  /** show the hub / main menu */
  showHub(): void;
  /** a run was created: switch to the HUD and show the intro card */
  onRunStart(session: ISessionView): void;
  /** per-frame HUD refresh (throttle internally where useful) */
  update(realDt: number, session: ISessionView | null): void;
  handleEvents(events: SimEvent[], session: ISessionView): void;
  /** run finished: show results */
  onRunEnd(result: RunResult, reward: RewardSummary): void;
  setPaused(paused: boolean): void;
}
