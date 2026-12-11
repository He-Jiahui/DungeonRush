import {dungeonAsset} from './campaignLayout';
import {getStatus} from '../core/registry';
/**
 * Run modifiers ("affixes"): six original modifiers built from general action-RPG methods. Each one has an honest
 * tell (a ground telegraph or a visible aura/debuff) and a clear answer for the party.
 */
import { hashString, makeRng, vdistSq } from '../core/math';
import type { AffixDef, Entity, IWorld, SimEventOf, StatusDef, Vec2, ZoneEffect } from '../core/types';
import { QUINTAIN_ID } from '../sim/builtins';
import { pressureShare } from '../bosses/arena';

export const AFFIX_DEFS: readonly AffixDef[] = [
  {
    id: 'affix.lastgasp',
    name: 'Last Gasp',
    description: 'Fallen foes (not minions) collapse into a dark burst 1.6 s after they die. Step off the bodies before the ring closes.',
    icon: '✸',
    minDepth: 3,
  },
  {
    id: 'affix.groundswell',
    name: 'Groundswell',
    description: 'In combat the floor heaves under every hero every 20 s. A ring marks each spot 1.8 s before it erupts: sidestep it.',
    icon: '⟰',
    minDepth: 3,
  },
  {
    id: 'affix.kinship',
    name: 'Blood Kinship',
    description: 'When a foe dies, its allies within 10 m hit harder and act faster for 20 s (stacks). Bring packs down together, or pull them apart.',
    icon: '⚭',
    minDepth: 3,
  },
  {
    id: 'affix.gnaw',
    name: 'Gnawing Wounds',
    description: 'Enemy hits leave a stacking bleed that lasts until the victim is healed back above 80% health or cleansed. A smaller party bleeds less.',
    icon: '✂',
    minDepth: 3,
  },
  {
    id: 'affix.cornered',
    name: 'Cornered',
    description: 'Foes below 25% health fly into a frenzy: more damage, faster attacks and movement. Finish them quickly or keep them controlled.',
    icon: '‼',
    minDepth: 6,
  },
  {
    id: 'affix.aegis',
    name: 'Aegis-Bound',
    description: 'Elites carry a ward worth 30% of their health. Breaking the ward staggers them.',
    icon: '⛨',
    minDepth: 6,
  },
];

export const AFFIX_STATUSES: readonly StatusDef[] = [
  {
    id: 'st.affix.kinship',
    name: 'Blood Kinship',
    description: 'Avenging a fallen ally: +10% damage [×] and +8% haste per stack.',
    kind: 'buff',
    duration: 20,
    maxStacks: 6,
    mods: [{ stat: 'damageDealtMult', mul: 1.1 }, { stat: 'haste', add: 0.08 }],
    vfx: 'enrage',
    tags: ['affix'],
  },
  {
    id: 'st.affix.cornered',
    name: 'Cornered',
    description: 'Frenzied at low health: +30% damage [×], +25% haste, +15% movement speed.',
    kind: 'buff',
    duration: Infinity,
    mods: [{ stat: 'damageDealtMult', mul: 1.3 }, { stat: 'haste', add: 0.25 }, { stat: 'moveSpeed', mul: 1.15 }],
    vfx: 'enrage',
    tags: ['affix'],
  },
  {
    id: 'st.affix.aegis',
    name: 'Aegis Ward',
    description: 'Warded. Breaking the ward staggers this foe.',
    kind: 'buff',
    duration: Infinity,
    vfx: 'ward',
    tags: ['affix'],
  },
  {
    id: 'st.affix.gnaw',
    name: 'Gnawing Wound',
    description: 'Bleeding every second per stack. Ends when healed back above 80% health, or by a cleanse.',
    kind: 'debuff',
    duration: 30,
    maxStacks: 8,
    dispellable: true,
    vfx: 'bleed',
    tags: ['affix'],
  },
];

/** number of affixes active at a depth: 1 / 2 / 3 from depth 3 / 6 / 10 */
export function affixCount(depth: number): number {
  if (depth >= 50) return 6;
  if (depth >= 35) return 5;
  if (depth >= 20) return 4;
  if (depth >= 10) return 3;
  if (depth >= 6) return 2;
  if (depth >= 3) return 1;
  return 0;
}

/** affixes active for (dungeon, depth): a deterministic, duplicate-free draw seeded by hash(dungeonId, depth) */
export function affixesFor(dungeonId: string, depth: number): AffixDef[] {
  const d = Math.floor(Number.isFinite(depth) ? depth : 0);
  const campaign=dungeonAsset(dungeonId);if(campaign)return campaign.penalties.filter(p=>p.depth<=d).map(p=>{const s=getStatus(p.status);return {id:s.id,name:s.name,description:s.description,icon:s.icon,minDepth:p.depth};});
  const pool = AFFIX_DEFS.filter((a) => a.minDepth <= d).sort((a, b) => (a.id < b.id ? -1 : 1));
  const rng = makeRng(hashString('affix|' + dungeonId + '|' + d));
  const out: AffixDef[] = [];
  const n = Math.min(affixCount(d), pool.length);
  while (out.length < n) out.push(pool.splice(rng.int(0, pool.length - 1), 1)[0]);
  return out;
}

// ───────────── runtime ─────────────

const LASTGASP_RADIUS = 3;
const LASTGASP_DELAY = 1.6;
const LASTGASP_DAMAGE = 90;
const GROUNDSWELL_PERIOD = 20;
const GROUNDSWELL_FIRST = 8;
const GROUNDSWELL_RADIUS = 2.6;
const GROUNDSWELL_DELAY = 1.8;
const GROUNDSWELL_DAMAGE = 120;
const KINSHIP_RADIUS = 10;
const AEGIS_FRACTION = 0.3;
/** shield lifetime long enough to outlast any fight */
const AEGIS_DURATION = 3600;
const AEGIS_STAGGER = 2.5;
const CORNERED_HP = 0.25;
const GNAW_PER_STACK = 4;
const GNAW_CLEAR_HP = 0.8;

const LASTGASP_ZONE: ZoneEffect = {
  type: 'zone',
  at: 'self',
  shape: { kind: 'circle', radius: LASTGASP_RADIUS },
  delay: LASTGASP_DELAY,
  duration: 0,
  onTick: [{ type: 'damage', shape: { kind: 'target' }, amount: { base: LASTGASP_DAMAGE }, school: 'shadow', canCrit: false, feel: 'medium' }],
  visual: 'void_pool',
};

export const GROUNDSWELL_ZONE: ZoneEffect = {
  type: 'zone',
  at: 'self',
  shape: { kind: 'circle', plane:'ground', radius: GROUNDSWELL_RADIUS },
  delay: GROUNDSWELL_DELAY,
  duration: 0,
  onTick: [{ type: 'damage', shape: { kind: 'target' }, amount: { base: GROUNDSWELL_DAMAGE }, school: 'physical', canCrit: false, feel: 'medium', knockback: 1.5 }],
  visual: 'quake',
};

export interface AffixContext {
  world: IWorld;
  /** hostile damage multiplier of the run (depth × party mode); affix damage scales with it */
  dmgMult(): number;
  /** false during the intro, a wipe or after the run ended: affixes stay quiet */
  live(): boolean;
}

export interface AffixRuntime {
  readonly ids: readonly string[];
  onHostileSpawn(e: Entity): void;
  /** a hostile was reset after a wipe (healed and sent home) */
  onHostileReset(e: Entity): void;
  onHostileDeath(e: Entity, pos: Vec2): void;
  onDamage(ev: SimEventOf<'damage'>): void;
  update(dt: number): void;
  /** true when onDamage needs to be fed */
  readonly wantsDamage: boolean;
}

const isSummon = (e: Entity): boolean => e.tags.some((t) => t.startsWith('summoner:'));
const isBoss = (e: Entity): boolean => e.tier === 'boss' || e.tier === 'miniboss';

export function createAffixRuntime(ids: readonly string[], ctx: AffixContext): AffixRuntime {
  const has = (id: string): boolean => ids.includes(id);
  const { world } = ctx;
  const warded = new Set<number>();
  let kitGnaw=false;
  let swellTimer = GROUNDSWELL_FIRST;
  let swellWasInCombat = false;
  let cornerTimer = 0;
  let gnawTimer = 1;

  function ward(e: Entity): void {
    if (e.tier !== 'elite' || !e.alive || warded.has(e.id)) return;
    world.addShield(e, e.stats.maxHp * AEGIS_FRACTION, AEGIS_DURATION, null);
    world.applyStatus(e, 'st.affix.aegis', { srcId: null });
    warded.add(e.id);
  }

  function updateAegis(): void {
    for (const id of warded) {
      const e = world.getEntity(id);
      if (!e || !e.alive) {
        warded.delete(id);
        continue;
      }
      if (e.shield > 0) continue;
      warded.delete(id);
      world.removeStatus(e, 'st.affix.aegis');
      world.applyStatus(e, 'st.staggered', { srcId: null, duration: AEGIS_STAGGER });
    }
  }

  function updateGroundswell(dt: number): void {
    const party = world.party();
    const fighting = party.some((p) => p.inCombat) || world.hostiles().some((h) => h.inCombat);
    if (!fighting) {
      swellWasInCombat = false;
      return;
    }
    if (!swellWasInCombat) {
      swellWasInCombat = true;
      swellTimer = GROUNDSWELL_FIRST;
    }
    swellTimer -= dt;
    if (swellTimer > 0) return;
    swellTimer += GROUNDSWELL_PERIOD;
    const owners = world.hostiles().filter((h) => h.inCombat && h.defId !== QUINTAIN_ID);
    if (owners.length === 0) return;
    for (const p of party) {
      let owner: Entity | null = null;
      let best = Infinity;
      for (const h of owners) {
        const d = vdistSq(h.pos, p.pos);
        if (d < best) {
          best = d;
          owner = h;
        }
      }
      if (!owner) continue;
      world.spawnZone({ ownerId: owner.id, team: 'hostile', pos: { x: p.pos.x, z: p.pos.z }, def: GROUNDSWELL_ZONE, school: 'physical', abilityId: 'affix.groundswell', amountMult: ctx.dmgMult() });
    }
  }

  function updateCornered(dt: number): void {
    cornerTimer -= dt;
    if (cornerTimer > 0) return;
    cornerTimer = 0.25;
    for (const h of world.hostiles()) {
      if (h.defId === QUINTAIN_ID || !h.inCombat || isBoss(h) || h.hp > h.stats.maxHp * CORNERED_HP) continue;
      if (!world.hasStatus(h, 'st.affix.cornered')) world.applyStatus(h, 'st.affix.cornered', { srcId: null });
    }
  }

  function updateGnaw(dt: number): void {
    gnawTimer -= dt;
    if (gnawTimer > 0) return;
    gnawTimer += 1;
    for (const p of world.party()) {
      const st = world.getStatus(p, 'st.affix.gnaw');
      if (!st) continue;
      if (p.hp >= p.stats.maxHp * GNAW_CLEAR_HP) {
        world.removeStatus(p, 'st.affix.gnaw');
        continue;
      }
      // like a boss's party-wide pressure, the bleed is sized for a party with a healer: fewer heroes, lighter bleed
      world.dealDamage(null, p, st.stacks * GNAW_PER_STACK * ctx.dmgMult() * pressureShare(world), {
        school: 'physical', dot: true, raw: true, ignoreArmor: true, abilityId: 'affix.gnaw', feel: 'none',
      });
    }
  }

  return {
    ids,
    get wantsDamage(){return has('affix.gnaw')||kitGnaw;},
    onHostileSpawn(e) {
      if (has('affix.aegis')||e.tags.includes('pattern.MP-038')) ward(e);
      if(e.tags.includes('pattern.MP-086'))kitGnaw=true;
    },
    onHostileReset(e) {
      // a reset strips shields and statuses: re-ward without treating the lost ward as broken
      warded.delete(e.id);
      if (has('affix.aegis')||e.tags.includes('pattern.MP-038')) ward(e);
      if(e.tags.includes('pattern.MP-086'))kitGnaw=true;
    },
    onHostileDeath(e, pos) {
      if (e.defId === QUINTAIN_ID || !ctx.live() || isSummon(e) || isBoss(e)) return;
      if (has('affix.lastgasp') && (e.tier === 'normal' || e.tier === 'elite')) {
        world.spawnZone({ ownerId: e.id, team: 'hostile', pos: { x: pos.x, z: pos.z }, def: LASTGASP_ZONE, school: 'shadow', abilityId: 'affix.lastgasp', amountMult: ctx.dmgMult() });
      }
      if (has('affix.kinship')) {
        const r2 = KINSHIP_RADIUS * KINSHIP_RADIUS;
        for (const h of world.hostiles()) {
          if (h.defId !== QUINTAIN_ID && h.id !== e.id && !isBoss(h) && vdistSq(h.pos, pos) <= r2) world.applyStatus(h, 'st.affix.kinship', { srcId: null, stacks: 1 });
        }
      }
    },
    onDamage(ev) {
      if (!ctx.live() || ev.dot || ev.amount <= 0 || ev.srcId === null) return;
      const src = world.getEntity(ev.srcId);
      const target = world.getEntity(ev.targetId);
      if (!src || !target || src.team !== 'hostile' || target.team !== 'party' || !target.alive) return;
      if(!has('affix.gnaw')&&!src.tags.includes('pattern.MP-086'))return;
      world.applyStatus(target, 'st.affix.gnaw', { srcId: src.id, stacks: 1 });
    },
    update(dt) {
      if (!ctx.live()) return;
      if (warded.size) updateAegis();
      if (has('affix.groundswell')) updateGroundswell(dt);
      if (has('affix.cornered')) updateCornered(dt);
      if (has('affix.gnaw')||kitGnaw) updateGnaw(dt);
    },
  };
}
