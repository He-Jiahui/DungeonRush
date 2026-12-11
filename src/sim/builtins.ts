import { MATERIAL_STATUSES } from './materialStatuses';
import { QUINTAIN_GUARD } from '../core/damage';
import { hasStatusDef, registerBrain, registerEnemies, registerStatuses } from '../core/registry';
import type { StatusDef } from '../core/types';

/** stun applied when accumulated stagger reaches poise */
export const QUINTAIN_ID = 'mob.range.quintain';
export const ST_BARED = 'st.bared';
export const ST_STAGGERED = 'st.staggered';
/** applied by taunt effects; forces topThreat() to return the applier */
export const ST_TAUNTED = 'st.taunted';

/** stagger duration for bosses and mini-bosses (their break window); others use the status default */
export const BOSS_STAGGER_DURATION = 2.5;
/** after a stagger, new stagger is ignored for this long */
export const STAGGER_IMMUNITY = 6;
/** accumulated stagger decays at this fraction of poise per second */
export const STAGGER_DECAY = 0.2;
/** seconds a dead hostile stays in the world before it is despawned */
export const CORPSE_TIME = 4;
/** default lockout of an interrupted ability */
export const INTERRUPT_LOCKOUT = 3;
/** knockback velocity decay rate (1/s); a push of d metres starts at KNOCK_DECAY·d m/s */
export const KNOCK_DECAY = 8;

const SIM_STATUSES: StatusDef[] = [
  {id: ST_BARED, name: 'Bared', description: 'Guard pulled open: every hit on this target deals 20% more damage.',
    icon: '◇', kind: 'debuff', duration: 4, maxStacks: 1, refresh: 'extend', dispellable: true, vfx: 'bared', tags: ['bared']},
  {
    id: ST_STAGGERED,
    name: 'Staggered',
    description: 'Reeling: cannot act, and is Bared.',
    icon: '💫',
    kind: 'debuff',
    duration: 1.2,
    stun: true,
    vfx: 'stun',
    tags: ['cc', 'stagger'],
  },
  {
    id: ST_TAUNTED,
    name: 'Provoked',
    description: 'Forced to attack the one who provoked it.',
    icon: '❗',
    kind: 'debuff',
    duration: 3,
    taunt: true,
    vfx: 'mark',
    tags: ['taunt'],
  },
];

/** registers the statuses the simulation itself relies on; repeated calls are no-ops */
export function registerSimContent(): void {
  if (hasStatusDef(ST_STAGGERED)) return;
  registerBrain('brain.none',()=>({update(){}}));
  registerStatuses([...SIM_STATUSES,...MATERIAL_STATUSES]);
  registerEnemies([{id: QUINTAIN_ID, name: 'Practice Quintain', tier: 'normal',
    stats: {maxHp: 1e9, power: 0, crit: 0, armor: QUINTAIN_GUARD, poise: 200},
    radius: 0.6, abilities: [], brain: 'brain.none', forces: 0, aggroRadius: 0, tags: ['dummy'],
    visual: {archetype:'golem',build:'medium',primary:0x8a6f4d,secondary:0x3d2f22}}]);
}
