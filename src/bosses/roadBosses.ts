import { partyWide } from './kit';
import { registerAbilities, registerEnemies } from '../core/registry';
import type { EnemyDef } from '../core/types';
import { roadAttack } from '../ai/roadRoster';
import { registerBossBrain, type BossScript, type DeckCard } from './brain';
import { roadBosses } from './roadInfo';

export const roadScripts: BossScript[] = roadBosses.map((b) => {
  const final = b.phases.length === 3;
  const deck: DeckCard[] = [{ ability: b.id + '.signature', kind: 'signature', reach: Infinity, weight: 1, aim: 'far' }];
  return {
    id: b.id,
    enrageAt: final ? 220 : 120,
    enrageText: b.enrage,
    gap: 0.9,
    seekSight: true,
    phases: b.phases.map(([name, at, move], i) => {
      deck.unshift({
        ability: b.id + '.' + (i + 1),
        kind: move === 'shot' ? 'ranged' : 'area',
        reach: move === 'shot' ? 22 : 12,
        weight: 2,
        aim: 'threat',
      });
      return {
        name,
        at,
        deck: final ? [deck[0], { ability: 'mech.007', kind: 'area', reach: Infinity, weight: 2, aim: 'threat' }, ...deck.slice(1)] : [...deck],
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
      roadAttack(b.id + '.' + (k + 1), name, move, move === 'charge' || move === 'ring' || move === 'sweep' ? (final ? 2.2 : 1.9) : (final ? 1.25 : 1.1), true),
    );
    const signature = roadAttack(b.id + '.signature', b.phases[0][0], 'mark', 1.35, true);
    if (final) {
      // Each phase's charge/sweep leaves a second, fixed footprint.
      for (const [phase, skill] of skills.entries()) {
        if (phase > 0) skill.effects.push({
          type: 'zone', at: 'aim', shape: { kind: 'circle', radius: 2.2 }, delay: 1.35, duration: 0,
          visual: 'shockwave', onTick: [{ type: 'damage', shape: { kind: 'target' }, amount: { power: 1.25 }, canCrit: false }],
        });
      }
    }
    if (b.id === 'boss.cinderhorn') {
      skills[0].description = 'Leave the marked lane before the bull charges. A missed charge leaves it winded and taking 30% more damage.';
    }
    signature.tags = ['signature', 'ranged', 'aoe'];
    signature.pattern = 'MP-008';
    signature.description = 'Interrupt the call or prepare a shield or damage reduction for the whole party.';
    signature.targeting = 'none';
    signature.telegraph = 'none';
    signature.effects = [partyWide(1.35, 'physical')];
    signature.castTime = 2.6;
    signature.cooldown = 15;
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
        abilities: [...skills.map((s) => s.id), ...(final ? ['mech.007'] : [])],
        brain: b.id,
        visual: b.visual,
      },
    ]);
    registerBossBrain(roadScripts[i]);
  }
}
