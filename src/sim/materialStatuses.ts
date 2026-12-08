import type { Entity, StatusDef } from '../core/types';

const debuff = (
  id: string,
  name: string,
  description: string,
  duration: number,
  extra: Partial<StatusDef>,
): StatusDef => ({ id, name, description, duration, kind: 'debuff', dispellable: true, ...extra });
const buff = (
  id: string,
  name: string,
  description: string,
  duration: number,
  extra: Partial<StatusDef> = {},
): StatusDef => ({ id, name, description, duration, kind: 'buff', ...extra });

export const MATERIAL_STATUSES: StatusDef[] = [
  debuff('st.frozen', 'Frozen', 'Encased in ice. A detonator shatters it.', 1.2, {
    stun: true,
    primer: 'chill',
    surface: 'frozen',
    icon: '❄',
  }),
  debuff('st.calcifying', 'Calcifying', 'Stone rises with each stack and hardens at the third.', 6, {
    maxStacks: 3,
    onMaxStacks: 'st.petrified',
    surface: 'calcify',
    surfaceBy: 'stacks',
    slow: 0.12,
    icon: '◩',
  }),
  debuff('st.petrified', 'Petrified', 'Turned to stone. Cannot act and takes less damage.', 1.5, {
    stun: true,
    surface: 'petrified',
    mods: [{ stat: 'damageTakenMult', mul: 0.5 }],
    icon: '◆',
  }),
  debuff('st.unmoored', 'Unmoored', 'Silenced and partly out of reach.', 2, {
    silence: true,
    surface: 'phased',
    mods: [{ stat: 'damageTakenMult', mul: 0.7 }],
    icon: '◌',
  }),
  buff('st.cc_grace', 'Steadied', 'Resists hard control and stagger.', 6, { icon: '◇' }),
  debuff('st.e.pinned', 'Pinned', 'Movement is slowed.', 2.5, { slow: 0.45 }),
  debuff('st.e.netted', 'Netted', 'Caught in a net. Cannot move.', 1.5, { root: true }),
  debuff('st.e.pounced', 'Pounced', 'Pinned in place.', 1, { root: true }),
  debuff('st.e.webbed', 'Webbed', 'Sticky strands slow movement.', 1, { slow: 0.4 }),
  debuff('st.e.interdicted', 'Interdicted', 'Cannot cast spells.', 2, { silence: true }),
  buff('st.e.tempered', 'Tempered', 'Takes less damage.', 8, { mods: [{ stat: 'damageTakenMult', mul: 0.7 }] }),
  buff('st.e.goaded', 'Goaded', 'Moves faster and deals more damage [×].', 6, {
    mods: [
      { stat: 'damageDealtMult', mul: 1.2 },
      { stat: 'moveSpeed', mul: 1.2 },
    ],
  }),
  buff('st.e.illumined', 'Illumined', 'Acts faster.', 6, { mods: [{ stat: 'haste', add: 0.2 }] }),
  buff('st.e.communion', 'Communion', 'Heals from damage dealt.', 6),
  buff('st.e.shelled', 'Shelled', 'A shell absorbs incoming damage.', 8, { vfx: 'shield' }),
  debuff('st.e.litany', 'Eclipse Litany', 'Receives less healing.', 6, {}),
  debuff('st.e.cowed', 'Cowed', 'Fear slows movement.', 3, { slow: 0.25 }),
  debuff('st.e.spored', 'Spored', 'Spores slow movement.', 3, { slow: 0.25 }),
];

export const hardControl = (d: StatusDef) =>
  d.id !== 'st.staggered' && d.kind === 'debuff' && !!(d.stun || d.root || d.silence);
export const protectedControl = (d: StatusDef) => d.id === 'st.calcifying' || hardControl(d);
export function immuneToMaterial(target: Pick<Entity, 'tier' | 'visual' | 'statuses'>, kind: string | undefined, status: string): boolean {
  if (target.tier === 'boss' || target.tier === 'miniboss')
    return ['st.frozen', 'st.calcifying', 'st.petrified', 'st.unmoored', 'st.phased'].includes(status);
  if (status === 'st.calcifying' || status === 'st.petrified') return kind === 'construct' || kind === 'elemental';
  return (
    status === 'st.frozen' &&
    target.visual.surface?.skin === 'ghost' &&
    target.statuses.some((s) => s.id === 'st.phased')
  );
}
