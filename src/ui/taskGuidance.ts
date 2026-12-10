import { vdistSq } from '../core/math';
import type { RunState, Vec2 } from '../core/types';
import { pledgeLabel } from '../run/beats/interact';
import { scriptFor } from '../run/beats/scripts';
import { renderMsg, t } from '../i18n';
import { renderRef } from '../i18n/messages';
import { clearingRemainder, currentTask, itemLabel } from '../run/beats/guidance';
import type { BeatGrade, LiveBeat } from '../run/beats/types';
import { isSourceDungeon, keystones } from '../run/keystones';

type Hero = { id: number; pos: Vec2 };

function enemyLead(run: RunState): string {
  return renderRef({ content: 'enemy', id: keystones[run.info.id].lead, field: 'name' });
}

export function fixtureLabel(beat: LiveBeat, index: number, field: 'name'|'action'): string {
  const kind = beat.actors[index]?.fixtureKind;
  if (!kind) return t(beat.title);
  const text = t(`fixture.${field}.${kind}`);
  if (!beat.actors.some((a, i) => i !== index && a.fixtureKind === kind)) return text;
  return field === 'name' ? t('fixture.numbered', {name: text, n: index + 1}) : text + ` (${index + 1}/${beat.actors.length})`;
}

function keystoneReadout(run: RunState, b: LiveBeat) {
  if (b.keystone === 'priority' && !b.actors.length) {
    return {title: t('fixture.step',{n:1,max:2}),job: t('fixture.kill',{enemy:enemyLead(run)}),
      readout: t('fixture.next',{action:t('fixture.clear')}),fraction:0};
  }
  const active = b.actors.findIndex(a => !a.done);
  const count = b.actors.length;
  const clear = active < 0 || clearingRemainder(run);
  const step = clear ? count + 1 : active + 1;
  const title = t('fixture.step', {n: step, max: count + 1});
  if (clear) {
    const job = clearingRemainder(run) ? renderMsg(run.objective) : t('fixture.clear');
    return { title, job, readout: '', fraction: count / (count + 1) };
  }
  const action = (i: number) => b.keystone === 'priority'
    ? t('fixture.kill', {enemy: enemyLead(run)}) : fixtureLabel(b, i, 'action');
  const actor = b.actors[active];
  const guardProgress = b.keystone === 'defend' ? actor.progress : 0;
  const next = active + 1 < count ? action(active + 1)
    : b.meter.value > active ? '' : t('fixture.clear');
  const readout = [
    guardProgress > 0 ? t('fixture.hold', {pct: Math.floor(guardProgress * 100)}) : '',
    next ? t('fixture.next', {action: next}) : '',
  ].filter(Boolean).join(' · ');
  return { title, job: action(active), readout, fraction: (active + guardProgress) / (count + 1) };
}

/** The same small names identify the action, its marker and the item the party just moved. */
export function targetName(run: RunState, pos: Vec2): string {
  const b = currentTask(run);
  const objective = run.objective;
  if (objective && 'key' in objective && objective.key === 'objective.advance') {
    const room = objective.params?.room;
    if (typeof room === 'object' && 'content' in room) return renderRef(room);
  }
  if (!b || b.grade) return renderMsg(objective);
  if (clearingRemainder(run)) return t('beat.target.foes');
  if (b.room === 'assay' && b.actors.some(a => a.anchor === pos)) return t('beat.target.stock');
  const i = b.actors.findIndex(a => !a.done && vdistSq(a, pos) < 0.01);
  if (b.type === 'boss' && run.info.thread?.id === 'relic' && i >= 0 && b.actors[i] === pos) return t('fixture.socket');
  if (b.keystone) {
    if (i < 0) return t('beat.target.foes');
    return b.keystone === 'priority' ? enemyLead(run) : fixtureLabel(b, i, 'name');
  }
  if (i < 0) return t(b.type === 'hunt' ? 'beat.target.foreman' : b.type === 'rescue' ? 'beat.target.cantor' : b.type === 'quell' ? 'beat.target.voice' : b.type === 'pull' || b.type === 'surge' || b.type === 'weigh' ? 'beat.target.foes' : b.type === 'boss' || b.type === 'miniboss' ? 'hud.boss' : 'beat.guide.objective');
  const a = b.actors[i];
  if(b.instruction==='key.entry')return t('key.entry');
  if (b.type === 'pledge') return t(pledgeLabel(run.info.thread!.id, i));
  if (a.kind === 'item') return t(itemLabel(b.room));
  switch (b.type) {
    case 'counterattack': return t('key.signalEarly');
    case 'recover': return t('gw.claim');
    case 'lesson': return t(b.room === 'narthex' ? 'beat.target.bell' : 'beat.target.lamp');
    case 'gauntlet': return t('beat.target.tap');
    case 'sabotage': return t('beat.target.bellows');
    case 'cleanse': return t('beat.target.knot');
    case 'chase': return t('beat.target.cart');
    case 'defend': return t('beat.target.pier');
    case 'escort': return t('beat.target.pilgrim');
    case 'hold': return t('beat.target.font');
    case 'carry': return t(b.room === 'ossuary' ? 'beat.target.bellHook' : 'beat.target.terrace');
    case 'feed': return t(a.kind === 'zone' ? 'beat.target.moonlight' : 'beat.target.lamp');
    case 'rescue': return t('beat.target.desk');
    case 'kindle': return t('beat.target.lamp');
    case 'toll': return t('beat.target.numberedBell', { n: i + 1 });
    case 'lure': return t(b.room === 'crucible' ? 'beat.target.lever' : i < 6 ? 'beat.target.stakes' : 'beat.target.horn');
    case 'surge': return t('beat.target.cairn');
    case 'seize': return t(i < 2 ? 'beat.target.winch' : 'beat.target.rope');
    case 'slip': return t('beat.target.chain');
    case 'weigh': return t(b.room === 'assay' ? 'beat.target.pan' : 'beat.guide.objective');
    default: return t('beat.guide.objective');
  }
}

function progress(b: LiveBeat): string {
  const { value, max, centre } = b.meter;
  if (b.hideMeter) return t('beat.guide.darkScale');
  if (max <= 0) return '';
  const pct = Math.min(100, Math.floor(100 * value / max));
  switch (b.type) {
    case 'hold': return t('beat.count.stage', { stage: Math.min(max, 1 + Math.floor(value)), max, pct: Math.floor(100 * (value % 1)) });
    case 'escort': return t('beat.count.escort', { pct, resolve: b.actors[0].meter });
    case 'weigh': return b.room === 'assay' ? t('beat.count.weight', { value, target: centre! }) : t('beat.count.sides', { chalk: value, ink: max - value });
    case 'gauntlet': return t('beat.count.tap', { pct });
    case 'seize': return t('beat.count.gate', { pct });
    case 'slip': return t('beat.count.detection', { pct });
  }
  const readout = t('beat.guide.count', { label: t(b.meter.label), value: Math.floor(value), max: Math.ceil(max) });
  return b.type === 'toll' && b.notes?.length ? readout + ' · ' + t('beat.guide.sequence', { notes: b.notes.map(n => n + 1).join(' ') }) : readout;
}

export function taskReadout(run: RunState, hero: Hero, key: string) {
  const defense = run.bastion;
  if (defense && vdistSq(hero.pos, defense.core) <= 18 ** 2) {
    const title = t('bastion.title');
    if (defense.phase === 'ready') return { title, job: t('bastion.start', { key: key || t('input.interact') }), readout: '', fraction: undefined };
    if (defense.phase === 'active') return { title, job: t('bastion.live', { hp: defense.integrity, wave: defense.wave, remaining: defense.remaining }), readout: '', fraction: defense.integrity / 100 };
  }
  const b = currentTask(run);
  let title = t('beat.guide.objective'), job = renderMsg(run.objective), readout = '';
  let fraction: number | undefined;
  if (!b && isSourceDungeon(run.info.id) && run.objective && 'key' in run.objective &&
      (run.objective.key === 'objective.slay' || run.objective.key === 'objective.thin')) {
    return {title: job, job: t('key.flanks'), readout, fraction};
  }
  if (b) {
    if (b.keystone && !b.grade) return keystoneReadout(run, b);
    title = t(b.title);
    if (b.grade) title = t('beat.guide.graded', { grade: t(`beat.${b.grade}`), title });
    else if (b.type === 'pledge') {
      if (run.pledge !== undefined) title = t('beat.pledgeSelected', { choice: t(pledgeLabel(run.info.thread!.id, run.pledge)) });
      else job = t('beat.guide.pledge', { key: key || t('input.interact') });
    } else if (b.type === 'lesson') {
      if (b.actors[0]?.done) title = t('beat.guide.practiced');
      else if (b.instruction === 'key.entry') job = t(b.instruction);
      else if (b.room !== 'narthex') job = t('beat.guide.practiceLamp');
      else job = t('beat.guide.practiceBell', { key: key || t('input.interact') });
    } else if (b.type === 'boss' || b.type === 'miniboss') {
      title = job;
      job = t(b.instruction);
      if (b.type === 'boss' && run.info.thread?.id === 'relic' && run.threadTokens > 0 && b.actors.some(a => a.usable && !a.done))
        readout = t('fixture.spend');
    } else if (b.type !== 'reckoning' && !clearingRemainder(run)) {
      if (b.type === 'toll' && !b.actors[0].usable) job = t('beat.feedback.wrongBell');
      if (b.type === 'hold') job = t(b.actors[0].usable ? 'beat.guide.startFont' : 'beat.guide.holdFont');
      if (b.type === 'carry') {
        const carrier = b.actors[0].carrier;
        job = carrier === undefined ? t('beat.guide.take', { item: t(itemLabel(b.room)) })
          : carrier !== hero.id ? t('beat.guide.guardCarrier') : t(b.room === 'ossuary' ? 'beat.guide.hangBell' : 'beat.guide.showOffering');
      }
      if (b.room === 'assay' && !b.hideMeter && b.meter.centre !== undefined) {
        const delta = b.meter.value - b.meter.centre, tolerance = b.meter.tolerance ?? 0;
        job = t(Math.abs(delta) <= tolerance ? 'beat.guide.levelScale' : delta > tolerance ? 'beat.guide.lightenScale' : 'beat.idg.tallow.3.job');
      }
      if (b.type === 'surge' && b.meter.max > 0 && b.meter.value >= b.meter.max) job = t('beat.guide.finishWaves');
      readout = progress(b);
      if (readout && !b.hideMeter && b.meter.max > 0) fraction = b.meter.value / b.meter.max;
    }
    if (!b.grade && !clearingRemainder(run) && b.type !== 'gauntlet') {
      const work = b.actors.find(a => !a.done && a.work && a.progress > 0 && a.progress < 1 && vdistSq(a, hero.pos) <= 2.2 ** 2);
      if (work) readout = [readout, t('beat.guide.working', { pct: Math.floor(work.progress * 100) })].filter(Boolean).join(' · ');
    }
  }
  if (title === job) title = t('beat.guide.objective');
  return { title, job, readout, fraction };
}

/** The grade event keeps its own beat ID even when a LAN snapshot already shows the next room. */
export function resultToast(run: RunState, id: string, grade: BeatGrade): string {
  const script = scriptFor(run.info.id), beat = script.beats.find(b => b.id === id);
  if (!beat) return t(`beat.${grade}`);
  const title = t(beat.title);
  return grade === 'full' ? t('beat.result.full', { title, thread: t(script.thread.label) }) : t(`beat.result.${grade}`, { title });
}
