import assert from 'node:assert/strict';
import test from 'node:test';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
import { MODES, type TallyRow } from '../../src/tally/types';

const sum = (rows: ReadonlyMap<unknown,TallyRow>) => [...rows.values()].reduce((a,b)=>a+b.total,0);
const near = (a:number,b:number) => assert.ok(Math.abs(a-b)<1e-6,`${a} != ${b}`);
for (const partyMode of ['party','solo'] as const) test('observer reconciles through the last combat tick: '+partyMode, () => {
  const s=createSession({dungeonId:'dg.emberfall', depth:1, role:'dps', partyMode, seed:422, autoplay:true},newProfile());
  const t=s.tally; assert.ok(t);
  let froze=false;
  function reconcile() {
    for(const p of s.world.party(true)) {
      near(sum(t!.bySource(0,'damage',p.id)),p.meters.damageDone);
      near(sum(t!.bySource(0,'healing',p.id)),p.meters.healingDone);
      near(sum(t!.byPeer(0,'taken',p.id)),p.meters.damageTaken);
      for(const m of ['interrupts','deaths','combos'] as const) near(t!.totals(0,m).get(p.id)?.total??0,p.meters[m]);
      near(t!.kills(0).get(p.id)??0,p.meters.kills);
      for(const span of t!.spans()) if(span.detail) for(const m of MODES) {
        near(sum(t!.bySource(span.id,m,p.id)),sum(t!.byPeer(span.id,m,p.id)));
        near(sum(t!.byPeer(span.id,m,p.id)),t!.totals(span.id,m).get(p.id)?.total??0);
      }
    }
  }
  s.world.onEvent(e=>{if(e.type==='runComplete'){reconcile(); froze=true;}});
  while(!s.run.result && s.world.tick<65000) { s.step(); if(!froze && s.world.tick%600===0) reconcile(); }
  assert.ok(froze); const revision=t.revision; s.step(); assert.equal(t.revision,revision);
  assert.ok(t.spans().some(x=>x.kind==='boss' && x.outcome==='defeated'));
  near(t.spans()[0].fightTime,t.spans().slice(1).reduce((n,v)=>n+v.fightTime,0));
});
