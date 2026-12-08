import { registerAbilities, registerEnemies } from '../core/registry';
import type { EnemyDef } from '../core/types';
import { roadAttack } from '../ai/roadRoster';
import { registerBossBrain, type BossScript, type DeckCard } from './brain';
import { roadBosses } from './roadInfo';

export const roadScripts: BossScript[] = roadBosses.map((b) => {
  const final = b.phases.length === 3;
  const deck: DeckCard[] = [{ ability: b.id + '.signature', kind: 'signature', reach: 23, weight: 1, aim: 'far' }];
  return {
    id: b.id,
    enrageAt: final ? 220 : 120,
    enrageText: b.enrage,
    gap: 0.9,
    seekSight: true,
    phases: b.phases.map(([name, at, move], i) => {
      deck.push({
        ability: b.id + '.' + (i + 1),
        kind: move === 'shot' ? 'ranged' : 'area',
        reach: move === 'shot' ? 22 : 12,
        weight: 2,
        aim: 'threat',
      });
      return {
        name,
        at,
        deck: [...deck],
        ...(i ? { announce: name, quicken: true } : {}),
        ...(b.id === 'boss.wickless' && i === 1 ? { adds: [{ id: b.add, count: 2 }] } : {}),
        ...(final && i === 1
          ? {
              intermission: {
                announce: name,
                minTime: b.id === 'boss.halflit' ? 4 : 2,
                maxTime: 12,
                toCentre: false,
                adds:
                  b.id === 'boss.halflit'
                    ? []
                    : [
                        { id: b.add, count: 2 },
                        ...(b.id === 'boss.burgrave' ? [{ id: 'mob.town.wickless.snuffer', count: 1 }] : []),
                      ],
              },
            }
          : {}),
      };
    }),
  };
});
export function registerRoadBosses() {
  for (const [i, b] of roadBosses.entries()) {
    const final = b.phases.length === 3;
    const skills = b.phases.map(([, , move, name], k) =>
      roadAttack(b.id + '.' + (k + 1), name, move, final ? 1.15 : 1, true),
    );
    const signature = roadAttack(b.id + '.signature', b.phases[0][0], 'mark', 1.35, true);
    signature.tags = ['signature', 'ranged'];
    signature.cooldown = 18;
    signature.interruptible = true;
    signature.feel = 'large';
    skills.push(signature);
    registerAbilities(skills);
    registerEnemies([
      {
        id: b.id,
        name: b.name,
        kind: b.kind,
        faction: b.faction,
        tier: final ? 'boss' : 'miniboss',
        forces: 0,
        radius: 1.5,
        aggroRadius: 12,
        knockbackImmune: true,
        tags: ['boss'],
        stats: { maxHp: final ? 30000 : 12000, power: 100, armor: 0.1, moveSpeed: 4, crit: 0, poise: 300 },
        abilities: skills.map((s) => s.id),
        brain: b.id,
        visual: b.visual,
      },
    ]);
    registerBossBrain(roadScripts[i]);
  }
}
