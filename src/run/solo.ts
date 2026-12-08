/**
 * Solo mode's answer to the missing party: the Lone Vigil, a visible passive the run director puts on a player who
 * delves alone. It supplies what companions would (sustain, a safety net, and for the support roles the damage a
 * damage dealer would bring), tuned per role, and every part of it is stated in the status description. It is tuned
 * so a solo run takes about as long as a party run or a little longer: going alone is never the faster choice.
 */
import type { Entity, IWorld, Role, SimEventOf, StatusDef } from '../core/types';

interface VigilSpec {
  /** multiplier on damage dealt */
  dealt: number;
  /** multiplier on damage taken */
  taken: number;
  /** share of damage dealt returned as healing */
  leech: number;
}

/** the healer heals itself, so it trades the leech for the damage a missing damage dealer would bring */
export const SOLO_VIGIL: Readonly<Record<Role, VigilSpec>> = {
  tank: { dealt: 2.6, taken: 0.85, leech: 0.12 },
  dps: { dealt: 1, taken: 0.8, leech: 0.08 },
  healer: { dealt: 2.7, taken: 0.75, leech: 0 },
};

/** health restored per combo detonation and per kill, as a share of max health */
const COMBO_HEAL = 0.05;
const KILL_HEAL = 0.03;
/** out of combat: share of max health restored per second, once nothing has been fighting for CALM_AFTER seconds */
const CALM_REGEN = 0.12;
const CALM_AFTER = 2;
/** Last Light: fires when a blow leaves the delver under this share of health, then rests for the cooldown */
const LAST_LIGHT_AT = 0.3;
const LAST_LIGHT_COOLDOWN = 90;
const LAST_LIGHT_TIME = 4;
const LAST_LIGHT_HEAL = 0.4;
const LAST_LIGHT_TAKEN = 0.5;
/** the bleed Last Light closes (the Gnawing Wounds affix) */
const ST_GNAW = 'st.affix.gnaw';
/** pooled vigil healing lands as one heal every PULSE seconds instead of a number per hit */
const PULSE = 0.5;

export const SOLO_PASSIVE_NAME = 'Lone Vigil';
export const SOLO_HEAL_SOURCE = 'solo.vigil';
export const ST_LAST_LIGHT = 'st.solo.lastlight';
export const ST_LAST_LIGHT_SPENT = 'st.solo.lastlight.spent';
export const vigilStatusId = (role: Role): string => 'st.solo.vigil.' + role;

const pct = (x: number): string => Math.round(x * 100) + '%';

/** the player-facing text of a role's vigil, built from the same numbers the runtime uses */
export function vigilDescription(role: Role): string {
  const o = SOLO_VIGIL[role];
  const parts = ['You fight without a party. Take ' + pct(1 - o.taken) + ' less damage' + (o.dealt > 1 ? ' and deal ' + pct(o.dealt - 1) + ' more [×]' : '') + '.'];
  if (o.leech > 0) parts.push(pct(o.leech) + ' of the damage you deal heals you.');
  parts.push('Each combo restores ' + pct(COMBO_HEAL) + ' health and each kill ' + pct(KILL_HEAL) + '; out of combat you recover ' + pct(CALM_REGEN) + ' health per second.');
  parts.push('A blow that leaves you alive below ' + pct(LAST_LIGHT_AT) + ' health calls Last Light, at most once every ' + LAST_LIGHT_COOLDOWN + ' s (dying does not reset it).');
  return parts.join(' ');
}

const ROLES: readonly Role[] = ['tank', 'dps', 'healer'];

export const SOLO_STATUSES: readonly StatusDef[] = [
  ...ROLES.map((role): StatusDef => ({
    id: vigilStatusId(role),
    name: SOLO_PASSIVE_NAME,
    description: vigilDescription(role),
    icon: '🜂',
    kind: 'buff',
    duration: Infinity,
    mods: [{ stat: 'damageTakenMult', mul: SOLO_VIGIL[role].taken }, { stat: 'damageDealtMult', mul: SOLO_VIGIL[role].dealt }],
    tags: ['passive', 'solo'],
  })),
  {
    id: ST_LAST_LIGHT,
    name: 'Last Light',
    description: 'Your vigil answers: your bleeding wounds close, and you take ' + pct(1 - LAST_LIGHT_TAKEN) + ' less damage and recover ' + pct(LAST_LIGHT_HEAL) + ' health over ' + LAST_LIGHT_TIME + ' s.',
    icon: '🕯',
    kind: 'buff',
    duration: LAST_LIGHT_TIME,
    mods: [{ stat: 'damageTakenMult', mul: LAST_LIGHT_TAKEN }],
    hot: { interval: 1, amount: { targetMaxHpPct: LAST_LIGHT_HEAL / LAST_LIGHT_TIME } },
    vfx: 'ward',
    tags: ['solo'],
  },
  {
    id: ST_LAST_LIGHT_SPENT,
    name: 'Last Light Spent',
    description: 'Last Light can answer again when this fades. It keeps counting down through death.',
    icon: '🌑',
    kind: 'debuff',
    duration: LAST_LIGHT_COOLDOWN,
    tags: ['solo'],
  },
];

export interface SoloContext {
  /** false during the intro, a wipe or after the run ended */
  live(): boolean;
}

export interface SoloRuntime {
  onDamage(ev: SimEventOf<'damage'>): void;
  onCombo(ev: SimEventOf<'combo'>): void;
  onHostileDeath(e: Entity, killerId: number | null): void;
  update(dt: number): void;
}

export function createSoloRuntime(world: IWorld, player: Entity, ctx: SoloContext): SoloRuntime {
  const role: Role = player.role ?? 'dps';
  const vigil = SOLO_VIGIL[role];
  world.applyStatus(player, vigilStatusId(role), { srcId: player.id });
  let pool = 0;
  let pulse = PULSE;
  let calm = 0;
  /** world time when Last Light can answer again; the runtime owns it because death clears timed statuses */
  let readyAt = -Infinity;

  const grant = (share: number): void => {
    if (player.alive) pool += player.stats.maxHp * share;
  };

  function lastLight(): void {
    if (!player.alive || player.hp >= player.stats.maxHp * LAST_LIGHT_AT || world.time < readyAt) return;
    readyAt = world.time + LAST_LIGHT_COOLDOWN;
    world.removeStatus(player, ST_GNAW);
    world.applyStatus(player, ST_LAST_LIGHT, { srcId: player.id });
    world.applyStatus(player, ST_LAST_LIGHT_SPENT, { srcId: player.id });
    world.announce({key:'announce.lastLight'}, 'success', 1.5);
  }

  /** after a death or wipe strips the marker, put it back with the time that is really left */
  function keepSpentMarker(): void {
    const left = readyAt - world.time;
    if (left > 0 && player.alive && !world.hasStatus(player, ST_LAST_LIGHT_SPENT)) {
      world.applyStatus(player, ST_LAST_LIGHT_SPENT, { srcId: player.id, duration: left });
    }
  }

  return {
    onDamage(ev) {
      if (!ctx.live()) return;
      if (ev.targetId === player.id) {
        if (!ev.killed) lastLight();
        return;
      }
      if (ev.srcId !== player.id || vigil.leech <= 0 || !player.alive) return;
      const target = world.getEntity(ev.targetId);
      if (target && target.team !== player.team) pool += (ev.amount + ev.absorbed) * vigil.leech;
    },
    onCombo(ev) {
      if (ctx.live() && ev.srcId === player.id) grant(COMBO_HEAL);
    },
    onHostileDeath(e, killerId) {
      if (ctx.live() && killerId === player.id && e.team !== player.team) grant(KILL_HEAL);
    },
    update(dt) {
      keepSpentMarker();
      if (!ctx.live() || !player.alive) {
        pool = 0;
        calm = 0;
        return;
      }
      calm = world.hostiles().some((h) => h.inCombat) ? 0 : calm + dt;
      if (calm >= CALM_AFTER) pool += player.stats.maxHp * CALM_REGEN * dt*(1+(player.stats.upwell??0)/1500);
      pulse -= dt;
      if (pulse > 0) return;
      pulse += PULSE;
      const missing = player.stats.maxHp - player.hp;
      const amount = Math.min(pool, missing);
      pool = 0;
      if (amount >= 1 && Number.isFinite(amount)) world.heal(player.id, player, amount, { abilityId: SOLO_HEAL_SOURCE, canCrit: false });
    },
  };
}
