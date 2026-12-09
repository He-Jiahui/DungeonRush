import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ISessionView, Vec2 } from '../../src/core/types';
import { renderMsg, setLocale } from '../../src/i18n';
import { msgKey } from '../../src/i18n/messages';
import { currentTask, playerObjectivePos } from '../../src/run/beats/guidance';
import { interactPrompt } from '../../src/ui/beatLabels';
import { resultToast, targetName, taskReadout } from '../../src/ui/taskGuidance';
import { eventsOf, makeRun, moveParty, type RunFixture } from './helpers';

const view = (f: RunFixture): ISessionView => ({ run: f.director.state, options: f.director.state.options, world: f.world, playerId: f.player.id, player: f.player });
const read = (f: RunFixture) => taskReadout(f.director.state, f.player, 'G');
const move = (f: RunFixture, p: Vec2) => { f.world.teleport(f.player, p); f.tick(); };
const use = (f: RunFixture) => { f.player.intent.interact = true; f.tick(); };
const enter = (f: RunFixture, i: number) => { moveParty(f, f.world.layout.rooms[i].entry); f.tick(); return f.director.state.beat!; };
const nearby = (a: Vec2 | null, b: Vec2) => !!a && Math.hypot(a.x - b.x, a.z - b.z) < 0.05;
const outcome = (f: RunFixture) => {
  const events = eventsOf(f.events, 'beatResolve');
  assert.equal(events.length, 1);
  return resultToast(f.director.state, events[0].id, events[0].grade);
};
const messages = (f: RunFixture, key: string) => eventsOf(f.events, 'announce').filter(e => msgKey(e.msg) === key);

for (const locale of ['zh-CN', 'en'] as const) test(`${locale}: the Steppe choice points to the local post, confirms once, and turns into the exit`, () => {
  setLocale(locale);
  const f = makeRun('dg.steppe'), {run} = view(f), b = run.beat!;
  assert.equal(b.type, 'pledge');
  assert.match(read(f).job, /G/);
  assert.equal(read(f).fraction, undefined);
  assert.equal(read(f).readout, '');
  const distant = { x: (b.actors[0].x + b.actors[1].x) / 2, z: b.actors[0].z };
  move(f, distant);
  assert.equal(interactPrompt(view(f), 'V'), '');
  move(f, b.actors[1]);
  const choice = locale === 'zh-CN' ? '防火耙' : 'The Firebreak Rake';
  assert.equal(targetName(run, playerObjectivePos({ run, player: f.player })!), choice);
  assert.match(interactPrompt(view(f), 'V'), new RegExp(`V.*${choice}`));
  // A second seat's independently deserialized snapshot points at its own nearest choice.
  const replica = JSON.parse(JSON.stringify(run));
  assert.ok(nearby(playerObjectivePos({ run: replica, player: { id: f.party[1].id, pos: b.actors[0] } }), b.actors[0]));
  assert.ok(nearby(run.objectivePos, f.world.layout.rooms[1].entry), 'optional pledge never diverts route followers');
  use(f); use(f);
  assert.equal(eventsOf(f.events, 'pledgeChosen').length, 1);
  assert.match(renderMsg(messages(f, 'beat.choose')[0].msg, locale), new RegExp(choice));
  assert.match(read(f).title, new RegExp(choice));
  assert.equal(msgKey(run.objective), 'objective.advance');
  assert.ok(nearby(playerObjectivePos({ run, player: f.player }), f.world.layout.rooms[1].entry));
  assert.equal(interactPrompt(view(f), 'V'), '');
  const skip = makeRun('dg.steppe'); enter(skip, 1);
  assert.equal(skip.director.state.pledge, undefined);
  assert.equal(skip.director.state.beat?.type, 'chase');
});

test('an optional lamp teaches standing, reveals work, then retires the practice and its marker', () => {
  setLocale('en'); const f = makeRun('dg.tallowgate', { partyMode: 'solo' }), b = f.director.state.beat!;
  assert.match(read(f).job, /Stand inside/);
  move(f, b.actors[0]); f.run(0.4);
  assert.match(read(f).readout, /Station: [1-9]\d?%/);
  assert.equal(interactPrompt(view(f), 'G'), '', 'standing never asks for an interact press');
  f.run(1.2);
  assert.equal(messages(f, 'beat.feedback.practiced').length, 1);
  assert.equal(msgKey(f.director.state.objective), 'objective.advance');
  assert.ok(!nearby(playerObjectivePos({ run: f.director.state, player: f.player }), b.actors[0]));
});

test('field carts show actual stops, hand off to the next cart, and announce Partial by name', () => {
  setLocale('en'); const f = makeRun('dg.steppe', { partyMode: 'solo' }), b = enter(f, 1);
  move(f, b.actors[0]); f.run(0.45);
  assert.match(read(f).readout, /Carts stopped: 0\/3 · Station: \d+%/);
  f.run(0.6);
  assert.match(read(f).readout, /Carts stopped: 1\/3/);
  assert.ok(!nearby(playerObjectivePos({ run: f.director.state, player: f.player }), b.actors[0]));
  f.run(95);
  assert.equal(b.grade, 'partial');
  assert.match(read(f).title, /Partial.*Shard Carts/);
  assert.match(read(f).job, /Advance/);
  assert.equal(read(f).readout, '');
  assert.match(outcome(f), /Shard Carts.*Partially completed/);
});

test('font switches from a real start prompt to holding the ring, and reports the next stage', () => {
  setLocale('en'); const f = makeRun('dg.reliquary', { partyMode: 'solo' }), b = enter(f, 2);
  move(f, b.actors[0]);
  assert.match(interactPrompt(view(f), 'Back'), /Back.*Wake the font/);
  use(f); use(f); f.run(0.5);
  assert.equal(messages(f, 'beat.feedback.font').length, 1);
  assert.equal(interactPrompt(view(f), 'Back'), '');
  assert.match(read(f).job, /keep enemies out/);
  assert.match(read(f).readout, /Stage 1\/3 · Held [1-9]\d?%/);
  f.run(10);
  assert.match(read(f).readout, /Stage 2\/3 · Held 0%/);
  assert.match(interactPrompt(view(f), 'Back'), /Wake the font/);
});

test('carrying the Last Bell gives named pickup, carrier-specific guidance, delivery and a single Full outcome', () => {
  setLocale('en'); const f = makeRun('dg.reliquary'), b = enter(f, 3), run = f.director.state;
  move(f, b.actors[1]);
  assert.equal(interactPrompt(view(f), 'V'), '', 'empty-handed delivery is not actionable');
  move(f, b.actors[0]);
  assert.match(interactPrompt(view(f), 'V'), /V.*Pick up: Last Bell/);
  use(f);
  assert.match(renderMsg(messages(f, 'beat.feedback.pickedUp')[0].msg), /Last Bell/);
  assert.match(read(f).job, /hook/);
  assert.match(taskReadout(run, f.party[1], 'Back').job, /Guard the carrier/);
  assert.ok(nearby(playerObjectivePos({ run, player: f.player }), b.actors[1]));
  move(f, b.actors[1]);
  assert.match(interactPrompt(view(f), 'V'), /Deliver: Last Bell/);
  use(f);
  assert.equal(b.grade, 'full');
  setLocale('zh-CN'); assert.match(outcome(f), /末钟.*圆满/); setLocale('en');
  assert.match(read(f).job, /Advance/);
});

test('escort tracks distance and resolve separately and does not invent an interact prompt', () => {
  setLocale('en'); const f = makeRun('dg.crags', { partyMode: 'solo' }), b = enter(f, 3);
  for (const e of f.world.hostiles().filter(e => e.custom.room === 'cloisters')) f.world.kill(e);
  move(f, b.actors[0]); f.run(2.5);
  assert.match(read(f).readout, /Route [1-9]\d?% · Resolve 5/);
  assert.match(read(f).job, /walking/);
  move(f, { x: b.actors[0].x + 15, z: b.actors[0].z });
  assert.match(read(f).job, /waiting/);
  assert.equal(interactPrompt(view(f), 'G'), '');
  assert.ok(nearby(playerObjectivePos({ run: f.director.state, player: f.player }), b.actors[0]));
});

test('pack and moonlight quotas count only enemies that qualify', () => {
  setLocale('en'); const f = makeRun('dg.moonwake'), b = enter(f, 1);
  assert.equal(read(f).readout, 'Enemy groups cleared: 0/3');
  const crew = f.world.hostiles().filter(e => e.custom.room === b.room && !e.custom.optional);
  const packId = crew[0].packId;
  for (const e of crew.filter(e => e.packId === packId)) f.world.kill(e, f.player.id);
  f.tick();
  assert.equal(read(f).readout, 'Enemy groups cleared: 0/3');
  assert.match(read(f).job, /reinforcements at the marker/);
  const approach = { ...f.director.state.objectivePos! };
  f.run(3.5);
  const reinforcement = f.world.hostiles().find(e => e.packId === packId && e.tags.includes('run:reinforcement'));
  assert.ok(reinforcement);
  assert.ok(Math.hypot(approach.x - reinforcement.pos.x, approach.z - reinforcement.pos.z) < 2);
  f.world.kill(reinforcement, f.player.id);
  f.tick(); assert.equal(read(f).readout, 'Enemy groups cleared: 1/3');
  const well = enter(f, 2), beam = well.actors[4];
  const wave = f.world.hostiles().filter(e => e.tags.includes('run:wave'));
  f.world.teleport(wave[0], { x: beam.x + 20, z: beam.z }); f.world.kill(wave[0]); f.tick();
  assert.equal(well.meter.value, 0);
  f.world.teleport(wave[1], beam); f.world.kill(wave[1]); f.tick();
  assert.equal(well.meter.value, wave[1].forces);
  assert.match(read(f).readout, /Forces slain in moonlight: [1-9]/);
});

test('a failed bell sequence points to remaining enemies; once cleared it names the lapse and advances', () => {
  setLocale('en'); const f = makeRun('dg.reliquary', { partyMode: 'solo' }), b = enter(f, 1);
  for (let i = 0; i < 3; i++) {
    f.run(4.1); move(f, b.actors[(b.notes![0] + 1) % 4]); use(f);
    if (i < 2) { assert.match(read(f).job, /Wrong bell/); assert.equal(interactPrompt(view(f), 'G'), ''); }
  }
  assert.equal(msgKey(f.director.state.objective), 'beat.guide.clear');
  assert.match(read(f).job, /Clear the remaining enemies: [1-9]/);
  assert.equal(read(f).readout, '');
  assert.equal(interactPrompt(view(f), 'G'), '');
  const remaining = f.world.hostiles().filter(e => e.custom.room === b.room && !e.custom.optional);
  assert.ok(remaining.some(e => nearby(playerObjectivePos({ run: f.director.state, player: f.player }), e.pos)));
  for (const e of remaining) f.world.kill(e, f.player.id);
  f.tick();
  assert.equal(b.grade, undefined);
  assert.match(read(f).job, /[Ii]ntercept|[Cc]lear the remaining enemies: [1-9]/);
  f.run(3.5);
  const reinforcement = f.world.hostiles().filter(e => e.custom.room === b.room && !e.custom.optional);
  assert.ok(reinforcement.length && reinforcement.every(e => e.tags.includes('run:reinforcement')));
  for (const e of reinforcement) f.world.kill(e, f.player.id);
  f.tick(); assert.equal(b.grade, 'lapsed');
  setLocale('zh-CN'); assert.match(outcome(f), /未达成.*已开放/); setLocale('en');
  assert.match(read(f).job, /Advance/);
  f.director.abandon(); assert.equal(currentTask(f.director.state), undefined);
});

test('a delivery marker belongs to the carrying seat; a free seat can still fetch another stone', () => {
  setLocale('en'); const f = makeRun('dg.steppe'), b = enter(f, 5);
  f.run(3); // Let the arena finish admitting the party.
  move(f, b.actors[0]); use(f);
  assert.equal(b.actors[0].carrier, f.player.id);
  const replica = JSON.parse(JSON.stringify(f.director.state)), stones = replica.beat.actors;
  assert.ok(nearby(playerObjectivePos({ run: replica, player: f.player }), stones.at(-1)));
  const second = { id: f.party[1].id, pos: stones[1] };
  assert.ok(nearby(playerObjectivePos({ run: replica, player: second }), stones[1]));
  move(f, b.actors.at(-1)!); use(f);
  assert.equal(b.meter.value, 1);
  assert.match(renderMsg(messages(f, 'beat.feedback.delivered')[0].msg), /Cairn stone/);
  assert.match(read(f).readout, /Stones placed: 1\/3/);
  assert.ok(!nearby(playerObjectivePos({ run: f.director.state, player: f.player }), b.actors.at(-1)!));
});

test('a choir guard cannot steal the singer marker and a wipe cannot show a stale work prompt', () => {
  setLocale('en'); const f = makeRun('dg.reliquary'), b = enter(f, 5);
  const wave = f.world.hostiles().filter(e => e.tags.includes('run:wave'));
  const guard = wave.find(e => !e.defId.endsWith('.chanter'))!;
  move(f, guard.pos);
  assert.ok(wave.some(e => e.defId.endsWith('.chanter') && nearby(playerObjectivePos({ run: f.director.state, player: f.player }), e.pos)));
  assert.match(read(f).readout, /Singers silenced: 0\/4/);
  for (const p of f.party) f.world.kill(p);
  f.tick();
  assert.equal(b.grade, undefined);
  assert.equal(currentTask(f.director.state), undefined);
  assert.equal(read(f).readout, '');
  assert.match(read(f).job, /Regroup/);
  assert.equal(interactPrompt(view(f), 'G'), '');
});
