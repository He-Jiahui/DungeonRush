import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ISessionView } from '../../src/core/types';
import { setLocale } from '../../src/i18n';
import { buildResult } from '../../src/run/result';
import { interactPrompt } from '../../src/ui/beatLabels';
import { eventsOf, makeRun, moveParty } from './helpers';

for (const partyMode of ['solo', 'party'] as const) test(`${partyMode}: save the Last Bell or use it for field aid`, () => {
  setLocale('en');
  for (const spend of [false, true]) {
    const f = makeRun('dg.reliquary', { partyMode });
    const run = f.director.state;
    const view: ISessionView = { run, world: f.world, options: run.options, player: f.player, playerId: f.player.id };
    const press = () => { f.player.intent.interact = true; f.tick(); };
    moveParty(f, f.world.layout.rooms[3].entry);
    f.tick();
    const [bell, hook] = run.beat!.actors;
    moveParty(f, bell); f.tick(); press();
    moveParty(f, hook); f.tick(); press();
    assert.equal(run.beats.at(-1)?.grade, 'full');
    assert.equal(run.threadTokens, 1);
    for (const ally of f.party) ally.hp = ally.stats.maxHp;
    assert.equal(interactPrompt(view, 'G'), '');
    const hurt = f.party.at(-1)!;
    hurt.hp = Math.floor(hurt.stats.maxHp * 0.5);
    const before = hurt.hp;
    assert.match(interactPrompt(view, 'V'), /V.*Spend 1.*35%/);
    if (spend) {
      press();
      assert.ok(hurt.hp >= before + Math.round(hurt.stats.maxHp * 0.35));
      assert.equal(run.beats.at(-1)?.aidSpent, true);
      hurt.hp = before;
      press();
      assert.equal(interactPrompt(view, 'G'), '');
      assert.equal(eventsOf(f.events, 'announce').filter(e => 'key' in e.msg && e.msg.key === 'route.aidUsed').length, 1);
    }
    moveParty(f, f.world.layout.rooms[7].entry); f.tick();
    assert.equal(run.beat?.type, 'boss');
    assert.equal(run.beat?.actors.length, spend ? 0 : 1, 'saved bells become usable boss stations');
    const result = buildResult(run, f.world, true);
    assert.equal(result.tokens, spend ? 0 : 1);
    assert.equal(Boolean(result.beats.at(-1)?.aidSpent), spend);
  }
});
