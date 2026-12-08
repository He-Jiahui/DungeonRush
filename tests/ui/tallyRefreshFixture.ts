import { installContent } from '../../src/content';
import { createLanSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
import { summaryFromProfile } from '../../src/meta/summary';
import { NetSession } from '../../src/net/netSession';
import { Writer, parse, stringify, wireLayout } from '../../src/net/replicate';
import type { UiCtx } from '../../src/ui/context';
import { TallyDock } from '../../src/ui/hud/tally';
import { h } from '../../src/ui/dom';
import { CSS_TEXT } from '../../src/ui/styles';
import { LedgerPage } from '../../src/ui/screens/ledger';

export function mount() {
  installContent();
  const profile = newProfile();
  profile.settings.tally!.span = 'run';
  const host = createLanSession(
    { role: 'dps', partyMode: 'party', depth: 1, dungeonId: 'dg.emberfall', seed: 422 },
    [{ seat: 'dps', classKey: 'dps', summary: summaryFromProfile(profile, 'dps') }],
  );
  const client = new NetSession(host.options, host.playerId, wireLayout(host.world.layout));
  const writer = new Writer();
  const enemy = host.world.hostiles()[0];
  host.world.dealDamage(enemy.id, host.player, host.player.hp * 10, { raw: true });
  client.apply(parse(stringify(writer.snap(host, host.world.drainEvents(), true))));
  const ctx = {
    sfx() {},
    app: {
      profile,
      input: { actionLabel: (key: string) => key },
      updateSettings: (patch: object) => Object.assign(profile.settings, patch),
    },
  } as unknown as UiCtx;
  const ledger = new LedgerPage(ctx, client);
  const dock = new TallyDock(ctx);
  // Mount the Ledger in the same scroll container and stylesheet used by the pause screen.
  document.head.append(h('style', null, CSS_TEXT));
  document.body.append(h('div', {class:'dr'}, h('div', {class:'dr-screen dr-pause'},
    h('div', {class:'dr-panel dr-pause-sub is-ledger'}, h('header', {class:'dr-sub-head'}, 'Ledger'),
      h('div', {class:'dr-sub-body dr-pause-ledger'}, ledger.el)))), dock.el);
  return {
    advance() {
      const before = client.tally!.revision;
      const ally = host.world.party().find((p) => p.alive)!;
      host.world.dealDamage(ally.id, enemy, 42, { raw: true });
      const events = host.world.drainEvents();
      for (let i = 0; i < 75; i++) events.push(...host.step());
      const delta = parse(stringify(writer.snap(host, events)));
      if (!delta.tally || delta.tally.full) throw Error('Expected an ordinary LAN tally delta');
      client.apply(delta);
      ledger.refresh();
      return [before, client.tally!.revision];
    },
    closeFight() {
      host.world.emit({type:'wipe'});
      client.apply(parse(stringify(writer.snap(host, host.world.drainEvents(), true))));
      ledger.refresh(true);
    },
    refreshDock() {
      dock.update(0.3, client, true);
    },
  };
}
