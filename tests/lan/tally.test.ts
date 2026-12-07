import assert from 'node:assert/strict';
import test from 'node:test';
import { createLanSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
import { summaryFromProfile } from '../../src/meta/summary';
import { NetSession } from '../../src/net/netSession';
import { PROTOCOL } from '../../src/net/protocol';
import { Writer, wireLayout, parse, stringify } from '../../src/net/replicate';
import { MODES, type TallyView } from '../../src/tally/types';
import { buildTallySummary } from '../../src/tally/summary';

const options={role:'dps',partyMode:'party',depth:1,dungeonId:'dg.emberfall',seed:422,autoplay:true} as const;
const host=()=>createLanSession(options,[{seat:'dps',classKey:'dps',summary:summaryFromProfile(newProfile(),'dps')}]);
function visible(view:TallyView,actors:number[]) {
  return {revision:view.revision,spans:view.spans(),current:view.currentSpanId(),recaps:view.recaps(),
    rows:view.spans().map(span=>({kills:[...view.kills(span.id)],revives:[...view.revives(span.id)],
      modes:MODES.map(mode=>actors.map(actor=>[actor,view.totals(span.id,mode).get(actor),
        [...view.bySource(span.id,mode,actor)].sort(),[...view.byPeer(span.id,mode,actor)].sort()]))}))};
}

test('I9: absolute host state survives full, delta, late join overlap, reconnect and resync',()=>{
  assert.equal(PROTOCOL,4);
  const s=host(),w=new Writer(),actors=s.world.party(true).map(p=>p.id),victim=s.player;
  const client=()=>new NetSession(s.options,s.playerId,wireLayout(s.world.layout));
  const close=(c:NetSession)=>assert.deepEqual(visible(c.tally!,actors),visible(s.tally!,actors));
  const existing=client();existing.apply(parse(stringify(w.snap(s,[],true))));close(existing);
  const enemy=s.world.hostiles()[0];s.world.dealDamage(enemy.id,victim,20,{raw:true});
  const opening=parse(stringify(w.snap(s,s.world.drainEvents())));assert.ok(opening.tally);existing.apply(opening);close(existing);
  s.world.kill(victim,enemy.id);
  const late=client();late.apply(parse(stringify(new Writer(false).snap(s,[],true))));close(late);
  const patch=parse(stringify(w.snap(s,s.world.drainEvents())));assert.ok(patch.tally);
  existing.apply(patch);late.apply(patch);late.apply(patch);close(existing);close(late);assert.equal(late.tally!.recaps().length,1);
  const actor=s.world.party(true)[1];actor.kind='player';actor.name='New driver';
  for(let i=0;i<35;i++)s.step();
  const reconnect=client();const full=parse(stringify(new Writer(false).snap(s,[],true)));
  existing.apply(full);reconnect.apply(full);close(existing);close(reconnect);
  assert.equal(reconnect.world.getEntity(actor.id)?.name,'New driver');
  s.director.abandon();
  const final=parse(stringify(w.snap(s,s.world.drainEvents())));assert.ok(final.tally);
  existing.apply(final);close(existing);
  assert.deepEqual(s.run.result?.tally,buildTallySummary(s.tally!));
});
