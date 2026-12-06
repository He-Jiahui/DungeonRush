/** Display info for the run director / HUD. Names are fixed by design/plan.md; titles and intro lines are original. */
export interface BossInfo {
  name: string;
  title: string;
  phases: number;
  /** one short line shown on engage */
  intro: string;
}

export const BOSS_INFO: Record<string, BossInfo> = {
  'boss.dross': {
    name: 'Kiln-Warden Dross',
    title: 'Keeper of the Kiln Gate',
    phases: 2,
    intro: 'The kiln wakes. Feed it, or be fed to it.',
  },
  'boss.vharn': {
    name: 'Vharn the Unquenched',
    title: 'Lord of the Last Forge',
    phases: 3,
    intro: 'Every flame you smother, I light again.',
  },
  'boss.abbot': {
    name: 'The Silt Abbot',
    title: 'Keeper of the Sunken Choir',
    phases: 2,
    intro: 'Kneel in the silt. The tide will finish the prayer.',
  },
  'boss.ysolde': {
    name: 'Ysolde of the Still Water',
    title: 'Sovereign Beneath the Mere',
    phases: 3,
    intro: 'Be still. The water remembers every struggle.',
  },
};
