import type { IInput, ISessionView, ReplicatedEntity } from '../../core/types';
import { getEnemy, hasEnemy } from '../../core/registry';
import { t, tc } from '../../i18n';
import type { Span, TallyMode } from '../../tally/types';
import { abilityName, bossName, entityName, roomName, statusName } from '../content';
import { comboName, fmtCompact, fmtInt } from '../format';

export function tallyKeyHints(input: IInput): string {
  return ([['tallyView', 'tally.view'], ['tallyMode', 'tally.mode.next'], ['tallyPrevious', 'tally.mode.previous'],
    ['tallySpan', 'tally.scope']] as const).map(([action, label]) => input.actionLabel(action) + ' · ' + t(label)).join(' / ');
}
export const modeLabel = (mode: TallyMode) => t(`tally.mode.${mode}`);
export function actorLabel(s: ISessionView, e: ReplicatedEntity) {
  return s.networked && e.kind === 'player' ? e.name : entityName(e);
}
export function sourceLabel(key: string, mode: TallyMode, s?: ISessionView | null) {
  const id = key.slice(2);
  if (key.startsWith('a:')) return abilityName(id);
  if (key.startsWith('s:')) return mode === 'combos' ? comboName(id) : statusName(id);
  if (id === 'solo.vigil') return statusName('st.solo.vigil.' + (s?.player.role ?? s?.options.role ?? 'dps'));
  if (id.startsWith('affix.')) return tc('affix', id, 'name');
  return t('tally.src.other');
}
export function peerLabel(key: string, s: ISessionView, mode: TallyMode) {
  const id = key.slice(2);
  if (key.startsWith('p:')) {
    const entity = s.world.getEntity(Number(id));
    return (entity ? actorLabel(s, entity) : t('tally.member')) + (mode === 'damage' ? ' · ' + t('tally.teamHit') : '');
  }
  if (key.startsWith('e:')) {
    const enemy = hasEnemy(id) ? getEnemy(id) : undefined;
    return enemy?.tier === 'boss' || enemy?.tier === 'miniboss' ? bossName(id) : tc('enemy', id, 'name', enemy?.name);
  }
  return t('tally.src.environment');
}
export function spanLabel(s: ISessionView, span: Span | undefined) {
  if (!span) return t('tally.span.fight');
  if (span.kind === 'run') return t('tally.span.run');
  const tagged=span.beat && s.run.info.shape?.find(r=>r.room===span.roomId);
  const name = tagged ? t(tagged.title) : span.bossDefId
    ? bossName(span.bossDefId)
    : span.roomId
      ? roomName(s.run.info.id, span.roomId)
      : t('tally.pack');
  return span.attempt ? t('tally.span.attempt', { name, n: span.attempt }) : name;
}
export function rateLabel(mode: TallyMode, value: number) {
  const v = fmtCompact(value);
  return mode === 'taken'
    ? t('fmt.unit.perSecond', { v })
    : v + ' ' + t(mode === 'healing' ? 'tally.unit.hps' : 'tally.unit.dps');
}

export function accessibleRateLabel(mode: 'healing' | 'damage', value: number) {
  return t(mode === 'healing' ? 'tally.unit.hpsLong' : 'tally.unit.dpsLong') + ' ' + fmtInt(value);
}
