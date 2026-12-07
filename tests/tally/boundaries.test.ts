import assert from 'node:assert/strict';
import test from 'node:test';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
import { buildTallySummary } from '../../src/tally/summary';

const fixture = () => createSession({partyMode:'solo',role:'dps',dungeonId:'dg.emberfall',depth:1,seed:422},newProfile());

test('opening hit, wipe lockout and a new boss attempt', () => {
  const s=fixture(), {world,player}=s, tally=s.tally!;
  const boss=world.hostiles().find(e=>e.tier==='boss')!;
  const hit=()=>world.dealDamage(boss.id,player,12,{raw:true,ignoreArmor:true,abilityId:'test.ambush'});
  const opening=hit(); const first=tally.currentSpanId()!;
  assert.ok(opening>0); assert.equal(tally.totals(first,'taken').get(player.id)?.total,opening);
  world.emit({type:'bossEngage',id:boss.id,defId:boss.defId});
  world.emit({type:'wipe'}); const duringLockout=hit();
  assert.equal(tally.currentSpanId(),first);
  assert.equal(tally.totals(first,'taken').get(player.id)?.total,opening);
  assert.equal(tally.totals(0,'taken').get(player.id)?.total,opening+duringLockout);
  assert.equal(tally.spans().at(-1)?.outcome,'wipe');
  world.emit({type:'revive',id:player.id,byId:null});hit();
  world.emit({type:'bossEngage',id:boss.id,defId:boss.defId});
  assert.equal(tally.spans().at(-1)?.attempt,2);
  assert.notEqual(tally.currentSpanId(),first);
});

test('lingering damage between fights counts in the run and cannot open a fight', () => {
  const s=fixture(), {world,player}=s, t=s.tally!, h=world.hostiles()[0];
  world.kill(h);const dealt=world.dealDamage(h.id,player,9,{raw:true,ignoreArmor:true});
  assert.equal(t.currentSpanId(),null);
  assert.ok(dealt>0);assert.equal(t.totals(0,'taken').get(player.id)?.total,dealt);
});

test('a fatal hit is retained, a scripted death has no fabricated killing blow, and summaries are independent', () => {
  const s=fixture(),{world,player}=s,t=s.tally!, h=world.hostiles()[0];
  for(let i=0;i<16;i++)world.dealDamage(h.id,player,1,{raw:true,ignoreArmor:true,abilityId:'test.prior'});
  world.dealDamage(h.id,player,player.hp*4,{raw:true,ignoreArmor:true,abilityId:'test.last'});
  assert.equal(player.alive,false);
  const first=t.recaps()[0];assert.equal(first.lines.length,12);
  assert.equal(first.lines.at(-1)?.source,'a:test.last');assert.equal(first.lines.at(-1)?.lethal,true);
  assert.equal(first.lines.at(-1)?.hpAfter,0);
  world.revive(player,1);world.kill(player,null);
  assert.equal(t.recaps().length,2);assert.equal(t.recaps()[1].lines.some(l=>l.lethal),false);
  const summary=buildTallySummary(t);summary.recaps[0].lines.length=0;
  assert.equal(first.lines.length,12);
});
