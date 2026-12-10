import { allAbilities, allStatuses, allAffixes, allEnemies } from '../core/registry';
import { patterns, type Severity } from './library';
import { bossScript as dross } from '../bosses/dross';
import { bossScript as abbot } from '../bosses/abbot';
import { bossScript as vharn } from '../bosses/vharn';
import { bossScript as ysolde } from '../bosses/ysolde';
import { bossScript as bellwarden } from '../bosses/bellwarden';
import { bossScript as eclipsed } from '../bosses/eclipsed';
import { roadScripts } from '../bosses/roadBosses';
import { keystoneBossScripts } from '../bosses/keystoneGuardians';

export const mechanicDecks = [dross, abbot, vharn, ysolde, bellwarden, eclipsed, ...roadScripts, ...keystoneBossScripts];
const native = new Map<string, string>();
for (const row of patterns.values()) for (const id of row.existing ?? []) native.set(id, row.id);
const traits: Record<string, string> = {
  split: 'MP-043',
  bond: 'MP-053',
  reassemble: 'MP-044',
  aura: 'MP-052',
  phase: 'MP-027',
  caller: 'MP-040',
  summoner: 'MP-041',
};
const signatures = /^boss\.\w+\.(litany|pyre|knell|hymn|heart)$/;
export function bindMechanics() {
  const abilities = allAbilities();
  for (const a of abilities) {
    const id =
      native.get(a.id) ?? (signatures.test(a.id) ? 'MP-008' : a.id === 'e.templar.charge' ? 'MP-021' : undefined);
    if (!id) continue;
    a.pattern = id;
    const row = patterns.get(id)!;
    const floor = { brush: 0.5, strike: 0.6, breaker: 1, knell: 2.6 }[row.severity];
    if (a.castTime < floor && row.lead !== 'L0')
      a.severity = ({ brush: 'brush', strike: 'brush', breaker: 'strike', knell: 'breaker' } as const)[
        row.severity
      ] as Severity;
  }
  for (const s of allStatuses())
    s.pattern ??=
      native.get(s.id) ??
      native.get(s.id.replace(/^st\.affix\./, 'affix.')) ??
      (s.id === 'st.boss.ward' ? 'MP-039' : s.schoolVulnerability ? 'MP-084' : undefined);
  for (const a of allAffixes()) a.pattern = native.get(a.id);
  for (const e of allEnemies())
    e.patterns = [...new Set((e.traits ?? []).flatMap((t) => (traits[t] ? [traits[t]] : [])))];
  const defs = new Map(abilities.map((a) => [a.id, a]));
  for (const script of mechanicDecks)
    for (const phase of script.phases)
      for (const card of phase.deck) {
        card.pattern =
          defs.get(card.ability)?.pattern ??
          (card.aim === 'random' && defs.get(card.ability)?.telegraph && defs.get(card.ability)?.telegraph !== 'none'
            ? 'MP-106'
            : undefined);
      }
}
