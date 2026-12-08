import { MATERIAL_STATUSES } from './materialStatuses';
import { hasStatusDef, registerStatuses } from '../core/registry';
import type { StatusDef } from '../core/types';

/** stun applied when accumulated stagger reaches poise */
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
  registerStatuses([...SIM_STATUSES,...MATERIAL_STATUSES]);
}
