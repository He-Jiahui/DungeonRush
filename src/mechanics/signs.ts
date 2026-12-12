import { kickWindow } from '../core/castResponse';
import { phaseCards } from '../bosses/brain';
import type { ReplicatedEntity, Role, Settings } from '../core/types';
import { getEnemy, hasEnemy, hasStatusDef, getStatus } from '../core/registry';
import { pattern, severityOrder, bandOf, severityOf } from './library';
import {mechanicDecks} from './bindings';
const seatSigns = {
  tank: ['maul', 'cleft', 'fray', 'rage', 'ward'],
  healer: ['rot', 'burst', 'drain', 'snare', 'share'],
  dps: ['cast', 'muster', 'spur', 'ward', 'hunt'],
};
export function entityPatterns(e: ReplicatedEntity) {
  return [
    ...new Set([
      ...e.abilities.map((a) => a.def.pattern),
      ...(hasEnemy(e.defId) ? (getEnemy(e.defId).patterns ?? []) : []),
      ...e.tags.filter((t) => t.startsWith('pattern.')).map((t) => t.slice(8)),
      ...e.statuses.map((s) => (hasStatusDef(s.id) ? getStatus(s.id).pattern : undefined)),
    ]),
  ].flatMap((id) => {
    const r = pattern(id);
    return r ? [r] : [];
  });
}
/** Shared signs stay lit when a current card and a later card use the same glyph. */
export function laterBossSigns(e:ReplicatedEntity, phase:number, depth=1, solo=false):Set<string>{
  const script=mechanicDecks.find(s=>s.id===e.defId);if(!script)return new Set();
  const decks=script.phases.map(p=>new Set(phaseCards(p,bandOf(depth),solo).flatMap(c=>pattern(c.pattern)?.signs??[])));
  const now=Math.max(1,phase)-1,lit=decks[now]??new Set();
  const live=pattern(e.abilities.find(a=>a.def.id===e.action?.abilityId)?.def.pattern)?.signs??[];
  return new Set(decks.slice(now+1).flatMap(s=>[...s]).filter(id=>!lit.has(id)&&!live.includes(id)));
}
export function signStrip(
  e: ReplicatedEntity,
  role: Role,
  depth: number,
  place: 'plate' | 'target' | 'boss',
  targeted: boolean,
  settings: Settings['enemySigns'] = 'all',
  solo = false,
) {
  const special = e.tags.includes('rank.duty'),
    elite = e.tier === 'elite' || e.tier === 'miniboss' || e.tier === 'boss',
    live =
      e.action && e.action.phase !== 'recovery'
        ? e.abilities.find((a) => a.def.id === e.action!.abilityId)?.def.pattern
        : null;
  if (
    settings === 'off' ||
    (settings === 'elite' && !special && !elite) ||
    (place === 'plate' && !targeted && !special && !elite && !live)
  )
    return [];
  const cap = place === 'target' ? 5 : place === 'boss' ? 6 : elite ? 3 : special ? 2 : 1;
  let rows=entityPatterns(e);
  if (place === 'boss') {
    const phases = mechanicDecks.find(s => s.id === e.defId)?.phases ?? [];
    const all = new Set(phases.flatMap(p => p.deck.map(c => c.pattern)));
    const here = new Set(phases.flatMap(p => phaseCards(p, bandOf(depth), solo).map(c => c.pattern)));
    // A longer encounter can rotate a reserve card into the current hand.
    if (live) here.add(live);
    rows = rows.filter(r => !all.has(r.id) || here.has(r.id));
    for (const id of here) { const r = pattern(id); if (r && !rows.includes(r)) rows.push(r); }
  }
  const candidates = rows
    .filter((r) => place !== 'plate' || targeted || special || elite || r.id === live)
    .flatMap((row) =>
      row.signs.map((id) => ({
        id,
        row,
        live: row.id === live,
        sev: severityOrder.indexOf(
          severityOf(row, bandOf(depth), e.abilities.find((a) => a.def.pattern === row.id)?.def),
        ),
        seat: seatSigns[role].includes(id.slice(10)),
      })),
    );
  candidates.sort(
    (a, b) => +b.live - +a.live || b.sev - a.sev || +b.seat - +a.seat || a.row.id.localeCompare(b.row.id),
  );
  const ids = [...new Set(candidates.map((x) => x.id))];
  return ids.length <= cap ? ids : [...ids.slice(0, cap - 1), 'mech.sign.more'];
}

/** Interaction frames are derived locally from replicated actions, shields and lockouts. */
export function signFrame(e: ReplicatedEntity, id: string): 'bare' | 'open' | 'locked' | 'cracked' {
  const acting = e.action?.phase !== 'recovery' && e.abilities.find((a) => a.def.id === e.action?.abilityId);
  if (e.stunned || e.bared || e.abilities.some((a) => a.lockout > 0 && pattern(a.def.pattern)?.signs.includes(id)))
    return 'cracked';
  if (!acting) return 'bare';
  const row = pattern(acting.def.pattern);
  if (!row?.signs.includes(id)) return 'bare';
  return kickWindow(e, acting.def) ||
    row.answers.some((v) => ['enter', 'post', 'gather'].includes(v))
    ? 'open'
    : 'locked';
}
